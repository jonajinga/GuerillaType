/* The daily goal (the owner's request of 9 November 2026): minutes of
   typing, words typed or runs finished in a day, chosen in Settings >
   After a run > Daily goal, and off until it is chosen. A quiet line
   shows how far today has come: on the practice page under the test, on
   the results card and on Stats. It never scolds and keeps no streak:
   a day short of the goal is only a day.

   Why off: a goal nobody chose is a small failure every day it is not
   reached, and the site's first rule for this is no nagging. The
   profile has held `settings.dailyGoalSec` (600) since its first
   version without anything showing it; it is left as it is, unread, and
   the goal lives in preferences of its own:
     preferences.dailyGoal          "off" | "minutes" | "words" | "runs"
     preferences.dailyGoalMinutes   how many of each, when chosen; a
     preferences.dailyGoalWords     kind's own, so a change of kind,
     preferences.dailyGoalRuns      from anywhere, never reads ten
                                    minutes as ten words
   Each syncs as any preference does (sync/merge.js).

   What counts is today's bucket of profile.daily (engine/session-
   recorder.js), which every saved run adds to (tests, quotes, lessons,
   drills, challenges, books, stories, speeches, Wikipedia, your texts),
   and the games' rounds, which games/shell.js adds as games, gameMs and
   gameChars. A word is five characters, as in wpm; a failed run is not
   saved and does not count. */

import { getActive } from "../profiles.js";
import { todayIso } from "../util/format.js";

export const GOAL_KINDS = ["off", "minutes", "words", "runs"];
export const GOAL_AMOUNTS = {
  minutes: [5, 10, 15, 20, 30, 45, 60, 90, 120],
  words: [250, 500, 1000, 2000, 3000, 5000, 10000],
  runs: [1, 3, 5, 10, 15, 20, 30],
};
export const GOAL_DEFAULT = { minutes: 10, words: 500, runs: 5 };
/* The preference that holds each kind's amount. */
export const AMOUNT_KEY = { minutes: "dailyGoalMinutes", words: "dailyGoalWords", runs: "dailyGoalRuns" };
const UNIT = { minutes: ["minute", "minutes"], words: ["word", "words"], runs: ["run", "runs"] };

const fmt = (n) => Math.floor(n).toLocaleString("en-US");
const unitOf = (kind, n) => UNIT[kind][Math.floor(n) === 1 ? 0 : 1];

/* The goal a profile has set, or null when it is off. */
export function goalOf(profile) {
  const p = (profile || getActive() || {}).preferences || {};
  const kind = GOAL_KINDS.includes(p.dailyGoal) ? p.dailyGoal : "off";
  if (kind === "off") return null;
  const n = Number(p[AMOUNT_KEY[kind]]);
  const amount = Number.isFinite(n) && n > 0 && n <= 100000 ? Math.round(n) : GOAL_DEFAULT[kind];
  return { kind, amount };
}

/* How much of each kind a day holds: { minutes, words, runs }. */
export function dayTotals(profile, day) {
  const p = profile || getActive() || {};
  const d = (p.daily && p.daily[day || todayIso()]) || {};
  const num = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0);
  return {
    minutes: (num(d.timeMs) + num(d.gameMs)) / 60000,
    words: (num(d.chars) + num(d.gameChars)) / 5,
    runs: num(d.sessions) + num(d.games),
  };
}

/* Time typed today, for the line under a run's time on the results
   card (release 91, board post 5): the tests' time only, as Stats counts
   time, so the two agree; games are left out. It reads the profile's
   day, which with accounts is the sum over every device in the account
   once a pull has brought theirs (sync/merge.js, daily), so the phone
   counts the desktop's typing too (release 248).
     "18 min today"   "1 h 5 min today"   "Under a minute today"
   Empty when today holds nothing. */
export function typedTodayText(profile, day) {
  const p = profile || getActive() || {};
  const d = (p.daily && p.daily[day || todayIso()]) || {};
  const ms = Number(d.timeMs);
  if (!Number.isFinite(ms) || ms <= 0) return "";
  const mins = Math.floor(ms / 60000);
  if (mins < 1) return "Under a minute today";
  const h = Math.floor(mins / 60);
  const parts = [];
  if (h) parts.push(`${fmt(h)} h`);
  if (mins % 60) parts.push(`${mins % 60} min`);
  return `${parts.join(" ")} today`;
}

/* Today against the goal: { kind, amount, done, met, share, text }, or
   null with no goal. `text` is the line every place shows:
     "Daily goal: 6 of 10 minutes today."
     "Daily goal met: 12 minutes today." */
export function goalToday(profile) {
  const g = goalOf(profile);
  if (!g) return null;
  const done = dayTotals(profile)[g.kind];
  const met = done >= g.amount;
  const text = met
    ? `Daily goal met: ${fmt(done)} ${unitOf(g.kind, done)} today.`
    : `Daily goal: ${fmt(done)} of ${fmt(g.amount)} ${unitOf(g.kind, g.amount)} today.`;
  return { ...g, done, met, share: Math.min(1, done / g.amount), text };
}

/* The words for a kind and an amount, for Settings: "10 minutes". */
export const amountText = (kind, n) => `${fmt(n)} ${unitOf(kind, n)}`;

/* The line on the practice page and Stats: its text, and a thin bar of
   how far today has come (its fill in --goal-share). Hidden with no
   goal. Kept in step with every save of the profile, so a run, a round
   or a change in Settings shows at once. */
export function mountGoalLine(el, { onPaint } = {}) {
  if (!el) return null;
  let raf = 0;
  const paint = () => {
    raf = 0;
    const g = goalToday();
    el.hidden = !g;
    if (!g) return;
    const text = el.querySelector("[data-goal-text]") || el;
    if (text.textContent !== g.text) text.textContent = g.text;
    el.style.setProperty("--goal-share", String(g.share));
    el.toggleAttribute("data-met", g.met);
    if (onPaint) onPaint(g);
  };
  paint();
  addEventListener("gt:profiles-saved", () => { if (!raf) raf = requestAnimationFrame(paint); });
  /* A page left open past midnight starts the new day's count. */
  addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") paint(); });
  return { paint };
}
