import { useState } from 'react';
import { Link } from 'react-router-dom';
import CoffeeCup from '../components/CoffeeCup.jsx';
import CoffeeBeans from '../components/CoffeeBeans.jsx';
import VerseCard from '../components/VerseCard.jsx';
import CategoryCard from '../components/CategoryCard.jsx';
import { CATEGORIES, VERSES, getVerse, randomVerse } from '../data/proverbs.js';
import { useAuth } from '../lib/AuthContext.jsx';

export default function Home() {
  const today = Math.min(new Date().getDate(), 31);
  const [refill, setRefill] = useState(null);
  const foundation = getVerse('1:7');
  const { user, ready } = useAuth();
  const guest = ready && !user;

  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <div>
            <p className="eyebrow">Pour a cup · Sit with wisdom</p>
            <h1>
              Proverbs<em>Wisdom</em>
            </h1>
            <p className="lede">
              All {VERSES.length} verses of Proverbs, sorted by the kind of wisdom you’re looking for: money, words,
              friendship, family, work, anger, and more. Read in the World Messianic Bible.
            </p>
            <div className="hero-actions">
              <Link to="/introduction" className="btn btn-gold">
                Start with the foundation
              </Link>
              <Link to="/categories" className="btn btn-ghost">
                Browse categories
              </Link>
            </div>
            {guest && (
              <div className="hero-join">
                <Link to="/login?mode=join" className="btn btn-join">
                  ☕ Join the Club
                </Link>
                <Link to="/login" className="btn btn-signin">
                  Sign in
                </Link>
                <span className="hero-join-note">Free · save verses, highlight and join the conversation</span>
              </div>
            )}
          </div>
          <div className="hero-cup">
            <CoffeeCup size={200} />
          </div>
        </div>
      </section>

      <section className="brew-band">
        <CoffeeBeans corner="top-right" />
        <CoffeeBeans corner="bottom-left" />
        <div className="wrap">
          <p className="eyebrow">Today’s Brew</p>
          <h2>Proverbs {today}</h2>
          <p className="brew-text">Read today’s chapter with your morning coffee. Thirty-one chapters, one for each day of the month.</p>
          <Link to={`/chapters/${today}`} className="btn btn-gold">
            Read Proverbs {today}
          </Link>
        </div>
      </section>

      <section className="foundation-band">
        <div className="wrap">
          <p className="eyebrow">The first sip</p>
          <blockquote>“{foundation.t}”</blockquote>
          <p className="cite">Proverbs 1:7</p>
          <Link to="/introduction" className="btn btn-ghost">
            Why wisdom starts here →
          </Link>
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <h2>What do you want to be wise in?</h2>
          <p className="muted">Twenty categories of wisdom. Every proverb is in at least one.</p>
        </div>
        <div className="cat-grid">
          {CATEGORIES.slice(0, 8).map((c) => (
            <CategoryCard key={c.id} cat={c} />
          ))}
        </div>
        <p className="center">
          <Link to="/categories" className="btn btn-ghost">
            See all {CATEGORIES.length} categories
          </Link>
        </p>
      </section>

      {guest && (
        <section className="club-band">
          <div className="wrap club-inner">
            <div>
              <p className="eyebrow">The ProverbsWisdom Club</p>
              <h2>Pull up a chair. Grow wise together.</h2>
              <ul className="club-perks">
                <li>♥ Save favorite verses and categories to <em>My Cup</em></li>
                <li>✎ Highlight words in four colors</li>
                <li>💬 Join discussions on every chapter and category</li>
                <li>🙏 Say “Amen” to other readers’ reflections</li>
              </ul>
            </div>
            <div className="club-actions">
              <Link to="/login?mode=join" className="btn btn-join big">
                ☕ Join the Club
              </Link>
              <Link to="/login" className="btn btn-signin big">
                I already have an account
              </Link>
              <p className="small">Free, always. Just a name, email and password.</p>
            </div>
          </div>
        </section>
      )}

      <section className="wrap section refill">
        <div className="section-head">
          <h2>Coffee Break</h2>
          <p className="muted">Five minutes? Pour a random proverb and think on it.</p>
        </div>
        {refill && <VerseCard verse={refill} />}
        <p className="center">
          <button className="btn btn-purple" onClick={() => setRefill(randomVerse())}>
            {refill ? 'Pour another cup' : 'Pour me a proverb'}
          </button>
        </p>
      </section>
    </>
  );
}
