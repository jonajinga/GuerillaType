/* A quiet ticker (release 72; plans/social.md, section 6; plans/boards.md,
   "Release 72, a quiet ticker"): one line on the site totals page that
   says something someone did a few minutes ago.

   The three things it can say, and nothing else (72.2 A, 72.4 A):

     Someone finished <a book of the library> a few minutes ago.
     Someone set a personal best a few minutes ago.
     Someone passed a lesson stage a few minutes ago.

   Where they come from. Each is an anonymous event the browser already
   knows, sent the same way as the site totals' end-of-run record
   (engine/site-totals.js): without credentials, with no referrer, and
   never when Count my visits is off, the browser asks not to be tracked,
   or the build has no accounts.

     a book   the read mark (engine/reading.js, gt:book-finished) on a
              book of the library: { e: "book", b: <its slug> }, sent by
              main.js. A person's own texts have no slug, so they are
              never sent, and the page names only books of the site's
              own list, so a slug it does not know is never shown.
     a best   the record of a run that set a personal best already says
              so (p: 1, release 52); the service takes the event from it,
              and nothing more is sent.
     a stage  the run that passes the last lesson of a stage still to
              pass (stageJustPassed, below): { e: "stage" }, which stage
              not said. Sent by pages/practice-boot.js.

   What the service keeps (workers/api, src/totals/routes.ts): one row a
   minute and kind, { m, kind, book }, the minute the event came and, for
   a book, its slug; a second event of the kind in the same minute takes
   the row's place. No id of a person, a run or a device, and no address.
   A row goes once it is KEEP_MIN minutes old, with the next event, or
   at the hourly sweep when none comes (the privacy page says both).

   What anyone sees (tickerAnswer): the events from LATE_MIN to SHOWN_MIN
   minutes old, newest first, with no time and nothing else, and none at
   all on a day (the service's UTC date) with fewer than MIN_SHOWN
   finished runs (72.5 A), so a lone visitor is never the one named. The
   page asks once, when it opens, and sets the line then (72.3 A): no
   timer, no switch, nothing that moves, so reduced motion has nothing to
   stop.

   No imports from the page: the Worker uses this file to check an event
   and build its answer, the page to send and say one, and
   scripts/check-ticker.mjs to test both in node. */

import { MIN_SHOWN, mayCount } from "./site-totals.js";
import { STAGES } from "./course.js";

export const KINDS = ["book", "pb", "stage"];
/* An event shows once it is at least five whole minutes old: the
   service counts in whole minutes, so a row six minute-steps back came
   more than five minutes ago. */
export const LATE_MIN = 6;
/* And while it is no more than a quarter of an hour old, so "a few
   minutes ago" stays true. */
export const SHOWN_MIN = 15;
/* A row is kept no longer than this, in minutes. */
export const KEEP_MIN = 16;
/* The most events one answer gives. */
export const MAX_GIVEN = 5;

const SLUG = /^[a-z0-9][a-z0-9-]{0,79}$/;
export const isBookSlug = (s) => typeof s === "string" && SLUG.test(s);
export const minuteOf = (ms) => Math.floor(Number(ms) / 60000);

/* The event the browser sends for a book read to its end, or a lesson
   stage passed, or null. A personal best is not sent this way: the
   run's record already carries it. */
export function makeEvent(kind, id) {
  if (kind === "book") return isBookSlug(id) ? { e: "book", b: id } : null;
  if (kind === "stage") return { e: "stage" };
  return null;
}

/* What the service takes from an event, { kind, book }, or null when it
   is not one the browser could have sent: a known kind, a book's slug
   and nothing else. */
export function eventRow(rec) {
  const r = rec && typeof rec === "object" && !Array.isArray(rec) ? rec : null;
  if (!r) return null;
  const keys = Object.keys(r).sort().join(",");
  if (r.e === "book" && keys === "b,e" && isBookSlug(r.b)) return { kind: "book", book: r.b };
  if (r.e === "stage" && keys === "e") return { kind: "stage", book: "" };
  return null;
}

/* The service's answer from its rows, [{ m, kind, book }], the minute
   now and the day's finished runs: { events: [{ kind, book? }] }, the
   events LATE_MIN to SHOWN_MIN minutes old, newest first, at most
   MAX_GIVEN, and none under MIN_SHOWN finished runs today. */
