/* The Mountain cabin from outside, in isometric (design batch D18).

   Five steps, each adding a volume to the one before (as Field quarters' outside does):
     1 Lean-to         an olive tarp on two poles over a log back wall, a fire ring, a bedroll
     2 Trapper's hut   + a log hut (the lean-to becomes its woodshed), a flag on the ridge
     3 Log cabin       + a cross-gabled front room, a stone chimney, a porch on posts
     4 Chalet          + the front room rises a storey (board and batten) with a balcony and carved beams
     5 Summit station  + a stone-footed lookout tower with a mast and a weather screen
   Rare finish: log ends stacked at the corners, a stone chimney, carved beams and rafter ends, painted
   doors and shutters, a lantern, a woodpile, snow on every roof.
   World: x east, y south, z up; the scene is 12 by 8 so the camera turns about (6, 4) in every step.

   This module is also the small library the desert outpost uses (prism, lathe, arch, palm, window and
   door furniture, a render that takes the lathe bands' strokes off). Nothing here edits the kit. */

import { box, cyl, slope, revolve, roofWing, group, render as kitRender, rot as camRot, rotVec, rbb, sep, screenOverlap } from "./kit.mjs";
import { leafOf } from "./hero.mjs";

export const W = 12, D = 8;
const K = Math.SQRT1_2;
const V = (n) => `var(--vb-${n})`;
export const WIN = ["var(--q-win-hi)", "var(--q-win)", "var(--q-win-lo)"];
const flat3 = (c) => [c, c, c];
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---- shapes ---------------------------------------------------------------- */
/* A prism: the outline pts ([a, z] pairs; a is x when axis is "y", y when axis is "x") extruded along
   the other horizontal axis from c0 for t. Faces carry outward normals from the outline's winding. */
