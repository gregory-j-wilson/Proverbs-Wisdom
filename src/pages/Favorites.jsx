import { Link } from 'react-router-dom';
import CategoryCard from '../components/CategoryCard.jsx';
import PassageCard from '../components/PassageCard.jsx';
import CoffeeCup from '../components/CoffeeCup.jsx';
import { CATEGORY_MAP, getVerse, groupPassages, parseRef, passageOf } from '../data/proverbs.js';
import { useHighlights } from '../lib/Highlights.jsx';
import DeleteAccount from '../components/DeleteAccount.jsx';
import { useAuth } from '../lib/AuthContext.jsx';

export default function Favorites() {
  const { user, ready, favorites } = useAuth();
  const { byRef } = useHighlights();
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
  const highlighted = groupPassages(
    [...byRef.keys()]
      .map(getVerse)
      .filter(Boolean)
      .sort((a, b) => a.c - b.c || a.v - b.v)
  );
  const passages = favorites.verses
    .filter((r) => parseRef(r))
    .sort((a, b) => parseRef(a).c - parseRef(b).c || parseRef(a).from - parseRef(b).from)
    .map(passageOf)
    .filter((g) => g.length);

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
      {passages.length ? (
        <div className="verse-list">
          {passages.map((g) => (
            <PassageCard key={`${g[0].c}:${g[0].v}-${g.at(-1).v}`} verses={g} />
          ))}
        </div>
      ) : (
        <p className="muted">No verses saved yet. Tap ⋯ beside any verse, or the heart on a verse card, to keep it here.</p>
      )}

      <h2>My highlights</h2>
      {highlighted.length ? (
        <div className="verse-list">
          {highlighted.map((g) => (
            <PassageCard key={`hl-${g[0].c}:${g[0].v}`} verses={g} showCats={false} />
          ))}
        </div>
      ) : (
        <p className="muted">
          No highlights yet. Tap a word in any verse, tap a second spot, then pick a color.
        </p>
      )}
      <DeleteAccount />
    </div>
  );
}
