/* Popular passages (release 74; plans/social.md, section 6; plans/boards.md,
   "Release 74, popular passages"): a book's details show the three
   passages of it that most devices have highlighted or typed to the end,
   as counts only.

   What a passage is. One paragraph of a site book, named by the book's
   own numbers from the site's data: its slug, the chapter's index and
   the paragraph's index in that chapter (the paragraph whose id is
   "p<index>", the same numbers reading progress keys on). Never the
   words: the browser sends no text, so a person's own texts, which have
   no slug, can never be sent (74.4 A). A site book is a text typed as a
   book with a slug of its own: the library's books, stories, speeches
   and plays. A person's texts, Wikipedia articles, songs, rhymes,
   tongue twisters, self-talk and facts all carry a prefix ("custom:",
   "wiki:", ...) that the slug's pattern refuses.

   When it is counted (74.3 A). A passage counts once for each device:
   when a highlight is made on it (the paragraph where the highlight
   starts), in the reader or on the practice page, or when a run types
   it to the end (the paragraphs practice-boot.js marks typed). This
   device keeps the passages it has sent under SENT_KEY, so the same one
   is never sent twice; Delete everything clears it with every tt: key.

   When it is sent (74.2 A, 74.5 A). Only with the switch, Count passages
   in Settings under Privacy, turned on (SWITCH_KEY "1"; off until then),
   and only when the site totals may count too: Count my visits on, and
   no Do Not Track or Global Privacy Control (site-totals.js, mayCount).
   Only in the build with accounts, which has the service: the build
   without them has no gt-api tag, no switch and no section, and sends
   nothing.

   What the service keeps (workers/api, src/totals/passages.ts): one row
   per passage, { book, ch, para, n }, the count and nothing else. No
   id of a person, a run or a device, no time and no address, so nothing
   joins anyone to a passage.

   What anyone sees (topAnswer): the three passages of a book with the
   highest counts (74.6 A), each with its true count, from one time up
   (the owner, 22 November 2026, ended the floor of ten).

   No imports from the page: the Worker uses this file to check a count
   and build its answer, the page to send and show them, and
   scripts/check-popular-passages.mjs tests both in node. */

import { mayCount } from "./site-totals.js";

/* How many passages a book shows (74.6 A). */
export const TOP = 3;
/* The most paragraphs one count may carry: a page of a play holds about
   thirty speeches (book-structure.js, PAGE_COST). */
export const MAX_PER_COUNT = 40;
/* The largest chapter and paragraph index the site's books reach, with
   room to spare (929 chapters and 2,832 paragraphs in one chapter, on
   16 November 2026). */
export const MAX_CH = 4999;
export const MAX_PARA = 19999;
/* The device's own answer, and what it has sent. */
export const SWITCH_KEY = "tt:count-passages";
export const SENT_KEY = "tt:passages-counted";
/* The most passages the device remembers having sent; past it the
   oldest is forgotten, and could be counted once more. */
export const SENT_MAX = 5000;

const SLUG = /^[a-z0-9][a-z0-9-]{0,79}$/;
export const isSiteBook = (s) => typeof s === "string" && SLUG.test(s);
const whole = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;

/* The paragraph index of a paragraph id, "p12" -> 12, or null. */
export function paraIndex(id) {
  if (typeof id === "number") return whole(id, MAX_PARA) ? id : null;
  const m = /^p(\d{1,5})$/.exec(String(id || ""));
  const n = m ? Number(m[1]) : NaN;
  return whole(n, MAX_PARA) ? n : null;
}

/* The book's slug from a highlight's text name, "book:<slug>", or null
   for any other kind of text. */
export function bookOfText(text) {
  const m = /^book:(.+)$/.exec(String(text || ""));
  return m && isSiteBook(m[1]) ? m[1] : null;
}

/* The count the browser sends for some paragraphs of one chapter of a
   site book, { b, c, p: [indexes] }, or null. */
export function makeCount(slug, ch, paras) {
  if (!isSiteBook(slug) || !whole(ch, MAX_CH)) return null;
  const list = [...new Set((Array.isArray(paras) ? paras : [paras]).map(paraIndex).filter((n) => n != null))].sort((a, b) => a - b);
  if (!list.length || list.length > MAX_PER_COUNT) return null;
  return { b: slug, c: ch, p: list };
}

/* What the service takes from a count, { book, ch, paras }, or null when
   it is not one the browser could have sent: the book's slug, a chapter
   and up to MAX_PER_COUNT different paragraph indexes, and nothing else. */
export function countRow(rec) {
  const r = rec && typeof rec === "object" && !Array.isArray(rec) ? rec : null;
  if (!r || Object.keys(r).sort().join(",") !== "b,c,p") return null;
  if (!isSiteBook(r.b) || !whole(r.c, MAX_CH) || !Array.isArray(r.p)) return null;
  if (!r.p.length || r.p.length > MAX_PER_COUNT || !r.p.every((n) => whole(n, MAX_PARA))) return null;
  if (new Set(r.p).size !== r.p.length) return null;
  return { book: r.b, ch: r.c, paras: r.p.slice() };
}

/* The service's answer from a book's rows, [{ ch, para, n }]:
   { passages: [{ c, p, n }] }, the TOP highest counts, none under
   one, the earlier passage first on a tie. */
