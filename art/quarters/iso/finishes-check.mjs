/* Checks for design batch D9: node art/quarters/iso/finishes-check.mjs prints PASS or lists failures. */
import { WALLPAPERS, FLOORINGS, FINISH, finisher, kindOf, drawFinished } from "./finishes.mjs";

const fails = [];
const ids = [...WALLPAPERS, ...FLOORINGS].map((f) => f.id);
if (WALLPAPERS.length !== 8 || FLOORINGS.length !== 6) fails.push("expected 8 wallpapers and 6 floorings");
const look = (name, s) => {
  if (/NaN|undefined|Infinity/.test(s)) fails.push(`${name}: NaN or undefined in the drawing`);
  for (const m of s.matchAll(/\b(fill|stroke)="([^"]*)"/g)) { const v = m[2]; if (!(v === "none" || /^var\(--[\w-]+\)$/.test(v) || /^url\(#[\w-]+\)$/.test(v))) fails.push(`${name}: ${m[1]}="${v}" is not var(...), none or url(#...)`); }
  const refs = [...s.matchAll(/url\(#([\w-]+)\)|href="#([\w-]+)"/g)].map((m) => m[1] || m[2]), have = new Set([...s.matchAll(/\bid="([\w-]+)"/g)].map((m) => m[1]));
  for (const r of refs) if (!have.has(r)) fails.push(`${name}: reference to missing id ${r}`);
  if (/#[0-9a-fA-F]{3,8}\b/.test(s.replace(/href="#[^"]*"|url\(#[^)]*\)/g, ""))) fails.push(`${name}: a hex color`);
};
for (const id of ids) if (!FINISH[id]) fails.push(`${id}: no finish drawn`);
// each finish's defs, all four views, both axes and both tones
for (const id of ids) for (const view of [0, 1, 2, 3]) {
  const fr = finisher({ view, S: 32, W: 5, D: 4, pre: "t" });
  if (kindOf(id) === "wall") for (const a of ["x", "y"]) for (const lo of [false, true]) fr.fill(id, a, lo, 0, { x0: 0, y0: 0, x1: 5, y1: 4 }); else fr.fill(id, "f", false);
  const d = fr.defs();
  look(`${id} view ${view} defs`, d);
  }
// what a room carries: the drawing of each finish under 2 KB (the patterns on each plane are ~250 bytes), the Bungalow within 460 elements
// (400 until the kit grounded every thing, about 35 more for the shadows and occlusion bands, and ringed every thing for its outline, a group each)
for (const id of ids) { const c = finisher({ pre: "t" }).content(id); if (c.length >= 2048) fails.push(`${id}: drawing ${c.length} bytes (limit 2048)`); }
for (const [w, f] of [["wall-whitewash", "floor-planks"], ["wall-bamboo", "floor-reed"], ["wall-palms", "floor-tile"], ["wall-maps", "floor-check"], ["wall-ticking", "floor-flag"], ["wall-camo", "floor-herring"], ["wall-planks", "floor-planks"], ["wall-stone", "floor-flag"]]) for (const view of [0, 1, 2, 3]) {
  const name = `bungalow ${w} ${f} view ${view}`, r = drawFinished("bungalow", { view, wall: w, floor: f });
  look(name, r.svg);
  for (const pat of r.defs.match(/<pattern[\s\S]*?<\/pattern>/g) || []) if (pat.length >= 420) fails.push(`${name}: a pattern is ${pat.length} bytes`);
  if (r.total > 460) fails.push(`${name}: ${r.total} elements (limit 460)`);
  if (r.svg !== drawFinished("bungalow", { view, wall: w, floor: f }).svg) fails.push(`${name}: drawing differs between two draws`);
}
console.log(fails.length ? "FAIL\n" + [...new Set(fails)].join("\n") : "PASS");
process.exit(fails.length ? 1 : 0);
