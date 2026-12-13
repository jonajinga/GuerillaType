/* Edit and duplicate a saved text (plans/your-texts.md, release 8;
   findings 13 and 16). The words of an edit come from the add page's
   box (pages/texts-add-boot.js), composed by engine/import-prep.js; this
   writes them, and carries the place (engine/text-carry.js).

   SAVING AN EDIT, in this order, so a refusal at any step leaves the old
   text whole:

     1. The room: the text's new length, with every other text and the
        removed ones, against the browser's total. A text that would not
        fit is refused with a sentence; no other text is ever deleted.
     2. The new words are written to the database (one transaction, so
        they replace the old as a whole or not at all) and read back, and
        what is read must be what was written. If not, the old words are
        written back.
     3. The place is carried in the active profile (marks, spots, last
        chapter and page, the per-chapter totals' numbers). If the browser
        refuses, the old words are written back.
     4. The record on the list is changed in place (so its place on the
        list stays), and written. If the browser refuses, the old words
        and the old place are put back.
     5. The record beside the words, and the sync's note (touched()).
     6. The other profiles in this browser carry their own places, best
        effort: a refusal there leaves that profile's marks as they were,
        which its reader then ignores when the structure differs.

   What stays: id, folder, Save as lesson, word test setup, place on the
   list, created date, `typedAt`, and the totals (engine/text-stats.js
   textStats, which are never touched; only the numbers of the per-chapter
   records follow the chapters). What changes: the title if it was changed,
   `bytes`, `segCount`, `chapCount`, `words`, and `wordsAt`, the time the
   words changed, which sync/keep.js reads to send the words again even
   when their length did not change.

   A copy (duplicateText) is a new text like any other.

   Pure parts are in text-carry.js and text-box.js; this file needs the
   browser's storage and a database. */

import { write, KEY_CUSTOM } from "../storage.js";
import {
  listSaved, getSaved, getChapters, removedChars, removedRoomNote, notKept, newTextId, countWords, LIMITS,
} from "./custom-text.js";
import * as textsDb from "./texts-db.js";
import { idbSupported } from "./custom-store.js";
import { carryPlace } from "./text-carry.js";
import { fits } from "./text-box.js";
import { copyTitle } from "./text-title.js";
import { customBookSlug, bookStructureSig } from "./book-structure.js";
import { ensureTextStats, remapTextChapters } from "./text-stats.js";
import { getProfiles, getActiveId, updateActive } from "../profiles.js";
import { touched } from "../sync/keep-marks.js";
import { kindOf, typedChapters } from "./text-kind.js";

const nf = new Intl.NumberFormat("en-US");
const TITLE_LIMIT = 80;
export { copyTitle };

/* The length a text of these chapters is kept at (`bytes`): its paragraphs
   with a blank line between each, as the import counts it. */
export const bytesOf = (chapters) => {
  let n = 0, k = 0;
  for (const c of chapters || []) for (const p of c.paragraphs || []) { n += String(p.text || "").length; k++; }
  return k ? n + 2 * (k - 1) : 0;
};
const parasOf = (chapters) => (chapters || []).reduce((n, c) => n + (c.paragraphs || []).length, 0);
const wordsOf = (chapters) => (chapters || []).reduce((n, c) => n + (c.paragraphs || []).reduce((m, p) => m + countWords(p.text), 0), 0);
const cleanTitle = (t) => String(t == null ? "" : t).replace(/\s+/g, " ").trim().slice(0, TITLE_LIMIT).trim();

/* ── may this text be edited, and what the box holds ───────────── */

/* { ok: true, chapters } or { ok: false, why } for a saved text. */
export async function openForEdit(id) {
  const item = getSaved(id);
  if (!item) return { ok: false, why: "gone" };
  if (!idbSupported()) return { ok: false, why: "no-database" };
  let chapters = [];
  try { chapters = await getChapters(id); } catch { chapters = []; }   // moves an old text first
  const now = getSaved(id);
  if (!now) return { ok: false, why: "gone" };
  if (!chapters.length) return { ok: false, why: "unreadable" };
  if (now.v !== 2) return { ok: false, why: "no-database" };
  if (!fits(chapters, 500, kindOf(now))) return { ok: false, why: "unwritable" };
  return { ok: true, chapters, item: now };
}