export function topAnswer(rows) {
  const out = (Array.isArray(rows) ? rows : [])
    .map((r) => ({ c: Number(r && r.ch), p: Number(r && r.para), n: Number(r && r.n) }))
    .filter((r) => whole(r.c, MAX_CH) && whole(r.p, MAX_PARA) && Number.isInteger(r.n) && r.n >= 1)
    .sort((a, b) => b.n - a.n || a.c - b.c || a.p - b.p)
    .slice(0, TOP);
  return { passages: out };
}

/* A passage's row on the page: its first words, whole (the owner,
   November 29, 2026: text is never cut off), with no ellipsis. The row
   wraps onto another line where it needs to. */
export function passageLabel(text, words = 8) {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  const w = t.split(" ");
  return w.length <= words ? t : w.slice(0, words).join(" ").replace(/[\s,;:]+$/, "");
}
/* How many, in words: "Counted once", "Counted 14 times". */
export const timesText = (n) => (Number(n) === 1 ? "Counted once" : `Counted ${Number(n).toLocaleString("en-US")} times`);
/* The practice page's address for a test of one passage. */
export const passageHref = (slug, c, p) => `/practice/?book=${encodeURIComponent(slug)}&ch=${c}&p=p${p}`;

/* ── The device ── */

const storeOf = (w) => { try { return w && w.localStorage ? w.localStorage : null; } catch { return null; } };
/* Is the switch on? On unless turned off (the owner, 23 November 2026:
   every feature starts on; it was off until turned on, 74.2 A): no
   answer stored means on, "0" means the person turned it off. */
export function switchOn(w) {
  const s = storeOf(w || (typeof window !== "undefined" ? window : null));
  try { return !!s && s.getItem(SWITCH_KEY) !== "0"; } catch { return false; }
}
export function setSwitch(on, w) {
  const s = storeOf(w || (typeof window !== "undefined" ? window : null));
  try { if (s) s.setItem(SWITCH_KEY, on ? "1" : "0"); return !!s; } catch { return false; }
}
/* May this device send a count now? The switch, and everything the site
   totals ask (Count my visits, Do Not Track, Global Privacy Control). */
export function mayCountPassages(w) {
  return switchOn(w) && mayCount(w);
}
const keyOf = (slug, c, p) => `${slug}:${c}:${p}`;
function sentOf(s) {
  try { const a = JSON.parse(s.getItem(SENT_KEY) || "[]"); return Array.isArray(a) ? a.filter((k) => typeof k === "string") : []; } catch { return []; }
}

/* The service's origin, from the page's gt-api meta tag, or null in a
   build without accounts. */
function apiOf(w, opts) {
  if (opts && opts.api) return opts.api;
  const meta = w && w.document && w.document.querySelector('meta[name="gt-api"]');
  return (meta && meta.getAttribute("content")) || null;
}

/* Count some paragraphs of one chapter, those this device has not sent
   before, without credentials, and never wait for it. Returns the count
   sent, or null when nothing was. */
export function countPassages(slug, ch, paras, opts = {}) {
  try {
    const w = opts.win || (typeof window !== "undefined" ? window : null);
    if (!w || !mayCountPassages(w)) return null;
    const api = apiOf(w, opts);
    const s = storeOf(w);
    if (!api || !s) return null;
    if (!isSiteBook(slug) || !whole(ch, MAX_CH)) return null;
    const sent = sentOf(s);
    const had = new Set(sent);
    const fresh = [...new Set((Array.isArray(paras) ? paras : [paras]).map(paraIndex).filter((n) => n != null))]
      .filter((p) => !had.has(keyOf(slug, ch, p)));
    if (!fresh.length) return null;
    /* Kept before it goes, so two quick highlights never send it twice. */
    const next = sent.concat(fresh.map((p) => keyOf(slug, ch, p)));
    s.setItem(SENT_KEY, JSON.stringify(next.slice(Math.max(0, next.length - SENT_MAX))));
    let first = null;
    for (let i = 0; i < fresh.length; i += MAX_PER_COUNT) {
      const rec = makeCount(slug, ch, fresh.slice(i, i + MAX_PER_COUNT));
      if (!rec) continue;
      first = first || rec;
      w.fetch(`${api}/totals/passages`, { method: "POST", body: JSON.stringify(rec), headers: { "Content-Type": "text/plain" }, credentials: "omit", keepalive: true, mode: "cors", referrerPolicy: "no-referrer" }).catch(() => {});
    }
    return first;
  } catch { return null; }
}

/* A book's popular passages, asked once without credentials: an array of
   { c, p, n }, empty with no service, no answer, or none counted enough. */
export function topPassages(slug, opts = {}) {
  try {
    const w = opts.win || (typeof window !== "undefined" ? window : null);
    const api = apiOf(w, opts);
    if (!w || !api || !isSiteBook(slug)) return Promise.resolve([]);
    const init = { method: "GET", credentials: "omit", mode: "cors", referrerPolicy: "no-referrer" };
    if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) init.signal = AbortSignal.timeout(5000);
    return w.fetch(`${api}/totals/passages/${encodeURIComponent(slug)}`, init)
      .then((r) => (r && r.ok ? r.json() : null))
      .then((j) => (j && Array.isArray(j.passages) ? topAnswer(j.passages.map((x) => ({ ch: x && x.c, para: x && x.p, n: x && x.n }))).passages : []))
      .catch(() => []);
  } catch { return Promise.resolve([]); }
}
