/* Pace (plans/games.md, section 5): one number, the typing speed a round
   is made for, which sets how hard a game is. Chosen before Start, held
   to the end: a round never changes with how well it is going.

   HOW A GAME USES IT
     1. In src/_data/games.js a mode says `pace: true`. Its start screen
        then has the stepper, and the shell keeps the choice.
     2. create(api, mode) reads api.pace, the round's pace in wpm (null in
        a mode without one). Make the round from it: a bar's length, the
        gap between words. keyMs(api.pace) is the time a typist at that
        pace has for one key.
     3. Points are the game's own times api.weight (1 in a mode without a
        pace), rounded once, so the HUD and the card agree and a harder
        pace pays.
     4. summary() returns won: true when the round was won. The shell then
        keeps the highest pace won, gameStats.byMode[key].topPace, counts
        a win at 70 or more in hardWins beside it, and the end card
        offers the next pace.
     5. A board bounds a score by the keys typed: multiply that bound by
        paceWeight(PACE.max) in games/game-boards.js, or it refuses honest
        rounds.

   A second and third thing on the end card, for every game:
     tip      summary() may return tip: "one sentence", what to try next.
              Without one the shell works it out (games/end-lines.js).
     api.lost(text)  a life, a heart or a word lost, and the word: marked
              on the strip, and counted for the tip.

   No imports that touch the page, so the gates read it in Node. */
import { isLine } from "../engine/run-counts.js";
import { keptOf, keysOf } from "./kept.js";

export const PACE = Object.freeze({ min: 15, max: 130, step: 5, start: 40 });
/* A win at this pace or more counts as a hard one (hardWins). */
export const HARD_PACE = 70;
/* The runs a first pace is taken from: the last ten, and at least three. */
const RUNS = 10, RUNS_LEAST = 3;

export function clampPace(n) {
  const v = Math.round(Number(n) / PACE.step) * PACE.step;
  return Number.isFinite(v) ? Math.max(PACE.min, Math.min(PACE.max, v)) : PACE.start;
}
export const nextPace = (n) => (clampPace(n) >= PACE.max ? null : clampPace(n) + PACE.step);
/* One key's time at a pace, five keys to a word. */
export const keyMs = (pace) => 60000 / (pace * 5);
/* What a point is worth: 1 at 40, and in step with the pace. */
export const paceWeight = (pace) => (pace == null ? 1 : clampPace(pace) / PACE.start);

/* Where a person starts: the middle of their recent runs, or 40. */
export function startPace(profile) {
  const runs = ((profile || {}).sessions || []).filter((s) => s && !s.suspect && !isLine(s) && Number(s.wpm) > 0 && s.at)
    .sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, RUNS).map((s) => Number(s.wpm)).sort((a, b) => a - b);
  return runs.length < RUNS_LEAST ? PACE.start : clampPace(runs[runs.length >> 1]);
}
/* The pace of a mode: the one chosen (preferences.gamePace, by the
   mode's key, or by that of a mode it took the place of), or where the
   person starts. */
export function paceOf(profile, mode) {
  const by = ((profile || {}).preferences || {}).gamePace || {}, kept = keysOf(mode).map((k) => by[k]).find((v) => typeof v === "number");
  return typeof kept === "number" && Number.isFinite(kept) ? clampPace(kept) : startPace(profile);
}
export const topPaceOf = (profile, mode) => Number(keptOf(profile, mode).topPace) || 0;
