import VERSES from './proverbs.json';
import { CATEGORIES, CATEGORY_MAP } from './categories.js';

export { VERSES, CATEGORIES, CATEGORY_MAP };

export const refOf = (v) => `${v.c}:${v.v}`;

// Refs are "c:v" for one verse or "c:v-w" for a range within a chapter.
export function parseRef(ref) {
  const m = /^(\d{1,2}):(\d{1,2})(?:-(\d{1,2}))?$/.exec(ref || '');
  if (!m) return null;
  const c = +m[1], from = +m[2], to = m[3] ? +m[3] : from;
  return to >= from ? { c, from, to } : null;
}
export const makeRef = (c, from, to = from) => (to > from ? `${c}:${from}-${to}` : `${c}:${from}`);
export function passageOf(ref) {
  const p = parseRef(ref);
  return p ? VERSES.filter((v) => v.c === p.c && v.v >= p.from && v.v <= p.to) : [];
}
export function passageText(ref, withNumbers = true) {
  const vs = passageOf(ref);
  if (vs.length === 1) return vs[0].t;
  return vs.map((v) => (withNumbers ? `${v.v} ${v.t}` : v.t)).join(' ');
}

// Group verses into runs of consecutive verses in the same chapter.
export function groupPassages(verses) {
  const groups = [];
  for (const v of verses) {
    const g = groups.at(-1);
    const last = g && g.at(-1);
    if (last && last.c === v.c && last.v === v.v - 1) g.push(v);
    else groups.push([v]);
  }
  return groups;
}
const BY_REF = new Map(VERSES.map((v) => [refOf(v), v]));
export const getVerse = (ref) => BY_REF.get(ref);
export const getRange = (c, from, to) => VERSES.filter((v) => v.c === c && v.v >= from && v.v <= to);
export const chapterLength = (c) => VERSES.filter((v) => v.c === c).length;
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