/* ── the profile: marks, spots, last page, per-chapter numbers ─── */

const snapshotOf = (p, id) => {
  const slug = customBookSlug(id);
  const prefix = `b:${slug}:`;
  const resume = {};
  for (const [k, v] of Object.entries((p.resume && typeof p.resume === "object") ? p.resume : {})) if (k.startsWith(prefix)) resume[k] = JSON.parse(JSON.stringify(v));
  const copy = (m) => {
    const out = {};
    for (const [k, v] of Object.entries(m || {})) if (k.startsWith(`${id}#`)) out[k] = JSON.parse(JSON.stringify(v));
    return out;
  };
  /* The per-chapter numbers are kept in three places (release 490): the
     live totals, what was folded in from the other devices, and the past. */
  const pastC = p.textPast && p.textPast[id] && p.textPast[id].c ? JSON.parse(JSON.stringify(p.textPast[id].c)) : null;
  return { book: p.bookProgress && p.bookProgress[slug] ? JSON.parse(JSON.stringify(p.bookProgress[slug])) : null, resume, textCh: copy(p.textCh), baseCh: copy(p.sync && p.sync.base && p.sync.base.textCh), pastC };
};

/* Carry one profile's place and per-chapter numbers for a text. Changes
   `p` in place; returns what carryPlace answered. */
export function carryInProfile(p, id, oldChapters, newChapters, now = new Date().toISOString(), kinds = null) {
  /* A place is an offset in the words as they are typed, which for verse
     and code leave the indentation out (engine/text-kind.js), so a place
     is carried across the typed words. */
  if (kinds) { oldChapters = typedChapters(oldChapters, kinds.old); newChapters = typedChapters(newChapters, kinds.next); }
  const slug = customBookSlug(id);
  const prefix = `b:${slug}:`;
  const bp = p.bookProgress && p.bookProgress[slug];
  const spots = {};
  for (const [k, v] of Object.entries((p.resume && typeof p.resume === "object") ? p.resume : {})) if (k.startsWith(prefix)) spots[k.slice(prefix.length)] = v;
  /* Marks made against another structure are not read by anything; they
     are not carried either. */
  const stale = !!(bp && bp.sig && bp.sig !== bookStructureSig(oldChapters));
  const r = carryPlace({
    oldChapters, newChapters,
    typed: stale || !bp ? {} : bp.typed || {},
    last: bp ? { chapter: bp.lastChapter, page: bp.lastPage, paragraphId: bp.lastParagraphId } : {},
    spots: stale ? {} : spots,
    now,
  });
  /* The place. */
  for (const k of Object.keys(spots)) if (/^\d+:p\d+$/.test(k)) delete p.resume[prefix + k];
  const has = Object.keys(r.typed).length || Object.keys(r.spots).length;
  if (has) {
    p.resume = (p.resume && typeof p.resume === "object") ? p.resume : {};
    for (const [k, v] of Object.entries(r.spots)) p.resume[prefix + k] = v;
  }
  if (bp || has) {
    p.bookProgress = p.bookProgress || {};
    if (Object.keys(r.typed).length || r.place) {
      const next = { ...(bp || {}), typed: r.typed, sig: bookStructureSig(newChapters), lastChapter: r.last.chapter, lastPage: r.last.page, lastParagraphId: r.last.paragraphId };
      p.bookProgress[slug] = next;
    } else delete p.bookProgress[slug];
  }
  /* The numbers of each chapter follow the chapters. */
  ensureTextStats(p);
  remapTextChapters(p, id, r.chapterMap);
  return r;
}

