/* Quote loader. Loads /data/quotes.json once; filters by length bucket.
   Where each quote was found is in /data/quote-sources.json (notes/
   quotes.md), read only for the results card's Source row. */

let _quotes = null;

export async function loadQuotes() {
  if (_quotes) return _quotes;
  const res = await fetch("/data/quotes.json", { cache: "default" });
  if (!res.ok) throw new Error("Failed to load quotes");
  _quotes = await res.json();
  return _quotes;
}

export function bucket(quote) {
  const n = quote.text.length;
  if (n < 80) return "short";
  if (n < 200) return "medium";
  return "long";
}

export function filterByBucket(quotes, b) {
  return quotes.filter((q) => bucket(q) === b);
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
  // "random" is a non-bucket selector that means "any quote, picked
  // uniformly at random across the full corpus". Falls through to the
  // un-filtered branch below. Without this, "random" gets passed to
  // filterByBucket as if it were a length bucket and matches nothing,
  // returning null and breaking the daily-quote -> Next-quote flow.
  const isBucket = b && b !== "random";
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

/* Date-stable quote: every visitor sees the same quote on the same day.
   UTC day-index avoids timezone drift. The list is in its order by
   author, so the day is mixed first (a 32-bit hash): one day's quote is
   no guide to the next's, and the next day is rarely the same author. */
export function dailyQuote(quotes) {
  if (!quotes || !quotes.length) return null;
  const day = Math.floor(Date.now() / 86400000);
  let h = Math.imul(day ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return normalize(quotes[(h >>> 0) % quotes.length]);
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
