/* Where a text of yours stands, told from its one place and its typed
   marks. Your texts (custom-boot.js) draws a row and Where you left off
   from it, and a text's own page (text-page.js) draws Continue, the bar
   and Contents: one copy, so they cannot disagree.

   A text has one place (release 486): where the reader stopped, which
   the practice page keeps in the profile (engine/resume-spot.js,
   bookPlace). What is typed of it is the reader's marks, keyed
   "<chapter>:<paragraph id>" exactly like a library book's, under
   bookProgress["custom:<id>"]. Marks made against a DIFFERENT chapter
   structure (the text was re-imported, or its chapters were derived
   from segments and later recomputed) point at paragraphs that have
   moved, so the structure fingerprint is checked first and stale marks
   are shown as no progress rather than as wrong progress.

   The chapters are read back from the database a moment after a page is
   drawn; until then everything here can be told from the place alone
   (`chapters` is null), and the caller draws again when they arrive. */

import { PARAS_PER_PAGE } from "../engine/chapter-detect.js";
import { bookStructureSig, customBookSlug } from "../engine/book-structure.js";
import { segCountOf, chapCountOf, paceOf } from "../engine/custom-text.js";
import { bookPlace, typedShare } from "../engine/resume-spot.js";
import { chapterParas, placeInChapter } from "../reader/doc.js";
import { getActive } from "../profiles.js";
import { chapterUrl, partUrl } from "./texts-shared.js";

/* Where Continue goes on from (the owner's decision of 8 November 2026):
   the page and character where typing last stopped, in whichever chapter
   that was, even a later one left part way (bookPlace). Its address names
   no page, and the practice page finds the very character
   (practice-boot.js, continueBook); this finds the same page the same
   way, so what a page says names the page Continue opens. With nothing
   typed yet, the chapter and page of the last run (lastChapter,
   lastPage), as before. `chapters` is null until they are read back from
   storage; until then the page is told from the place alone. Returns
   { ch, page, url, para }: `para` is the paragraph the place is in, from
   0 in its chapter, or null when it is not known yet. */
export function chapterResume(id, bp, chapters) {
  const slug = customBookSlug(id);
  const place = bookPlace(getActive(), slug, chapters ? bookStructureSig(chapters) : (bp && bp.sig) || null);
  if (!place) {
    const ch = bp ? (bp.lastChapter | 0) : 0, page = bp ? (bp.lastPage | 0) : 0;
    return { ch, page, para: null, url: chapterUrl(id, ch, page) };
  }
  const url = `/practice/?book=${encodeURIComponent(slug)}`;
  if (chapters) {
    const c = chapters[place.ch];
    const got = c && Array.isArray(c.paragraphs) ? placeInChapter(place, chapterParas(c.paragraphs.map((x) => x.text), slug)) : null;
    if (got && !(got.next && !chapters[got.ch])) return { ch: got.ch, page: got.page, para: got.para, url };
    return { ch: 0, page: 0, para: 0, url };
  }
  const m = place.kind === "spot" ? /^p(\d+)$/.exec(place.key || "") : null;
  if (m) return { ch: place.ch, page: Number(m[1]), para: Number(m[1]) * PARAS_PER_PAGE, url };
  if (place.kind === "after") return { ch: place.ch, page: Math.floor((place.para + 1) / PARAS_PER_PAGE), para: place.para + 1, url };
  return { ch: place.ch, page: 0, para: 0, url };
}

/* The number, from 0, of the part the place is in, over the whole text; -1
   when nothing is typed. Before the chapters are read it is a guess from
   the place alone. */
export function placePart(id, chapters, resume) {
  if (!resume || resume.para == null) return -1;
  if (!chapters) return resume.para;
  let before = 0;
  for (let i = 0; i < resume.ch && i < chapters.length; i++) before += (chapters[i].paragraphs || []).length;
  return before + resume.para;
}

/* Where the place is, in the unit the text is typed in (release 491, "How
   much at a time"): { unit, n, total } for "Page 2/5", "Chapter 4/15" or
   "Part 12/481". A text typed a page at a time says the chapter it is in
   when it has several (the page is then drawn under the text, in the
   chapter), and the page when it has one. One place, so a row, Where you
   left off, a text's page and the practice page cannot disagree. */
