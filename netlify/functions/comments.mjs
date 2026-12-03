import { randomUUID } from 'node:crypto';
import { store } from '../lib/store.mjs';
import { json, error, body } from '../lib/http.mjs';
import { userFromRequest } from '../lib/auth.mjs';

// Comment threads. A thread is one of:
//   a verse or range   "3:5" / "3:5-8"   (blob prefix "3_5/", "3_5-8/")
//   a chapter          "ch-3"            (blob prefix "ch-3/")
//   a category         "cat-money"       (blob prefix "cat-money/")
// Each comment is its own blob, keyed "<prefix><timestamp>-<id>", so concurrent
// posts never overwrite each other. Likes ("Amen") are user ids on the comment.
const VERSE = /^(\d{1,2}):(\d{1,2})(?:-(\d{1,2}))?$/;
const CHAPTER = /^ch-(\d{1,2})$/;
const CATEGORY = /^cat-[a-z-]{2,30}$/;

function validRef(ref) {
  const v = VERSE.exec(ref);
  if (v) return +v[1] >= 1 && +v[1] <= 31 && (!v[3] || +v[3] > +v[2]);
  const c = CHAPTER.exec(ref);
  if (c) return +c[1] >= 1 && +c[1] <= 31;
  return CATEGORY.test(ref);
}
const prefixFor = (ref) => ref.replace(':', '_') + '/';

// What clients see: like count and whether the viewer liked it, not who.
const view = (c, user) => {
  const likes = c.likes || [];
  return {
    id: c.id, ref: c.ref, text: c.text, userId: c.userId, name: c.name, createdAt: c.createdAt,
    likes: likes.length, liked: !!user && likes.includes(user.id),
  };
};

async function load(comments, prefix) {
  const { blobs } = await comments.list({ prefix });
  return (await Promise.all(blobs.map((b) => comments.get(b.key)))).filter(Boolean);
}

export default async (req) => {
  const url = new URL(req.url);
  const comments = store('comments');
  const user = await userFromRequest(req);

  if (req.method === 'GET') {
    // All verse comments in a chapter, newest first (feed + per-verse counts).
    const chapter = url.searchParams.get('chapter');
    if (chapter) {
      const n = +chapter;
      if (!Number.isInteger(n) || n < 1 || n > 31) return error('Invalid chapter.');
      const items = await load(comments, `${n}_`);
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return json({ comments: items.map((c) => view(c, user)) });
    }
    const ref = url.searchParams.get('ref') || '';
    if (!validRef(ref)) return error('Invalid reference.');
    const items = await load(comments, prefixFor(ref));
    items.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    return json({ comments: items.map((c) => view(c, user)) });
  }

  if (!user) return error('Please sign in to comment.', 401);

  if (req.method === 'POST') {
    const { ref = '', text = '' } = await body(req);
    if (!validRef(ref)) return error('Invalid reference.');
    const clean = String(text).trim();
    if (!clean) return error('Comment cannot be empty.');
    if (clean.length > 1000) return error('Comments are limited to 1000 characters.');
    const id = `${Date.now()}-${randomUUID().slice(0, 8)}`;
    const comment = { id, ref, text: clean, userId: user.id, name: user.name, createdAt: new Date().toISOString(), likes: [] };
    await comments.setJSON(prefixFor(ref) + id, comment);
    return json({ comment: view(comment, user) }, 201);
  }

  const ref = url.searchParams.get('ref') || '';
  const id = url.searchParams.get('id') || '';
  if (!validRef(ref) || !/^[\w-]+$/.test(id)) return error('Invalid request.');
  const key = prefixFor(ref) + id;
  const existing = await comments.get(key);
  if (!existing) return error('Comment not found.', 404);

  // Toggle the viewer's "Amen" on a comment.
  if (req.method === 'PATCH') {
    const likes = new Set(existing.likes || []);
    likes.has(user.id) ? likes.delete(user.id) : likes.add(user.id);
    const updated = { ...existing, likes: [...likes] };
    await comments.setJSON(key, updated);
    return json({ comment: view(updated, user) });
  }

  if (req.method === 'DELETE') {
    if (existing.userId !== user.id) return error('You can only delete your own comments.', 403);
    await comments.delete(key);
    return json({ ok: true });
  }

  return error('Method not allowed', 405);
};

export const config = { path: '/api/comments' };
