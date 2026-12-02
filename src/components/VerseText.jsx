import { refOf } from '../data/proverbs.js';
import { useHighlights } from '../lib/Highlights.jsx';

function withTerm(text, term, keyBase) {
  if (!term) return text;
  const re = new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig');
  return text.split(re).map((part, i) => (i % 2 ? <mark key={`${keyBase}-${i}`}>{part}</mark> : part));
}

// A verse's text with saved highlights, the current text selection (tinted, with
// drag handles at its ends) and an optional search term. data-ref lets the
// selection code map screen points back to positions in this verse.
export default function VerseText({ verse, term }) {
  const ref = refOf(verse);
  const { byRef, sel, selSpans, beginHandleDrag } = useHighlights();
  const text = verse.t;
  const hls = byRef.get(ref) || [];
  const s = selSpans.get(ref);
  const showStart = s && sel.start.ref === ref && sel.start.off === s.start;
  const showEnd = s && sel.end.ref === ref && sel.end.off === s.end;

  // Cut points from highlight and selection edges.
  const cuts = new Set([0, text.length]);
  for (const h of hls) cuts.add(Math.min(h.start, text.length)).add(Math.min(h.end, text.length));
  if (s) cuts.add(s.start).add(s.end);
  const points = [...cuts].sort((a, b) => a - b);

  const parts = [];
  const handle = (which) => (
    <span key={`h-${which}`} className={`sel-handle ${which}`} aria-hidden="true">
      <span className="sel-knob" onPointerDown={(e) => beginHandleDrag(which, e)} />
    </span>
  );

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    if (showStart && a === s.start) parts.push(handle('start'));
    const color = hls.find((h) => h.start <= a && h.end >= b)?.color;
    const selected = s && a >= s.start && b <= s.end;
    const cls = [color && `hl hl-${color}`, selected && 'tsel'].filter(Boolean).join(' ');
    parts.push(
      <span key={a} className={cls || undefined}>
        {withTerm(text.slice(a, b), term, a)}
      </span>
    );
    if (showEnd && b === s.end) parts.push(handle('end'));
  }

  return (
    <span className="vt" data-ref={ref}>
      {parts}
    </span>
  );
}