export function prism(axis, pts, c0, t, mat, o = {}) {
  const m3 = (a, z, c) => (axis === "y" ? [a, c, z] : [c, a, z]);
  const nv = (na, nz) => (axis === "y" ? [na, 0, nz] : [0, na, nz]);
  const n = pts.length, c1 = c0 + t;
  let a2 = 0; for (let i = 0; i < n; i++) { const [a0, z0] = pts[i], [a1, z1] = pts[(i + 1) % n]; a2 += a0 * z1 - a1 * z0; }
  const sg = a2 > 0 ? 1 : -1, cap = axis === "y" ? [0, 1, 0] : [1, 0, 0];
  const polys = [{ pts: pts.map(([a, z]) => m3(a, z, c1)), n: cap, mat }, { pts: pts.map(([a, z]) => m3(a, z, c0)), n: cap.map((v) => -v), mat }];
  for (let i = 0; i < n; i++) {
    const [a0, z0] = pts[i], [a1, z1] = pts[(i + 1) % n], dx = a1 - a0, dz = z1 - z0;
    if (Math.abs(dx) + Math.abs(dz) < 1e-6) continue;
    polys.push({ pts: [m3(a0, z0, c0), m3(a1, z1, c0), m3(a1, z1, c1), m3(a0, z0, c1)], n: nv(sg * dz, -sg * dx), mat });
  }
  if (o.lines) polys[0].lines = o.lines, polys[0].lineMat = o.lineMat || mat;
  return leafOf(polys, { id: o.id });
}
/* An arch: a rectangle a0..a1 by z0..z1 with a half circle on top. */
export function archPts(a0, a1, z0, z1, n = 6) {
  const r = (a1 - a0) / 2, zs = z1 - r, c = (a0 + a1) / 2, p = [[a0, z0], [a1, z0]];
  for (let i = 0; i <= n; i++) { const th = (i / n) * Math.PI; p.push([c + r * Math.cos(th), zs + r * Math.sin(th)]); }
  return p;
}
/* A flat sheet (double sided) from 3D points; the normal from the winding, tilted as given. */
export function sheet(pts3, mat, nTop) {
  const [a, b, c] = pts3, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  let n = nTop || [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  if (!nTop && n[2] < 0) n = n.map((q) => -q);
  return [{ pts: pts3, n, mat }, { pts: pts3, n: n.map((q) => -q), mat }];
}

/* ---- round things: a lathe profile drawn as one silhouette (as hero.mjs's bell) ------------------ */
function unrot(x, y, view, w, d) { switch (view & 3) { case 0: return [x, y]; case 1: return [y, d - x]; case 2: return [w - x, d - y]; default: return [w - y, x]; } }
const N_VIEW = [[1, 1, 0], [1, -1, 0], [-1, -1, 0], [-1, 1, 0]];
const mark = (name, k) => `var(--vb-${name}-${k},var(--vb-${name}-${k}))`;
/* prof: [radius, height] pairs from the top down to the base. mat: a material name (so the three tones
   exist as variables). o.top: the top is a flat disc (a jar's mouth, a chimney pot): drawn as an ellipse
   in the lightest tone, with a dark mouth when o.mouth is a radius. */
export function lathe(wx, wy, z0, view, w, d, prof, mat, o = {}) {
  const [ax, ay] = camRot(wx, wy, view, w, d), nW = N_VIEW[view & 3];
  const pt = (du, z) => { const [x, y] = unrot(ax + du, ay - du, view, w, d); return [x, y, z0 + z]; };
  const rb = prof[prof.length - 1][0], zb = prof[prof.length - 1][1], [rt, zt] = prof[0], top = !!o.top && rt > 0;
  const band = (f0, f1, ins) => {
    const p = [], rr = (r) => Math.max(0, r - ins), steps = 7;
    if (top) for (let k = 0; k <= steps; k++) { const f = f0 + (f1 - f0) * k / steps; p.push(pt(K * rr(rt) * f, zt + K * rr(rt) * Math.sqrt(Math.max(0, 1 - f * f)))); }
    for (let i = top ? 1 : 0; i < prof.length; i++) p.push(pt(K * rr(prof[i][0]) * f1, prof[i][1]));
    if (rb > 0) for (let k = 0; k <= steps; k++) { const f = f1 + (f0 - f1) * k / steps; p.push(pt(K * rr(rb) * f, zb - K * rr(rb) * Math.sqrt(Math.max(0, 1 - f * f)))); }
    for (let i = prof.length - 1; i >= (top ? 1 : 0); i--) p.push(pt(K * rr(prof[i][0]) * f0, prof[i][1]));
    return p;
  };
  const tone = [V(mat + "-hi"), V(mat), V(mat + "-lo")];
  const polys = [{ pts: band(-1, 1, 0), n: nW, mat: tone }];
  polys.push({ pts: band(-1, -1 / 3, 0.012), n: nW, mat: flat3(mark(mat, "hi")) }, { pts: band(1 / 3, 1, 0.012), n: nW, mat: flat3(mark(mat, "lo")) });
  if (top) {
    const e = (r, dz) => { const p = []; for (let k = 0; k < 14; k++) { const th = (k / 14) * Math.PI * 2; p.push(pt(K * r * Math.cos(th), zt + dz + K * r * Math.sin(th))); } return p; };
    polys.push({ pts: e(rt, 0.004), n: nW, mat: flat3(V(mat + "-hi")) });
    if (o.mouth) polys.push({ pts: e(o.mouth, 0.008), n: nW, mat: flat3(V("hole")) });
  }
  return leafOf(polys, { id: o.id });
}
/* the kit's render, then the lathe bands lose their strokes (one outline round the round thing) */
export function render(scene, cam, o) {
  const r = kitRender(scene, cam, o);
  r.svg = r.svg.replace(/(fill="var\(--vb-[a-zA-Z]+-(?:hi|lo),var\(--vb-[a-zA-Z]+-(?:hi|lo)\)\)")\/>/g, '$1 stroke="none"/>');
  r.body = r.svg; r.bytes = Buffer.byteLength(r.svg);
  return r;
}

/* ---- furniture of a wall ----------------------------------------------------------------------- */
/* A box in a wall's own terms: face S (y = c, outward +y), E (x = c, +x), N (y = c, -y), W (x = c, -x);
   a0..a1 along it, z0..z1 up it, u0..u1 outward from the face. */
export function fb(face, c, a0, a1, z0, z1, u0, u1, mat, o = {}) {
  if (face === "S") return box(a0, c + u0, z0, a1 - a0, u1 - u0, z1 - z0, mat, o);
  if (face === "E") return box(c + u0, a0, z0, u1 - u0, a1 - a0, z1 - z0, mat, o);
  if (face === "N") return box(a0, c - u1, z0, a1 - a0, u1 - u0, z1 - z0, mat, o);
  return box(c - u1, a0, z0, u1 - u0, a1 - a0, z1 - z0, mat, o);
}
/* a window: glass, frame, mullions, sill, and shutters (o.shut: a material) */
export function windowAt(face, c, a0, a1, z0, z1, o = {}) {
  const f = 0.06, out = [], fm = o.frame || "woodDark", mid = (a0 + a1) / 2;
  out.push(fb(face, c, a0, a1, z0, z1, 0, 0.03, WIN));
  out.push(fb(face, c, a0 - f, a0 + f, z0 - f, z1 + f, 0, 0.08, fm), fb(face, c, a1 - f, a1 + f, z0 - f, z1 + f, 0, 0.08, fm));
  out.push(fb(face, c, a0, a1, z1 - f, z1 + f, 0, 0.08, fm), fb(face, c, a0, a1, z0 - f, z0 + f, 0, 0.08, fm));
  out.push(fb(face, c, mid - 0.025, mid + 0.025, z0, z1, 0, 0.07, fm));
  if (o.cross !== false) out.push(fb(face, c, a0, a1, (z0 + z1) / 2 - 0.02, (z0 + z1) / 2 + 0.02, 0, 0.07, fm));
  out.push(fb(face, c, a0 - 0.1, a1 + 0.1, z0 - 0.1, z0 - f, 0, 0.17, o.sill || "stone"));
  if (o.shut) for (const [s0, s1] of [[a0 - f - 0.32, a0 - f], [a1 + f, a1 + f + 0.32]]) out.push(fb(face, c, s0, s1, z0 - f, z1 + f, 0, 0.07, o.shut, { boards: 0.1, lineMat: o.shut }));
  return out;
}
/* a plank door: frame, leaf, a brass knob, a step */
export function doorAt(face, c, a0, a1, z1, o = {}) {
  const j = 0.09, out = [], mid = (a0 + a1) / 2;
  out.push(fb(face, c, a0 - j, a0, 0, z1 + j, 0, 0.1, o.frame || "woodDark"), fb(face, c, a1, a1 + j, 0, z1 + j, 0, 0.1, o.frame || "woodDark"), fb(face, c, a0 - j, a1 + j, z1, z1 + j, 0, 0.1, o.frame || "woodDark"));
  out.push(fb(face, c, a0, a1, 0, z1, 0, 0.05, o.leaf || "red", { boards: 0.17, lineMat: o.leaf || "red" }));
  out.push(fb(face, c, a1 - 0.2, a1 - 0.13, z1 * 0.45, z1 * 0.45 + 0.07, 0.05, 0.1, "brass"));
  out.push(fb(face, c, a0 - 0.15, a1 + 0.15, 0, 0.07, 0, 0.42, "stone"));
  return out;
}

/* ---- logs, roofs, stones ------------------------------------------------------------------------- */
const COURSE = 0.3;
/* A log wall block, with its log ends stacked at the four corners (alternating along x and y). */
export function logBlock(x0, y0, x1, y1, z0, h, o = {}) {
  const wall = o.wall || "wood", end = o.end || "cork", out = [], top = z0 + h, cs = [];
  for (let z = z0 + COURSE; z < top - 0.05; z += COURSE) cs.push(z);
  out.push(box(x0, y0, z0, x1 - x0, y1 - y0, h, wall, { courses: cs, lineMat: "woodDark", shadow: o.shadow }));
  const n = cs.length;
  for (const [cx, cy, sx, sy] of [[x0, y0, -1, -1], [x1, y0, 1, -1], [x0, y1, -1, 1], [x1, y1, 1, 1]]) {
    if (o.skip && o.skip.some(([qx, qy]) => qx === cx && qy === cy)) continue;
    for (let k = 0; k < n + 1; k++) {
      const zz = z0 + k * COURSE + 0.02, th = COURSE - 0.05, along = (k + (sx + sy > 0 ? 1 : 0)) % 2 === 0, e = 0.2, w = 0.27;
      if (zz + th > top + 0.01) continue;
      if (along) out.push(box(sx > 0 ? cx - w : cx - e, sy > 0 ? cy - w : cy, zz, w + e, w, th, end));
      else out.push(box(sx > 0 ? cx - w : cx, sy > 0 ? cy - w : cy - e, zz, w, w + e, th, end));
    }
  }
  return out;
}
/* A gabled roof with its snow cap: one group (shingles, fascia, gables, then the snow over them). */
export function snowRoof(x0, y0, x1, y1, z, h, o = {}) {
  const axis = o.axis || "x", mat = o.mat || "woodDark", e = o.e ?? 0.26, t = 0.12;
  const parts = [roofWing(x0, y0, x1, y1, z, h, mat, { axis, ends: o.ends || ["open", "open"], ovr: o.ovr || [0.3, 0.3], shrink: o.shrink || [0.3, 0.3], gableMat: o.gable || "wood", fascia: o.fascia || "wood", id: (o.id || "roof") + "-r" })];
  if (o.snow !== false) {
    const C = axis === "x" ? y1 - y0 : x1 - x0, hs = C / 2, k = h / hs, hh = h - k * e, zz = z + k * e + 0.07;
    const [a0, a1] = axis === "x" ? [x0 + (o.ends && o.ends[0] !== "open" ? 0 : 0.08), x1 - (o.ends && o.ends[1] !== "open" ? 0 : 0.08)] : [y0 + (o.ends && o.ends[0] !== "open" ? 0 : 0.08), y1 - (o.ends && o.ends[1] !== "open" ? 0 : 0.08)];
    parts.push(axis === "x" ? roofWing(a0, y0 + e, a1, y1 - e, zz, hh, "snow", { axis, ends: ["flat", "flat"], t: 0.1, id: (o.id || "roof") + "-s" }) : roofWing(x0 + e, a0, x1 - e, a1, zz, hh, "snow", { axis, ends: ["flat", "flat"], t: 0.1, id: (o.id || "roof") + "-s" }));
  }
  return group(parts, { id: o.id || "roof" });
}
/* A stone stack (chimney) that narrows once: base, shaft, cap with a pot, courses as lines. */
export function stoneStack(x, y, w, d, z0, z1, o = {}) {
  const out = [], cs = []; for (let z = z0 + 0.3; z < z1; z += 0.3) cs.push(z);
  const sh = 0.22;
  out.push(box(x - sh * 0.4, y - sh * 0.4, z0, w + sh * 0.8, d + sh * 0.8, o.base ?? 0.9, "stone", { courses: [z0 + 0.3, z0 + 0.6], lineMat: "stone" }));
  out.push(box(x, y, z0 + (o.base ?? 0.9), w, d, z1 - z0 - (o.base ?? 0.9), "stone", { courses: cs.filter((q) => q > z0 + (o.base ?? 0.9)), lineMat: "stone" }));
  out.push(box(x - 0.07, y - 0.07, z1, w + 0.14, d + 0.14, 0.1, "stone"));
  out.push(box(x + w * 0.2, y + d * 0.2, z1 + 0.1, w * 0.6, d * 0.6, 0.16, "iron"));
  if (o.snow !== false) out.push(box(x - 0.05, y - 0.05, z1 + 0.1, w + 0.1, d + 0.1, 0.05, "snow"));
  return out;
}

/* ---- trees --------------------------------------------------------------------------------------- */
export function pine(x, y, h, view, k = 1) {
  const r = 0.62 * k, prof = [[0, h], [0.34 * r, h * 0.8], [0.14 * r, h * 0.8], [0.62 * r, h * 0.58], [0.26 * r, h * 0.58], [r, h * 0.34], [0.34 * r, h * 0.34], [0.34 * r, h * 0.22]];
  const g = group([box(x - 0.09 * k, y - 0.09 * k, 0, 0.18 * k, 0.18 * k, h * 0.3, "woodDark"), lathe(x, y, 0, view, W, D, prof, "pine", { id: "pine" + x })], { id: "pine-" + x + "-" + y });
  g.bb = [x - 0.3 * k, y - 0.3 * k, 0, x + 0.3 * k, y + 0.3 * k, h]; // sorted by its trunk
  return g;
}
export function palm(x, y, h, view, o = {}) {
  const lean = o.lean || 0, parts = [];
  parts.push(lathe(x, y, 0, view, o.W ?? W, o.D ?? D, [[0.1, h], [0.12, h * 0.8], [0.15, h * 0.4], [0.2, 0.05], [0.24, 0]], "cork", { id: "trunk" }));
  const cx = x, cy = y, zt = h, polys = [], n = 8;
  for (let i = 0; i < n; i++) {
    const th = (i / n) * Math.PI * 2 + (o.turn || 0.3), dx = Math.cos(th), dy = Math.sin(th), L = 1.25 + hash(i + (o.seed || 0)) * 0.35, up = 0.3 + hash(i * 3 + 1) * 0.2, droop = 0.95 + hash(i * 5 + 2) * 0.35;
    const N = 6, left = [], right = [];
    for (let s = 0; s <= N; s++) {
      const u = s / N, px = cx + dx * L * u, py = cy + dy * L * u, pz = zt + up * u * 1.4 - droop * u * u + 0.02;
      const wd = 0.3 * Math.pow(Math.sin(Math.PI * Math.min(0.98, u * 0.92 + 0.04)), 0.8) * (s % 2 ? 0.62 : 1);
      left.push([px - dy * wd, py + dx * wd, pz]); right.push([px + dy * wd, py - dx * wd, pz]);
    }
    const ring = [...left, ...right.reverse()], slopeN = (up * 1.4 - droop * 1.0) / L;
    polys.push(...sheet(ring, V("leaf"), [dx * -slopeN * 1.1, dy * -slopeN * 1.1, 1]).map((q) => ({ ...q, mat: [V("leaf-hi"), V("leaf"), V("leaf-lo")] })));
  }
  parts.push(leafOf(polys, { id: "fronds" }));
  parts.push(box(x - 0.13, y - 0.13, h - 0.08, 0.26, 0.26, 0.2, "woodDark"));
  const g = group(parts, { id: "palm-" + x + "-" + y });
  g.bb = [x - 0.3, y - 0.3, 0, x + 0.3, y + 0.3, h + 0.3]; // sorted by its trunk: the fronds reach further but stand clear of everything
  return g;
}

/* ---- small things -------------------------------------------------------------------------------- */
export function pole(x, y, z0, h, w = 0.12, mat = "woodDark") { return box(x - w / 2, y - w / 2, z0, w, w, h, mat); }
/* a pennant on a pole: a triangle prism on the x-z plane, flying toward +x */
export function pennant(x, y, z, len = 0.5, mat = "blue", h = 1.3) {
  return [pole(x, y, z, h, 0.05, "iron"), prism("y", [[x + 0.02, z + h - 0.02], [x + 0.02 + len, z + h - 0.13], [x + 0.02, z + h - 0.26]], y - 0.012, 0.024, mat)];
}
export function fireRing(x, y, view) {
  const out = [], n = 9;
  out.push(cyl(x, y, 0, 0.36, 0.05, "hole"));
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, px = x + Math.cos(a) * 0.4, py = y + Math.sin(a) * 0.4; out.push(box(px - 0.1, py - 0.1, 0, 0.2, 0.2, 0.15 + (i % 2) * 0.05, "stone")); }
  out.push(box(x - 0.12, y - 0.05, 0.05, 0.24, 0.1, 0.09, "woodDark"), cyl(x, y, 0.1, 0.1, 0.22, "marigold"), cyl(x, y, 0.2, 0.05, 0.2, "lit"));
  return group(out, { id: "fire-" + x });
}
export function woodpile(x, y, len = 1.1) {
  const out = []; let id = 0;
  for (const [row, n] of [[0, 4], [1, 3], [2, 2]]) for (let i = 0; i < n; i++) out.push(box(x + (i + row * 0.5) * 0.24, y, row * 0.22, 0.22, len, 0.22, i % 2 ? "cork" : "wood", { id: "log" + id++ }));
  return group(out, { id: "pile-" + x });
}

