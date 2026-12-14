/* Moving a saved text to where texts are kept now (engine/texts-db.js;
   plans/your-texts.md, release 4), and never losing one on the way.

   WHAT MOVES. A text was kept as ~500-character segments and, beside
   them, as chapters of paragraphs. The paragraphs with their chapter
   marks are the text; the segments were a second cut of the same
   words, with the title and every heading typed as text (finding 9).
   The move copies the chapters into the new database and sets `v: 2`
   on the text's record. A part to type is then one paragraph.

   WHAT DOES NOT. The old copy. Nothing in the old database
   ("tt-custom") is changed or deleted, and the text's old record is
   written down, as it was, under KEY_CUSTOM_V1. Until a later release
   confirms the move, every moved text exists twice, and that old copy
   is the way back.

   WHEN. On the first read of the text's words, wherever that is: the
   list, the practice page, the lessons page, an export, a sync
   (custom-text.js calls moveText from getChapters and getSegments).
   One text at a time, so a browser with fifty books does not copy
   them all before it shows one.

   THE ORDER, and why no step can lose a text:

     1. Read the old copy. If it cannot be read, stop: the text stays
        as it was.
     2. A body kept inline in localStorage (a browser that once had no
        database) is first written to the old database, so the old
        copy does not depend on the record that is about to change.
     3. Write the old record down (KEY_CUSTOM_V1). If the browser
        refuses, stop.
     4. Write the new copy, read it back, and compare it with what was
        written: chapters, paragraphs, characters. If it differs, the
        new copy is deleted and the text stays as it was.
     5. Carry the place over (movePlace, below).
     6. Only then mark the record `v: 2`. If that write is refused the
        text stays as it was, and the next read tries again.

   A text is read from the new copy only when its record says `v: 2`,
   and if the new copy cannot be read the old one still answers
   (custom-text.js, getChapters). */

import { read, write, KEY_CUSTOM, KEY_CUSTOM_V1, KEY_CUSTOM_REMOVED } from "../storage.js";
import {
  idbSupported,
  getSegments as oldSegments,
  getChapters as oldChapters,
  putSegments as oldPut,
} from "./custom-store.js";
import * as db from "./texts-db.js";
import { buildChapters } from "./chapter-detect.js";
import { bookStructureSig, customBookSlug, pageStarts, pageOf } from "./book-structure.js";
import { typedShare } from "./resume-spot.js";
import { getActive, updateActive } from "../profiles.js";

/* Is this a text: chapters, each with a title and paragraphs, every
   paragraph words. */
export function shapeOk(chapters) {
  return Array.isArray(chapters) && chapters.length > 0 && chapters.every((c) => c && typeof c === "object"
    && Array.isArray(c.paragraphs) && c.paragraphs.length > 0
    && c.paragraphs.every((p) => p && typeof p.text === "string" && p.text.length > 0));
}

/* The parts of a text, in order: its paragraphs, each with where it is. */
export function flatParts(chapters) {
  const out = [];
  (chapters || []).forEach((c, ch) => (c.paragraphs || []).forEach((p, para) => out.push({ ch, para, id: p.id, text: p.text })));
  return out;
}

const measure = (chapters) => {
  let paras = 0, chars = 0;
  for (const c of chapters) for (const p of c.paragraphs) { paras++; chars += p.text.length; }
  return { chapters: chapters.length, paras, chars };
};

/* Did the new copy come back as it went in? Every chapter's title and
   paragraph count, and every paragraph, character for character. */
export function sameText(a, b) {
  if (!shapeOk(a) || !shapeOk(b) || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].title !== b[i].title || a[i].paragraphs.length !== b[i].paragraphs.length) return false;
    for (let j = 0; j < a[i].paragraphs.length; j++) {
      if (a[i].paragraphs[j].text !== b[i].paragraphs[j].text || a[i].paragraphs[j].id !== b[i].paragraphs[j].id) return false;
    }
  }
  return true;
}

