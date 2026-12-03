import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import CoffeeCup from '../components/CoffeeCup.jsx';
import { useAuth } from '../lib/AuthContext.jsx';

export default function Login() {
  const { login, signup, user } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [params] = useSearchParams();
  const wantsJoin = params.get('mode') === 'join';
  const [mode, setMode] = useState(wantsJoin ? 'signup' : 'login');
  useEffect(() => setMode(wantsJoin ? 'signup' : 'login'), [wantsJoin]);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) {
    return (
      <div className="wrap narrow section center">
        <h1>You’re signed in</h1>
        <p className="lede">Welcome, {user.name}.</p>
        <Link to="/favorites" className="btn btn-gold">
          Go to My Cup
        </Link>
      </div>
    );
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      await (mode === 'login' ? login(form) : signup(form));
      navigate(state?.from || '/favorites', { replace: true });
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="wrap section auth">
      <div className="auth-card">
        <CoffeeCup size={84} />
        <h1>{mode === 'login' ? 'Welcome back' : 'Join the Club'}</h1>
        <p className="muted">
          {state?.msg || 'Save favorite verses and categories, and share reflections with other readers.'}
        </p>
        <div className="seg full">
          <button className={mode === 'login' ? 'on' : ''} onClick={() => setMode('login')} type="button">
            Sign in
          </button>
          <button className={mode === 'signup' ? 'on' : ''} onClick={() => setMode('signup')} type="button">
            Join the Club
          </button>
        </div>
        <form onSubmit={submit}>
          {mode === 'signup' && (
            <label>
              Name
              <input value={form.name} onChange={set('name')} autoComplete="name" required />
            </label>
          )}
          <label>
            Email
            <input type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
          </label>
          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={set('password')}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              minLength={mode === 'signup' ? 8 : undefined}
              required
            />
          </label>
          {err && <p className="error">{err}</p>}
          <button className="btn btn-gold full" disabled={busy}>
            {busy ? 'One moment…' : mode === 'login' ? 'Sign in' : 'Join the Club — it’s free'}
          </button>
        </form>
      </div>
    </div>
  );
}