/* ---- the ground ---------------------------------------------------------------------------------- */
function ground(sc, view) {
  sc.floor.push(box(0, 0, -0.3, W, D, 0.3, "stone", { id: "slab" }));
  // gravel and trampled snow round the cabin
  sc.floor.push(box(0.6, 2.2, 0, 10.8, 5.0, 0.03, "dirt", { id: "yard" }));
  // snow drifts along the front and the sides, as low discs
  const drifts = [[1.5, 7.6, 0.8], [3.4, 7.7, 0.65], [5.2, 7.6, 0.9], [9.4, 7.6, 0.85], [11.5, 7.5, 0.7], [11.6, 5.6, 0.7], [10.9, 2.0, 0.6]];
  // (low rounded mounds drawn without an edge, in the snow's own three tones: the discs they replace had a dark rim)
  drifts.forEach(([x, y, r], i) => { const h = 0.14 + (i % 3) * 0.03; sc.floor.push(revolve(x, y, 0, [[0, h], [0.5 * r, h * 0.88], [0.86 * r, h * 0.45], [r, 0]], "snow", { n: 8, sx: 1, sy: 1, glow: true, id: "drift" + i })); });
}
/* A peak: four faces rising from a rectangle to an apex, each split along a crease into two facets (two tones, so it reads
   as rock and not as a slab), and a jagged snow cap on every facet's upper part. (The stone wedges this replaces, each one
   smooth ramp with a white top, read as roofs and buildings.) */
