import { createHmac, randomBytes, scrypt as _scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { store } from './store.mjs';

const scrypt = promisify(_scrypt);
const TOKEN_DAYS = 30;
let secretPromise;

// Signing secret: AUTH_SECRET env var if set, otherwise one generated once and
// kept in Blobs so tokens survive deploys without any setup.
function getSecret() {
  if (process.env.AUTH_SECRET) return Promise.resolve(process.env.AUTH_SECRET);
  secretPromise ||= (async () => {
    const config = store('config');
    const existing = await config.get('auth-secret');
    if (existing?.secret) return existing.secret;
    const secret = randomBytes(32).toString('hex');
    await config.setJSON('auth-secret', { secret });
    return secret;
  })();
  return secretPromise;
}

const b64 = (s) => Buffer.from(s).toString('base64url');

export async function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const hash = (await scrypt(password, salt, 64)).toString('hex');
  return { salt, hash };
}

export async function verifyPassword(password, user) {
  const { hash } = await hashPassword(password, user.salt);
  return timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(user.hash, 'hex'));
}

export async function signToken(user) {
  const payload = b64(JSON.stringify({ sub: user.id, exp: Date.now() + TOKEN_DAYS * 864e5 }));
  const sig = createHmac('sha256', await getSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export async function userFromRequest(req) {
  const header = req.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = createHmac('sha256', await getSecret()).update(payload).digest('base64url');
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  let data;
  try {
    data = JSON.parse(Buffer.from(payload, 'base64url').toString());
  } catch {
    return null;
  }
  if (!data.sub || data.exp < Date.now()) return null;
  return store('users').get(`id/${data.sub}`);
}

export const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, createdAt: u.createdAt });
