import CategoryCard from '../components/CategoryCard.jsx';
import { CATEGORIES } from '../data/proverbs.js';

export default function Categories() {
  return (
    <div className="wrap section">
      <p className="eyebrow">Choose a topic</p>
      <h1>Categories of Wisdom</h1>
      <p className="lede">
        Pick what you want to become wise in. Many proverbs touch more than one area of life, so you’ll find some
        verses in several categories.
      </p>
      <div className="cat-grid">
        {CATEGORIES.map((c) => (
          <CategoryCard key={c.id} cat={c} />
        ))}
      </div>
    </div>
  );
}
