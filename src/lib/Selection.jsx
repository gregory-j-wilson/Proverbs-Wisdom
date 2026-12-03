import { createContext, useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { chapterLength, makeRef, parseRef, passageOf } from '../data/proverbs.js';
import { useAuth } from './AuthContext.jsx';
import { HeartIcon, CommentIcon, CopyIcon } from '../components/Icons.jsx';
import Comments from '../components/Comments.jsx';

// One verse selection at a time, app-wide: { c, from, to }.
const SelectionContext = createContext(null);

export function SelectionProvider({ children }) {
  const [sel, setSel] = useState(null);
  const { pathname } = useLocation();

  useEffect(() => {
    setSel(null);
  }, [pathname]);

  const value = {
    sel,
    open: (c, v) => setSel((s) => (s && s.c === c && s.from === v && s.to === v ? null : { c, from: v, to: v })),
    // Open a verse or range with its comments showing, e.g. from a comment count.
    openComments: (ref) => {
      const p = parseRef(ref);
      if (p) setSel({ c: p.c, from: p.from, to: p.to, comments: true });
    },
    setTo: (to) => setSel((s) => s && { ...s, to: Math.min(Math.max(to, s.from), chapterLength(s.c)) }),
    close: () => setSel(null),
    isSelected: (v) => !!sel && sel.c === v.c && v.v >= sel.from && v.v <= sel.to,
  };

  return (
    <SelectionContext.Provider value={value}>
      {children}
      {sel && <VerseSheet key={`${sel.c}:${sel.from}`} />}
    </SelectionContext.Provider>
  );
}

export const useSelection = () => useContext(SelectionContext);

export const displayRef = (ref) => `Proverbs ${ref.replace('-', '–')}`;

function VerseSheet() {
  const { sel, setTo, close } = useSelection();
  const { user, isFavVerse, toggleVerse } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [toText, setToText] = useState(String(sel.to));
  const [showComments, setShowComments] = useState(!!sel.comments);
  const [copied, setCopied] = useState(false);
  const max = chapterLength(sel.c);
  const ref = makeRef(sel.c, sel.from, sel.to);
  const verses = passageOf(ref);
  const fav = isFavVerse(ref);

  useEffect(() => {
    setToText(String(sel.to));
  }, [sel.to]);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  const onType = (e) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 2);
    setToText(raw);
    const n = parseInt(raw, 10);
    if (n >= sel.from && n <= max) setTo(n);
  };
  const needLogin = (msg) =>
    navigate('/login', { state: { msg, from: location.pathname + location.search + location.hash } });

  const onCopy = async () => {
    const body = verses.length === 1 ? verses[0].t : verses.map((v) => `${v.v} ${v.t}`).join(' ');
    try {
      await navigator.clipboard.writeText(`“${body}”\n— ${displayRef(ref)} (WMB)`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <div className="sheet" role="dialog" aria-label={`Options for ${displayRef(ref)}`}>
      <div className="sheet-inner">
        <div className="sheet-head">
          <strong>{displayRef(ref)}</strong>
          <button className="icon-btn" onClick={close} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="range-row">
          <span>
            Verse {sel.from} through
          </span>
          <button className="step" onClick={() => setTo(sel.to - 1)} disabled={sel.to <= sel.from} aria-label="One fewer verse">
            −
          </button>
          <input
            inputMode="numeric"
            value={toText}
            onChange={onType}
            onBlur={() => setToText(String(sel.to))}
            aria-label="Last verse of selection"
          />
          <button className="step" onClick={() => setTo(sel.to + 1)} disabled={sel.to >= max} aria-label="One more verse">
            +
          </button>
          <span className="muted small">of {max}</span>
        </div>

        <div className="sheet-preview">
          {verses.map((v) => (
            <span key={v.v}>
              <sup className="notranslate" translate="no">{v.v}</sup>
              {v.t}{' '}
            </span>
          ))}
        </div>

        <div className="sheet-actions">
          <button
            className={`btn ${fav ? 'btn-gold' : 'btn-ghost'}`}
            onClick={() => (user ? toggleVerse(ref) : needLogin('Sign in to save verses to your cup.'))}
          >
            <HeartIcon filled={fav} /> {fav ? 'Saved' : 'Save'}
          </button>
          <button className={`btn ${showComments ? 'btn-gold' : 'btn-ghost'}`} onClick={() => setShowComments((s) => !s)}>
            <CommentIcon /> Comment
          </button>
          <button className="btn btn-ghost" onClick={onCopy}>
            <CopyIcon /> {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>

        {showComments && <Comments key={ref} verseRef={ref} placeholder="Share a reflection on this verse…" />}
      </div>
    </div>
  );
}
