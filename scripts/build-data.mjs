// Builds src/data/proverbs.json from the WMB source text, tagging every verse
// with one or more wisdom categories. Run: npm run build:data
import { readFileSync, writeFileSync } from 'node:fs';
import { CATEGORIES } from '../src/data/categories.js';

const src = JSON.parse(readFileSync(new URL('../data/wmb-proverbs-source.json', import.meta.url)));

const verses = [];
for (const ch of src.chapters) {
  for (const v of ch.verses) {
    verses.push({ c: Number(ch.chapter), v: Number(v.verse), t: v.text.trim() });
  }
}
verses.sort((a, b) => a.c - b.c || a.v - b.v);

// Passage-level assignments: discourses whose verses belong together.
const PASSAGES = [
  [1, 1, 1, 7, ['foundation', 'wisdom']],
  [1, 8, 1, 9, ['teachable', 'family']],
  [1, 10, 1, 19, ['companions', 'wicked']],
  [1, 20, 1, 33, ['wisdom', 'teachable']],
  [2, 1, 2, 15, ['wisdom']],
  [2, 16, 2, 19, ['purity']],
  [3, 1, 3, 12, ['foundation']],
  [3, 13, 3, 26, ['wisdom']],
  [3, 27, 3, 35, ['neighbor']],
  [4, 1, 4, 13, ['wisdom', 'family']],
  [4, 14, 4, 19, ['companions', 'wicked']],
  [4, 20, 4, 27, ['heart']],
  [5, 1, 5, 23, ['purity']],
  [6, 1, 6, 5, ['money']],
  [6, 6, 6, 11, ['work']],
  [6, 12, 6, 19, ['wicked']],
  [6, 20, 6, 35, ['purity']],
  [7, 1, 7, 27, ['purity']],
  [8, 1, 8, 36, ['wisdom']],
  [9, 1, 9, 12, ['wisdom']],
  [9, 13, 9, 18, ['fools', 'purity']],
  [22, 17, 22, 21, ['teachable']],
  [23, 1, 23, 3, ['self-control', 'leadership']],
  [23, 26, 23, 28, ['purity']],
  [23, 29, 23, 35, ['self-control']],
  [24, 30, 24, 34, ['work']],
  [27, 23, 27, 27, ['work']],
  [30, 1, 30, 9, ['foundation', 'humility']],
  [30, 15, 30, 33, ['nature']],
  [31, 1, 31, 9, ['leadership', 'self-control']],
  [31, 10, 31, 31, ['family', 'work']],
];

const inPassage = (x, [c1, v1, c2, v2]) =>
  (x.c > c1 || (x.c === c1 && x.v >= v1)) && (x.c < c2 || (x.c === c2 && x.v <= v2));

for (const verse of verses) {
  const cats = new Set();
  for (const p of PASSAGES) if (inPassage(verse, p)) p[4].forEach((k) => cats.add(k));
  for (const cat of CATEGORIES) {
    if (cat.match && cat.match.some((re) => re.test(verse.t))) cats.add(cat.id);
  }
  verse.cats = [...cats];
}

// Any verse still untagged inherits from its neighbor in the same chapter.
for (let pass = 0; pass < 3; pass++) {
  verses.forEach((verse, i) => {
    if (verse.cats.length) return;
    const prev = verses[i - 1];
    const next = verses[i + 1];
    const n = prev && prev.c === verse.c && prev.cats.length ? prev : next && next.c === verse.c ? next : null;
    if (n && n.cats.length) verse.cats = [n.cats[0]];
  });
}

const order = CATEGORIES.map((c) => c.id);
for (const v of verses) v.cats.sort((a, b) => order.indexOf(a) - order.indexOf(b));

const untagged = verses.filter((v) => !v.cats.length);
if (untagged.length) {
  console.error('Untagged verses:', untagged.map((v) => `${v.c}:${v.v}`).join(', '));
  process.exit(1);
}

writeFileSync(new URL('../src/data/proverbs.json', import.meta.url), JSON.stringify(verses));
const counts = Object.fromEntries(order.map((id) => [id, verses.filter((v) => v.cats.includes(id)).length]));
console.log(`Wrote ${verses.length} verses.`, counts);
