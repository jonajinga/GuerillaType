/* The one rounding of a speed shown (release 257), for the link
   previews and the cards drawn from a shared run: the copy of
   src/assets/js/util/speed-figure.js that lib/og can reach, since this
   folder is served on its own at /assets/js/og/ and run by the Pages
   functions. check-speed-units holds the two the same, letter for
   letter, from "const group" to the end; change both together. */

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
