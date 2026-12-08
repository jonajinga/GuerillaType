/* The helpers the Treehouse village's and the Houseboat's outsides share (design batch D17, brought to the site in
   December 2026): the build context (where the world frame sits in the scene), a lathe for round things, prisms,
   sheets and ribbons, panels, windows, doors, lanterns, a hut, and the render. Everything is the kit's solids, or
   solids made here with the kit's polygon shape, in the kit's material variables. Nothing here edits the kit.

   Night: the build is told (CTX.night) and lights what holds a light, the lanterns, the windows and the strings of
   bulbs, and records each lamp (CTX.lamps) and each lit window (CTX.wins) so the render can lay a soft warm pool
   under every lamp and a halo round every lit window. By day the same lamps and windows are unlit glass. */

import { box, group, roofShell, slope, rot as camRot, rotVec, render, P } from "./kit.mjs";
import { leafOf } from "./hero.mjs";

/* ---- the build context: where the world frame sits in the scene, and the camera ------------------- */
export const CTX = { sx: 0, sy: 0, W: 10, D: 10, view: 0, flag: false, flagAt: null, night: false, season: "summer", lamps: [], wins: [], marks: [] };
/* Start a build: the frame's place in the scene, the camera, the hour and the season; the lamps, the lit windows and the
   drawn marks of the last build are forgotten. */
export function begin(o) { Object.assign(CTX, { night: false, season: "summer", flag: false, flagAt: null }, o, { lamps: [], wins: [], marks: [] }); }
export const X = (x) => x + CTX.sx, Y = (y) => y + CTX.sy;
export const bx = (x, y, z, w, d, h, m, o) => box(X(x), Y(y), z, w, d, h, m, o);
export const roof = (x, y, z, w, d, h, m, o) => roofShell(X(x), Y(y), z, w, d, h, m, o);
export const sl = (x, y, z, w, d, h, m, low, o) => slope(X(x), Y(y), z, w, d, h, m, low, o);
export const G = (items, id) => group(items.flat(Infinity).filter(Boolean), id ? { id } : {});
const tri = (n) => [`var(--vb-${n}-hi)`, `var(--vb-${n})`, `var(--vb-${n}-lo)`];
const flat = (c) => [c, c, c];

