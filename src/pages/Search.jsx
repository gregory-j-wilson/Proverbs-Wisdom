import { useSearchParams } from 'react-router-dom';
import VerseCard from '../components/VerseCard.jsx';
import { SearchIcon } from '../components/Icons.jsx';
import { VERSES } from '../data/proverbs.js';

export default function Search() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const term = q.trim().toLowerCase();
  const results = term.length >= 2 ? VERSES.filter((v) => v.t.toLowerCase().includes(term)) : [];

  return (
    <div className="wrap narrow section">
      <p className="eyebrow">Find a word</p>
      <h1>Search Proverbs</h1>
      <label className="search-box">
        <SearchIcon />
        <input
          autoFocus
          type="search"
          placeholder="Try “tongue”, “friend”, “honey”, “gold”…"
          value={q}
          onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })}
        />
      </label>
      {term.length >= 2 && (
        <p className="muted small">
          {results.length} verse{results.length === 1 ? '' : 's'} found
        </p>
      )}
      <div className="verse-list">
        {results.slice(0, 200).map((v) => (
          <VerseCard key={`${v.c}:${v.v}`} verse={v} term={q.trim()} />
        ))}
      </div>
    </div>
  );
}
