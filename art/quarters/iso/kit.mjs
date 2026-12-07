/* Isometric kit for the quarters rooms (design batch D1).

   True isometric: screen x = (x - y) * S * 0.866, screen y = (x + y) * S * 0.5 - z * S.
   A room is built once in WORLD coordinates (x east, y south, z up, one unit = one floor square).
   The camera turns in four 90 degree views (0..3): render() rotates every point about the room's
   centre (rot below) and then projects, so a thing keeps its place in the room whatever the view.
   In the rotated frame the viewer is at large x'+y', so the faces seen are the top, the +y' face
   (toward screen-left) and the +x' face (toward screen-right).

   Light is fixed on the SCREEN, upper left: top face = hi tone, left face = base, right face = lo
   (STANDARD section 3), in every view. Sloped faces take their tone from the same light vector.
   Every color is a CSS variable of the quarters kit (kit.mjs), so both themes follow.

   A solid is { id, bb:[x0,y0,z0,x1,y1,z1], polys, layer } (a leaf) or { id, items, bb, layer }
   (a group, sorted inside as one unit). A poly is { pts:[[x,y,z]..], n:[nx,ny,nz] (outward),
   mat, lines? }. Faces whose normal does not face the camera are dropped.

   Painter's sort (documented tie rule). For two solids A, B (rotated boxes), A is drawn before B when
     - A.xmax <= B.xmin, or A.ymax <= B.ymin, or A.zmax <= B.zmin (a plane with B toward the viewer).
   If such a plane exists in both directions, or the two boxes' screen shadows do not overlap, the pair
   gets no edge. The edges form a graph;
   drawing is Kahn's algorithm, and among solids free to draw the one with the smallest far corner
   (x0 + y0, then z0, then the order they were added) goes first. A cycle (which a grid scene does not
   make) is broken the same way: the smallest key among those left. The result depends only on the
   boxes and the order added, so drawing a scene twice gives the same order. */

import { tones, r2, TIER } from "../kit.mjs";

export const COS = 0.8660254037844386;

/* The furniture heights, in floor squares, built to the gorilla's scale (it stands 1.4 squares tall and sits on a
   seat about 0.3 high, so its short legs reach the floor; owner, December 5, 2026). Every desk, table and
   counter top reads DESK_TOP or TABLE_TOP, every seat reads SEAT_TOP, and what stands on a desk reads
   DESK_SURFACE, so a number lives in one place. */
export const DESK_TOP = 0.6;         // the top of the desk (the work surface at the gorilla's elbow)
export const TABLE_TOP = 0.62;       // a workbench or table top, a little taller: it is worked at, not typed at
export const SEAT_TOP = 0.3;         // a stool, chair or sofa seat
export const DESK_SURFACE = DESK_TOP + 0.006; // where a thing on the desk stands (the top, and the grain's skin)
const E = 1e-6;
export const r1 = (v) => Math.round(v * 10) / 10;

/* ---- the camera --------------------------------------------------- */
/* Rotate a world point (x, y) about the room centre. The rotated room runs from 0 to W', 0 to D'. */
export function rot(x, y, view, W, D) {
  switch (view & 3) { case 0: return [x, y]; case 1: return [D - y, x]; case 2: return [W - x, D - y]; default: return [y, W - x]; }
}
export function rotVec(nx, ny, view) {
  switch (view & 3) { case 0: return [nx, ny]; case 1: return [-ny, nx]; case 2: return [-nx, -ny]; default: return [ny, -nx]; }
}
/* P(x, y, z, view, S, origin): origin = { W, D, ox, oy } (the room's size and the screen origin). */
export function P(x, y, z, view, S, origin) {
  const [rx, ry] = rot(x, y, view, origin.W, origin.D);
  return [(origin.ox || 0) + (rx - ry) * S * COS, (origin.oy || 0) + (rx + ry) * S * 0.5 - z * S];
}

/* ---- solids ------------------------------------------------------- */
let SEQ = 0;
const bbOf = (polys) => {
  const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (const p of polys) for (const [x, y, z] of p.pts) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], x); b[4] = Math.max(b[4], y); b[5] = Math.max(b[5], z); }
  return b;
};
const leaf = (polys, o = {}) => ({ id: o.id || `s${++SEQ}`, polys, bb: bbOf(polys), layer: o.layer || "solid", shadow: o.shadow ?? null });
const dnorm = (n) => { const l = Math.hypot(...n) || 1; return n.map((v) => v / l); };

/* A box: min corner x,y,z; size w (x), d (y), h (z). o.courses: z levels of grooves on the sides
   (logs); o.boards: spacing of upright seams on the sides (timber). */
export function box(x, y, z, w, d, h, mat, o = {}) {
  const x1 = x + w, y1 = y + d, z1 = z + h;
  const sides = [
    { pts: [[x, y1, z], [x1, y1, z], [x1, y1, z1], [x, y1, z1]], n: [0, 1, 0], a: [x, y1], b: [x1, y1] },
    { pts: [[x1, y, z], [x1, y1, z], [x1, y1, z1], [x1, y, z1]], n: [1, 0, 0], a: [x1, y], b: [x1, y1] },
    { pts: [[x, y, z], [x1, y, z], [x1, y, z1], [x, y, z1]], n: [0, -1, 0], a: [x, y], b: [x1, y] },
    { pts: [[x, y, z], [x, y1, z], [x, y1, z1], [x, y, z1]], n: [-1, 0, 0], a: [x, y], b: [x, y1] },
  ];
  const polys = [{ pts: [[x, y, z1], [x1, y, z1], [x1, y1, z1], [x, y1, z1]], n: [0, 0, 1], mat }];
  for (const s of sides) {
    const p = { pts: s.pts, n: s.n, mat };
    const ln = [];
    if (o.courses) for (const lz of o.courses) if (lz > z + E && lz < z1 - E) ln.push([[s.a[0], s.a[1], lz], [s.b[0], s.b[1], lz]]);
    if (o.boards) { const L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]); for (let t = o.boards; t < L - E; t += o.boards) { const u = t / L, px = s.a[0] + (s.b[0] - s.a[0]) * u, py = s.a[1] + (s.b[1] - s.a[1]) * u; ln.push([[px, py, z], [px, py, z1]]); } }
    if (ln.length) { p.lines = ln; p.lineMat = o.lineMat || mat; }
    polys.push(p);
  }
  return leaf(polys, { id: o.id, layer: o.layer, shadow: o.shadow });
}
/* A thin box (a slab), z is its underside. */
export const slab = (x, y, z, w, d, h, mat, o = {}) => box(x, y, z, w, d, h, mat, o);

/* A cylinder (round things): a prism with smooth sides. In isometric a circle on the floor is an
   ellipse of semi-axes 1.2247 r S and 0.7071 r S, whatever the view. */
export function cyl(cx, cy, z, r, h, mat, o = {}) {
  const s = leaf([], { id: o.id, layer: o.layer, shadow: o.shadow });
  s.cyl = { cx, cy, z, r, h, mat }; s.bb = [cx - r, cy - r, z, cx + r, cy + r, z + h];
  return s;
}

/* A solid of revolution (a bowl, a pouf, a basket, a balloon): prof is a list of [radius, height] pairs
   walked so that the outside is on the right (down an outer wall, then up an inner one). Each segment is
   a ring of n flat facets whose outward normals follow the profile, so the three tones shade it round;
   the seams between facets are soft (drawn in the facet's own shadow tone, like cloth). o.sx and o.sy
   stretch the plan (an oval), o.mats gives a material for each segment (bands), o.n the facets, o.glow a drawing with no edge and no outline ring (snow banked on the ground). The
   facets are drawn in the order of the profile, so give an inner wall after the outer one it hides. */
