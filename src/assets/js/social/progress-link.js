/* A private progress link (release 73; plans/social.md, section 6, and
   plans/boards.md, "Release 73, a private progress link"): a read-only
   page of a few of your stats, at /p/<code>, for a teacher, a parent or
   a friend. Off until made; it ends LIFETIME_DAYS days after it was
   made or last updated, and Withdraw deletes it at once.

   The snapshot is the whole of what the account service keeps besides
   the code, the hash of the key that can change or withdraw it, the day
   it was taken and the moment it ends (73.4 A):

     { v: 1, wpm, acc, days, keys: [{ k, acc, wpm }, ...] }

     wpm   the average speed of your last RECENT_RUNS runs, in wpm
     acc   their average accuracy, in percent
     days  the days you practiced, all told
     keys  your weakest keys, at most WEAK_KEYS: each one character, its
           accuracy in whole percent and its speed in wpm (null when it
           was never timed)

   No text, no keystrokes, nothing from your own texts, no name, no
   handle, no time of day and no list of runs. checkSnapshot() refuses
   anything else, so the service cannot be made to keep more than this:
   a field it does not know, a key longer than one character, or a
   number out of range is a refusal, not something dropped.

   Shared, unchanged, by the account service (workers/api/src/progress/
   routes.ts, which checks and keeps) and the site (stats/progress-
   snapshot.js, which builds it, and the two pages, which say it). Pure:
   no DOM. */

export const LIFETIME_DAYS = 30;
export const WEAK_KEYS = 5;
export const RECENT_RUNS = 30;
/* A key is named among the weakest only after this many presses. */
export const MIN_PRESSES = 20;
export const MAX_WPM = 400;
export const MAX_DAYS = 100000;

/* The code in a link: 12 characters from 31 that cannot be mistaken
   for one another (no 0, 1, i, l or o). About 59 bits: a link cannot be
   found by trying codes, and the service limits how fast anyone tries. */
export const CODE_ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";
export const CODE_LENGTH = 12;
export const CODE_RE = /^[23456789abcdefghjkmnpqrstuvwxyz]{12}$/;
/* The key that can update or withdraw a link: 32 random bytes,
   base64url. Only its SHA-256 is kept by the service. */
export const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;

const SNAPSHOT_FIELDS = ["acc", "days", "keys", "v", "wpm"];
const KEY_FIELDS = ["acc", "k", "wpm"];

const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const sameFields = (o, want) => {
  const have = Object.keys(o).sort();
  return have.length === want.length && have.every((k, i) => k === want[i]);
};
const num = (x, lo, hi) => typeof x === "number" && Number.isFinite(x) && x >= lo && x <= hi;
const round1 = (x) => Math.round(x * 10) / 10;

/* One key: a single character that shows something, never a space, a
   control or a mark on its own. */
export function isKeyChar(k) {
  if (typeof k !== "string") return false;
  const chars = Array.from(k);
  return chars.length === 1 && /^[\p{L}\p{N}\p{P}\p{S}]$/u.test(k);
}

/* The snapshot as the service keeps it, rounded, or null when it is not
   one. Nothing is dropped quietly: anything more than a snapshot is a
   refusal. */
export function checkSnapshot(s) {
  if (!isObj(s) || !sameFields(s, SNAPSHOT_FIELDS) || s.v !== 1) return null;
  if (!num(s.wpm, 0, MAX_WPM) || !num(s.acc, 0, 100)) return null;
  if (!Number.isInteger(s.days) || s.days < 1 || s.days > MAX_DAYS) return null;
  if (!Array.isArray(s.keys) || s.keys.length > WEAK_KEYS) return null;
  const seen = new Set();
  const keys = [];
  for (const k of s.keys) {
    if (!isObj(k) || !sameFields(k, KEY_FIELDS) || !isKeyChar(k.k) || seen.has(k.k)) return null;
    if (!num(k.acc, 0, 100) || !(k.wpm === null || num(k.wpm, 0, MAX_WPM))) return null;
    seen.add(k.k);
    keys.push({ k: k.k, acc: Math.round(k.acc), wpm: k.wpm === null ? null : round1(k.wpm) });
  }
  return { v: 1, wpm: round1(s.wpm), acc: round1(s.acc), days: s.days, keys };
}

/* A day, "2026-12-16", as "December 16, 2026". */
export function dayText(day) {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(day || ""));
  if (!m) return "";
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12));
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/* A weakest key's line on the link's page: "88% accurate, 31 wpm".
   `sp(wpm)` writes a speed in the reader's unit. */
export function keyLine(k, sp) {
  /* Rounded down, as every accuracy on the site is (util/number-look.js
     shownAccuracy); written out here, since the account service reads
     this file too. */
  const acc = `${Math.floor((Number(k.acc) || 0) + 1e-6)}% accurate`;
  return k.wpm == null ? acc : `${acc}, ${sp(k.wpm)}`;
}

/* The page's address for a code. */
export const linkFor = (origin, code) => `${String(origin).replace(/\/$/, "")}/p/${code}`;

/* The code in a path, /p/<code> or /p/<code>/, or null. */
export function codeFromPath(pathname) {
  const m = /^\/p\/([^/]+)\/?$/.exec(String(pathname || ""));
  return m && CODE_RE.test(m[1]) ? m[1] : null;
}

/* What the pages say. */
export const WORDS = {
  ended: "This link has ended",
  endedWhy: "The person who made it withdrew it, or it ran out. Ask them for a new one.",
  notReady: "Progress links are not ready yet. Try again later.",
  offline: "The link could not be loaded. Check the connection and try again.",
};
