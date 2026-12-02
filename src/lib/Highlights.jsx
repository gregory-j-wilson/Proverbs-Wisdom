import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from './api.js';
import { useAuth } from './AuthContext.jsx';
import { useSelection, displayRef } from './Selection.jsx';
import { applySpans } from './highlightRanges.js';
import { getVerse, parseRef } from '../data/proverbs.js';
import { CopyIcon } from '../components/Icons.jsx';

export const HIGHLIGHT_COLORS = [
  ['gold', 'Gold'],
  ['green', 'Green'],
  ['purple', 'Purple'],
  ['rose', 'Rose'],
];

const HighlightsContext = createContext({ byRef: new Map(), items: [], selSpans: new Map() });
export const useHighlights = () => useContext(HighlightsContext);

/* ---------- DOM helpers: map screen points to positions in verse text ---------- */

const verseEls = () => [...document.querySelectorAll('.vt[data-ref]')];
const isTranslated = () => /translated/.test(document.documentElement.className);

// Character offset of (node, offset) within el's text.
function offsetIn(el, node, offset) {
  const r = document.createRange();
  r.selectNodeContents(el);
  r.setEnd(node, offset);
  return r.toString().length;
}

// Where in which verse a screen point falls: { idx, ref, off } or null.
function caretAt(x, y) {
  let node, off;
  if (document.caretPositionFromPoint) {
    const p = document.caretPositionFromPoint(x, y);
    if (!p) return null;
    node = p.offsetNode;
    off = p.offset;
  } else if (document.caretRangeFromPoint) {
    const r = document.caretRangeFromPoint(x, y);
    if (!r) return null;
    node = r.startContainer;
    off = r.startOffset;
  } else return null;
  const el = (node.nodeType === 3 ? node.parentElement : node)?.closest?.('.vt[data-ref]');
  if (!el) return null;
  return { idx: verseEls().indexOf(el), ref: el.dataset.ref, off: offsetIn(el, node, off) };
}

const WORD = /[\p{L}\p{N}’'-]/u;
// The word around a caret: { start, end } positions.
function wordAt(c) {
  const text = verseEls()[c.idx]?.textContent || '';
  let s = Math.min(c.off, text.length);
  if (!WORD.test(text[s] || '') && s > 0 && WORD.test(text[s - 1])) s--;
  if (!WORD.test(text[s] || '')) return null;
  let e = s;
  while (s > 0 && WORD.test(text[s - 1])) s--;
  while (e < text.length && WORD.test(text[e])) e++;
  return { start: { ...c, off: s }, end: { ...c, off: e } };
}

const cmp = (a, b) => a.idx - b.idx || a.off - b.off;

// The browser fires a click when a drag ends; that click must not clear the
// selection the drag just made.
let lastDragEnd = 0;

// Per-verse spans covered by start..end, in page order.
function spansFor(start, end) {
  const els = verseEls();
  const out = [];
  for (let i = start.idx; i <= end.idx; i++) {
    const el = els[i];
    if (!el) continue;
    const s = i === start.idx ? start.off : 0;
    const e = i === end.idx ? end.off : el.textContent.length;
    if (e > s) out.push({ ref: el.dataset.ref, start: s, end: e });
  }
  return out;
}

/* ---------------------------------- Provider ---------------------------------- */

export function HighlightsProvider({ children }) {
  const { user } = useAuth();
  const { close: closeSheet } = useSelection();
  const { pathname } = useLocation();
  const [items, setItems] = useState([]);
  const [sel, setSel] = useState(null); // { start, end, phase: 'anchor' | 'range' }
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const selRef = useRef(sel);
  selRef.current = sel;

  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }
    api('highlights')
      .then((d) => setItems(d.items || []))
      .catch(() => setItems([]));
  }, [user]);

  useEffect(() => {
    setSel(null);
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle('textsel-open', !!sel);
  }, [sel]);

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

  const clearSel = useCallback(() => setSel(null), []);

  // Tap / click / mouse-drag on verse text.
  useEffect(() => {
    let down = null;

    const onDown = (e) => {
      if (e.button > 0 || isTranslated()) return;
      const vt = e.target.closest?.('.vt[data-ref]');
      if (!vt || e.target.closest('.sel-knob')) return;
      down = { x: e.clientX, y: e.clientY, t: Date.now(), type: e.pointerType, dragging: false };
      if (e.pointerType === 'mouse') e.preventDefault(); // no native text selection
    };

    const onMove = (e) => {
      if (!down || down.type !== 'mouse') return;
      if (!down.dragging && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 5) return;
      const a = caretAt(down.x, down.y);
      const b = caretAt(e.clientX, e.clientY);
      const wa = a && wordAt(a);
      const wb = b && wordAt(b);
      if (!wa || !wb) return;
      down.dragging = true;
      closeSheet();
      const [first, last] = cmp(wa.start, wb.start) <= 0 ? [wa, wb] : [wb, wa];
      setSel({ start: first.start, end: last.end, phase: 'range' });
    };

    const onUp = (e) => {
      const d = down;
      down = null;
      if (d?.dragging) lastDragEnd = Date.now();
      if (!d || d.dragging) return;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10 || Date.now() - d.t > 700) return;
      const c = caretAt(e.clientX, e.clientY);
      const w = c && wordAt(c);
      if (!w) return;
      closeSheet();
      const cur = selRef.current;
      if (cur && cur.phase === 'anchor') {
        // Second tap: select everything from the first word through this one.
        const start = cmp(w.start, cur.start) < 0 ? w.start : cur.start;
        const end = cmp(w.end, cur.end) > 0 ? w.end : cur.end;
        setSel({ start, end, phase: 'range' });
      } else {
        setSel({ ...w, phase: 'anchor' });
      }
    };

    const onCancel = () => (down = null);

    // A click anywhere else (not text, toolbar or handle) clears the selection.
    const onClick = (e) => {
      if (!selRef.current || Date.now() - lastDragEnd < 400) return;
      if (e.target.closest?.('.vt[data-ref], .hl-bar, .sel-knob')) return;
      setSel(null);
    };

    document.addEventListener('pointerdown', onDown);
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onCancel);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onCancel);
      document.removeEventListener('click', onClick);
    };
  }, [closeSheet]);

  // Dragging a handle moves that end of the selection.
  const beginHandleDrag = useCallback((which, e) => {
    e.preventDefault();
    e.stopPropagation();
    const knob = e.currentTarget;
    knob.setPointerCapture?.(e.pointerId);
    document.body.classList.add('sel-dragging');
    // Aim just above the finger/knob so the text stays visible.
    const lift = e.pointerType === 'mouse' ? 14 : 30;

    const move = (ev) => {
      const c = caretAt(ev.clientX, ev.clientY - lift);
      const w = c && wordAt(c);
      const cur = selRef.current;
      if (!w || !cur) return;
      if (which === 'start' && cmp(w.start, cur.end) < 0) setSel({ ...cur, start: w.start, phase: 'range' });
      if (which === 'end' && cmp(w.end, cur.start) > 0) setSel({ ...cur, end: w.end, phase: 'range' });
    };
    const up = () => {
      lastDragEnd = Date.now();
      document.body.classList.remove('sel-dragging');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }, []);

  const byRef = useMemo(() => {
    const m = new Map();
    for (const h of items) m.set(h.ref, [...(m.get(h.ref) || []), h]);
    return m;
  }, [items]);

  const spans = useMemo(() => (sel ? spansFor(sel.start, sel.end) : []), [sel]);
  const selSpans = useMemo(() => new Map(spans.map((s) => [s.ref, s])), [spans]);

  const value = { items, byRef, paint, sel, selSpans, clearSel, beginHandleDrag };

  return (
    <HighlightsContext.Provider value={value}>
      {children}
      {sel && <HighlightBar sel={sel} spans={spans} />}
    </HighlightsContext.Provider>
  );
}

