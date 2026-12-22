/* Group reading schedules (release 66; plans/boards.md, "Release 66,
   group reading schedules"): the dates and the words, shared by the
   Reading together page (pages/group-reading-page.js) and the gate
   (scripts/check-reading-schedules.mjs). No browser API here, so node
   can read it too.

   A chapter opens every Monday at 00:00 UTC (66.1 A), as the account
   service counts it (workers/api/src/social/group-readings.ts,
   scheduleAt, whose rules these are). A Monday is kept as YYYY-MM-DD,
   and shown as that day's date, the same everywhere. */

const WEEK_MS = 7 * 86400000;
const parse = (day) => Date.parse(`${day}T00:00:00Z`);

/* The Monday (UTC) of the week that holds `ms`, as YYYY-MM-DD. */
export function mondayOf(ms = Date.now()) {
  const d = new Date(ms);
  const back = (d.getUTCDay() + 6) % 7;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - back)).toISOString().slice(0, 10);
}

/* The Monday `n` weeks after `monday`. */
export const addWeeks = (monday, n) => new Date(parse(monday) + n * WEEK_MS).toISOString().slice(0, 10);

/* Where a schedule stands at `ms`: its week (0 before it starts), the
   chapters open, the Monday the next one opens (null once all are) and
   the Monday the last one opens. */
export function scheduleAt(starts, chapters, ms = Date.now()) {
  const week = Math.max(0, Math.floor((parse(mondayOf(ms)) - parse(starts)) / WEEK_MS) + 1);
  const open = Math.min(week, chapters);
  return { week, open, next: open < chapters ? addWeeks(starts, open) : null, last: addWeeks(starts, chapters - 1) };
}

/* "Monday, November 23" */
export function dayText(day) {
  const t = parse(String(day || ""));
  if (Number.isNaN(t)) return "";
  return new Date(t).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
}

/* What the first chapter's choice offers when the maker sets a book:
   now, in this week, or next Monday. */
export function startChoices(ms = Date.now()) {
  const now = mondayOf(ms);
  const next = addWeeks(now, 1);
  return [{ value: now, label: "Now" }, { value: next, label: dayText(next) }];
}

/* The line under a reading: where the week stands. */
export function scheduleText(r) {
  if (!r) return "";
  if (!(r.open > 0)) return `Chapter 1 opens ${dayText(r.starts)}.`;
  if (r.open < r.chapters) return `Week ${r.week}: chapter ${r.open}. The next chapter opens ${dayText(r.next)}.`;
  return "Every chapter is open.";
}

/* What a member's row says: "Chapter 3 of 12", "Finished" or "Not
   started" (66.4 A). `ch` counts from 0. With `short`, "Chapter 3/12", which is
   what is drawn (owner, December 9, 2026); the words are for a screen reader. */
export function memberText(m, chapters, short = false) {
  if (m && m.done) return "Finished";
  if (!m || !Number.isInteger(m.ch)) return "Not started";
  return `Chapter ${Math.min(m.ch + 1, chapters)}${short ? "/" : " of "}${chapters}`;
}

/* How much of a member's bar is filled, from 0 to 1. */
export function barShare(m, chapters) {
  if (m && m.done) return 1;
  if (!m || !Number.isInteger(m.ch) || !(chapters > 0)) return 0;
  return Math.min(m.ch + 1, chapters) / chapters;
}

/* "Finished November 30, 2026": a mark the group earned. */
export function markText(at) {
  const d = new Date(at);
  return Number.isNaN(d.getTime()) ? "Finished" : `Finished ${d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`;
}

/* Where Type chapter N goes: the book on the practice page, at that
   chapter (counted from 0 in the address). */
export const chapterHref = (book, n) => `/practice/?book=${encodeURIComponent(book)}&ch=${Math.max(0, n - 1)}`;

/* Whether a book is typed to its end: the last paragraph of its last
   chapter has a typed mark (pages/practice-boot.js writes
   bookProgress[slug].typed["<chapter>:<paragraph id>"], and a chapter's
   paragraphs are p0 to p<n-1>). `outline` is the book's chapters from
   /data/books/<slug>/index.json, each with its paragraph count `n`. */
export function typedToEnd(bp, outline) {
  if (!bp || typeof bp !== "object" || !bp.typed || !Array.isArray(outline) || !outline.length) return false;
  const last = outline.length - 1;
  const n = Number(outline[last] && outline[last].n) || 0;
  return n > 0 && !!bp.typed[`${last}:p${n - 1}`];
}

export default { mondayOf, addWeeks, scheduleAt, dayText, startChoices, scheduleText, memberText, barShare, markText, chapterHref, typedToEnd };
