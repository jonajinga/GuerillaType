/* A custom length for the time and words tests: one rule, read in two
   places, the test's own Custom field (pages/practice-boot.js) and
   Custom in a menu (menu-custom.js; the owner, December 11, 2026: "The
   custom buttons here should allow users to enter custom word and time
   counts").

   A time is seconds, as a plain number always was, or hours, minutes
   and seconds written with h, m and s: "1h30m", "90m", "45s", "2h",
   "1h 30m 5s" (the owner, December 13, 2026). A count is a plain number
   of words. Spaces and case do not matter; anything else is a value
   that cannot be read, and says so, where until release 516 the stray
   characters were passed over.

   0 in either field is zen (the owner, December 13, 2026: an endless
   test, ended by the person). It is the site's own zen mode, not a
   second endless kind: zen is practice, so it sets no personal best and
   reaches no board (engine/test-rules.js, noBestReason; the boards take
   only ranked runs and quote tests). */

/* A time has no upper limit since release 516 (the owner, December 14,
   2026: "Test time field should take more than two hours, why the limit
   at all"); it was an hour before. A long timed run is kept as an
   endless one is: its saved record is the same size at any length, and
   the places that cannot hold a long run (a best's replay over the
   service's size, a replay's text over its own) leave it out, as they
   do for zen and for endurance runs. `null` is no limit. */
export const CUSTOM_LIMITS = Object.freeze({ duration: Object.freeze([5, null]), words: Object.freeze([1, 1000]) });

/* The longest text either field takes: "100h 59m 59s" and a little
   room. */
export const CUSTOM_MAX_CHARS = 14;

/* Hours, minutes and seconds, each at most once and in that order, at
   least one of them; or a plain number of seconds. */
const TIME_UNITS = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/;

function seconds(text) {
  if (/^\d+$/.test(text)) return parseInt(text, 10);
  const m = TIME_UNITS.exec(text);
  if (!m || (m[1] == null && m[2] == null && m[3] == null)) return null;
  return (parseInt(m[1] || "0", 10) * 3600) + (parseInt(m[2] || "0", 10) * 60) + parseInt(m[3] || "0", 10);
}

/* readCustomLength(kind, raw) -> null for an empty field, or
     { unread: true, ok: false } for a value that cannot be read,
     { n: 0, value: 0, ok: true, zen: true } for 0 (zen), or
     { n, value, ok } for a length: `n` is the length typed (seconds or
     words), `value` is `n` held within the limits (what the test's
     field applies), and `ok` says whether `n` was within them. */
export function readCustomLength(kind, raw) {
  const limits = CUSTOM_LIMITS[kind];
  if (!limits) return null;
  const text = String(raw == null ? "" : raw).toLowerCase().replace(/\s+/g, "");
  if (!text) return null;
  const n = kind === "duration" ? seconds(text) : /^\d+$/.test(text) ? parseInt(text, 10) : null;
  /* Past a whole number the browser holds exactly, the digits are not a
     length at all. */
  if (n == null || !Number.isSafeInteger(n)) return { unread: true, ok: false };
  if (n === 0) return { n: 0, value: 0, ok: true, zen: true };
  const [min, max] = limits;
  const top = max == null ? Infinity : max;
  return { n, value: Math.min(top, Math.max(min, n)), ok: n >= min && n <= top };
}

const say = (v) => v.toLocaleString("en-US");

/* The line under a field, before anything is typed. */
export function hintLine(kind) {
  if (kind === "duration") return "Seconds, or a length like 1h30m, 90m, or 45s. 0 starts zen, with no end.";
  if (kind === "words") return "A number of words. 0 starts zen, with no end.";
  return "";
}

/* The limits in one short line, for a value outside them or an empty
   field. */
export function limitLine(kind) {
  const [min, max] = CUSTOM_LIMITS[kind] || [];
  if (min == null) return "";
  return kind === "duration" ? `Type a length of ${say(min)} seconds or more, or 0 for zen.` : `Type from ${say(min)} to ${say(max)} words, or 0 for zen.`;
}

/* A value that cannot be read: what happened, and what to type. */
export function unreadLine(kind) {
  if (kind === "duration") return "That length can't be read. Type seconds, such as 90, or a length like 1h30m.";
  if (kind === "words") return "That count can't be read. Type a whole number of words, such as 50.";
  return "";
}

/* The line for what was read: the hint for nothing wrong, else the
   error. */
export function customLine(kind, read) {
  if (read && read.unread) return unreadLine(kind);
  if (!read || !read.ok) return limitLine(kind);
  return "";
}
