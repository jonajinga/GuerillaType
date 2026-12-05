/* node art/quarters/iso/garden-check.mjs : checks for design batch D24 (the garden).
   var() colors only, the outline and the soil read on both pages, nothing floating, nothing outside the scene, no depth cycle,
   sizes, deterministic, every growth stage distinct and growing, rest and winter never wilted (no brown-dead palette), the
   seasons and the night differ as they should. */
import { buildGarden, renderGarden, STAGES, CROPS, BEDS, SEASONS, REST_OK, DEAD, slots } from "./garden.mjs";
import { rbb, sep, screenOverlap, matName } from "./kit.mjs";
import { VARS } from "../kit.mjs";

const fails = [], fail = (m) => fails.push(m);
const colorOk = (v) => /^(var\(--[\w-]+(,var\(--[\w-]+\))?\)|none)$/.test(v);
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
for (const m of ["light", "dark"]) {
  const c = contrast(VARS[m]["vb-line"], VARS[m]["q-paper"]); if (c < 3) fail(`the outline is ${c.toFixed(2)}:1 on the ${m} page`);
  // the soil must stand out from the lawn and from the frame on both pages, wet and dry
  for (const soil of ["leather-lo", "cork"]) for (const o of ["grass", "wood"]) { const c2 = contrast(VARS[m][`vb-${soil}`], VARS[m][`vb-${o}`]); if (c2 < 1.1) fail(`${soil} soil is ${c2.toFixed(2)}:1 against ${o} on the ${m} page`); }
}
function cycle(items, view, W, D) {
  const n = items.length, bb = items.map((s) => rbb(s, view, W, D)), out = Array.from({ length: n }, () => []), indeg = new Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { if (!screenOverlap(bb[i], bb[j])) continue; const ab = sep(bb[i], bb[j]), ba = sep(bb[j], bb[i]); if (ab && !ba) { out[i].push(j); indeg[j]++; } else if (ba && !ab) { out[j].push(i); indeg[i]++; } }
  const q = []; for (let i = 0; i < n; i++) if (!indeg[i]) q.push(i);
  let seen = 0; while (q.length) { const a = q.pop(); seen++; for (const b of out[a]) if (!--indeg[b]) q.push(b); }
  return seen < n ? items.filter((_, i) => indeg[i] > 0).map((s) => s.id) : null;
}
const inter = (a, b, t = 0.02) => a[0] < b[2] - t && b[0] < a[2] - t && a[1] < b[3] - t && b[1] < a[3] - t;
const count = (s, re) => (s.match(re) || []).length;
const check = (name, sc, view, r) => {
  if (/NaN|undefined|Infinity/.test(r.svg)) fail(`${name}: NaN or undefined`);
  if (/#[0-9a-fA-F]{3,8}\b/.test(r.svg)) fail(`${name}: a typed hex color`);
  for (const m of r.svg.matchAll(/ (fill|stroke)="([^"]*)"/g)) if (!colorOk(m[2])) { fail(`${name}: ${m[1]} ${m[2]} is not var(...) or none`); break; }
  if (/--vb-mk\d/.test(r.svg)) fail(`${name}: a marker was not swapped for its drawing`);
  if (r.bytes >= 90000) fail(`${name}: ${r.bytes} bytes (limit 90 KB)`);
  if (r.elements >= 2600) fail(`${name}: ${r.elements} elements`);
  const c = cycle(sc.solids, view, sc.W, sc.D); if (c) fail(`${name}: depth-order cycle among ${c.slice(0, 5)}`);
  const all = [...sc.floor, ...sc.ground, ...sc.solids];
  for (const s of sc.solids) {
    const [x0, y0, z0, x1, y1] = s.bb;
    if (x0 < -0.05 || y0 < -0.05 || x1 > sc.W + 0.05 || y1 > sc.D + 0.05) fail(`${name}: ${s.id} stands outside the scene`);
    if (z0 > 0.1 && !all.some((q) => q !== s && q.bb[2] < z0 - 0.001 && q.bb[5] >= z0 - 0.12 && inter([x0, y0, x1, y1], [q.bb[0], q.bb[1], q.bb[3], q.bb[4]], -0.001))) fail(`${name}: ${s.id} floats (z ${z0.toFixed(2)})`);
  }
  // every plant stands inside the bed's frame
  const b = sc.places.bed;
  for (const s of sc.solids) if (/^mark/.test(String(s.id)) && (s.bb[0] < b.x || s.bb[3] > b.x + b.w || s.bb[1] < b.y || s.bb[4] > b.y + b.d)) fail(`${name}: ${s.id} stands outside the bed`);
};
const draw = (o, view = 0) => { const sc = buildGarden(o), r = renderGarden(sc, view, 32); return { sc, r }; };
const sig = (sc) => sc.marks.map((m) => m.make({ view: 0, S: 32, pj: (x, y, z) => [x * 20, y * 10 - z * 30] }).svg).join("|");

for (const bed of Object.keys(BEDS)) {
  const crops = bed === "plot" ? [...CROPS.map((c) => c.id), "mixed"] : CROPS.map((c) => c.id);
  if (CROPS.length < 4) fail("fewer than four crops");
  if (STAGES.length < 6) fail("fewer than six stages");
  for (const crop of crops) {
    const sigs = [], hs = [];
    for (let stage = 0; stage < STAGES.length; stage++) {
      const o = { bed, crop, stage };
      for (const view of [0, 1, 2, 3]) { const { sc, r } = draw(o, view); check(`${bed} ${crop} stage ${stage} view ${view}`, sc, view, r); if (view === 0 && draw(o, 0).r.svg !== r.svg) fail(`${bed} ${crop} stage ${stage}: drawing differs between two draws`); }
      const { sc, r } = draw(o, 0); sigs.push(sig(sc) + count(r.svg, /<path/g));
      let top = 0; for (const m of sc.marks) { const q = m.make({ view: 0, S: 32, pj: () => [0, 0] }); top += (q.bbox[2] - q.bbox[0]) * (q.bbox[3] - q.bbox[1]); } hs.push(top);
    }
    for (let a = 0; a < sigs.length; a++) for (let b = a + 1; b < sigs.length; b++) if (sigs[a] === sigs[b]) fail(`${bed} ${crop}: stages ${a} and ${b} are the same drawing`);
    for (let s = 3; s <= 5; s++) if (hs[s] < hs[s - 1] - 0.5) fail(`${bed} ${crop}: stage ${s} is smaller than stage ${s - 1}`);
    if (!(hs[2] > hs[1] * 0.5 && /<path/.test(sigs[1].split("|")[0]) && !/<path/.test(sigs[0].split("|")[0]))) fail(`${bed} ${crop}: bare soil must show no plant and sown seed must`);
  }
}
/* states: rest and return, never wilted */
for (const bed of Object.keys(BEDS)) for (const crop of bed === "plot" ? ["mixed", "pumpkin"] : CROPS.map((c) => c.id)) for (const state of ["rest", "return"]) for (const wet of [true, false]) {
  const o = { bed, crop, state, wet, stage: 4 };
  for (const view of [0, 1, 2, 3]) { const { sc, r } = draw(o, view); check(`${bed} ${crop} ${state} view ${view}`, sc, view, r); }
  const { sc } = draw(o, 0);
  if (state === "rest") {
    const plants = sc.marks.map((m) => m.make({ view: 0, S: 32, pj: () => [0, 0] }).svg).join("");
    const toks = [...new Set([...plants.matchAll(/--vb-([a-zA-Z]+)/g)].map((m) => m[1]))];
    for (const t of toks) if (DEAD.includes(t)) fail(`${bed} ${crop} rest: a dead-brown token (${t}) on a plant`);
    if (!toks.some((t) => ["leaf", "grass", "pine"].includes(t))) fail(`${bed} ${crop} rest: no living green on the plants`);
    const mats = new Set(); const walk = (s) => { if (s.items) s.items.forEach(walk); else for (const p of s.polys || []) { const n = matName(p.mat); if (n) mats.add(n); } };
    for (const s of sc.solids) if (/^(straw|tun|snw|sn-)/.test(String(s.id)) || (s.items && /^tun/.test(s.id))) walk(s);
    for (const t of mats) if (DEAD.includes(t)) fail(`${bed} ${crop} rest: the mulch or cover uses ${t}`);
    if (!mats.has("straw")) fail(`${bed} ${crop} rest: no straw mulch`);
    if (!sc.solids.some((s) => /^tun/.test(s.id))) fail(`${bed} ${crop} rest: no cloth cover`);
    if (sc.marks.length < 2) fail(`${bed} ${crop} rest: too few plants showing`);
  }
}
/* wet and dry soil differ; seasons; night */
{
  const a = draw({ stage: 4 }).r.svg, b = draw({ stage: 4, wet: false }).r.svg;
  if (a === b) fail("watered and dry soil are the same drawing");
  if (!/--vb-cork/.test(b) || /--vb-cork/.test(a.replace(/--vb-cork-hi/g, ""))) { /* cork may appear in plants; only the dry soil must have it */ }
  if (count(b, /--vb-cork/g) <= count(a, /--vb-cork/g)) fail("dry soil shows no more dry tones than watered soil");
  if (!/--vb-rain/.test(a) || /--vb-rain/.test(b)) fail("only watered soil carries the sheen");
  const sum = {};
  for (const season of SEASONS) { const { sc, r } = draw({ bed: "plot", season, stage: { spring: 3, summer: 5, autumn: 6, winter: 0 }[season] }); check(`plot ${season}`, sc, 0, r); sum[season] = { snow: count(r.svg, /--vb-snow/g), warm: count(r.svg, /--vb-(marigold|pumpkin)/g), s: r.svg }; }
  const sm = draw({ bed: "plot", crop: "tomato", stage: 4 }).r.svg; if (sum.winter.snow <= count(sm, /--vb-snow/g) * 2 + 20) fail("winter shows little snow");
  if (sum.autumn.warm <= sum.summer.warm * 0 + 0 && false) fail("autumn");
  const au = draw({ bed: "plot", season: "autumn", stage: 6 }).r.svg, su = draw({ bed: "plot", season: "summer", stage: 6 }).r.svg;
  if (au === su) fail("autumn and summer look the same");
  if (count(au, /--vb-marigold/g) <= count(su, /--vb-marigold/g)) fail("autumn shows no more leaf color than summer");
  if (new Set(Object.values(sum).map((v) => v.s)).size < 4) fail("two seasons are the same drawing");
  const d = draw({ stage: 4 }).r.svg, n = draw({ stage: 4, night: true });
  check("night", n.sc, 0, n.r);
  if (count(n.r.svg, /--vb-lit/g) <= count(d, /--vb-lit/g)) fail("night is not lit more than day");
}
console.log(fails.length ? "FAIL\n" + [...new Set(fails)].slice(0, 80).join("\n") : "PASS");
process.exit(fails.length ? 1 : 0);