function peak(x0, y0, w, d, h, ax, ay, id) {
  const A = [x0, y0, 0], B = [x0 + w, y0, 0], C = [x0 + w, y0 + d, 0], Dd = [x0, y0 + d, 0], P = [x0 + w * ax, y0 + d * ay, h], polys = [];
  const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const add = (a, b, c, mat, lift = 0) => {
    let n = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
    if (n[0] * ((a[0] + b[0] + c[0]) / 3 - x0 - w / 2) + n[1] * ((a[1] + b[1] + c[1]) / 3 - y0 - d / 2) < 0) n = n.map((t) => -t);
    const l = Math.hypot(...n) || 1, u = n.map((t) => t / l);
    polys.push({ pts: [a, b, c].map((q) => q.map((t, i) => t + u[i] * lift)), n: u, mat });
  };
  const pull = (v, k) => P.map((t, i) => t + (v[i] - t) * k), onEdge = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, 0];
  const faces = [[Dd, C, 0.6], [C, B, 0.36], [B, A, 0.55], [A, Dd, 0.42]];
  for (const [p, q, f] of faces) {
    const m = onEdge(p, q, f);
    add(p, m, P, "stone"); add(m, q, P, "stone");
    // the cap: the apex end of each facet, its lower corners pulled in by different amounts so the snow line is jagged
    add(P, pull(p, 0.52), pull(m, 0.34), "snow", 0.004); add(P, pull(m, 0.34), pull(q, 0.46), "snow", 0.004);
  }
  return leafOf(polys, { id });
}
function rocks(sc) {
  // the range behind: three snow-capped peaks rising to the north, with boulders between
  const rg = [];
  for (const [x, w, h, ax, k] of [[0, 3.6, 2.3, 0.42, "a"], [8.2, 3.8, 2.7, 0.55, "b"], [3.6, 4.6, 1.2, 0.4, "c"]]) rg.push(peak(x, 0, w, 1.7, h, ax, 0.2, "ridge" + k));
  sc.solids.push(group(rg, { id: "ridge-row" }));
  sc.solids.push(box(1.6, 1.9, 0, 1.0, 0.7, 0.6, "stone", { id: "rock1" }), box(1.75, 1.95, 0.6, 0.7, 0.5, 0.07, "snow"));
  sc.solids.push(box(9.6, 1.9, 0, 1.2, 0.8, 0.8, "stone", { id: "rock2" }), box(9.75, 1.95, 0.8, 0.9, 0.6, 0.07, "snow"));
  sc.solids.push(box(0.4, 5.9, 0, 0.7, 0.6, 0.4, "stone", { id: "rock3" }), box(10.9, 6.1, 0, 0.8, 0.7, 0.5, "stone", { id: "rock4" }));
}

