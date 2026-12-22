/* What a person has read (the owner's request of 2 November 2026): the
   place in each library text they read, and a read mark on each one
   they read to its end. Reading is never typing: nothing here touches a
   run, a best, an achievement or XP, and the typed marks
   (corpusProgress, bookProgress) are not read or written.

   One record per text, in profile.reading, keyed "<kind>:<id>":

     { at, ch, para, sig, done }

     at    when the place was saved (an ISO time); every record has it
     ch    the chapter, for a book
     para  the paragraph (a stanza of a poem) the reader was at
     sig   a book's structure fingerprint (engine/book-structure.js): a
           place saved against another split of the book is ignored
     done  when the text was first read to its end: the read mark

   `done` is never later than `at` (markRead moves `at` up with it), so
   a reset that covers `at` covers the whole record. A quote or an idiom
   is one paragraph and has no place, only `at` and `done`.

   The field is optional: a profile that has read nothing has none, and
   no storage migration is needed. sync/merge.js folds it (the later
   place, the later read mark, resets applied to each side first), the
   backup file carries it with the rest of the profile, and a reset
   leaves a note ("read:<kind>" or "read:<kind>:<id>") so the mark stays
   off on the person's other devices. */

import { getActive, updateActive, markReset } from "../profiles.js";

export const READ_KINDS = ["quote", "idiom", "parable", "poem", "myth", "recipe", "correspondence", "book", "wiki", "song", "rhyme", "twister", "selftalk", "fact", "eb"];

/* Kinds read by chapter, whose place carries its chapter and the
   structure it was saved for: a library book, and a Wikipedia article
   ("wiki", keyed "<lang>:<pageId>", wikipedia/store.js), whose chapters
   are its sections and whose `sig` is that of the revision read; and a
   song ("song", keyed by its id, songs/data.js), read as a book of one
   chapter or a few parts; a rhyme and a tongue twister ("rhyme",
   "twister", rhymes/data.js), read as songs are; and a self-talk line or
   a fact ("selftalk", "fact", shorts/data.js), a book of one paragraph;
   and an article of the 1911 encyclopedia ("eb", keyed by its id,
   eb1911/data.js), its sections the chapters (release 264). */
const CHAPTERED = new Set(["book", "wiki", "song", "rhyme", "twister", "selftalk", "fact", "eb"]);

export const readKey = (kind, id) => `${kind}:${id}`;

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const whole = (v) => (Number.isInteger(v) && v >= 0 ? v : null);

/* The record for one text, or null. */
export function readRecord(profile, kind, id) {
  const p = profile || getActive();
  const r = obj(p && p.reading)[readKey(kind, id)];
  return r && typeof r === "object" && typeof r.at === "string" ? r : null;
}

/* Read to its end? */
export function isRead(profile, kind, id) {
  const r = readRecord(profile, kind, id);
  return !!(r && typeof r.done === "string" && r.done);
}

/* The ids of one kind read to their end, for a list page. */
export function readIds(profile, kind) {
  const out = new Set();
  const pre = kind + ":";
  for (const [k, r] of Object.entries(obj((profile || getActive() || {}).reading))) {
    if (k.startsWith(pre) && r && typeof r.done === "string" && r.done) out.add(k.slice(pre.length));
  }
  return out;
}

/* Where the reader was, { ch, para }, or null. A book's place counts
   only against the structure it was saved for. */
export function readPlace(profile, kind, id, sig) {
  const r = readRecord(profile, kind, id);
  if (!r) return null;
  const para = whole(r.para);
  if (para == null) return null;
  if (CHAPTERED.has(kind) && sig && r.sig && r.sig !== sig) return null;
  return { ch: whole(r.ch) || 0, para };
}

/* Save the place. Writes only when it moved. */
export function saveReadPlace(kind, id, place) {
  const ch = whole(place && place.ch), para = whole(place && place.para);
  if (!READ_KINDS.includes(kind) || !id || para == null) return false;
  let wrote = false;
  updateActive((p) => {
    const map = { ...obj(p.reading) };
    const key = readKey(kind, id);
    const cur = obj(map[key]);
    const sig = CHAPTERED.has(kind) && place.sig ? String(place.sig) : null;
    if (whole(cur.para) === para && (whole(cur.ch) || 0) === (ch || 0) && (cur.sig || null) === sig && cur.at) return p;
    const next = { at: new Date().toISOString(), para };
    if (CHAPTERED.has(kind)) next.ch = ch || 0;
    if (sig) next.sig = sig;
    if (cur.done) next.done = cur.done;
    map[key] = next;
    p.reading = map;
    wrote = true;
    return p;
  });
  return wrote;
}

/* The read mark: the text was read to its end. The first time only; a
   second reading to the end leaves the mark as it was. */
export function markRead(kind, id, place) {
  if (!READ_KINDS.includes(kind) || !id) return false;
  let wrote = false;
  updateActive((p) => {
    const map = { ...obj(p.reading) };
    const key = readKey(kind, id);
    const cur = obj(map[key]);
    if (cur.done && cur.at) return p;
    const now = new Date().toISOString();
    const next = { ...cur, at: now, done: now };
    const para = whole(place && place.para);
    if (para != null) next.para = para;
    if (CHAPTERED.has(kind) && place) {
      next.ch = whole(place.ch) || 0;
      if (place.sig) next.sig = String(place.sig);
    }
    map[key] = next;
    p.reading = map;
    wrote = true;
    return p;
  });
  /* A book read to its end, for the friends feed (social/feed-share.js,
     release 39). Not in Node, where the gates call this directly. */
  if (wrote && kind === "book") {
    try {
      if (typeof window !== "undefined" && typeof CustomEvent === "function") {
        window.dispatchEvent(new CustomEvent("gt:book-finished", { detail: { id: String(id) } }));
      }
    } catch { /* an announcement must never cost the mark */ }
  }
  return wrote;
}

/* Take the read mark and the place off one text, here and (after a
   sync) on the person's other devices. */
export function clearRead(kind, id) {
  return updateActive((p) => {
    const map = { ...obj(p.reading) };
    delete map[readKey(kind, id)];
    if (Object.keys(map).length) p.reading = map; else delete p.reading;
    return markReset(p, `read:${kind}:${id}`);
  });
}

/* For a list page's Clear all marks, inside its own updateActive: the
   read marks and places of one kind go, with a reset note. Returns how
   many read marks there were. */
export function clearReadOfKind(p, kind) {
  const map = { ...obj(p.reading) };
  const pre = kind + ":";
  let marks = 0;
  for (const k of Object.keys(map)) {
    if (!k.startsWith(pre)) continue;
    if (map[k] && map[k].done) marks++;
    delete map[k];
  }
  if (Object.keys(map).length) p.reading = map; else delete p.reading;
  markReset(p, `read:${kind}`);
  return marks;
}