/* ---- the render: the kit's, with the lathe bands' inner strokes taken off --------------------------- */
export function renderQ(scene, view = 0, S = 32) {
  const r = render(scene, { view, S }), { W, D } = scene, pj = (x, y, z) => P(x, y, z, view, S, { W, D, ox: 0, oy: 0 });
  let svg = r.svg.replace(/fill="var\((--vb-\w+-(?:hi|lo)),var\(\1\)\)"/g, 'fill="var($1)" stroke="none"');
  let [vx, vy, vw, vh] = svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/).slice(1).map(Number);
  let x0 = vx, y0 = vy, x1 = vx + vw, y1 = vy + vh, more = 0;
  const grow = (b) => { x0 = Math.min(x0, b[0] - 3); y0 = Math.min(y0, b[1] - 3); x1 = Math.max(x1, b[2] + 3); y1 = Math.max(y1, b[3] + 3); };
  /* a drawn mark (a cut-out plate) stands in the scene as a box that the kit sorts; its faces are swapped for the drawing */
  const made = (scene.marks || []).map((m) => m.make({ view, S, pj })), seen = new Set();
  if (made.length) svg = svg.replace(/<path d="[^"]*" fill="var\(--vb-mk(\d+)(?:-hi|-lo)?\)"[^>]*\/>/g, (m, n) => { n = +n; if (seen.has(n)) return ""; seen.add(n); grow(made[n].bbox); more++; return made[n].svg; });
  /* light: a soft warm pool on the floor under each lamp, a halo round each lit window that faces the camera */
  let extra = "";
  const lit = 'fill="var(--vb-lit)"';
  for (const l of scene.lamps || []) {
    const [cx, cy] = pj(l.x, l.y + 0.1, l.floorZ), k = S * (l.pool ?? 1.3), e = (m, op) => `<ellipse class="pool" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(1.2247 * k * m).toFixed(1)}" ry="${(0.7071 * k * m).toFixed(1)}" ${lit} fill-opacity="${op}"/>`;
    extra += e(1, 0.1) + e(0.66, 0.12) + e(0.34, 0.16);
    grow([cx - 1.3 * k, cy - 0.75 * k, cx + 1.3 * k, cy + 0.75 * k]);
    const [hx, hy] = pj(l.x, l.y, l.z), q = 0.34 * S;
    extra += `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="${q.toFixed(1)}" ${lit} fill-opacity=".16"/><circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="${(q / 2).toFixed(1)}" ${lit} fill-opacity=".3"/>`;
    more += 5;
  }
  for (const w of scene.wins || []) {
    const [nx, ny] = rotVec(w.n[0], w.n[1], view); if (nx + ny <= 0) continue;
    const [cx, cy] = pj(w.x, w.y, w.z), k = Math.max(w.w, w.h) * 0.62 * S + 0.1 * S;
    extra += `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(k * 0.9).toFixed(1)}" ry="${k.toFixed(1)}" ${lit} fill-opacity=".16"/><ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(k * 0.5).toFixed(1)}" ry="${(k * 0.6).toFixed(1)}" ${lit} fill-opacity=".3"/>`;
    grow([cx - k, cy - k, cx + k, cy + k]); more += 2;
  }
  const f1 = (v) => Math.round(v * 10) / 10;
  svg = svg.replace(/viewBox="[^"]*" width="\d+" height="\d+"/, `viewBox="${f1(x0)} ${f1(y0)} ${f1(x1 - x0)} ${f1(y1 - y0)}" width="${Math.round(x1 - x0)}" height="${Math.round(y1 - y0)}"`).replace(/<\/svg>$/, `${extra}</svg>`);
  return { ...r, svg, pj, bytes: Buffer.byteLength(svg), elements: r.elements + more };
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
export const bulbs = (pts, k, mat = CTX.night ? "lit" : "cream") => pts.filter((_, i) => i > 0 && i < pts.length - 1 && i % k === 0).map(([x, y, z]) => sheetXZ([[x - 0.06, z - 0.16], [x + 0.06, z - 0.16], [x + 0.06, z - 0.02], [x - 0.06, z - 0.02]], y, mat));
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
  const a0 = a - w / 2, a1 = a + w / 2, z1 = z0 + h, p = [], lit = CTX.night && o.lit !== false;
  if (lit) CTX.wins.push(side === "S" || side === "N" ? { n: side === "S" ? [0, 1] : [0, -1], x: X(a), y: Y(side === "S" ? R[3] : R[1]), z: z0 + h / 2, w, h } : { n: side === "E" ? [1, 0] : [-1, 0], x: X(side === "E" ? R[2] : R[0]), y: Y(a), z: z0 + h / 2, w, h });
  if (o.lite) return [pn(side, R, a0, a1, z0, z1, lit ? "lit" : "glass", 0.05, 0, o.shutters ? undefined : undefined)].concat(o.shutters ? [pn(side, R, a0 - 0.3, a0, z0, z1, o.shutters, 0.04, 0), pn(side, R, a1, a1 + 0.3, z0, z1, o.shutters, 0.04, 0)] : []);
  p.push(pn(side, R, a0 - 0.07, a1 + 0.07, z0 - 0.07, z1 + 0.07, o.frame || "wood", 0.05, 0));
  p.push(pn(side, R, a0, a1, z0, z1, lit ? "lit" : "glass", 0.03, 0.05));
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
/* A doorway with a door thing in it: the frame and the dark of the opening; the thing's own leaf stands in front. */
export function doorHole(side, R, a, w, h, z) {
  const a0 = a - w / 2, a1 = a + w / 2;
  return [pn(side, R, a0 - 0.09, a1 + 0.09, z, z + h + 0.09, "wood", 0.05, 0), pn(side, R, a0, a1, z, z + h, "hole", 0.04, 0.05), pn(side, R, a0 - 0.12, a1 + 0.12, z, z + 0.1, "stone", 0.22, 0)];
}
/* A drawn mark in the scene: a box the kit sorts with the rest, which the render swaps for the drawing make() returns. */
export function addMark(bb, make) {
  const i = CTX.marks.length;
  CTX.marks.push({ make });
  return box(bb[0], bb[1], bb[2], Math.max(0.02, bb[3] - bb[0]), Math.max(0.02, bb[4] - bb[1]), Math.max(0.02, bb[5] - bb[2]), "mk" + i, { shadow: false, id: "mark" + i });
}
/* A lantern: a cap, a lit glass, a foot, and a short cord from z + 0.3. */
export const lantern = (x, y, z, floorZ = 0, pool = 1.3) => { if (CTX.night) CTX.lamps.push({ x: X(x), y: Y(y), z: z + 0.1, floorZ, pool }); return [bx(x - 0.07, y - 0.07, z, 0.14, 0.14, 0.18, CTX.night ? "lit" : "glass"), bx(x - 0.1, y - 0.1, z + 0.18, 0.2, 0.2, 0.05, "iron")]; };
export const post = (x, y, z, h, mat = "woodDark", s = 0.12) => bx(x - s / 2, y - s / 2, z, s, s, h, mat);
export const barrel = (x, y, z, k = 1, mat = "wood") => G([lathe(x, y, z, [[0.26 * k, 0], [0.33 * k, 0.2 * k], [0.36 * k, 0.45 * k], [0.33 * k, 0.7 * k], [0.26 * k, 0.9 * k]], mat, { cap: true, capMat: "woodDark" })]);
export const crate = (x, y, z, s = 0.5, mat = "wood") => bx(x, y, z, s, s, s, mat, { boards: s / 3, courses: [z + s * 0.5] });
/* The outside's own flag: a pennant on a pole. Where a person wears a country flag (CTX.flag), the pole stands bare and the page
   flies the flag's cloth from it; flagAt is the cloth's lower left corner, in the scene, and flagSpot a point on the cloth. */
export const flagPole = (x, y, z, h, mat) => { const p = pennant(x, y, z, h, mat); CTX.flagAt = [X(x), Y(y), z + h - 0.5]; CTX.flagSpot = [X(x) + 0.45, Y(y), z + h - 0.27]; return CTX.flag ? [p[0]] : p; };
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

export const TZ = 3.0, DT = 0.16;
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
