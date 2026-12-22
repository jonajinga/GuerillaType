/* Between races (plans/race-and-replay-polish.md, S5, item 6): one line on
   the Race now lobby and on the finish, signed in only.

     "Your last 10 races: 68.20 wpm. Last 25: 67.04. Last 50: 66.11. Today: 7 races."

   The numbers are the service's (GET /live/mine, workers/api/src/live/
   mine.ts): the races you finished that counted. A part is left out when
   it has nothing to say: Last 25 and Last 50 only once you have that
   many, Today only when a race began today. Speeds are shown as every
   speed on the site is, in the person's unit and to their places
   (util/speed-unit.js), and the unit is named once, on the first.
   "Today" is the person's own day: the browser sends the start of its
   local day. Pure: the page fetches and calls these. */

import { speedText, speedValue, speedUnit } from "../util/speed-unit.js";

/* The start of this device's day, as the time the service reads. */
export function localDayStart(now = new Date()) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
}

/* The line for what the service said, or "" when there is nothing to say. */
export function betweenLine(data, unit = speedUnit(), { finish = false } = {}) {
  if (!data || typeof data !== "object") return "";
  const last = Array.isArray(data.last) ? data.last.filter((x) => x && Number.isInteger(x.n) && x.n > 0 && Number.isFinite(Number(x.wpm)) && !(finish && x.n === 1)) : [];
  const parts = [];
  last.forEach((x, k) => {
    const speed = k === 0 ? speedText(Number(x.wpm), unit) : speedValue(Number(x.wpm), unit);
    if (k === 0) parts.push(`Your last ${x.n === 1 ? "race" : `${x.n} races`}: ${speed}.`);
    else parts.push(`Last ${x.n}: ${speed}.`);
  });
  const today = Math.max(0, Math.floor(Number(data.today) || 0));
  if (today > 0) parts.push(`Today: ${today.toLocaleString("en-US")} ${today === 1 ? "race" : "races"}.`);
  return parts.join(" ");
}
