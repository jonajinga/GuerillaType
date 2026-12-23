/* A picture book (plans/families.md, F4): a story told by the verse, which
   one person types alone or several type by turns, over as many days as
   they like. This file is the record of it, and nothing else.

   One line of localStorage, gt:books, outside every profile:

     { <story id>: { at, last, done, of, by: [{ from, to, who }] } }

   `of` is how many words the book has, and `done` counts the words typed, and each turn in `by` runs from one word
   to another, so a turn may change inside a verse. `who` is a name as it
   was typed, or "" for nobody's.

   It belongs to the computer: a child's place and the adult's own show the
   same book (room-move.js), so that anyone there may finish it. It is in
   no profile, so it is never synced and never sent. A book left
   unfinished goes by itself 90 days after its last word; main.js looks.
   A finished one stays until somebody deletes it (the owner, December 23,
   2026). */

export const KEY_BOOKS = "gt:books";
/* How many days a book is kept after its last word: one still being typed,
   and a finished one, which stays until it is deleted. Neither number is
   ever stored, since JSON would write Infinity as null. */
export const KEPT_DAYS = 90;
export const FINISHED_DAYS = Infinity;
export const NAME_MAX = 24;
const DAY = 86400000;

export const isWhole = (b) => !!b && b.of > 0 && b.done >= b.of;
/* A book that does not say how many words it has was begun by an earlier
   page and may be finished: it stays until the story's page, which knows,
   writes it down (story-book.js). */
const daysOf = (b) => (isWhole(b) || !b.of ? FINISHED_DAYS : KEPT_DAYS);
const good = (b, now) => b && Number.isInteger(b.done) && b.done >= 0 && Array.isArray(b.by) && Date.parse(b.last) + daysOf(b) * DAY > now;

/* Every book still kept. One whose days are over is deleted here. */
export function readBooks(now = Date.now()) {
  let all = null;
  try { all = JSON.parse(localStorage.getItem(KEY_BOOKS) || "null"); } catch { all = {}; }
  if (!all) return {};
  const kept = Object.fromEntries(Object.entries(all).filter(([, b]) => good(b, now)));
  if (Object.keys(kept).length !== Object.keys(all).length) write(kept);
  return kept;
}
function write(all) {
  try {
    if (Object.keys(all).length) localStorage.setItem(KEY_BOOKS, JSON.stringify(all));
    else localStorage.removeItem(KEY_BOOKS);
    return true;
  } catch { return false; }
}
export const readBook = (id, now) => readBooks(now)[id] || null;
export const keepBook = (id, book) => write({ ...readBooks(), [id]: book });
export const deleteBook = (id) => { const all = readBooks(); delete all[id]; return write(all); };

export const cleanName = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, NAME_MAX);
export const newBook = (of, now = new Date().toISOString()) => ({ at: now, last: now, done: 0, of, by: [] });

/* The book after `who`, who began at `from`, has typed up to `done`. The
   words before `from` stay whose they were. */
export function typed(book, { from, done, who }, now = new Date().toISOString()) {
  const by = book.by.filter((t) => t.from < from).map((t) => ({ ...t, to: Math.min(t.to, from) }));
  const before = by[by.length - 1];
  if (done > from) {
    if (before && before.who === who && before.to === from) before.to = done;
    else by.push({ from, to: done, who });
  }
  return { ...book, last: now, done, by };
}

/* Who typed the words from one count to another, each named once, in order. */
export const namesIn = (book, from = 0, to = Infinity) => [...new Set(book.by.filter((t) => t.who && t.from < to && t.to > from).map((t) => t.who))];
export const listed = (names) => (names.length < 3 ? names.join(" and ") : `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`);
/* The day it goes, or null for one that stays. */
export const goesOn = (book) => (Number.isFinite(daysOf(book)) ? new Date(Date.parse(book.last) + daysOf(book) * DAY) : null);
