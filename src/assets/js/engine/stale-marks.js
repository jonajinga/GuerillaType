/* Typed marks on a text that has changed since.

   A typed mark (profile.corpusProgress[kind][id], written when a run
   reaches the end of a quote, idiom, poem or parable) says the person
   typed THAT text. When the site changes what a piece types, the mark no
   longer says anything true about it, so it goes, quietly, as a book's
   marks go when its chapters are split again (engine/book-structure.js).

   A piece whose typed text changed carries `changed`, the date it last
   changed (src/data/parables.json, written by
   scripts/import-aesop-parables.mjs from CHANGED_ON: on 8 November 2026
   77 fables lost the moral written for the site, and 28 of them took
   another edition's). A run that ends such a piece records the same date
   in its mark as `v` (practice-boot.js). A mark whose `v` is not the
   piece's `changed` was made on the old text.

   No DOM. */

import { getActive, updateActive } from "../profiles.js";

/* Does this mark still mark the piece? Always, for a piece that never
   changed. */
export function markIsCurrent(mark, changed) {
  return !changed || !!(mark && mark.v === changed);
}

/* Let go of the typed marks of `kind` that were made on an older text:
   `changedOf` maps an id to its `changed` date (or nothing). Each leaves
   the reset note the eraser leaves, dated to the mark itself, so a sync
   drops the same old mark on the person's other devices and keeps a
   mark made since. Returns how many went. */
export function dropStaleMarks(kind, changedOf) {
  const p = getActive();
  const marks = (p && p.corpusProgress && p.corpusProgress[kind]) || {};
  const stale = Object.keys(marks).filter((id) => { const c = changedOf(id); return c && !markIsCurrent(marks[id], c); });
  if (!stale.length) return 0;
  updateActive((q) => {
    const m = q.corpusProgress && q.corpusProgress[kind];
    if (!m) return q;
    q.resets = { ...(q.resets || {}) };
    for (const id of stale) {
      const e = m[id];
      if (!e) continue;
      delete m[id];
      const path = `corpus:${kind}:${id}`;
      const at = typeof e.at === "string" ? e.at : new Date().toISOString();
      if (!q.resets[path] || q.resets[path] < at) q.resets[path] = at;
    }
    return q;
  });
  return stale.length;
}
