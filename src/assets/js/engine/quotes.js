/* Quote loader. A test types one quote, and reads it from one of a few
   files, /data/quotes/<n>.json (src/quotes-shards.njk), each an object
   of quotes by id, a quote in file quoteShardOf(id): by its id, today's,
   or one of a length, at random. The whole list, /data/quotes.json, is
   loaded only where every quote is needed (favorites, a collection, a
   challenge). Where each quote was found is in
   /data/quote-sources.json (notes/quotes.md), read only for the results
   card's Source row. partials/practice/typing-shell.njk and
   early-data.njk hold hand copies of quoteShardOf and of today's pick,
   for the first paint: change them together. */

export const QUOTE_SHARDS = 64;
export function quoteShardOf(id) {
  let h = 2166136261;
  const s = String(id);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % QUOTE_SHARDS;
}
const shards = new Map();
function loadShard(n) {
  if (!shards.has(n)) {
    const p = fetch(`/data/quotes/${n}.json`, { cache: "default" }).then((r) => {
      if (!r.ok) throw new Error(`quotes ${n}: HTTP ${r.status}`);
      return r.json();
    });
    p.catch(() => shards.delete(n));
    shards.set(n, p);
  }
  return shards.get(n);
}
const own = (o, id) => !!o && Object.prototype.hasOwnProperty.call(o, id);

/* One quote by its id, or null when there is none. */
export async function quoteById(id) {
  if (!id) return null;
  if (YEAR_BOOK_RE.test(id)) return yearPassageById(id);
  if (_quotes) return _quotes.find((q) => q.id === id) || null;
  const all = await loadShard(quoteShardOf(id));
  return own(all, id) ? all[id] : null;
}

/* From 2027 the text of the year is a passage of a book (release 275;
   src/_data/yearTexts.json), not a quote: it is typed by the same
   address as a quote by its id (the challenges page's link), from its
   frozen copy, which keeps its author, its source and its paragraphs
   ("\n" between them; the page draws each as a block). */
const YEAR_BOOK_RE = /^book-[a-z0-9-]+-\d+-p\d+-p\d+$/;
async function yearPassageById(id) {
  try {
    const { YEAR_TEXTS } = await import("./ranked-year-texts.js");
    const t = Object.values(YEAR_TEXTS).find((x) => x && x.id === id);
    return t ? { id: t.id, text: t.text, author: t.author || "", source: t.source || "", ...(t.part ? { sourceKind: "part" } : {}) } : null;
  } catch {
    return null;
  }
}

/* Today's: the same for every visitor on the same day. The UTC day is
   mixed first (a 32-bit hash), so one day's quote is no guide to the
   next's: its low bits pick the file, the rest the quote in it. */
