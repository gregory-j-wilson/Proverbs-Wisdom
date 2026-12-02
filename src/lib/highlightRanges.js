// Pure helpers for per-verse highlight ranges. Ranges never overlap: painting a
// new range cuts it out of existing ones first, so the newest color wins.

const cut = (items, ref, start, end) =>
  items.flatMap((h) => {
    if (h.ref !== ref || h.end <= start || h.start >= end) return [h];
    const out = [];
    if (h.start < start) out.push({ ...h, end: start });
    if (h.end > end) out.push({ ...h, start: end });
    return out;
  });

// Trim whitespace off range edges, drop empty ranges, and merge touching
// ranges of the same color so the data stays small.
function normalize(items, ref, text) {
  const mine = items
    .filter((h) => h.ref === ref)
    .map((h) => {
      let { start, end } = h;
      if (text) {
        while (start < end && /\s/.test(text[start])) start++;
        while (end > start && /\s/.test(text[end - 1])) end--;
      }
      return { ...h, start, end };
    })
    .filter((h) => h.end > h.start)
    .sort((a, b) => a.start - b.start);
  const merged = [];
  for (const h of mine) {
    const last = merged.at(-1);
    if (last && last.color === h.color && last.end >= h.start) last.end = Math.max(last.end, h.end);
    else merged.push({ ...h });
  }
  return [...items.filter((h) => h.ref !== ref), ...merged];
}

// spans: [{ ref, start, end }]; color: a color name, or null to erase.
// getText(ref) returns the verse text, used to trim whitespace.
export function applySpans(items, spans, color, getText) {
  let next = items;
  for (const s of spans) {
    next = cut(next, s.ref, s.start, s.end);
    if (color) next = [...next, { ref: s.ref, start: s.start, end: s.end, color }];
    next = normalize(next, s.ref, getText?.(s.ref));
  }
  return next;
}

// Split text into [{ text, color }] pieces for rendering.
export function segments(text, ranges) {
  if (!ranges?.length) return [{ text, color: null }];
  const out = [];
  let pos = 0;
  for (const r of [...ranges].sort((a, b) => a.start - b.start)) {
    const s = Math.max(r.start, pos);
    const e = Math.min(r.end, text.length);
    if (e <= s) continue;
    if (s > pos) out.push({ text: text.slice(pos, s), color: null });
    out.push({ text: text.slice(s, e), color: r.color });
    pos = e;
  }
  if (pos < text.length) out.push({ text: text.slice(pos), color: null });
  return out;
}

// Expand [start, end) outward to whole words.
export function snapToWords(text, start, end) {
  const word = /[\p{L}\p{N}’'-]/u;
  while (start > 0 && word.test(text[start - 1]) && word.test(text[start])) start--;
  while (end < text.length && word.test(text[end]) && word.test(text[end - 1])) end++;
  while (start < end && /\s/.test(text[start])) start++;
  while (end > start && /\s/.test(text[end - 1])) end--;
  return [start, end];
}
