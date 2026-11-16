/* A rival (release 60; plans/social.md, section 6, and plans/boards.md,
   "Release 60, a rival"): the site pairs two typists near each other's
   speed, who both turned on Find me a rival under You -> Rival. Each
   sees the other's generated handle, their speed this week, the change
   since last week, and whether they practiced today. Nothing can be
   sent between them.

   A person's speed for pairing is the average of the ranked runs the
   server replayed in the last SPEED_WEEKS weeks (this one included),
   counted only while the switch is on, and only once there are at least
   MIN_RUNS of them. Two speeds are near (inBand) when they are within
   BAND_SHARE of the faster, or BAND_MIN wpm, whichever is wider. The
   pairing runs once a week, early on Monday (UTC); a pairing lasts until
   either ends it, and a new rival is found when the two speeds are no
   longer near (60.2 A).

   Shared, unchanged, by the account service (workers/api/src/social/
   rival.ts, which pairs) and the site (pages/rival-page.js and
   lb/compete-values.js, which say it). Pure: no DOM. */

export const MIN_RUNS = 3;
export const SPEED_WEEKS = 4;
export const KEEP_WEEKS = 5;
export const BAND_SHARE = 0.1;
export const BAND_MIN = 5;

/* Whether two speeds, in wpm, are near enough to pair. */
export function inBand(a, b) {
  const x = Number(a), y = Number(b);
  if (!Number.isFinite(x) || !Number.isFinite(y) || x <= 0 || y <= 0) return false;
  return Math.abs(x - y) <= Math.max(BAND_MIN, BAND_SHARE * Math.max(x, y));
}

/* The change since last week, in words: "Up 3 wpm", "Down 2 wpm", "The
   same", or "Not known yet" while either week has no ranked run.
   `fmt` writes a speed with its unit (util/speed-unit.js, speedText);
   the default is whole wpm. */
export function changeText(now, before, fmt = (n) => `${Math.round(n)} wpm`) {
  if (now == null || before == null) return "Not known yet";
  const d = Number(now) - Number(before);
  if (!Number.isFinite(d)) return "Not known yet";
  const shown = fmt(Math.abs(d));
  if (/^0(\.0+)?\s/.test(shown)) return "The same";
  return `${d > 0 ? "Up" : "Down"} ${shown}`;
}

/* A week's speed in words: the speed, or "No ranked runs yet". */
export function weekText(wpm, fmt = (n) => `${Math.round(n)} wpm`) {
  return wpm == null || !Number.isFinite(Number(wpm)) ? "No ranked runs yet" : fmt(Number(wpm));
}

/* Whether a rival's last day typed, in their device's own date, is
   `today`, this device's own date. */
export const practicedToday = (day, today) => typeof day === "string" && day === today;

/* The line the page and the Compete row show when there is no rival.
   `box` is GET /rival's answer. */
export function waitingText(box) {
  if (!box || !box.on || box.rival) return "";
  if (box.ended) return "The pairing ended. I look again on Monday.";
  if (box.mine && Number(box.mine.runs) < Number(box.min || MIN_RUNS)) {
    return "No rival yet. Type a few ranked runs, so I know your speed, and I look again on Monday.";
  }
  return "No rival yet. I look again on Monday.";
}

export default { MIN_RUNS, SPEED_WEEKS, KEEP_WEEKS, BAND_SHARE, BAND_MIN, inBand, changeText, weekText, practicedToday, waitingText };
