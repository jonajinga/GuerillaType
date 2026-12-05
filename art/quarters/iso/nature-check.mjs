/* Checks for the nature kit: node art/quarters/iso/nature-check.mjs
   No NaN or undefined, every fill and stroke a var(...) or none, each kind under its byte budget,
   deterministic output, every kind in all four views, light from the upper left in every view
   (the kit's tone variables only, so the sides of a tone never swap), and the lo/base/hi variables exist. */
import { VARS } from "../kit.mjs";

/* WCAG contrast of two #rrggbb colors */
const lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
import { KINDS, make } from "./nature.mjs";

const seen = new Set(), fails = [];
const fail = (m) => { const key = m.replace(/ view \d/, ""); if (!seen.has(key)) { seen.add(key); fails.push(m); } };
const sizes = [];
// the outline must reach 3:1 against both pages
const cl = contrast(VARS.light["vb-line"], "#f4f1ea"), cd = contrast(VARS.dark["vb-line"], "#1d1c1a");
if (cl < 3) fail(`vb-line light ${VARS.light["vb-line"]} is ${cl.toFixed(2)}:1 on #f4f1ea`);
if (cd < 3) fail(`vb-line dark ${VARS.dark["vb-line"]} is ${cd.toFixed(2)}:1 on #1d1c1a`);
console.log(`outline contrast: light ${cl.toFixed(2)}:1, dark ${cd.toFixed(2)}:1`);
const sa = /rgba\([\d,]+,([.\d]+)\)/, aL = +VARS.light["vb-shadow"].match(sa)[1], aD = +VARS.dark["vb-shadow"].match(sa)[1];
if (aD < aL) fail(`the dark shadow (${aD}) is lighter than the light one (${aL})`);
const NOGROUND = new Set(["smoke", "duneSmall", "duneLong"]);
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
    if (!r.flat && !NOGROUND.has(k.id)) {
      if (!r.contact || !r.cast) fail(`${tag}: no contact and cast shadows`);
      else {
        const [ax, ay] = r.anchor, [x0, y0, x1, y1] = r.contact;
        if (!(y0 >= ay - 2 * r.S && y0 <= ay + 2)) fail(`${tag}: the contact shadow's top edge (${(ay - y0).toFixed(1)} px above the anchor) is not within 2 units of it`);
        if (!(x0 <= ax + 2 && ax - 2 <= x1)) fail(`${tag}: the contact shadow does not lie under the anchor`);
        if (!(r.cast[0] < x1 && x0 < r.cast[2] && r.cast[1] < y1 && y0 < r.cast[3])) fail(`${tag}: the cast shadow does not overlap the contact shadow`);
        if (!(r.cast[2] > r.contact[2] || r.cast[3] > r.contact[3])) fail(`${tag}: the cast shadow does not run lower right of the contact shadow`);
      }
    }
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