/* Where an old segment begins, as a part's number.

   The segment's own words are looked for among the paragraphs: a
   stretch from its start, and when that is a heading the paragraphs do
   not hold (the old segments typed headings; the paragraphs never
   did), a stretch from further in. Of several paragraphs with the same
   words, the one nearest to where the segment sat in the whole. With
   no old words to look for, or none found, the place is put the same
   share of the way through. Never past the last part. */
const squash = (s) => String(s || "").replace(/\s+/g, " ").trim();
export function partOfSegment(chapters, segments, seg) {
  const parts = flatParts(chapters);
  if (!parts.length) return 0;
  const count = Array.isArray(segments) ? segments.length : 0;
  const n = Math.max(0, seg | 0);
  if (n <= 0) return 0;
  if (count && n >= count) return parts.length;
  const share = count ? n / count : 0;
  const guess = Math.min(parts.length - 1, Math.round(share * parts.length));
  const text = count ? squash(segments[n]) : "";
  if (text) {
    const flat = parts.map((p) => squash(p.text));
    for (const from of [0, Math.floor(text.length / 3), Math.floor(text.length / 2)]) {
      const needle = text.slice(from, from + 40);
      if (needle.length < 12) continue;
      let best = -1;
      for (let i = 0; i < flat.length; i++) {
        if (flat[i].includes(needle) && (best < 0 || Math.abs(i - guess) < Math.abs(best - guess))) best = i;
      }
      if (best >= 0) return best;
    }
  }
  return guess;
}

/* Carry the place over.

   A text had two places: the segment it had reached, on its record,
   and where the chapter reader stopped, on the profile. Now it has
   one, the chapter reader's, kept as that reader keeps it: a mark on
   each paragraph typed (bookProgress[slug].typed), the newest mark
   being the place.

   The one typed most recently wins (`typedBy`, written since release
   482). For a text with no such note, the one further on wins. When
   that is the segment place, every paragraph before it is marked as
   typed, so the text opens there and shows the same share done; the
   marks say `moved` and carry no speed, since no run made them. At
   most MOVED_MARKS of them, nearest the place, so a very long book
   does not fill the profile with marks; such a book shows less done
   than it was, and opens at the right place all the same.

   Both old places are returned, to be kept on the record in case the
   choice was wrong. */
export const MOVED_MARKS = 4000;
export function movePlace(id, item, chapters, segments) {
  const slug = customBookSlug(id);
  const sig = bookStructureSig(chapters);
  const counts = chapters.map((c) => c.paragraphs.length);
  const seg = Math.max(0, item.lastSeg | 0);
  const segCount = Array.isArray(segments) && segments.length ? segments.length : (typeof item.segCount === "number" ? item.segCount : 0);
  const old = { lastSeg: seg, segCount };
  if (item.typedBy) old.typedBy = item.typedBy;
  let profile = null;
  try { profile = getActive(); } catch {}
  const bp = profile && profile.bookProgress && profile.bookProgress[slug];
  if (bp && typeof bp === "object") old.book = { lastChapter: bp.lastChapter | 0, lastParagraphId: bp.lastParagraphId == null ? null : bp.lastParagraphId, marks: Object.keys(bp.typed || {}).length };
  const part = seg > 0 ? partOfSegment(chapters, segments, seg) : 0;
  old.part = part;
  if (part <= 0) { old.took = "chapter"; return old; }
  let done = 0;
  try { done = typedShare(profile, slug, counts, sig).done; } catch {}
  const bySegment = item.typedBy === "segment" || (item.typedBy !== "chapter" && part > done);
  old.took = bySegment ? "segment" : "chapter";
  if (!bySegment) return old;

  const parts = flatParts(chapters);
  const last = parts[Math.min(part, parts.length) - 1];
  const now = Date.now();
  const at = new Date(now).toISOString();
  const before = new Date(now - 1000).toISOString();
  try {
    updateActive((p) => {
      p.bookProgress = p.bookProgress || {};
      let cur = p.bookProgress[slug];
      if (!cur || typeof cur !== "object" || (cur.sig && cur.sig !== sig)) cur = { typed: {}, lastChapter: 0, lastParagraphId: null };
      cur.typed = cur.typed && typeof cur.typed === "object" ? cur.typed : {};
      cur.sig = sig;
      const upto = Math.min(part, parts.length);
      for (let i = Math.max(0, upto - MOVED_MARKS); i < upto; i++) {
        const key = `${parts[i].ch}:p${parts[i].para}`;
        if (i === upto - 1) cur.typed[key] = { ...(cur.typed[key] || {}), at, moved: true };
        else if (!cur.typed[key]) cur.typed[key] = { at: before, moved: true };
      }
      cur.lastChapter = last.ch;
      cur.lastParagraphId = last.id == null ? `p${last.para}` : last.id;
      try {
        const texts = chapters[last.ch].paragraphs.map((x) => x.text);
        const next = Math.min(last.para + 1, texts.length - 1);
        cur.lastPage = pageOf(pageStarts(texts), next);
      } catch {}
      p.bookProgress[slug] = cur;
      return p;
    });
    old.marked = true;
  } catch {
    old.marked = false;
  }
  return old;
}

