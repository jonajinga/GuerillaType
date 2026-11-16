/* The site's book (release 64; plans/social.md, section 6, 64;
   plans/boards.md, "Release 64, a site-wide book"): everyone types one
   book together, a chapter at a time, and the page /site-book/ shows how
   far the site has come.

   The book. The owner picks one each season, in one setting
   (engine/site-book-season.js, written by scripts/site-book-season.mjs):
   the season, the book's slug, and the characters of each chapter. The
   first is Alice's Adventures in Wonderland, twelve chapters, so one
   season is one book (64.1 A).

   What counts. A run of that book's open chapter, through the anonymous
   record of site totals (engine/site-totals.js): the page adds one field
   to it, `b`, the book's slug and the chapter's index ("alice-in-
   wonderland:2"), and only on a run of the site's book. No name, no
   account, nothing typed. The service adds the run's correctly typed
   characters (the record's `c`; 64.3 A) to that chapter's count, and
   only when the chapter is the open one: a run of another book, of a
   chapter already typed or of one not yet open adds nothing. A run
   adds at most its chapter's characters.

   The open chapter. The first chapter whose count is short of its own
   characters: the next one opens when the site has typed the open one
   once over (64.2 A), with no calendar. When every chapter is typed,
   none is open and the book is done.

   What is shown. The percent of the book and "N of M characters" (64.4
   A), and the open chapter with its own percent, all computed from the
   counts, each chapter's count taken up to its size. As on the site
   totals, no figure from fewer than MIN_RUNS counted runs: until then
   the page shows the open chapter and no number.

   No imports but the setting: the Worker uses this file to count a
   record and to answer (workers/api/src/totals), the pages to send and
   show, and scripts/check-site-book.mjs to test both in node. */

import SEASON from "./site-book-season.js";

/* The site totals' MIN_SHOWN (engine/site-totals.js); the gate holds
   the two equal. */
export const MIN_RUNS = 10;
export const SITE_BOOK_PATH = "/site-book/";

const SLUG = /^[a-z0-9][a-z0-9-]{0,79}$/;
const KEY = /^([a-z0-9][a-z0-9-]{0,79}):(\d{1,3})$/;

/* The season's book, checked: { season, slug, chapters }, or null when
   the setting is not one (the page then shows nothing of it). */
export function bookOf(setting) {
  const s = setting && typeof setting === "object" ? setting : null;
  if (!s || typeof s.season !== "string" || !/^\d{4}-Q[1-4]$/.test(s.season)) return null;
  if (typeof s.slug !== "string" || !SLUG.test(s.slug)) return null;
  if (!Array.isArray(s.chapters) || !s.chapters.length || s.chapters.length > 999) return null;
  if (!s.chapters.every((n) => Number.isInteger(n) && n > 0)) return null;
  return { season: s.season, slug: s.slug, chapters: s.chapters.slice() };
}
export const SITE_BOOK = bookOf(SEASON);

/* The counters' key: a new season or a new book starts from nothing. */
export const seasonKey = (book = SITE_BOOK) => (book ? `${book.season}:${book.slug}` : null);

/* The record's field: the book's slug and the chapter's index. */
export const isBookKey = (k) => typeof k === "string" && KEY.test(k);
export function bookKey(slug, ch) {
  if (typeof slug !== "string" || !Number.isInteger(ch) || ch < 0) return null;
  const k = `${slug}:${ch}`;
  return isBookKey(k) ? k : null;
}
export function parseBookKey(k) {
  const m = typeof k === "string" ? KEY.exec(k) : null;
  return m ? { slug: m[1], ch: Number(m[2]) } : null;
}

/* The key a run sends, or null: only a run of the site's book, so a
   run of any other book says nothing of which book it was. */
export function runBookKey(slug, ch, book = SITE_BOOK) {
  if (!book || slug !== book.slug || !Number.isInteger(ch) || ch < 0 || ch >= book.chapters.length) return null;
  return bookKey(slug, ch);
}

/* Each chapter's count from the stored rows, [{ ch, n }]: an array as
   long as the book's chapters, a missing chapter 0. */
export function countsOf(rows, book = SITE_BOOK) {
  const out = book ? book.chapters.map(() => 0) : [];
  for (const r of Array.isArray(rows) ? rows : []) {
    const ch = Number(r && r.ch), n = Number(r && r.n);
    if (Number.isInteger(ch) && ch >= 0 && ch < out.length && Number.isFinite(n) && n > 0) out[ch] += Math.floor(n);
  }
  return out;
}

