/* The shared parts of design batch D20 (the Cave, the Lighthouse and the Train car from outside, in the
   isometric kit): what the three outsides have in common, so each file holds only its own building.

   - nat() puts a nature-kit thing (nature.mjs) in the scene as a marker solid that the kit sorts with
     everything else, and render() swaps the marker for the drawing, so a pine behind a roof is behind it.
   - The places every outside has (the door, the roof, the yard on its own grid, the flag) are recorded in
     sc.places, so the check and the page can find them.
   - Night: the build is told (o.night) and draws its lamps lit, with a warm pool on the ground under
     each, a halo round each lantern, and a beam where there is a light to throw one. By day the same
     lamps are unlit glass. The light page shows day and the dark page night.
   - Seasons: o.season is "summer", "autumn" or "winter"; tree(), groundTop() and snowOn() follow it.
   Nothing here edits the kit or the nature kit. */

import { box, cyl, group, P } from "./kit.mjs";
import * as N from "./nature.mjs";
import { prism, archPts, lathe, fb, windowAt, doorAt, logBlock, stoneStack, pole, WIN, render as baseRender, sheet } from "./outside-mountain.mjs";
import { leafOf } from "./hero.mjs";

export { prism, archPts, lathe, fb, windowAt, doorAt, logBlock, stoneStack, pole, WIN, sheet, leafOf, box, cyl, group, N };
export const V = (n) => `var(--vb-${n})`;
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---- a fresh scene ---------------------------------------------------------------------------- */
export function scene(W, D, o = {}) {
  return { W, D, floor: [], back: [], ground: [], solids: [], autoGround: true, marks: [], overlay: [], places: {}, o: { night: !!o.night, season: o.season || "summer" } };
}

/* ---- nature things and other drawn things, as markers ------------------------------------------ */
function marker(sc, make, x, y, h, flatThing = false, half = 0.25) {
  const i = sc.marks.length;
  sc.marks.push({ make });
  const m = box(x - half, y - half, flatThing ? 0.02 : 0, half * 2, half * 2, flatThing ? 0.02 : h, "mk" + i, { shadow: false, id: "mark" + i });
  (flatThing ? sc.ground : sc.solids).push(m);
  return m;
}
/* a nature thing: fn is one of nature.mjs's kinds; h is the height the sort treats as its top */
export function nat(sc, fn, x, y, size, o = {}, h = 2.4) {
  const flatThing = [N.dirtPath, N.steppingStones, N.sandRipples, N.snowMottle, N.snowDrift, N.dune, N.sandBank].includes(fn) && !o.stands;
  marker(sc, ({ view, S }) => fn(x, y, size, view, { scene: { W: sc.W, D: sc.D, S, ox: 0, oy: 0 }, ...o }), x, y, h, flatThing, o.half ?? 0.25);
}
/* a drawing made from the camera: make({ view, S, pj }) -> { svg, bbox } placed under the things that stand */
export function flatDrawing(sc, make, x, y) { marker(sc, make, x, y, 0, true, 0.1); }
/* a drawing made from the camera that stands, sorted at x, y with height h */
export function standDrawing(sc, make, x, y, h) { marker(sc, make, x, y, h, false, 0.15); }

/* ---- seasons ---------------------------------------------------------------------------------- */
/* a tree of the kind (broadleaf, pine, birch, fruit) that follows the season */
export function tree(sc, kind, x, y, size, o = {}) {
  const s = sc.o.season, tall = 2.6 * size;
  if (kind === "pine") return nat(sc, N.pine, x, y, size, { snow: s === "winter", ...o }, tall);
  if (kind === "birch") return nat(sc, N.birch, x, y, size, o, tall);
  if (kind === "palm") return nat(sc, N.palm, x, y, size, o, tall);
  return nat(sc, N.broadleaf, x, y, size, { autumn: s === "autumn", ...o }, tall);
}
/* the top surface of the ground: its own material in summer and autumn, snow in winter */
export const groundTop = (sc, mat) => (sc.o.season === "winter" ? "snow" : mat);
/* snow on something flat, in winter only: a thin cap */
export const snowOn = (sc, x, y, z, w, d) => (sc.o.season === "winter" ? [box(x, y, z, w, d, 0.07, "snow", { id: "snow" + Math.round(x * 10 + y * 7 + z * 3) })] : []);
/* fallen leaves in autumn: small flat chips in the leaf colors, on the ground round (cx, cy) */
export function leaves(sc, cx, cy, r, n = 14) {
  if (sc.o.season !== "autumn") return;
  const mats = ["pumpkin", "marigold", "red", "pumpkin"];
  for (let i = 0; i < n; i++) {
    const a = hash(i * 2.3 + cx) * 6.283, d = Math.sqrt(hash(i * 4.1 + cy)) * r, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.8;
    sc.ground.push(box(x, y, 0.02, 0.2, 0.14, 0.015, mats[i % 4], { id: "leaf" + Math.round(cx * 10 + cy * 3) + "_" + i, shadow: false }));
  }
}

