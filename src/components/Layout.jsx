import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext.jsx';
import { useSelection } from '../lib/Selection.jsx';
import { BeanIcon, MenuIcon } from './Icons.jsx';
import LanguagePicker from './LanguagePicker.jsx';
import WelcomeNotice from './WelcomeNotice.jsx';

const NAV = [
  ['/introduction', 'Introduction'],
  ['/categories', 'Categories'],
  ['/chapters', 'Chapters'],
  ['/search', 'Search'],
  ['/favorites', 'My Cup'],
];

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { sel } = useSelection();

  useEffect(() => {
    setOpen(false);
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className={`app ${sel ? 'sheet-open' : ''}`}>
      <header className="site-header">
        <div className="wrap header-inner">
          <Link to="/" className="brand notranslate" translate="no">
            <BeanIcon width={26} height={26} />
            <span>
              Proverbs<em>Wisdom</em>
            </span>
          </Link>
          <button className="menu-btn" onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open}>
            <MenuIcon />
          </button>
          <nav className={`nav ${open ? 'open' : ''}`}>
            {NAV.map(([to, label]) => (
              <NavLink key={to} to={to}>
                {label}
              </NavLink>
            ))}
            <LanguagePicker />
            {user ? (
              <button className="nav-user" onClick={logout} title="Sign out">
                {user.name.split(' ')[0]} · Sign out
              </button>
            ) : (
              <div className="nav-auth">
                <Link to="/login" className="nav-cta">
                  Sign in
                </Link>
                <Link to="/login?mode=join" className="nav-join">
                  Join the Club
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>
      <WelcomeNotice />
      <main>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="wrap">
          <p className="footer-verse">“Through wisdom a house is built; by understanding it is established.” <span>Proverbs 24:3</span></p>
          <p className="fine">
            Scripture quotations from the World Messianic Bible (WMB), public domain. Brewed with care ☕ ·{' '}
            <Link to="/privacy">Privacy</Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