/* The open chapter's index, or null when every chapter is typed. */
export function openChapter(counts, book = SITE_BOOK) {
  if (!book) return null;
  for (let k = 0; k < book.chapters.length; k++) if ((Number(counts && counts[k]) || 0) < book.chapters[k]) return k;
  return null;
}

/* What a record adds to the book: { ch, add }, or null when it adds
   nothing. `rec` is a record the site totals took (recordRows); `counts`
   each chapter's count before it. Only a finished or ended run of the
   book itself (mode "book"), of the season's book and its open chapter,
   and at most that chapter's characters. */
export function bookCount(rec, counts, book = SITE_BOOK) {
  const r = rec && typeof rec === "object" ? rec : null;
  if (!book || !r || (r.o !== "done" && r.o !== "early") || r.m !== "book") return null;
  const key = parseBookKey(r.b);
  if (!key || key.slug !== book.slug) return null;
  const open = openChapter(counts, book);
  if (open === null || key.ch !== open) return null;
  const add = Math.min(Math.max(0, Math.floor(Number(r.c) || 0)), book.chapters[open]);
  return add > 0 ? { ch: open, add } : null;
}

/* The page's answer from the stored rows, [{ ch, n, runs }]:
     { season, slug, open, typed, total, pct, chapterPct }
   open is the open chapter's index (null when the book is done); typed
   the characters counted, each chapter's taken up to its size; total
   the book's characters; pct the percent of the book and chapterPct of
   the open chapter, rounded down, so 100 means done. typed, pct and
   chapterPct are null under MIN_RUNS counted runs. */
export function progressOf(rows, book = SITE_BOOK) {
  if (!book) return null;
  const counts = countsOf(rows, book);
  const runs = (Array.isArray(rows) ? rows : []).reduce((s, r) => s + (Number(r && r.runs) || 0), 0);
  const open = openChapter(counts, book);
  const total = book.chapters.reduce((s, n) => s + n, 0);
  const typed = counts.reduce((s, n, k) => s + Math.min(n, book.chapters[k]), 0);
  const shown = runs >= MIN_RUNS;
  return {
    season: book.season,
    slug: book.slug,
    open,
    typed: shown ? typed : null,
    total,
    pct: shown ? Math.floor((typed * 100) / total) : null,
    chapterPct: shown && open !== null ? Math.floor((Math.min(counts[open], book.chapters[open]) * 100) / book.chapters[open]) : null,
  };
}

/* An answer the page may show: the same season and book as its own,
   with whole numbers in their places; anything else is null. */
export function readProgress(j, book = SITE_BOOK) {
  if (!book || !j || typeof j !== "object" || j.season !== book.season || j.slug !== book.slug) return null;
  const n = book.chapters.length;
  const open = j.open === null ? null : Number.isInteger(j.open) && j.open >= 0 && j.open < n ? j.open : undefined;
  if (open === undefined) return null;
  const total = book.chapters.reduce((s, x) => s + x, 0);
  const whole = (x, max) => (x === null ? null : Number.isInteger(x) && x >= 0 && x <= max ? x : undefined);
  const typed = whole(j.typed, total), pct = whole(j.pct, 100), chapterPct = whole(j.chapterPct, 100);
  if (typed === undefined || pct === undefined || chapterPct === undefined) return null;
  return { open, typed, total, pct, chapterPct };
}

const fmt = (n) => Math.round(n).toLocaleString("en-US");

/* The page's progress line (64.4 A), or the line under MIN_RUNS. */
export function progressLine(p) {
  if (!p) return null;
  if (p.typed === null || p.pct === null) return "Too few runs yet to show the progress.";
  return `${p.pct}% of the book. ${fmt(p.typed)} of ${fmt(p.total)} characters.`;
}

/* The results card's line after a run of the site's book, from the
   service's answer to the record ({ added, ch, open, pct }), or null.
   It says only what the service counted. */
export function cardLine(a, book = SITE_BOOK) {
  if (!book || !a || typeof a !== "object") return null;
  const added = Number.isInteger(a.added) && a.added >= 0 ? a.added : null;
  if (added === null) return null;
  if (added > 0) {
    const pct = Number.isInteger(a.pct) && a.pct >= 0 && a.pct <= 100 ? a.pct : null;
    return `Your run added ${fmt(added)} characters to the site’s book.${pct === null ? "" : ` It is ${pct}% typed.`}`;
  }
  if (a.open === null) return "The site has typed the whole of this season’s book.";
  if (Number.isInteger(a.open) && a.open >= 0 && a.open < book.chapters.length && a.ch !== a.open) return `Only chapter ${a.open + 1} counts toward the site’s book now.`;
  return null;
}
