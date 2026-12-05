/* The Treehouse village's outside in the isometric kit (design batch D17).

   Five steps, each adding a volume: the Platform (a deck round a trunk), the Tree hut (a boarded hut with
   a thatch roof), the Treehouse (a bamboo cabin beside the trunk), Two trees (a second tree, a rope bridge
   and a second hut), the Treetop village (a third, taller tree with a two-storey lookout, string lights).
   World frame: x east, y south, z up, one unit a floor square; the main trunk stands at (7.2, 6.4), every
   deck's top is at z = 3. Everything is the kit's solids, or solids made here (a lathe for round things,
   prisms, sheets, ribbons) with the kit's polygon shape, in the kit's material variables. Nothing here
   edits the kit. This module also exports the helpers outside-boat.mjs uses. */

import { box, group, roofShell, slope, rot as camRot, render } from "./kit.mjs";
import { leafOf } from "./hero.mjs";

/* ---- the build context: where the world frame sits in the scene, and the camera ------------------- */
export const CTX = { sx: 0, sy: 0, W: 10, D: 10, view: 0 };
export const X = (x) => x + CTX.sx, Y = (y) => y + CTX.sy;
export const bx = (x, y, z, w, d, h, m, o) => box(X(x), Y(y), z, w, d, h, m, o);
export const roof = (x, y, z, w, d, h, m, o) => roofShell(X(x), Y(y), z, w, d, h, m, o);
export const sl = (x, y, z, w, d, h, m, low, o) => slope(X(x), Y(y), z, w, d, h, m, low, o);
export const G = (items, id) => group(items.flat(Infinity).filter(Boolean), id ? { id } : {});
const tri = (n) => [`var(--vb-${n}-hi)`, `var(--vb-${n})`, `var(--vb-${n}-lo)`];
const flat = (c) => [c, c, c];

/* ---- the render: the kit's, with the lathe bands' inner strokes taken off --------------------------- */
export function renderQ(scene, view = 0, S = 32) {
  const r = render(scene, { view, S });
  r.svg = r.svg.replace(/fill="var\((--vb-\w+-(?:hi|lo)),var\(\1\)\)"/g, 'fill="var($1)" stroke="none"');
  r.bytes = Buffer.byteLength(r.svg);
  return r;
}

/* ---- round things: a lathe -------------------------------------------------------------------------
   One silhouette whose half-width at each height is the iso width of a circle (1.2247 r in kit units),
   shaded in three vertical bands (hi left, base, lo right) with one ink outline, as the hero bell does,
   but in any material. prof: [radius, height] pairs from the bottom up. o.cap: a top disc (true) or a
   ring (the front half of a thin band, "ring"); o.zt: the height the sort treats as the top. */
const K = Math.SQRT1_2, NV = [[1, 1, 0], [1, -1, 0], [-1, -1, 0], [-1, 1, 0]];
function unrot(x, y, view, W, D) { switch (view & 3) { case 0: return [x, y]; case 1: return [y, D - x]; case 2: return [W - x, D - y]; default: return [W - y, x]; } }
export function lathe(wx, wy, z0, prof, mat, o = {}) {
  const { view, W, D } = CTX, [ax, ay] = camRot(X(wx), Y(wy), view, W, D), nW = NV[view & 3], ins = 0.016;
  const pt = (du, z) => { const [x, y] = unrot(ax + du, ay - du, view, W, D); return [x, y, z0 + z]; };
  const [rb, zb] = prof[0], [rt, zt] = prof[prof.length - 1], cap = o.cap, sq = (f) => Math.sqrt(Math.max(0, 1 - f * f));
  const band = (f0, f1, inset) => {
    const pts = [], rr = (r) => Math.max(0, r - inset);
    for (const [r, z] of prof) pts.push(pt(K * rr(r) * f0, z));
    if (cap) for (let k = 1; k <= 3; k++) { const f = f0 + (f1 - f0) * k / 3; pts.push(pt(K * rr(rt) * f, cap === "ring" ? zt - K * rr(rt) * sq(f) : zt + K * rr(rt) * sq(f))); }
    for (let i = prof.length - 1; i >= 0; i--) pts.push(pt(K * rr(prof[i][0]) * f1, prof[i][1]));
    if (rb > 0.02) for (let k = 1; k <= 3; k++) { const f = f1 + (f0 - f1) * k / 3; pts.push(pt(K * rr(rb) * f, zb - K * rr(rb) * sq(f))); }
    return pts;
  };
  const hi = (o.hi ?? mat) + "-hi", lo = (o.lo ?? mat) + "-lo";
  const polys = [{ pts: band(-1, 1, 0), n: nW, mat: tri(mat), tone: 1 }];
  if (!o.flat) polys.push({ pts: band(-1, -1 / 3, ins), n: nW, mat: flat(`var(--vb-${hi},var(--vb-${hi}))`), tone: 1 });
  if (!o.flat) polys.push({ pts: band(1 / 3, 1, ins), n: nW, mat: flat(`var(--vb-${lo},var(--vb-${lo}))`), tone: 1 });
  if (cap === true) {
    const d = []; for (let a = 0; a < 360; a += 45) d.push(pt(K * rt * Math.cos(a * Math.PI / 180), zt + K * rt * Math.sin(a * Math.PI / 180)));
    polys.push({ pts: d, n: nW, mat: tri(o.capMat || mat), tone: 0 });
  }
  const s = leafOf(polys, { id: o.id });
  const R = Math.max(...prof.map((p) => p[0]));
  s.bb = [X(wx) - R, Y(wy) - R, z0 + zb, X(wx) + R, Y(wy) + R, z0 + (o.zt ?? zt)];
  return s;
}
/* A ball (leaf, a puff of smoke) as a lathe profile, squashed. */
export const sphere = (R, sq = 0.85, k = 6) => Array.from({ length: k + 1 }, (_, i) => { const a = -Math.PI / 2 + Math.PI * i / k; return [Math.max(0, R * Math.cos(a)), R * sq * (1 + Math.sin(a))]; });
export const blob = (x, y, z0, R, mat, sq = 0.85) => lathe(x, y, z0, sphere(R, sq), mat);

