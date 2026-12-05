/* node art/quarters/iso/outsides-21-check.mjs : checks for design batches D21 (Castle keep, Observatory, Jungle ruin) and D22 (Airship, Submarine).
   Everything outsides-20-check.mjs covers, and two more: the door and its yard stay visible in every view (nothing tall stands
   between the camera and the door in a view where its face shows), and a beam of light has a soft falloff (several faint
   layers, none above 4 percent, so no hard edge). */
import * as CA from "./outside-castle.mjs";
import * as OB from "./outside-observatory.mjs";
import * as RU from "./outside-ruin.mjs";
import * as AS from "./outside-airship.mjs";
import * as SB from "./outside-sub.mjs";
import { rbb, sep, screenOverlap, rot, rotVec, P } from "./kit.mjs";
import { VARS } from "../kit.mjs";

const fails = [];
const colorOk = (v) => /^(var\(--[\w-]+(,var\(--[\w-]+\))?\)|none)$/.test(v);
function cycle(items, view, W, D) {
  const n = items.length, bb = items.map((s) => rbb(s, view, W, D)), out = Array.from({ length: n }, () => []), indeg = new Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (!screenOverlap(bb[i], bb[j])) continue;
    const ab = sep(bb[i], bb[j]), ba = sep(bb[j], bb[i]);
    if (ab && !ba) { out[i].push(j); indeg[j]++; } else if (ba && !ab) { out[j].push(i); indeg[i]++; }
  }
  const q = []; for (let i = 0; i < n; i++) if (!indeg[i]) q.push(i);
  let seen = 0; while (q.length) { const a = q.pop(); seen++; for (const b of out[a]) if (!--indeg[b]) q.push(b); }
  return seen < n ? items.filter((_, i) => indeg[i] > 0).map((s) => s.id) : null;
}
function depth(name, items, view, W, D) {
  const c = cycle(items, view, W, D); if (c) fails.push(`${name}: depth-order cycle among ${c.slice(0, 6).join(", ")}`);
  for (const s of items) if (s.items) depth(name + " > " + s.id, s.items, view, W, D);
}
/* contrast of two #rrggbb */
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
for (const m of ["light", "dark"]) { const c = contrast(VARS[m]["vb-line"], VARS[m]["q-paper"]); if (c < 3) fails.push(`the outline (--vb-line) is ${c.toFixed(2)}:1 on the ${m} page (3:1 needed)`); }