/* ------------------------------ Bottom action bar ------------------------------ */

function HighlightBar({ sel, spans }) {
  const { user } = useAuth();
  const { paint, clearSel } = useHighlights();
  const { pathname } = useLocation();
  const [copied, setCopied] = useState(false);

  const text = spans.map((s) => getVerse(s.ref)?.t.slice(s.start, s.end) || '').join(' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  const first = parseRef(spans[0]?.ref);
  const last = parseRef(spans.at(-1)?.ref);
  const label =
    first && last
      ? first.c === last.c && first.from !== last.from
        ? displayRef(`${first.c}:${first.from}-${last.from}`)
        : first.c === last.c
          ? displayRef(spans[0].ref)
          : `${displayRef(spans[0].ref)} – ${last.c}:${last.from}`
      : '';

  const apply = (color) => {
    paint(spans, color);
    clearSel();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`“${text}”\n— ${label} (WMB)`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {}
  };

  return (
    <div className="hl-bar notranslate" translate="no" role="toolbar" aria-label="Highlight selected words">
      <div className="hl-bar-inner">
        <p className="hl-prompt">
          {sel.phase === 'anchor' ? (
            <>
              <strong>Now tap another spot</strong> to select everything up to it, or drag the handles.
            </>
          ) : (
            <>
              <strong>{label}</strong> · {words} word{words === 1 ? '' : 's'} selected. Drag the handles to adjust.
            </>
          )}
        </p>
        <div className="hl-actions">
          {user ? (
            <>
              {HIGHLIGHT_COLORS.map(([c, name]) => (
                <button key={c} className={`hl-swatch hl-${c}`} onClick={() => apply(c)} aria-label={`Highlight ${name}`} title={name} />
              ))}
              <button className="hl-tool" onClick={() => apply(null)} aria-label="Remove highlight" title="Remove highlight">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M16 3l5 5-11 11H5l-2-2z" />
                  <path d="M9 21h12M11 8l5 5" />
                </svg>
              </button>
            </>
          ) : (
            <Link to="/login" state={{ msg: 'Sign in to highlight verses.', from: pathname }} className="hl-signin">
              Sign in to highlight
            </Link>
          )}
          <span className="hl-sep" />
          <button className="hl-tool" onClick={copy} aria-label="Copy selected text" title="Copy">
            {copied ? <span className="small">Copied</span> : <CopyIcon />}
          </button>
          <button className="hl-tool" onClick={clearSel} aria-label="Cancel selection" title="Cancel">
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
