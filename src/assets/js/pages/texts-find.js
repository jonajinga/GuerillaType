/* Find and file on Your texts (plans/your-texts.md, release 7): the
   order of the list, and search. Nothing here draws or stores anything
   but the choice of order; pages/custom-boot.js draws.

   The order is one of five (Recent, Title, Added, Progress, Length) and
   is kept on this device (KEY_CUSTOM_ORDER).

   Search looks in titles first, then inside the texts. The words of the
   texts are read once, on the first search, one text after another,
   and kept in memory for this visit only, folded to lower case with the
   marks taken off letters. They are searched in slices that give the
   browser back its turn, so typing never waits on a shelf of 20 million
   characters. The query is held in the page and nowhere else: it is not
   stored, not put in the address, not sent, and not given to the site's
   own search or to analytics. */

import { read, write, KEY_CUSTOM_ORDER } from "../storage.js";
import { getChapters } from "../engine/custom-text.js";
import { FULL_TEXT_TITLE, OPENING_TITLE, PARAS_PER_PAGE } from "../engine/chapter-detect.js";

/* Search and the order are drawn when the list holds this many texts. A
   person with fewer sees a page as quiet as before. */
export const FIND_FROM = 4;

/* ── The order ──────────────────────────────────────────────────── */

export const ORDERS = [
  { value: "recent", label: "Recent" },
  { value: "title", label: "Title" },
  { value: "added", label: "Added" },
  { value: "progress", label: "Progress" },
  { value: "length", label: "Length" },
];
export const DEFAULT_ORDER = "recent";

export function savedOrder() {
  const v = read(KEY_CUSTOM_ORDER, DEFAULT_ORDER);
  return ORDERS.some((o) => o.value === v) ? v : DEFAULT_ORDER;
}
/* True when the browser kept the choice. */
export function saveOrder(value) {
  return write(KEY_CUSTOM_ORDER, ORDERS.some((o) => o.value === value) ? value : DEFAULT_ORDER);
}

const stamp = (s) => { const t = Date.parse(s); return Number.isNaN(t) ? 0 : t; };
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

/* The list put in order. `info(it)` says how far a text is: { has, done,
   frac }. Ties keep the list's own order, which is newest added first. */
export function orderTexts(items, order, askInfo) {
  /* How far a text is is worked out once for each text, not once for each comparison. */
  const known = new Map();
  const info = (it) => { let v = known.get(it); if (!v) { v = askInfo(it); known.set(it, v); } return v; };
  const at = new Map(items.map((it, i) => [it, i]));
  const tie = (a, b) => at.get(a) - at.get(b);
  const added = (a, b) => stamp(b.createdAt) - stamp(a.createdAt) || tie(a, b);
  const typed = (it) => stamp(it.typedAt);
  const rank = (it) => { const inf = info(it); return inf.done ? 2 : inf.has ? 0 : 1; };
  const cmp = {
    /* Last typed first; then the ones not typed, newest added first. */
    recent: (a, b) => (typed(b) - typed(a)) || added(a, b),
    title: (a, b) => collator.compare(String(a.title || ""), String(b.title || "")) || tie(a, b),
    added,
    /* Most typed first, texts not begun after them, finished texts last. */
    progress: (a, b) => (rank(a) - rank(b)) || (rank(a) === 0 ? info(b).frac - info(a).frac : 0) || added(a, b),
    length: (a, b) => ((Number(b.bytes) || 0) - (Number(a.bytes) || 0)) || added(a, b),
  }[order] || null;
  return cmp ? items.slice().sort(cmp) : items.slice();
}

/* ── Folding words for a match ──────────────────────────────────── */

/* A letter with a mark on it, as the letter alone, one UTF-16 unit for
   each unit it was, so a place in the folded text is the same place in
   the original. */
const oneUnit = new Map();
function unitOf(ch) {
  let v = oneUnit.get(ch);
  if (v === undefined) {
    const base = ch.normalize("NFD")[0] || ch;
    const low = base.toLowerCase();
    v = low.length === 1 ? low : base.length === 1 ? base : ch;
    oneUnit.set(ch, v);
  }
  return v;
}
/* Case and accents ignored. The result is as long as the text. */
export function fold(s) {
  const str = String(s || "");
  const out = str.replace(/[^\u0000-\u007f]/g, unitOf).toLowerCase();
  return out.length === str.length ? out : str;
}
/* The query: folded, with its spaces collapsed. */
export const foldQuery = (q) => fold(String(q || "").replace(/\s+/g, " ").trim());

/* ── Where the words are ───────────────────────────────────────── */

const ENDS = ".!?…";
const CLOSERS = "\"'”’)]»";
const isSpace = (c) => c === " " || c === "\n" || c === "\t" || c === " ";

/* The sentence of `p` that holds [at, at + len): its start (after a full
   stop, a question or exclamation mark, or an ellipsis, and the quote
   marks that follow it) to its end. Resolves to { from, to }. A sentence
   of more than 300 characters is shown from its start to the end of the
   clause that holds the match, so the line is chosen, never cut. */