export function revolve(cx, cy, z0, prof, mat, o = {}) {
  const n = o.n || 12, sx = o.sx ?? 1, sy = o.sy ?? 1, polys = [];
  const sq = o.sq || 2, rho = (a) => (sq === 2 ? 1 : 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), sq) + Math.pow(Math.abs(Math.sin(a)), sq), 1 / sq));
  const ring = (r, z, k) => { const a = (k / n) * Math.PI * 2 + (o.a0 ?? 0), q = r * rho(a); return [cx + Math.cos(a) * q * sx, cy + Math.sin(a) * q * sy, z0 + z]; };
  for (let i = 0; i + 1 < prof.length; i++) {
    const [r0, h0] = prof[i], [r1, h1] = prof[i + 1], m = o.mats ? o.mats[i % o.mats.length] : mat;
    if (r0 < 1e-6 && r1 < 1e-6) continue;
    const nr = -(h1 - h0), nz = r1 - r0, nl = Math.hypot(nr, nz) || 1;
    for (let k = 0; k < n; k++) {
      const am = ((k + 0.5) / n) * Math.PI * 2 + (o.a0 ?? 0), pts = [ring(r0, h0, k), ring(r0, h0, k + 1), ring(r1, h1, k + 1), ring(r1, h1, k)];
      const q = pts.filter((p, j) => j === 0 || Math.hypot(p[0] - pts[j - 1][0], p[1] - pts[j - 1][1], p[2] - pts[j - 1][2]) > 1e-6);
      if (q.length < 3) continue;
      const hn = [Math.cos(am) * nr / nl / sx, Math.sin(am) * nr / nl / sy, nz / nl];
      let g = [0, 0, 0]; for (let j = 0; j < q.length; j++) { const a = q[j], b = q[(j + 1) % q.length]; g = [g[0] + (a[1] - b[1]) * (a[2] + b[2]), g[1] + (a[2] - b[2]) * (a[0] + b[0]), g[2] + (a[0] - b[0]) * (a[1] + b[1])]; }
      if (g[0] * hn[0] + g[1] * hn[1] + g[2] * hn[2] < 0) g = g.map((v) => -v);
      polys.push({ pts: q, n: Math.hypot(...g) > 1e-9 ? dnorm(g) : dnorm(hn), mat: m, soft: true, ...(o.glow ? { glow: true } : {}) });
    }
  }
  return leaf(polys, { id: o.id, layer: o.layer, shadow: o.shadow });
}

/* A wedge: height h at one side falling to 0 at the opposite side (a lean-to, a ramp). low: the
   world side that is low, "N" (y min), "S", "W" (x min), "E". */
export function slope(x, y, z, w, d, h, mat, low = "N", o = {}) {
  const loc = (() => {
    const x1 = w, y1 = d; // local: low at y = 0, high at y = d
    return [
      { pts: [[0, 0, 0], [x1, 0, 0], [x1, y1, h], [0, y1, h]], n: [0, -h, y1], mat },
      { pts: [[0, y1, 0], [x1, y1, 0], [x1, y1, h], [0, y1, h]], n: [0, 1, 0], mat },
      { pts: [[0, 0, 0], [0, y1, 0], [0, y1, h]], n: [-1, 0, 0], mat },
      { pts: [[x1, 0, 0], [x1, y1, 0], [x1, y1, h]], n: [1, 0, 0], mat },
    ];
  })();
  // local low = N (y min). For "S": turn 180; "W": the low side at x min: local y becomes x.
  const r = { N: 0, E: 1, S: 2, W: 3 }[low];
  const s = turnPolys(loc, r, w, d, x, y, z);
  return leaf(s, { id: o.id, layer: o.layer, shadow: o.shadow });
}
/* A pitched roof: ridge along world x (axis "x") or y, height h over the span, eaves at z. */
export function gableRoof(x, y, z, W0, D0, h, mat, axis = "x", o = {}) {
  const [w, d] = axis === "x" ? [W0, D0] : [D0, W0]; // local size before the turn
  const loc = [
    { pts: [[0, 0, 0], [w, 0, 0], [w, d / 2, h], [0, d / 2, h]], n: [0, -h, d / 2], mat },
    { pts: [[0, d, 0], [w, d, 0], [w, d / 2, h], [0, d / 2, h]], n: [0, h, d / 2], mat },
    { pts: [[0, 0, 0], [0, d, 0], [0, d / 2, h]], n: [-1, 0, 0], mat },
    { pts: [[w, 0, 0], [w, d, 0], [w, d / 2, h]], n: [1, 0, 0], mat },
  ];
  return leaf(turnPolys(loc, axis === "x" ? 0 : 1, w, d, x, y, z), { id: o.id, layer: o.layer });
}
/* A pitched roof with an overhang, a fascia board round the eaves and rakes, and the gable ends as
   wall: ridge along world x (axis "x") or y; footprint x, y, w, d (the overhang included); eaves at z;
   ridge h above; ov the overhang (the walls' outer face is ov in from the roof's edge); t the thickness
   (the fascia's height); gableMat the wall material of the triangles. At tier 2 the slopes take
   courses (lines every o.course, default 0.34). One solid: the triangles are drawn first, then the
   roof. */
export function roofShell(x, y, z, W0, D0, h, mat, o = {}) {
  const axis = o.axis || "x", ov = o.ov ?? 0.3, t = o.t ?? 0.12, gm = o.gableMat || mat, sp = o.course ?? 0.34;
  const [w, d] = axis === "x" ? [W0, D0] : [D0, W0];
  const hs = d / 2, polys = [];
  const tri = (xx, n) => ({ pts: [[xx, ov, 0], [xx, d - ov, 0], [xx, hs, h]], n, mat: gm });
  polys.push(tri(ov, [-1, 0, 0]), tri(w - ov, [1, 0, 0]));
  const fm = o.fascia || mat;
  const slope = (y0, nn) => {
    const p = { pts: [[0, y0, t], [w, y0, t], [w, hs, h + t], [0, hs, h + t]], n: nn, mat };
    if (TIER >= 2) {
      const ln = [], len = Math.hypot(hs, h), k = Math.floor(len / sp);
      for (let i = 1; i < k; i++) { const u = i / k, yy = y0 + (hs - y0) * u; ln.push([[0, yy, t + h * u], [w, yy, t + h * u]]); }
      p.lines = ln; p.lineMat = mat;
    }
    return p;
  };
  polys.push(slope(0, [0, -h, hs]), slope(d, [0, h, hs]));
  polys.push({ pts: [[0, 0, 0], [w, 0, 0], [w, 0, t], [0, 0, t]], n: [0, -1, 0], mat: fm });
  polys.push({ pts: [[0, d, 0], [w, d, 0], [w, d, t], [0, d, t]], n: [0, 1, 0], mat: fm });
  for (const [xx, nx] of [[0, -1], [w, 1]]) polys.push({ pts: [[xx, 0, 0], [xx, 0, t], [xx, hs, h + t], [xx, d, t], [xx, d, 0], [xx, hs, h]], n: [nx, 0, 0], mat: fm });
  return leaf(turnPolys(polys, axis === "x" ? 0 : 1, w, d, x, y, z), { id: o.id, layer: o.layer });
}
/* A roof wing: a gabled roof over one wing of a house. The roof rectangle x0..x1, y0..y1 (the overhang
   included), eaves at z, ridge h above, thickness t (the fascia's height). axis: the ridge's direction.
   o.ends = [min end, max end] along the ridge, each "open" (an overhang, the gable as wall, the rake
   edge), "low" (flush against a lower neighbour: the gable shows above it, the rake edge too) or "flat"
   (flush against an equal or higher roof: nothing). o.ovr = the overhang at each end; o.shrink = how far
   the gable triangle stands in from each eave edge; o.gableMat, o.fascia as roofShell. At tier 2 the
   slopes take courses. One solid: triangles first, then the roof. */
