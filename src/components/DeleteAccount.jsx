import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/AuthContext.jsx';

// In-app account deletion (required by Google Play for apps with sign-up).
export default function DeleteAccount() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      await api('auth/delete', { method: 'POST', body: { password } });
      logout();
      navigate('/', { replace: true });
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  };

  return (
    <section className="account-box">
      <h2>Account</h2>
      {!open ? (
        <button className="link-btn danger" onClick={() => setOpen(true)}>
          Delete my account
        </button>
      ) : (
        <form onSubmit={submit} className="delete-form">
          <p>
            This permanently deletes your account, saved verses and categories, highlights, and every comment you have
            posted. It cannot be undone.
          </p>
          <label>
            Enter your password to confirm
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          </label>
          {err && <p className="error">{err}</p>}
          <div className="delete-actions">
            <button className="btn btn-danger" disabled={busy || !password}>
              {busy ? 'Deleting…' : 'Delete everything'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
