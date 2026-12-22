/* Where a highlight is in a text, and how it is found again after the
   text changes (notes/reading-features-plan.md, B4; the owner's answers
   of 7 November 2026).

   The library's texts change under the highlights: books are re-imported
   and re-split, the style work turns "--" into a real dash and straight
   quotes into curly ones, and a Wikipedia article is edited. Offsets
   alone would point at the wrong words after any of that. So a highlight
   keeps both what it says and where it was, as the W3C Web Annotation
   model does (a text quote selector and a text position selector), and
   is found again by its words first.

   What a highlight keeps, all of it about one chapter's text (a book's
   chapter, an article's section, the whole of a poem or a quote):

     start, end      where it was, in the chapter's matching form (below),
                     counted in UTF-16 units, as everything else here is
     exact           the words, in the matching form; a quote longer than
                     LONG keeps its first and last HEAD characters, and
                     `len` its length
     prefix, suffix  up to CONTEXT characters on either side
     sig             a short fingerprint of the chapter's matching form:
                     when it is the same, the text has not changed

   The matching form. Two texts are compared after Unicode NFC, with curly
   quotes folded to straight ones, an en or em dash and "--" (with any
   spaces round them) to one hyphen, the ellipsis to three dots, soft
   hyphens and zero-width characters dropped, and every run of white
   space to one space. So the change from "--" to an em dash, or from
   straight to curly quotes, moves no highlight.

   Finding one again, in order (find below):
     1. the fingerprint is the same and the words are where they were;
     2. the words are elsewhere in the chapter: the copy whose context
        matches best, nearest the old place;
     3. (the caller) the same in the other chapters, for a book that was
        split again;
     4. close: the context found with something close to the words
        between, within an edit distance scaled to their length;
     5. not found: the caller keeps it and lists it, never drops it.

   Every line here is written for this site. No DOM: the gate
   (scripts/check-highlights.mjs) runs it in node. */

export const CONTEXT = 32;
export const LONG = 500;
export const HEAD = 200;

const QUOTES = { "‘": "'", "’": "'", "‚": "'", "‛": "'", "′": "'", "“": '"', "”": '"', "„": '"', "‟": '"', "″": '"' };
const DASHES = new Set(["–", "—", "―"]);
const DROP = /[­​‌‍⁠﻿]/;
const SPACE = /\s/;
const MARK = /\p{M}/u;

/* The matching form of `raw`, with where each of its characters came
   from: map[k] is the index in `raw` of the character that made text[k],
   and map[text.length] is raw.length. */
export function normalize(raw) {
  const s = String(raw == null ? "" : raw);
  /* The text is built from pieces, with its length and its last character
     kept beside it: reading the last character of a string being grown a
     character at a time makes the engine flatten it each time, which made
     a chapter of a long book (a whole text with no headings is one) take
     seconds and more, growing with the square of its length. */
  const parts = [];
  let len = 0, last = "";
  const map = [];
  let skipSpace = false;
  const emit = (str, at) => {
    for (const c of str) { map.push(at); void c; }
    parts.push(str);
    len += str.length;
    last = str[str.length - 1];
  };
  const dropSpace = () => {
    parts.pop();
    map.pop();
    len -= 1;
    const before = parts.length ? parts[parts.length - 1] : "";
    last = before ? before[before.length - 1] : "";
  };
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (DROP.test(c)) { i++; continue; }
    if (SPACE.test(c)) {
      let j = i + 1;
      while (j < s.length && (SPACE.test(s[j]) || DROP.test(s[j]))) j++;
      if (!skipSpace && !(len && last === " ")) emit(" ", i);
      i = j;
      continue;
    }
    /* A dash: an en or em dash, a bar, or two hyphens or more. The
       spaces either side go with it. */
    if (DASHES.has(c) || (c === "-" && s[i + 1] === "-")) {
      let j = i + 1;
      if (c === "-") while (j < s.length && s[j] === "-") j++;
      if (len && last === " ") dropSpace();
      emit("-", i);
      skipSpace = true;
      i = j;
      continue;
    }
    skipSpace = false;
    if (c === "…") { emit("...", i); i++; continue; }
    if (QUOTES[c]) { emit(QUOTES[c], i); i++; continue; }
    /* A character and the marks that combine with it, composed. */
    let j = i + 1;
    if (c >= "\uD800" && c <= "\uDBFF" && j < s.length) j++;
    while (j < s.length && MARK.test(s[j])) j++;
    emit(s.slice(i, j).normalize("NFC"), i);
    i = j;
  }
  map.push(s.length);
  return { text: parts.join(""), map, raw: s };
}

/* A short fingerprint of a text's matching form (FNV-1a, 32 bits, in
   base 36). Not a secret: only "has this changed". */