/* ---- the places ------------------------------------------------------------------------------- */
/* the yard: a paved pad of cols by rows cells on its own grid, a hairline apart. Nothing else stands on it
   (the Yard's things are placed on these cells). The cells are the kit's thin boxes in the pad's material. */
export function yardPad(sc, x0, y0, cols, rows, o = {}) {
  const cell = o.cell ?? 0.9, gap = 0.05, mat = o.mat || "stone", out = [];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const m = (i + j) % 2 && o.alt ? o.alt : mat;
    out.push(box(x0 + i * cell + gap / 2, y0 + j * cell + gap / 2, 0.0, cell - gap, cell - gap, 0.05, m, { id: `yard${i}_${j}`, shadow: false, layer: "ground" }));
  }
  sc.ground.push(...out);
  sc.places.yard = { x: x0, y: y0, cols, rows, cell };
}
/* a flagpole: a pole, a brass finial and a cloth flying toward +x. h is the pole's height. */
export function flagPole(sc, x, y, h = 3.4, o = {}) {
  const z = o.z ?? 0, cl = o.cloth || "blue", w = 0.9, ch = 0.55;
  const g = group([
    box(x - 0.045, y - 0.045, z, 0.09, 0.09, h, "woodDark", { id: "fp-pole" }),
    box(x - 0.07, y - 0.07, z + h, 0.14, 0.14, 0.12, "brass", { id: "fp-top" }),
    prism("y", [[x + 0.045, z + h - 0.12], [x + 0.045 + w, z + h - 0.12], [x + 0.045 + w, z + h - 0.12 - ch], [x + 0.045, z + h - 0.12 - ch]], y - 0.015, 0.03, cl, { id: "fp-cloth" }),
    prism("y", [[x + 0.045, z + h - 0.12 - ch * 0.4], [x + 0.045 + w, z + h - 0.12 - ch * 0.4], [x + 0.045 + w, z + h - 0.12 - ch * 0.6], [x + 0.045, z + h - 0.12 - ch * 0.6]], y - 0.02, 0.04, "cream", { id: "fp-band" }),
  ], { id: "flag" });
  g.bb = [x - 0.1, y - 0.1, z, x + 0.1, y + 0.1, z + h + 0.12];
  sc.places.flag = [x, y, z + h];
  return g;
}

