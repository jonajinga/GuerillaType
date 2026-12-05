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
    if (n.items) { const items = n.items.map(go); return { ...group(items, { id: n.id }), layer: n.layer, shadow: n.shadow ? shRect(n.shadow, f) : null }; }
    const polys = n.polys.length ? turnPolys(n.polys, r, w, d, x, y, 0) : [];
    const m = { ...n, polys, id: n.id, shadow: n.shadow ? shRect(n.shadow, f) : null };
    if (n.cyl) { const [a, b] = f(n.cyl.cx, n.cyl.cy); m.cyl = { ...n.cyl, cx: a, cy: b }; m.bb = [a - n.cyl.r, b - n.cyl.r, n.cyl.z, a + n.cyl.r, b + n.cyl.r, n.cyl.z + n.cyl.h]; } else m.bb = bbOf(polys);
    return m;
  };
  return go(s);
}
const shRect = (s, f) => { const a = f(s[0], s[1]), b = f(s[2], s[3]); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]; };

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

  const face = (p) => {
    const [nx, ny] = rotVec(p.n[0], p.n[1], view), nz = p.n[2];
    const m = dnorm([nx, ny, nz]);
    if (m[0] + m[1] + m[2] <= 1e-6) return;
    const t = p.tone ?? toneOf([nx, ny, nz]);
    push({ d: poly(p.pts), fill: tones(p.mat)[t], kind: "f" });
    if (p.lines) push({ d: p.lines.map((l) => compact(l.map((q) => pj(...q)), false)).join(""), stroke: tones(p.lineMat || p.mat)[2], kind: "l" });
  };
  const drawCyl = (c) => {
    const [cx, cy] = pj(c.cx, c.cy, c.z), [, ty] = pj(c.cx, c.cy, c.z + c.h);
    const rx = r1(1.2247 * c.r * S), ry = r1(0.7071 * c.r * S), t = tones(c.mat);
    const x0 = r1(cx), yb = r1(cy), yt = r1(ty);
    for (const q of [[x0 - rx, yb], [x0 + rx, yb], [x0, yb + ry], [x0, yt - ry]]) { minX = Math.min(minX, q[0]); maxX = Math.max(maxX, q[0]); minY = Math.min(minY, q[1]); maxY = Math.max(maxY, q[1]); }
    push({ d: `M${x0 - rx} ${yt}V${yb}A${rx} ${ry} 0 0 0 ${x0} ${r1(yb + ry)}V${r1(yt + ry)}A${rx} ${ry} 0 0 1 ${x0 - rx} ${yt}Z`, fill: t[1], kind: "f" });
    push({ d: `M${x0 + rx} ${yt}V${yb}A${rx} ${ry} 0 0 1 ${x0} ${r1(yb + ry)}V${r1(yt + ry)}A${rx} ${ry} 0 0 0 ${x0 + rx} ${yt}Z`, fill: t[2], kind: "f" });
    push({ d: `M${x0 - rx} ${yt}A${rx} ${ry} 0 1 1 ${x0 + rx} ${yt}A${rx} ${ry} 0 1 1 ${x0 - rx} ${yt}Z`, fill: t[0], kind: "f" });
  };
  const drawLeaf = (s) => { ids.push(s.bb.map((v) => r1(v)).join(",")); if (s.cyl) drawCyl(s.cyl); for (const p of s.polys) face(p); };
  const drawNode = (s) => { if (s.items) { for (const i of order(s.items, view, W, D)) drawNode(s.items[i]); } else drawLeaf(s); };
  const drawList = (list) => { for (const i of order(list, view, W, D)) drawNode(list[i]); };

  // 1. the floor, then flat things (a rug), then contact shadows, then everything standing.
  for (const s of scene.floor || []) drawNode(s);
  for (const s of scene.back || []) drawNode(s);
  drawList(scene.ground || []);
  const sh = [];
  for (const s of [...(scene.ground || []), ...(scene.solids || [])]) if (s.shadow) { const [a, b, c, d] = s.shadow, k = 0.14; sh.push(poly([[a + k, b + k, 0], [c + k, b + k, 0], [c + k, d + k, 0], [a + k, d + k, 0]])); }
  const shapeAt = els.length;
  if (sh.length) push({ d: sh.join(""), fill: "var(--vb-shadow)", kind: "s" });
  drawList(scene.solids || []);

  // merge neighbours with the same fill (the painter's order is kept)
  const out = []; let last = null;
  for (const e of els) {
    if (last && e.kind === "f" && last.kind === "f" && e.fill === last.fill) last.d += e.d; else { last = { ...e }; out.push(last); }
  }
  const pad = 3;
  const w = Math.ceil(maxX - minX + 2 * pad), h = Math.ceil(maxY - minY + 2 * pad), vx = r1(minX - pad), vy = r1(minY - pad);
  const body = out.map((e) => e.kind === "f" ? `<path d="${e.d}" fill="${e.fill}"/>` : e.kind === "s" ? `<path d="${e.d}" fill="${e.fill}" stroke="none"/>` : `<path d="${e.d}" fill="none" stroke="${e.stroke}" stroke-width=".6"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${w} ${h}" width="${w}" height="${h}"><g stroke="var(--vb-line)" stroke-width="${o.sw ?? 1}" stroke-linejoin="round">${body}</g></svg>`;
  return { svg, body, elements: out.length + 2, bytes: Buffer.byteLength(svg), w, h, order: ids };
}