export function roofWing(x0, y0, x1, y1, z, h, mat, o = {}) {
  const axis = o.axis || "x", t = o.t ?? 0.12, ends = o.ends || ["open", "open"], ovr = o.ovr || [0, 0], sh = o.shrink || [0, 0];
  const gm = o.gableMat || mat, fm = o.fascia || mat, sp = o.course ?? 0.34;
  const A = axis === "x" ? x1 - x0 : y1 - y0, C = axis === "x" ? y1 - y0 : x1 - x0, a0 = axis === "x" ? x0 : y0, c0 = axis === "x" ? y0 : x0, hs = C / 2;
  const M = (a, c, zz) => (axis === "x" ? [a0 + a, c0 + c, z + zz] : [c0 + c, a0 + a, z + zz]);
  const N = (na, nc, nz) => (axis === "x" ? [na, nc, nz] : [nc, na, nz]);
  const polys = [];
  [[0, -1], [A, 1]].forEach(([ae, sg], e) => {
    const m = ends[e];
    if (m === "flat") return;
    const a = m === "open" ? (e ? A - ovr[e] : ovr[e]) : ae;
    polys.push({ pts: [M(a, sh[0], 0), M(a, C - sh[1], 0), M(a, hs, h)], n: N(sg, 0, 0), mat: gm });
  });
  const slope = (c, sg) => {
    const p = { pts: [M(0, c, t), M(A, c, t), M(A, hs, h + t), M(0, hs, h + t)], n: N(0, sg * -h, hs), mat };
    if (TIER >= 2) {
      const ln = [], len = Math.hypot(hs, h), k = Math.floor(len / sp);
      for (let i = 1; i < k; i++) { const u = i / k, cc = c + (hs - c) * u; ln.push([M(0, cc, t + h * u), M(A, cc, t + h * u)]); }
      p.lines = ln; p.lineMat = mat;
    }
    return p;
  };
  polys.push(slope(0, 1), slope(C, -1));
  polys.push({ pts: [M(0, 0, 0), M(A, 0, 0), M(A, 0, t), M(0, 0, t)], n: N(0, -1, 0), mat: fm });
  polys.push({ pts: [M(0, C, 0), M(A, C, 0), M(A, C, t), M(0, C, t)], n: N(0, 1, 0), mat: fm });
  [[0, -1], [A, 1]].forEach(([ae, sg], e) => {
    if (ends[e] === "flat") return;
    polys.push({ pts: [M(ae, 0, 0), M(ae, 0, t), M(ae, hs, h + t), M(ae, C, t), M(ae, C, 0), M(ae, hs, h)], n: N(sg, 0, 0), mat: fm });
  });
  return leaf(polys, { id: o.id, layer: o.layer });
}
/* A thin flat thing on the inside of a back wall (a picture, a window pane). room: { W, D };
   side: "W" (x = 0), "N" (y = 0), "E", "S"; a0..a1 along the wall; z0..z1 up it; t its thickness;
   off: how far it stands off the wall (negative: let into the wall). */
export function wallPanel(room, side, a0, a1, z0, z1, mat, t = 0.05, off = 0, o = {}) {
  const { W, D } = room, h = z1 - z0;
  if (side === "W") return box(off, a0, z0, t, a1 - a0, h, mat, o);
  if (side === "E") return box(W - t - off, a0, z0, t, a1 - a0, h, mat, o);
  if (side === "N") return box(a0, off, z0, a1 - a0, t, h, mat, o);
  return box(a0, D - t - off, z0, a1 - a0, t, h, mat, o);
}
/* A group: items sorted among themselves as one unit. */
export function group(items, o = {}) {
  const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (const s of items) { b[0] = Math.min(b[0], s.bb[0]); b[1] = Math.min(b[1], s.bb[1]); b[2] = Math.min(b[2], s.bb[2]); b[3] = Math.max(b[3], s.bb[3]); b[4] = Math.max(b[4], s.bb[4]); b[5] = Math.max(b[5], s.bb[5]); }
  return { id: o.id || `g${++SEQ}`, items, bb: b, layer: o.layer || (b[5] <= 0.06 ? "ground" : "solid"), shadow: o.shadow ?? null };
}

/* Turn polys r quarter turns about the centre of a w by d footprint, then put the turned footprint's
   min corner at (x, y), base at z. */
function turnPolys(polys, r, w, d, x, y, z) {
  const [fw, fd] = r & 1 ? [d, w] : [w, d];
  const f = (px, py) => { const [dx, dy] = [px - w / 2, py - d / 2]; const [rx, ry] = rotVec(dx, dy, r); return [x + fw / 2 + rx, y + fd / 2 + ry]; };
  return polys.map((p) => {
    const [nx, ny] = rotVec(p.n[0], p.n[1], r);
    const q = { ...p, n: [nx, ny, p.n[2]], pts: p.pts.map(([px, py, pz]) => { const [a, b] = f(px, py); return [a, b, pz + z]; }) };
    if (p.lines) q.lines = p.lines.map((l) => l.map(([px, py, pz]) => { const [a, b] = f(px, py); return [a, b, pz + z]; }));
    return q;
  });
}
/* Place a thing built at the origin (min corner 0,0, size w by d): r quarter turns in the world
   (its front, local +y, then faces +y, -x, -y, +x for r = 0..3), min corner of the turned footprint at x, y. */
export function place(s, r, w, d, x, y) {
  r &= 3;
  const [fw, fd] = r & 1 ? [d, w] : [w, d];
  const f = (px, py) => { const [rx, ry] = rotVec(px - w / 2, py - d / 2, r); return [x + fw / 2 + rx, y + fd / 2 + ry]; };
  const go = (n) => {
    if (n.items) { const items = n.items.map(go); return { ...group(items, { id: n.id }), layer: n.layer, shadow: n.shadow ? shRect(n.shadow, f) : null, ...(n.mount ? { mount: rotVec(n.mount[0], n.mount[1], r) } : {}) }; }
    const polys = n.polys.length ? turnPolys(n.polys, r, w, d, x, y, 0) : [];
    const m = { ...n, polys, id: n.id, shadow: n.shadow ? shRect(n.shadow, f) : null, ...(n.mount ? { mount: rotVec(n.mount[0], n.mount[1], r) } : {}) };
    if (n.cyl) { const [a, b] = f(n.cyl.cx, n.cyl.cy); m.cyl = { ...n.cyl, cx: a, cy: b }; m.bb = [a - n.cyl.r, b - n.cyl.r, n.cyl.z, a + n.cyl.r, b + n.cyl.r, n.cyl.z + n.cyl.h]; } else m.bb = bbOf(polys);
    return m;
  };
  return go(s);
}
const shRect = (s, f) => { if (!Array.isArray(s)) return s; const a = f(s[0], s[1]), b = f(s[2], s[3]); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]; };

/* ---- light -------------------------------------------------------- */
const LIGHT = [-1.5, 0.5, 1.5]; // in the rotated frame: from upper left, toward the viewer
export function toneOf(n) { // 0 hi, 1 base, 2 lo
  const m = dnorm(n), s = m[0] * LIGHT[0] + m[1] * LIGHT[1] + m[2] * LIGHT[2];
  return s >= 1.0 ? 0 : s >= -0.2 ? 1 : 2;
}

/* ---- painter's sort ----------------------------------------------- */
export function rbb(s, view, W, D) {
  const a = rot(s.bb[0], s.bb[1], view, W, D), b = rot(s.bb[3], s.bb[4], view, W, D);
  return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), s.bb[2], Math.max(a[0], b[0]), Math.max(a[1], b[1]), s.bb[5]];
}
/* Disjoint boxes A, B: a separating plane with B on the viewer's side puts A first. A pair with
   such a plane each way (one on x, one on y or z) cannot overlap on screen and gets no edge. */
export function sep(a, b) { // true if some plane puts a behind b
  return a[3] <= b[0] + E || a[4] <= b[1] + E || a[5] <= b[2] + E;
}
/* Do two rotated boxes' screen shadows (their hexagons' bounding boxes, S = 1) overlap? A pair that
   does not needs no order, and an edge between them could only make a false cycle. */
export function screenOverlap(a, b) {
  const sx = (q) => [(q[0] - q[4]) * COS, (q[3] - q[1]) * COS], sy = (q) => [(q[0] + q[1]) * 0.5 - q[5], (q[3] + q[4]) * 0.5 - q[2]];
  const ov2 = (p, q) => p[0] < q[1] - E && q[0] < p[1] - E;
  return ov2(sx(a), sx(b)) && ov2(sy(a), sy(b));
}
/* Draw order of the solids (indexes), for a view. */
export function order(items, view, W, D) {
  const n = items.length, bb = items.map((s) => rbb(s, view, W, D));
  const out = Array.from({ length: n }, () => []), indeg = new Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (!screenOverlap(bb[i], bb[j])) continue;
    const ab = sep(bb[i], bb[j]), ba = sep(bb[j], bb[i]);
    if (ab && !ba) { out[i].push(j); indeg[j]++; } else if (ba && !ab) { out[j].push(i); indeg[i]++; }
  }
  const key = (i) => [bb[i][0] + bb[i][1], bb[i][2], i];
  const less = (a, b) => { const ka = key(a), kb = key(b); for (let k = 0; k < 3; k++) if (Math.abs(ka[k] - kb[k]) > E) return ka[k] < kb[k]; return false; };
  const done = new Array(n).fill(false), res = [];
  while (res.length < n) {
    let best = -1;
    for (let i = 0; i < n; i++) if (!done[i] && indeg[i] === 0 && (best < 0 || less(i, best))) best = i;
    if (best < 0) for (let i = 0; i < n; i++) if (!done[i] && (best < 0 || less(i, best))) best = i; // cycle: break it
    done[best] = true; res.push(best);
    for (const j of out[best]) indeg[j]--;
  }
  return res;
}

