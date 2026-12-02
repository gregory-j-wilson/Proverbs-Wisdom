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
  const host = node.nodeType === 3 ? node.parentElement : node;
  if (host?.closest?.('.sel-handle')) return null;
  const el = host?.closest?.('.vt[data-ref]');
  if (!el) return null;
  return { idx: verseEls().indexOf(el), ref: el.dataset.ref, off: offsetIn(el, node, off) };
}

// Like caretAt, but when the point is in a gap (between verses, in the margin)
// it uses the nearest verse, so drags never stall.
function caretNear(x, y) {
  const hit = caretAt(x, y);
  if (hit) return hit;
  let best = null;
  for (const el of verseEls()) {
    for (const r of el.getClientRects()) {
      const dy = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0;
      const dx = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
      const d = dy * 4 + dx; // prefer the right line over the right column
      if (!best || d < best.d) best = { d, r };
    }
  }
  if (!best) return null;
  const { r } = best;
  return caretAt(Math.min(Math.max(x, r.left + 1), r.right - 1), Math.min(Math.max(y, r.top + 2), r.bottom - 2));
}

// Letter-level position, nudged onto a word edge when within one letter of it,
// so whole words are easy to hit but partial words are still possible.
function letterAt(c) {
  const text = verseEls()[c.idx]?.textContent || '';
  let off = Math.min(Math.max(c.off, 0), text.length);
  let s = off;
  let e = off;
  while (s > 0 && WORD.test(text[s - 1])) s--;
  while (e < text.length && WORD.test(text[e])) e++;
  if (e > s && off > s && off < e) {
    if (off - s <= 1) off = s;
    else if (e - off <= 1) off = e;
  }
  return { ...c, off };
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
      const b = caretNear(e.clientX, e.clientY);
      if (!a || !b) return;
      const pa = letterAt(a);
      const pb = letterAt(b);
      if (cmp(pa, pb) === 0) return;
      if (!down.dragging) document.body.classList.add('sel-dragging');
      down.dragging = true;
      closeSheet();
      const [start, end] = cmp(pa, pb) < 0 ? [pa, pb] : [pb, pa];
      setSel({ start, end, phase: 'range' });
    };

    const onUp = (e) => {
      const d = down;
      down = null;
      if (d?.dragging) {
        lastDragEnd = Date.now();
        document.body.classList.remove('sel-dragging');
      }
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

    const onCancel = () => {
      down = null;
      document.body.classList.remove('sel-dragging');
    };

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
    // Track the finger 1:1 from where it grabbed the handle: the target is the
    // handle's own text line, moved by however far the finger has moved. One
    // line of finger movement = one line of text.
    const line = knob.parentElement.getBoundingClientRect();
    const dx = e.clientX - line.left;
    const dy = e.clientY - (line.top + line.height / 2);

    const move = (ev) => {
      const c = caretNear(ev.clientX - dx, ev.clientY - dy);
      const cur = selRef.current;
      if (!c || !cur) return;
      const p = letterAt(c);
      if (which === 'start' && cmp(p, cur.end) < 0) setSel({ ...cur, start: p, phase: 'range' });
      if (which === 'end' && cmp(p, cur.start) > 0) setSel({ ...cur, end: p, phase: 'range' });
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
