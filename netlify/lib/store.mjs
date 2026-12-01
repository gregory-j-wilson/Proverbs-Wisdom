// Netlify Blobs wrapper. When no Blobs environment is available (plain
// `npm run dev` without `netlify dev`), falls back to JSON files in ./.data.
import { getStore } from '@netlify/blobs';
import { mkdir, readFile, writeFile, rm, readdir } from 'node:fs/promises';
import path from 'node:path';

const encode = (key) => encodeURIComponent(key);

function fileStore(name) {
  const dir = path.resolve(process.env.LOCAL_BLOBS_DIR || '.data', name);
  const file = (key) => path.join(dir, encode(key) + '.json');
  return {
    async get(key) {
      try {
        return JSON.parse(await readFile(file(key), 'utf8'));
      } catch {
        return null;
      }
    },
    async setJSON(key, value) {
      await mkdir(dir, { recursive: true });
      await writeFile(file(key), JSON.stringify(value));
    },
    async delete(key) {
      await rm(file(key), { force: true });
    },
    async list({ prefix = '' } = {}) {
      let names = [];
      try {
        names = await readdir(dir);
      } catch {}
      const blobs = names
        .filter((n) => n.endsWith('.json'))
        .map((n) => ({ key: decodeURIComponent(n.slice(0, -5)) }))
        .filter((b) => b.key.startsWith(prefix));
      return { blobs };
    },
  };
}

const cache = new Map();
let warned = false;

export function store(name) {
  if (cache.has(name)) return cache.get(name);
  let s;
  try {
    const blob = getStore({ name, consistency: 'strong' });
    s = {
      get: (key) => blob.get(key, { type: 'json' }),
      setJSON: (key, value) => blob.setJSON(key, value),
      delete: (key) => blob.delete(key),
      list: (opts) => blob.list(opts),
    };
  } catch (err) {
    if (process.env.NETLIFY && !process.env.NETLIFY_DEV) throw err;
    if (!warned) console.warn('[blobs] No Netlify Blobs environment; using local ./.data files.');
    warned = true;
    s = fileStore(name);
  }
  cache.set(name, s);
  return s;
}
