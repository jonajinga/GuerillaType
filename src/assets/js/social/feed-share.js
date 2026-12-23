/* Sending one's own events to the friends feed (release 39;
   plans/boards.md, F2 and F3), and, after a run, the day typed to a
   study partner (F9) and the chapter reached in a book typed together
   (F10) or read by a group (release 66).

   Loaded by main.js in builds with accounts, and only while the session
   cache says somebody is signed in. It listens for three things this
   browser already knows: a run that set a personal best and the
   achievements it earned (engine/session-recorder.js, gt:run-recorded),
   and a book read to its end (engine/reading.js, gt:book-finished).

   Sharing starts on (the owner, 23 November 2026: every feature starts
   on, including what shows a person to others). Nothing is sent once
   this browser knows that sharing, or the kind, is off: the Friends page
   writes what the account service said each time it opens or a switch
   is pressed (rememberFeedPrefs). With no such record, the event is
   sent, as the switches start on. The account service checks the
   switches again and drops what it should not keep, so a switch turned
   off on another device holds here too. An event holds only
   a speed and the kind of test, a book's id or an achievement's id. */

import { readSession } from "../auth/session.js";
import { speaksNot } from "./speaks.js";

const KEY = "gt:feed-share";
const SITE_ID = /^[a-z0-9][a-z0-9-]{0,79}$/;
const MODES = new Set(["time", "words", "quote"]);

/* What the account service said, for this account. */
export function rememberFeedPrefs(prefs, uid) {
  try {
    if (!prefs || !uid) { localStorage.removeItem(KEY); return; }
    localStorage.setItem(KEY, JSON.stringify({ uid, share: !!prefs.share, best: !!prefs.best, book: !!prefs.book, badge: !!prefs.badge }));
  } catch {}
}

function allowed(kind) {
  const s = readSession();
  const uid = s && s.user && s.user.id;
  if (!uid) return false;
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!p || p.uid !== uid) return true;
    return !!(p.share && p[kind]);
  } catch { return false; }
}

async function send(event) {
  if (!allowed(event.kind)) return;
  try { await (await import("../net/groups-api.js")).shareEvent(event); } catch { /* the feed must never cost a run */ }
}

/* With a study partner (F9), the day this device typed, once a day; in
   a book typed together (F10), the chapter reached. Each module checks
   its own mark first, so nothing is sent without a partner or a pair. */
function partnerDay() {
  const s = readSession();
  const uid = s && s.user && s.user.id;
  if (!uid) return;
  import("./partner-line.js").then((m) => m.sendDay(uid)).catch(() => {});
  /* With a rival (release 60), the same day, by the same rule. */
  import("./rival-day.js").then((m) => m.sendRivalDay(uid)).catch(() => {});
}
function bookProgress(mode) {
  if (mode !== "book") return;
  import("./together.js").then((m) => m.sendProgress()).catch(() => {});
  /* A book a group is reading (release 66), by the same rule. */
  import("./reading-send.js").then((m) => m.sendReadingProgress()).catch(() => {});
}

export function bootFeedShare() {
  window.addEventListener("gt:run-recorded", (e) => {
    const d = (e && e.detail) || {};
    if (speaksNot()) return;   // social/speaks.js
    partnerDay();
    bookProgress(d.mode);
    if (Number(d.best) > 0) send({ kind: "best", wpm: Number(d.best), ...(MODES.has(d.mode) ? { mode: d.mode } : {}) });
    for (const id of Array.isArray(d.earned) ? d.earned.slice(0, 5) : []) {
      if (typeof id === "string" && SITE_ID.test(id)) send({ kind: "badge", id });
    }
  });
  window.addEventListener("gt:book-finished", (e) => {
    const id = e && e.detail && e.detail.id;
    if (speaksNot()) return;
    if (typeof id === "string" && SITE_ID.test(id)) send({ kind: "book", id });
  });
}