function dayHash() {
  const day = Math.floor(Date.now() / 86400000);
  let h = Math.imul(day ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}
export async function todaysQuote() {
  const h = dayHash();
  /* Never a passage (a "very long" one): today's quote is a quote. */
  const items = Object.values(await loadShard(h % QUOTE_SHARDS)).filter((q) => q && q.text && q.text.length < PASSAGE_MIN);
  return items.length ? normalize(items[Math.floor(h / QUOTE_SHARDS) % items.length]) : null;
}

/* One of a length ("short", "medium", "long", "very-long", "any" or
   "random" for any of the first three, or "all"), at random, never
   `excludeId` when there is another: from a file picked at random, and
   the next one if that file has none. */
export async function randomQuote(b, excludeId) {
  const start = Math.floor(Math.random() * QUOTE_SHARDS);
  for (let i = 0; i < QUOTE_SHARDS; i++) {
    const items = Object.values(await loadShard((start + i) % QUOTE_SHARDS));
    const q = pickQuote(items, b, "", excludeId);
    if (q && inBand(q, b)) return q;
  }
  return null;
}

let _quotes = null;

export async function loadQuotes() {
  if (_quotes) return _quotes;
  const res = await fetch("/data/quotes.json", { cache: "default" });
  if (!res.ok) throw new Error("Failed to load quotes");
  _quotes = await res.json();
  return _quotes;
}

/* The lengths, in characters: short under 80, medium under 200, long
   under 400, and very long from 400, the passages from the site's own
   books, stories and speeches (notes/quotes.md, Passages). The quotes
   list (src/quotes.njk, pages/quotes-boot.js), the search in the test
   (pages/quote-search.js) and the first paint (partials/practice/
   typing-shell.njk) cut at the same numbers. */
export const QUOTE_BANDS = ["short", "medium", "long", "very-long"];
export const PASSAGE_MIN = 400;
export function bucket(quote) {
  const n = quote.text.length;
  if (n < 80) return "short";
  if (n < 200) return "medium";
  if (n < PASSAGE_MIN) return "long";
  return "very-long";
}
/* Is this quote one the choice asks for? "any" and "random" are any
   quote but a passage, as they were before passages came (a passage
   comes only when "very long" is chosen); "all" is any at all (your
   favorites, a collection). */
export function inBand(q, b) {
  if (b === "all") return true;
  if (!b || b === "random" || b === "any") return bucket(q) !== "very-long";
  return bucket(q) === b;
}

export function filterByBucket(quotes, b) {
  return quotes.filter((q) => inBand(q, b));
}

/* Defensive normalization: trim whitespace, force the first letter
   uppercase. Some imported quotes start lowercase or have leading
   spaces — looks unfinished in the UI. Returns a new object. */
export function normalize(q) {
  if (!q || !q.text) return q;
  let t = String(q.text).replace(/^\s+/, "");
  t = t.replace(/^([a-z])/, (m) => m.toUpperCase());
  return t === q.text ? q : { ...q, text: t };
}

export function pickQuote(quotes, b, tag, excludeId) {
  // `b` is a length or "any", "random" or "all" (inBand above). Only
  // "all" (or nothing) leaves the list whole.
  const isBucket = b && b !== "all";
  let list = isBucket ? filterByBucket(quotes, b) : quotes;
  if (tag) list = list.filter((q) => Array.isArray(q.tags) && q.tags.includes(tag));
  if (!list.length) {
    // Fall back to bucket-only if the tag filter wiped everything.
    list = isBucket ? filterByBucket(quotes, b) : quotes;
  }
  if (!list.length) return null;
  // Exclude the previously-served quote so "Next test" produces a
  // different one. Only when the pool has more than one candidate;
  // otherwise we'd hand back null.
  if (excludeId && list.length > 1) {
    const filtered = list.filter((q) => q.id !== excludeId);
    if (filtered.length) list = filtered;
  }
  return normalize(list[Math.floor(Math.random() * list.length)]);
}


/* The quotation dictionaries the quotes were found in (notes/quotes.md;
   the license page names them too). */
export const DICTIONARIES = {
  bartlett: { name: "John Bartlett, Familiar Quotations", edition: "ninth edition, Boston: Little, Brown, 1905", url: "https://www.gutenberg.org/ebooks/27889" },
};

/* Where each quote was found: { <id>: { from, where, link, print, pd,
   found } }, loaded once, on the first quote run. */
let _sources = null;
let _sourcesNow = null;
export function loadQuoteSources() {
  if (!_sources) {
    _sources = fetch("/data/quote-sources.json", { cache: "default" })
      .then((r) => (r.ok ? r.json() : {}))
      .then((d) => (_sourcesNow = d && typeof d === "object" ? d : {}))
      .catch(() => { _sources = null; return {}; });
  }
  return _sources;
}
/* The record for one quote, if the file has come; null otherwise. */
export function quoteSourceNow(id) {
  return _sourcesNow && Object.prototype.hasOwnProperty.call(_sourcesNow, id) ? _sourcesNow[id] : null;
}
