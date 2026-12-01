import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import Scripture from '../components/Scripture.jsx';
import { chapterVerses } from '../data/proverbs.js';
import { sectionBreaks } from '../data/sections.js';
import NotFound from './NotFound.jsx';

export default function Chapter() {
  const n = Number(useParams().n);
  const { hash } = useLocation();
  const verses = chapterVerses(n);

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const el = document.getElementById(hash.slice(1));
    if (el) {
      el.scrollIntoView({ block: 'center' });
      el.classList.remove('flash');
      void el.offsetWidth;
      el.classList.add('flash');
    }
  }, [hash, n]);

  if (!verses.length) return <NotFound />;

  return (
    <div className="wrap narrow section">
      <Link to="/chapters" className="back">
        ← All chapters
      </Link>
      <article className="chapter-card">
        <h1>Proverbs {n}</h1>
        <p className="muted small">Tap ⋯ beside any verse to save, comment on or copy it, or select several verses.</p>
        <Scripture verses={verses} breaks={sectionBreaks(n, verses)} anchors />
      </article>
      <div className="pager">
        {n > 1 ? <Link to={`/chapters/${n - 1}`}>← Proverbs {n - 1}</Link> : <span />}
        {n < 31 && <Link to={`/chapters/${n + 1}`}>Proverbs {n + 1} →</Link>}
      </div>
    </div>
  );
}
