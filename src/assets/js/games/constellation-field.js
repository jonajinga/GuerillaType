/* The sky as Star by Star reads it, from the star file both games share. A
   star here is [right ascension, declination, magnitude, tint, letter].
   FIELD is every star there is a record of, those of every figure and the
   fainter ones between, four numbers each (hundredths of a degree, tenths
   of a magnitude, tint). No star is made up. */
import { FIGURES as SHARED, FAINT } from "./constellation-stars.js";
export const FIGURES = SHARED.map((f) => ({ ...f, stars: f.stars.map(([, , mag, tint, ra, dec, letter]) => [ra, dec, mag, tint, letter]) }));
export const FIGURE = Object.fromEntries(FIGURES.map((f) => [f.con, f]));
const once = new Map(FIGURES.flatMap((f) => f.stars.map((s) => [`${s[0]},${s[1]}`, s])));
export const FIELD = [...[...once.values()].flatMap(([ra, dec, mag, tint]) => [Math.round(ra * 100), Math.round(dec * 100), Math.round(mag * 10), tint]), ...FAINT];