async function restoreProfile(id, snap) {
  const slug = customBookSlug(id);
  const prefix = `b:${slug}:`;
  try {
    updateActive((p) => {
      if (p.bookProgress) { if (snap.book) p.bookProgress[slug] = snap.book; else delete p.bookProgress[slug]; }
      if (p.resume) for (const k of Object.keys(p.resume)) if (k.startsWith(prefix) && /^\d+:p\d+$/.test(k.slice(prefix.length))) delete p.resume[k];
      if (Object.keys(snap.resume).length) { p.resume = p.resume || {}; Object.assign(p.resume, snap.resume); }
      if (p.textCh) for (const k of Object.keys(p.textCh)) if (k.startsWith(`${id}#`)) delete p.textCh[k];
      if (Object.keys(snap.textCh).length) { p.textCh = p.textCh || {}; Object.assign(p.textCh, snap.textCh); }
      const baseCh = p.sync && p.sync.base && p.sync.base.textCh;
      if (baseCh) for (const k of Object.keys(baseCh)) if (k.startsWith(`${id}#`)) delete baseCh[k];
      if (baseCh && snap.baseCh && Object.keys(snap.baseCh).length) Object.assign(baseCh, snap.baseCh);
      if (p.textPast && p.textPast[id]) { if (snap.pastC) p.textPast[id].c = snap.pastC; else delete p.textPast[id].c; }
      return p;
    });
  } catch {}
}

/* ── an edit ───────────────────────────────────────────────────── */

const sameShape = (a, b) => {
  if (!Array.isArray(a) || a.length !== b.length) return false;
  for (let i = 0; i < b.length; i++) {
    const x = a[i].paragraphs || [], y = b[i].paragraphs || [];
    if (String(a[i].title) !== String(b[i].title) || x.length !== y.length) return false;
    for (let k = 0; k < y.length; k++) if (x[k].text !== y[k].text) return false;
  }
  return true;
};

/* Save an edit: `structure` is the new chapters ([{ title, paragraphs:
   [{ id, text }] }]) and `title` the title the person wants. Resolves to
   { item, carried, kept, lost } or throws an Error whose message is a
   sentence for the person; the old text is whole in that case.

   `kind` (release 10) is the kind the text is saved in: "prose", "verse",
   "code" or "list", or left out to keep the one it has. A change of kind
   alone is an edit of the record, and the place is carried when the words
   change with it. */
