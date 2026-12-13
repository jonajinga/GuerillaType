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

/* Today's: the same for every visitor on the same date, which is the
   reader's own (the owner, December 12, 2026: the day changes at the
   reader's midnight). It is also the quote of the Today page's set
   (src/_data/dailyPicks.js reads quoteOfDay), so "Today's quote" is one
   quote wherever it is named (plans/todays-picks.md, decision 7).

   The day's number (whole days since 1970 of the date itself, with no
   time zone in it) is mixed first (a 32-bit hash), so one day's quote
   is no guide to the next's: its low bits pick the file, the rest the
   quote in it. Never a passage (a "very long" one): today's quote is a
   quote. Nor one kept out of the day's picks (`nf`, which
   src/_data/quoteShards.js writes from src/data/never-featured.json). */
export function dayHashOf(day) {
  let h = Math.imul(day ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}
/* The number of the reader's own date. */
export const localDayNumber = (now = new Date()) => Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
/* An author's day (T6; src/_data/dailyPicks.js): the Today page's quote
   is that author's, so Today's quote is too. `themed` is the table of
   those days, the day's number to [file, id]; the practice page carries
   the days near the build (window.__gtDayQuotes, written by
   early-data.njk from src/_data/todaySet.js). */
export const themedQuoteOf = (day, themed) => { const t = themed && themed[day]; return Array.isArray(t) && t.length === 2 ? { shard: Number(t[0]), id: String(t[1]) } : null; };
/* The quote of day `day`, as its file keeps it: itemsOf(n) gives the
   quotes of file n, in the file's order. The build and the page share
   this, so they cannot disagree. */
export function quoteOfDay(day, itemsOf, themed = null) {
  const t = themedQuoteOf(day, themed);
  if (t) {
    const q = (itemsOf(t.shard) || []).find((x) => x && x.id === t.id);
    if (q) return q;
  }
  const h = dayHashOf(day);
  const items = (itemsOf(h % QUOTE_SHARDS) || []).filter((q) => q && q.text && q.text.length < PASSAGE_MIN && !q.nf);
  return items.length ? items[Math.floor(h / QUOTE_SHARDS) % items.length] : null;
}
export async function todaysQuote() {
  const day = localDayNumber();
  const themed = typeof window !== "undefined" ? window.__gtDayQuotes : null;
  const t = themedQuoteOf(day, themed);
  const shard = t ? t.shard : dayHashOf(day) % QUOTE_SHARDS;
  const items = Object.values(await loadShard(shard));
  const q = quoteOfDay(day, (n) => (n === shard ? items : []), themed);
  return q ? normalize(q) : null;
}

/* One of a length ("short", "medium", "long", "very-long", "any" or
   "random" for any of the first three, or "all"), at random, never
   `excludeId` when there is another.

   A work first, then a quote of that work (the owner, November 29,
   2026: with no cap on the quotes from a book, a long book must never
   fill the test). Each work with a quote of the length is as likely as
   any other, and each of its quotes as likely as the rest of its. In one
   file that is a quote weighed by 1 over the number of its work's
   quotes of the length (`wn`, or `wa` for any length but a passage,
   which src/_data/quoteShards.js writes on each), and a file picked by
   the sum of those weights in it (quoteWeights, below), so no file
   holds more of a work's chances than its quotes give it. */
export async function randomQuote(b, excludeId) {
  const key = weightKey(b);
  const w = key ? await loadQuoteWeights() : null;
  const start = w && w[key] ? weightedIndex(w[key], Math.random()) : Math.floor(Math.random() * QUOTE_SHARDS);
  for (let i = 0; i < QUOTE_SHARDS; i++) {
    const items = Object.values(await loadShard((start + i) % QUOTE_SHARDS));
    const q = pickQuote(items, b, "", excludeId, true);
    if (q && inBand(q, b)) return q;
  }
  return null;
}

/* Which weights a choice of length reads: a length's own, "any" for any
   quote but a passage, and none for "all" (any at all, at random). */
export function weightKey(b) {
  if (b === "short" || b === "medium" || b === "long" || b === "very-long") return b;
  if (b === "all") return "";
  return "any";
}

/* The work a quote is from: its author and the title of its work (a
   quote with no work is filed under its author alone). */
export const workKey = (q) => `${q.author || ""}\u0000${q.source || ""}`;

/* For the build (src/_data/quoteShards.js, quoteWeights.js) and the
   gate: each quote's `wn` and `wa`, the number of its work's quotes of
   its length and of any length but a passage, and each file's weights,
   { short: [...], medium, long, "very-long", any }, the sum over its
   quotes of 1 / wn (1 / wa for any), to two places. */
export function quoteWorkCounts(list) {
  const by = new Map();
  const bump = (k) => by.set(k, (by.get(k) || 0) + 1);
  for (const q of list) {
    const bk = bucket(q);
    bump(`${bk}\u0001${workKey(q)}`);
    if (bk !== "very-long") bump(`any\u0001${workKey(q)}`);
  }
  return list.map((q) => {
    const bk = bucket(q);
    const out = { wn: by.get(`${bk}\u0001${workKey(q)}`) };
    if (bk !== "very-long") out.wa = by.get(`any\u0001${workKey(q)}`);
    return out;
  });
}
export function shardWeights(list) {
  const counts = quoteWorkCounts(list);
  const out = {};
  for (const k of [...QUOTE_BANDS, "any"]) out[k] = Array(QUOTE_SHARDS).fill(0);
  list.forEach((q, i) => {
    const n = quoteShardOf(q.id);
    out[bucket(q)][n] += 1 / counts[i].wn;
    if (counts[i].wa) out.any[n] += 1 / counts[i].wa;
  });
  for (const k of Object.keys(out)) out[k] = out[k].map((x) => Math.round(x * 100) / 100);
  return out;
}

/* The files' weights: the copy the page's head left (partials/practice/
   early-data.njk, window.__ttQW), or /data/quote-weights.json. Without
   them, a file at random. */
let _weights = null;
export function loadQuoteWeights() {
  if (typeof window !== "undefined" && window.__ttQW) return Promise.resolve(window.__ttQW);
  if (!_weights) {
    _weights = fetch("/data/quote-weights.json", { cache: "default" })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => { _weights = null; return null; });
  }
  return _weights;
}

