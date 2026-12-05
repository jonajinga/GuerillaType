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
  if (kindOf(id) === "wall") for (const a of ["x", "y"]) for (const lo of [false, true]) fr.fill(id, a, lo); else fr.fill(id, "f", false);
  const d = fr.defs();
  look(`${id} view ${view} defs`, d);
  if (d.length >= 2048 && kindOf(id) === "floor") fails.push(`${id} view ${view}: defs ${d.length} bytes (limit 2048)`);
}
// what a room carries: one finish alone, the patterns it really uses, under 2 KB; the Bungalow within 400 elements
for (const [w, f] of [["wall-whitewash", "floor-planks"], ["wall-bamboo", "floor-reed"], ["wall-palms", "floor-tile"], ["wall-maps", "floor-check"], ["wall-ticking", "floor-flag"], ["wall-camo", "floor-herring"], ["wall-planks", "floor-planks"], ["wall-stone", "floor-flag"]]) for (const view of [0, 1, 2, 3]) {
  const name = `bungalow ${w} ${f} view ${view}`, r = drawFinished("bungalow", { view, wall: w, floor: f });
  look(name, r.svg);
  const dw = drawFinished("bungalow", { view, wall: w }).defs, df = drawFinished("bungalow", { view, floor: f }).defs;
  if (dw.length >= 2048) fails.push(`${w} view ${view}: defs ${dw.length} bytes in a room (limit 2048)`);
  if (df.length >= 2048) fails.push(`${f} view ${view}: defs ${df.length} bytes in a room (limit 2048)`);
  if (r.total > 400) fails.push(`${name}: ${r.total} elements (limit 400)`);
  if (r.svg !== drawFinished("bungalow", { view, wall: w, floor: f }).svg) fails.push(`${name}: drawing differs between two draws`);
}
console.log(fails.length ? "FAIL\n" + [...new Set(fails)].join("\n") : "PASS");
process.exit(fails.length ? 1 : 0);
