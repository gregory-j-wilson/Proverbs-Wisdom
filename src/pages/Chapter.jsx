import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import VerseCard from '../components/VerseCard.jsx';
import { chapterVerses } from '../data/proverbs.js';
import NotFound from './NotFound.jsx';

export default function Chapter() {
  const n = Number(useParams().n);
  const { hash } = useLocation();
  const verses = chapterVerses(n);

  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) {
      el.scrollIntoView({ block: 'center' });
      el.classList.add('flash');
    }
  }, [hash, n]);

  if (!verses.length) return <NotFound />;

  return (
    <div className="wrap narrow section">
      <Link to="/chapters" className="back">
        ← All chapters
      </Link>
      <h1>Proverbs {n}</h1>
      <div className="verse-list">
        {verses.map((v) => (
          <div id={`v${v.v}`} key={v.v}>
            <VerseCard verse={v} />
          </div>
        ))}
      </div>
      <div className="pager">
        {n > 1 ? <Link to={`/chapters/${n - 1}`}>← Proverbs {n - 1}</Link> : <span />}
        {n < 31 && <Link to={`/chapters/${n + 1}`}>Proverbs {n + 1} →</Link>}
      </div>
    </div>
  );
}
