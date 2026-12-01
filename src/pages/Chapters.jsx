import { Link } from 'react-router-dom';
import { chapterVerses } from '../data/proverbs.js';

const SECTIONS = [
  [1, 9, 'A father’s instruction & Wisdom’s call'],
  [10, 22, 'The proverbs of Solomon'],
  [22, 24, 'Sayings of the wise'],
  [25, 29, 'Proverbs copied by Hezekiah’s men'],
  [30, 30, 'The words of Agur'],
  [31, 31, 'The words of King Lemuel & the worthy woman'],
];

export default function Chapters() {
  return (
    <div className="wrap section">
      <p className="eyebrow">Read straight through</p>
      <h1>Chapters</h1>
      <p className="lede">
        Thirty-one chapters, one for each day of the month. Many readers take the chapter matching today’s date with
        their morning coffee.
      </p>
      <p>
        <Link className="btn btn-gold" to={`/chapters/${Math.min(new Date().getDate(), 31)}`}>
          Today’s chapter: Proverbs {Math.min(new Date().getDate(), 31)}
        </Link>
      </p>
      <div className="sections-list">
        {SECTIONS.map(([a, b, label]) => (
          <p key={label}>
            <strong>{a === b ? a : `${a}–${b}`}</strong> {label}
          </p>
        ))}
      </div>
      <div className="chapter-grid">
        {Array.from({ length: 31 }, (_, i) => i + 1).map((c) => (
          <Link key={c} to={`/chapters/${c}`} className="chapter-tile">
            <span>{c}</span>
            <small>{chapterVerses(c).length} verses</small>
          </Link>
        ))}
      </div>
    </div>
  );
}