/* ---- grounding: contact and cast shadows ------------------------- */
/* Every placed thing stands on something, and its shadows say so (art/STANDARD.md, section 3).
   A thing marked with `shadow` (its footprint, or true) gets two shadows, worked out in render() for
   the view, from its own vertices:
     contact  the hull of its base, a little wider, tight under it (--q-contact);
     cast     every vertex pushed along the light onto the surface it stands on, hulled (--q-cast),
              so it starts at the base and falls to the lower right on screen (light from upper left).
   The surface is found, not told: the floor slab under a thing on the floor, or the top of a solid at
   the thing's base height (a desk, a shelf). Both shadows are clipped to that surface and drawn as a
   flat solid lying on it, so the painter's sort puts them after the surface and before anything
   standing on it. A thing alone (no surface) casts onto the page.
   A thing marked with `mount` (the world normal of the wall it hangs on, pointing into the room) casts
   onto that wall instead: its front faces, moved down and to the right on screen, twice (a tight
   contact and a short cast), only when a wall is there to take them.
   scene.autoGround: every top-level solid standing at z = 0 is grounded (the houses outside). */
export const CAST = [0.3, 0.05]; // the cast, per unit of height, in the camera frame: lower right on screen
const CAST_CAP = 1.8, CONTACT_M = 0.035;
export function unrot(x, y, view, W, D) { switch (view & 3) { case 0: return [x, y]; case 1: return [y, D - x]; case 2: return [W - x, D - y]; default: return [W - y, x]; } }
const hull2 = (pts) => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 1e-9) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 1e-9) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
};
/* a hull with at most n corners: drop the corner that cuts least, one at a time (a shadow needs no more) */
const thin = (h, n = 8) => {
  h = [...h];
  while (h.length > n) {
    let k = 0, best = Infinity;
    for (let i = 0; i < h.length; i++) { const a = h[(i + h.length - 1) % h.length], b = h[i], c = h[(i + 1) % h.length], t = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])); if (t < best) { best = t; k = i; } }
    h.splice(k, 1);
  }
  return h;
};
export const area2 = (h) => { let a = 0; for (let i = 0; i < h.length; i++) { const p = h[i], q = h[(i + 1) % h.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a) / 2; };
/* clip a convex polygon to an axis-aligned rectangle [x0, y0, x1, y1] */
function clipRect(poly, r) {
  let out = poly;
  const edges = [[(p) => p[0] - r[0], 0, r[0]], [(p) => r[2] - p[0], 0, r[2]], [(p) => p[1] - r[1], 1, r[1]], [(p) => r[3] - p[1], 1, r[3]]];
  for (const [f, ax, v] of edges) {
    const inp = out; out = [];
    for (let i = 0; i < inp.length; i++) {
      const a = inp[i], b = inp[(i + 1) % inp.length], fa = f(a), fb = f(b);
      if (fa >= 0) out.push(a);
      if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb), q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; q[ax] = v; out.push(q); }
    }
    if (!out.length) return out;
  }
  return out;
}
const leavesOf = (n, out = []) => { if (n.items) n.items.forEach((i) => leavesOf(i, out)); else if (!n.shade && !n.ao) out.push(n); return out; };
/* every vertex of a solid, in the world */
function vertsOf(n) {
  const out = [];
  for (const l of leavesOf(n)) {
    if (l.cyl) { const c = l.cyl; for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6, x = c.cx + Math.cos(a) * c.r, y = c.cy + Math.sin(a) * c.r; out.push([x, y, c.z], [x, y, c.z + c.h]); } }
    for (const p of l.polys || []) if (!p.glow) for (const q of p.pts) out.push(q); // light (a lamp's pool) casts nothing
  }
  return out;
}
/* the surface a thing at base z stands on, over the plan point (x, y): { rect (world), top } or null */
function surfaceUnder(scene, self, x, y, z) {
  let best = null;
  const consider = (l, tol, floor = false) => {
    if (l === self || !l.polys || l.shade || l.ao) return;
    const b = l.bb;
    // a thing may stand a little sunk in the floor or the ground (a wall's footing): the floor still takes its shadow
    if ((floor ? (b[5] < z - tol || b[5] > z + 0.35) : Math.abs(b[5] - z) > tol) || x < b[0] - 1e-6 || x > b[3] + 1e-6 || y < b[1] - 1e-6 || y > b[4] + 1e-6) return;
    if (!l.polys.some((p) => p.n[2] > 0 && p.n[0] === 0 && p.n[1] === 0) && !l.cyl) return; // it has a flat top
    const tp = l.polys.find((p) => p.n[2] > 0 && p.n[0] === 0 && p.n[1] === 0);
    if (!best || b[5] > best.top) best = { rect: [b[0], b[1], b[3], b[4]], top: b[5], floor, mat: tp ? tp.mat : l.cyl ? l.cyl.mat : null };
  };
  for (const f of scene.floor || []) for (const l of leavesOf(f)) consider(l, 0.03, true);
  if (z > 0.03) {
    const mine = new Set(leavesOf(self));
    for (const list of [scene.ground || [], scene.solids || []]) for (const t of list) for (const l of leavesOf(t)) if (!mine.has(l)) consider(l, 0.03);
  }
  return best;
}
/* the shadow leaves of one thing, in this view: [] if it casts none */
function shadesOf(n, scene, view) {
  const { W, D } = scene, R = (x, y) => rot(x, y, view, W, D);
  const V = vertsOf(n);
  if (!V.length) return [];
  if (n.mount) return wallShades(n, V, scene, view);
  const z0 = Math.min(...V.map((v) => v[2]));
  const base = V.filter((v) => v[2] <= z0 + 0.03);
  const bx = base.reduce((a, v) => a + v[0], 0) / base.length, by = base.reduce((a, v) => a + v[1], 0) / base.length;
  let sf = surfaceUnder(scene, n, bx, by, z0), aloft = false;
  if (!sf && n.aloft) { // held up off the ground outside (a platform, a hut on stilts): it casts onto the floor below, with no contact
    for (const f of scene.floor || []) for (const l of leavesOf(f)) { const b = l.bb; if (l.polys && b[5] <= z0 && bx >= b[0] && bx <= b[3] && by >= b[1] && by <= b[4] && (!sf || b[5] > sf.top)) sf = { rect: [b[0], b[1], b[3], b[4]], top: b[5], floor: true, mat: (l.polys.find((p) => p.n[2] > 0) || {}).mat }; }
    if (!sf) return [];
    aloft = true;
  }
  const zs = sf ? sf.top : z0;
  // contact: the base's hull, a little wider; a base that is only a line (a lathe's outline) is given depth
  let cp = hull2(base.map((v) => R(v[0], v[1])));
  { // a base that is only a line (a lathe's outline, built facing the camera) is a round foot: give it as much depth as width
    let L0 = 0, A = cp[0], B = cp[0]; for (const a of cp) for (const b of cp) { const l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (l > L0) { L0 = l; A = a; B = b; } }
    if (L0 > 0.02 && (cp.length < 3 || area2(cp) < 0.05 * L0 * L0)) {
      const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, ux = (B[0] - A[0]) / L0, uy = (B[1] - A[1]) / L0, h = L0 / 2;
      cp = Array.from({ length: 8 }, (_, i) => { const t = (i * Math.PI) / 4, c = Math.cos(t) * h, d = Math.sin(t) * h; return [mx + ux * c - uy * d, my + uy * c + ux * d]; });
    }
  }
  { // each corner pushed out from the middle by the margin (as many points as the base's hull)
    const mx = cp.reduce((a, p) => a + p[0], 0) / cp.length, my = cp.reduce((a, p) => a + p[1], 0) / cp.length;
    cp = cp.map(([x, y]) => { const l = Math.hypot(x - mx, y - my) || 1; return [x + ((x - mx) / l) * CONTACT_M * 1.4, y + ((y - my) / l) * CONTACT_M * 1.4]; });
    if (cp.length < 3) cp = cp.flatMap(([x, y]) => [[x - CONTACT_M, y], [x + CONTACT_M, y], [x, y - CONTACT_M], [x, y + CONTACT_M]]);
  }
  let ch = hull2(cp);
  let L = 0; for (const a of ch) for (const b of ch) L = Math.max(L, Math.hypot(a[0] - b[0], a[1] - b[1]));
  if (area2(ch) < 0.12 * L * L) {
    const cx = ch.reduce((a, p) => a + p[0], 0) / ch.length, cy = ch.reduce((a, p) => a + p[1], 0) / ch.length;
    // the line runs across the view (x' - y'), so its depth runs along x' + y'
    const k = L * 0.3;
    cp.push([cx + k, cy + k], [cx - k, cy - k]); ch = hull2(cp);
  }
  const proj = (vs) => vs.map((v) => { const [x, y] = R(v[0], v[1]), h = Math.max(0, Math.min(v[2] - zs, CAST_CAP)); return [x + CAST[0] * h, y + CAST[1] * h]; });
  const cast = hull2([...(aloft ? [] : ch), ...proj(V)]);
  // an open thing (a hammock between its posts, a table on legs) casts the shadows of its parts, not one
  // block: when its parts' shadows cover well under the whole hull, each part casts its own
  let parts = null;
  if (n.items && n.items.length > 1 && n.items.length <= 12) {
    const ph = n.items.map((it) => vertsOf(it)).filter((vs) => vs.length).map((vs) => hull2(proj(vs))).filter((h) => h.length >= 3);
    if (ph.reduce((a, h) => a + area2(h), 0) < 0.7 * area2(cast)) parts = [...(aloft ? [] : [ch]), ...ph];
  }
  let rr = null;
  if (sf) { const a = R(sf.rect[0], sf.rect[1]), b = R(sf.rect[2], sf.rect[3]); rr = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]; }
  const fit = (p) => (rr ? clipRect(p, rr) : p);
  const castC = fit(thin(cast)), contC = fit(thin(ch));
  if (castC.length < 3) return [];
  const toW = (p) => { const [x, y] = unrot(p[0], p[1], view, W, D); return [x, y, zs]; };
  const cw = castC.map(toW), kw = contC.length >= 3 && !aloft ? contC.map(toW) : null;
  const pw = parts ? parts.map((h) => fit(thin(h, 6))).filter((h) => h.length >= 3).map((h) => h.map(toW)) : null;
  const xs = cw.map((p) => p[0]), ys = cw.map((p) => p[1]);
  return [{ id: `${n.id}~sh`, polys: [], shade: [pw ? { multi: pw, fill: "var(--q-cast)" } : { pts: cw, fill: "var(--q-cast)" }, ...(kw ? [{ pts: kw, fill: "var(--q-contact)" }] : [])], ground: { of: n.id, kind: "floor", base: base.map((v) => R(v[0], v[1])), contact: contC, surface: sf, zs },
    bb: [Math.min(...xs), Math.min(...ys), zs, Math.max(...xs), Math.max(...ys), zs], layer: "solid", shadow: null }];
}
/* a hung thing's shadow on its wall: its front faces laid on the wall plane and moved down and right on screen */
function wallShades(n, V, scene, view) {
  const { W, D } = scene, [mx, my] = n.mount, [rx, ry] = rotVec(mx, my, view);
  if (rx < -0.5 || ry < -0.5) return []; // the wall faces away: the thing is not drawn against it
  const ax = Math.abs(mx) > 0.5 ? 0 : 1, sg = ax === 0 ? Math.sign(mx) : Math.sign(my);
  const c = sg > 0 ? Math.min(...V.map((v) => v[ax])) : Math.max(...V.map((v) => v[ax]));
  // a wall to take the shadow: a solid whose face lies at c
  const t0 = Math.min(...V.map((v) => v[1 - ax])), t1 = Math.max(...V.map((v) => v[1 - ax])), z0 = Math.min(...V.map((v) => v[2])), z1 = Math.max(...V.map((v) => v[2]));
  const mine = new Set(leavesOf(n));
  let wall = false;
  for (const t of scene.solids || []) for (const l of leavesOf(t)) {
    if (mine.has(l) || !l.polys) continue;
    const b = l.bb, face = sg > 0 ? b[3 + ax] : b[ax];
    if (Math.abs(face - c) < 0.06 && b[1 - ax] < t1 && b[4 - ax] > t0 && b[2] < z1 && b[5] > z0) { const fp = l.polys.find((p) => p.n[ax] * sg > 0.7 && p.n[2] === 0); wall = { mat: fp ? fp.mat : l.polys[0].mat, n: fp ? fp.n : [mx, my, 0] }; break; }
  }
  if (!wall) return [];
  // along the wall, the way that runs right on screen; then down
  const along = (() => { const u = ax === 0 ? [0, 1] : [1, 0], r = rotVec(u[0], u[1], view), sx = r[0] - r[1]; return sx >= 0 ? u : [-u[0], -u[1]]; })();
  const ru = rotVec(along[0], along[1], view), steep = ru[0] + ru[1] < 0; // the along direction climbs on screen: drop further
  const front = [];
  for (const l of leavesOf(n)) for (const p of l.polys || []) if (p.n[ax] * sg > 0.7 * Math.hypot(...p.n)) front.push(p.pts);
  if (!front.length) front.push([[t0, z0], [t1, z0], [t1, z1], [t0, z1]].map(([t, z]) => (ax === 0 ? [c, t, z] : [t, c, z])));
  // the further it stands out of the wall, the further its shadow falls
  const dep = Math.max(...V.map((v) => Math.abs(v[ax] - c))), ka = 0.04 + 0.35 * dep, kz = (steep ? 0.08 : 0.05) + 0.45 * dep;
  const lay = (k) => front.map((pts) => pts.map((q) => { const o = [...q]; o[ax] = c; o[0] += along[0] * ka * k; o[1] += along[1] * ka * k; o[2] -= kz * k; return o; }));
  const cast = lay(1), cont = lay(0.4);
  const all = cast.flat();
  const bb = [Math.min(...all.map((p) => p[0])), Math.min(...all.map((p) => p[1])), Math.min(...all.map((p) => p[2])), Math.max(...all.map((p) => p[0])), Math.max(...all.map((p) => p[1])), Math.max(...all.map((p) => p[2]))];
  bb[ax] = bb[ax + 3] = c;
  return [{ id: `${n.id}~wsh`, polys: [], shade: [{ multi: cast, fill: "var(--q-cast)" }, { multi: cont, fill: "var(--q-contact)" }], ground: { of: n.id, kind: "wall", c, ax, surface: wall, front: front.length }, bb, layer: "solid", shadow: null }];
}
/* add the shadow leaves to a list (and inside groups), each beside the thing that casts it */
function withShades(list, scene, view, top = false) {
  const out = [];
  for (const n of list) {
    let m = n;
    if (n.items) { const items = withShades(n.items, scene, view); if (items.length !== n.items.length) m = { ...n, items }; }
    out.push(m);
    const auto = top && scene.autoGround && n.shadow !== false && n.layer !== "ground" && !n.shade && !n.ao;
    // held up: only what has a real footprint (a deck, a hut, a crown) throws a shadow down; posts and rails do not
    const up = auto && !n.shadow && n.bb[2] > 0.05, big = (n.bb[3] - n.bb[0]) * (n.bb[4] - n.bb[1]) >= 0.8 && Math.min(n.bb[3] - n.bb[0], n.bb[4] - n.bb[1]) >= 0.5;
    if (n.shadow || n.mount || (auto && (!up || big))) out.push(...shadesOf(up ? { ...n, aloft: true } : n, scene, view));
  }
  return out;
}

