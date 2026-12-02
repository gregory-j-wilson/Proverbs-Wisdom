import { store } from '../lib/store.mjs';
import { json, error, body } from '../lib/http.mjs';
import { userFromRequest } from '../lib/auth.mjs';

// A user's highlights: [{ ref: "c:v", start, end, color }] where start/end are
// character offsets into the verse text.
const REF = /^\d{1,2}:\d{1,2}$/;
const COLORS = new Set(['gold', 'green', 'purple', 'rose']);
const MAX = 5000;

function clean(items) {
  if (!Array.isArray(items)) return [];
  return items
    .filter(
      (h) =>
        h && REF.test(h.ref) && COLORS.has(h.color) &&
        Number.isInteger(h.start) && Number.isInteger(h.end) &&
        h.start >= 0 && h.end > h.start && h.end <= 2000
    )
    .slice(0, MAX)
    .map(({ ref, start, end, color }) => ({ ref, start, end, color }));
}

export default async (req) => {
  const user = await userFromRequest(req);
  if (!user) return error('Please sign in.', 401);
  const highlights = store('highlights');

  if (req.method === 'GET') return json((await highlights.get(user.id)) || { items: [] });
  if (req.method === 'PUT') {
    const data = await body(req);
    const next = { items: clean(data.items), updatedAt: new Date().toISOString() };
    await highlights.setJSON(user.id, next);
    return json(next);
  }
  return error('Method not allowed', 405);
};

export const config = { path: '/api/highlights' };
