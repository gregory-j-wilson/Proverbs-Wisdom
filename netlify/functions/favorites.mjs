import { store } from '../lib/store.mjs';
import { json, error, body } from '../lib/http.mjs';
import { userFromRequest } from '../lib/auth.mjs';

const REF = /^\d{1,2}:\d{1,2}(-\d{1,2})?$/;
const CAT = /^[a-z-]{2,30}$/;
const clean = (list, re, max) =>
  Array.isArray(list) ? [...new Set(list.filter((x) => typeof x === 'string' && re.test(x)))].slice(0, max) : [];

export default async (req) => {
  const user = await userFromRequest(req);
  if (!user) return error('Please sign in.', 401);
  const favorites = store('favorites');

  if (req.method === 'GET') {
    return json((await favorites.get(user.id)) || { categories: [], verses: [] });
  }
  if (req.method === 'PUT') {
    const data = await body(req);
    const next = {
      categories: clean(data.categories, CAT, 50),
      verses: clean(data.verses, REF, 1000),
      updatedAt: new Date().toISOString(),
    };
    await favorites.setJSON(user.id, next);
    return json(next);
  }
  return error('Method not allowed', 405);
};

export const config = { path: '/api/favorites' };