/* ---- ambient occlusion -------------------------------------------- */
/* A soft dark band where a wall meets the floor: on the floor along the wall, and up the wall's foot.
   A flat leaf { ao: { pts (world), from, to } }: render() fills it with a gradient of --q-ao, dark at
   `from` and clear at `to`. aoFloor and aoWall make them for a room's side. */
export function aoBand(pts, from, to, o = {}) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), zs = pts.map((p) => p[2]);
  return { id: o.id || `ao${++SEQ}`, polys: [], ao: { pts, from, to }, bb: [Math.min(...xs), Math.min(...ys), Math.min(...zs), Math.max(...xs), Math.max(...ys), Math.max(...zs)], layer: o.layer || "solid", shadow: null };
}
/* side: "N" (y = y0), "S", "W" (x = x0), "E"; r: the room's rectangle { x0, y0, x1, y1 }; wd the band's width */
export function aoFloor(r, side, wd = 0.5) {
  const { x0, y0, x1, y1 } = r;
  if (side === "N") return aoBand([[x0, y0, 0], [x1, y0, 0], [x1, y0 + wd, 0], [x0, y0 + wd, 0]], [x0, y0, 0], [x0, y0 + wd, 0], { layer: "floor" });
  if (side === "S") return aoBand([[x0, y1 - wd, 0], [x1, y1 - wd, 0], [x1, y1, 0], [x0, y1, 0]], [x0, y1, 0], [x0, y1 - wd, 0], { layer: "floor" });
  if (side === "W") return aoBand([[x0, y0, 0], [x0 + wd, y0, 0], [x0 + wd, y1, 0], [x0, y1, 0]], [x0, y0, 0], [x0 + wd, y0, 0], { layer: "floor" });
  return aoBand([[x1 - wd, y0, 0], [x1, y0, 0], [x1, y1, 0], [x1 - wd, y1, 0]], [x1, y0, 0], [x1 - wd, y0, 0], { layer: "floor" });
}
export function aoWall(r, side, ht = 0.45) {
  const { x0, y0, x1, y1 } = r;
  const q = side === "N" ? [[x0, y0], [x1, y0]] : side === "S" ? [[x0, y1], [x1, y1]] : side === "W" ? [[x0, y0], [x0, y1]] : [[x1, y0], [x1, y1]];
  return aoBand([[...q[0], 0], [...q[1], 0], [...q[1], ht], [...q[0], ht]], [...q[0], 0], [...q[0], ht]);
}

