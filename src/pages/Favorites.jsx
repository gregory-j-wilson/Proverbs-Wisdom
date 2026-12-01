import { Link } from 'react-router-dom';
import CategoryCard from '../components/CategoryCard.jsx';
import VerseCard from '../components/VerseCard.jsx';
import CoffeeCup from '../components/CoffeeCup.jsx';
import { CATEGORY_MAP, getVerse } from '../data/proverbs.js';
import { useAuth } from '../lib/AuthContext.jsx';

export default function Favorites() {
  const { user, ready, favorites } = useAuth();
  if (!ready) return <div className="wrap section muted">Brewing…</div>;

  if (!user) {
    return (
      <div className="wrap narrow section center">
        <CoffeeCup size={120} />
        <h1>My Cup</h1>
        <p className="lede">Sign in to keep your favorite proverbs and categories in one place, ready with your coffee.</p>
        <Link to="/login" className="btn btn-gold">
          Sign in or create an account
        </Link>
      </div>
    );
  }

  const cats = favorites.categories.map((id) => CATEGORY_MAP[id]).filter(Boolean);
  const verses = favorites.verses
    .map(getVerse)
    .filter(Boolean)
    .sort((a, b) => a.c - b.c || a.v - b.v);

  return (
    <div className="wrap section">
      <p className="eyebrow">Welcome back, {user.name}</p>
      <h1>My Cup</h1>

      <h2>Saved categories</h2>
      {cats.length ? (
        <div className="cat-grid">
          {cats.map((c) => (
            <CategoryCard key={c.id} cat={c} />
          ))}
        </div>
      ) : (
        <p className="muted">
          No categories saved yet. <Link to="/categories">Browse categories</Link> and tap “Save category”.
        </p>
      )}

      <h2>Saved verses</h2>
      {verses.length ? (
        <div className="verse-list">
          {verses.map((v) => (
            <VerseCard key={`${v.c}:${v.v}`} verse={v} />
          ))}
        </div>
      ) : (
        <p className="muted">No verses saved yet. Tap the heart on any proverb to keep it here.</p>
      )}
    </div>
  );
}
