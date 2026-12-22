/* The one line under the speed on the results card: whether the run was
   good, for this person. Exactly one of

     - a new personal best, and what it beat;
     - how far the run was from your usual speed, under it or over it;
     - "About your usual", within two percent of it, since half of all
       runs fall a hair below the middle and that says nothing;

   or nothing, until there are runs enough to compare. In neutral ink: a
   slower run is not a wrong one, so nothing here is red.

   A gap is worked out from the two figures as the card shows them, so the
   reader's own subtraction agrees with it. Pure: figures in, words out. */

import { speedFigure, speedValue, speedUnitOf, speedPlaces } from "./speed-unit.js";

export const ABOUT = 0.02;

/* The middle of a list: what "usual" means everywhere on the card, so one
   bad day does not move it. */
export function middleOf(list) {
  const a = list.slice().sort((x, y) => x - y), m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

/* The gap between two speeds, in the unit, from their shown figures. */
export function shownGap(a, b, unit, places = speedPlaces()) {
  const n = (v) => Number(speedValue(v, unit, places).replace(/,/g, ""));
  return Math.abs(n(a) - n(b));
}
const gapWords = (gap, unit, places) => `${speedFigure(gap, places)} ${speedUnitOf(unit)}`;

/* "11.62 wpm faster than your old best, 80.55 wpm", in its parts; null for
   a first best, or a gain too small to show. */
export function gainOver(now, best, unit, places = speedPlaces()) {
  if (!(best > 0) || !(now > best)) return null;
  const gap = shownGap(now, best, unit, places);
  return gap > 0 ? { gap: gapWords(gap, unit, places), rest: `faster than your old best, ${speedValue(best, unit, places)} ${speedUnitOf(unit)}` } : null;
}

/* "16.40 wpm under your usual, 78.84 wpm", in its parts, or "About your
   usual". */
export function againstUsual(now, usual, unit, places = speedPlaces()) {
  if (!(usual > 0) || !(now >= 0)) return null;
  const gap = shownGap(now, usual, unit, places);
  if (Math.abs(now - usual) <= ABOUT * usual || !(gap > 0)) return { side: "about", gap: "", rest: "About your usual" };
  const side = now > usual ? "over" : "under";
  return { side, gap: gapWords(gap, unit, places), rest: `${side} your usual, ${speedValue(usual, unit, places)} ${speedUnitOf(unit)}` };
}