/* ---- materials -------------------------------------------------- */
/* The four families every quarters thing is made of, drawn one way each (the audit of 5 December 2026
   found wood, metal, cloth and glass drawn four ways). A solid only names its material (a token name, or
   the kit's three tones of one); render() gives the family's treatment:
     wood   three tones and the one edge ink, and one grain: a few fine lines along the face's long side,
            staggered (a fine mark, so it shows from about 96 px up and never at room scale);
     metal  brass and gold (warm), iron and steel (cool): a hard highlight streak along the edge of each
            lit face nearest the light, and down the lit side of a round body, where a face is big enough
            to hold it (12 px across) and the drawing is above the room scale (S 40 and up: at S = 32 a
            room keeps its bytes for its things). Copper and leather are colours here (book spines), not families;
     cloth  soft: its inner edges are drawn in its own shadow tone, never the line ink, and it takes no
            fine marks; the outline ring still holds its silhouette;
     glass  translucent: what stands behind shows through at reduced strength, with a pale highlight
            streak across the face; never an opaque panel. (A window's glass is the sky outside, q-win,
            and stays as it is.)
   QM lists them; matName() reads a material from a token name or from tones made of one token. */
export const QM = {
  wood: { family: "wood" }, woodDark: { family: "wood" }, floor: { family: "wood" }, cork: { family: "wood" }, bamboo: { family: "wood" },
  brass: { family: "metal", shine: "warm" }, gold: { family: "metal", shine: "warm" },
  iron: { family: "metal", shine: "cool" }, steel: { family: "metal", shine: "cool" },
  cloth: { family: "cloth" }, canvas: { family: "cloth" }, cream: { family: "cloth" },
  glass: { family: "glass" },
};
export const GLASS_OPACITY = 0.3;
export const matName = (m) => (typeof m === "string" ? m : Array.isArray(m) && typeof m[1] === "string" ? (m[1].match(/^var\(--(?:vb|q-wall|q-floor)-([a-zA-Z]+)\)$/) || [])[1] || null : null);
export const familyOf = (m) => (QM[matName(m)] || {}).family || null;
const hash1 = (a) => { let h = 2166136261; for (const v of a) h = Math.imul(h ^ Math.round(v * 1000), 16777619); return ((h >>> 0) % 10007) / 10007; };

/* ---- line weight by rank (art/STANDARD.md, section 5) --------------- */
/* sw is the outline: the outer silhouette, at full weight. Inner edges (where two faces of a thing meet,
   seams, mullions, panel and stone courses) are 60 percent of it; fine marks (key grids, grain, a screen's
   text) 40 percent, and they are dropped when they would show under 1 px (k: the smallest size the drawing
   is shown at over the size it is drawn at, default 1). The outer ring makes up the rest of the outline:
   a face's stroke shows half its width outside the fill, the ring adds sw - inner beyond that, so the
   outer edge is never under 1 px (and the ring never under half a pixel: a filter's dilation snaps to
   whole device pixels). */
export const RANK = { inner: 0.6, fine: 0.4 };
export function lineWeights(sw = 1, k = 1) {
  const inner = RANK.inner * sw, fine = RANK.fine * sw;
  return { outline: Math.max(sw, 1), inner, fine: fine * k >= 1 ? fine : 0, ring: Math.max(sw - inner, 1 - inner, 0.5) };
}

/* ---- render ------------------------------------------------------- */
/* scene: { W, D, floor, back (drawn in the order given, behind everything), ground (flat things), solids }
   cam: { view, S }. Returns { svg (the <svg> element), body, elements, bytes, w, h, order (ids) }. */
