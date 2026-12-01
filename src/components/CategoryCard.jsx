import { Link } from 'react-router-dom';
import { countIn } from '../data/proverbs.js';

export default function CategoryCard({ cat }) {
  return (
    <Link to={`/categories/${cat.id}`} className={`cat-card accent-${cat.accent}`}>
      <span className="cat-blend">{cat.blend}</span>
      <h3>{cat.title}</h3>
      <p>{cat.subtitle}</p>
      <span className="cat-count">{countIn[cat.id]} proverbs</span>
    </Link>
  );
}
