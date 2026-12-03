import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import Scripture from '../components/Scripture.jsx';
import Discussion from '../components/Discussion.jsx';
import ChapterReflections from '../components/ChapterReflections.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/AuthContext.jsx';
import { chapterVerses, parseRef } from '../data/proverbs.js';
import { sectionBreaks } from '../data/sections.js';
import NotFound from './NotFound.jsx';

export default function Chapter() {
  const n = Number(useParams().n);
  const { hash } = useLocation();
  const verses = chapterVerses(n);
  const { user } = useAuth();
  const [feed, setFeed] = useState([]);

  // All verse reflections in this chapter: drives the feed and the counts.
  useEffect(() => {
    let live = true;
    const load = () =>
      api(`comments?chapter=${n}`)
        .then((d) => live && setFeed(d.comments))
        .catch(() => live && setFeed([]));
    load();
    const onChange = (e) => {
      if (!e.detail?.ref?.startsWith('ch-')) load();
    };
    window.addEventListener('pw-comments-changed', onChange);
    return () => {
      live = false;
      window.removeEventListener('pw-comments-changed', onChange);
    };
  }, [n, user]);

  const counts = useMemo(() => {
    const m = new Map();
    for (const c of feed) {
      const p = parseRef(c.ref);
      if (!p) continue;
      const cur = m.get(p.from);
      m.set(p.from, { count: (cur?.count || 0) + 1, ref: cur?.ref || c.ref });
    }
    return m;
  }, [feed]);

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
        <p className="select-hint"><span aria-hidden="true">✎</span><span><strong>Tap and drag to select and highlight words.</strong> Tap a word, then tap a second spot (or drag the handles) to select everything between. Tap ⋯ beside a verse to save, comment or copy.</span></p>
        <Scripture verses={verses} breaks={sectionBreaks(n, verses)} anchors counts={counts} />
      </article>
      <ChapterReflections items={feed} setItems={setFeed} />
      <Discussion
        threadRef={`ch-${n}`}
        title={`Discuss Proverbs ${n}`}
        intro="What stood out to you in this chapter? Share a thought, a question, or how it applies to your life."
        placeholder={`Share your thoughts on Proverbs ${n}…`}
      />
      <div className="pager">
        {n > 1 ? <Link to={`/chapters/${n - 1}`}>← Proverbs {n - 1}</Link> : <span />}
        {n < 31 && <Link to={`/chapters/${n + 1}`}>Proverbs {n + 1} →</Link>}
      </div>
    </div>
  );
}