export function fingerprint(normText) {
  let h = 0x811c9dc5;
  const t = String(normText || "");
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

/* Index in the matching form of a raw offset: the first character made
   at or after it. */
export function toNorm(n, rawAt) {
  const m = n.map;
  let lo = 0, hi = m.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (m[mid] < rawAt) lo = mid + 1; else hi = mid;
  }
  return lo;
}

/* The raw range for a range of the matching form, without white space
   at either end. */
export function toRaw(n, start, end) {
  const s = Math.max(0, Math.min(start, n.text.length));
  const e = Math.max(s, Math.min(end, n.text.length));
  let rs = n.map[s];
  let re = e < n.text.length ? n.map[e] : n.raw.length;
  /* The last character of the range may come from several raw ones
     (a "--", a letter and its accent): its end is where the next one
     starts, which is map[e] already. Trim white space the fold took. */
  while (rs < re && SPACE.test(n.raw[rs])) rs++;
  while (re > rs && SPACE.test(n.raw[re - 1])) re--;
  return { start: rs, end: re };
}

/* What a highlight keeps about a raw range of a chapter: its place in
   the matching form, its words and their context, and the chapter's
   fingerprint. `n` is normalize(chapter). */
export function describe(n, rawStart, rawEnd) {
  let start = toNorm(n, rawStart);
  let end = toNorm(n, rawEnd);
  /* No white space at either end of a quote. */
  while (start < end && n.text[start] === " ") start++;
  while (end > start && n.text[end - 1] === " ") end--;
  const words = n.text.slice(start, end);
  const out = {
    start, end,
    exact: words.length > LONG ? words.slice(0, HEAD) + words.slice(-HEAD) : words,
    prefix: n.text.slice(Math.max(0, start - CONTEXT), start),
    suffix: n.text.slice(end, end + CONTEXT),
    sig: fingerprint(n.text),
  };
  if (words.length > LONG) out.len = words.length;
  return out;
}

/* The words a highlight keeps, as one string to look for, and whether
   they are a long quote's head and tail. */
const isLong = (h) => Number.isInteger(h.len) && h.len > LONG && String(h.exact || "").length === HEAD * 2;
const headOf = (h) => (isLong(h) ? h.exact.slice(0, HEAD) : String(h.exact || ""));
const tailOf = (h) => (isLong(h) ? h.exact.slice(HEAD) : "");
const lengthOf = (h) => (isLong(h) ? h.len : String(h.exact || "").length);

/* Does the text at [s, e) hold these words? */
function holds(text, h, s, e) {
  if (!isLong(h)) return text.slice(s, e) === h.exact;
  return e - s === h.len && text.slice(s, s + HEAD) === headOf(h) && text.slice(e - HEAD, e) === tailOf(h);
}

/* How many characters two strings share at their end (a prefix seen
   before an occurrence) or at their start (a suffix after it). */
function sharedEnd(a, b) {
  let k = 0;
  while (k < a.length && k < b.length && a[a.length - 1 - k] === b[b.length - 1 - k]) k++;
  return k;
}
function sharedStart(a, b) {
  let k = 0;
  while (k < a.length && k < b.length && a[k] === b[k]) k++;
  return k;
}

/* Every place `needle` starts in `text`. */
function allIndexes(text, needle, cap = 2000) {
  const out = [];
  if (!needle) return out;
  let at = text.indexOf(needle);
  while (at >= 0 && out.length < cap) { out.push(at); at = text.indexOf(needle, at + 1); }
  return out;
}

/* The edit distance between a and b, or limit + 1 once it is over
   `limit` (a band of the usual table, so a long quote costs little). */
export function distance(a, b, limit) {
  const n = a.length, m = b.length;
  const BIG = limit + 1;
  if (Math.abs(n - m) > limit) return BIG;
  let prev = new Array(m + 1).fill(BIG);
  let cur = new Array(m + 1).fill(BIG);
  for (let j = 0; j <= Math.min(m, limit); j++) prev[j] = j;
  for (let i = 1; i <= n; i++) {
    cur.fill(BIG);
    const lo = Math.max(0, i - limit), hi = Math.min(m, i + limit);
    let best = BIG;
    if (lo === 0) { cur[0] = i; best = i; }
    for (let j = Math.max(1, lo); j <= hi; j++) {
      const v = Math.min(prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), prev[j] + 1, cur[j - 1] + 1);
      cur[j] = v > BIG ? BIG : v;
      if (cur[j] < best) best = cur[j];
    }
    if (best > limit) return BIG;
    [prev, cur] = [cur, prev];
  }
  return Math.min(prev[m], BIG);
}

/* Steps 2 and 4 in one chapter: the best place for these words, or null.
   `hint` is the old start, for choosing between copies. */