export function tickerAnswer(rows, nowMin, runsToday) {
  const runs = Number(runsToday);
  if (!Number.isFinite(runs) || runs < MIN_SHOWN) return { events: [] };
  const now = Math.floor(Number(nowMin));
  const out = (Array.isArray(rows) ? rows : [])
    .map((r) => ({ m: Number(r && r.m), kind: r && r.kind, book: r && r.book }))
    .filter((r) => Number.isInteger(r.m) && now - r.m >= LATE_MIN && now - r.m <= SHOWN_MIN && KINDS.includes(r.kind) && (r.kind !== "book" || isBookSlug(r.book)))
    .sort((a, b) => b.m - a.m || KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind))
    .slice(0, MAX_GIVEN)
    .map((r) => (r.kind === "book" ? { kind: "book", book: r.book } : { kind: r.kind }));
  return { events: out };
}

/* The line for the first event the page can say, as parts [text,
   italic], or null. A book is named only by its title in `titles` (a
   Map of slug to title, the site's own list), so a slug the site does
   not know is passed over. */
const LATE = " a few minutes ago.";
export function tickerLine(events, titles) {
  const names = titles instanceof Map ? titles : new Map();
  for (const ev of Array.isArray(events) ? events : []) {
    const kind = ev && ev.kind;
    if (kind === "book") {
      const title = isBookSlug(ev.book) ? names.get(ev.book) : null;
      if (typeof title === "string" && title.trim()) return [["Someone finished ", false], [title.trim(), true], [LATE, false]];
    } else if (kind === "pb") {
      return [["Someone set a personal best" + LATE, false]];
    } else if (kind === "stage") {
      return [["Someone passed a lesson stage" + LATE, false]];
    }
  }
  return null;
}
export const lineText = (parts) => (Array.isArray(parts) ? parts.map((p) => p[0]).join("") : "");

/* Does passing lesson `id` now pass its stage? Only when the lesson was
   not passed before (`bests`, the profile's lessonBests before this
   run) and every other lesson of its stage was. Lessons of one's own
   texts ("custom:...") belong to no stage. */
export function stageJustPassed(id, bests) {
  const n = typeof id === "number" ? id : typeof id === "string" && /^\d+$/.test(id) ? Number(id) : NaN;
  if (!Number.isInteger(n)) return false;
  const stage = STAGES.find((s) => s.ranges.some(([lo, hi]) => n >= lo && n <= hi));
  if (!stage) return false;
  const b = bests && typeof bests === "object" ? bests : {};
  if (b[String(n)]) return false;
  for (const [lo, hi] of stage.ranges) for (let i = lo; i <= hi; i++) if (i !== n && !b[String(i)]) return false;
  return true;
}

/* The service's origin, from the page's gt-api meta tag, or null in a
   build without accounts. */
function apiOf(w, opts) {
  if (opts && opts.api) return opts.api;
  const meta = w && w.document && w.document.querySelector('meta[name="gt-api"]');
  return (meta && meta.getAttribute("content")) || null;
}

/* Send one event, without credentials, and never wait for it. Nothing
   goes with Count my visits off, Do Not Track or Global Privacy
   Control, or from a build without accounts. */
export function sendEvent(ev, opts = {}) {
  try {
    const w = opts.win || (typeof window !== "undefined" ? window : null);
    if (!w || !mayCount(w)) return false;
    const api = apiOf(w, opts);
    if (!api || !eventRow(ev)) return false;
    w.fetch(`${api}/totals/event`, { method: "POST", body: JSON.stringify(ev), headers: { "Content-Type": "text/plain" }, credentials: "omit", keepalive: true, mode: "cors", referrerPolicy: "no-referrer" }).catch(() => {});
    return true;
  } catch { return false; }
}

/* The events to say, asked once without credentials: an array, empty
   with no service, no answer, or nothing to say. */
export function tickerEvents(opts = {}) {
  try {
    const w = opts.win || (typeof window !== "undefined" ? window : null);
    const api = apiOf(w, opts);
    if (!w || !api) return Promise.resolve([]);
    const init = { method: "GET", credentials: "omit", mode: "cors", referrerPolicy: "no-referrer" };
    if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) init.signal = AbortSignal.timeout(5000);
    return w.fetch(`${api}/totals/ticker`, init)
      .then((r) => (r && r.ok ? r.json() : null))
      .then((j) => (j && Array.isArray(j.events) ? j.events.slice(0, MAX_GIVEN) : []))
      .catch(() => []);
  } catch { return Promise.resolve([]); }
}
