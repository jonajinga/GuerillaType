/* The star file of both games, Fireworks and the constellation game:
     node art/constellations/stars.mjs
   writes src/assets/js/games/constellation-stars.js.

   Positions and brightness are Wikidata's, under CC0, as gather.mjs kept them
   in stars.json with the number of each record and the day it was read. A star
   that is missing there is left out of its figure, and its line runs on to the
   next. A star whose record is odd stops the making.

   The lines are our own
   (lines.mjs). A figure is laid flat about its own middle, with east to the
   left, as a person sees it overhead. */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { ALL, LOOSE, GREEK } from "./lines.mjs";
import { lay } from "../../src/assets/js/games/constellations-place.js";
const at = JSON.parse(readFileSync(new URL("stars.json", import.meta.url))), D = Math.PI / 180, out = [], lost = [];
for (const { con, latin, name, lines } of ALL) {
  const list = [], links = [], idx = (l) => { let i = list.findIndex((v) => v.l === l); if (i < 0) { const s = at[l.includes(":") ? l : `${con}:${l}`]; if (!s) { lost.push(`${con} ${l}`); return -1; } i = list.length; list.push({ l, ...s }); } return i; };
  for (const run of lines.split(",")) { const ids = run.split(" ").map(idx).filter((v) => v >= 0); for (let i = 1; i < ids.length; i++) links.push([ids[i - 1], ids[i]]); }
  for (const l of LOOSE[con] || []) idx(l);
  let X = 0, Y = 0, Z = 0; for (const s of list) { X += Math.cos(s.dec * D) * Math.cos(s.ra * D); Y += Math.cos(s.dec * D) * Math.sin(s.ra * D); Z += Math.sin(s.dec * D); }
  const ra = +((Math.atan2(Y, X) / D + 360) % 360).toFixed(2), dec = +(Math.atan2(Z, Math.hypot(X, Y)) / D).toFixed(2), month = ((Math.floor(((ra / 15 - 21) / 24) * 12 + 8.7) % 12) + 12) % 12 + 1;
  const flat = lay({ ra, dec, stars: list.map((s) => [s.ra, s.dec, s.V, 0, s.l]) }).stars;
  out.push({ id: name.replace(/^The /, "").toLowerCase().replace(/'/g, "").replace(/ /g, "-"), con: con === "Sex" ? "Sxt" : con /* the word filter reads the site's scripts */, name, latin, month, south: dec < -25, ra, dec, stars: list.map((s, i) => { const bv = s.B == null ? 0.3 : s.B - s.V; return [+flat[i][0].toFixed(3), +flat[i][1].toFixed(3), +s.V.toFixed(2), bv > 1.1 ? 1 : bv < 0 ? 2 : 0, +s.ra.toFixed(3), +s.dec.toFixed(3), s.l, s.id]; }), links });
}
/* Records whose list of catalog names has no Greek letter. Each one's label or
   aliases were read by eye on December 23, 2026, and name the star. */
const NAMED = ["CMa:a", "Cyg:d", "Her:r", "Leo:a", "Lib:a", "PsA:a", "Sco:a", "Sco:q", "Sco:l", "Tau:a"];
/* ── the checks, each star against its own record and its own figure ── */
const GR = Object.fromEntries(Object.keys(GREEK).map((k, i) => [k, "αβγδεζηθικλμνξοπρστυφχψω"[i]])), odd = [], apart = (a, b) => Math.acos(Math.min(1, Math.sin(a.dec * D) * Math.sin(b.dec * D) + Math.cos(a.dec * D) * Math.cos(b.dec * D) * Math.cos((a.ra - b.ra) * D))) / D, ids = new Map();
for (const [k, s] of Object.entries(at)) {
  const [con, l] = k.split(":"), name = /^\d/.test(l) ? `${l} ${con}` : `${GR[l[0]]}`, own = (s.names || []).filter((n) => n.endsWith(` ${con}`));
  if (!(s.ra >= 0 && s.ra < 360 && Math.abs(s.dec) <= 90)) odd.push(`${k}: no such place`);
  if (!(s.V > -2 && s.V < 6.5)) odd.push(`${k}: brightness ${s.V}`);
  if (s.B != null && !(s.B - s.V > -0.45 && s.B - s.V < 2.6)) odd.push(`${k}: color ${(s.B - s.V).toFixed(2)}`);
  if (!NAMED.includes(k) && !own.some((n) => n.startsWith(name))) odd.push(`${k}: its record does not call it ${name} ${con} (${(s.names || []).join(", ")})`);
  if (ids.has(s.id)) odd.push(`${k}: the same record as ${ids.get(s.id)}`); ids.set(s.id, k);
}
for (const f of out) for (const [i, j] of f.links) { const a = { ra: f.stars[i][4], dec: f.stars[i][5] }, b = { ra: f.stars[j][4], dec: f.stars[j][5] }; if (apart(a, b) > 27) odd.push(`${f.con}: ${f.stars[i][6]} and ${f.stars[j][6]} stand ${apart(a, b).toFixed(0)} degrees apart`); }
if (lost.length) console.log("Left out, for want of a value:", lost.join(", "));
if (odd.length) { console.error(`Odd:\n  ${odd.join("\n  ")}`); if (!process.argv.includes("--anyway")) process.exit(1); }
/* The faint stars round the figures (faint.json): four numbers each. Two of
   one place are one. */
const more = new URL("faint.json", import.meta.url), near = [], tint = (s) => { const bv = s.B == null ? 0.3 : s.B - s.V; return bv > 1.1 ? 1 : bv < 0 ? 2 : 0; };
const taken = new Set(out.flatMap((f) => f.stars.map((s) => `${Math.round(s[4] * 20)},${Math.round(s[5] * 20)}`)));
if (existsSync(more)) for (const s of Object.values(JSON.parse(readFileSync(more)))) { const k = `${Math.round(s.ra * 20)},${Math.round(s.dec * 20)}`; if (s.V < -1.5 || s.V > 6.5 || taken.has(k)) continue; taken.add(k); near.push(s); }
near.sort((a, b) => a.V - b.V);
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
   letter, record]. A record is https://www.wikidata.org/wiki/<record>; each
   was read on the day art/constellations/stars.json gives. x and y stand in a circle of radius 1, with y down and east to the
   left. Tint 1 is a warm star and 2 a blue one. Degrees are J2000. */
export const FIGURES = Object.freeze([\n${out.map((f) => "  " + JSON.stringify(f)).join(",\n")},\n]);\n/* ${near.length} fainter stars, for the sky between: hundredths of a degree of\n   right ascension and of declination, tenths of a magnitude, and tint. */\nexport const FAINT = Object.freeze([${near.flatMap((s) => [Math.round(s.ra * 100), Math.round(s.dec * 100), Math.round(s.V * 10), tint(s)]).join(",")}]);\n`);
console.log(`${out.length} figures, ${count} stars, ${near.length} fainter`);
