/* A time to the thousandth, wherever two people are compared (release RR1,
   plans/race-results.md, section 2; the owner, December 22, 2026: "0:06.802").

   Minutes, seconds and thousandths of a whole number of milliseconds, which
   is what the service keeps: the sum of the gaps between a run's keys, as
   the racer's browser recorded them. Nothing is rounded here, since the
   figure is whole already. What a thousandth is worth is said once, in the
   guide ("How time is measured").

   Everywhere else a time stays round ("38s", "1:02"): this is for races,
   duels, ranked results and the replay's clock. Pure, with no imports, so
   the account service can use it too. */

const whole = (ms) => Math.max(0, Math.round(Number(ms) || 0));
const pad = (n, w) => String(n).padStart(w, "0");

/* 6802 -> "0:06.802"; 62145 -> "1:02.145". */
export function exactTime(ms) {
  const t = whole(ms);
  return `${Math.floor(t / 60_000)}:${pad(Math.floor(t / 1000) % 60, 2)}.${pad(t % 1000, 3)}`;
}
/* A clock that is moving, to the tenth and never ahead: "0:09.4". */
export function tenthTime(ms) {
  const t = whole(ms);
  return `${Math.floor(t / 60_000)}:${pad(Math.floor(t / 1000) % 60, 2)}.${Math.floor((t % 1000) / 100)}`;
}
/* As a screen reader says it: "18.214 seconds", "1 minute 2.145 seconds". */
export function spokenTime(ms) {
  const t = whole(ms);
  const m = Math.floor(t / 60_000);
  const s = `${Math.floor(t / 1000) % 60}.${pad(t % 1000, 3)} seconds`;
  return m ? `${m} ${m === 1 ? "minute" : "minutes"} ${s}` : s;
}
/* A gap inside a sentence: "0.318 s". */
export const gapTime = (ms) => { const t = whole(ms); return `${Math.floor(t / 1000)}.${pad(t % 1000, 3)} s`; };
