import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from './api.js';
import { useAuth } from './AuthContext.jsx';
import { applySpans, snapToWords } from './highlightRanges.js';
import { getVerse } from '../data/proverbs.js';

export const HIGHLIGHT_COLORS = [
  ['gold', 'Gold'],
  ['green', 'Green'],
  ['purple', 'Purple'],
  ['rose', 'Rose'],
];

const HighlightsContext = createContext({ byRef: new Map(), items: [] });

export function HighlightsProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }
    api('highlights')
      .then((d) => setItems(d.items || []))
      .catch(() => setItems([]));
  }, [user]);

  const paint = useCallback(async (spans, color) => {
    const prev = itemsRef.current;
    const next = applySpans(prev, spans, color, (ref) => getVerse(ref)?.t);
    setItems(next);
    try {
      await api('highlights', { method: 'PUT', body: { items: next } });
    } catch {
      setItems(prev);
    }
  }, []);

  const byRef = useMemo(() => {
    const m = new Map();
    for (const h of items) m.set(h.ref, [...(m.get(h.ref) || []), h]);
    return m;
  }, [items]);

  return (
    <HighlightsContext.Provider value={{ items, byRef, paint }}>
      {children}
      <HighlightToolbar />
    </HighlightsContext.Provider>
  );
}

export const useHighlights = () => useContext(HighlightsContext);

// Character offset of (node, offset) within el's text.
function offsetIn(el, node, offset) {
  const r = document.createRange();
  r.selectNodeContents(el);
  r.setEnd(node, offset);
  return r.toString().length;
}

// Turn the current text selection into per-verse spans, snapped to words.
function spansFromSelection() {
  const s = window.getSelection();
  if (!s || s.isCollapsed || !s.rangeCount) return null;
  const range = s.getRangeAt(0);
  const spans = [];
  for (const el of document.querySelectorAll('.vt[data-ref]')) {
    if (!range.intersectsNode(el)) continue;
    const text = el.textContent;
    const start = el.contains(range.startContainer) ? offsetIn(el, range.startContainer, range.startOffset) : 0;
    const end = el.contains(range.endContainer) ? offsetIn(el, range.endContainer, range.endOffset) : text.length;
    const [a, b] = snapToWords(text, start, end);
    if (b > a) spans.push({ ref: el.dataset.ref, start: a, end: b });
  }
  if (!spans.length) return null;
  const rects = range.getClientRects();
  const rect = rects.length ? rects[rects.length - 1] : range.getBoundingClientRect();
  return { spans, rect };
}

function HighlightToolbar() {
  const { user } = useAuth();
  const { paint } = useHighlights();
  const { pathname } = useLocation();
  const [state, setState] = useState(null); // { spans, rect }
  const busy = useRef(false);

  useEffect(() => {
    let t;
    const onChange = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        if (busy.current) return;
        // Offsets refer to the English text, so don't highlight while translated.
        if (document.documentElement.className.includes('translated')) return setState(null);
        setState(spansFromSelection());
      }, 120);
    };
    const onScroll = () => setState((s) => (s ? spansFromSelection() : s));
    document.addEventListener('selectionchange', onChange);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(t);
      document.removeEventListener('selectionchange', onChange);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    setState(null);
  }, [pathname]);

  if (!state) return null;

  const done = () => {
    window.getSelection()?.removeAllRanges();
    setState(null);
    busy.current = false;
  };
  const apply = (color) => {
    paint(state.spans, color);
    done();
  };

  // Below the end of the selection (phones show their own menu above it).
  const width = user ? 236 : 210;
  const left = Math.min(Math.max(8, state.rect.left + state.rect.width / 2 - width / 2), window.innerWidth - width - 8);
  let top = state.rect.bottom + 10;
  if (top + 56 > window.innerHeight) top = Math.max(8, state.rect.top - 56);

  return (
    <div
      className="hl-toolbar notranslate"
      translate="no"
      style={{ left, top, width }}
      onPointerDown={(e) => {
        busy.current = true;
        e.preventDefault();
      }}
      onPointerUp={() => setTimeout(() => (busy.current = false), 400)}
    >
      {user ? (
        <>
          {HIGHLIGHT_COLORS.map(([c, label]) => (
            <button key={c} className={`hl-swatch hl-${c}`} onClick={() => apply(c)} aria-label={`Highlight ${label}`} title={label} />
          ))}
          <span className="hl-sep" />
          <button className="hl-erase" onClick={() => apply(null)} aria-label="Remove highlight" title="Remove highlight">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M16 3l5 5-11 11H5l-2-2z" />
              <path d="M9 21h12M11 8l5 5" />
            </svg>
          </button>
        </>
      ) : (
        <Link to="/login" state={{ msg: 'Sign in to highlight verses.', from: pathname }} onClick={done} className="hl-signin">
          🖍 Sign in to highlight
        </Link>
      )}
    </div>
  );
}
