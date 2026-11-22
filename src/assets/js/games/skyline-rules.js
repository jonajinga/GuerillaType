/* Skyline Guard's rules (games/skyline.js, release 127), kept apart from
   the drawing so the gate can check them in Node.

   No imports that touch the page: plain functions of waves, words and
   places. */

/* Six cities in a row along the ground, three on each side of the
   launcher in the middle. */
export const CITIES = 6;
export const SPRINT_MS = 120000;
/* Classic: every third wave cleared brings back one city that is down.
   Sprint: a city that is down comes back on its own after REBUILD_MS. */
export const BONUS_EVERY = 3;
export const REBUILD_MS = 10000;
/* The quiet between one wave and the next. */
export const WAVE_REST_MS = 2000;

/* Difficulty is a function of the wave alone, never of how well you
   play. Wave 1 sends 8 words; each wave sends two more than the last,
   with longer words every two waves, a shorter gap between them, and a
   shorter fall. */
export const waveSize = (n) => 6 + 2 * Math.max(1, n);
export const LENGTHS = [[3, 5], [3, 6], [4, 7], [4, 8], [5, 9]];
export const lengths = (n) => LENGTHS[Math.min(LENGTHS.length - 1, Math.floor((Math.max(1, n) - 1) / 2))];
export const fallMs = (n) => Math.max(5000, 12000 - (Math.max(1, n) - 1) * 900);
export const gapMs = (n) => Math.max(700, 2200 - (Math.max(1, n) - 1) * 150);
/* How many words fall at once: few on a phone, where each has to be
   read from a narrow screen. */
export const maxOnScreen = (w) => (w < 480 ? 3 : w < 900 ? 4 : 5);

/* The combo multiplier the other games use: wide tiers, so one slip
   does not undo a run. */
export function multiplier(combo) {
  if (combo >= 20) return 3;
  if (combo >= 10) return 2;
  if (combo >= 5) return 1.5;
  return 1;
}
export const points = (word, combo) => Math.round(10 * [...word].length * multiplier(combo));

/* The places along the ground, as fractions of the stage's width: the
   ground is cut into CITIES + 1 equal slots, and the middle one is the
   launcher's. */
export function slotX(i) {
  const half = CITIES / 2;
  const slot = i < half ? i : i + 1;
  return (slot + 0.5) / (CITIES + 1);
}
export const launcherX = () => (CITIES / 2 + 0.5) / (CITIES + 1);

/* The city a new word falls on: one that is standing, and the one with
   the fewest words already falling on it, so the pressure spreads; any
   city when none stands (Sprint, while they are rebuilt). `rand` picks
   among equals. */
export function pickCity(standing, aimed, rand = Math.random) {
  const all = Array.from({ length: CITIES }, (_, i) => i);
  const up = all.filter((i) => standing[i]);
  const pool = up.length ? up : all;
  const load = (i) => aimed.filter((c) => c === i).length;
  const least = Math.min(...pool.map(load));
  const best = pool.filter((i) => load(i) === least);
  return best[Math.floor(rand() * best.length) % best.length];
}

/* Where a word starts across the top: near its city, never off the
   stage, so its fall slants a little and stays readable. */
export function startX(city, rand = Math.random) {
  const x = slotX(city) + (rand() - 0.5) * 0.3;
  return Math.max(0.06, Math.min(0.94, x));
}

/* With reduced motion a word moves in steps: its place is drawn at the
   last of STEPS marks it has passed, so nothing glides. */
export const STEPS = 12;
export const stepped = (p) => Math.floor(Math.min(1, Math.max(0, p)) * STEPS) / STEPS;