/* ---- flat and thin things ----------------------------------------------------------------------------- */
/* A sheet in the plane y = const (pts [x, z]) or x = const (pts [y, z]), seen from both sides. */
export const sheetXZ = (pts, y, mat, id) => leafOf([1, -1].map((s) => ({ pts: pts.map(([x, z]) => [X(x), Y(y), z]), n: [0, s, 0], mat })), { id });
export const sheetYZ = (pts, x, mat, id) => leafOf([1, -1].map((s) => ({ pts: pts.map(([y, z]) => [X(x), Y(y), z]), n: [s, 0, 0], mat })), { id });
/* A flat disc standing on a wall: side S/N (plane y = const) or E/W (plane x = const), n sides, radius r. */
export function disc(side, c, cz, r, mat, off = 0, n = 14) {
  const p = Array.from({ length: n }, (_, i) => [c + r * Math.cos(2 * Math.PI * i / n), cz + r * Math.sin(2 * Math.PI * i / n)]);
  return side === "S" || side === "N" ? sheetXZ(p, off, mat) : sheetYZ(p, off, mat);
}
/* A rope: a ribbon of flat quads through points [x, y, z], always a few pixels wide on screen. */
export function rope(pts, w = 0.07, mat = "rope", id) {
  const polys = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay, az] = pts[i], [bx_, by, bz] = pts[i + 1], dx = bx_ - ax, dy = by - ay, hl = Math.hypot(dx, dy);
    let ux, uy; if (hl < Math.abs(bz - az) * 0.35) { ux = K; uy = -K; } else { ux = -dy / hl; uy = dx / hl; }
    ux *= w / 2; uy *= w / 2;
    polys.push({ pts: [[X(ax) - ux, Y(ay) - uy, az], [X(bx_) - ux, Y(by) - uy, bz], [X(bx_) + ux, Y(by) + uy, bz], [X(ax) + ux, Y(ay) + uy, az]], n: [0, 0, 1], mat });
  }
  return leafOf(polys, { id });
}
export const sagPts = (a, b, drop, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u - drop * 4 * u * (1 - u)]; });
/* Bulbs on a string. */
export const bulbs = (pts, k, mat = "lit") => pts.filter((_, i) => i > 0 && i < pts.length - 1 && i % k === 0).map(([x, y, z]) => sheetXZ([[x - 0.06, z - 0.16], [x + 0.06, z - 0.16], [x + 0.06, z - 0.02], [x - 0.06, z - 0.02]], y, mat));
/* A convex polygon prism: outline pts [x, y] from z0 to z1. o.lines on the top face. */
export function prismXY(pts, z0, z1, mat, o = {}) {
  const P = pts.map(([x, y]) => [X(x), Y(y)]), n = P.length, cx = P.reduce((a, p) => a + p[0], 0) / n, cy = P.reduce((a, p) => a + p[1], 0) / n;
  const top = { pts: P.map(([x, y]) => [x, y, z1]), n: [0, 0, 1], mat };
  if (o.topLines) { top.lines = o.topLines.map((l) => l.map(([x, y]) => [X(x), Y(y), z1])); top.lineMat = o.lineMat || mat; }
  const polys = [top];
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n]; let nx = b[1] - a[1], ny = -(b[0] - a[0]);
    if (nx * (a[0] - cx) + ny * (a[1] - cy) < 0) { nx = -nx; ny = -ny; }
    const p = { pts: [[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], n: [nx, ny, 0], mat };
    if (o.courses) { p.lines = o.courses.map((z) => [[a[0], a[1], z], [b[0], b[1], z]]); p.lineMat = o.lineMat || mat; }
    polys.push(p);
  }
  return leafOf(polys, { id: o.id });
}
/* A convex polygon prism along y: outline pts [x, z] from y0 to y1; o.lines1 / o.lines0 on the faces
   at y1 and y0 (pts [x, z] pairs). */