export function render(scene, cam, o = {}) {
  const { view = 0, S = 32 } = cam, { W, D } = scene;
  const origin = { W, D, ox: 0, oy: 0 };
  const pj = (x, y, z) => P(x, y, z, view, S, origin);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const num = (v) => String(Math.round(v * 10) / 10).replace(/^(-?)0\./, "$1.");
  const sep = (t) => (t[0] === "-" ? "" : " ");
  /* compact path: absolute start, then relative h / v / l steps */
  const compact = (pts, close) => {
    const q = pts.map((p) => [r1(p[0]), r1(p[1])]);
    for (const p of q) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    let d = "M" + num(q[0][0]) + sep(num(q[0][1])) + num(q[0][1]);
    for (let i = 1; i < q.length; i++) {
      const dx = r1(q[i][0] - q[i - 1][0]), dy = r1(q[i][1] - q[i - 1][1]);
      if (dx === 0 && dy === 0) continue;
      d += dy === 0 ? "h" + num(dx) : dx === 0 ? "v" + num(dy) : "l" + num(dx) + sep(num(dy)) + num(dy);
    }
    return d + (close ? "z" : "");
  };
  const poly = (pts) => compact(pts.map((p) => pj(...p)), true);
  const els = []; // { d, fill, kind, sw?, stroke? }
  const ids = [];
  const push = (e) => els.push(e);
  const bases = new Map();

  const face = (p) => {
    const [nx, ny] = rotVec(p.n[0], p.n[1], view), nz = p.n[2];
    const m = dnorm([nx, ny, nz]);
    if (m[0] + m[1] + m[2] <= 1e-6) return;
    if (p.ao) return drawAo(p);
    const t = p.tone ?? toneOf([nx, ny, nz]), fam = familyOf(p.mat), T3 = tones(p.mat);
    if (p.glow) return push({ d: poly(p.pts), fill: T3[t], kind: "s" }); // light, not a surface: no edge, no ring
    push({ d: poly(p.pts), fill: T3[t], kind: "f", ...(fam === "glass" ? { op: GLASS_OPACITY, ...(p.soft ? { stroke: "none" } : {}) } : p.soft ? { stroke: T3[t] } : fam === "cloth" ? { stroke: T3[2] } : {}) });
    if (p.lines) push({ d: p.lines.map((l) => compact(l.map((q) => pj(...q)), false)).join(""), stroke: tones(p.lineMat || p.mat)[2], kind: "l", rank: fam === "cloth" ? "fine" : p.lineRank || "inner" });
    if (p.pts.length === 4 && !p.tone && !p.soft) {
      if (fam === "wood" && !p.lines) woodGrain(p);
      else if (fam === "metal" && t < 2) cand.push([p, QM[matName(p.mat)].shine === "warm" ? "var(--q-shine-warm)" : "var(--q-shine-cool)", 0.2, false]);
      else if (fam === "glass") cand.push([p, "var(--q-glass-streak)", 0.16, true]);
    }
  };
  /* wood: up to five fine lines along the long side of a face, each over part of its length */
  const woodGrain = (p) => {
    const [a, b, , d] = p.pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    const lu = Math.hypot(...u), lv = Math.hypot(...v), [L, Sd, sw] = lu >= lv ? [u, v, false] : [v, u, true], ls = Math.min(lu, lv);
    if (ls < 0.06 || Math.max(lu, lv) < 0.2) return;
    const n = Math.max(1, Math.min(5, Math.round(ls / 0.09))), seed = hash1(a.concat(b)), ln = [];
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n, s0 = 0.06 + hash1([seed, i]) * 0.3, s1 = Math.min(0.96, s0 + 0.3 + hash1([i, seed]) * 0.4);
      const P = (g) => [a[0] + L[0] * g + Sd[0] * f, a[1] + L[1] * g + Sd[1] * f, a[2] + L[2] * g + Sd[2] * f];
      ln.push(compact([pj(...P(s0)), pj(...P(s1))], false));
    }
    void sw;
    push({ d: ln.join(""), stroke: tones(p.mat)[2], kind: "l", rank: "fine" });
  };
  /* metal and glass: a hard streak. Metal: a band along the face's edge nearest the light, inset at the
     ends. Glass: a slanted band across the face. Only where the face is 12 px across or more. */
  const streak = (p, fill, wd, slant = false) => {
    const q = p.pts.map((v) => pj(...v));
    const side = (i, j) => Math.hypot(q[j][0] - q[i][0], q[j][1] - q[i][1]);
    if (Math.min(side(0, 1), side(1, 2)) < 12) return;
    // the pair of opposite edges that runs longer; of the two, the one nearer the upper left
    const pairs = side(0, 1) >= side(1, 2) ? [[0, 1], [3, 2]] : [[1, 2], [0, 3]];
    const mid = ([i, j]) => (q[i][0] + q[j][0] + q[i][1] + q[j][1]) / 2;
    const [e, f] = mid(pairs[0]) <= mid(pairs[1]) ? pairs : [pairs[1], pairs[0]];
    const L = (g, h) => [q[e[0]][0] + (q[e[1]][0] - q[e[0]][0]) * g + (q[f[0]][0] - q[e[0]][0] + (q[f[1]][0] - q[f[0]][0] - q[e[1]][0] + q[e[0]][0]) * g) * h,
      q[e[0]][1] + (q[e[1]][1] - q[e[0]][1]) * g + (q[f[0]][1] - q[e[0]][1] + (q[f[1]][1] - q[f[0]][1] - q[e[1]][1] + q[e[0]][1]) * g) * h];
    const pts = slant ? [L(0.18, 0.04), L(0.3, 0.04), L(0.12, 0.96), L(0.0 + 0.02, 0.96)] : [L(0.12, 0.12), L(0.88, 0.12), L(0.88, 0.12 + wd), L(0.12, 0.12 + wd)];
    push({ d: compact(pts, true), fill, kind: "s" });
    if (slant) push({ d: compact([L(0.36, 0.04), L(0.4, 0.04), L(0.3, 0.96), L(0.26, 0.96)], true), fill, kind: "s" });
  };
  const drawCyl = (c) => {
    const [cx, cy] = pj(c.cx, c.cy, c.z), [, ty] = pj(c.cx, c.cy, c.z + c.h);
    const rx = r1(1.2247 * c.r * S), ry = r1(0.7071 * c.r * S), t = tones(c.mat), fam = familyOf(c.mat);
    const x0 = r1(cx), yb = r1(cy), yt = r1(ty);
    for (const q of [[x0 - rx, yb], [x0 + rx, yb], [x0, yb + ry], [x0, yt - ry]]) { minX = Math.min(minX, q[0]); maxX = Math.max(maxX, q[0]); minY = Math.min(minY, q[1]); maxY = Math.max(maxY, q[1]); }
    const xl = num(r1(x0 - rx)), xr = num(r1(x0 + rx)), xc = num(x0), Y = num(yt), A = `A${num(rx)} ${num(ry)} 0`;
    push({ d: `M${xl} ${Y}V${num(yb)}${A} 0 0 ${xc} ${num(r1(yb + ry))}V${num(r1(yt + ry))}${A} 0 1 ${xl} ${Y}Z`, fill: t[1], kind: "f" });
    push({ d: `M${xr} ${Y}V${num(yb)}${A} 0 1 ${xc} ${num(r1(yb + ry))}V${num(r1(yt + ry))}${A} 0 0 ${xr} ${Y}Z`, fill: t[2], kind: "f" });
    push({ d: `M${xl} ${Y}${A} 1 1 ${xr} ${Y}${A} 1 1 ${xl} ${Y}Z`, fill: t[0], kind: "f" });
    if (fam === "glass") for (const e of els.slice(-3)) e.op = GLASS_OPACITY;
    // metal and glass: a streak down the lit side of the body
    if ((fam === "metal" || fam === "glass") && S >= 40 && rx >= 10 && yb - yt >= 8) {
      const a = r1(x0 - rx * 0.62), b = r1(x0 - rx * (fam === "glass" ? 0.5 : 0.42)), k = (x) => r1(ry * Math.sqrt(Math.max(0, 1 - ((x - x0) / rx) ** 2)));
      push({ d: `M${a} ${r1(yt + k(a) + 1)}H${b}V${r1(yb + k(b) - 1)}H${a}Z`, fill: fam === "glass" ? "var(--q-glass-streak)" : QM[matName(c.mat)].shine === "warm" ? "var(--q-shine-warm)" : "var(--q-shine-cool)", kind: "s" });
    }
  };
  const grounds = [], defs = new Map();
  let cand = [];
  const shPath = (sh) => (sh.multi ? sh.multi.map((pts) => poly(pts)).join("") : poly(sh.pts));
  const drawShade = (s) => {
    for (const sh of s.shade) {
      const d = shPath(sh);
      push({ d, fill: sh.fill, kind: "s" });
    }
    if (s.ground) grounds.push(s.ground);
  };
  const drawAo = (s) => {
    // the band fades across its width: the gradient runs square to its long edge (pts[0] to pts[1]) on
    // screen, from the point of that edge's line nearest the origin, so bands on one line share it
    const pts = s.ao.pts || s.pts, a = pj(...s.ao.from), b = pj(...s.ao.to), e0 = pj(...pts[0]), e1 = pj(...pts[1]);
    let ex = e1[0] - e0[0], ey = e1[1] - e0[1]; const el = Math.hypot(ex, ey) || 1; ex /= el; ey /= el;
    const vx = b[0] - a[0], vy = b[1] - a[1], t = vx * ex + vy * ey, px = vx - t * ex, py = vy - t * ey;
    const ta = a[0] * ex + a[1] * ey, ox = a[0] - ta * ex, oy = a[1] - ta * ey;
    const base = s.ao.color ? "qg" + s.ao.color.replace(/^q-/, "") : "qao"; if (s.ao.color) bases.set(base, s.ao.color);
    const g = `href="#${base}" x1="${r1(ox)}" y1="${r1(oy)}" x2="${r1(ox + px)}" y2="${r1(oy + py)}"`;
    let id = defs.get(g);
    if (!id) { let h = 0; for (const ch of g) h = (h * 31 + ch.charCodeAt(0)) >>> 0; id = "qao" + h.toString(36); defs.set(g, id); }
    push({ d: poly(pts), fill: `url(#${id})`, kind: "s" });
  };
  const drawLeaf = (s) => {
    if (s.shade) return drawShade(s);
    if (s.ao) return drawAo(s);
    ids.push(s.bb.map((v) => r1(v)).join(",")); if (s.cyl) drawCyl(s.cyl);
    cand = []; for (const p of s.polys) face(p);
    // one streak a part: on its biggest lit metal or glass face
    if (cand.length && S >= 40) { const ar = (p) => { const q = p.pts.map((v) => pj(...v)); return area2(q); }; cand.sort((a, b) => ar(b[0]) - ar(a[0])); streak(...cand[0]); }
  };
  /* Line weight by rank (art/STANDARD.md, section 5): every face is stroked at the inner weight, and each
     thing (a top-level solid, or a nested one that casts its own shadow) is wrapped in a group whose filter
     lays a ring of line ink round its silhouette, so only its outer edge reaches the full weight. Plain
     structure drawn one after another (wall pieces, floor slabs) shares one ring, so a wall reads as one. */
  let run = false;
  const open = (rim = false) => { push({ kind: "open", ...(rim ? { rim } : {}) }); };
  // a dark machine: standing, and most of its surface iron or steel
  const area3 = (P) => { let x = 0, y = 0, z = 0; for (let i = 1; i + 1 < P.length; i++) { const a = P[0], b = P[i], c = P[i + 1], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; x += u[1] * v[2] - u[2] * v[1]; y += u[2] * v[0] - u[0] * v[2]; z += u[0] * v[1] - u[1] * v[0]; } return Math.hypot(x, y, z) / 2; };
  const RIMMED = new Set(["iron", "steel", "lacquer"]);
  const dark = (s) => { const b = s.bb; if (b && b[5] - b[2] < 0.3 * Math.max(b[3] - b[0], b[4] - b[1])) return false; // a standing machine, not a flat one
    let n = 0, k = 0; for (const l of leavesOf(s)) for (const p of l.polys || []) { const a = area3(p.pts); n += a; if (RIMMED.has(matName(p.mat))) k += a; } return n > 0 && k / n > 0.5; };
  const close = () => { push({ kind: "close" }); };
  // o.roomOf(bb) names the room a top-level solid belongs to: its parts are then wrapped in one group of class "rm"
  // and data-room, in the painter's order, so a page can dim the rooms it is not looking at
  const roomOf = typeof o.roomOf === "function" ? o.roomOf : null;
  let inRoom = null;
  const toRoom = (r) => {
    if (r === inRoom) return;
    if (run) { close(); run = false; }
    if (inRoom) push({ kind: "rmclose" });
    if (r) push({ kind: "rmopen", room: r });
    inRoom = r;
  };
  const isThing = (s) => !!(s.shadow || s.mount);
  const drawNode = (s, top = false) => {
    if (top && roomOf) toRoom(s.bb ? roomOf(s.bb) : inRoom);
    if (s.shade || s.ao) { if (run) { close(); run = false; } return drawLeaf(s); }
    const plain = !s.items && !isThing(s);
    if (top && plain) { if (!run) { open(); run = true; } return drawLeaf(s); }
    if (run) { close(); run = false; }
    const wrap = top || isThing(s);
    if (wrap) open(isThing(s) && dark(s));
    if (s.items) {
      // the shadows of the things on one surface (a desk's spots) go down together where the first falls:
      // all lie flat under whatever stands there, so one cast path and one contact path serve them all
      const flat = s.items.filter((i) => i.shade && i.ground && i.ground.kind === "floor"), done = new Set();
      for (const i of order(s.items, view, W, D)) {
        const it = s.items[i], shs = flat.includes(it) ? flat.filter((q) => Math.abs(q.ground.zs - it.ground.zs) < 1e-6) : [];
        if (shs.length > 1) {
          if (done.has(it.ground.zs)) continue; done.add(it.ground.zs);
          for (const k of [0, 1]) for (const q of shs) if (q.shade[k]) push({ d: shPath(q.shade[k]), fill: q.shade[k].fill, kind: "s" });
          for (const q of shs) grounds.push(q.ground);
          continue;
        }
        drawNode(it);
      }
    } else drawLeaf(s);
    if (wrap) close();
  };
  const drawList = (list) => { for (const i of order(list, view, W, D)) drawNode(list[i], true); if (run) { close(); run = false; } };

  // 1. the floor (and its occlusion bands), then flat things (a rug), then everything standing, each
  // thing's shadows sorted in beside it (they lie flat on what it stands on).
  for (const s of scene.floor || []) drawNode(s, true);
  for (const s of scene.back || []) drawNode(s, true);
  if (run) { close(); run = false; }
  drawList(scene.ground || []);
  // shadows that lie on the ground (z = 0) are under everything standing, so they go down first, all the
  // casts as one path and then all the contacts as one (overlapping casts do not darken twice)
  const all = withShades(scene.solids || [], scene, view, true), low = all.filter((s) => s.shade && s.ground.kind === "floor" && (s.ground.surface ? s.ground.surface.floor : s.bb[5] <= 1e-3));
  const lowBy = new Map();
  for (const s of low) { const r = roomOf ? roomOf(s.bb) : null; if (!lowBy.has(r)) lowBy.set(r, []); lowBy.get(r).push(s); }
  for (const [r, list] of lowBy) {
    if (roomOf) toRoom(r);
    for (const k of [0, 1]) for (const s of list) if (s.shade[k]) push({ d: shPath(s.shade[k]), fill: s.shade[k].fill, kind: "s" });
  }
  if (roomOf) toRoom(null);
  for (const s of low) grounds.push(s.ground);
  drawList(all.filter((s) => !low.includes(s)));
  if (roomOf) toRoom(null);

  // merge neighbours with the same fill (the painter's order is kept); drop empty rings
  const out = []; let last = null;
  for (const e of els) {
    if (e.kind === "rmclose" && last && last.kind === "rmopen") { out.pop(); last = out[out.length - 1] || null; continue; }
    if (e.kind === "close" && last && last.kind === "open") { out.pop(); last = out[out.length - 1] || null; continue; }
    if (last && (e.kind === "f" || e.kind === "s") && last.kind === e.kind && e.fill === last.fill && e.stroke === last.stroke && e.op === last.op) last.d += e.d; else { last = { ...e }; out.push(last); }
  }
  const pad = 3;
  const w = Math.ceil(maxX - minX + 2 * pad), h = Math.ceil(maxY - minY + 2 * pad), vx = r1(minX - pad), vy = r1(minY - pad);
  const L = lineWeights(o.sw ?? 1, (o.minShow ?? h) / h), lw = (v) => String(Math.round(v * 100) / 100).replace(/^0\./, ".");
  const fid = "qol" + lw(L.ring).replace(".", "_");
  // the ring: the thing's solid parts (alpha over about half, so glows and sheens are left out), grown by
  // the ring's width, filled with line ink, and the thing drawn over it
  const ring = `<filter id="${fid}"><feComponentTransfer in="SourceAlpha"><feFuncA type="linear" slope="3" intercept="-1.6"/></feComponentTransfer><feMorphology operator="dilate" radius="${lw(L.ring)}" result="d"/><feFlood flood-color="var(--vb-line)"/><feComposite in2="d" operator="in"/><feComposite in="SourceGraphic"/></filter>`;
  // one gradient holds the stops; each band's gradient borrows them (href) and sets only its line
  const stops = (id, c) => `<linearGradient id="${id}"><stop offset="0" stop-color="var(--${c})"/><stop offset="1" stop-color="var(--${c})" stop-opacity="0"/></linearGradient>`;
  const usesAo = [...defs.keys()].some((g) => g.startsWith('href="#qao"'));
  const grads = defs.size ? (usesAo ? stops("qao", "q-ao") : "") + [...bases].map(([id, c]) => stops(id, c)).join("") + [...defs].map(([g, id]) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" ${g}/>`).join("") : "";
  const rings = out.filter((e) => e.kind === "open").length, rims = out.some((e) => e.kind === "open" && e.rim);
  /* the rim: a dark thing (iron and steel machines) catches the light along its upper-left edges at night.
     The thing's own shape, less itself moved down and right, is that edge; it is filled with --q-rim (clear
     by day) over the thing, inside its outline ring (a second filter, inside the ring's group) */
  const rw = lw(Math.max(1, L.inner * 1.2)), stack = [];
  const rim = rims ? `<filter id="qrim"><feOffset in="SourceAlpha" dx="${rw}" dy="${rw}"/><feComposite in="SourceAlpha" operator="out" result="e"/><feFlood flood-color="var(--q-rim)"/><feComposite in2="e" operator="in"/><feComposite in2="SourceGraphic"/></filter>` : "";
  const body = `<defs>${grads}${rings ? ring : ""}${rim}</defs>`.replace("<defs></defs>", "") + out.map((e) => e.kind === "rmopen" ? `<g class="rm" data-room="${e.room}">` : e.kind === "rmclose" ? "</g>" : e.kind === "open" ? (stack.push(!!e.rim), `<g filter="url(#${fid})">${e.rim ? '<g filter="url(#qrim)">' : ""}`) : e.kind === "close" ? (stack.pop() ? "</g></g>" : "</g>") : e.kind === "f" ? `<path d="${e.d}" fill="${e.fill}"${e.stroke ? ` stroke="${e.stroke}"` : ""}${e.op ? ` fill-opacity="${e.op}"` : ""}/>` : e.kind === "s" ? `<path d="${e.d}" fill="${e.fill}" stroke="none"/>` : e.rank === "fine" && !L.fine ? "" : `<path d="${e.d}" fill="none" stroke="${e.stroke}" stroke-width="${lw(e.rank === "fine" ? L.fine : L.inner)}"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${w} ${h}" width="${w}" height="${h}"><g stroke="var(--vb-line)" stroke-width="${lw(L.inner)}" stroke-linejoin="round">${body}</g></svg>`;
  return { svg, body, elements: out.filter((e) => e.kind !== "close" && e.kind !== "rmopen" && e.kind !== "rmclose").length + 2 + (rings ? 6 : 0) + (rims ? 6 + out.filter((e) => e.rim).length : 0), bytes: Buffer.byteLength(svg), w, h, order: ids, grounds, weights: L };
}
