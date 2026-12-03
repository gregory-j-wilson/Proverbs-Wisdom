import { Fragment, useMemo } from 'react';
import { parseRef } from '../data/proverbs.js';
import { useAuth } from '../lib/AuthContext.jsx';
import { useSelection } from '../lib/Selection.jsx';
import VerseText from './VerseText.jsx';
import { useHighlights } from '../lib/Highlights.jsx';

// Verses on their own lines with superscript numbers, a ⋯ options button to the
// left of each, and optional section headings / breaks (Map verse -> heading).
export default function Scripture({ verses, breaks, term, anchors, counts }) {
  const { open, isSelected, openComments } = useSelection();
  const { favorites } = useAuth();
  const { clearSel } = useHighlights();

  const saved = useMemo(() => {
    const set = new Set();
    for (const ref of favorites.verses) {
      const p = parseRef(ref);
      if (p) for (let v = p.from; v <= p.to; v++) set.add(`${p.c}:${v}`);
    }
    return set;
  }, [favorites.verses]);

  return (
    <div className="scripture">
      {verses.map((v) => {
        const brk = breaks?.get(v.v);
        const selected = isSelected(v);
        const isSaved = saved.has(`${v.c}:${v.v}`);
        return (
          <Fragment key={`${v.c}:${v.v}`}>
            {brk !== undefined && v !== verses[0] && (brk ? null : <div className="section-break" aria-hidden="true" />)}
            {brk && <h3 className="section-heading">{brk}</h3>}
            <div className={`sv ${selected ? 'sel' : ''}`} id={anchors ? `v${v.v}` : undefined}>
              <button
                className={`vdot ${isSaved ? 'saved' : ''} ${selected ? 'on' : ''}`}
                onClick={() => {
                  clearSel();
                  open(v.c, v.v);
                }}
                aria-label={`Options for verse ${v.v}${isSaved ? ' (saved)' : ''}`}
                title={isSaved ? 'Saved · options' : 'Save, comment or copy'}
              >
                {isSaved ? '♥' : '⋯'}
              </button>
              <p>
                <sup className="notranslate" translate="no">{v.v}</sup>
                <VerseText verse={v} term={term} />
                {counts?.get(v.v) && (
                  <button
                    className="comment-bubble notranslate"
                    translate="no"
                    onClick={() => openComments(counts.get(v.v).ref)}
                    aria-label={`${counts.get(v.v).count} reflections on verse ${v.v}`}
                    title="Read reflections"
                  >
                    💬 {counts.get(v.v).count}
                  </button>
                )}
              </p>
            </div>
          </Fragment>
        );
      })}
    </div>
  );
}
