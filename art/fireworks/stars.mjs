/* The constellations of the Fireworks game, from the true sky.
     node art/fireworks/stars.mjs <folder of stars.6.json and starnames.json>
   writes src/assets/js/games/fireworks-stars.js.

   Positions (J2000) and brightness are the measurements of the Hipparcos
   Catalogue (ESA, 1997), read from any table that keeps them by Hipparcos
   number. The lines are chosen here, after the old figures, by each star's
   Greek letter. A figure is laid flat about its own middle, with east to
   the left, as it stands overhead. */
import { readFileSync, writeFileSync } from "node:fs";
const dir = process.argv[2], stars = JSON.parse(readFileSync(`${dir}/stars.6.json`)).features, names = JSON.parse(readFileSync(`${dir}/starnames.json`));
const G = { a: "α", b: "β", g: "γ", d: "δ", e: "ε", z: "ζ", h: "η", q: "θ", i: "ι", k: "κ", l: "λ", m: "μ", n: "ν", x: "ξ", o: "ο", p: "π", r: "ρ", s: "σ", t: "τ", u: "υ", f: "φ", c: "χ", y: "ψ", w: "ω" };
/* id, name, constellation, lines as runs of letters; "And:a" is a star of another. */
const FIGURES = [
  ["orion", "Orion", "Ori", "l a z k b d g l|a g|d e z"], ["great-bear", "The Great Bear", "UMa", "h z e d g b a d|a o u b|u q i|q k|g c y l|y m|c n"], ["cassiopeia", "Cassiopeia", "Cas", "b a g d e"],
  ["swan", "The Swan", "Cyg", "a g h b|k i d g e z"], ["lion", "The Lion", "Leo", "e m z g h a q b d g|d q"], ["scorpion", "The Scorpion", "Sco", "b d p|d s a t e m z h q i k l"],
  ["bull", "The Bull", "Tau", "b e d g a z|g l"], ["twins", "The Twins", "Gem", "a t e m h|t i b|b u d z g|d l"], ["lyre", "The Lyre", "Lyr", "a z b g d z|a e"], ["eagle", "The Eagle", "Aql", "g a b|a d z g|d l|d h q"],
  ["pegasus", "Pegasus", "Peg", "And:a b a g And:a|a z q e|b h"], ["southern-cross", "The Southern Cross", "Cru", "a g|b d"], ["crane", "The Crane", "Gru", "g l d b e z|d a b"], ["phoenix", "The Phoenix", "Phe", "a b g d z b e a"],
  ["little-bear", "The Little Bear", "UMi", "a d e z b g h z"], ["northern-crown", "The Northern Crown", "CrB", "q b a g d e i"], ["dolphin", "The Dolphin", "Del", "e b a g d b"], ["great-dog", "The Great Dog", "CMa", "b a o d h|d e|a i g"],
  ["archer", "The Archer", "Sgr", "g d e z t s f l d|f d|f z|g e"], ["herdsman", "The Herdsman", "Boo", "a e d b g r a h"], ["centaur", "The Centaur", "Cen", "a b e z m n q|z g d p|h n i"], ["southern-triangle", "The Southern Triangle", "TrA", "a b g a"],
];
const at = new Map(stars.map((s) => [String(s.id), { ra: s.geometry.coordinates[0], dec: s.geometry.coordinates[1], mag: +s.properties.mag, bv: +s.properties.bv }]));
const by = new Map();
for (const [hip, n] of Object.entries(names)) { const s = at.get(hip); if (!s) continue; const con = n.c || n.con, letter = String(n.bayer || n.desig || "").trim(); if (!letter || !con) continue; const k = `${con}:${[...letter][0]}`, was = by.get(k); if (!was || s.mag < was.mag) by.set(k, { ...s, hip }); }
const find = (con, l) => { const [c, q] = l.includes(":") ? l.split(":") : [con, l]; const s = by.get(`${c}:${G[q]}`); if (!s) throw new Error(`no star ${l} in ${con}`); return s; };
const D = Math.PI / 180, out = [];
for (const [id, name, con, runs] of FIGURES) {
  const list = [], links = [], idx = (l) => { let i = list.findIndex((v) => v.l === l); if (i < 0) { i = list.length; list.push({ l, ...find(con, l) }); } return i; };
  for (const run of runs.split("|")) { const ids = run.split(" ").map(idx); for (let i = 1; i < ids.length; i++) links.push([ids[i - 1], ids[i]]); }
  let X = 0, Y = 0, Z = 0; for (const s of list) { X += Math.cos(s.dec * D) * Math.cos(s.ra * D); Y += Math.cos(s.dec * D) * Math.sin(s.ra * D); Z += Math.sin(s.dec * D); }
  const ra0 = Math.atan2(Y, X), de0 = Math.atan2(Z, Math.hypot(X, Y));
  let pts = list.map((s) => { const a = s.ra * D - ra0, d = s.dec * D, k = 2 / (1 + Math.sin(de0) * Math.sin(d) + Math.cos(de0) * Math.cos(d) * Math.cos(a)); return [-k * Math.cos(d) * Math.sin(a), -k * (Math.cos(de0) * Math.sin(d) - Math.sin(de0) * Math.cos(d) * Math.cos(a))]; });
  const cx = (Math.min(...pts.map((p) => p[0])) + Math.max(...pts.map((p) => p[0]))) / 2, cy = (Math.min(...pts.map((p) => p[1])) + Math.max(...pts.map((p) => p[1]))) / 2, far = Math.max(...pts.map((p) => Math.hypot(p[0] - cx, p[1] - cy)));
  /* The month in whose evenings, at nine, it stands highest. */
  const hours = (((ra0 / D) + 360) % 360) / 15, month = ((Math.floor(((hours - 21) / 24) * 12 + 8.7) % 12) + 12) % 12 + 1;
  out.push({ id, name, month, south: de0 / D < -25, stars: pts.map((p, i) => [+((p[0] - cx) / far).toFixed(3), +((p[1] - cy) / far).toFixed(3), +list[i].mag.toFixed(2), list[i].bv > 1.1 ? 1 : list[i].bv < 0 ? 2 : 0]), links });
}
writeFileSync(new URL("../../src/assets/js/games/fireworks-stars.js", import.meta.url), `/* Made by art/fireworks/stars.mjs: do not edit. The constellations by the
   measured places and brightness of their stars (Hipparcos Catalogue, ESA,
   1997). A star is [x, y, magnitude, tint], in a circle of radius 1, y
   down; tint 1 is a warm star and 2 a blue one. \`month\` is when it stands
   highest at nine in the evening. */
export const FIGURES = Object.freeze([\n${out.map((f) => "  " + JSON.stringify(f)).join(",\n")},\n]);\n`);
console.log(out.map((f) => `${f.name} ${f.stars.length} stars, month ${f.month}${f.south ? ", south" : ""}`).join("\n"));
