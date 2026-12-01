import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/AuthContext.jsx';

const fmt = (iso) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export default function Comments({ verseRef }) {
  const { user } = useAuth();
  const [items, setItems] = useState(null);
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api(`comments?ref=${encodeURIComponent(verseRef)}`)
      .then((d) => setItems(d.comments))
      .catch(() => setItems([]));
  }, [verseRef]);

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    setErr('');
    try {
      const { comment } = await api('comments', { method: 'POST', body: { ref: verseRef, text } });
      setItems((list) => [...list, comment]);
      setText('');
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (c) => {
    await api(`comments?ref=${encodeURIComponent(verseRef)}&id=${c.id}`, { method: 'DELETE' });
    setItems((list) => list.filter((x) => x.id !== c.id));
  };

  return (
    <div className="comments">
      {items === null ? (
        <p className="muted small">Brewing reflections…</p>
      ) : items.length === 0 ? (
        <p className="muted small">No reflections yet. Be the first to share one.</p>
      ) : (
        <ul>
          {items.map((c) => (
            <li key={c.id}>
              <div className="comment-meta">
                <strong>{c.name}</strong> <span>{fmt(c.createdAt)}</span>
                {user?.id === c.userId && (
                  <button className="link-btn" onClick={() => remove(c)}>
                    Delete
                  </button>
                )}
              </div>
              <p>{c.text}</p>
            </li>
          ))}
        </ul>
      )}
      {user ? (
        <form onSubmit={submit} className="comment-form">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Share a reflection on this verse…"
            maxLength={1000}
            rows={2}
          />
          <button className="btn btn-gold" disabled={busy || !text.trim()}>
            {busy ? 'Posting…' : 'Post'}
          </button>
          {err && <p className="error">{err}</p>}
        </form>
      ) : (
        <p className="small">
          <Link to="/login" state={{ from: window.location.pathname }}>Sign in</Link> to share a reflection.
        </p>
      )}
    </div>
  );
}
