import { Link } from 'react-router-dom';
import { CATEGORY_MAP, makeRef } from '../data/proverbs.js';
import { displayRef } from '../lib/Selection.jsx';
import Scripture from './Scripture.jsx';

export default function PassageCard({ verses, hideCat, term, showCats = true }) {
  const first = verses[0];
  const ref = makeRef(first.c, first.v, verses.at(-1).v);
  const cats = [...new Set(verses.flatMap((v) => v.cats))].filter((c) => c !== hideCat);
  return (
    <article className="verse-card passage-card">
      <Link to={`/chapters/${first.c}#v${first.v}`} className="verse-ref">
        {displayRef(ref)}
      </Link>
      <Scripture verses={verses} term={term} />
      {showCats && cats.length > 0 && (
        <div className="chips">
          {cats.map((id) => (
            <Link key={id} to={`/categories/${id}`} className={`chip chip-${CATEGORY_MAP[id].accent}`}>
              {CATEGORY_MAP[id].title}
            </Link>
          ))}
        </div>
      )}
    </article>
  );
}