export function prismXZ(pts, y0, y1, mat, o = {}) {
  const n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cz = pts.reduce((a, p) => a + p[1], 0) / n, polys = [];
  const face = (y, s, lines) => { const p = { pts: pts.map(([x, z]) => [X(x), Y(y), z]), n: [0, s, 0], mat }; if (lines) { p.lines = lines.map((l) => l.map(([x, z]) => [X(x), Y(y), z])); p.lineMat = o.lineMat || mat; } return p; };
  polys.push(face(y1, 1, o.lines1), face(y0, -1, o.lines0));
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n]; let nx = b[1] - a[1], nz = -(b[0] - a[0]);
    if (nx * (a[0] - cx) + nz * (a[1] - cz) < 0) { nx = -nx; nz = -nz; }
    polys.push({ pts: [[X(a[0]), Y(y0), a[1]], [X(b[0]), Y(y0), b[1]], [X(b[0]), Y(y1), b[1]], [X(a[0]), Y(y1), a[1]]], n: [nx, 0, nz], mat });
  }
  return leafOf(polys, { id: o.id });
}
/* Plank seams on the top face of a box built by bx(): "y" seams run along y (at x steps), "x" along x. */
export function planked(s, dir, step, mat = "woodDark") {
  const [x0, y0, , x1, y1, z1] = s.bb, ln = [];
  if (dir === "y") for (let x = x0 + step; x < x1 - 0.01; x += step) ln.push([[x, y0, z1], [x, y1, z1]]);
  else for (let y = y0 + step; y < y1 - 0.01; y += step) ln.push([[x0, y, z1], [x1, y, z1]]);
  s.polys[0].lines = ln; s.polys[0].lineMat = mat;
  return s;
}

/* ---- panels on a wall: side S (+y), N (-y), E (+x), W (-x) of the rectangle R = [x0, y0, x1, y1] ------ */
export function pn(side, R, a0, a1, z0, z1, mat, t = 0.05, off = 0, o) {
  const [x0, y0, x1, y1] = R;
  if (side === "S") return bx(a0, y1 + off, z0, a1 - a0, t, z1 - z0, mat, o);
  if (side === "N") return bx(a0, y0 - off - t, z0, a1 - a0, t, z1 - z0, mat, o);
  if (side === "E") return bx(x1 + off, a0, z0, t, a1 - a0, z1 - z0, mat, o);
  return bx(x0 - off - t, a0, z0, t, a1 - a0, z1 - z0, mat, o);
}
/* A window: frame, glass (lit: lamplight), a cross of bars, shutters, a flower box. */
export function windowOn(side, R, a, z0, w, h, o = {}) {
  const a0 = a - w / 2, a1 = a + w / 2, z1 = z0 + h, p = [];
  if (o.lite) return [pn(side, R, a0, a1, z0, z1, o.lit ? "lit" : "glass", 0.05, 0, o.shutters ? undefined : undefined)].concat(o.shutters ? [pn(side, R, a0 - 0.3, a0, z0, z1, o.shutters, 0.04, 0), pn(side, R, a1, a1 + 0.3, z0, z1, o.shutters, 0.04, 0)] : []);
  p.push(pn(side, R, a0 - 0.07, a1 + 0.07, z0 - 0.07, z1 + 0.07, o.frame || "wood", 0.05, 0));
  p.push(pn(side, R, a0, a1, z0, z1, o.lit ? "lit" : "glass", 0.03, 0.05));
  p.push(pn(side, R, a - 0.02, a + 0.02, z0, z1, "woodDark", 0.02, 0.08));
  if (o.shutters) p.push(pn(side, R, a0 - 0.35, a0 - 0.07, z0 - 0.07, z1 + 0.07, o.shutters, 0.04, 0), pn(side, R, a1 + 0.07, a1 + 0.35, z0 - 0.07, z1 + 0.07, o.shutters, 0.04, 0));
  if (o.flowers) {
    p.push(pn(side, R, a0 - 0.1, a1 + 0.1, z0 - 0.3, z0 - 0.07, "wood", 0.2, 0), pn(side, R, a0 - 0.05, a1 + 0.05, z0 - 0.07, z0 + 0.08, "pine", 0.16, 0.02));
    for (const u of [0.5]) p.push(pn(side, R, a0 + w * u - 0.05, a0 + w * u + 0.05, z0 + 0.08, z0 + 0.17, o.flowers[Math.round(u * 2) % o.flowers.length], 0.1, 0.05));
  }
  return p;
}
/* A door: frame, boards, a knob, a step. */
export function doorOn(side, R, a, w, h, z, o = {}) {
  const a0 = a - w / 2, a1 = a + w / 2;
  if (o.lite) return [pn(side, R, a0, a1, z, z + h, o.mat || "woodDark", 0.06, 0)];
  const p = [pn(side, R, a0 - 0.09, a1 + 0.09, z, z + h + 0.09, o.frame || "wood", 0.05, 0), pn(side, R, a0, a1, z, z + h, o.mat || "woodDark", 0.04, 0.05, o.lite ? {} : { boards: 0.2 }),
    pn(side, R, a1 - 0.2, a1 - 0.12, z + h * 0.45, z + h * 0.45 + 0.08, "brass", 0.04, 0.09)];
  if (!o.lite) p.push(pn(side, R, a0 - 0.12, a1 + 0.12, z, z + 0.1, "stone", 0.22, 0));
  return p;
}
/* A lantern: a cap, a lit glass, a foot, and a short cord from z + 0.3. */
export const lantern = (x, y, z) => [bx(x - 0.07, y - 0.07, z, 0.14, 0.14, 0.18, "lit"), bx(x - 0.1, y - 0.1, z + 0.18, 0.2, 0.2, 0.05, "iron")];
export const post = (x, y, z, h, mat = "woodDark", s = 0.12) => bx(x - s / 2, y - s / 2, z, s, s, h, mat);
export const barrel = (x, y, z, k = 1, mat = "wood") => G([lathe(x, y, z, [[0.26 * k, 0], [0.33 * k, 0.2 * k], [0.36 * k, 0.45 * k], [0.33 * k, 0.7 * k], [0.26 * k, 0.9 * k]], mat, { cap: true, capMat: "woodDark" })]);
export const crate = (x, y, z, s = 0.5, mat = "wood") => bx(x, y, z, s, s, s, mat, { boards: s / 3, courses: [z + s * 0.5] });
/* A pennant on a pole: pole from (x, y, z), flying toward +x. */
export const pennant = (x, y, z, h, mat) => [sheetXZ([[x - 0.04, z], [x + 0.04, z], [x + 0.04, z + h], [x - 0.04, z + h]], y, "woodDark"), sheetXZ([[x + 0.04, z + h - 0.05], [x + 0.95, z + h - 0.27], [x + 0.04, z + h - 0.5]], y, mat)];

