import { randomUUID } from 'node:crypto';
import { store } from '../lib/store.mjs';
import { json, error, body } from '../lib/http.mjs';
import { userFromRequest } from '../lib/auth.mjs';

// Each comment is its own blob, keyed "<chapter>_<verse>[-<end>]/<timestamp>-<id>",
// so concurrent posts never overwrite each other.
const REF = /^(\d{1,2}):(\d{1,2})(?:-(\d{1,2}))?$/;
const prefixFor = (ref) => ref.replace(":", "_") + "/";

export default async (req) => {
  const url = new URL(req.url);
  const comments = store('comments');

  if (req.method === 'GET') {
    const ref = url.searchParams.get('ref') || '';
    if (!REF.test(ref)) return error('Invalid verse reference.');
    const { blobs } = await comments.list({ prefix: prefixFor(ref) });
    const items = (await Promise.all(blobs.map((b) => comments.get(b.key)))).filter(Boolean);
    items.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    return json({ comments: items });
  }

  const user = await userFromRequest(req);
  if (!user) return error('Please sign in to comment.', 401);

  if (req.method === 'POST') {
    const { ref = '', text = '' } = await body(req);
    const m = REF.exec(ref);
    if (!m || +m[1] < 1 || +m[1] > 31 || (m[3] && +m[3] <= +m[2])) return error('Invalid verse reference.');
    const clean = String(text).trim();
    if (!clean) return error('Comment cannot be empty.');
    if (clean.length > 1000) return error('Comments are limited to 1000 characters.');
    const createdAt = new Date().toISOString();
    const id = `${Date.now()}-${randomUUID().slice(0, 8)}`;
    const comment = { id, ref, text: clean, userId: user.id, name: user.name, createdAt };
    await comments.setJSON(prefixFor(ref) + id, comment);
    return json({ comment }, 201);
  }

  if (req.method === 'DELETE') {
    const ref = url.searchParams.get('ref') || '';
    const id = url.searchParams.get('id') || '';
    if (!REF.test(ref) || !/^[\w-]+$/.test(id)) return error('Invalid request.');
    const key = prefixFor(ref) + id;
    const existing = await comments.get(key);
    if (!existing) return error('Comment not found.', 404);
    if (existing.userId !== user.id) return error('You can only delete your own comments.', 403);
    await comments.delete(key);
    return json({ ok: true });
  }

  return error('Method not allowed', 405);
};

export const config = { path: '/api/comments' };
