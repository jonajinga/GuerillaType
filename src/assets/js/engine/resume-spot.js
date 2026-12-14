/* Where you stopped in a long text, so you come back to that very spot
   (the owner's request of 1 November 2026): a page or paragraph of a
   book (the library's, a Wikipedia article's, or one of your own read
   by chapter), a poem, a parable, and since 8 November 2026 a quote or
   an idiom by its id and a segment of one of your own texts.

   The spot lives in the profile, profile.resume[key] = { at, offset,
   len, skip? }, so it is per profile and follows an account between devices
   (sync/merge.js, the latest `at` per key wins). `offset` is how many
   characters of the text were behind the cursor; 0 means nothing to go
   back to, and is kept rather than deleted so a cleared spot stays
   cleared when another device still has the old one. `len` is the
   length of the whole text when the spot was saved: a text that has
   changed since (a book re-split, a poem corrected) does not match, and
   its spot is ignored.

   A run that resumes types the rest of the text from the spot, as a
   text of its own: the engine, the replay and a shared link need
   nothing new. sliceTarget below cuts it, and the early script in
   partials/practice/typing-shell.njk has a hand copy of the same cut
   (window.__ttSpotSlice), so the text it draws before this module loads
   is the very text this module types; check-resume-spot compares them.
   What lies before the spot is still drawn, as typed, and counts for
   nothing (textBefore, below; the renderer's setText). */

import { getActive, updateActive } from "../profiles.js";

/* How many spots a profile keeps: the most recent. A spot is about
   sixty bytes, and the profile is uploaded whole by sync. */
export const SPOTS_KEPT = 200;

/* The key for the text a run is typing, or null for a text that has no
   place to come back to. */
export function spotKey({ book, ch, page, para, kind, id, custom, seg } = {}) {
  if (book) {
    if (page != null && page !== "") return `b:${book}:${Number(ch) || 0}:p${Number(page)}`;
    if (para) return `b:${book}:${Number(ch) || 0}:${para}`;
    return null;
  }
  /* A segment of one of your own texts: filed under the text's book slug
     ("custom:<id>"), so deleting the text, and its reset note in sync,
     take the spot with it (sync/merge.js, dropResetResume). */
  if (custom && seg != null && Number.isInteger(Number(seg)) && Number(seg) >= 0) return `b:custom:${custom}:s:${Number(seg)}`;
  if (SPOT_KINDS.has(kind) && id) return `${kind}:${id}`;
  return null;
}
/* The library's pieces typed by their id. */
export const SPOT_KINDS = new Set(["poem", "parable", "quote", "idiom", "myth", "recipe", "correspondence"]);

/* Where typing last stopped in a text read by chapter (a library book,
   a Wikipedia article, one of your own texts by chapter), from what the
   profile already keeps: the spots above and the typed marks
   (bookProgress[slug].typed, "<chapter>:p<n>"). Both go to the person's
   account with the profile, so the place follows them between devices.

   The newer of the two wins: a spot (offset > 0) is a page left part
   way; a typed mark newer than any spot means the person typed on past
   it, to the start of the next paragraph. A run that ends part way
   writes its spot and then marks the paragraphs it finished, a moment
   apart, so a mark within SAME_RUN_MS of the spot belongs to that run
   and the spot stands. Marks saved against another structure of the
   text (`sig`) are not read.

   Returns { kind: "spot", ch, key, offset, len, at } (key is "p<n>", a
   page, or a paragraph's id), { kind: "after", ch, para, at } (para, the
   index of the last paragraph typed in that chapter), or null. The
   caller fits it to the text (reader/doc.js, placeInChapter). */
const SAME_RUN_MS = 5000;
export function bookPlace(profile, slug, sig) {
  const p = profile || getActive() || {};
  if (!slug) return null;
  const pre = `b:${slug}:`;
  let spot = null;
  for (const [k, r] of Object.entries((p.resume && typeof p.resume === "object") ? p.resume : {})) {
    if (!k.startsWith(pre) || !r || typeof r !== "object" || !(Number(r.offset) > 0) || typeof r.at !== "string") continue;
    const m = /^(\d+):([A-Za-z0-9_-]+)$/.exec(k.slice(pre.length));
    if (!m) continue;
    if (!spot || r.at > spot.at) spot = { kind: "spot", ch: Number(m[1]), key: m[2], offset: Number(r.offset), len: Number(r.len) || 0, at: r.at };
  }
  const bp = p.bookProgress && p.bookProgress[slug];
  let typed = null;
  if (bp && typeof bp === "object" && (!sig || !bp.sig || bp.sig === sig)) {
    for (const [k, r] of Object.entries(bp.typed || {})) {
      const m = /^(\d+):p(\d+)$/.exec(k);
      if (!m || !r || typeof r.at !== "string") continue;
      const ch = Number(m[1]), para = Number(m[2]);
      if (!typed || r.at > typed.at || (r.at === typed.at && (ch > typed.ch || (ch === typed.ch && para > typed.para)))) typed = { kind: "after", ch, para, at: r.at };
    }
  }
  if (spot && (!typed || Date.parse(typed.at) - Date.parse(spot.at) <= SAME_RUN_MS)) return spot;
  return typed;
}

/* How much of a text read by chapter is typed: { done, total, pct },
   from its typed marks and the paragraph count of each chapter. A mark
   saved against another structure (`sig`) counts for nothing. */
