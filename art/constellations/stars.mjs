/* The star file of both games, Fireworks and the constellation game:
     node art/constellations/stars.mjs <stars.json, from gather.mjs>
   writes src/assets/js/games/constellation-stars.js.

   Positions and brightness are Wikidata's, under CC0. The lines are our own
   (lines.mjs). A figure is laid flat about its own middle, with east to the
   left, as a person sees it overhead. */
import { readFileSync, writeFileSync } from "node:fs";
import { ALL, LOOSE } from "./lines.mjs";
import { lay } from "./page/place.js";
const at = JSON.parse(readFileSync(process.argv[2])), D = Math.PI / 180, out = [], lost = [];
for (const { con, latin, name, lines } of ALL) {
  const list = [], links = [], idx = (l) => { let i = list.findIndex((v) => v.l === l); if (i < 0) { const s = at[l.includes(":") ? l : `${con}:${l}`]; if (!s) { lost.push(`${con} ${l}`); return -1; } i = list.length; list.push({ l, ...s }); } return i; };
  for (const run of lines.split(",")) { const ids = run.split(" ").map(idx); if (ids.includes(-1)) continue; for (let i = 1; i < ids.length; i++) links.push([ids[i - 1], ids[i]]); }
  for (const l of LOOSE[con] || []) idx(l);
  let X = 0, Y = 0, Z = 0; for (const s of list) { X += Math.cos(s.dec * D) * Math.cos(s.ra * D); Y += Math.cos(s.dec * D) * Math.sin(s.ra * D); Z += Math.sin(s.dec * D); }
  const ra = +((Math.atan2(Y, X) / D + 360) % 360).toFixed(2), dec = +(Math.atan2(Z, Math.hypot(X, Y)) / D).toFixed(2), month = ((Math.floor(((ra / 15 - 21) / 24) * 12 + 8.7) % 12) + 12) % 12 + 1;
  const flat = lay({ ra, dec, stars: list.map((s) => [s.ra, s.dec, s.V, 0, s.l]) }).stars;
  out.push({ id: name.replace(/^The /, "").toLowerCase().replace(/'/g, "").replace(/ /g, "-"), con, name, latin, month, south: dec < -25, ra, dec, stars: list.map((s, i) => { const bv = s.B == null ? 0.3 : s.B - s.V; return [+flat[i][0].toFixed(3), +flat[i][1].toFixed(3), +s.V.toFixed(2), bv > 1.1 ? 1 : bv < 0 ? 2 : 0, +s.ra.toFixed(3), +s.dec.toFixed(3), s.l]; }), links });
}
if (lost.length) { console.error("No such star:", lost.join(", ")); process.exit(1); }
const count = new Set(out.flatMap((f) => f.stars.map((s) => `${s[4]},${s[5]}`))).size;
writeFileSync(new URL("../../src/assets/js/games/constellation-stars.js", import.meta.url), `/* Made by art/constellations/stars.mjs: do not edit. The 88 constellations
   by the true places and brightness of ${count} stars.

   SOURCE: Wikidata's records of the stars, read on December 23, 2026. Its
   structured data is under CC0, which allows any use:
   https://www.wikidata.org/wiki/Wikidata:Copyright, read the same day. The
   lines between the stars are our own choice (art/constellations/lines.mjs).

   A figure: \`id\`, \`con\` its short name, \`name\`, \`latin\`, \`month\` when it
   stands highest at nine in the evening, \`south\` when its middle is more than
   25 degrees south, \`ra\` and \`dec\` its middle, \`links\` pairs of its stars,
   and \`stars\`, each [x, y, magnitude, tint, right ascension, declination,
   letter]. x and y stand in a circle of radius 1, with y down and east to the
   left. Tint 1 is a warm star and 2 a blue one. Degrees are J2000. */
export const FIGURES = Object.freeze([\n${out.map((f) => "  " + JSON.stringify(f)).join(",\n")},\n]);\n`);
console.log(`${out.length} figures, ${count} stars`);
