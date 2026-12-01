import VERSES from './proverbs.json';
import { CATEGORIES, CATEGORY_MAP } from './categories.js';

export { VERSES, CATEGORIES, CATEGORY_MAP };

export const refOf = (v) => `${v.c}:${v.v}`;
const BY_REF = new Map(VERSES.map((v) => [refOf(v), v]));
export const getVerse = (ref) => BY_REF.get(ref);
export const getRange = (c, from, to) => VERSES.filter((v) => v.c === c && v.v >= from && v.v <= to);
export const chapterVerses = (c) => VERSES.filter((v) => v.c === c);
export const versesIn = (catId) => VERSES.filter((v) => v.cats.includes(catId));
export const countIn = Object.fromEntries(CATEGORIES.map((c) => [c.id, versesIn(c.id).length]));

// The same verse for everyone on a given day.
export function verseOfTheDay(date = new Date()) {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5);
  return VERSES[(day * 7919) % VERSES.length];
}

export const randomVerse = () => VERSES[Math.floor(Math.random() * VERSES.length)];

// A rough "cups of coffee" reading time: ~4 minutes per cup at ~200 wpm.
export function cupsFor(verses) {
  const words = verses.reduce((n, v) => n + v.t.split(/\s+/).length, 0);
  const minutes = Math.max(1, Math.round(words / 200));
  return { minutes, cups: Math.max(1, Math.round(minutes / 4)) };
}