function search(n, h, hint) {
  const text = n.text;
  const len = lengthOf(h);
  if (!len) return null;
  const head = headOf(h);
  const prefix = String(h.prefix || ""), suffix = String(h.suffix || "");
  /* Step 2: the words themselves. */
  let best = null;
  for (const at of allIndexes(text, head)) {
    let end = at + len;
    if (isLong(h)) {
      /* The tail where the length says, or near it if the middle changed. */
      if (!holds(text, h, at, end)) {
        const tail = text.indexOf(tailOf(h), at + HEAD);
        if (tail < 0 || Math.abs(tail + HEAD - end) > Math.max(20, len * 0.1)) continue;
        end = tail + HEAD;
      }
    } else if (end > text.length) continue;
    const ctx = sharedEnd(text.slice(Math.max(0, at - prefix.length), at), prefix)
      + sharedStart(text.slice(end, end + suffix.length), suffix);
    const near = Number.isInteger(hint) ? Math.abs(at - hint) : 0;
    const score = ctx * 1e7 - near;
    if (!best || score > best.score) best = { start: at, end, score, how: "moved" };
  }
  if (best) return { start: best.start, end: best.end, how: best.how };
  /* Step 4: the context, with something close to the words between. */
  const limit = Math.max(2, Math.round(Math.min(len, isLong(h) ? HEAD * 2 : len) * 0.2));
  const pre = prefix.slice(-16), suf = suffix.slice(0, 16);
  const cands = [];
  if (pre) {
    for (const p of allIndexes(text, pre, 400)) {
      const s = p + pre.length;
      if (suf) {
        const e = text.indexOf(suf, s);
        if (e >= 0 && e - s <= len * 1.5 + 20) cands.push([s, e]);
      } else if (s + len <= text.length + limit) cands.push([s, Math.min(text.length, s + len)]);
    }
  } else if (suf) {
    for (const e of allIndexes(text, suf, 400)) if (e - len >= -limit) cands.push([Math.max(0, e - len), e]);
  }
  let close = null;
  const want = isLong(h) ? h.exact : String(h.exact);
  for (const [s, e] of cands) {
    let got = text.slice(s, e);
    if (isLong(h)) got = got.length > HEAD * 2 ? got.slice(0, HEAD) + got.slice(-HEAD) : got;
    /* Spaces at the edges of the stretch are not part of the words. */
    const trimmed = got.replace(/^ +| +$/g, "");
    const d = distance(trimmed, want, limit);
    if (d > limit) continue;
    const lead = got.length - got.replace(/^ +/, "").length;
    const trail = got.length - got.replace(/ +$/, "").length;
    const score = -d * 1e7 - (Number.isInteger(hint) ? Math.abs(s - hint) : 0);
    if (!close || score > close.score) close = { start: s + lead, end: e - trail, score };
  }
  return close ? { start: close.start, end: close.end, how: "close" } : null;
}

/* Find a highlight in one chapter, `n` = normalize(chapter text): steps
   1, 2 and 4. Returns { start, end, how } in the matching form, how being
   "same" (step 1), "moved" (2) or "close" (4), or null. */
export function find(h, n) {
  if (!h || !n) return null;
  const s = h.start, e = h.end;
  if (h.sig && h.sig === fingerprint(n.text) && Number.isInteger(s) && Number.isInteger(e) && holds(n.text, h, s, e)) {
    return { start: s, end: e, how: "same" };
  }
  /* The fingerprint differs (or is missing), or the place does not hold
     the words: look for them. */
  if (Number.isInteger(s) && Number.isInteger(e) && holds(n.text, h, s, e)) return { start: s, end: e, how: "same" };
  return search(n, h, Number.isInteger(s) ? s : null);
}

/* Steps 1 to 4 across a whole text: the chapter it was in first, then
   the others, nearest first. `chapters` is a list of normalize()d
   chapters, or null for one not loaded. Returns { ch, start, end, how }
   or null. */
export function findIn(h, chapters) {
  const home = Number.isInteger(h.ch) && h.ch >= 0 && h.ch < chapters.length ? h.ch : 0;
  const order = [home];
  for (let d = 1; d < chapters.length; d++) {
    if (home + d < chapters.length) order.push(home + d);
    if (home - d >= 0) order.push(home - d);
  }
  /* Exact words anywhere beat close words at home: a re-split book moves
     whole paragraphs, an edit changes a few letters. So the first pass
     takes only "same" and "moved". */
  let close = null;
  for (const c of order) {
    const n = chapters[c];
    if (!n) continue;
    const hit = find(c === home ? h : { ...h, start: undefined, end: undefined, sig: undefined }, n);
    if (!hit) continue;
    if (hit.how !== "close") return { ch: c, ...hit, how: c === home ? hit.how : "chapter" };
    if (!close) close = { ch: c, ...hit };
  }
  return close;
}

/* Two highlights in one chapter overlap? (start, end in the same form.) */
export const overlaps = (a, b) => a.start < b.end && b.start < a.end;
