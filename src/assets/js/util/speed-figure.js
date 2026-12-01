/* The one rounding of a speed shown on the site (release 257; the
   owner, December 1, 2026: "Show exact speeds to two decimal places").

   A speed is taken exact, converted to the person's unit, and rounded
   once, here: to two decimal places, or to a whole number with
   Settings > After a run > Show decimals off. util/speed-unit.js
   converts and calls this for every speed a page shows; this file has
   no imports, so the account service's shared files can use it too.
   lib/og/speed-figure.js is its copy for the link-preview cards, which
   cannot reach this folder; check-speed-units holds the two the same,
   letter for letter, and scans the source so that no speed is rounded
   by hand anywhere else. */

const group = (t) => t.replace(/^(\d+)/, (m) => m.replace(/\B(?=(\d{3})+(?!\d))/g, ","));
/* The steps of 10^-places in a value, before rounding. The 1e6 step
   keeps 54.3 x 5 from landing a hair under 271.5, and 39.465 from
   reading 39.46. */
const steps = (v, places) => Math.round((Number(v) || 0) * Math.pow(10, places) * 1e6) / 1e6;
const asText = (n, places) => group((n / Math.pow(10, places)).toFixed(places));
const placesOf = (places) => (places === 0 ? 0 : Math.max(0, Math.min(4, Math.floor(places) || 0)));

/* A value already in its unit, rounded once to `places` (2, or 0 with
   Show decimals off), as text, with commas between the thousands:
   "39.47", "2,368.20", "39". */
export function speedFigure(value, places = 2) {
  const q = placesOf(places);
  return asText(Math.round(steps(value, q)), q);
}
/* The same, rounded down, never up: for a speed beside a threshold or
   a goal it has not reached (release 243). */
export function speedFigureDown(value, places = 2) {
  const q = placesOf(places);
  return asText(Math.floor(steps(value, q) + 1e-9), q);
}
/* A speed in wpm as text with its unit, rounded once: "39.47 wpm". For
   the files that know no unit but wpm (the account service's shared
   files, a default before a page passes its own). */
export const wpmText = (wpm, places = 2) => `${speedFigure(wpm, places)} wpm`;