const inter = (a, b, t = 0.02) => a[0] < b[2] - t && b[0] < a[2] - t && a[1] < b[3] - t && b[1] < a[3] - t;
const count = (s, re) => (s.match(re) || []).length;
const kinds = [["castle", CA], ["observatory", OB], ["ruin", RU], ["airship", AS], ["sub", SB]];
const BIG = /^(env|hull|k\d+env|bank|isle|sea|quay)$/;
/* is the door (where its face shows in this view) covered by something tall standing in front of it? returns the id or null */
function doorCovered(sc, view, W, D) {
  const d = sc.places.door; if (!d) return null;
  const [nx, ny] = rotVec(0, 1, view); if (nx + ny < 0.5) return null;
  const org = { W, D, ox: 0, oy: 0 }, pt = P(d.x, d.y + 0.05, (d.z || 0) + d.h / 2, view, 1, org), [rx, ry] = rot(d.x, d.y, view, W, D);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const hull = (ps) => { ps = ps.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const lo = [], up = []; for (const p of ps) { while (lo.length > 1 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of ps.slice().reverse()) { while (up.length > 1 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
  for (const s of sc.solids) {
    if (s.id === "flag" || BIG.test(String(s.id))) continue;
    let [x0, y0, z0, x1, y1, z1] = s.bb;
    const isMark = /^mark\d+$/.test(String(s.id)); if (isMark) { x0 -= 0.45; x1 += 0.45; y0 -= 0.45; y1 += 0.45; if (z1 < 1.4) continue; }
    else if (Math.max(x1 - x0, y1 - y0) < 0.3 || z1 < 0.9) continue;
    // things beside the door itself (a porch, steps, lamps) are part of it
    if (x0 < d.x + 1.8 && x1 > d.x - 1.8 && y0 < d.y + 0.9 && y1 > d.y - 1.8 && !isMark) continue;
    const [cx, cy] = rot((x0 + x1) / 2, (y0 + y1) / 2, view, W, D);
    if (cx + cy < rx + ry + 0.35) continue;
    const cs = []; for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) cs.push(P(x, y, z, view, 1, org));
    const h = hull(cs), r = 0.12; let inside = true;
    for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length]; if (cross(a, b, pt) < 0) { inside = false; break; } }
    if (inside) return s.id;
  }
  return null;
}
const beamLayers = (svg) => (svg.match(/<path d="M[^"]*" fill="var\(--vb-lit\)" fill-opacity="0\.0[0-4]\d*"\/>/g) || []).length;
for (const [kid, M] of kinds) for (const st of M.STEPS) {
  const sums = {}; st.beams = (kid === "observatory" && st.step === 5) || (kid === "airship" && st.step === 5) || (kid === "sub" && st.step === 4) || (kid === "sub" && st.step === 5);
  for (const night of [false, true]) for (const season of st.step === 5 ? ["summer", "autumn", "winter"] : ["summer"]) for (const view of [0, 1, 2, 3]) {
    if (season !== "summer" && view > 1) continue;
    const name = `${st.id} (${st.name}) view ${view} ${night ? "night" : "day"} ${season}`, o = { night, season }, sc = st.build(view, o), r = M.render(sc, { view, S: 32 });
    if (/NaN|undefined|Infinity/.test(r.svg)) fails.push(`${name}: NaN or undefined in the output`);
    if (/#[0-9a-fA-F]{3,8}\b/.test(r.svg)) fails.push(`${name}: a typed hex color`);
    for (const m of r.svg.matchAll(/ (fill|stroke)="([^"]*)"/g)) if (!colorOk(m[2])) { fails.push(`${name}: ${m[1]} ${m[2]} is not var(...) or none`); break; }
    if (/--vb-mk\d/.test(r.svg)) fails.push(`${name}: a marker was not swapped for its drawing`);
    if (r.elements >= 1200) fails.push(`${name}: ${r.elements} elements (limit 1,200)`);
    if (r.kitBytes >= 68000) fails.push(`${name}: the kit's part is ${r.kitBytes} bytes (limit 68 KB)`);
    if (r.bytes >= 120000) fails.push(`${name}: ${r.bytes} bytes with the nature kit (limit 120 KB)`);
    for (const k of ["floor", "ground", "solids"]) depth(`${name} ${k}`, sc[k] || [], view, sc.W, sc.D);
    if (M.render(st.build(view, o), { view, S: 32 }).svg !== r.svg) fails.push(`${name}: drawing differs between two draws`);
    if (view === 0) sums[`${night ? "n" : "d"}-${season}`] = { lit: count(r.svg, /--vb-lit\)/g), snow: count(r.svg, /--vb-snow/g), pumpkin: count(r.svg, /--vb-pumpkin/g) };
    if (season === "summer") { const cov = doorCovered(sc, view, sc.W, sc.D); if (cov) fails.push(`${name}: ${cov} stands in front of the door`); }
    if (night && season === "summer" && st.beams && beamLayers(r.svg) < 9) fails.push(`${name}: the beam has fewer than nine soft layers`);
    if (view !== 0 || season !== "summer") continue;
    // the places: a door, a roof spot, the flag, and a yard of four by three cells on its own grid
    const pl = sc.places;
    if (!pl.door || !(pl.door.w > 0) || !(pl.door.h > 0)) fails.push(`${name}: no door place`);
    if (!pl.roof || !(pl.roof[2] > 0.5)) fails.push(`${name}: no roof place`);
    if (!pl.flag) fails.push(`${name}: no flag place`);
    if (!pl.yard || pl.yard.cols * pl.yard.rows < 12) fails.push(`${name}: no yard of four by three`);
    const all = [...(sc.floor || []), ...(sc.ground || []), ...(sc.solids || [])];
    for (const s of sc.solids) {
      const [x0, y0, z0, x1, y1, z1] = s.bb;
      if (x0 < -0.05 || y0 < -0.05 || x1 > sc.W + 0.05 || y1 > sc.D + 0.05) fails.push(`${name}: ${s.id} stands outside the scene`);
      if (!/^[sg]\d+$/.test(String(s.id)) && Math.max(x1 - x0, y1 - y0, z1 - z0) < 0.12) fails.push(`${name}: ${s.id} is too small to read`);
      // nothing floats: a thing above the ground rests on something under its footprint
      if (z0 > 0.1 && !all.some((q) => q !== s && q.bb[2] < z0 - 0.001 && q.bb[5] >= z0 - 0.12 && inter([x0, y0, x1, y1], [q.bb[0], q.bb[1], q.bb[3], q.bb[4]], -0.001))) fails.push(`${name}: ${s.id} floats (z ${z0.toFixed(2)})`);
      // the yard stays clear: nothing stands on its cells, and the flag stands clear of everything else
      if (pl.yard && s.id !== "flag" && z0 < 1.5 && !String(s.id).startsWith("mark") && inter([x0, y0, x1, y1], [pl.yard.x, pl.yard.y, pl.yard.x + pl.yard.cols * pl.yard.cell, pl.yard.y + pl.yard.rows * pl.yard.cell], 0.05)) fails.push(`${name}: ${s.id} stands on the yard`);
    }
    const fl = sc.solids.find((s) => s.id === "flag");
    if (fl) for (const s of sc.solids) if (s !== fl && s.bb[2] < 1.5 && inter(fl.bb, s.bb, 0.0)) fails.push(`${name}: the flag stands in ${s.id}`);
    if (sc.marks.length < 4) fails.push(`${name}: fewer than four nature things (${sc.marks.length})`);
  }
  if (sums["n-summer"] && sums["d-summer"] && sums["n-summer"].lit <= sums["d-summer"].lit) fails.push(`${st.id}: the night drawing is not lit more than the day drawing`);
  if (sums["d-winter"] && sums["d-winter"].snow <= sums["d-summer"].snow) fails.push(`${st.id}: winter shows no more snow than summer`);
  if (sums["d-autumn"] && sums["d-autumn"].pumpkin <= sums["d-summer"].pumpkin) fails.push(`${st.id}: autumn shows no more leaf color than summer`);
}
console.log(fails.length ? "FAIL\n" + [...new Set(fails)].slice(0, 80).join("\n") : "PASS");
process.exit(fails.length ? 1 : 0);