/* ---- a hut: plinth, walls, a beam, a thatch roof with a ridge cap ------------------------------------- */
export function hut(R, o) {
  const [x0, y0, x1, y1] = R, w = x1 - x0, d = y1 - y0, z = o.z, h = o.h ?? 2.0, ov = o.ov ?? 0.3, rh = o.roofH ?? 1.1, ax = o.axis ?? "x", p = [];
  if (o.lite) p.push(bx(x0, y0, z, w, d, h, o.wall, { boards: 0.5 }));
  else {
    p.push(bx(x0 - 0.05, y0 - 0.05, z, w + 0.1, d + 0.1, 0.18, o.plinth || "stone"));
    p.push(bx(x0, y0, z + 0.18, w, d, h - 0.34, o.wall, { boards: o.boards ?? 0.4 }));
    p.push(bx(x0 - 0.06, y0 - 0.06, z + h - 0.16, w + 0.12, d + 0.12, 0.16, "woodDark"));
  }
  p.push(roof(x0 - ov, y0 - ov, z + h, w + 2 * ov, d + 2 * ov, rh, o.roof, { axis: ax, ov, gableMat: o.wall, fascia: "woodDark", t: 0.12, course: o.course ?? 0.6 }));
  const rz = z + h + rh + 0.06;
  if (!o.lite) p.push(ax === "x" ? bx(x0 - ov + 0.1, (y0 + y1) / 2 - 0.09, rz, w + 2 * ov - 0.2, 0.18, 0.1, "woodDark") : bx((x0 + x1) / 2 - 0.09, y0 - ov + 0.1, rz, 0.18, d + 2 * ov - 0.2, 0.1, "woodDark"));
  return p;
}

