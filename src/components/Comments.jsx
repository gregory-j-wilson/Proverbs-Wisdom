import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/AuthContext.jsx';

export function timeAgo(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

const PALETTE = ['#8a5a34', '#4f7a5c', '#6e4f8a', '#a0603c', '#3f6a6a', '#8a4a5a'];
export function Avatar({ name = '?', id = '' }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  const hue = PALETTE[[...id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % PALETTE.length];
  return (
    <span className="avatar" style={{ background: hue }} aria-hidden="true">
      {initials || '?'}
    </span>
  );
}

// Tell other parts of the page (counts, feeds) that a thread changed.
const announce = (ref) => window.dispatchEvent(new CustomEvent('pw-comments-changed', { detail: { ref } }));

// One comment, with Amen (like) and delete.
export function CommentItem({ c, onChange, onDelete, label }) {
  const { user } = useAuth();
  const location = useLocation();
  const like = async () => {
    if (!user) return;
    onChange({ ...c, liked: !c.liked, likes: c.likes + (c.liked ? -1 : 1) });
    try {
      const { comment } = await api(`comments?ref=${encodeURIComponent(c.ref)}&id=${c.id}`, { method: 'PATCH' });
      onChange(comment);
    } catch {
      onChange(c);
    }
  };
  return (
    <li className="comment">
      <Avatar name={c.name} id={c.userId} />
      <div className="comment-body">
        <div className="comment-meta">
          <strong>{c.name}</strong>
          {label}
          <span>{timeAgo(c.createdAt)}</span>
        </div>
        <p>{c.text}</p>
        <div className="comment-actions">
          {user ? (
            <button className={`amen ${c.liked ? 'on' : ''}`} onClick={like} aria-pressed={c.liked}>
              🙏 Amen{c.likes ? ` · ${c.likes}` : ''}
            </button>
          ) : (
            c.likes > 0 && <span className="amen static">🙏 {c.likes}</span>
          )}
          {!user && (
            <Link className="link-btn" to="/login" state={{ from: location.pathname }}>
              Sign in to respond
            </Link>
          )}
          {user?.id === c.userId && onDelete && (
            <button className="link-btn" onClick={() => onDelete(c)}>
              Delete
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

export default function Comments({ verseRef, placeholder = 'Share a reflection…', emptyText }) {
  const { user } = useAuth();
  const location = useLocation();
  const [items, setItems] = useState(null);
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setItems(null);
    api(`comments?ref=${encodeURIComponent(verseRef)}`)
      .then((d) => setItems(d.comments))
      .catch(() => setItems([]));
  }, [verseRef, user]);

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    setErr('');
    try {
      const { comment } = await api('comments', { method: 'POST', body: { ref: verseRef, text } });
      setItems((list) => [...list, comment]);
      setText('');
      announce(verseRef);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (c) => {
    await api(`comments?ref=${encodeURIComponent(c.ref)}&id=${c.id}`, { method: 'DELETE' });
    setItems((list) => list.filter((x) => x.id !== c.id));
    announce(verseRef);
  };
  const replace = (c) => setItems((list) => list.map((x) => (x.id === c.id ? c : x)));

  return (
    <div className="comments">
      {items === null ? (
        <p className="muted small">Brewing reflections…</p>
      ) : items.length === 0 ? (
        <p className="muted small">{emptyText || 'No reflections yet. Be the first to share one.'}</p>
      ) : (
        <ul>
          {items.map((c) => (
            <CommentItem key={c.id} c={c} onChange={replace} onDelete={remove} />
          ))}
        </ul>
      )}
      {user ? (
        <form onSubmit={submit} className="comment-form">
          <div className="comment-compose">
            <Avatar name={user.name} id={user.id} />
            <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} maxLength={1000} rows={2} />
          </div>
          <button className="btn btn-gold" disabled={busy || !text.trim()}>
            {busy ? 'Posting…' : 'Post'}
          </button>
          {err && <p className="error">{err}</p>}
        </form>
      ) : (
        <p className="small">
          <Link to="/login" state={{ from: location.pathname }}>
            Sign in
          </Link>{' '}
          to join the conversation.
        </p>
      )}
    </div>
  );
}
