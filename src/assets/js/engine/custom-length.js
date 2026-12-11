/* A custom length for the time and words tests: one rule, read in two
   places, the test's own Custom field (pages/practice-boot.js) and
   Custom in a menu (menu-custom.js; the owner, December 11, 2026: "The
   custom buttons here should allow users to enter custom word and time
   counts"). A time is in seconds and a count is in words, digits only;
   anything else in the field is passed over, as the test has always
   read it. */

export const CUSTOM_LIMITS = Object.freeze({ duration: Object.freeze([5, 3600]), words: Object.freeze([1, 1000]) });

/* readCustomLength(kind, raw) -> { n, value, ok }, or null for a field
   with no number in it. `n` is the number typed, `value` is `n` held
   within the limits (what the test's field applies), and `ok` says
   whether `n` was within them as typed. */
export function readCustomLength(kind, raw) {
  const limits = CUSTOM_LIMITS[kind];
  if (!limits) return null;
  const n = parseInt(String(raw == null ? "" : raw).replace(/\D+/g, ""), 10);
  if (!Number.isFinite(n)) return null;
  const [min, max] = limits;
  return { n, value: Math.min(max, Math.max(min, n)), ok: n >= min && n <= max };
}

/* The limits in one short line, for a value outside them or an empty
   field. */
export function limitLine(kind) {
  const [min, max] = CUSTOM_LIMITS[kind] || [];
  if (min == null) return "";
  const say = (v) => v.toLocaleString("en-US");
  return kind === "duration" ? `From ${say(min)} to ${say(max)} seconds.` : `From ${say(min)} to ${say(max)} words.`;
}