export function typedShare(profile, slug, counts, sig) {
  const p = profile || getActive() || {};
  const total = (counts || []).reduce((t, n) => t + (Number(n) || 0), 0);
  const bp = p.bookProgress && p.bookProgress[slug];
  let done = 0;
  if (bp && typeof bp === "object" && (!sig || !bp.sig || bp.sig === sig)) {
    for (const k of Object.keys(bp.typed || {})) {
      const m = /^(\d+):p(\d+)$/.exec(k);
      if (m && Number(m[2]) < (Number(counts[Number(m[1])]) || 0)) done++;
    }
  }
  return { done, total, pct: total > 0 ? Math.floor((done / total) * 100) : 0 };
}

/* The length of a target as the engine types it: a list of paragraphs
   is joined with one character between each. */
export function targetLength(target) {
  if (Array.isArray(target)) return target.reduce((t, s, i) => t + String(s).length + (i ? 1 : 0), 0);
  return typeof target === "string" ? target.length : 0;
}

/* The rest of `target` from `offset` on. A spot that lands on a space,
   or on the break between two paragraphs, moves on to the next
   character to type, so the rest never starts with white space.
   Returns { target, offset, skip } (the offset actually used, and how
   many whole paragraphs were left behind), or null when nothing is left
   or the offset is not inside the text. */
export function sliceTarget(target, offset) {
  const o = Math.floor(Number(offset) || 0);
  if (!(o > 0)) return null;
  const ws = /\s/;
  if (Array.isArray(target)) {
    const paras = target.map(String);
    const starts = [];
    let acc = 0;
    for (let i = 0; i < paras.length; i++) { starts.push(acc); acc += paras[i].length + 1; }
    /* The paragraph the spot is in, or whose break it is on. */
    let i = 0;
    while (i < paras.length && o >= starts[i] + paras[i].length + 1) i++;
    if (i >= paras.length) return null;
    let inner = o - starts[i];
    for (;;) {
      const p = paras[i];
      while (inner < p.length && ws.test(p[inner])) inner++;
      if (inner < p.length) return { target: [p.slice(inner)].concat(paras.slice(i + 1)), offset: starts[i] + inner, skip: i };
      i++; inner = 0;
      if (i >= paras.length) return null;
    }
  }
  if (typeof target !== "string") return null;
  let at = o;
  while (at < target.length && ws.test(target[at])) at++;
  if (at >= target.length) return null;
  return { target: target.slice(at), offset: at, skip: 0 };
}

/* What comes before `offset` in `target`: the part a resumed run leaves
   behind, which the page still draws, as typed, ahead of the rest (the
   owner's report of 9 November 2026: coming back to a page wiped the
   words already typed off it). It is drawn only. The engine never sees
   it, so it adds no keys, no errors and no time, and Backspace stops at
   the spot as before.
   Returns { paras, lead }: the whole paragraphs before the one the spot
   is in, and the start of that paragraph up to the spot ("" when the
   spot is a paragraph's first character). For a string, paras is empty
   and lead is everything before the spot. Null when the offset is not
   inside the text. Its characters, each paragraph break counted as one,
   add up to `offset`. */
export function textBefore(target, offset) {
  const o = Math.floor(Number(offset) || 0);
  if (!(o > 0)) return null;
  if (Array.isArray(target)) {
    const paras = target.map(String);
    let acc = 0;
    for (let i = 0; i < paras.length; i++) {
      const end = acc + paras[i].length;
      if (o <= end) return { paras: paras.slice(0, i), lead: paras[i].slice(0, o - acc) };
      acc = end + 1;
    }
    return null;
  }
  if (typeof target !== "string" || o > target.length) return null;
  return { paras: [], lead: target.slice(0, o) };
}

/* The saved spot for `key` in the active profile, when it still fits
   the text: an offset inside it, saved against a text of this length. */
export function readSpot(key, len, profile) {
  if (!key) return null;
  const p = profile || getActive();
  const r = p && p.resume && p.resume[key];
  if (!r || typeof r !== "object") return null;
  const offset = Number(r.offset) || 0;
  if (!(offset > 0) || offset >= len || Number(r.len) !== len) return null;
  return { offset, at: r.at || null, skip: Math.max(0, Number(r.skip) || 0) };
}

/* Save where a run stopped. offset 0 clears the spot, and is written
   only when there is a spot to clear. Returns whether it wrote. */
export function saveSpot(key, offset, len, skip = 0) {
  if (!key || !(len > 0)) return false;
  const o = Math.max(0, Math.min(len, Math.floor(Number(offset) || 0)));
  /* `skip`: the text before this offset was left behind on purpose (a
     spot the person chose to start from), not typed, so it is never
     counted as typed when the page is finished from the spot. Kept only
     when there is one. */
  const sk = o > 0 ? Math.max(0, Math.min(o, Math.floor(Number(skip) || 0))) : 0;
  let wrote = false;
  updateActive((p) => {
    const map = (p.resume && typeof p.resume === "object") ? p.resume : {};
    const cur = map[key];
    if (o === 0 && !(cur && Number(cur.offset) > 0)) return p;
    if (cur && Number(cur.offset) === o && Number(cur.len) === len && (Number(cur.skip) || 0) === sk) return p;
    map[key] = { at: new Date().toISOString(), offset: o, len, ...(sk > 0 ? { skip: sk } : {}) };
    const keys = Object.keys(map);
    if (keys.length > SPOTS_KEPT) {
      keys.sort((a, b) => String(map[b].at || "").localeCompare(String(map[a].at || "")));
      for (const k of keys.slice(SPOTS_KEPT)) delete map[k];
    }
    p.resume = map;
    wrote = true;
    return p;
  });
  return wrote;
}