/* ---- the deck, its rails, its ladder --------------------------------------------------------------------- */
const TZ = 3.0, DT = 0.16;
function deck(R, hole, id) {
  const [x0, y0, x1, y1] = R, s = [];
  const add = (a, b, c, d, dir) => { if (c - a > 0.01 && d - b > 0.01) s.push(planked(bx(a, b, TZ - DT, c - a, d - b, DT, "wood", { boards: 0.8 }), dir, 1.0)); };
  if (!hole) add(x0, y0, x1, y1, "y");
  else { const [hx0, hy0, hx1, hy1] = hole; add(x0, y0, hx0, y1, "y"); add(hx1, y0, x1, y1, "y"); add(hx0, y0, hx1, hy0, "y"); add(hx0, hy1, hx1, y1, "y"); }
  return s;
}
export function railRun(axis, c, a0, a1, gaps = [], skipEnds = false, zz = TZ, cuts = []) {
  const n = Math.max(1, Math.ceil((a1 - a0) / 2.6)), pts = Array.from({ length: n + 1 }, (_, i) => a0 + (a1 - a0) * i / n), out = [];
  const bp = [...new Set([...pts, ...cuts.filter((v) => v > a0 + 0.1 && v < a1 - 0.1)])].sort((a, b) => a - b), isPost = (v) => pts.some((q) => Math.abs(q - v) < 1e-6);
  const inGap = (v) => gaps.some((g) => v > g[0] + 1e-6 && v < g[1] - 1e-6), over = (p, q) => gaps.some((g) => q > g[0] + 1e-6 && p < g[1] - 1e-6);
  const sheet = axis === "x" ? sheetXZ : sheetYZ, m = bp.length - 1;
  const postAt = (i) => { const v = bp[i]; if (!isPost(v) || inGap(v) || (skipEnds && (i === 0 || i === m))) return []; return sheet([[v - 0.06, zz], [v + 0.06, zz], [v + 0.06, zz + 1.05], [v - 0.06, zz + 1.05]], c, "woodDark").polys; };
  for (let i = 0; i <= m; i++) {
    const polys = postAt(i);
    if (i < m && !over(bp[i], bp[i + 1])) {
      const p = bp[i] + (isPost(bp[i]) ? 0.06 : 0), q = bp[i + 1] - (isPost(bp[i + 1]) ? 0.06 : 0);
      polys.push(...(axis === "x" ? bx(p, c - 0.045, zz + 0.98, q - p, 0.09, 0.09, "wood") : bx(c - 0.045, p, zz + 0.98, 0.09, q - p, 0.09, "wood")).polys);
    }
    if (polys.length) out.push(leafOf(polys));
  }
  return out;
}
function rails(R, gaps = {}, hole = null) {
  const [x0, y0, x1, y1] = R, i = 0.1, cx = hole ? [hole[0], hole[2]] : [], cy = hole ? [hole[1], hole[3]] : [];
  return [railRun("x", y0 + i, x0 + i, x1 - i, gaps.N, false, TZ, cx), railRun("x", y1 - i, x0 + i, x1 - i, gaps.S, false, TZ, cx), railRun("y", x0 + i, y0 + i, y1 - i, gaps.W, true, TZ, cy), railRun("y", x1 - i, y0 + i, y1 - i, gaps.E, true, TZ, cy)];
}
/* A rope ladder hanging from the south edge y at x0..x0 + 0.6. */
function ladder(x0, y) {
  const a = (x) => [[x, y + 0.06, TZ - 0.1], [x, y + 0.5, 0.12]], p = [rope(a(x0), 0.07, "rope"), rope(a(x0 + 0.6), 0.07, "rope")];
  for (let z = 0.45; z < TZ - 0.2; z += 1.0) { const u = (TZ - 0.1 - z) / (TZ - 0.22), yy = y + 0.06 + 0.44 * u; p.push(bx(x0 - 0.02, yy - 0.03, z, 0.64, 0.06, 0.06, "wood")); }
  return G(p, "ladder");
}
/* A hammock slung between two posts along x at y, from x0 to x1. */
function hammock(x0, x1, y, zTop, mat = "cloth", stripe = "rose") {
  const n = 10, top = [], bot = [], sag = 0.5;
  for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + 0.1 + (x1 - x0 - 0.2) * u, s = Math.sin(Math.PI * u); top.push([x, zTop - 0.1 - sag * s]); bot.push([x, zTop - 0.3 - sag * s - 0.12 * s]); }
  const cloth = sheetXZ([...top, ...bot.reverse()], y, mat), band = sheetXZ([...top.slice(3, 8), ...top.slice(3, 8).reverse().map(([x, z]) => [x, z - 0.09])], y + 0.002, stripe);
  return G([post(x0, y, TZ, zTop - TZ + 0.1), post(x1, y, TZ, zTop - TZ + 0.1), cloth, band, rope([[x0, y, zTop], [x0 + 0.1, y, zTop - 0.12]], 0.05), rope([[x1, y, zTop], [x1 - 0.1, y, zTop - 0.12]], 0.05)], "hammock");
}

