/* Marks a keyboard earns by use: how long a person has typed on each
   whole keyboard they own, and the marks at 10, 50, and 100 hours. They are
   earned by typing alone, never sold, listed or lost, and nothing is paid
   for one.

   The time is kept with the profile, boardTime: { <keyboard id>: { ms } },
   each run's active time added to the keyboard that was in use when it
   ended (service-report.js), so it reaches a person's other devices as a
   sum of what each added (sync/merge.js, ADDITIVE.boardTime). A keyboard
   sold back keeps its hours, in case it is bought again. The plain
   keyboard has none.

   Pure: no DOM, no storage. scripts/check-depot.mjs tests it in node. */

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const HOUR = 3600000;
export const BOARD_MARKS = Object.freeze([10, 50, 100]);
export const isBoardKey = (k) => typeof k === "string" && /^[a-z0-9][a-z0-9:-]{0,63}$/.test(k);

/* The whole keyboard in use, by the profile's own choice, or "". */
export function boardInUse(p) {
  const prefs = obj(obj(p).preferences);
  if (prefs.plainKeyboard === true) return "";
  const id = obj(obj(prefs.quarters).places).keyboard;
  return isBoardKey(id) ? id : "";
}
/* Add a run's active time to the keyboard in use. Changes `p`. */
export function addBoardTime(p, activeMs) {
  const id = boardInUse(p), ms = Math.round(Number(activeMs) || 0);
  if (!id || !(ms > 0)) return p;
  const map = obj(p.boardTime);
  p.boardTime = { ...map, [id]: { ms: (Math.round(Number(obj(map[id]).ms)) || 0) + ms } };
  return p;
}
export const boardMs = (p, id) => Math.max(0, Math.round(Number(obj(obj(obj(p).boardTime)[id]).ms)) || 0);
/* The highest mark reached, or 0. */
export const boardMark = (p, id) => BOARD_MARKS.filter((h) => boardMs(p, id) >= h * HOUR).pop() || 0;
/* "Typed on for 12 hours, past the 10-hour mark.", or "" for under a
   minute. */
export function boardTimeText(p, id) {
  const ms = boardMs(p, id);
  if (ms < 60000) return "";
  const [v, unit] = ms < HOUR ? [Math.floor(ms / 60000), "minute"] : [Math.floor(ms / HOUR), "hour"];
  const mark = boardMark(p, id);
  return `Typed on for ${v.toLocaleString("en-US")} ${unit}${v === 1 ? "" : "s"}${mark ? (v === mark ? `, the ${mark}-hour mark` : `, past the ${mark}-hour mark`) : ""}.`;
}
