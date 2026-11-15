/* The rating, seasons and tiers (release 37; plans/boards.md, Q6 to Q10).

   One file for the browser and the account service, so both work a
   rating out the same way. Only the account service's numbers count: it
   replays every run it rates (workers/api/src/lb/routes.ts).

   - Rated runs (Q6): quotes and passages only. That is the three quote
     boards by length, a quote's own board, the weekly challenge and the
     text of the year. Timed tests, word counts, the daily text and code
     are not rated.
   - A run's points are its net speed, in wpm, as the board measured it.
   - A season is a calendar quarter ("2026-Q4"), as on the boards (L3).
   - Your rating for a season is the average of your best run on each of
     your ten best texts that season. A text you have not typed counts as
     nothing, so ten different texts are needed for a full rating, and
     one lucky run cannot carry it.
   - Tiers (Q8, Q9) are reached by fixed points, the same every season. */

import { boardSpec, isQuoteBoard, periodOf } from "./ranked.js";

/* The tests whose runs are rated. A quote's own board ("q-...") is rated
   too (isQuoteBoard). */
export const RATED_TESTS = Object.freeze(["quote-short", "quote-medium", "quote-long", "weekly", "year"]);

export function isRatedBoard(board) {
  if (isQuoteBoard(board)) return true;
  const spec = boardSpec(board);
  return !!spec && RATED_TESTS.includes(spec.id);
}

/* How many texts make a full rating. */
export const RATING_TEXTS = 10;

/* The tiers, lowest first, and the rating each begins at. Bronze is any
   rated run in the season; Silver to Diamond begin where the speed
   challenges' tiers do (engine/catalog.js), so Diamond is world class
   (owner, 15 November 2026). */
export const TIERS = Object.freeze([
  Object.freeze({ id: "bronze", name: "Bronze", points: 0 }),
  Object.freeze({ id: "silver", name: "Silver", points: 70 }),
  Object.freeze({ id: "gold", name: "Gold", points: 90 }),
  Object.freeze({ id: "platinum", name: "Platinum", points: 110 }),
  Object.freeze({ id: "diamond", name: "Diamond", points: 130 }),
]);

const round1 = (n) => Math.round(n * 10) / 10;

/* A run's points: its net speed, to a tenth. */
export function runPoints(run) {
  const wpm = Number(run && run.wpm);
  return Number.isFinite(wpm) && wpm > 0 ? round1(wpm) : 0;
}

/* The rating from a season's points, one number per text (any order). */
export function ratingOf(points) {
  const best = (points || []).filter((p) => Number.isFinite(p) && p > 0).sort((a, b) => b - a).slice(0, RATING_TEXTS);
  if (!best.length) return 0;
  return round1(best.reduce((s, p) => s + p, 0) / RATING_TEXTS);
}

/* The tier a rating reaches, or null before any rated run. */
export function tierOf(rating, texts = 1) {
  if (!texts || !(rating > 0)) return null;
  let t = TIERS[0];
  for (const x of TIERS) if (rating >= x.points) t = x;
  return t;
}

/* The tier after this one, or null at the top. */
export function nextTier(tier) {
  if (!tier) return TIERS[0];
  const i = TIERS.findIndex((t) => t.id === tier.id);
  return i >= 0 && i < TIERS.length - 1 ? TIERS[i + 1] : null;
}

/* The season a time falls in: a calendar quarter, UTC. */
export const seasonOf = (ms) => periodOf("season", ms);
export const isSeason = (s) => typeof s === "string" && /^\d{4}-Q[1-4]$/.test(s);

/* The key one text is kept under: the same quote counts once, whichever
   board it was typed on. FNV-1a, 32 bit, of the words. */
export function textKey(text) {
  let h = 0x811c9dc5;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return "t" + (h >>> 0).toString(16).padStart(8, "0");
}
