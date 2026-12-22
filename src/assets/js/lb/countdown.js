/* Reset countdowns to the second (release 93, board post 2;
   plans/sharing-friends-duels.md, release 93).

   The leaderboards page says when the weekly boards and the Daily
   reset, and each board's page says when it resets, counting down to
   the second. The seconds tick under reduced motion too (the owner's
   answer Q3: a changing number is not movement). The ticking text is
   hidden from screen readers, which hear a still sentence instead, "The
   Daily resets at 7:00 PM your time.", changed only at the reset.

   One ticker for the page: a single timer, on the second, that stops
   while the tab is hidden and paints at once when it is shown again.
   The time is the service's when the page knows it (a skew, as the
   board's page keeps), else this device's. */

import { periodOf, periodEnd } from "../engine/ranked.js";
import { leftShort } from "./reset-text.js";

const DAY = 86400000;
const pad2 = (n) => String(n).padStart(2, "0");

/* "4 h 12 min 09 s", "3 days 4 h 05 min 09 s", "12 min 09 s",
   "9 s": the time left, to the second; empty once it is due. */
export function leftText(ms) {
  if (!(ms > 0)) return "";
  const all = Math.ceil(ms / 1000);
  const d = Math.floor(all / 86400), h = Math.floor((all % 86400) / 3600), m = Math.floor((all % 3600) / 60), s = all % 60;
  const out = [];
  if (d) out.push(`${d} ${d === 1 ? "day" : "days"}`);
  if (d || h) out.push(`${h} h`);
  if (d || h || m) out.push(`${d || h ? pad2(m) : m} min`);
  out.push(`${d || h || m ? pad2(s) : s} s`);
  return out.join(" ");
}

/* The compact clock (release 104): "4:12:09", "12:09", "0:09", and with
   days "1d 08:07:09". Digits of even width (tabular) keep it still. */
export function clockText(ms) {
  if (!(ms > 0)) return "";
  const all = Math.ceil(ms / 1000);
  const d = Math.floor(all / 86400), h = Math.floor((all % 86400) / 3600), m = Math.floor((all % 3600) / 60), s = all % 60;
  if (d) return `${d}d ${pad2(h)}:${pad2(m)}:${pad2(s)}`;
  if (h) return `${h}:${pad2(m)}:${pad2(s)}`;
  return `${m}:${pad2(s)}`;
}

/* "Resets in 4:12:09": a board's line. */
export const resetSecondsText = (ms) => (ms > 0 ? `Resets in ${clockText(ms)}` : "");

/* When a reset falls, in the reader's own time: "at 7:00 PM your time"
   within a day, "on Monday at 7:00 PM your time" within a week, else
   "on January 1 at 7:00 PM your time". `now` is the same clock as `at`. */
export function whenText(at, now = Date.now()) {
  const d = new Date(at);
  if (Number.isNaN(d.getTime())) return "";
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const left = at - now;
  if (left < DAY) return `at ${time} your time`;
  const day = left < 7 * DAY ? d.toLocaleDateString("en-US", { weekday: "long" }) : d.toLocaleDateString("en-US", { month: "long", day: "numeric" });
  return `on ${day} at ${time} your time`;
}

/* The next reset of a window ("day", "week", "month", "year"), by the
   clock `now`. */
export const nextReset = (win, now = Date.now()) => periodEnd(periodOf(win, now));

/* The leaderboards page's lines: the weekly boards, then the Daily.
   Each { id, live, said }: `live` ticks, `said` is the still sentence. */
export const HUB_RESETS = Object.freeze([
  Object.freeze({ id: "day", name: "The Daily", one: true, tile: "Daily resets in" }),
  Object.freeze({ id: "week", name: "This week's boards", one: false, tile: "Weekly boards reset in" }),
]);
export function hubLines(now = Date.now()) {
  return HUB_RESETS.map((r) => {
    const at = nextReset(r.id, now);
    const verb = r.one ? "resets" : "reset";
    return {
      id: r.id,
      at,
      live: `${r.name} ${verb} in ${leftShort(at - now)}, ${whenText(at, now)}.`,
      /* The tile (release 104): its label, the clock, and when. */
      tile: r.tile,
      clock: clockText(at - now),
      when: whenText(at, now).replace(/^at /, "At ").replace(/^on /, "On "),
      said: `${r.name} ${verb} ${whenText(at, now)}.`,
    };
  });
}

/* Calls `paint()` now and then on every second while the page is
   shown. Returns a function that stops it. */
export function tick(paint) {
  let timer = 0;
  let stopped = false;
  const next = () => {
    clearTimeout(timer);
    if (stopped || document.hidden) return;
    timer = setTimeout(() => { paint(); next(); }, 1000 - (Date.now() % 1000) + 5);
  };
  const onShow = () => { if (!document.hidden) { paint(); next(); } };
  document.addEventListener("visibilitychange", onShow);
  paint();
  next();
  return () => { stopped = true; clearTimeout(timer); document.removeEventListener("visibilitychange", onShow); };
}