/* ---- light ------------------------------------------------------------------------------------- */
/* a lamp's lit glass by night, plain glass by day */
export const lampMat = (sc) => (sc.o.night ? "lit" : "glass");
/* a lantern on a post or a hook: cap, glass, foot. Returns solids; records the lamp for the glow. */
export function lantern(sc, x, y, z, o = {}) {
  const gl = lampMat(sc), s = o.s ?? 1;
  const out = [box(x - 0.09 * s, y - 0.09 * s, z, 0.18 * s, 0.18 * s, 0.05, "iron", { id: "ln-f" }), box(x - 0.07 * s, y - 0.07 * s, z + 0.05, 0.14 * s, 0.14 * s, 0.22 * s, gl, { id: "ln-g" }), box(x - 0.11 * s, y - 0.11 * s, z + 0.27 * s, 0.22 * s, 0.22 * s, 0.05, "iron", { id: "ln-c" })];
  if (o.post) out.push(box(x - 0.04, y - 0.04, 0, 0.08, 0.08, z, "iron", { id: "ln-p" }));
  (sc.lamps ||= []).push({ x, y, z: z + 0.16 * s, floorZ: o.floorZ ?? 0, pool: o.pool ?? 1.4 });
  return group(out, { id: "lantern" + Math.round(x * 10 + y * 3 + z) });
}
/* the warm pools the lamps throw on the ground (night only): drawn just over the ground, under what stands */
export function lampGlow(sc) {
  if (!sc.o.night || !sc.lamps) return;
  for (const l of sc.lamps) {
    flatDrawing(sc, ({ pj, S }) => {
      const [cx, cy] = pj(l.x, l.y + 0.1, l.floorZ), k = S * l.pool;
      const e = (m, op) => `<ellipse cx="${(cx).toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(1.2247 * k * m).toFixed(1)}" ry="${(0.7071 * k * m).toFixed(1)}" fill="var(--vb-lit)" fill-opacity="${op}"/>`;
      return { svg: e(1, 0.1) + e(0.66, 0.12) + e(0.34, 0.16), bbox: [cx - 1.3 * k, cy - 0.75 * k, cx + 1.3 * k, cy + 0.75 * k] };
    }, l.x, l.y);
    if (!l.quiet) sc.overlay.push(({ pj, S }) => { const [cx, cy] = pj(l.x, l.y, l.z); return { svg: `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(0.34 * S).toFixed(1)}" fill="var(--vb-lit)" fill-opacity=".16"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(0.17 * S).toFixed(1)}" fill="var(--vb-lit)" fill-opacity=".3"/>`, bbox: [cx - 0.34 * S, cy - 0.34 * S, cx + 0.34 * S, cy + 0.34 * S] }; });
  }
}
/* a window's warm spill on the ground in front of it (night): a pool at (x, y), floor height z */
export function windowGlow(sc, x, y, r = 1.0, z = 0) { if (sc.o.night) (sc.lamps ||= []).push({ x, y, z: -9, floorZ: z, pool: r, quiet: true }); }

/* ---- render: the kit's, then the markers swapped for their drawings, then the overlays ------------- */
export function render(sc, cam, o) {
  const view = cam.view ?? 0, S = cam.S ?? 32, origin = { W: sc.W, D: sc.D, ox: 0, oy: 0 };
  const r = baseRender(sc, cam, o), pj = (x, y, z) => P(x, y, z, view, S, origin), ctx = { view, S, pj };
  let svg = r.svg, [vx, vy, vw, vh] = svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/).slice(1).map(Number);
  let x0 = vx, y0 = vy, x1 = vx + vw, y1 = vy + vh;
  const grow = (b) => { if (!b) return; x0 = Math.min(x0, b[0] - 3); y0 = Math.min(y0, b[1] - 3); x1 = Math.max(x1, b[2] + 3); y1 = Math.max(y1, b[3] + 3); };
  const seen = new Set(), made = sc.marks.map((m) => m.make(ctx));
  svg = svg.replace(/<path d="[^"]*" fill="var\(--vb-mk(\d+)(?:-hi|-lo)?\)"[^>]*\/>/g, (m, n) => { n = +n; if (seen.has(n)) return ""; seen.add(n); grow(made[n].bbox); return `<g stroke="none">${made[n].svg}</g>`; });
  let extra = "";
  const bounds = [x0, y0, x1, y1];
  for (const f of sc.overlay) { const q = f({ ...ctx, bounds }); grow(q.bbox); extra += q.svg; }
  const f1 = (v) => Math.round(v * 10) / 10;
  svg = svg.replace(/viewBox="[^"]*" width="\d+" height="\d+"/, `viewBox="${f1(x0)} ${f1(y0)} ${f1(x1 - x0)} ${f1(y1 - y0)}" width="${Math.round(x1 - x0)}" height="${Math.round(y1 - y0)}"`).replace(/<\/svg>$/, `${extra}</svg>`);
  const elements = (svg.match(/<(path|ellipse|circle|rect|polygon)\b/g) || []).length;
  return { ...r, svg, body: svg, bytes: Buffer.byteLength(svg), kitBytes: r.bytes, elements, kitElements: r.elements, w: Math.round(x1 - x0), h: Math.round(y1 - y0), pj: (x, y, z) => pj(x, y, z) };
}

