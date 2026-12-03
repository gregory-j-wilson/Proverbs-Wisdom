import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext.jsx';

// Light-green "welcome" notice shown after signing in or creating an account.
export default function WelcomeNotice() {
  const { notice, dismissNotice } = useAuth();

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(dismissNotice, 7000);
    return () => clearTimeout(t);
  }, [notice, dismissNotice]);

  if (!notice) return null;
  const first = notice.name.split(' ')[0];

  return (
    <div className="welcome-notice" role="status" aria-live="polite">
      <span className="welcome-icon" aria-hidden="true">☕</span>
      <div>
        {notice.kind === 'signup' ? (
          <>
            <strong>Welcome to ProverbsWisdom, {first}!</strong> Your account is ready. Save verses, highlight words
            and join the conversation on any chapter or category.
          </>
        ) : (
          <>
            <strong>Welcome back, {first}!</strong> Pour a cup and pick up where you left off. Your saved verses and
            highlights are in <Link to="/favorites" onClick={dismissNotice}>My Cup</Link>.
          </>
        )}
      </div>
      <button className="welcome-close" onClick={dismissNotice} aria-label="Dismiss">
        ✕
      </button>
    </div>
  );
}