export async function saveEdit(id, { title, structure, kind = null, now = new Date().toISOString(), oldChapters: given = null }) {
  const item = getSaved(id);
  if (!item) throw new Error("This text is not on your list any more. It may have been removed. Nothing was saved.");
  if (!idbSupported() || item.v !== 2) throw new Error("This browser keeps this text without a database, so it cannot be edited here. Nothing was changed.");
  const next = cleanTitle(title);
  if (!next) throw new Error("A text needs a title.");
  if (!Array.isArray(structure) || !structure.length || !parasOf(structure)) throw new Error("There is no text left once the formatting is taken out. Type or paste a text with words in it.");
  const oldKind = kindOf(item);
  const newKind = kind == null ? oldKind : kindOf({ kind });
  const kinds = { old: oldKind, next: newKind };
  const bytes = bytesOf(structure);
  if (bytes > LIMITS.perText) throw new Error(`This text is ${nf.format(bytes)} characters, and one text can hold up to ${nf.format(LIMITS.perText)}. Shorten it, then save again. Nothing was changed.`);
  const others = listSaved().filter((x) => x && x.id !== id).reduce((n, x) => n + (x.bytes || 0), 0) + removedChars();
  if (bytes > (Number(item.bytes) || 0) && others + bytes > LIMITS.total) {
    throw new Error(`There is no room in this browser for the text as long as it is now. It keeps up to ${nf.format(LIMITS.total)} characters of your texts in all, and with this one the total would be ${nf.format(others + bytes)}. Delete a text you no longer need, then save again. Nothing was changed.${removedRoomNote()}`);
  }
  /* A chapter at a time (saveChapterEdit) has read the chapters already. */
  let oldChapters = given || [];
  if (!given) try { oldChapters = await getChapters(id); } catch { oldChapters = []; }
  if (!oldChapters.length) throw new Error("This text could not be read back from this browser, so it cannot be changed. Reload the page and try again. Nothing was changed.");

  /* Words that did not change are not written again, and nothing about
     the place is touched: only the title can have changed. */
  const wordsSame = sameShape(oldChapters, structure);
  const putOld = () => textsDb.putDoc(id, oldChapters).catch(() => {});
  let snap = null;
  let carry = null;
  if (!wordsSame) {
    /* 2. The words, written and read back. */
    let wrote = false;
    try {
      await textsDb.putDoc(id, structure);
      wrote = sameShape(await textsDb.getDoc(id), structure);
    } catch { wrote = false; }
    if (!wrote) {
      await putOld();
      throw new Error(notKept("The new text") + " Nothing was changed.");
    }

    /* 3. The place, in the active profile. */
    snap = (() => { try { return snapshotOf(getProfilesActive(), id); } catch { return null; } })();
    const saved = (() => {
      try { return updateActive((p) => { carry = carryInProfile(p, id, oldChapters, structure, now, kinds); return p; }); } catch { return null; }
    })();
    if (!saved) {
      await putOld();
      throw new Error(notKept("Your place in the text") + " Nothing was changed.");
    }
  }

  /* 4. The record, in its place on the list. */
  const list = listSaved();
  const i = list.findIndex((x) => x && x.id === id);
  if (i < 0) {
    await putOld();
    if (snap) await restoreProfile(id, snap);
    throw new Error("This text is not on your list any more. It may have been removed. Nothing was saved.");
  }
  const rec = { ...list[i], title: next };
  if (next !== list[i].title) rec.at = now;
  if (newKind !== kindOf(list[i])) {
    if (newKind === "prose") delete rec.kind; else rec.kind = newKind;
    rec.at = now;
  }
  if (!wordsSame) {
    Object.assign(rec, { bytes, segCount: parasOf(structure), chapCount: structure.length, words: wordsOf(structure), wordsAt: now, at: now });
    delete rec.chaptersUnavailable;
    /* The bundled sample is the site's, and a newer one replaces it on a
       visit. Once its words are the person's own they are theirs. */
    delete rec.sample;
    delete rec.sampleVersion;
  }
  const before = list[i];
  list[i] = rec;
  if (!write(KEY_CUSTOM, list)) {
    if (!wordsSame) { await putOld(); if (snap) await restoreProfile(id, snap); }
    list[i] = before;
    throw new Error(notKept("The change to the text") + " Nothing was changed.");
  }
  textsDb.putRecord(rec).catch(() => {});

  /* 6. The other profiles of this browser. */
  if (!wordsSame) try {
    const active = getActiveId(getProfiles());
    for (const p of getProfiles()) {
      if (!p || p.id === active) continue;
      try { updateActive((q) => { carryInProfile(q, id, oldChapters, structure, now, kinds); return q; }, { id: p.id }); } catch {}
    }
  } catch {}
  touched();
  const placed = !!(carry && carry.place && !(carry.place.flat === 0 && !carry.place.char));
  return { item: rec, carried: placed, kept: carry ? carry.kept : 0, lost: carry ? carry.lost : 0, wordsSame };
}
/* ── one chapter at a time (release 11c) ───────────────────────── */

/* What identifies a chapter when it was opened: its title, the number of
   its paragraphs and the length of its words. Saving a chapter checks that
   the stored chapter is still this one. */
export const chapterSig = (c) => ({
  title: String((c && c.title) || ""),
  paragraphs: ((c && c.paragraphs) || []).length,
  length: ((c && c.paragraphs) || []).reduce((n, p) => n + String((p && p.text) || "").length, 0),
});
const sameSig = (a, b) => !!a && !!b && a.title === b.title && a.paragraphs === b.paragraphs && a.length === b.length;

/* The whole text's chapters with chapter `index` taken out and `edited`
   (none, one or more) put in its place. Paragraph ids are p0, p1, ... in
   each chapter, as a whole-text edit makes them (engine/import-prep.js,
   composeEdit); a chapter that already has them is kept as it is. */
export function spliceChapter(chapters, index, edited) {
  const withIds = (c) => (c.paragraphs.every((p, j) => p && p.id === `p${j}`) ? c : { ...c, paragraphs: c.paragraphs.map((p, j) => ({ ...p, id: `p${j}` })) });
  const out = [];
  chapters.forEach((c, i) => {
    if (i !== index) out.push(withIds(c));
    else for (const e of edited || []) out.push(withIds(e));
  });
  return out;
}