/* The record as it is kept from now on. `segCount` stays the name of
   the count the rest of the site reads, and is now the count of parts. */
function movedRecord(cur, chapters, placed) {
  const { segments, chapters: _inline, lastSeg, chaptersUnavailable, ...keep } = cur;
  return { ...keep, v: 2, segCount: measure(chapters).paras, chapCount: chapters.length, moved: placed };
}

/* How a text with no chapters of its own is tidied before chapters are
   made from it: the cleanup of scanner marks and of characters no key
   types, which the old segment reader did each time it showed a segment
   (engine/custom-text.js sets it; a text saved with the cleanup off
   keeps its marks). A text whose chapters were already stored moves as
   it is. */
let tidy = (s) => String(s == null ? "" : s);
export function setTidy(fn) { if (typeof fn === "function") tidy = fn; }

const inFlight = new Map();

/* moveText(id) -> "v2" (already moved), "moved", or "v1" (left as it
   was: no database here, nothing to read, or a step was refused; the
   next read tries again). Never rejects. */
export function moveText(id) {
  const key = String(id);
  if (inFlight.has(key)) return inFlight.get(key);
  const p = move(key).catch(() => "v1").finally(() => inFlight.delete(key));
  inFlight.set(key, p);
  return p;
}

async function move(id) {
  const find = () => (read(KEY_CUSTOM, []) || []).find((x) => x && x.id === id) || null;
  const item = find();
  if (!item) return "v1";
  if (item.v === 2) return "v2";
  if (!idbSupported()) return "v1";

  // 1. The old copy.
  const inline = Array.isArray(item.segments) && item.segments.length ? item.segments : null;
  let segments = inline;
  let chapters = Array.isArray(item.chapters) && item.chapters.length ? item.chapters : null;
  if (!segments) { try { segments = await oldSegments(id); } catch { segments = null; } }
  if (!chapters) { try { chapters = await oldChapters(id); } catch { chapters = null; } }
  // The segments the place is found by: tidied with the text when the
  // chapters are made here, so their words still match the paragraphs.
  let placeSegs = segments;
  if (!shapeOk(chapters) && segments && segments.length) {
    try {
      const clean = segments.map((x) => { try { return tidy(x, item) || String(x || ""); } catch { return String(x || ""); } });
      chapters = buildChapters(clean.join(" "));
      placeSegs = clean;
    } catch { chapters = null; }
  }
  if (!shapeOk(chapters)) return "v1";

  // 2. An inline body goes to the old database first.
  if (inline) {
    try { await oldPut(id, inline, Array.isArray(item.chapters) && item.chapters.length ? item.chapters : undefined); }
    catch { return "v1"; }
  }

  // 3. The old record, written down as it was.
  const frozen = read(KEY_CUSTOM_V1, {}) || {};
  if (!frozen[id]) {
    const { segments: _s, chapters: _c, ...rest } = item;
    frozen[id] = rest;
    if (!write(KEY_CUSTOM_V1, frozen)) return "v1";
  }

  // 4. The new copy, written and read back.
  try {
    await db.putDoc(id, chapters);
    const back = await db.getDoc(id);
    if (!sameText(back, chapters)) { await db.deleteText(id).catch(() => {}); return "v1"; }
  } catch {
    return "v1";
  }

  // 5. The place.
  let placed;
  try { placed = movePlace(id, item, chapters, placeSegs); }
  catch { placed = { lastSeg: item.lastSeg | 0, took: "none" }; }

  // 6. The record, read again: the list may have changed meanwhile.
  const list = read(KEY_CUSTOM, []) || [];
  const i = list.findIndex((x) => x && x.id === id);
  if (i < 0) { db.deleteText(id).catch(() => {}); return "v1"; }   // deleted while it moved
  if (list[i].v === 2) return "v2";                                 // another tab finished first
  list[i] = movedRecord(list[i], chapters, placed);
  if (!write(KEY_CUSTOM, list)) return "v1";
  db.putRecord(list[i]).catch(() => {});
  return "moved";
}

