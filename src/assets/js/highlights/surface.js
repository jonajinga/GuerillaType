/* One chapter of a text as it is drawn on a page, for its highlights: a
   list of segments, each an element whose text is one stretch of the
   chapter, in order (a reader's paragraph or line of verse, or the
   practice page's characters).

   The chapter's own text, the one a highlight's place counts in
   (highlights/anchor.js), is the segments' texts joined: "\n" between
   two segments of one paragraph, "\n\n" between paragraphs. The matching
   form turns both into one space, so the joins never matter to a quote.

   Drawing: the CSS Custom Highlight API where the browser has it, which
   draws over a range without changing the page's elements (the practice
   page's one element per character, the reader's paragraphs); a <mark>
   around each piece of text elsewhere. Text inside [data-hl-ui] (a
   note's mark, a screen reader's description) is not part of the text. */

import { normalize, toRaw } from "./anchor.js";

export const HAS_HIGHLIGHTS = typeof CSS !== "undefined" && !!CSS.highlights && typeof Highlight === "function";
export const STYLE_NAMES = { 1: "gt-hl-1", 2: "gt-hl-2", 3: "gt-hl-3", 4: "gt-hl-4" };

/* Text nodes of an element that belong to the text. */
export function textNodes(el) {
  const out = [];
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement && n.parentElement.closest("[data-hl-ui]") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  let n;
  while ((n = w.nextNode())) out.push(n);
  return out;
}

/* Build a surface. `segs` is [{ el, para, text? }]: `para` groups the
   segments of one paragraph; `text` is the segment's text when the
   element's own text is not it (the practice page draws a space as a
   no-break space). `meta` names the chapter: { text, ch, title, by,
   where }. */
