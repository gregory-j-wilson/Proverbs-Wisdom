import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PassageCard from '../components/PassageCard.jsx';
import Discussion from '../components/Discussion.jsx';
import { HeartIcon } from '../components/Icons.jsx';
import { CATEGORIES, CATEGORY_MAP, cupsFor, groupPassages, versesIn } from '../data/proverbs.js';
import { useAuth } from '../lib/AuthContext.jsx';
import NotFound from './NotFound.jsx';

export default function Category() {
  const { id } = useParams();
  const cat = CATEGORY_MAP[id];
  const { user, isFavCategory, toggleCategory } = useAuth();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('');
  const [mode, setMode] = useState('all');
  const all = useMemo(() => (cat ? versesIn(cat.id) : []), [cat]);

  if (!cat) return <NotFound />;

  const isPrimary = (v) => v.cats[0] === cat.id;
  const list = all
    .filter((v) => mode === 'all' || isPrimary(v))
    .filter((v) => !filter || v.t.toLowerCase().includes(filter.toLowerCase()));
  const passages = groupPassages(list);
  const { minutes, cups } = cupsFor(all);
  const fav = isFavCategory(cat.id);
  const idx = CATEGORIES.indexOf(cat);
  const next = CATEGORIES[(idx + 1) % CATEGORIES.length];

  return (
    <div className="wrap section">
      <Link to="/categories" className="back">
        ← All categories
      </Link>
      <header className={`cat-hero accent-${cat.accent}`}>
        <h1>{cat.title}</h1>
        <p className="lede">{cat.description}</p>
        <div className="cat-meta">
          <span>{all.length} proverbs</span>
          <span>
            ☕ About {minutes} min · {cups} cup{cups > 1 ? 's' : ''} of coffee
          </span>
          <button
            className={`btn ${fav ? 'btn-gold' : 'btn-ghost'}`}
            onClick={() =>
              user ? toggleCategory(cat.id) : navigate('/login', { state: { msg: 'Sign in to save categories.', from: `/categories/${cat.id}` } })
            }
          >
            <HeartIcon filled={fav} /> {fav ? 'Saved' : 'Save category'}
          </button>
        </div>
      </header>

      <div className="toolbar">
        <input
          type="search"
          placeholder={`Filter ${cat.title.toLowerCase()}…`}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <div className="seg">
          <button className={mode === 'all' ? 'on' : ''} onClick={() => setMode('all')}>
            All related
          </button>
          <button className={mode === 'primary' ? 'on' : ''} onClick={() => setMode('primary')}>
            Main theme only
          </button>
        </div>
      </div>

      <p className="muted small">
        Showing {list.length} verses in {passages.length} passages, in Bible order.
      </p>
      <p className="select-hint"><span aria-hidden="true">✎</span><span><strong>Tap and drag to select and highlight words.</strong> Tap a word, then tap a second spot (or drag the handles) to select everything between. Tap ⋯ beside a verse to save, comment or copy.</span></p>
      <div className="verse-list">
        {passages.map((g) => (
          <PassageCard key={`${g[0].c}:${g[0].v}`} verses={g} hideCat={cat.id} term={filter} />
        ))}
      </div>

      <Discussion
        threadRef={`cat-${cat.id}`}
        title={`Talk about ${cat.title}`}
        intro={`How are you growing in ${cat.title.toLowerCase()}? Share a lesson, a struggle, a question, or a verse that helped.`}
        placeholder={`Share your thoughts on ${cat.title.toLowerCase()}…`}
      />

      <p className="center">
        <Link to={`/categories/${next.id}`} className="btn btn-ghost">
          Next category: {next.title} →
        </Link>
      </p>
    </div>
  );
}
