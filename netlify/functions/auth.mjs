import { randomUUID } from 'node:crypto';
import { store } from '../lib/store.mjs';
import { json, error, body } from '../lib/http.mjs';
import { hashPassword, verifyPassword, signToken, userFromRequest, publicUser } from '../lib/auth.mjs';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async (req) => {
  const action = new URL(req.url).pathname.split('/').pop();
  const users = store('users');

  if (req.method === 'GET' && action === 'me') {
    const user = await userFromRequest(req);
    return user ? json({ user: publicUser(user) }) : error('Not signed in', 401);
  }

  if (req.method !== 'POST') return error('Method not allowed', 405);
  const { name = '', email = '', password = '' } = await body(req);
  const cleanEmail = String(email).trim().toLowerCase();

  if (action === 'signup') {
    const cleanName = String(name).trim().slice(0, 60);
    if (!cleanName) return error('Please enter your name.');
    if (!EMAIL.test(cleanEmail)) return error('Please enter a valid email.');
    if (String(password).length < 8) return error('Password must be at least 8 characters.');
    if (await users.get(`email/${cleanEmail}`)) return error('An account with that email already exists.', 409);
    const user = {
      id: randomUUID(),
      name: cleanName,
      email: cleanEmail,
      createdAt: new Date().toISOString(),
      ...(await hashPassword(String(password))),
    };
    await users.setJSON(`id/${user.id}`, user);
    await users.setJSON(`email/${cleanEmail}`, { id: user.id });
    return json({ token: await signToken(user), user: publicUser(user) }, 201);
  }

  if (action === 'login') {
    const ref = await users.get(`email/${cleanEmail}`);
    const user = ref && (await users.get(`id/${ref.id}`));
    if (!user || !(await verifyPassword(String(password), user))) {
      return error('Email or password is incorrect.', 401);
    }
    return json({ token: await signToken(user), user: publicUser(user) });
  }

  // Permanently delete the signed-in account and everything it created.
  if (action === 'delete') {
    const user = await userFromRequest(req);
    if (!user) return error('Please sign in.', 401);
    if (!(await verifyPassword(String(password), user))) return error('Password is incorrect.', 401);
    const comments = store('comments');
    const { blobs } = await comments.list();
    for (const b of blobs) {
      const c = await comments.get(b.key);
      if (c?.userId === user.id) await comments.delete(b.key);
    }
    await store('favorites').delete(user.id);
    await store('highlights').delete(user.id);
    await users.delete(`email/${user.email}`);
    await users.delete(`id/${user.id}`);
    return json({ ok: true });
  }

  return error('Not found', 404);
};

export const config = { path: '/api/auth/:action' };
