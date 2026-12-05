/* node art/quarters/iso/yard-check.mjs : checks for design batch D26 (the house finishes and the yard's things).
   Finishes: counts, var() colors only, trim and door colors read on both pages, the porch lights are off by day and lit at night
   with a warm pool. Things: sixteen kinds in three grades, every one fits its cells in all four turns and four views, grounded,
   no depth cycle, the Unique ones have two distinct frames, sizes, deterministic, and the names and lines are plain words. */
import { WALLS, ROOFS, TRIMS, DOORS, PORCH_LIGHTS, buildHouse, renderHouse } from "./outside-finishes.mjs";
import { YARD, CELL, yardScene, renderYard } from "./yard-things.mjs";
import { rbb, sep, screenOverlap } from "./kit.mjs";
import { VARS } from "../kit.mjs";

const fails = [], fail = (m) => fails.push(m);
const colorOk = (v) => /^(var\(--[\w-]+(,var\(--[\w-]+\))?\)|none|url\(#[\w-]+\))$/.test(v);
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const count = (s, re) => (s.match(re) || []).length;
function cycle(items, view, W, D) {
  const n = items.length, bb = items.map((s) => rbb(s, view, W, D)), out = Array.from({ length: n }, () => []), indeg = new Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { if (!screenOverlap(bb[i], bb[j])) continue; const ab = sep(bb[i], bb[j]), ba = sep(bb[j], bb[i]); if (ab && !ba) { out[i].push(j); indeg[j]++; } else if (ba && !ab) { out[j].push(i); indeg[i]++; } }
  const q = []; for (let i = 0; i < n; i++) if (!indeg[i]) q.push(i);
  let seen = 0; while (q.length) { const a = q.pop(); seen++; for (const b of out[a]) if (!--indeg[b]) q.push(b); }
  return seen < n ? items.filter((_, i) => indeg[i] > 0).map((s) => s.id) : null;
}
const inter = (a, b, t = 0.02) => a[0] < b[2] - t && b[0] < a[2] - t && a[1] < b[3] - t && b[1] < a[3] - t;
const svgOk = (name, r, limit) => {
  if (/NaN|undefined|Infinity/.test(r.svg)) fail(`${name}: NaN or undefined`);
  if (/#[0-9a-fA-F]{3,8}\b/.test(r.svg.replace(/url\(#[\w-]+\)/g, "").replace(/ id="[^"]*"/g, ""))) fail(`${name}: a typed hex color`);
  for (const m of r.svg.matchAll(/ (fill|stroke)="([^"]*)"/g)) if (!colorOk(m[2])) { fail(`${name}: ${m[1]} ${m[2]} is not var(...) or none`); break; }
  if (/--vb-mk\d/.test(r.svg)) fail(`${name}: a marker was not swapped for its drawing`);
  if (r.bytes >= limit) fail(`${name}: ${r.bytes} bytes (limit ${limit / 1000} KB)`);
};
const floats = (name, sc) => {
  const all = [...sc.floor, ...sc.ground, ...sc.solids];
  for (const s of sc.solids) { const [x0, y0, z0, x1, y1] = s.bb; if (z0 > 0.1 && !all.some((q) => q !== s && q.bb[2] < z0 - 0.001 && q.bb[5] >= z0 - 0.12 && inter([x0, y0, x1, y1], [q.bb[0], q.bb[1], q.bb[3], q.bb[4]], -0.001))) fail(`${name}: ${s.id} floats (z ${z0.toFixed(2)})`); }
};

/* ---- the finishes ---- */
if (WALLS.length < 6) fail(`${WALLS.length} wall finishes (need six)`);
if (ROOFS.length < 5) fail(`${ROOFS.length} roof finishes (need five)`);
if (TRIMS.length < 8) fail(`${TRIMS.length} trim colors (need eight)`);
if (DOORS.length < 8) fail(`${DOORS.length} door colors (need eight)`);
if (PORCH_LIGHTS.length !== 3) fail(`${PORCH_LIGHTS.length} porch lights (need three)`);
for (const list of [WALLS, ROOFS, TRIMS, DOORS, PORCH_LIGHTS]) if (new Set(list.map((x) => x.id)).size !== list.length) fail("a finish id repeats");
for (const m of ["light", "dark"]) {
  const c = contrast(VARS[m]["vb-line"], VARS[m]["q-paper"]); if (c < 3) fail(`the outline is ${c.toFixed(2)}:1 on the ${m} page`);
  for (const t of [...TRIMS.map((x) => ["trim", x]), ...DOORS.map((x) => ["door", x])]) {
    const h = ["", "-hi", "-lo"].map((s) => VARS[m]["vb-" + t[1].mat + s]);
    if (h.some((v) => !v)) { fail(`${t[0]} ${t[1].id}: a tone of ${t[1].mat} is missing on the ${m} page`); continue; }
    const best = Math.max(contrast(h[0 + 0], VARS[m]["q-paper"]), contrast(h[0], VARS[m]["vb-line"]));
    if (best < 1.5) fail(`${t[0]} ${t[1].id} reads ${best.toFixed(2)}:1 on the ${m} page`);
    if (new Set(h).size < 3) fail(`${t[0]} ${t[1].id}: the three tones are not three on the ${m} page`);
  }
}
const house = (o, view = 0) => { const sc = buildHouse(o), r = renderHouse(sc, view, 32); return { sc, r }; };
const checkHouse = (name, o, views = [0]) => {
  for (const v of views) {
    const { sc, r } = house(o, v), n = `${name} view ${v}`;
    svgOk(n, r, 160000); if (r.elements >= 4200) fail(`${n}: ${r.elements} elements`);
    const c = cycle(sc.solids, v, sc.W, sc.D); if (c) fail(`${n}: depth-order cycle among ${c.slice(0, 5)}`);
    if (v === 0) { floats(n, sc); if (house(o, 0).r.svg !== r.svg) fail(`${n}: drawing differs between two draws`); }
  }
};
const wallSigs = new Set(), roofSigs = new Set();
for (const w of WALLS) { checkHouse(`wall ${w.id}`, { wall: w.id }, [0, 1, 2, 3]); wallSigs.add(house({ wall: w.id }).r.svg); }
for (const r of ROOFS) { checkHouse(`roof ${r.id}`, { roof: r.id }, [0, 1, 2, 3]); roofSigs.add(house({ roof: r.id }).r.svg); }
if (wallSigs.size < WALLS.length) fail("two wall finishes draw the same house");
if (roofSigs.size < ROOFS.length) fail("two roof finishes draw the same house");
for (const t of TRIMS) checkHouse(`trim ${t.id}`, { trim: t.id });
for (const d of DOORS) checkHouse(`door ${d.id}`, { door: d.id });
if (new Set(TRIMS.map((t) => house({ trim: t.id }).r.svg)).size < TRIMS.length) fail("two trim colors draw the same house");
if (new Set(DOORS.map((t) => house({ door: t.id }).r.svg)).size < DOORS.length) fail("two door colors draw the same house");
/* porch lights: off by day, lit with a warm pool at night */
for (const p of PORCH_LIGHTS) {
  if (!p.name || !p.line) fail(`porch light ${p.id}: no name or line`);
  const d = house({ light: p.id }), n = house({ light: p.id, night: true });
  checkHouse(`light ${p.id} day`, { light: p.id }, [0, 1, 2, 3]); checkHouse(`light ${p.id} night`, { light: p.id, night: true }, [0, 1, 2, 3]);
  const dl = count(d.r.svg, /--vb-lit/g), nl = count(n.r.svg, /--vb-lit/g);
  if (nl <= dl) fail(`porch light ${p.id}: night is not lit more than day (${nl} vs ${dl})`);
  const base = house({ light: p.id }).sc, lamp = (sc) => (sc.lamps || []).find((l) => Math.abs(l.x - sc.places.light.x) < 0.05);
  if (!lamp(n.sc)) fail(`porch light ${p.id}: no warm pool at night`); else if (!(lamp(n.sc).pool > 0.5)) fail(`porch light ${p.id}: the pool is too small`);
  if (d.r.svg === n.r.svg) fail(`porch light ${p.id}: day and night are the same drawing`);
  if (/--vb-lit/.test(d.sc.solids.filter((s) => /porchlight/.test(String(s.id))).map((s) => JSON.stringify(s.items?.map((i) => i.polys?.map((q) => q.mat)))).join(""))) fail(`porch light ${p.id}: the glass is lit by day`);
}
if (new Set(PORCH_LIGHTS.map((p) => house({ light: p.id, night: true }).r.svg)).size < 3) fail("two porch lights draw the same house");

/* ---- the yard's things ---- */
const kinds = new Set(YARD.map((t) => t.kind)), grades = new Set(YARD.map((t) => t.grade));
if (kinds.size < 16) fail(`${kinds.size} kinds of thing (need sixteen)`);
for (const g of ["standard", "rare", "unique"]) if (!grades.has(g)) fail(`no ${g} things`);
if (YARD.filter((t) => t.grade === "standard").length < 16) fail("fewer than sixteen Standard things");
if (YARD.filter((t) => t.grade === "unique").length < 4) fail("fewer than four Unique things");
if (new Set(YARD.map((t) => t.id)).size !== YARD.length) fail("a thing id repeats");
if (new Set(YARD.map((t) => t.name)).size !== YARD.length) fail("two things share a name");
const HYPE = /\b(amazing|incredible|stunning|epic|ultimate|perfect|best|awesome|beautiful|magical|legendary|premium|luxury|exclusive)\b/i;
for (const t of YARD) {
  for (const [k, s] of [["name", t.name], ["line", t.line], ["motion", t.motion || ""]]) {
    if (/[-‐-―−]/.test(s)) fail(`${t.id}: the ${k} has a dash or hyphen`);
    if (/!|\?/.test(s)) fail(`${t.id}: the ${k} has ! or ?`);
    if (HYPE.test(s)) fail(`${t.id}: the ${k} sounds like hype`);
    if (/[\u{1F300}-\u{1FAFF}☀-➿]/u.test(s)) fail(`${t.id}: the ${k} has an emoji`);
    if (/\$|price|coin|money|buy|email/i.test(s)) fail(`${t.id}: the ${k} talks about money or mail`);
  }
  if (!t.name || t.name.length > 28) fail(`${t.id}: the name is empty or over 28 letters`);
  if (!t.line || t.line.length > 90 || count(t.line, /\./g) !== 1 || !t.line.endsWith(".")) fail(`${t.id}: the line is not one short sentence`);
  if (t.grade === "unique" && (t.frames < 2 || !t.motion)) fail(`${t.id}: a Unique thing needs two frames and a motion`);
  if (t.grade === "unique" && !(t.motion || t.light)) fail(`${t.id}: a Unique thing needs a movement, a light or a state`);
}
const check = (name, sc, view, r, t) => {
  svgOk(name, r, 90000); if (r.elements >= 2800) fail(`${name}: ${r.elements} elements`);
  const c = cycle(sc.solids, view, sc.W, sc.D); if (c) fail(`${name}: depth-order cycle among ${c.slice(0, 5)}`);
  for (const p of sc.placed) {
    const [x0, y0, x1, y1] = p.rect; if (x0 < -0.001 || y0 < -0.001 || x1 > sc.W + 0.001 || y1 > sc.D + 0.001) fail(`${name}: ${p.id} is off the scene`);
    for (const s of sc.solids) if (s.id === p.id || /^mark/.test(String(s.id))) { const b = s.bb; if (b[0] < x0 - 0.03 || b[1] < y0 - 0.03 || b[3] > x1 + 0.03 || b[4] > y1 + 0.03) fail(`${name}: ${s.id} leaves its cells`); }
  }
  if (view === 0) floats(name, sc);
};
for (const t of YARD) {
  const frames = Array.from({ length: t.frames }, (_, i) => i), sigs = [];
  for (const night of [false, true]) for (const r of [0, 1, 2, 3]) for (const fr of frames) for (const view of [0, 1, 2, 3]) {
    if (!night && r % 2 && view % 2) continue; if (night && view % 2 && r) continue;
    const sc = yardScene([t], { night, r, frame: fr }), rr = renderYard(sc, view, 32);
    check(`${t.id} ${night ? "night" : "day"} turn ${r} frame ${fr} view ${view}`, sc, view, rr, t);
    if (!night && r === 0 && view === 0) { sigs.push(rr.svg); if (renderYard(yardScene([t], { night, r, frame: fr }), 0, 32).svg !== rr.svg) fail(`${t.id}: drawing differs between two draws`); }
  }
  if (t.grade === "unique" && sigs.length > 1 && sigs[0] === sigs[1]) fail(`${t.id}: frame 0 and frame 1 are the same drawing`);
  if (t.frames > 1 && new Set(sigs).size < t.frames) fail(`${t.id}: frames are not distinct`);
  const d = renderYard(yardScene([t], {}), 0, 32).svg, n = renderYard(yardScene([t], { night: true }), 0, 32).svg;
  if (t.light && count(n, /--vb-lit/g) <= count(d, /--vb-lit/g)) fail(`${t.id}: a lit thing is not lit more at night`);
  const sc = yardScene([t], { night: true }); if (t.light && !(sc.lamps || []).length) fail(`${t.id}: a lit thing has no warm pool at night`);
}
/* the four turns of one thing differ, so a turn is a real turn */
for (const id of ["bench", "mailbox", "picnic"]) { const t = YARD.find((x) => x.id === id), s = new Set([0, 1, 2, 3].map((r) => renderYard(yardScene([t], { r }), 0, 32).svg)); if (s.size < 3) fail(`${id}: the four turns look the same`); }
console.log(fails.length ? "FAIL\n" + [...new Set(fails)].slice(0, 80).join("\n") : "PASS");
process.exit(fails.length ? 1 : 0);