/* ---- trees ---------------------------------------------------------------------------------------------- */
function tree(tx, ty, top, o = {}) {
  const p = [], R = 0.8;
  const lower = lathe(tx, ty, 0, [[0.8, 0], [0.72, 0.35], [0.62, 0.9], [0.57, 1.6], [0.56, TZ - DT]], "wood");
  lower.shadow = [X(tx) - 1.0, Y(ty) - 0.9, X(tx) + 1.1, Y(ty) + 1.0];
  p.push(lower);
  p.push(lathe(tx, ty, TZ - DT, [[0.56, 0], [0.54, 2.2], [0.5, top - TZ + DT + 0.4]], "wood", { zt: top - TZ + DT }));
  // roots: four wedges against the foot
  p.push(sl(tx - 0.35, ty + R, 0, 0.7, 1.1, 0.4, "wood", "S"), sl(tx + R, ty - 0.3, 0, 1.0, 0.65, 0.38, "wood", "E"));
  if (!o.noMush) p.push(sl(tx - 0.35, ty - R - 1.0, 0, 0.7, 1.0, 0.36, "wood", "N"), sl(tx - R - 1.1, ty - 0.35, 0, 1.1, 0.7, 0.4, "wood", "W"));
  // moss on the root, a mushroom pair
  p.push(bx(tx + R + 0.15, ty - 0.1, 0.38, 0.4, 0.3, 0.05, "moss"));
  if (!o.noMush) { p.push(G([lathe(tx - 1.4, ty + 1.4, 0, [[0.05, 0], [0.04, 0.2]], "cream", { flat: true }), lathe(tx - 1.4, ty + 1.4, 0.16, sphere(0.2, 0.5, 4), "red", { flat: true })], "mush")); p.push(G([lathe(tx - 1.15, ty + 1.65, 0, [[0.04, 0], [0.035, 0.13]], "cream", { flat: true }), lathe(tx - 1.15, ty + 1.65, 0.1, sphere(0.14, 0.5, 4), "red", { flat: true })], "mush2")); }
  return p;
}
function canopy(tx, ty, bottom, R, o = {}) {
  const p = [blob(tx, ty - 0.2, bottom, R, "leaf"), blob(tx + R * 0.85, ty - R * 0.5, bottom - 0.55, R * 0.72, "moss")];
  if (!o.noLeft) p.push(blob(tx - R * 0.85, ty - R * 0.6, bottom - 0.7, R * 0.68, "pine"));
  return p;
}
const fern = (x, y, R, mat = "leaf") => lathe(x, y, 0, sphere(R, 0.55, 4), mat, { flat: true });

/* ---- the five steps ---------------------------------------------------------------------------------------- */
export const TREE_STEPS = ["Platform", "Tree hut", "Treehouse", "Two trees", "Treetop village"];
const GX = [[3.0, 11.6], [0.6, 11.6], [0.2, 12.4], [0.2, 20.4], [-6.4, 20.4]], GY = [1.4, 11.4];
const hole = (tx, ty) => [tx - 0.56, ty - 0.56, tx + 0.56, ty + 0.56];

