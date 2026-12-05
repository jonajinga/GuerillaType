/* Seasons, in words (release 270; plans/coins.md, C2, and
   plans/missions.md, M2).

   A season is a calendar quarter, named "YYYY-Qn" as the boards name it
   (engine/ranked.js, periodOf "season"): winter is January to March,
   spring April to June, summer July to September and fall October to
   December. The boards and their honors count the quarter in UTC; a
   season mission counts it by the device's own calendar, as every
   mission counts its day (engine/missions.js).

   Pure: no DOM, no storage. */

export const SEASON_RE = /^(\d{4})-Q([1-4])$/;
export const SEASON_NAMES = Object.freeze(["winter", "spring", "summer", "fall"]);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export const isSeasonKey = (key) => SEASON_RE.test(String(key || ""));

/* "fall 2026" for "2026-Q4", to sit inside a sentence or a title; "" for
   anything that is not a season. */
export function seasonName(key) {
  const m = SEASON_RE.exec(String(key || ""));
  return m ? `${SEASON_NAMES[Number(m[2]) - 1]} ${m[1]}` : "";
}

/* "Fall 2026": a season on its own, as a badge's name. */
export function seasonTitle(key) {
  const s = seasonName(key);
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
}

/* "October to December 2026". */
export function seasonMonths(key) {
  const m = SEASON_RE.exec(String(key || ""));
  if (!m) return "";
  const q = Number(m[2]) - 1;
  return `${MONTHS[q * 3]} to ${MONTHS[q * 3 + 2]} ${m[1]}`;
}

/* The season that holds a date, by the device's own calendar. */
export function localSeasonOf(d = new Date()) {
  return `${d.getFullYear()}-Q${Math.floor(d.getMonth() / 3) + 1}`;
}

/* The season `n` after `key` (n < 0: before). */
export function shiftSeason(key, n) {
  const m = SEASON_RE.exec(String(key || ""));
  if (!m) return "";
  const i = Number(m[1]) * 4 + Number(m[2]) - 1 + n;
  return `${Math.floor(i / 4)}-Q${(i % 4) + 1}`;
}

/* The first and last day of a season, as YYYY-MM-DD. */
export function seasonDays(key) {
  const m = SEASON_RE.exec(String(key || ""));
  if (!m) return null;
  const y = Number(m[1]), q = Number(m[2]) - 1;
  const last = new Date(Date.UTC(y, q * 3 + 3, 0)).getUTCDate();
  const pad = (n) => String(n).padStart(2, "0");
  return { from: `${y}-${pad(q * 3 + 1)}-01`, to: `${y}-${pad(q * 3 + 3)}-${pad(last)}` };
}