export function whereOf(pace, { chCount, resume, part, parts, chapters, count }) {
  if (pace === "part") return { unit: "Part", n: Math.min(parts || 1, Math.max(0, part) + 1), total: Math.max(1, parts || count || 1) };
  if (pace === "chapter" || chCount > 1) return { unit: "Chapter", n: Math.min(chCount || 1, (resume ? resume.ch : 0) + 1), total: Math.max(1, chCount || 1) };
  const total = chapters && chapters.length ? pagesIn(chapters[0]) : Math.max(1, Math.ceil((count || 1) / PARAS_PER_PAGE));
  return { unit: "Page", n: Math.min(total, (resume ? resume.page : 0) + 1), total };
}
/* The words, plain: "Page 2/5". */
export const whereText = (w, nf = (n) => String(n)) => `${w.unit} ${nf(w.n)}/${nf(w.total)}`;

/* The address that opens chapter `ch` at its first run, in the way the
   text is typed: its first page (a chapter is one page when typed a
   chapter at a time, which the practice page works out), or its first
   part. */
export function runUrl(id, pace, ch, chapters) {
  if (pace === "part") {
    const c = chapters && chapters[ch];
    const first = c && c.paragraphs && c.paragraphs[0];
    return partUrl(id, ch, first && first.id != null ? first.id : "p0");
  }
  return chapterUrl(id, ch, 0);
}

/* How many pages a chapter makes: six paragraphs to a page. */
export function pagesIn(chapter) {
  return Math.max(1, Math.ceil(((chapter && chapter.paragraphs) || []).length / PARAS_PER_PAGE));
}

/* The reader's saved position for one text, or null. Never trusted
   across a structure change. */
export function bookProgressFor(id, chapters) {
  const prof = getActive();
  const bp = (prof && prof.bookProgress && prof.bookProgress[customBookSlug(id)]) || null;
  if (!bp) return null;
  if (chapters && bp.sig && bp.sig !== bookStructureSig(chapters)) return null;
  return bp;
}

/* What a row, Where you left off and a text's page say about a text:
   how much is typed, whether it is begun or finished, and the address
   Continue opens. `it` is the record on the list; `chapters` the
   chapters read back from storage, or null until they are. */
export function infoOf(it, chapters = null) {
  const id = it.id;
  const count = segCountOf(it);
  const bp = bookProgressFor(id, chapters);
  const chCount = chapters ? chapters.length : chapCountOf(it);
  const sig = chapters ? bookStructureSig(chapters) : (bp && bp.sig) || null;
  const place = bookPlace(getActive(), customBookSlug(id), sig);
  let frac = 0, done = false;
  if (chapters) {
    const counts = chapters.map((c) => (c.paragraphs || []).length);
    const sh = typedShare(getActive(), customBookSlug(id), counts, sig);
    frac = sh.total > 0 ? sh.done / sh.total : 0;
    done = sh.total > 0 && sh.done >= sh.total;
  } else if (bp && Object.keys(bp.typed || {}).length > 0) {
    /* Until the chapters are read back, the chapter it is in over the
       chapters there are; the caller puts it right when they arrive. */
    frac = chCount > 0 ? Math.min(1, (bp.lastChapter | 0) / chCount) : 0;
  }
  const has = !!place || frac > 0;
  const resume = chapterResume(id, bp, chapters);
  const part = Math.max(0, placePart(id, chapters, resume));
  const pace = paceOf(it);
  /* Every part there is: the paragraphs once they are read back, and
     the record's count until then. */
  const parts = chapters ? chapters.reduce((n, c) => n + (c.paragraphs || []).length, 0) : count;
  const where = whereOf(pace, { chCount, resume, part, parts, chapters, count });
  return {
    id, count, chCount, bp, resume, has, frac, done, pace, where, parts,
    /* The part the place is in, counted from 1, over every part. */
    partNo: Math.min(parts || 1, part + 1),
    /* A text that has been begun is never 0%, and one not finished is never 100%. */
    pct: done ? 100 : has ? Math.max(1, Math.min(99, Math.floor(frac * 100))) : 0,
    url: has ? resume.url : runUrl(id, pace, 0, chapters),
    estimated: !!bp && !chapters,
  };
}

/* The marks typed in each chapter: a Map of chapter number to how many
   of its paragraphs are typed, from the marks of the current structure
   (typedShare counts them the same way). */
export function typedByChapter(id, chapters) {
  const bp = bookProgressFor(id, chapters);
  const out = new Map();
  const typed = (bp && bp.typed) || {};
  const counts = chapters.map((c) => (c.paragraphs || []).length);
  const marks = new Set();
  for (const k of Object.keys(typed)) {
    const m = /^(\d+):p(\d+)$/.exec(k);
    if (!m) continue;
    const ch = Number(m[1]), para = Number(m[2]);
    if (para >= (counts[ch] || 0)) continue;
    out.set(ch, (out.get(ch) || 0) + 1);
    marks.add(`${ch}:${para}`);
  }
  return { byChapter: out, has: (ch, para) => marks.has(`${ch}:${para}`) };
}