export function buildTree(step, view = 0) {
  const gx = GX[step - 1];
  Object.assign(CTX, { sx: -gx[0], sy: -GY[0], W: gx[1] - gx[0], D: GY[1] - GY[0], view });
  const solids = [], ground = [], floor = [];
  floor.push(bx(gx[0], GY[0], -0.52, CTX.W, CTX.D, 0.34, "dirt"), bx(gx[0], GY[0], -0.18, CTX.W, CTX.D, 0.18, "grass"));
  const T1 = [7.2, 6.4], T2 = [16.2, 6.4], T3 = [-1.4, 6.4];
  const D = step === 1 ? [5.0, 4.2, 9.4, 8.6] : step === 2 ? [2.4, 3.4, 9.8, 8.6] : [2.0, 3.2, 11.0, 9.0];
  const yS = D[3];
  // the main tree and its deck
  solids.push(...tree(...T1, 7.74), ...canopy(T1[0], T1[1], 7.74, 2.1));
  solids.push(...deck(D, hole(...T1)));
  const gaps = { S: [[8.5, 9.3]] };
  if (step >= 4) gaps.E = [[5.8, 7.0]];
  if (step >= 5) gaps.W = [[5.8, 7.0]];
  solids.push(...rails(D, gaps, hole(...T1)).flat(), ladder(8.6, yS));
  ground.push(bx(8.1, yS + 0.3, 0, 1.6, 2.2, 0.04, "dirt", { layer: "ground" }));
  // life on the first deck: a lantern, a crate, a barrel, a pennant, a coil of rope
  solids.push(G([...lantern(9.2, 4.5, TZ + 1.05 - 0.02), post(9.2, 4.5, TZ, 1.05, "woodDark", 0.14)], "lamp1"));
  solids.push(crate(8.6, 7.3, TZ, 0.5), barrel(9.0, 7.9, TZ, 0.9));
  solids.push(G(pennant(8.3, 4.3, TZ, 2.4, "red"), "pen1"));
  if (step >= 2) {
    solids.push(G([...hut([2.8, 3.8, 6.2, 6.2], { z: TZ, wall: "wood", roof: "straw", axis: "x", h: 2.0, roofH: 1.1, boards: 0.34 }),
      ...doorOn("S", [2.8, 3.8, 6.2, 6.2], 3.6, 0.85, 1.75, TZ),
      ...windowOn("S", [2.8, 3.8, 6.2, 6.2], 5.3, TZ + 0.85, 0.7, 0.7, { shutters: "pine", flowers: ["rose", "marigold"] }),
      ...windowOn("E", [2.8, 3.8, 6.2, 6.2], 5.0, TZ + 0.85, 0.7, 0.7, { lite: true }),
      ...windowOn("N", [2.8, 3.8, 6.2, 6.2], 4.6, TZ + 0.85, 0.7, 0.7, { lite: true }),
      ...windowOn("W", [2.8, 3.8, 6.2, 6.2], 5.0, TZ + 0.85, 0.7, 0.7, { lite: true }),
      ...lantern(2.62, 6.38, TZ + 1.75)], "hut1"));
    solids.push(hammock(3.0, 6.0, 7.7, TZ + 1.25));
  }
  if (step >= 3) {
    const C = [8.3, 3.6, 10.6, 6.2];
    solids.push(G([...hut(C, { z: TZ, wall: "bamboo", roof: "straw", axis: "y", h: 2.1, roofH: 1.25, boards: 0.3, plinth: "woodDark" }),
      ...doorOn("S", C, 9.45, 0.85, 1.8, TZ, { mat: "leather" }),
      ...windowOn("E", C, 4.9, TZ + 0.95, 0.7, 0.7, { lite: true, lit: true, shutters: "red" }),
      ...windowOn("N", C, 9.45, TZ + 0.95, 0.7, 0.7, { lite: true }),
      ...windowOn("W", C, 5.0, TZ + 0.95, 0.7, 0.7, { lite: true }),
      disc("S", 9.45, TZ + 3.35, 0.26, "glass", C[3] + 0.31), disc("S", 9.45, TZ + 3.35, 0.36, "woodDark", C[3] + 0.3)], "cabin"));
    // a stone chimney on the hut's roof
    solids.push(G([bx(3.3, 4.55, TZ + 2.0, 0.5, 0.5, 1.2, "stone", { courses: [TZ + 2.4, TZ + 2.8] })], "chimney"));
  }
  if (step >= 4) {
    const D4 = [12.8, 3.4, 19.0, 8.6];
    solids.push(...tree(...T2, 7.74, { noMush: true }), ...canopy(T2[0], T2[1], 7.74, 2.1, { small: true }));
    solids.push(...deck(D4, hole(...T2)), ...rails(D4, { W: [[5.8, 7.0]], S: [[17.1, 17.9]] }, hole(...T2)).flat(), ladder(17.2, D4[3]));
    ground.push(bx(16.7, D4[3] + 0.3, 0, 1.6, 2.0, 0.04, "dirt", { layer: "ground" }));
    const H2 = [13.2, 3.8, 15.4, 6.2];
    solids.push(G([...hut(H2, { z: TZ, wall: "bamboo", roof: "straw", axis: "y", h: 2.0, roofH: 1.15, lite: true }),
      ...doorOn("S", H2, 14.3, 0.85, 1.75, TZ, { lite: true }),
      ...windowOn("E", H2, 5.0, TZ + 0.9, 0.7, 0.7, { shutters: "pine", lite: true }), ...windowOn("N", H2, 14.3, TZ + 0.9, 0.7, 0.7, { lite: true }), ...windowOn("W", H2, 5.0, TZ + 0.9, 0.7, 0.7, { lite: true, lit: true }),
      ...lantern(13.0, 6.4, TZ + 1.7)], "hut2"));
    solids.push(G(pennant(18.3, 4.2, TZ, 2.6, "marigold"), "pen2"), barrel(17.6, 7.5, TZ, 1.0), crate(18.0, 4.8, TZ, 0.5));
    // the rope bridge between the two decks
    const bz = TZ - 0.08;
    solids.push(G([planked(bx(11.0, 5.9, bz - 0.06, 1.8, 1.0, 0.1, "wood"), "y", 0.3), rope([[11.0, 5.9, bz - 0.05], [12.8, 5.9, bz - 0.05]], 0.07), rope([[11.0, 6.9, bz - 0.05], [12.8, 6.9, bz - 0.05]], 0.07),
      ...[11.1, 12.7].flatMap((x) => [sheetYZ([[5.8, bz], [5.9, bz], [5.9, bz + 0.95], [5.8, bz + 0.95]], x, "woodDark"), sheetYZ([[6.9, bz], [7.0, bz], [7.0, bz + 0.95], [6.9, bz + 0.95]], x, "woodDark")]),
      rope([[11.1, 5.85, bz + 0.9], [11.9, 5.85, bz + 0.8], [12.7, 5.85, bz + 0.9]], 0.06), rope([[11.1, 6.95, bz + 0.9], [11.9, 6.95, bz + 0.8], [12.7, 6.95, bz + 0.9]], 0.06)], "bridge1"));
  }
  if (step >= 5) {
    const D5 = [-5.0, 3.4, 1.0, 8.6];
    solids.push(...tree(...T3, 9.3, { noMush: true }), ...canopy(T3[0], T3[1] - 0.6, 9.3, 2.3, { noLeft: true }));
    solids.push(...deck(D5, hole(...T3)), ...rails(D5, { E: [[5.8, 7.0]] }, hole(...T3)).flat(), ladder(-2.6, D5[3]));
    ground.push(bx(-3.1, D5[3] + 0.3, 0, 1.6, 2.0, 0.04, "dirt", { layer: "ground" }));
    // the lookout: a boarded lower room, a ledge round its front, a smaller bamboo room above, a gabled roof, a flag
    const L = [-4.7, 5.0, -2.5, 7.6], U = [-4.4, 5.3, -2.8, 7.3], BZ = TZ + 2.0;
    solids.push(G([bx(L[0], L[1], TZ, 2.2, 2.6, 2.0, "wood", { boards: 0.5 }), bx(L[0] - 0.06, L[1] - 0.06, BZ - 0.14, 2.32, 2.72, 0.14, "woodDark"),
      ...doorOn("S", L, -3.6, 0.85, 1.75, TZ, { lite: true }), ...windowOn("E", L, 6.3, TZ + 0.9, 0.7, 0.7, { shutters: "pine", lit: true }), ...windowOn("N", L, -3.6, TZ + 0.9, 0.7, 0.7, { lite: true }), ...windowOn("W", L, 6.3, TZ + 0.9, 0.7, 0.7, { lite: true })], "tower1"));
    solids.push(G([bx(-4.85, 4.9, BZ, 2.55, 3.0, 0.1, "wood"), ...railRun("x", 7.85, -4.8, -2.35).map((s) => move(s, BZ + 0.1 - TZ)), ...railRun("y", -2.35, 4.95, 7.85, [], true).map((s) => move(s, BZ + 0.1 - TZ))], "balcony"));
    solids.push(G([...hut(U, { z: BZ + 0.1, wall: "bamboo", roof: "straw", axis: "x", h: 1.5, roofH: 1.1, lite: true, ov: 0.35 }),
      ...doorOn("S", U, -3.6, 0.8, 1.35, BZ + 0.1, { mat: "leather", lite: true }), ...windowOn("E", U, 6.3, BZ + 0.7, 0.6, 0.6, { shutters: "red", lit: true, lite: true }), ...windowOn("W", U, 6.3, BZ + 0.7, 0.6, 0.6, { lite: true }), ...windowOn("N", U, -3.6, BZ + 0.7, 0.6, 0.6, { lite: true })], "tower2"));
    solids.push(G(pennant(-3.6, 6.3, BZ + 0.1 + 1.5 + 1.1 + 0.2, 0.9, "red"), "flag3"));
    solids.push(barrel(-1.0, 8.0, TZ, 0.9), G([...lantern(0.3, 7.8, TZ + 0.85), post(0.3, 7.8, TZ, 0.85, "woodDark", 0.1)], "lamp3"));
    // the second bridge, and strings of lights from hut to hut
    const bz = TZ - 0.08;
    solids.push(G([planked(bx(1.0, 5.9, bz - 0.06, 1.0, 1.0, 0.1, "wood"), "y", 0.3), rope([[1.0, 5.9, bz - 0.05], [2.0, 5.9, bz - 0.05]], 0.07), rope([[1.0, 6.9, bz - 0.05], [2.0, 6.9, bz - 0.05]], 0.07),
      rope([[1.1, 5.85, bz + 0.9], [1.5, 5.85, bz + 0.8], [1.9, 5.85, bz + 0.9]], 0.06), rope([[1.1, 6.95, bz + 0.9], [1.5, 6.95, bz + 0.8], [1.9, 6.95, bz + 0.9]], 0.06)], "bridge2"));
    const s1 = sagPts([10.6, 6.3, TZ + 2.0], [13.0, 6.3, TZ + 2.0], 0.35, 4);
    solids.push(G([rope(s1, 0.04, "iron"), ...bulbs(s1, 1)], "lights1"));
    const s2 = sagPts([2.6, 6.4, TZ + 1.9], [-2.3, 7.6, TZ + 3.0], 0.5, 5);
    solids.push(G([rope(s2, 0.04, "iron"), ...bulbs(s2, 1)], "lights2"));
  }
  // the jungle floor: ferns, a rock or two
  const decor = [[T1[0] - 3.4, 9.4, 0.6], [T1[0] + 3.0, 9.6, 0.5, "moss"], [gx[0] + 0.9, 2.6, 0.7, "pine"], [gx[1] - 0.8, 2.4, 0.6], [gx[1] - 0.9, 10.4, 0.6, "pine"]];
  if (step >= 4) decor.push([T2[0] - 3.0, 9.8, 0.55, "moss"], [T2[0] + 1.4, 10.0, 0.6]);
  if (step >= 5) decor.push([T3[0] - 3.0, 9.6, 0.6, "pine"], [T3[0] + 1.4, 2.6, 0.6, "moss"]);
  for (const [x, y, r, m] of decor) solids.push(fern(x, y, r, m));
  return { name: TREE_STEPS[step - 1], W: CTX.W, D: CTX.D, floor, back: [], ground, solids, autoGround: true };
}
/* shift a built solid up (the balcony's rails, built at the deck's height) */
function move(s, dz) {
  const m = { ...s, polys: s.polys.map((p) => ({ ...p, pts: p.pts.map(([x, y, z]) => [x, y, z + dz]), lines: p.lines && p.lines.map((l) => l.map(([x, y, z]) => [x, y, z + dz])) })) };
  m.bb = [s.bb[0], s.bb[1], s.bb[2] + dz, s.bb[3], s.bb[4], s.bb[5] + dz];
  return m;
}