export function makeSurface(segs, meta) {
  let raw = "";
  const list = [];
  segs.forEach((s, i) => {
    /* `glue: ""` continues the segment before it (a line the page cut in
       two); otherwise one line break inside a paragraph, two between. */
    if (i > 0) raw += s.glue === "" ? "" : s.para === segs[i - 1].para ? "\n" : "\n\n";
    const t = s.text != null ? String(s.text) : textNodes(s.el).map((n) => n.data).join("");
    list.push({ el: s.el || null, para: s.para, raw0: raw.length, len: t.length, nodes: s.nodes || null });
    raw += t;
  });
  /* Segments not drawn (a book's other pages on the practice page) are
     part of the text, but have no place on the page. */
  const drawn = list.filter((s) => s.el && (!s.nodes || s.nodes.length));
  const n = normalize(raw);
  const nodesOf = (seg) => seg.nodes || textNodes(seg.el);

  /* The segment holding raw offset r (at a join: the next one). */
  function segAt(r) {
    let lo = 0, hi = list.length - 1, hit = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (list[mid].raw0 <= r) { hit = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return hit;
  }
  /* A DOM point for a raw offset. `end` puts a point on a join at the end
     of the segment before it. */
  function pointAt(r, end) {
    if (!list.length) return null;
    let k = segAt(r);
    let seg = list[k];
    if (r > seg.raw0 + seg.len) {
      /* In a join: the start of the next segment, or the end of this one. */
      if (!end && k + 1 < list.length) { seg = list[++k]; r = seg.raw0; } else r = seg.raw0 + seg.len;
    } else if (end && r === seg.raw0 && k > 0) {
      seg = list[--k]; r = seg.raw0 + seg.len;
    }
    let left = r - seg.raw0;
    if (!seg.el || (seg.nodes && !seg.nodes.length)) return null;
    const nodes = nodesOf(seg);
    for (const t of nodes) {
      if (left <= t.length) return { node: t, offset: left };
      left -= t.length;
    }
    const last = nodes[nodes.length - 1];
    return last ? { node: last, offset: last.length } : { node: seg.el, offset: seg.el.childNodes.length };
  }

  /* A Range over a raw stretch. */
  function rangeOf(rs, re) {
    const a = pointAt(rs, false), b = pointAt(re, true);
    if (!a || !b) return null;
    const r = document.createRange();
    try { r.setStart(a.node, a.offset); r.setEnd(b.node, b.offset); } catch { return null; }
    return r;
  }
  function normRange(start, end) {
    const { start: rs, end: re } = toRaw(n, start, end);
    return rangeOf(rs, re);
  }

  /* The raw offset of a DOM point, or null when it is outside the text. */
  const spanOf = (seg) => {
    const r = document.createRange();
    if (seg.nodes) { const ns = seg.nodes; r.setStart(ns[0], 0); r.setEnd(ns[ns.length - 1], ns[ns.length - 1].length); }
    else r.selectNodeContents(seg.el);
    return r;
  };
  function wholeRange() {
    if (!drawn.length) return null;
    const a = spanOf(drawn[0]), b = spanOf(drawn[drawn.length - 1]);
    const whole = document.createRange();
    whole.setStart(a.startContainer, a.startOffset);
    whole.setEnd(b.endContainer, b.endOffset);
    return whole;
  }
  function rawAt(node, offset) {
    const whole = wholeRange();
    if (!whole) return null;
    let cmp;
    try { cmp = whole.comparePoint(node, offset); } catch { return null; }
    if (cmp < 0) return drawn[0].raw0;
    if (cmp > 0) return drawn[drawn.length - 1].raw0 + drawn[drawn.length - 1].len;
    for (let k = 0; k < drawn.length; k++) {
      const seg = drawn[k];
      const r = spanOf(seg);
      let c;
      try { c = r.comparePoint(node, offset); } catch { continue; }
      if (c < 0) return seg.raw0;
      if (c > 0) continue;
      let acc = 0;
      for (const t of nodesOf(seg)) {
        if (t === node) return seg.raw0 + acc + Math.min(offset, t.length);
        const tr = document.createRange();
        tr.selectNodeContents(t);
        if (tr.comparePoint(node, offset) <= 0) return seg.raw0 + acc;
        acc += t.length;
      }
      return seg.raw0 + Math.min(acc, seg.len);
    }
    return raw.length;
  }

  /* The raw stretch a DOM range covers in the text, or null. */
  function rawOfRange(range) {
    if (!range) return null;
    const s = rawAt(range.startContainer, range.startOffset);
    const e = rawAt(range.endContainer, range.endOffset);
    if (s == null || e == null || e <= s) return null;
    return { start: s, end: e };
  }

  /* The paragraph (its `para`) a raw offset is in. */
  const paraAt = (r) => (list.length ? list[segAt(r)].para : 0);
  const segsOfPara = (p) => list.filter((s) => s.para === p);
  /* The raw stretch of one paragraph. */
  function paraRange(p) {
    const ss = segsOfPara(p);
    if (!ss.length) return null;
    return { start: ss[0].raw0, end: ss[ss.length - 1].raw0 + ss[ss.length - 1].len };
  }
  function contains(node) {
    const whole = wholeRange();
    if (!whole || !node) return false;
    try { return whole.intersectsNode(node); } catch { return false; }
  }

  return { meta, raw, n, segs: drawn, all: list, rangeOf, normRange, rawAt, rawOfRange, paraAt, paraRange, segsOfPara, contains };
}

/* ── Drawing ── */

/* A painter owns what one page draws: the named highlights (shared by
   the whole document, so one painter per page), or the marks. */
/* The named highlights are the document's, and two painters can be at
   work on one page (the practice page's text and its Read): each adds
   and takes away only its own ranges. */
const shared = new Map();
function sharedHighlight(name) {
  let h = shared.get(name);
  if (!h || CSS.highlights.get(name) !== h) {
    h = CSS.highlights.get(name) || new Highlight();
    CSS.highlights.set(name, h);
    shared.set(name, h);
  }
  return h;
}
export function makePainter() {
  let mine = []; // [name, range]
  let marks = [];
  function clear() {
    if (HAS_HIGHLIGHTS) {
      for (const [name, r] of mine) {
        const h = CSS.highlights.get(name);
        if (!h) continue;
        h.delete(r);
        if (!h.size) { CSS.highlights.delete(name); shared.delete(name); }
      }
      mine = [];
    }
    for (const m of marks) {
      const parent = m.parentNode;
      if (!parent) continue;
      while (m.firstChild) parent.insertBefore(m.firstChild, m);
      parent.removeChild(m);
      parent.normalize();
    }
    marks = [];
  }
  /* items: [{ range, style, typing?, focus? }] */
  function draw(items) {
    clear();
    if (HAS_HIGHLIGHTS) {
      for (const it of items) {
        if (!it.range) continue;
        const name = it.focus ? "gt-hl-focus" : it.typing ? "gt-hl-typing" : STYLE_NAMES[it.style] || STYLE_NAMES[1];
        sharedHighlight(name).add(it.range);
        mine.push([name, it.range]);
      }
      return;
    }
    /* No Highlight API: a <mark> around each piece of text, last first so
       the earlier ranges still point where they did. */
    const pieces = [];
    const index = new Map();
    for (const it of items) {
      const r = it.range;
      if (!r) continue;
      const root = r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentNode;
      for (const t of textNodes(root)) {
        if (!r.intersectsNode(t)) continue;
        const s = t === r.startContainer ? r.startOffset : 0;
        const e = t === r.endContainer ? r.endOffset : t.length;
        if (!index.has(t)) index.set(t, index.size);
        if (e > s) pieces.push({ t, i: index.get(t), s, e, cls: it.focus ? "hl-mark hl-mark--focus" : it.typing ? "hl-mark hl-mark--typing" : `hl-mark hl-mark--${it.style || 1}` });
      }
    }
    pieces.sort((a, b) => a.i - b.i || b.s - a.s);
    for (const p of pieces) {
      let t = p.t;
      if (p.e < t.length) t.splitText(p.e);
      if (p.s > 0) t = t.splitText(p.s);
      const m = document.createElement("mark");
      m.className = p.cls;
      t.parentNode.insertBefore(m, t);
      m.appendChild(t);
      marks.push(m);
    }
  }
  return { draw, clear };
}