/* An index picked with chances in proportion to `weights`, from `r` in
   [0, 1). */
export function weightedIndex(weights, r) {
  let total = 0;
  for (const x of weights) total += x > 0 ? x : 0;
  if (!(total > 0)) return Math.floor(r * weights.length);
  let at = r * total;
  for (let i = 0; i < weights.length; i++) {
    const x = weights[i] > 0 ? weights[i] : 0;
    if (at < x) return i;
    at -= x;
  }
  for (let i = weights.length - 1; i >= 0; i--) if (weights[i] > 0) return i;
  return 0;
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

/* One quote of `list`: of the length `b` ("all", or nothing, for any),
   with `tag` when one is asked for, never `excludeId` when there is
   another. For a length, a work first and then a quote of it, so a work
   with many quotes is no likelier than one with a single quote: over a
   whole list, a work at random and then one of its quotes; over one of
   the quote files (`inShard`, randomQuote above), each quote weighed by
   1 over its work's count, wn or wa. "all" (your favorites) is any of
   the list, each as likely as the next. */
export function pickQuote(quotes, b, tag, excludeId, inShard = false) {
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
  if (!isBucket) return normalize(list[Math.floor(Math.random() * list.length)]);
  if (inShard) {
    const any = weightKey(b) === "any";
    const w = list.map((q) => 1 / ((any ? q.wa : q.wn) || 1));
    return normalize(list[weightedIndex(w, Math.random())]);
  }
  const works = new Map();
  for (const q of list) {
    const k = workKey(q);
    if (!works.has(k)) works.set(k, []);
    works.get(k).push(q);
  }
  const all = [...works.values()];
  const of = all[Math.floor(Math.random() * all.length)];
  return normalize(of[Math.floor(Math.random() * of.length)]);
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
