import { refOf } from '../data/proverbs.js';
import { useHighlights } from '../lib/Highlights.jsx';
import { segments } from '../lib/highlightRanges.js';

function withTerm(text, term, keyBase) {
  if (!term) return text;
  const re = new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig');
  return text.split(re).map((part, i) => (i % 2 ? <mark key={`${keyBase}-${i}`}>{part}</mark> : part));
}

// A verse's text with the user's saved highlights (and an optional search term).
// data-ref lets the highlight toolbar map a text selection back to this verse.
export default function VerseText({ verse, term }) {
  const ref = refOf(verse);
  const { byRef } = useHighlights();
  return (
    <span className="vt" data-ref={ref}>
      {segments(verse.t, byRef.get(ref)).map((seg, i) =>
        seg.color ? (
          <span key={i} className={`hl hl-${seg.color}`}>
            {withTerm(seg.text, term, i)}
          </span>
        ) : (
          <span key={i}>{withTerm(seg.text, term, i)}</span>
        )
      )}
    </span>
  );
}
