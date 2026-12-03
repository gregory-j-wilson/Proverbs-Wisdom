import { useState } from 'react';
import { displayRef, useSelection } from '../lib/Selection.jsx';
import { CommentItem } from './Comments.jsx';

// Feed of the newest verse reflections in a chapter. Tapping the verse label
// opens that verse with its comments.
export default function ChapterReflections({ items, setItems }) {
  const { openComments } = useSelection();
  const [shown, setShown] = useState(6);
  if (!items?.length) return null;
  const replace = (c) => setItems((list) => list.map((x) => (x.id === c.id ? c : x)));

  return (
    <section className="discussion reflections-feed">
      <h2>Recent reflections on these verses</h2>
      <ul className="comments-list">
        {items.slice(0, shown).map((c) => (
          <CommentItem
            key={c.id}
            c={c}
            onChange={replace}
            label={
              <button className="ref-chip" onClick={() => openComments(c.ref)}>
                on {displayRef(c.ref).replace('Proverbs ', '')}
              </button>
            }
          />
        ))}
      </ul>
      {items.length > shown && (
        <button className="btn btn-ghost" onClick={() => setShown((n) => n + 10)}>
          Show more reflections
        </button>
      )}
    </section>
  );
}