export function sentenceAround(p, at, len, longest = 300) {
  let from = 0;
  for (let i = at - 1; i > 0; i--) {
    if (ENDS.includes(p[i - 1]) || (CLOSERS.includes(p[i - 1]) && ENDS.includes(p[i - 2] || ""))) {
      if (isSpace(p[i])) { from = i; break; }
    }
  }
  while (from < at && isSpace(p[from])) from++;
  let to = p.length;
  for (let i = at + len; i < p.length; i++) {
    if (ENDS.includes(p[i])) {
      let j = i + 1;
      while (j < p.length && (ENDS.includes(p[j]) || CLOSERS.includes(p[j]))) j++;
      if (j >= p.length || isSpace(p[j])) { to = j; break; }
    }
  }
  if (to - from > longest) {
    let end = to;
    for (let i = at + len; i < to; i++) {
      if (",;:—–".includes(p[i])) { end = i; break; }
    }
    to = end;
  }
  return { from, to };
}

/* "In chapter 3, The mill:" for a text of chapters, "On page 4:" for a
   text of one. A heading the site made up (Full text, Opening) is not
   said, and a title that begins "Chapter 3:" is not said twice. */
export function whereWords(chapters, ch, para) {
  if (chapters.length <= 1) return `On page ${Math.floor(para / PARAS_PER_PAGE) + 1}:`;
  const t = String(chapters[ch].title || "").trim();
  const name = !t || t === FULL_TEXT_TITLE || t === OPENING_TITLE ? "" : t.replace(/^chapter\s+[\w.]+\s*[:.\-–—]?\s*/i, "").trim();
  return name ? `In chapter ${ch + 1}, ${name}:` : `In chapter ${ch + 1}:`;
}

/* A turn back to the browser, between slices. */
const later = () => new Promise((r) => {
  if (typeof scheduler !== "undefined" && scheduler.yield) { scheduler.yield().then(r, () => setTimeout(r, 0)); return; }
  setTimeout(r, 0);
});
const SLICE_MS = 6;
const FOLD_PIECE = 200000;

/* ── The index ──────────────────────────────────────────────────── */

/* The words of each text, read on the first search and kept for the
   visit. `texts`: id -> { paras: [{ ch, i, text, folded }], chapters,
   at } where `at` is the record's stamp the words were read at. */
export function makeIndex({ onProgress = null } = {}) {
  const texts = new Map();
  let building = null;
  let ready = false;
  const state = { get ready() { return ready; }, get building() { return !!building; } };

  async function readOne(it) {
    let chapters = [];
    try { chapters = await getChapters(it.id); } catch { chapters = []; }
    const paras = [];
    let t0 = performance.now();
    for (let c = 0; c < chapters.length; c++) {
      const ps = chapters[c].paragraphs || [];
      for (let i = 0; i < ps.length; i++) {
        const text = String(ps[i].text || "");
        /* A paragraph of millions of characters is folded in pieces. */
        let folded = "";
        for (let k = 0; k < text.length || k === 0; k += FOLD_PIECE) {
          folded += fold(text.slice(k, k + FOLD_PIECE));
          if (performance.now() - t0 > SLICE_MS) { await later(); t0 = performance.now(); }
          if (!text.length) break;
        }
        paras.push({ ch: c, i, text, folded });
        if (performance.now() - t0 > SLICE_MS) { await later(); t0 = performance.now(); }
      }
    }
    texts.set(it.id, { chapters, paras, bytes: it.bytes });
  }

  /* Read what is not read yet, one text after another, calling
     onProgress after each. Resolves when every text on `items` is in. */
  function build(items) {
    if (building) return building;
    const todo = () => items().filter((it) => { const have = texts.get(it.id); return !(have && have.bytes === it.bytes); });
    if (!todo().length) { ready = true; return Promise.resolve(); }
    ready = false;
    building = (async () => {
      for (const it of todo()) {
        await readOne(it);
        if (onProgress) onProgress(false);
      }
      ready = true;
      building = null;
      if (onProgress) onProgress(true);
    })();
    return building;
  }

  /* The first place in the text that holds `q` (already folded), as
     { where, before, hit, after } for a line, or null. Looks in slices
     of paragraphs; resolves to null if `isStale()` says the query has
     moved on. */
  async function look(id, q, isStale) {
    const t = texts.get(id);
    if (!t || !q) return null;
    let t0 = performance.now();
    for (const p of t.paras) {
      const at = p.folded.indexOf(q);
      if (at >= 0) {
        const { from, to } = sentenceAround(p.text, at, q.length);
        const hitFrom = Math.max(at, from), hitTo = Math.min(at + q.length, to);
        return {
          where: whereWords(t.chapters, p.ch, p.i),
          before: p.text.slice(from, hitFrom),
          hit: p.text.slice(hitFrom, hitTo),
          after: p.text.slice(hitTo, to),
        };
      }
      if (performance.now() - t0 > SLICE_MS) {
        await later();
        t0 = performance.now();
        if (isStale && isStale()) return null;
      }
    }
    return null;
  }

  return { state, build, look, has: (id) => texts.has(id), forget: (id) => texts.delete(id) };
}
