/* The sky as the sketch reads it, from the star file of both games. A star
   here is [right ascension, declination, magnitude, tint, letter]. FIELD is
   every star of every figure, four numbers each (hundredths of a degree,
   tenths of a magnitude, tint): what stands round a figure is its true
   neighbors, and no star is made up. */
import { FIGURES as SHARED } from "../../../src/assets/js/games/constellation-stars.js";
export const FIGURES = SHARED.map((f) => ({ ...f, stars: f.stars.map(([, , mag, tint, ra, dec, letter]) => [ra, dec, mag, tint, letter]) }));
const once = new Map(FIGURES.flatMap((f) => f.stars.map((s) => [`${s[0]},${s[1]}`, s])));
export const FIELD = [...once.values()].flatMap(([ra, dec, mag, tint]) => [Math.round(ra * 100), Math.round(dec * 100), Math.round(mag * 10), tint]);