/* Move every text not yet moved, one after another. For the list page,
   which is about to read them all anyway. Resolves to how many moved. */
export async function moveAll() {
  let n = 0;
  for (const item of read(KEY_CUSTOM, []) || []) {
    if (!item || item.v === 2) continue;
    if ((await moveText(item.id)) === "moved") n++;
  }
  return n;
}

/* Put the list back when the browser has cleared it and left the
   database: localStorage and IndexedDB are cleared apart by some
   browsers and by some cleaning tools. Only when the list is not there
   at all; a list that is there and empty is a person who deleted their
   texts. Resolves to how many texts came back onto the list.

   A text that was removed (release 488) carries `removedAt` on its copy
   in the database, so it goes back to the removed list, where it can be
   put back or deleted for good, and never onto the list. */
export async function recoverList() {
  if (!idbSupported()) return 0;
  let raw = "";
  try { raw = localStorage.getItem(KEY_CUSTOM); } catch { return 0; }
  if (raw !== null) return 0;
  let recs = [], ids = [];
  try { [recs, ids] = await Promise.all([db.listRecords(), db.listDocIds()]); } catch { return 0; }
  const have = new Set(ids);
  const ok = recs.filter((r) => r && typeof r.id === "string" && have.has(r.id) && typeof r.title === "string");
  const isRemoved = (r) => typeof r.removedAt === "string" && !Number.isNaN(Date.parse(r.removedAt));
  const byNew = (a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
  const list = ok.filter((r) => !isRemoved(r)).map((r) => ({ ...r, v: 2 })).sort(byNew);
  const gone = ok.filter(isRemoved).map((r) => ({ ...r, v: 2 })).sort((a, b) => String(b.removedAt).localeCompare(String(a.removedAt)));
  if (gone.length) {
    /* The removed list first, as removing writes it. The ones it already
       has are kept as they are. */
    const have2 = read(KEY_CUSTOM_REMOVED, []);
    const mine = Array.isArray(have2) ? have2.filter((x) => x && typeof x.id === "string") : [];
    const known = new Set(mine.map((x) => x.id));
    const merged = [...mine, ...gone.filter((r) => !known.has(r.id))];
    if (merged.length !== mine.length) write(KEY_CUSTOM_REMOVED, merged);
  }
  if (!list.length) return 0;
  /* Looked at again, at the last moment: the database was read in between,
     and a list written meanwhile (a text added in another tab) is the
     person's own order and must not be written over with this one. */
  try { if (localStorage.getItem(KEY_CUSTOM) !== null) return 0; } catch { return 0; }
  return write(KEY_CUSTOM, list) ? list.length : 0;
}