/* Save one chapter of a text. `structure` is what the chapter's box was
   read as: one chapter or more (a second heading splits it), or none to
   delete the chapter. `opened` is chapterSig of the chapter as it was
   opened; a text that changed since (another tab) is refused. Everything
   else is saveEdit's, which gets the whole new text: the room, the read
   back, the place carried, the record, the sync note and the other
   profiles. The words that come of it are the words a whole-text edit with
   the same chapters would store. */
export async function saveChapterEdit(id, index, { title, structure, kind = null, opened = null, now = new Date().toISOString() }) {
  const item = getSaved(id);
  if (!item) throw new Error("This text is not on your list any more. It may have been removed. Nothing was saved.");
  let oldChapters = [];
  try { oldChapters = await getChapters(id); } catch { oldChapters = []; }
  if (!oldChapters.length) throw new Error("This text could not be read back from this browser, so it cannot be changed. Reload the page and try again. Nothing was changed.");
  if (!oldChapters[index] || !sameSig(opened, chapterSig(oldChapters[index]))) {
    throw new Error("This text changed since this page opened it, perhaps in another tab. Reload the page to see it as it is now. Nothing was changed.");
  }
  const edited = Array.isArray(structure) ? structure.filter((c) => c && (c.paragraphs || []).length) : [];
  const next = spliceChapter(oldChapters, index, edited);
  if (!next.length) throw new Error("A text needs words. Type or paste some, or choose Cancel.");
  return saveEdit(id, { title, structure: next, kind, now, oldChapters });
}

const getProfilesActive = () => {
  const ps = getProfiles();
  const a = getActiveId(ps);
  return ps.find((p) => p.id === a) || ps[0] || {};
};

/* ── a copy ────────────────────────────────────────────────────── */

/* Make a second text with the same words, chapters, folder and kind.
   It has a new id, no place and no numbers, is not saved as a lesson and
   goes first on the list. Resolves to the new record, or throws an Error
   whose message says why not (and nothing was made). */
export async function duplicateText(id) {
  const item = getSaved(id);
  if (!item) throw new Error("This text is not on your list any more. Nothing was copied.");
  let chapters = [];
  try { chapters = await getChapters(id); } catch { chapters = []; }
  if (!chapters.length) throw new Error("This text could not be read back from this browser, so it cannot be copied. Reload the page and try again.");
  if (!idbSupported()) throw new Error("This browser keeps your texts without a database, so a text cannot be copied here.");
  const bytes = Number(item.bytes) || bytesOf(chapters);
  const others = listSaved().reduce((n, x) => n + (x.bytes || 0), 0) + removedChars();
  if (others + bytes > LIMITS.total) {
    throw new Error(`There is no room in this browser for a copy. It keeps up to ${nf.format(LIMITS.total)} characters of your texts in all, and a copy of this one would take ${nf.format(bytes)} of the ${nf.format(LIMITS.total - others)} that are left. Delete a text you no longer need, then try again.${removedRoomNote()}`);
  }
  const newId = newTextId();
  try {
    await textsDb.putDoc(newId, chapters);
    const back = await textsDb.getDoc(newId);
    if (!sameShape(back, chapters)) throw new Error("mismatch");
  } catch {
    textsDb.deleteText(newId).catch(() => {});
    throw new Error(notKept("The copy") + " Nothing was made.");
  }
  const now = new Date().toISOString();
  const rec = {
    id: newId, title: copyTitle(item.title), createdAt: now, bytes, segCount: parasOf(chapters), chapCount: chapters.length,
    words: typeof item.words === "number" ? item.words : wordsOf(chapters), meta: item.meta || null, v: 2, at: now,
  };
  if (item.clean === false) rec.clean = false;
  if (item.folder) rec.folder = item.folder;
  if (item.kind) rec.kind = item.kind;
  const previous = listSaved();
  if (!write(KEY_CUSTOM, [rec, ...previous])) {
    write(KEY_CUSTOM, previous);
    textsDb.deleteText(newId).catch(() => {});
    throw new Error(notKept("The copy") + " Nothing was made.");
  }
  textsDb.putRecord(rec).catch(() => {});
  touched();
  return rec;
}
