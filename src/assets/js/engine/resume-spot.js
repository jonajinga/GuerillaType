/* Where you stopped in a long text, so you come back to that very spot
   (the owner's request of 1 November 2026): a page or paragraph of a
   book (the library's or one of your own read by chapter), a poem, a
   parable.

   The spot lives in the profile, profile.resume[key] = { at, offset,
   len }, so it is per profile and follows an account between devices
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
   is the very text this module types; check-resume-spot compares them. */

import { getActive, updateActive } from "../profiles.js";

/* How many spots a profile keeps: the most recent. A spot is about
   sixty bytes, and the profile is uploaded whole by sync. */
export const SPOTS_KEPT = 200;

/* The key for the text a run is typing, or null for a text that has no
   place to come back to. */
export function spotKey({ book, ch, page, para, kind, id } = {}) {
  if (book) {
    if (page != null && page !== "") return `b:${book}:${Number(ch) || 0}:p${Number(page)}`;
    if (para) return `b:${book}:${Number(ch) || 0}:${para}`;
    return null;
  }
  if ((kind === "poem" || kind === "parable") && id) return `${kind}:${id}`;
  return null;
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

/* The saved spot for `key` in the active profile, when it still fits
   the text: an offset inside it, saved against a text of this length. */
export function readSpot(key, len, profile) {
  if (!key) return null;
  const p = profile || getActive();
  const r = p && p.resume && p.resume[key];
  if (!r || typeof r !== "object") return null;
  const offset = Number(r.offset) || 0;
  if (!(offset > 0) || offset >= len || Number(r.len) !== len) return null;
  return { offset, at: r.at || null };
}

/* Save where a run stopped. offset 0 clears the spot, and is written
   only when there is a spot to clear. Returns whether it wrote. */
export function saveSpot(key, offset, len) {
  if (!key || !(len > 0)) return false;
  const o = Math.max(0, Math.min(len, Math.floor(Number(offset) || 0)));
  let wrote = false;
  updateActive((p) => {
    const map = (p.resume && typeof p.resume === "object") ? p.resume : {};
    const cur = map[key];
    if (o === 0 && !(cur && Number(cur.offset) > 0)) return p;
    if (cur && Number(cur.offset) === o && Number(cur.len) === len) return p;
    map[key] = { at: new Date().toISOString(), offset: o, len };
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
