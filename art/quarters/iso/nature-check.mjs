/* Checks for the nature kit: node art/quarters/iso/nature-check.mjs
   No NaN or undefined, every fill and stroke a var(...) or none, each kind under its byte budget,
   deterministic output, every kind in all four views, light from the upper left in every view
   (the kit's tone variables only, so the sides of a tone never swap), and the lo/base/hi variables exist. */
import { VARS } from "../kit.mjs";
import { KINDS, make } from "./nature.mjs";

const seen = new Set(), fails = [];
const fail = (m) => { const key = m.replace(/ view \d/, ""); if (!seen.has(key)) { seen.add(key); fails.push(m); } };
const sizes = [];
for (const k of KINDS) {
  const per = [];
  for (let view = 0; view < 4; view++) {
    const sc = { W: 10, D: 10, S: 32, ox: 0, oy: 0 };
    const r = make(k, 5, 5, view, { scene: sc, seed: 3 }), r2 = make(k, 5, 5, view, { scene: sc, seed: 3 }), r3 = make(k, 5, 5, view, { scene: sc, seed: 4 });
    const tag = `${k.id} view ${view}`;
    if (/NaN|undefined|Infinity/.test(r.svg)) fail(`${tag}: NaN or undefined in the SVG`);
    for (const m of r.svg.matchAll(/\b(fill|stroke)="([^"]*)"/g)) if (!(m[2] === "none" || /^var\(--[a-zA-Z0-9-]+\)$/.test(m[2]))) fail(`${tag}: ${m[1]}="${m[2]}" is not var(...) or none`);
    for (const m of r.svg.matchAll(/var\(--([a-zA-Z0-9-]+)\)/g)) if (VARS.light[m[1]] == null || VARS.dark[m[1]] == null) fail(`${tag}: --${m[1]} is not a kit variable`);
    if (r.svg !== r2.svg) fail(`${tag}: not deterministic`);
    if (!/^<path|^<g/.test(r.shadow + r.body)) fail(`${tag}: empty`);
    if (!r.bbox.every(Number.isFinite)) fail(`${tag}: bad bounds`);
    if (!r.flat && !(r.bb && r.bb.every(Number.isFinite) && r.bb[3] > r.bb[0] && r.bb[4] > r.bb[1])) fail(`${tag}: no sort box`);
    if (r.bytes > k.budget) fail(`${tag}: ${r.bytes} bytes is over the budget of ${k.budget}`);
    if (view === 0 && ["broadleafL", "pine", "bush", "boulder"].includes(k.id) && r.svg === r3.svg) fail(`${tag}: the seed changes nothing`);
    per.push(r.bytes);
  }
  // the four views differ: 0 and 2 may match, 1 and 3 mirror them
  const v0 = make(k, 5, 5, 0, { scene: { W: 10, D: 10, S: 32 }, seed: 3 }), v1 = make(k, 5, 5, 1, { scene: { W: 10, D: 10, S: 32 }, seed: 3 });
  if (v0.svg === v1.svg && !["snowMottle"].includes(k.id)) fail(`${k.id}: view 1 is the same as view 0`);
  sizes.push(`${k.id.padEnd(16)} ${String(Math.max(...per)).padStart(5)} / ${k.budget}`);
}
console.log(sizes.join("\n"));
console.log(fails.length ? "FAIL\n" + fails.join("\n") : "PASS");
process.exit(fails.length ? 1 : 0);