/* ---- the five steps -------------------------------------------------------------------------------- */
const HUT = { x0: 4.4, y0: 2.6, x1: 8.0, y1: 5.6 }, EXT = { x0: 1.9, y0: 2.9, x1: 4.4, y1: 5.4 }, LEAN = { x0: 8.0, y0: 3.0, x1: 10.2, y1: 5.2 };
const WH = 1.9;

function leanTo(sc, step) {
  const { x0, y0, x1, y1 } = LEAN, zN = 1.05, zS = 1.75;
  sc.solids.push(group([
    ...(step === 1 ? logBlock(x0, y0, x0 + 0.3, y1, 0, zN + 0.05, { wall: "woodDark", end: "wood", skip: [] }) : []),
    box(x0, y0, 0, x1 - x0, 0.3, zN + 0.12, "wood", { courses: [0.3, 0.6, 0.9], lineMat: "woodDark", id: "lean-back" }),
    prism("x", [[y0, 0], [y1 - 0.1, 0], [y1 - 0.1, zS], [y0, zN + 0.1]], x1 - 0.25, 0.25, "wood", { id: "lean-side-e", lines: [] }),
    prism("x", [[y0, 0], [y1 - 0.1, 0], [y1 - 0.1, zS], [y0, zN + 0.1]], x0, 0.25, "woodDark", { id: "lean-side-w" }),
  ], { id: "lean-walls" }));
  // the tarp: a thick sheet from the high front to the low back, with a rope along its edge and a little snow
  sc.solids.push(group([
    prism("x", [[y0 - 0.15, zN + 0.1], [y1 + 0.25, zS + 0.1], [y1 + 0.25, zS + 0.2], [y0 - 0.15, zN + 0.2]], x0 - 0.2, x1 - x0 + 0.4, "olive", { id: "tarp" }),
    prism("x", [[y0 + 0.2, zN + 0.2 + 0.05 + (zS - zN) * 0.1], [y1 - 0.2, zS + 0.2 - 0.04], [y1 - 0.2, zS + 0.26 - 0.04], [y0 + 0.2, zN + 0.26 + (zS - zN) * 0.1]], x0 + 0.1, x1 - x0 - 0.2, "snow", { id: "tarp-snow" }),
    box(x0 - 0.2, y1 + 0.2, zS + 0.0, x1 - x0 + 0.4, 0.05, 0.1, "rope"),
  ], { id: "tarp-g" }));
  for (const px of [x0 - 0.02, x1 - 0.1]) sc.solids.push(box(px, y1 + 0.1, 0, 0.12, 0.12, zS + 0.1, "woodDark", { id: "post" + px }));
  // inside: a bedroll and a lantern box
  sc.solids.push(group([box(x0 + 0.45, y0 + 0.5, 0.0, 1.4, 0.55, 0.18, "cloth"), box(x0 + 0.45, y0 + 0.5, 0.18, 1.4, 0.18, 0.14, "red"), box(x1 - 0.7, y0 + 0.4, 0, 0.3, 0.3, 0.3, "iron"), box(x1 - 0.65, y0 + 0.45, 0.3, 0.2, 0.2, 0.2, "lit")], { id: "lean-in" }));
}

