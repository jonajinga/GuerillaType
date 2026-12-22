/* How far this profile has typed in a book its groups are reading
   (release 66; plans/boards.md, "Release 66, group reading schedules"),
   sent to the account service after a run of a book and when the
   Reading together page opens.

   Loaded only in builds with accounts and only signed in: by
   social/feed-share.js after a run of a book, and by
   pages/group-reading-page.js. Which books the groups are reading is
   kept in this browser as the account service last said (the mark,
   under READING_KEY, for the account it was said for), so a run of any
   other book sends nothing; with no mark here, or one older than
   FRESH_MS, the service is asked first. What is sent is the furthest
   chapter reached (social/together.js, chapterOf) and whether the book
   is typed to its end (social/reading.js, typedToEnd), and only when it
   is further than what the service holds, since the service keeps the
   furthest. Signing out forgets the mark (auth/session.js,
   clearSession). */

import { readSession } from "../auth/session.js";
import { getActive } from "../profiles.js";
import { chapterOf } from "./together.js";
import { typedToEnd } from "./reading.js";
import { dataUrl } from "../engine/data-url.js";

export const READING_KEY = "gt:reading";
const FRESH_MS = 15 * 60 * 1000;
let api = null;
const loadApi = () => (api ||= import("../net/groups-api.js"));

const uidNow = () => { const s = readSession(); return (s && s.user && s.user.id) || null; };
function mark() {
  try { return JSON.parse(localStorage.getItem(READING_KEY) || "null"); } catch { return null; }
}
function setMark(v) {
  try { if (v) localStorage.setItem(READING_KEY, JSON.stringify(v)); else localStorage.removeItem(READING_KEY); } catch {}
}

/* A place is [chapter, 1 when typed to the end]. */
const placeOf = (m) => (m && Number.isInteger(m.ch) ? [m.ch, m.done ? 1 : 0] : null);
const within = (a, b) => Array.isArray(b) && a[0] <= b[0] && a[1] <= b[1];
const furthest = (a, b) => (Array.isArray(b) ? [Math.max(a[0], b[0]), Math.max(a[1], b[1])] : a);

/* What the account service said (GET /groups/readings): each open
   reading's book, and this person's place in it as the service holds
   it. Two groups reading one book hold the furthest place. */
export function rememberReadings(entries) {
  const uid = uidNow();
  if (!uid) { setMark(null); return; }
  const books = [];
  const sent = {};
  for (const e of Array.isArray(entries) ? entries : []) {
    const r = e && e.reading;
    if (!r || typeof r.book !== "string") continue;
    if (!books.includes(r.book)) books.push(r.book);
    const h = placeOf((r.members || []).find((m) => m.me));
    if (h) sent[r.book] = furthest(h, sent[r.book]);
  }
  setMark({ uid, books, sent, at: Date.now() });
}

/* A book's outline, for whether it is typed to its end: fetched once
   per page, none on failure. */
const outlines = new Map();
function outlineOf(book) {
  if (!outlines.has(book)) {
    outlines.set(book, fetch(dataUrl(`/data/books/${encodeURIComponent(book)}/index.json`))
      .then((r) => (r.ok ? r.json() : null)).then((j) => (j && Array.isArray(j.chapters) ? j.chapters : null)).catch(() => null));
  }
  return outlines.get(book);
}

/* Each book the groups are reading where this profile is further than
   the account service holds. With `fresh`, the service is asked first
   whatever the mark says. Returns how many were sent. */
export async function sendReadingProgress({ fresh = false } = {}) {
  const uid = uidNow();
  if (!uid) return 0;
  let m = mark();
  if (fresh || !m || m.uid !== uid || !Array.isArray(m.books) || !(Date.now() - (Number(m.at) || 0) < FRESH_MS)) {
    try { rememberReadings(((await (await loadApi()).getReadings()) || {}).readings); } catch { return 0; }
    m = mark();
    if (!m) return 0;
  }
  m.sent = m.sent || {};
  let n = 0;
  const profile = getActive();
  for (const book of m.books) {
    const ch = chapterOf(book, profile);
    if (ch == null) continue;
    const bp = profile && profile.bookProgress && profile.bookProgress[book];
    const now = [ch, typedToEnd(bp, await outlineOf(book)) ? 1 : 0];
    if (within(now, m.sent[book])) continue;
    try {
      await (await loadApi()).putReadingProgress(book, now[0], now[1] === 1);
      m.sent[book] = furthest(now, m.sent[book]);
      setMark(m);
      n++;
    } catch { return n; }
  }
  return n;
}