/* ---- a rock crag: faceted, with a cap of moss or snow on each facet's upper part ---------------- */
export function crag(sc, x0, y0, w, d, h, ax, ay, id, o = {}) {
  const A = [x0, y0, 0], B = [x0 + w, y0, 0], C = [x0 + w, y0 + d, 0], Dd = [x0, y0 + d, 0], Pk = [x0 + w * ax, y0 + d * ay, h], polys = [];
  const cap = o.cap || (sc.o.season === "winter" ? "snow" : "moss"), rock = o.rock || "stone";
  const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const add = (a, b, c, mat, lift = 0) => {
    let n = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
    if (n[0] * ((a[0] + b[0] + c[0]) / 3 - x0 - w / 2) + n[1] * ((a[1] + b[1] + c[1]) / 3 - y0 - d / 2) < 0) n = n.map((t) => -t);
    const l = Math.hypot(...n) || 1, u = n.map((t) => t / l);
    polys.push({ pts: [a, b, c].map((q) => q.map((t, i) => t + u[i] * lift)), n: u, mat });
  };
  const pull = (v, k) => Pk.map((t, i) => t + (v[i] - t) * k), onEdge = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, 0];
  for (const [p, q, f] of [[Dd, C, 0.6], [C, B, 0.36], [B, A, 0.55], [A, Dd, 0.42]]) {
    const m = onEdge(p, q, f);
    add(p, m, Pk, rock); add(m, q, Pk, rock);
    if (cap !== "none") { add(Pk, pull(p, 0.3), pull(m, 0.18), cap, 0.004); add(Pk, pull(m, 0.18), pull(q, 0.26), cap, 0.004); }
  }
  return leafOf(polys, { id });
}

/* ---- plan shapes ------------------------------------------------------------------------------- */
/* a polygon (x, y pairs) extruded from z0 to z1: a top and a side for every edge, normals outward */
export function extrude(pts, z0, z1, mat, o = {}) {
  let a2 = 0; pts.forEach(([x, y], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; a2 += x * y2 - x2 * y; });
  const sg = a2 > 0 ? 1 : -1, polys = [{ pts: pts.map(([x, y]) => [x, y, z1]), n: [0, 0, 1], mat: o.top || mat }];
  pts.forEach(([x, y], i) => {
    const [x2, y2] = pts[(i + 1) % pts.length], dx = x2 - x, dy = y2 - y;
    if (Math.abs(dx) + Math.abs(dy) < 1e-6) return;
    polys.push({ pts: [[x, y, z0], [x2, y2, z0], [x2, y2, z1], [x, y, z1]], n: [sg * dy, -sg * dx, 0], mat });
  });
  const l = leafOf(polys, { id: o.id });
  if (o.layer) l.layer = o.layer;
  return l;
}
/* a soft shadow on a flat surface at height z: a plan shape in the kit's cast tone, with no edge */
export function shadowPlate(pts, z, id) {
  const c = "var(--q-cast)", l = leafOf([{ pts: pts.map(([x, y]) => [x, y, z + 0.005]), n: [0, 0, 1], mat: [c, c, c], glow: true }], { id });
  l.layer = "ground"; return l;
}

/* ---- shared by batches D21 and D22 -------------------------------------------------------------- */
import { revolve as kitRevolve } from "./kit.mjs";
/* a ball (or a dome when half): a solid of revolution, r its radius, its foot at z */
export function ball(cx, cy, z, r, mat, o = {}) {
  const n = o.steps ?? 6, prof = [];
  for (let i = 0; i <= n; i++) { const t = (i / n) * Math.PI * (o.half ? 0.5 : 1); prof.push([r * Math.sin(t), (o.half ? 0 : r) + r * Math.cos(t)]); }
  if (o.half) prof[prof.length - 1] = [r, 0];
  return kitRevolve(cx, cy, z, prof, mat, { n: o.n ?? 12, sx: o.sx, sy: o.sy, mats: o.mats, id: o.id });
}
/* a puff of cloud: one low ball in cream, flat-bottomed, standing on the cloud floor at z */
export function puff(cx, cy, z, s, id) {
  return ball(cx, cy, z, 0.36 * s, "cream", { half: true, steps: 2, n: 8, sx: 1.3, id });
}
/* a beam of light with a soft falloff (night only): nine wedges, each narrower and shorter than the last, each at
   a faint opacity, so the edge and the tip fade out and no hard line shows. (x, y, z) the source and (tx, ty, tz) the
   far end, both in the world; w0 and w1 the half widths at the two ends, in cells. */
