import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CATEGORY_MAP, refOf } from '../data/proverbs.js';
import { useAuth } from '../lib/AuthContext.jsx';
import { HeartIcon, CommentIcon, CopyIcon } from './Icons.jsx';
import Comments from './Comments.jsx';

function highlight(text, term) {
  if (!term) return text;
  const re = new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig');
  return text.split(re).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

export default function VerseCard({ verse, showCats = true, hideCat, term, featured }) {
  const ref = refOf(verse);
  const { user, isFavVerse, toggleVerse } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const fav = isFavVerse(ref);

  const onFav = () => (user ? toggleVerse(ref) : navigate('/login', { state: { msg: 'Sign in to save verses to your cup.', from: location.pathname + location.search } }));
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(`“${verse.t}” — Proverbs ${ref} (WMB)`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <article className={`verse-card ${featured ? 'featured' : ''}`}>
      <div className="verse-head">
        <Link to={`/chapters/${verse.c}#v${verse.v}`} className="verse-ref">
          Proverbs {ref}
        </Link>
        <div className="verse-actions">
          <button className={`icon-btn ${fav ? 'on' : ''}`} onClick={onFav} aria-pressed={fav} title={fav ? 'Remove from favorites' : 'Save to favorites'}>
            <HeartIcon filled={fav} />
          </button>
          <button className={`icon-btn ${showComments ? 'on' : ''}`} onClick={() => setShowComments((s) => !s)} title="Reflections" aria-expanded={showComments}>
            <CommentIcon />
          </button>
          <button className="icon-btn" onClick={onCopy} title="Copy verse">
            {copied ? <span className="small">Copied</span> : <CopyIcon />}
          </button>
        </div>
      </div>
      <p className="verse-text">{highlight(verse.t, term)}</p>
      {showCats && (
        <div className="chips">
          {verse.cats
            .filter((c) => c !== hideCat)
            .map((id) => (
              <Link key={id} to={`/categories/${id}`} className={`chip chip-${CATEGORY_MAP[id].accent}`}>
                {CATEGORY_MAP[id].title}
              </Link>
            ))}
        </div>
      )}
      {showComments && <Comments verseRef={ref} />}
    </article>
  );
}