export function build(step, view = 0) {
  const sc = { W, D, floor: [], back: [], ground: [], solids: [], autoGround: true };
  ground(sc, view); rocks(sc);
  const S = sc.solids;
  // trees
  S.push(pine(1.0, 2.4, 3.3, view, 1.15), pine(11.0, 2.3, 3.0, view), pine(10.9, 6.9, 2.1, view, 0.8));
  if (step >= 3 && step < 5) S.push(pine(0.9, 6.9, 2.4, view, 0.9));
  // the fire ring and a chopping block stay in front of the lean-to
  S.push(fireRing(step === 1 ? 6.8 : 9.2, step === 1 ? 5.4 : 6.5, view));
  S.push(group([cyl(step === 1 ? 5.4 : 7.6, step === 1 ? 5.6 : 6.9, 0, 0.26, 0.38, "cork"), box(step === 1 ? 5.65 : 7.85, step === 1 ? 5.5 : 6.8, 0.38, 0.5, 0.06, 0.05, "iron")], { id: "block" }));
  leanTo(sc, step);
  if (step === 1) { S.push(...pennant(7.0, 3.6, 0, 0.5, "blue", 1.6)); return sc; }

  // ---- 2 the hut
  const { x0, y0, x1, y1 } = HUT;
  const lowEnd = step >= 3 ? "low" : "open";
  S.push(group(logBlock(x0, y0, x1, y1, 0, WH, { shadow: [x0, y0, x1, y1] }), { id: "hut" }));
  S.push(snowRoof(step >= 3 ? x0 : x0 - 0.3, y0 - 0.3, x1 + 0.3, y1 + 0.3, WH, 1.15, { axis: "x", ends: [step >= 4 ? "flat" : lowEnd, "open"], ovr: [0, 0.3], id: "hut-roof" }));
  S.push(...doorAt("S", y1, 5.1, 6.1, 1.6, { leaf: "red" }), ...windowAt("S", y1, 6.8, 7.6, 0.85, 1.5, { shut: "pine" }));
  S.push(...pennant(6.3, 4.0, WH + 1.05, 0.55, "blue", 1.1));
  // rafter ends under the east gable
  for (const z of [WH + 0.3, WH + 0.65]) S.push(fb("E", x1, 3.1, 5.1, z, z + 0.1, 0, 0.45, "woodDark"));
  S.push(woodpile(8.35, 3.4, 1.1));
  S.push(fb("S", y1, 4.65, 4.95, 0.0, 0.5, 0, 0.1, "woodDark"));
  if (step === 2) return finish(sc);

  // ---- 3 the cabin: a cross-gabled front room, a chimney, a porch
  const e = EXT;
  const chim = step >= 4 ? 5.1 : 3.5;
  S.push(group(logBlock(e.x0, e.y0, e.x1, e.y1, 0, WH, { shadow: [e.x0, e.y0, e.x1, e.y1], skip: [[e.x1, e.y0], [e.x1, e.y1]] }), { id: "ext" }));
  if (step === 3) {
    S.push(snowRoof(e.x0, e.y0 - 0.3, e.x1, e.y1 + 0.5, WH, 0.9, { axis: "y", ends: ["open", "open"], ovr: [0.3, 0.5], shrink: [0, 0], id: "ext-roof", e: 0.22 }));
    S.push(...windowAt("S", e.y1, 2.5, 3.5, 0.8, 1.45, { shut: "red" }));
    for (const z of [WH + 0.25, WH + 0.5]) S.push(fb("S", e.y1, 2.0, 4.3, z, z + 0.09, 0, 0.45, "woodDark"));
    S.push(fb("S", e.y1, 2.9, 3.1, WH + 0.1, WH + 0.78, 0, 0.5, "woodDark"));
  }
  S.push(group(stoneStack(1.25, 3.3, 0.65, 0.7, 0, chim, { base: 1.0 }), { id: "chimney" }));
  S.push(box(1.85, 3.5, 0.5, 0.1, 0.3, 0.3, "stone"));
  // the porch on posts before the hut's door
  S.push(group([
    prism("x", [[5.6, 1.78], [6.95, 1.5], [6.95, 1.6], [5.6, 1.88]], 4.65, 2.0, "woodDark", { id: "porch-roof" }),
    prism("x", [[5.75, 1.9], [6.9, 1.64], [6.9, 1.7], [5.75, 1.96]], 4.75, 1.8, "snow", { id: "porch-snow" }),
    box(4.7, 6.8, 0, 0.14, 0.14, 1.55, "wood"), box(6.5, 6.8, 0, 0.14, 0.14, 1.55, "wood"),
    box(4.7, 5.62, 0, 2.0, 1.25, 0.12, "woodDark", { boards: 0.0, id: "porch-deck" }),
    box(4.8, 6.7, 0.12, 0.05, 0.05, 0.5, "woodDark"), box(6.45, 6.7, 0.12, 0.05, 0.05, 0.5, "woodDark"), box(4.7, 6.82, 0.62, 2.0, 0.08, 0.07, "woodDark"),
    box(4.62, 6.78, 1.35, 2.16, 0.18, 0.16, "wood"),
  ].filter(Boolean), { id: "porch" }));
  // a lantern by the door
  S.push(fb("S", y1, 6.3, 6.45, 1.15, 1.45, 0.05, 0.2, "iron"), fb("S", y1, 6.33, 6.42, 1.2, 1.4, 0.08, 0.17, "lit"));
  if (step === 3) return finish(sc);

  // ---- 4 the chalet: the front room rises a storey, board and batten, a balcony, a carved gable
  const up = 3.55;
  S.push(group([box(e.x0, e.y0, WH, e.x1 - e.x0, e.y1 - e.y0, up - WH, "wood", { boards: 0.28, lineMat: "woodDark", id: "upper" }), box(e.x0 - 0.1, e.y0 - 0.1, WH - 0.12, e.x1 - e.x0 + 0.2, e.y1 - e.y0 + 0.2, 0.16, "woodDark")], { id: "upper-g" }));
  S.push(snowRoof(e.x0 - 0.3, e.y0 - 0.9, e.x1 + 0.3, e.y1 + 1.0, up, 1.15, { axis: "y", ends: ["open", "open"], ovr: [0.9, 1.0], shrink: [0.0, 0.0], id: "chalet-roof", e: 0.24 }));
  // the balcony before the upper storey: a floor on posts, a rail of turned balusters
  const bx0 = 2.0, bx1 = 4.3, by1 = 6.3;
  S.push(group([
    box(bx0, e.y1, WH - 0.1, bx1 - bx0, by1 - e.y1, 0.14, "woodDark", { id: "bal-floor" }),
    box(bx0, by1 - 0.08, WH + 0.04, 0.1, 0.1, 0.95, "wood"),
    box(bx1 - 0.1, by1 - 0.08, WH + 0.04, 0.1, 0.1, 0.95, "wood"), box(bx0, by1 - 0.08, WH + 0.9, bx1 - bx0, 0.1, 0.1, "wood"),
    ...Array.from({ length: 9 }, (_, i) => box(bx0 + 0.15 + i * 0.25, by1 - 0.06, WH + 0.04, 0.06, 0.06, 0.88, "woodDark")),
    box(bx0, e.y1, WH + 0.04, 0.08, by1 - e.y1, 0.9, "woodDark"), box(bx1 - 0.08, e.y1, WH + 0.04, 0.08, by1 - e.y1, 0.9, "woodDark"),
    box(bx0 + 0.05, by1 - 0.08, 0, 0.14, 0.14, WH - 0.1, "wood"), box(bx1 - 0.2, by1 - 0.08, 0, 0.14, 0.14, WH - 0.1, "wood"),
  ].filter(Boolean), { id: "balcony" }));
  // the balcony door and its window, high up (the door reuses the ground-floor furniture, lifted)
  S.push(...windowAt("S", e.y1, 2.3, 2.85, WH + 0.55, WH + 1.3, { shut: "red" }), fb("S", e.y1, 3.15, 3.85, WH + 0.14, WH + 1.45, 0, 0.06, "blue", { boards: 0.18, lineMat: "blue" }), fb("S", e.y1, 3.1, 3.9, WH + 1.45, WH + 1.55, 0, 0.1, "woodDark"), fb("S", e.y1, 3.1, 3.2, WH + 0.14, WH + 1.45, 0, 0.1, "woodDark"), fb("S", e.y1, 3.8, 3.9, WH + 0.14, WH + 1.45, 0, 0.1, "woodDark"));
  // carved beams at the gable
  for (const [z, ln] of [[up + 0.28, 3.3], [up + 0.62, 2.6]]) S.push(fb("S", e.y1, e.x0 + 1.25 - ln / 2, e.x0 + 1.25 + ln / 2, z, z + 0.12, 0.0, 0.55, "woodDark", { id: "beam" + z }));
  S.push(fb("S", e.y1, 3.1, 3.2, up + 0.1, up + 0.95, 0, 0.55, "woodDark"));
  if (step === 4) return finish(sc);

  // ---- 5 the summit station: a lookout tower and a mast, a weather screen
  const tx = 0.1, ty = 5.0, tw = 1.6;
  S.push(group([
    box(tx, ty, 0, tw, tw, 2.0, "stone", { courses: [0.4, 0.8, 1.2, 1.6], lineMat: "stone", shadow: [tx, ty, tx + tw, ty + tw] }),
    box(tx + 0.05, ty + 0.05, 2.0, tw - 0.1, tw - 0.1, 1.3, "wood", { boards: 0.25, lineMat: "woodDark" }),
    box(tx - 0.12, ty - 0.12, 2.0, tw + 0.24, tw + 0.24, 0.12, "woodDark"),
    box(tx - 0.1, ty - 0.1, 3.3, tw + 0.2, tw + 0.2, 0.1, "woodDark"),
  ], { id: "tower" }));
  S.push(...windowAt("S", ty + tw - 0.05, tx + 0.3, tx + 1.3, 2.35, 2.95, { sill: "woodDark" }));
  S.push(...windowAt("E", tx + tw - 0.05, ty + 0.3, ty + 1.3, 2.35, 2.95, { sill: "woodDark" }));
  S.push(...doorAt("S", ty + tw, tx + 0.5, tx + 1.1, 1.15, { leaf: "red" }));
  S.push(snowRoof(tx - 0.35, ty - 0.35, tx + tw + 0.35, ty + tw + 0.35, 3.4, 0.95, { axis: "y", ends: ["open", "open"], ovr: [0.1, 0.1], shrink: [0.1, 0.1], id: "tower-roof", e: 0.2 }));
  // mast with a dish and a flag
  S.push(group([box(tx + 0.75, ty + 0.75, 4.3, 0.1, 0.1, 1.5, "steel"), box(tx + 0.5, ty + 0.78, 4.9, 0.6, 0.04, 0.04, "steel"), box(tx + 0.55, ty + 0.78, 5.3, 0.5, 0.04, 0.04, "steel"), box(tx + 0.6, ty + 0.6, 5.6, 0.4, 0.4, 0.1, "steel"), box(tx + 0.78, ty + 0.78, 5.8, 0.04, 0.04, 0.5, "red")], { id: "mast" }));
  // the weather screen on legs, red instrument box
  S.push(group([box(8.0, 6.3, 0, 0.08, 0.08, 0.6, "iron"), box(8.55, 6.3, 0, 0.08, 0.08, 0.6, "iron"), box(8.0, 6.3, 0.6, 0.63, 0.5, 0.45, "cream", { courses: [0.7, 0.8, 0.9, 1.0], lineMat: "stone" }), box(7.97, 6.27, 1.05, 0.69, 0.56, 0.07, "snow")], { id: "screen" }));
  S.push(group([box(9.7, 5.9, 0, 0.1, 0.1, 0.85, "iron"), box(9.5, 5.85, 0.85, 0.5, 0.2, 0.4, "red"), box(9.55, 5.9, 0.95, 0.15, 0.04, 0.12, "glass")], { id: "red-box" }));
  return finish(sc);
}
function finish(sc) { sc.solids = sc.solids.filter(Boolean); return sc; }

export const NAME = "Mountain cabin";
export const STEPS = ["Lean-to", "Trapper's hut", "Log cabin", "Chalet", "Summit station"].map((name, i) => ({ id: "mountain" + (i + 1), name, step: i + 1, build: (view = 0) => build(i + 1, view) }));