export function beam(sc, x, y, z, tx, ty, tz, w0 = 0.08, w1 = 1.0, op = 0.03) {
  if (!sc.o.night) return;
  sc.overlay.push(({ pj, S, bounds }) => {
    const [ax, ay] = pj(x, y, z); let [bx, by] = pj(tx, ty, tz);
    // the card keeps its size: the far end is pulled in along the line until the beam, with its width, lies inside the card
    if (bounds) {
      const m = w1 * S + 4; let k = 1;
      for (const [a, b, lo, hi] of [[ax, bx, bounds[0] + m, bounds[2] - m], [ay, by, bounds[1] + m, bounds[3] - m]]) { if (b > hi) k = Math.min(k, (hi - a) / (b - a)); if (b < lo) k = Math.min(k, (lo - a) / (b - a)); }
      k = Math.max(0.15, k); bx = ax + (bx - ax) * k; by = ay + (by - ay) * k;
    }
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    let svg = "";
    for (let k = 0; k < 9; k++) {
      const f = 1 - k * 0.1, len = 1 - k * 0.06, ex = ax + dx * len, ey = ay + dy * len, a = w0 * S * f, b = w1 * S * f * (0.55 + 0.45 * len);
      svg += `<path d="M${(ax + nx * a).toFixed(1)} ${(ay + ny * a).toFixed(1)}L${(ex + nx * b).toFixed(1)} ${(ey + ny * b).toFixed(1)}L${(ex - nx * b).toFixed(1)} ${(ey - ny * b).toFixed(1)}L${(ax - nx * a).toFixed(1)} ${(ay - ny * a).toFixed(1)}Z" fill="var(--vb-lit)" fill-opacity="${op}"/>`;
    }
    return { svg, bbox: null };
  });
}
/* a row of battlement blocks along a wall's top: axis "x" or "y", from a to b at the other coordinate c */
export function crenel(axis, a, b, c, z, mat, id, o = {}) {
  const out = [], step = o.step ?? 0.5, w = o.w ?? 0.26, d = o.d ?? 0.26, h = o.h ?? 0.26;
  for (let t = a; t + w <= b + 0.001; t += step) out.push(axis === "x" ? box(t, c, z, w, d, h, mat, { id: id + out.length, shadow: false }) : box(c, t, z, d, w, h, mat, { id: id + out.length, shadow: false }));
  return group(out, { id });
}
/* a spindle: an ellipsoid of revolution about the x axis (an airship's envelope, a submarine's hull), centered at
   (cx, cy, cz), half length L and radius r. o.mats gives a material for each band along its length, o.cut the
   fraction of the length kept at the nose and at the tail (a pointed end when 1); o.steps the bands, o.n the facets, o.half only the upper half (a hull afloat). */
export function spindle(cx, cy, cz, L, r, mat, o = {}) {
  const n = o.n ?? 14, st = o.steps ?? 10, polys = [], ring = (t, k) => { const a = (k / n) * Math.PI * (o.half ? 1 : 2), rr = r * Math.sqrt(Math.max(0, 1 - t * t)); return [cx + t * L, cy + Math.cos(a) * rr, cz + Math.sin(a) * rr]; };
  const tt = (i) => -1 + (2 * i) / st;
  for (let i = 0; i < st; i++) {
    const t0 = Math.max(-0.995, Math.min(0.995, tt(i))), t1 = Math.max(-0.995, Math.min(0.995, tt(i + 1))), m = o.mats ? o.mats[i % o.mats.length] : mat;
    const r0 = r * Math.sqrt(1 - t0 * t0), r1 = r * Math.sqrt(1 - t1 * t1), dx = (t1 - t0) * L, sl = -(r1 - r0) / dx;
    for (let k = 0; k < n; k++) {
      const am = ((k + 0.5) / n) * Math.PI * (o.half ? 1 : 2), nn = [sl, Math.cos(am), Math.sin(am)], l = Math.hypot(...nn);
      polys.push({ pts: [ring(t0, k), ring(t0, k + 1), ring(t1, k + 1), ring(t1, k)], n: nn.map((v) => v / l), mat: m, soft: true });
    }
  }
  return leafOf(polys, { id: o.id });
}

/* a window with a warm halo at night (the glass is the kit's; the halo makes it read as lit at a glance). face S or E. */
export function winL(sc, face, c, a0, a1, z0, z1, o = {}) {
  if (sc.o.night) {
    const am = (a0 + a1) / 2, zm = (z0 + z1) / 2, r = Math.max(a1 - a0, z1 - z0) * 0.62 + 0.1;
    sc.overlay.push(({ pj, S }) => {
      const [cx, cy] = face === "S" ? pj(am, c + 0.06, zm) : pj(c + 0.06, am, zm), k = r * S;
      return { svg: `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(k * 0.9).toFixed(1)}" ry="${k.toFixed(1)}" fill="var(--vb-lit)" fill-opacity=".16"/><ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(k * 0.5).toFixed(1)}" ry="${(k * 0.6).toFixed(1)}" fill="var(--vb-lit)" fill-opacity=".34"/>`, bbox: [cx - k, cy - k, cx + k, cy + k] };
    });
  }
  return windowAt(face, c, a0, a1, z0, z1, o);
}
/* a shutter slit in a dome: a dark strip along a meridian of the sphere (center cx, cy, zc, radius R) on the east side,
   from angle th0 to th1 off the vertical, w wide */
export function slit(cx, cy, zc, R, th0, th1, w, id, n = 8) {
  const P = (th, dy, lift) => { const rr = R * (1 + lift); return [cx + rr * Math.sin(th), cy + dy, zc + rr * Math.cos(th)]; }, polys = [], hh = V("hole"), flat = [hh, hh, hh];
  for (let i = 0; i < n; i++) {
    const a = th0 + ((th1 - th0) * i) / n, b = th0 + ((th1 - th0) * (i + 1)) / n, m = (a + b) / 2;
    polys.push({ pts: [P(a, -w / 2, 0.012), P(a, w / 2, 0.012), P(b, w / 2, 0.012), P(b, -w / 2, 0.012)], n: [Math.sin(m), 0, Math.cos(m)], mat: flat, glow: true });
  }
  return leafOf(polys, { id });
}
/* a hull seen through the water: the lower half of a spindle as a soft dark shape under the surface (flat, in the camera) */
export function underwater(sc, cx, cy, cz, L, r, sea, id) {
  flatDrawing(sc, ({ pj, S }) => {
    const pts = [];
    for (let i = 0; i <= 14; i++) { const t = -1 + (2 * i) / 14, rr = r * Math.sqrt(Math.max(0, 1 - t * t)); for (let k = 0; k <= 8; k++) { const a = Math.PI + (k / 8) * Math.PI; pts.push(pj(cx + t * L, cy + Math.cos(a) * rr, cz + Math.sin(a) * rr)); } }
    for (let i = 0; i <= 14; i++) { const t = -1 + (2 * i) / 14, rr = r * Math.sqrt(Math.max(0, 1 - t * t)); pts.push(pj(cx + t * L, cy + rr, cz), pj(cx + t * L, cy - rr, cz)); }
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const lo = [], up = []; for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of pts.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    const h = lo.slice(0, -1).concat(up.slice(0, -1));
    const cxs = h.reduce((a, p) => a + p[0], 0) / h.length, cys = h.reduce((a, p) => a + p[1], 0) / h.length;
    const poly = (k, op) => `<path d="M${h.map((p) => `${(cxs + (p[0] - cxs) * k).toFixed(1)} ${(cys + (p[1] - cys) * k).toFixed(1)}`).join("L")}Z" fill="var(--vb-deep)" fill-opacity="${op}"/>`;
    const xs = h.map((p) => p[0]), ys = h.map((p) => p[1]);
    return { svg: poly(1.0, 0.22) + poly(0.82, 0.22) + poly(0.6, 0.2), bbox: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
  }, cx, cy);
}
