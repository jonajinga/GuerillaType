/* The hero items of the isometric quarters (design batch D3).

   Each item is { id, name, w, d, h, build(o), draw(x, y, rot, o), ... }, written like things.mjs:
   w is along world x and d along world y at rot 0; the front is local +y; draw(x, y, rot, o) puts the
   min corner of the turned footprint at x, y and lifts it by o.z (a desk thing, a hung thing). The
   camera view is applied by render() (kit.mjs), so a thing keeps its place in every view; show()
   below draws one alone in a view at a size.

   build({ hero }) draws the full-detail version (96 to 192 px: wood grain, stitching, key rows,
   more books); without hero it draws the room-scale version (S = 32), which keeps the silhouette and
   the main features and stays under 6 KB in every view. Everything is the kit's solids, or solids made
   here from the kit's shapes (polys with outward normals), in the kit's material variables. */

import { box, cyl, slope, group, place, revolve, render as kitRender, rot as camRot, rotVec, DESK_TOP, DESK_SURFACE } from "./kit.mjs";
import { SPINE_MATS } from "./things.mjs";

/* ---- small helpers on the kit ---------------------------------------- */
let SEQ = 0;
const bbOf = (polys) => {
  const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (const p of polys) for (const [x, y, z] of p.pts) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], x); b[4] = Math.max(b[4], y); b[5] = Math.max(b[5], z); }
  return b;
};
/* A solid from polys (outward normals), in the kit's own shape. */
export const leafOf = (polys, o = {}) => ({ id: o.id || `h${++SEQ}`, polys, bb: bbOf(polys), layer: "solid", shadow: null, spot: o.spot });
const V = (n) => `var(--vb-${n})`;
const flat = (c) => [c, c, c];
const tri = (n) => [V(n + "-hi"), V(n), V(n + "-lo")];
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const tag = (s, spot) => { s.spot = spot; if (s.items) for (const i of s.items) tag(i, spot); return s; };
const G = (items, id) => group(items.flat().filter(Boolean), id ? { id } : {});
const deco = (b, polys) => { b.polys.push(...polys); b.bb = bbOf(b.polys); return b; };

/* flat sheets standing in a plane (x, z) at y, drawn from the front and from the back */
const sheetXZ = (pts, y, mat, o = {}) => [
  { pts: pts.map(([x, z]) => [x, y, z]), n: [0, 1, 0], mat, ...o },
  { pts: pts.map(([x, z]) => [x, y, z]), n: [0, -1, 0], mat, ...o },
];
const sheetTop = (pts, z, mat, o = {}) => ({ pts: pts.map(([x, y]) => [x, y, z]), n: [0, 0, 1], mat, ...o });

/* move and turn a built solid (a leaf's polys, a group's items) */
function mapSolid(s, fp, fn, fcyl) {
  if (s.items) { const items = s.items.map((i) => mapSolid(i, fp, fn, fcyl)); const g = group(items, { id: s.id }); g.layer = s.layer; g.shadow = s.shadow ? (Array.isArray(s.shadow) ? fcyl(s.shadow) || true : s.shadow) : null; g.spot = s.spot; if (s.mount) g.mount = s.mount; return g; }
  const polys = s.polys.map((p) => { const q = { ...p, pts: p.pts.map(fp), n: fn(p.n) }; if (p.lines) q.lines = p.lines.map((l) => l.map(fp)); return q; });
  const m = { ...s, polys };
  if (s.cyl) { const [cx, cy, z] = fp([s.cyl.cx, s.cyl.cy, s.cyl.z]); m.cyl = { ...s.cyl, cx, cy, z }; m.bb = [cx - s.cyl.r, cy - s.cyl.r, z, cx + s.cyl.r, cy + s.cyl.r, z + s.cyl.h]; } else m.bb = bbOf(polys);
  return m;
}
export const move = (s, dx, dy, dz = 0) => mapSolid(s, ([x, y, z]) => [x + dx, y + dy, z + dz], (n) => n, (r) => [r[0] + dx, r[1] + dy, r[2] + dx, r[3] + dy]);
/* turn about the vertical axis through (px, py) by a (radians) */
export function rotZ(s, a, px, py) {
  const c = Math.cos(a), si = Math.sin(a);
  return mapSolid(s, ([x, y, z]) => [px + (x - px) * c - (y - py) * si, py + (x - px) * si + (y - py) * c, z], ([nx, ny, nz]) => [nx * c - ny * si, nx * si + ny * c, nz], () => null);
}

/* A prism along y: the polygon pts [x, z] (convex or a simple outline) from y0 to y0 + t. */
function prismXZ(pts, y0, t, mat, o = {}) {
  const n = pts.length, y1 = y0 + t;
  let a2 = 0; for (let i = 0; i < n; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % n]; a2 += x0 * z1 - x1 * z0; }
  const sg = a2 > 0 ? 1 : -1;
  const polys = [{ pts: pts.map(([x, z]) => [x, y1, z]), n: [0, 1, 0], mat, ...(o.lines ? { lines: o.lines.map((l) => l.map(([x, z]) => [x, y1, z])), lineMat: o.lineMat } : {}) }, { pts: pts.map(([x, z]) => [x, y0, z]), n: [0, -1, 0], mat }];
  for (let i = 0; i < n; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % n];
    const ex = x1 - x0, ez = z1 - z0;
    polys.push({ pts: [[x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]], n: [ez * sg, 0, -ex * sg], mat });
  }
  return leafOf(polys, o);
}
/* A prism along x: the polygon pts [y, z] from x0 to x0 + t (a bolster running across a bed). */
function prismYZ(pts, x0, t, mat, o = {}) {
  const n = pts.length, x1 = x0 + t;
  let a2 = 0; for (let i = 0; i < n; i++) { const [y0, z0] = pts[i], [y1, z1] = pts[(i + 1) % n]; a2 += y0 * z1 - y1 * z0; }
  const sg = a2 > 0 ? 1 : -1;
  const polys = [{ pts: pts.map(([y, z]) => [x1, y, z]), n: [1, 0, 0], mat }, { pts: pts.map(([y, z]) => [x0, y, z]), n: [-1, 0, 0], mat }];
  for (let i = 0; i < n; i++) {
    const [y0, z0] = pts[i], [y1, z1] = pts[(i + 1) % n];
    polys.push({ pts: [[x0, y0, z0], [x0, y1, z1], [x1, y1, z1], [x1, y0, z0]], n: [0, (z1 - z0) * sg, -(y1 - y0) * sg], mat });
  }
  return leafOf(polys, o);
}
/* A vertical disc (octagon) facing +y: centre (cx, cz) at y0, radius r, thickness t. */
function vdisc(cx, y0, cz, r, t, mat, n = 8, o = {}) {
  const pts = Array.from({ length: n }, (_, i) => { const a = Math.PI * 2 * (i + 0.5) / n; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
  return prismXZ(pts, y0, t, mat, o);
}
/* A box turned about the vertical axis through its own centre (a swung leaf). */
const star5 = (cx, cz, R, r = R * 0.45) => Array.from({ length: 10 }, (_, i) => { const a = (-90 + i * 36) * Math.PI / 180, q = i % 2 ? r : R; return [cx + Math.cos(a) * q, cz - Math.sin(a) * q]; });

/* grain: long fine lines along x on a top face (a board's grain), staggered */
function grain(b, n, seed = 0) {
  const p = b.polys[0], xs = p.pts.map((q) => q[0]), ys = p.pts.map((q) => q[1]), z = p.pts[0][2];
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)], [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const ln = [];
  for (let i = 0; i < n; i++) {
    const y = y0 + (y1 - y0) * (i + 0.5) / n, a = x0 + (x1 - x0) * (0.04 + hash(seed + i) * 0.3), c = a + (x1 - x0) * (0.3 + hash(seed + i + 9) * 0.4);
    ln.push([[a, y, z], [Math.min(c, x1 - 0.03), y, z]]);
  }
  p.lines = [...(p.lines || []), ...ln]; p.lineMat = p.lineMat || p.mat; p.lineRank = "fine"; return b;
}

/* a sloped keyboard: back height hb, front height hf (it falls toward +y); keys as lines on the top */
function wedge(x, y, z, w, d, hb, hf, mat, o = {}) {
  const x1 = x + w, y1 = y + d, ny = (hb - hf) / d;
  const zAt = (Y) => z + hb + (hf - hb) * (Y - y) / d;
  const polys = [
    { pts: [[x, y, z + hb], [x1, y, z + hb], [x1, y1, z + hf], [x, y1, z + hf]], n: [0, ny, 1], mat },
    { pts: [[x, y1, z], [x1, y1, z], [x1, y1, z + hf], [x, y1, z + hf]], n: [0, 1, 0], mat },
    { pts: [[x1, y, z], [x1, y1, z], [x1, y1, z + hf], [x1, y, z + hb]], n: [1, 0, 0], mat },
    { pts: [[x, y, z], [x, y1, z], [x, y1, z + hf], [x, y, z + hb]], n: [-1, 0, 0], mat },
    { pts: [[x, y, z], [x1, y, z], [x1, y, z + hb], [x, y, z + hb]], n: [0, -1, 0], mat },
  ];
  const rows = o.rows || 0, cols = o.cols || 0, ln = [];
  const m = 0.012;
  for (let r = 1; r <= rows; r++) { const Y = y + m + (d - 2 * m) * r / (rows + 1); ln.push([[x + m, Y, zAt(Y)], [x1 - m, Y, zAt(Y)]]); }
  if (cols) for (let r = 0; r <= rows; r++) {
    const Y0 = y + m + (d - 2 * m) * r / (rows + 1), Y1 = y + m + (d - 2 * m) * (r + 1) / (rows + 1);
    for (let c = 1; c < cols; c++) { const X = x + m + (w - 2 * m) * (c + (r % 2 ? 0.5 : 0)) / cols; if (X < x1 - m) ln.push([[X, Y0, zAt(Y0)], [X, Y1, zAt(Y1)]]); }
  }
  if (ln.length) { polys[0].lines = ln; polys[0].lineMat = o.lineMat || mat; polys[0].lineRank = "fine"; }
  return leafOf(polys, o);
}

/* a screen: a flat panel on the plane y = Y facing +y, x0..x1, z0..z1, with its last result as three
   text bars (each two lines). bg: the panel; ink: the bars' color. */
export function screenPolys(Y, x0, x1, z0, z1, bg, ink, back = false) {
  const lines = [], H = z1 - z0, Wd = x1 - x0;
  [[0.7, 0.62], [0.5, 0.8], [0.3, 0.4]].forEach(([f, len]) => {
    const zz = z0 + H * f, a = x0 + Wd * 0.12;
    lines.push([[a, Y, zz], [a + Wd * len * 0.88, Y, zz]], [[a, Y, zz - 0.018], [a + Wd * len * 0.88, Y, zz - 0.018]]);
  });
  const pts = [[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]];
  return [{ pts, n: [0, 1, 0], mat: bg, lines, lineMat: flat(ink), lineRank: "fine" }];
}
const SCR = {
  desktop: { idle: [flat(V("hole")), V("glass")], lit: [flat(V("sky")), V("iron-lo")] },
  terminal: { idle: [flat(V("hole")), V("marigold")], lit: [flat(V("marigold")), V("hole")] },
  green: { idle: [flat(V("hole")), V("leaf-hi")], lit: [flat(V("moss")), V("hole")] },
  laptop: { idle: [flat(V("hole")), V("glass")], lit: [flat(V("sky")), V("iron-lo")] },
};
const SCREEN_BOX = {}; // each machine's screen panel (its four corners, local), for the site to fill later

/* ======================================================================
   1. THE DESK (comes with the room from the Bungalow)
   Four spots on the top that never cover one another (plan rectangles, [x0, y0, x1, y1]):
   lamp, keyboard, open book, one desk thing. */
export const DESK_SPOTS = Object.freeze({
  lamp: [0.08, 0.08, 0.56, 0.56],
  keyboard: [0.6, 0.56, 1.34, 0.9],
  book: [1.44, 0.45, 2.08, 1.09],
  thing: [1.88, 0.03, 2.33, 0.43],
});
const DESK_W = 2.4, DESK_D = 1.2, TOP = DESK_TOP, TZ = DESK_SURFACE;
export { DESK_TOP, DESK_SURFACE };

export function deskLamp(o = {}) {
  const lit = o.lit !== false, hero = !!o.hero, z = o.z ?? TZ;
  const p = [];
  if (lit) p.push(leafOf([sheetTop([[0.24, 0.3], [0.54, 0.3], [0.56, 0.56], [0.2, 0.56]], TOP + 0.003, flat("var(--q-lamp-pool)"), { glow: true })], { id: "pool" }));
  p.push(cyl(0.2, 0.2, z, 0.1, 0.04, "brass"));
  p.push(box(0.185, 0.185, z + 0.04, 0.03, 0.03, 0.36, "brass"));
  p.push(box(0.16, 0.12, z + 0.4, 0.34, 0.26, 0.1, "pine"));
  p.push(box(0.27, 0.19, z + 0.34, 0.12, 0.12, 0.06, lit ? "lit" : "cream"));
  if (hero) { p.push(box(0.15, 0.11, z + 0.37, 0.36, 0.28, 0.03, "pine")); p.push(box(0.2, 0.17, z + 0.5, 0.04, 0.04, 0.03, "brass")); }
  return tag(G(p), "lamp");
}
export function deskKeyboard(o = {}) {
  const hero = !!o.hero;
  return tag(wedge(0.64, 0.6, TZ, 0.66, 0.28, 0.06, 0.03, "iron", { rows: hero ? 4 : 2, cols: hero ? 12 : 0, lineMat: tri("steel") }), "keyboard");
}
export function deskBook(o = {}) {
  const hero = !!o.hero, z = TZ;
  const cover = box(1.46, 0.36, z, 0.6, 0.56, 0.03, "brick");
  const L = box(1.49, 0.39, z + 0.03, 0.265, 0.5, 0.04, "page"), R = box(1.765, 0.39, z + 0.03, 0.265, 0.5, 0.04, "page");
  if (hero) for (const [b, x0] of [[L, 1.49], [R, 1.765]]) {
    const ln = []; for (let i = 0; i < 6; i++) { const y = 0.45 + i * 0.062, len = i === 5 ? 0.1 : 0.19; ln.push([[x0 + 0.03, y, z + 0.07], [x0 + 0.03 + len, y, z + 0.07]]); }
    b.polys[0].lines = ln; b.polys[0].lineMat = tri("iron"); b.polys[0].lineRank = "fine";
  } else { L.polys[0].lines = [[[1.52, 0.5, z + 0.07], [1.72, 0.5, z + 0.07]], [[1.52, 0.65, z + 0.07], [1.72, 0.65, z + 0.07]]]; L.polys[0].lineMat = tri("iron"); L.polys[0].lineRank = "fine"; }
  const ribbon = leafOf([sheetTop([[1.75, 0.8], [1.78, 0.8], [1.78, 0.96], [1.75, 0.96]], z + 0.072, tri("red"))]);
  return tag(G([cover, L, R, ribbon]), "book");
}
export function deskThing(o = {}) {
  const z = TZ;
  return tag(G([cyl(2.2, 0.25, z, 0.09, 0.14, "clay"), cyl(2.2, 0.25, z + 0.14, 0.065, 0.004, "woodDark"), box(2.285, 0.235, z + 0.03, 0.04, 0.03, 0.08, "clay")]), "thing");
}
function deskBuild(o = {}) {
  const hero = !!o.hero, w = DESK_W, d = DESK_D, zt = TOP - 0.12, lg = 0.14, parts = [], k = TOP; // k: the parts under the top scale with the desk's height (they were drawn for a top of 1.0)
  for (const [x, y] of [[0.05, 0.05], [w - 0.05 - lg, 0.05], [0.05, d - 0.05 - lg], [w - 0.05 - lg, d - 0.05 - lg]]) parts.push(box(x, y, 0, lg, lg, zt, "woodDark"));
  if (hero) {
    parts.push(box(0.05 + lg, 0.09, 0.2 * k, w - 0.1 - 2 * lg, 0.06, 0.07 * k, "woodDark"));
    parts.push(box(0.09, 0.05 + lg, 0.2 * k, 0.06, d - 0.1 - 2 * lg, 0.07 * k, "woodDark"), box(w - 0.15, 0.05 + lg, 0.2 * k, 0.06, d - 0.1 - 2 * lg, 0.07 * k, "woodDark"));
  }
  parts.push(box(0.19, 0.1, zt - 0.17 * k, w - 0.38, d - 0.2, 0.17 * k, "wood"));
  parts.push(box(1.0, d - 0.1, zt - 0.14 * k, 0.8, 0.02, 0.11 * k, "woodDark")); // the drawer front
  parts.push(box(1.36, d - 0.075, zt - 0.1 * k, 0.08, 0.03, 0.04 * k, "brass")); // its pull
  const top = box(0, 0, zt, w, d, 0.12, "wood");
  if (hero) { top.polys[0].lines = []; grain(top, 9, 4); }
  parts.push(top);
  if (o.pool !== false) { /* nothing: the lamp lays its own light */ }
  const spots = [];
  if (o.lamp !== false) spots.push(deskLamp(o));
  if (o.keyboard !== false) spots.push(deskKeyboard(o));
  if (o.book !== false) spots.push(move(deskBook(o), 0, 0.11, 0)); // forward, to leave the thing spot its depth
  if (o.thing !== false) spots.push(deskThing(o));
  for (const sp of spots) sp.shadow = true; // each casts on the desk top (kit.mjs)
  return group([...parts, ...spots], { id: "desk", shadow: [0, 0, w, d] });
}

/* ======================================================================
   2. THE DESK COMPUTER AND THREE OLD MACHINES. o.screen: "idle" (dark, the last result as three
   small text lines) or "lit". The screen is a flat panel (SCREEN_BOX gives its corners). */
function withScreen(body, kind, o, Y, x0, x1, z0, z1) {
  const [bg, ink] = SCR[kind][o.screen === "lit" ? "lit" : "idle"];
  deco(body, screenPolys(Y, x0, x1, z0, z1, bg, ink));
  SCREEN_BOX[kind] = [[x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0]];
  return body;
}
/* The keys of a sloped keyboard, a few and large (a grid of three rows, six keys across and a long space bar),
   as dark patches on the slope: they read at the room's scale, where a fine grid of small keys did not. */
function keyPatches(x, y, w, d, hb, hf, mat) {
  const zAt = (Y) => hb + (hf - hb) * (Y - y) / d, ny = (hb - hf) / d, out = [], m = 0.045, pw = (w - 2 * m) / 6, rd = (d - 2 * m) / 3;
  const key = (c0, c1, r) => {
    const xa = x + m + c0 * pw + 0.008, xb = x + m + c1 * pw - 0.008, ya = y + m + r * rd + 0.01, yb = y + m + (r + 1) * rd - 0.01, za = zAt(ya) + 0.002, zb = zAt(yb) + 0.002;
    out.push({ pts: [[xa, ya, za], [xb, ya, za], [xb, yb, zb], [xa, yb, zb]], n: [0, ny, 1], mat });
  };
  for (let c = 0; c < 6; c++) { key(c, c + 1, 0); key(c, c + 1, 1); }
  key(0, 1, 2); key(1, 5, 2); key(5, 6, 2);
  return out;
}
function desktopBuild(o = {}) {
  const hero = !!o.hero, p = [];
  p.push(box(0.06, 0.1, 0, 0.68, 0.48, 0.1, "cream"));
  // the front of the box: a disk slot and a small lamp, large enough to read
  p.push(leafOf([sheetXZ([[0.14, 0.04], [0.4, 0.04], [0.4, 0.062], [0.14, 0.062]], 0.581, flat(V("hole")))[0], sheetXZ([[0.6, 0.035], [0.66, 0.035], [0.66, 0.065], [0.6, 0.065]], 0.581, flat(V("leaf-hi")))[0]]));
  if (hero) { p.push(box(0.12, 0.58, 0.04, 0.3, 0.012, 0.018, "iron"), box(0.58, 0.58, 0.045, 0.05, 0.012, 0.05, "steel")); }
  p.push(box(0.34, 0.26, 0.1, 0.12, 0.1, 0.1, "steel"));
  p.push(withScreen(box(0.08, 0.2, 0.2, 0.64, 0.16, 0.54, "cream"), "desktop", o, 0.36, 0.14, 0.66, 0.26, 0.68));
  // the back: a tube housing, a vent grille of four slats, and the cable down to the box
  const hb = box(0.2, 0.1, 0.3, 0.4, 0.1, 0.36, "cream");
  deco(hb, [0.34, 0.42, 0.5, 0.58].flatMap((z) => sheetXZ([[0.27, z], [0.53, z], [0.53, z + 0.045], [0.27, z + 0.045]], 0.0985, flat(V("iron-lo"))).slice(1)));
  p.push(hb);
  p.push(box(0.5, 0.06, 0.2, 0.035, 0.05, 0.035, "iron"), box(0.5, 0.06, 0.1, 0.035, 0.035, 0.13, "iron"), box(0.5, 0.06, 0.1, 0.035, 0.1, 0.035, "iron"));
  const kw = wedge(0.12, 0.62, 0, 0.56, 0.2, 0.05, 0.025, "cloth", { rows: 1, cols: 0, lineMat: tri("steel") });
  kw.polys.push(...keyPatches(0.12, 0.62, 0.56, 0.2, 0.05, 0.025, flat(V("steel-lo"))));
  p.push(kw);
  if (hero) p.push(box(0.72, 0.66, 0, 0.07, 0.11, 0.03, "cloth"));
  return group(p, { id: "desktop", shadow: [0.04, 0.04, 0.8, 0.88] });
}
function terminalBuild(o = {}) {
  const hero = !!o.hero, p = [];
  p.push(box(0.14, 0.2, 0, 0.52, 0.42, 0.06, "steel"));
  p.push(box(0.16, 0.12, 0.14, 0.48, 0.24, 0.4, "iron", hero ? { boards: 0.07 } : {}));
  p.push(withScreen(box(0.06, 0.34, 0.08, 0.68, 0.26, 0.54, "iron"), "terminal", o, 0.6, 0.13, 0.67, 0.15, 0.56));
  p.push(wedge(0.1, 0.64, 0, 0.6, 0.16, 0.035, 0.018, "steel", { rows: hero ? 3 : 1, cols: hero ? 11 : 0, lineMat: tri("iron") }));
  return group(p, { id: "terminal", shadow: [0.04, 0.1, 0.78, 0.82] });
}
function greenBuild(o = {}) {
  const hero = !!o.hero, p = [];
  p.push(box(0.02, 0.18, 0, 0.82, 0.6, 0.16, "olive", hero ? { boards: 0.1 } : {}));
  p.push(box(0.16, 0.06, 0.22, 0.52, 0.16, 0.4, "olive"));
  p.push(withScreen(box(0.1, 0.18, 0.16, 0.64, 0.3, 0.52, "olive"), "green", o, 0.48, 0.16, 0.68, 0.22, 0.62));
  p.push(wedge(0.14, 0.54, 0.16, 0.56, 0.2, 0.04, 0.02, "iron", { rows: hero ? 3 : 1, cols: hero ? 10 : 0, lineMat: tri("steel") }));
  return group(p, { id: "greenscreen", shadow: [0.0, 0.04, 0.84, 0.8] });
}
function laptopBuild(o = {}) {
  const hero = !!o.hero, p = [];
  const base = box(0.05, 0.14, 0, 0.7, 0.46, 0.04, "steel");
  const rows = hero ? 4 : 2, ln = [];
  for (let r = 1; r <= rows; r++) { const y = 0.17 + 0.2 * r / (rows + 1) * 1.1; ln.push([[0.1, y, 0.04], [0.7, y, 0.04]]); }
  if (hero) for (let r = 0; r <= rows; r++) for (let c = 1; c < 12; c++) { const y0 = 0.17 + 0.22 * r / (rows + 1) * 1.1; ln.push([[0.1 + 0.6 * (c + (r % 2) * 0.5) / 12, y0, 0.04], [0.1 + 0.6 * (c + (r % 2) * 0.5) / 12, y0 + 0.05, 0.04]]); }
  base.polys[0].lines = ln; base.polys[0].lineMat = tri("iron");
  if (hero) deco(base, [sheetTop([[0.32, 0.45], [0.48, 0.45], [0.48, 0.56], [0.32, 0.56]], 0.041, tri("steel-lo"))]);
  p.push(base);
  // the lid: leans back 16 degrees from upright, hinged along the back of the base
  const ph = (16 * Math.PI) / 180, cs = Math.cos(ph), sn = Math.sin(ph), yh = 0.2, zh = 0.04, t = 0.035, L = 0.44, x0 = 0.07, x1 = 0.73;
  const A = (y, z, u) => [y + u * (-sn), z + u * cs]; // up the lid
  const f = (u, tt) => { const [y, z] = A(yh - tt * cs, zh - tt * 0 + 0, u); return [y, z + tt * sn]; };
  const fr = (u) => [yh + 0 * u + (-sn) * u, zh + cs * u]; // the front face (screen side), at the hinge line
  const back = (u) => [fr(u)[0] - t * cs, fr(u)[1] - t * sn];
  const q = (xa, xb, ua, ub, fn) => [[xa, ...fn(ua)], [xb, ...fn(ua)], [xb, ...fn(ub)], [xa, ...fn(ub)]].map(([x, y, z]) => [x, y, z]);
  const polys = [
    { pts: q(x0, x1, 0, L, fr), n: [0, cs, sn], mat: "iron" },
    { pts: q(x0, x1, 0, L, back), n: [0, -cs, -sn], mat: "steel" },
    { pts: [[x0, ...fr(L)], [x1, ...fr(L)], [x1, ...back(L)], [x0, ...back(L)]], n: [0, -sn, cs], mat: "steel" },
    { pts: [[x1, ...fr(0)], [x1, ...fr(L)], [x1, ...back(L)], [x1, ...back(0)]], n: [1, 0, 0], mat: "steel" },
    { pts: [[x0, ...fr(0)], [x0, ...fr(L)], [x0, ...back(L)], [x0, ...back(0)]], n: [-1, 0, 0], mat: "steel" },
  ];
  // the screen panel on the lid's front, a hair proud
  const off = 0.003, sp = (u) => [fr(u)[0] + off * cs, fr(u)[1] + off * sn];
  const [bg, ink] = SCR.laptop[o.screen === "lit" ? "lit" : "idle"], sx0 = x0 + 0.05, sx1 = x1 - 0.05, su0 = 0.05, su1 = L - 0.05;
  const lines = [], Hh = su1 - su0, Wd = sx1 - sx0;
  [[0.7, 0.62], [0.5, 0.8], [0.3, 0.4]].forEach(([fq, len]) => { for (const dz of [0, -0.02]) { const u = su0 + Hh * fq + dz, a = sx0 + Wd * 0.12; lines.push([[a, ...sp(u)], [a + Wd * len * 0.88, ...sp(u)]]); } });
  polys.push({ pts: q(sx0, sx1, su0, su1, sp), n: [0, cs, sn], mat: bg, lines, lineMat: flat(ink) });
  SCREEN_BOX.laptop = [[sx0, ...sp(su1)], [sx1, ...sp(su1)], [sx1, ...sp(su0)], [sx0, ...sp(su0)]];
  p.push(leafOf(polys));
  return group(p, { id: "laptop", shadow: [0.03, 0.06, 0.77, 0.62] });
}

/* ======================================================================
   3. DOORS, in a doorway of the wall. The doorway is 1.0 wide, 2.2 high, in a wall 0.25 thick; the
   door's local y = 0 is the wall's outer face and y = 0.25 its inner face. A closed leaf sits in the
   frame; an open one swings about its hinge (the left jamb) into the room. */
const DOOR_W = 1.0, WALL_T = 0.25, DOOR_H = 2.2, DOOR_SWING = 78 * Math.PI / 180;
const LEAF_T = 0.07, LEAF_Y = 0.1, HX = 0.07; // the leaf spans x HX .. DOOR_W - HX
function frameParts(o, arch) {
  const p = [], cut = !!o.cut;
  const jh = cut ? 0.3 : DOOR_H;
  p.push(box(0, 0, 0, HX, WALL_T, jh, "woodDark"), box(DOOR_W - HX, 0, 0, HX, WALL_T, jh, "woodDark"));
  if (!cut) p.push(box(0, 0, 2.14, DOOR_W, WALL_T, 0.06, "woodDark"));
  if (o.hero || cut) p.push(box(HX, 0, 0, DOOR_W - 2 * HX, WALL_T, 0.025, "stone"));
  if (arch && !cut) {
    const r = (DOOR_W - 2 * HX) / 2, cx = DOOR_W / 2, cz = 2.14 - r;
    for (const sgn of [-1, 1]) {
      const edge = cx + sgn * r;
      // arc points run from the spring to the apex on this side
      const arc = []; for (let a = 0; a <= 90; a += 18) { const th = (a * Math.PI) / 180; arc.push([cx + sgn * Math.sin(th) * r, cz + Math.cos(th) * r]); }
      p.push(prismXZ([[edge, cz], [edge, 2.14], [cx, 2.14], ...arc.slice(1, -1)], 0, WALL_T, "woodDark"));
    }
  }
  return p;
}
function plankLeaf(o) {
  const hero = !!o.hero, hx = o.hx ?? HX, x0 = hx, x1 = DOOR_W - hx, z0 = 0.02, z1 = 2.15, y0 = LEAF_Y, y1 = LEAF_Y + LEAF_T;
  const b = box(x0, y0, z0, x1 - x0, LEAF_T, z1 - z0, "wood", { boards: hero ? 0.12 : 0.215, lineMat: "wood" });
  const front = (y, n) => {
    const s = [];
    for (const zc of [0.35, 1.7]) s.push({ pts: [[x0, y, zc], [x1, y, zc], [x1, y, zc + 0.1], [x0, y, zc + 0.1]], n, mat: "iron" });
    // the diagonal brace
    s.push({ pts: [[x0 + 0.04, y, 0.46], [x0 + 0.17, y, 0.46], [x1 - 0.04, y, 1.7], [x1 - 0.17, y, 1.7]], n, mat: "woodDark" });
    s.push({ pts: [[x1 - 0.2, y, 1.0], [x1 - 0.08, y, 1.0], [x1 - 0.08, y, 1.08], [x1 - 0.2, y, 1.08]], n, mat: "brass" });
    return s;
  };
  deco(b, [...front(y1 + 0.004, [0, 1, 0]), ...front(y0 - 0.004, [0, -1, 0])]);
  return b;
}
function archLeaf(o) {
  const hero = !!o.hero, hx = o.hx ?? HX, x0 = hx, x1 = DOOR_W - hx, r = (x1 - x0) / 2, cx = DOOR_W / 2, cz = 2.15 - r, y0 = LEAF_Y, y1 = y0 + LEAF_T;
  const pts = [[x0, 0.02], [x1, 0.02], [x1, cz]]; for (let a = 0; a <= 180; a += 22.5) { const th = (a * Math.PI) / 180; pts.push([cx + Math.cos(th) * r, cz + Math.sin(th) * r]); } pts.push([x0, cz]);
  const lines = []; for (let i = 1; i < 4; i++) { const x = x0 + (x1 - x0) * i / 4, top = cz + Math.sqrt(Math.max(0, r * r - (x - cx) ** 2)); lines.push([[x, 0.05], [x, top - 0.05]]); }
  const lf = prismXZ(pts, y0, LEAF_T, "woodDark", { lines: hero || true ? lines : [], lineMat: tri("woodDark") });
  const s = (y, n) => [
    { pts: [[cx - 0.14, y, cz - 0.04], [cx + 0.14, y, cz - 0.04], [cx + 0.14, y, cz + 0.06], [cx - 0.14, y, cz + 0.06]], n, mat: "brass" },
    { pts: [[x1 - 0.2, y, 1.0], [x1 - 0.1, y, 1.0], [x1 - 0.1, y, 1.1], [x1 - 0.2, y, 1.1]], n, mat: "iron" },
    { pts: [[x0 + 0.05, y, 0.3], [x1 - 0.05, y, 0.3], [x1 - 0.05, y, 0.36], [x0 + 0.05, y, 0.36]], n, mat: "iron" },
  ];
  deco(lf, [...s(y1 + 0.004, [0, 1, 0]), ...s(y0 - 0.004, [0, -1, 0])]);
  return lf;
}
function doorBuild(kind) {
  return (o = {}) => {
    const open = !!o.open, p = o.leafOnly ? [] : frameParts(o, kind === "arch");
    if (kind === "beads") {
      const n = 6, cols = ["red", "gold", "water"], rodZ = 2.1, bt = 0.055;
      p.push(box(0.02, 0.08, rodZ, DOOR_W - 0.04, 0.07, 0.04, "wood"));
      const cs = []; if (o.hero) for (let z = 0.2; z < 2.1; z += 0.18) cs.push(z);
      for (let i = 0; i < n; i++) {
        const x = open ? (i < n / 2 ? HX + 0.02 + i * 0.06 : DOOR_W - HX - 0.02 - bt - (n - 1 - i) * 0.06) : HX + 0.05 + i * ((DOOR_W - 2 * HX - 0.15) / (n - 1));
        p.push(box(x, 0.085, 0.1, bt, bt, rodZ - 0.1, cols[i % 3], cs.length ? { courses: cs } : {}));
      }
      if (open) p.push(box(HX, 0.06, 1.0, 0.2, 0.1, 0.035, "rope"), box(DOOR_W - HX - 0.2, 0.06, 1.0, 0.2, 0.1, 0.035, "rope")); // the tie-backs
    } else if (!o.cut) {
      let leaf = kind === "arch" ? archLeaf(o) : plankLeaf(o);
      if (open) leaf = rotZ(leaf, DOOR_SWING, o.hx ?? HX, LEAF_Y + LEAF_T / 2);
      else if (kind === "arch" || true) { /* closed */ }
      p.push(leaf);
    }
    return group(p, { id: `door-${kind}` });
  };
}
/* The ship's bell, the first piece of the knocker family: it hangs on the wall's inner face (local y = 0
   is the wall; the plate sits on it) beside a door, on an iron arm, with a rope pull. Its z = 0 is the
   rope's end. */
/* A bell is round, so it looks the same from every camera. latheLeaf draws it as a lathe profile, not as
   solids: one silhouette whose half-width at each height is the iso width of a circle of that radius
   (1.2247 r, in the kit's own units), the lip's underside a half-ellipse, shaded with the three tones as
   vertical bands (hi left, base middle, lo right; the light is upper left) clipped to the silhouette, and
   one ink outline round the whole. The polygons lie in the vertical plane through the axis facing the
   camera, so each view builds its own (view, W, D of the scene are needed). The two inner bands carry a
   marker fill (the same color with a harmless var() fallback) so the render wrapper below can take their
   strokes off: only the outline shows. prof: [radius, height] pairs from the crown to the lip. */
const N_VIEW = [[1, 1, 0], [1, -1, 0], [-1, -1, 0], [-1, 1, 0]];
const MARK_HI = "var(--vb-brass-hi,var(--vb-brass-hi))", MARK_LO = "var(--vb-brass-lo,var(--vb-brass-lo))";
function unrot(x, y, view, W, D) { switch (view & 3) { case 0: return [x, y]; case 1: return [y, D - x]; case 2: return [W - x, D - y]; default: return [W - y, x]; } }
export function latheLeaf(wx, wy, z0, view, W, D, prof, o = {}) {
  const [ax, ay] = camRot(wx, wy, view, W, D), K = Math.SQRT1_2, ins = 0.016, nW = N_VIEW[view & 3];
  const pt = (du, z) => { const [x, y] = unrot(ax + du, ay - du, view, W, D); return [x, y, z0 + z]; };
  const lipZ = prof[prof.length - 1][1], lipR = prof[prof.length - 1][0];
  const band = (f0, f1, inset) => {
    const pts = [], rr = (r) => Math.max(0, r - inset);
    for (const [r, z] of prof) pts.push(pt(K * rr(r) * f0, z));
    for (let k = 0; k <= 6; k++) { const f = f0 + (f1 - f0) * k / 6; pts.push(pt(K * rr(lipR) * f, lipZ - K * rr(lipR) * Math.sqrt(Math.max(0, 1 - f * f)))); }
    for (let i = prof.length - 1; i >= 0; i--) pts.push(pt(K * rr(prof[i][0]) * f1, prof[i][1]));
    return pts;
  };
  const polys = [{ pts: band(-1, 1, 0), n: nW, mat: tri("brass") }];
  polys.push({ pts: band(-1, -1 / 3, ins), n: nW, mat: flat(MARK_HI) }, { pts: band(1 / 3, 1, ins), n: nW, mat: flat(MARK_LO) });
  // the dark mouth: the lip's underside, a crescent between the lip's lower edge and a flatter arc inside it
  const m = [];
  for (let k = 0; k <= 8; k++) { const f = -1 + 2 * k / 8; m.push(pt(K * (lipR - ins) * f, lipZ - K * (lipR - ins) * Math.sqrt(Math.max(0, 1 - f * f)) + 0.012)); }
  for (let k = 8; k >= 0; k--) { const f = -1 + 2 * k / 8; m.push(pt(K * (lipR - ins) * f, lipZ - K * (lipR - ins) * 0.5 * Math.sqrt(Math.max(0, 1 - f * f)) + 0.02)); }
  polys.push({ pts: m, n: nW, mat: flat(V("hole")) });
  return leafOf(polys, o);
}
/* the kit's render, then the two inner lathe bands lose their strokes (one ink outline round the bell) */
export function render(scene, cam, o) {
  const r = kitRender(scene, cam, o);
  r.svg = r.svg.replace(/(fill="var\(--vb-brass-(?:hi|lo),var\(--vb-brass-(?:hi|lo)\)\)")\/>/g, '$1 stroke="none"/>');
  r.body = r.svg; r.bytes = Buffer.byteLength(r.svg);
  return r;
}
const BELL_PROF = [[0, 0.88], [0.04, 0.875], [0.07, 0.85], [0.085, 0.81], [0.095, 0.76], [0.105, 0.69], [0.125, 0.62], [0.16, 0.56], [0.21, 0.515], [0.255, 0.48], [0.27, 0.455], [0.27, 0.425]];
const BELL_AX = [0.3, 0.36];
function bellBuild(o = {}) {
  const hero = !!o.hero, p = [], [cx, cy] = BELL_AX;
  p.push(box(0.24, 0, 0.55, 0.12, 0.03, 0.4, "iron"));
  p.push(box(0.28, 0.03, 0.9, 0.04, 0.33, 0.05, "iron"));
  if (hero) p.push(box(0.28, 0.03, 0.76, 0.04, 0.22, 0.04, "iron"));
  p.push(cyl(cx, cy, 0.88, 0.03, 0.07, "iron"));
  if (!o.noLathe) p.push(latheLeaf(cx, cy, 0, o.view || 0, o.W ?? 0.6, o.D ?? 0.64, BELL_PROF));
  p.push(cyl(cx, cy, 0.36, 0.04, 0.07, "iron")); // the clapper ball, just below the mouth
  p.push(box(cx - 0.012, cy - 0.012, 0.16, 0.024, 0.024, 0.2, "rope"));
  p.push(cyl(cx, cy, 0.1, 0.04, 0.07, "rope")); // the knot
  return group(p, { id: "bell" });
}

/* ======================================================================
   4. THE TROPHY SHELF in its four kinds, each holding three trophies, in the kit's brass, wood and ribbon.
   A trophy is a solid built at (cx, cy, z) at scale k. */
export function cupSolid(cx, cy, z, k = 1, o = {}) {
  const hero = !!o.hero, rare = !!o.rare, p = [];
  p.push(box(cx - 0.11 * k, cy - 0.11 * k, z, 0.22 * k, 0.22 * k, 0.05 * k, "woodDark"));
  if (hero) {
    p.push(cyl(cx, cy, z + 0.05 * k, 0.085 * k, 0.025 * k, "brass"), cyl(cx, cy, z + 0.075 * k, 0.026 * k, 0.07 * k, "brass"));
    p.push(cyl(cx, cy, z + 0.145 * k, 0.07 * k, 0.07 * k, "brass"), cyl(cx, cy, z + 0.215 * k, 0.104 * k, 0.13 * k, "brass"));
    p.push(box(cx - 0.15 * k, cy - 0.012 * k, z + 0.24 * k, 0.05 * k, 0.024 * k, 0.07 * k, "brass"), box(cx + 0.1 * k, cy - 0.012 * k, z + 0.24 * k, 0.05 * k, 0.024 * k, 0.07 * k, "brass"));
  } else p.push(cyl(cx, cy, z + 0.05 * k, 0.045 * k, 0.1 * k, "brass"), cyl(cx, cy, z + 0.15 * k, 0.1 * k, 0.2 * k, "brass"));
  if (rare) p.push(leafOf(sheetXZ(star5(cx, z + 0.25 * k, 0.045 * k), cy + 0.108 * k, tri("red"))));
  return G(p);
}
export function medalSolid(cx, cy, z, k = 1, o = {}) {
  const hero = !!o.hero, rare = !!o.rare, rib = o.ribbon || "red", p = [];
  p.push(box(cx - 0.11 * k, cy - 0.06 * k, z, 0.22 * k, 0.12 * k, 0.04 * k, "woodDark"));
  const zc = z + 0.04 * k + 0.1 * k;
  p.push(leafOf([...sheetXZ([[cx - 0.07 * k, zc + 0.08 * k], [cx - 0.01 * k, zc + 0.08 * k], [cx + 0.02 * k, zc + 0.23 * k], [cx - 0.04 * k, zc + 0.23 * k]], cy - 0.002, tri(rib)), ...sheetXZ([[cx + 0.07 * k, zc + 0.08 * k], [cx + 0.01 * k, zc + 0.08 * k], [cx - 0.02 * k, zc + 0.23 * k], [cx + 0.04 * k, zc + 0.23 * k]], cy - 0.002, tri(rib))]));
  p.push(vdisc(cx, cy - 0.025 * k, zc, 0.1 * k, 0.03 * k, "brass", hero ? 10 : 6, hero ? {} : {}));
  if (hero) { p.push(leafOf(sheetXZ(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return [cx + Math.cos(a) * 0.062 * k, zc + Math.sin(a) * 0.062 * k]; }), cy + 0.0055 * k, flat(V("brass-lo"))))); p.push(leafOf(sheetXZ(star5(cx, zc, 0.045 * k), cy + 0.0062 * k, tri("gold")))); }
  if (rare && hero) { const L = []; for (const sg of [-1, 1]) for (let i = 0; i < 5; i++) { const a = (Math.PI * (0.62 + i * 0.13)) , px = cx + sg * Math.cos(a) * -0.13 * k, pz = zc + Math.sin(a) * -0.13 * k - 0.0 * k; L.push(...sheetXZ([[px, pz], [px + sg * 0.04 * k, pz + 0.025 * k], [px + sg * 0.05 * k, pz - 0.01 * k]], cy + 0.01 * k, tri("pine"))); } p.push(leafOf(L)); }
  return G(p);
}
export function plaqueSolid(cx, cy, z, k = 1, o = {}) {
  const rare = !!o.rare, hero = !!o.hero, p = [];
  p.push(box(cx - 0.12 * k, cy - 0.06 * k, z, 0.24 * k, 0.12 * k, 0.03 * k, "woodDark"));
  const t = box(cx - 0.1 * k, cy - 0.02 * k, z + 0.03 * k, 0.2 * k, 0.04 * k, 0.28 * k, "woodDark");
  const y = cy + 0.02 * k + 0.003, zz = z + 0.03 * k;
  const pl = [{ pts: [[cx - 0.07 * k, zz + 0.15 * k], [cx + 0.07 * k, zz + 0.15 * k], [cx + 0.07 * k, zz + 0.24 * k], [cx - 0.07 * k, zz + 0.24 * k]].map(([x, zq]) => [x, y, zq]), n: [0, 1, 0], mat: "brass" }];
  pl.push({ pts: [[cx - 0.05 * k, y, zz + 0.1 * k], [cx + 0.05 * k, y, zz + 0.1 * k], [cx + 0.05 * k, y, zz + 0.115 * k], [cx - 0.05 * k, y, zz + 0.115 * k]], n: [0, 1, 0], mat: "brass-lo" });
  if (hero) pl.push({ pts: [[cx - 0.035 * k, y, zz + 0.06 * k], [cx + 0.035 * k, y, zz + 0.06 * k], [cx + 0.035 * k, y, zz + 0.075 * k], [cx - 0.035 * k, y, zz + 0.075 * k]], n: [0, 1, 0], mat: "brass-lo" });
  if (rare) pl.push(...sheetXZ(star5(cx, zz + 0.195 * k, 0.03 * k), y + 0.002, tri("red")).slice(0, 1));
  deco(t, pl.map((q) => ({ ...q, mat: typeof q.mat === "string" && q.mat.startsWith("brass-lo") ? flat(V("brass-lo")) : q.mat })));
  p.push(t);
  return G(p);
}
const TROPHY = { cup: cupSolid, medal: medalSolid, plaque: plaqueSolid };
const tro = (kind, x, y, z, k, o) => TROPHY[kind](x, y, z, k, o);

function shelfBamboo(o = {}) {
  const hero = !!o.hero, w = 1.3, p = [];
  for (const x of [0.18, w - 0.18]) { p.push(cyl(x, 0.07, 0, 0.05, 0.27, "bamboo")); if (hero) p.push(cyl(x, 0.07, 0.19, 0.062, 0.035, "rope")); }
  for (let i = 0; i < 3; i++) p.push(box(0, i * 0.15, 0.26, w, 0.14, 0.08, "bamboo", { boards: 0.4 }));
  const set = o.set || ["cup", "plaque", "medal"], xs = [0.22, 0.65, 1.08], ks = [1.15, 1.15, 1.15];
  set.forEach((kd, i) => p.push(tro(kd, xs[i], 0.22, 0.34, ks[i], { hero, rare: false, ribbon: "blue" })));
  return group(p, { id: "shelf-bamboo" });
}
function shelfCrate(o = {}) {
  const hero = !!o.hero, w = 1.3, d = 0.55, H = 0.68, t = 0.07, p = [];
  p.push(box(0, 0, 0, w, d, t, "wood", hero ? { boards: 0.4 } : {}));
  p.push(box(0, 0, t, t, d, H - t, "wood"), box(w - t, 0, t, t, d, H - t, "wood"));
  p.push(box(t, 0, t, w - 2 * t, 0.04, H - 2 * t, "woodDark", { courses: [0.26, 0.46] }));
  const top = box(0, 0, H - t, w, d, t, "wood"); if (hero) grain(top, 4, 11);
  const bot = p[0]; if (hero) grain(bot, 3, 3);
  p.push(top);
  if (hero) { const nails = []; for (const x of [t / 2, w - t / 2]) for (const z of [0.2, 0.52]) nails.push(...sheetXZ([[x - 0.012, z - 0.012], [x + 0.012, z - 0.012], [x + 0.012, z + 0.012], [x - 0.012, z + 0.012]], d + 0.003, tri("iron")).slice(0, 1)); p.push(leafOf(nails)); }
  const set = o.set || ["medal", "cup", "medal"], xs = [0.27, 0.65, 1.03];
  set.forEach((kd, i) => p.push(tro(kd, xs[i], 0.3, t, 1.05, { hero, ribbon: i ? "pine" : "water" })));
  return group(p, { id: "shelf-crate" });
}
function shelfBrass(o = {}) {
  const hero = !!o.hero, w = 1.3, d = 0.46, p = [], z0 = 0.18;
  for (const x of [0.2, w - 0.26]) p.push(box(x, 0, 0, 0.06, 0.38, z0, "brass"));
  p.push(box(0, 0, z0, w, d, 0.07, "woodDark", {}));
  if (hero) { grain(p[p.length - 1], 3, 21); }
  const zr = z0 + 0.07;
  for (const x of [0.04, 0.46, 0.84, w - 0.07]) p.push(box(x, d - 0.07, zr, 0.03, 0.03, 0.17, "brass"));
  p.push(box(0.03, d - 0.08, zr + 0.17, w - 0.06, 0.05, 0.03, "brass"));
  for (const x of [0.03, w - 0.07]) p.push(box(x, 0.06, zr + 0.17, 0.04, d - 0.14, 0.03, "brass"));
  const set = o.set || ["cup", "plaque", "medal"], xs = [0.26, 0.65, 1.04];
  set.forEach((kd, i) => p.push(tro(kd, xs[i], 0.2, zr, 1.1, { hero, rare: kd !== "medal" && i < 2 && true, ribbon: "red" })));
  return group(p, { id: "shelf-brass" });
}
function shelfGlass(o = {}) {
  const hero = !!o.hero, w = 1.3, d = 0.5, H = 1.04, p = [];
  p.push(box(0, 0, 0, w, d, 0.14, "woodDark", hero ? { boards: 0.3 } : {}));
  p.push(box(0, 0, H - 0.1, w, d, 0.1, "woodDark"));
  if (hero) p.push(box(-0.02, -0.0, H - 0.02, w + 0.04, d + 0.02, 0.025, "woodDark"));
  for (const [x, y] of [[0, 0], [w - 0.04, 0], [0, d - 0.04], [w - 0.04, d - 0.04]]) p.push(box(x, y, 0.14, 0.04, 0.04, H - 0.24, "woodDark"));
  // a pale cloth lining at the back and on the floor of the case, so the glass reads as clear (the kit's glass)
  p.push(box(0.04, 0, 0.14, w - 0.08, 0.03, H - 0.24, "cloth"));
  p.push(box(0.04, 0.03, 0.14, w - 0.08, d - 0.07, 0.012, "cloth"));
  const set = o.set || ["medal", "cup", "plaque"];
  // the stands: three steps, so each trophy shows
  const xs = [0.25, 0.65, 1.05], zs = [0.152, 0.152, 0.152];
  if (hero) { p.push(box(0.13, 0.12, 0.152, 0.24, 0.2, 0.06, "woodDark"), box(0.53, 0.12, 0.152, 0.24, 0.2, 0.1, "woodDark"), box(0.93, 0.12, 0.152, 0.24, 0.2, 0.04, "woodDark")); zs[0] = 0.212; zs[1] = 0.252; zs[2] = 0.192; }
  set.forEach((kd, i) => p.push(tro(kd, xs[i], 0.22, zs[i], 1.0, { hero, rare: kd !== "medal", ribbon: "blue" })));
  // the glass: one clear front pane and one end pane (the kit draws glass translucent, with its streak)
  p.push(box(0.04, d - 0.012, 0.14, w - 0.08, 0.012, H - 0.24, "glass"));
  p.push(box(w - 0.016, 0.04, 0.14, 0.012, d - 0.08, H - 0.24, "glass"));
  if (hero) p.push(box(0.6, d - 0.0, 0.05, 0.1, 0.012, 0.04, "brass"));
  return group(p, { id: "shelf-glass" });
}

/* ======================================================================
   5. THE LIBRARY SHELF: the crate bookcase, two crates on their sides, full of books, one with a ribbon. */
function bookRowSolids(x0, x1, y, depth, z, hMax, seed, hero, o = {}) {
  const out = []; let x = x0, i = seed;
  while (x < x1 - 0.1) {
    const bw = (hero ? 0.1 : 0.14) + hash(i) * (hero ? 0.1 : 0.12), h = hMax * (0.72 + hash(i + 9) * 0.28), w = Math.min(bw, x1 - x);
    if (w < 0.07) break;
    const mat = SPINE_MATS[Math.floor(hash(i + 2) * SPINE_MATS.length)];
    const b = box(x, y, z, w, depth, h, mat);
    if (hero) { const gl = [h * 0.82, h * 0.18].map((zz) => [[x + 0.01, y + depth, z + zz], [x + w - 0.01, y + depth, z + zz]]); b.polys[1].lines = gl; b.polys[1].lineMat = ["", "", V("gold-hi")]; }
    if (o.ribbon === out.length) { deco(b, [{ pts: [[x + w * 0.4, y + depth + 0.003, z + h - 0.01], [x + w * 0.62, y + depth + 0.003, z + h - 0.01], [x + w * 0.62, y + depth + 0.003, z + h - 0.26], [x + w * 0.5, y + depth + 0.003, z + h - 0.22], [x + w * 0.4, y + depth + 0.003, z + h - 0.26]], n: [0, 1, 0], mat: tri("red") }]); }
    out.push(b); x += w + 0.005; i++;
  }
  return out;
}
function libraryBuild(o = {}) {
  const hero = !!o.hero, w = 1.4, d = 0.55, ch = 0.6, t = 0.07, p = [];
  for (let c = 0; c < 2; c++) {
    const z = c * ch;
    const bot = box(0, 0, z, w, d, t, "wood", hero ? { boards: 0.35 } : {}), top = box(0, 0, z + ch - t, w, d, t, "wood");
    if (hero) { grain(bot, 3, c * 7 + 1); grain(top, 3, c * 7 + 5); }
    p.push(bot, top, box(0, 0, z + t, t, d, ch - 2 * t, "wood"), box(w - t, 0, z + t, t, d, ch - 2 * t, "wood"));
    p.push(box(t, 0, z + t, w - 2 * t, 0.04, ch - 2 * t, "woodDark", hero ? { courses: [z + 0.25, z + 0.4] } : {}));
    if (hero) { const nails = []; for (const x of [t / 2, w - t / 2]) for (const zz of [z + 0.14, z + 0.46]) nails.push({ pts: [[x - 0.012, d + 0.003, zz - 0.012], [x + 0.012, d + 0.003, zz - 0.012], [x + 0.012, d + 0.003, zz + 0.012], [x - 0.012, d + 0.003, zz + 0.012]], n: [0, 1, 0], mat: tri("iron") }); p.push(leafOf(nails)); }
    p.push(...bookRowSolids(t + 0.03, w - t - 0.03 - (c ? 0.3 : 0), 0.1, 0.36, z + t, ch - 2 * t - 0.06, c * 7 + 3, hero, c === 0 ? { ribbon: 3 } : {}));
  }
  return group(p, { id: "library-crate", shadow: [0, 0, w, d] });
}

/* ======================================================================
   6. THE PET'S PLACE in four kinds (no animals: they come in a later batch) */
/* The dog bed: a cloth pad ringed by four plump bolsters (eight-sided in section, so the top edge
   catches the light and the outside turns away), in the olive of the pet's blanket. Flat sides only,
   so the room's own renderer draws it as well as the kit does. */
function dogBed(o = {}) {
  const hero = !!o.hero, c = [0.65, 0.5], n = 10, sx = 1.0, sy = 0.78;
  const inner = [[0.3, 0.04], [0.31, 0.11], [0.34, 0.18], [0.39, 0.225], [0.46, 0.24]];
  const outer = [[0.46, 0.24], [0.56, 0.225], [0.625, 0.17], [0.645, 0.1], [0.625, 0.035], [0.59, 0.0]];
  const pad = [[0, 0.115], [0.12, 0.112], [0.24, 0.1], [0.32, 0.075], [0.345, 0.04]];
  const O = { n, sx, sy };
  const a = revolve(c[0], c[1], 0, inner, "olive", O), b2 = revolve(c[0], c[1], 0, pad, "cloth", O), d = revolve(c[0], c[1], 0, outer, "olive", { ...O, mats: [tri("olive"), tri("olive"), tri("olive"), tri("olive"), tri("olive")] });
  void hero;
  return group([leafOf([...a.polys, ...b2.polys, ...d.polys])], { id: "pet-dog", shadow: [0, 0, 1.3, 1.0] });
}
/* The cat basket: a flared wicker basket (bands of two straws, a rolled rim) with a rose cushion
   heaped inside. A solid of revolution, drawn in the kit's soft facets. */
function catBasket(o = {}) {
  const hero = !!o.hero, c = 0.5, n = hero ? 16 : 12;
  const inner = [[0.33, 0.04], [0.37, 0.2], [0.43, 0.32], [0.46, 0.335]];
  const outer = [[0.46, 0.335], [0.52, 0.295], [0.45, 0.25], [0.43, 0.15], [0.385, 0.06], [0.36, 0.0]];
  const pad = [[0, 0.3], [0.2, 0.285], [0.35, 0.2], [0.37, 0.14]];
  const rim = revolve(c, c, 0, inner, "straw", { n });
  const mats = [tri("rope"), tri("straw"), tri("rope"), tri("straw"), tri("rope"), tri("straw"), tri("rope"), tri("straw")];
  const body = revolve(c, c, 0, outer, "straw", { n, mats: [tri("straw"), tri("straw"), ...mats.slice(0, 4)] });
  const cush = revolve(c, c, 0, pad, "rose", { n });
  const polys = [...rim.polys, ...cush.polys, ...body.polys];
  if (hero) polys.push({ pts: Array.from({ length: 10 }, (_, i) => [c - 0.04 + Math.cos(i * 0.628) * 0.07, c - 0.02 + Math.sin(i * 0.628) * 0.05, 0.3025]), n: [0, 0, 1], mat: flat(V("cream")), soft: true });
  return group([leafOf(polys)], { id: "pet-cat", shadow: [0.04, 0.04, 0.96, 0.96] });
}
function parrotPerch(o = {}) {
  const hero = !!o.hero, c = 0.3, p = [];
  p.push(cyl(c, c, 0, 0.26, 0.05, "woodDark"));
  if (hero) p.push(cyl(c, c, 0.05, 0.2, 0.035, "woodDark"));
  p.push(box(c - 0.03, c - 0.03, hero ? 0.085 : 0.05, 0.06, 0.06, 0.95, "wood"));
  p.push(box(c - 0.34, c - 0.035, 1.0, 0.68, 0.07, 0.05, "wood"));
  if (hero) { p.push(box(c - 0.34, c - 0.04, 1.0, 0.03, 0.08, 0.06, "woodDark"), box(c + 0.31, c - 0.04, 1.0, 0.03, 0.08, 0.06, "woodDark")); }
  p.push(cyl(c + 0.3, c, 0.84, 0.06, 0.07, "clay"));
  if (hero) { p.push(cyl(c + 0.3, c, 0.91, 0.045, 0.006, "straw")); p.push(box(c - 0.015, c - 0.015, 0.7, 0.03, 0.03, 0.04, "brass")); p.push(box(c + 0.24, c - 0.01, 0.9, 0.06, 0.02, 0.02, "brass")); }
  return group(p, { id: "pet-parrot", shadow: [0.04, 0.04, 0.56, 0.56] });
}
/* The fish bowl: a round glass bowl on a wooden ring, water to two thirds, a goldfish and a frond.
   One solid, its parts in painter's order (water, plant, fish, then the clear glass over them), so
   the fish shows through in every view. A hard glint runs down the glass on the side toward the light. */
function fishBowl(o = {}) {
  const hero = !!o.hero, c = 0.4, view = o.view ?? 0, n = hero ? 16 : 11, p = [];
  p.push(cyl(c, c, 0, 0.3, 0.035, "woodDark"), cyl(c, c, 0.035, 0.2, 0.04, "wood"));
  const Z0 = 0.075;
  const glass = [[0.25, 0.6], [0.285, 0.59], [0.3, 0.52], [0.335, 0.44], [0.35, 0.35], [0.335, 0.26], [0.29, 0.18], [0.22, 0.12], [0.15, 0.09]];
  const water = [[0.33, 0.44], [0.34, 0.35], [0.325, 0.26], [0.282, 0.18], [0.215, 0.125], [0.15, 0.1]];
  const polys = [...revolve(c, c, Z0 - 0.09 + 0.09, water.map(([r, z]) => [r, z - 0.0]), "water", { n }).polys];
  polys.push({ pts: Array.from({ length: 12 }, (_, i) => [c + Math.cos((i / 12) * Math.PI * 2) * 0.33, c + Math.sin((i / 12) * Math.PI * 2) * 0.33, Z0 + 0.44]), n: [0, 0, 1], mat: tri("water"), tone: 0 });
  // the frond, at the back right: three leaves in a vertical plane
  for (const [x, z1] of [[0.06, 0.34], [0.1, 0.3], [0.02, 0.27]]) polys.push(...[[0, 1], [0, -1]].map(([, sd]) => ({ pts: [[c + x - 0.03, c - 0.1, Z0 + 0.1], [c + x, c - 0.1, Z0 + z1], [c + x + 0.03, c - 0.1, Z0 + 0.1]], n: [0, sd, 0], mat: tri("leaf") })));
  const fish = (cx, cz, k, y0) => prismXZ([[0.11, 0], [0.04, 0.05], [-0.04, 0.04], [-0.08, 0.01], [-0.14, 0.065], [-0.14, -0.065], [-0.08, -0.01], [-0.04, -0.045], [0.04, -0.05]].map(([a, b]) => [cx + a * k, cz + b * k]), y0, 0.03, "pumpkin");
  polys.push(...fish(c - 0.02, Z0 + 0.25, 1.15, c - 0.1).polys);
  polys.push(...fish(c + 0.08, Z0 + 0.15, 0.7, c + 0.03).polys);
  const gl = revolve(c, c, Z0 - 0.09, glass, "glass", { n });
  polys.push(...gl.polys);
  // the glint: the facet row facing the light, shrunk to a strip
  let best = null;
  for (const q of gl.polys) { const zc = q.pts.reduce((a, b) => a + b[2], 0) / q.pts.length - (Z0 - 0.09); if (zc < 0.17 || zc > 0.5 || q.pts.length !== 4) continue; const [rx, ry] = rotVec(q.n[0], q.n[1], view), sc = -Math.abs(Math.atan2(ry, rx) - 2.1); const key = sc - Math.abs(zc - 0.34); if (!best || sc > best.sc + 1e-6 || (Math.abs(sc - best.sc) < 1e-6 && key > best.key)) best = { q, sc, key }; }
  if (best) {
    const same = gl.polys.filter((q) => q.pts.length === 4 && Math.abs(q.n[0] - best.q.n[0]) < 1e-6 && Math.abs(q.n[1] - best.q.n[1]) < 1e-6 && q.n[2] > -0.5 && q.n[2] < 0.7);
    for (const q of same) { const m = q.pts.reduce((a, b) => a.map((v, i) => v + b[i] / 4), [0, 0, 0]); polys.push({ pts: q.pts.map((v) => v.map((x, i) => m[i] + (x - m[i]) * 0.38 + (i < 2 ? q.n[i] * 0.006 : 0))), n: q.n, mat: flat("var(--q-glass-streak)"), glow: true }); }
  }
  p.push(leafOf(polys));
  return group(p, { id: "pet-bowl", shadow: [0.05, 0.05, 0.75, 0.75] });
}

/* ======================================================================
   7. THE GARDEN BED (the vegetable patch, in the yard): five stages. */
export const GARDEN_STAGES = ["sown", "sprouts", "growing", "full", "resting"];
function blades(cx, cy, z0, n, hh, wid, lean, mat, seed = 0) {
  const polys = [];
  for (let i = 0; i < n; i++) {
    const th = ((i * 360) / n + 20 + hash(seed + i) * 40) * Math.PI / 180, c = Math.cos(th), s = Math.sin(th);
    const hv = hh * (0.8 + hash(seed + i + 4) * 0.4), P = ([u, z]) => [cx + u * c, cy + u * s, z0 + z];
    const pts = [[0, 0], [lean * 0.35 + wid / 2, hv * 0.42], [lean, hv], [lean * 0.35 - wid / 2, hv * 0.42]].map(P);
    polys.push({ pts, n: [-s, c, 0], mat }, { pts, n: [s, -c, 0], mat });
  }
  return leafOf(polys);
}
function gardenBed(o = {}) {
  const hero = !!o.hero, st = o.stage ?? 3, w = 2.0, d = 1.0, fh = 0.22, p = [];
  p.push(box(0, 0, 0, w, 0.08, fh, "wood", { courses: [0.11] }), box(0, d - 0.08, 0, w, 0.08, fh, "wood", { courses: [0.11] }));
  p.push(box(0, 0.08, 0, 0.08, d - 0.16, fh, "wood", { courses: [0.11] }), box(w - 0.08, 0.08, 0, 0.08, d - 0.16, fh, "wood", { courses: [0.11] }));
  if (hero) for (const [x, y] of [[0, 0], [w - 0.1, 0], [0, d - 0.1], [w - 0.1, d - 0.1]]) p.push(box(x, y, 0, 0.1, 0.1, fh + 0.04, "woodDark"));
  const soil = box(0.08, 0.08, 0, w - 0.16, d - 0.16, 0.17, "leather");
  const furrows = []; for (const y of [0.3, 0.7]) furrows.push([[0.16, y, 0.17], [w - 0.16, y, 0.17]]);
  soil.polys[0].lines = furrows; soil.polys[0].lineMat = tri("woodDark");
  p.push(soil);
  const cols = hero ? 4 : (st === 3 ? 2 : 3), spots = []; for (const y of [0.3, 0.7]) for (let c = 0; c < cols; c++) spots.push([0.3 + (w - 0.6) * c / (cols - 1), y]);
  const stake = (x, y, hgt) => [box(x, y, 0.17, 0.025, 0.025, hgt, "wood")];
  if (st === 0) {
    const sd = []; spots.forEach(([x, y], i) => { for (let k = -1; k <= 1; k += 2) sd.push(sheetTop([[x + k * 0.07 - 0.04, y - 0.025], [x + k * 0.07 + 0.04, y - 0.025], [x + k * 0.07 + 0.04, y + 0.025], [x + k * 0.07 - 0.04, y + 0.025]], 0.172, tri("cream"))); });
    p.push(leafOf(hero ? sd : sd.filter((_, i) => i % 2 === 0)));
    p.push(...stake(0.12, 0.88, 0.3), box(0.07, 0.875, 0.34, 0.14, 0.03, 0.17, "cream"), box(0.07, 0.905, 0.4, 0.14, 0.006, 0.04, "red"));
  } else if (st === 1) {
    spots.forEach(([x, y], i) => p.push(blades(x, y, 0.17, hero ? 4 : 3, 0.12, 0.06, 0.05, tri("leaf"), i * 5)));
  } else if (st === 2) {
    spots.forEach(([x, y], i) => { p.push(box(x - 0.012, y - 0.012, 0.17, 0.024, 0.024, 0.14, "leaf")); p.push(blades(x, y, 0.2, hero ? 6 : 4, 0.26, 0.15, 0.1, tri("leaf"), i * 5)); });
    if (hero) p.push(...stake(1.8, 0.88, 0.32));
  } else if (st === 3) {
    spots.forEach(([x, y], i) => {
      const tom = i % 2 === 0;
      p.push(box(x - 0.014, y - 0.014, 0.17, 0.028, 0.028, tom ? 0.3 : 0.1, "pine"));
      p.push(blades(x, y, 0.2, hero ? 7 : 3, tom ? 0.42 : 0.3, tom ? 0.2 : 0.24, 0.14, tri(tom ? "leaf" : "pine"), i * 5));
      if (tom) p.push(box(x + 0.07, y + 0.06, 0.3, 0.09, 0.09, 0.09, "red"), ...(hero ? [box(x - 0.1, y + 0.02, 0.24, 0.08, 0.08, 0.08, "red")] : []));
      else p.push(cyl(x + 0.06, y + 0.1, 0.17, 0.08, 0.075, "pumpkin"), ...(hero ? [box(x + 0.045, y + 0.085, 0.245, 0.03, 0.03, 0.03, "pine")] : []));
    });
    if (hero) p.push(...stake(0.12, 0.88, 0.5));
  } else {
    // resting: a mulch of straw over the soil, a few dry stalks, and green tips at their feet
    const m = box(0.1, 0.1, 0.17, w - 0.2, d - 0.2, 0.025, "straw");
    const ml = []; for (let i = 0; i < (hero ? 14 : 6); i++) { const a = 0.15 + hash(i) * (w - 0.7), y = 0.14 + hash(i + 3) * (d - 0.3); ml.push([[a, y, 0.195], [a + 0.18 + hash(i + 5) * 0.2, y + (hash(i + 6) - 0.5) * 0.12, 0.195]]); }
    m.polys[0].lines = ml; m.polys[0].lineMat = tri("straw");
    p.push(m);
    const dry = []; spots.filter((_, i) => i % 2 === 0 || hero).forEach(([x, y], i) => { dry.push(blades(x, y, 0.195, 2, 0.34, 0.07, 0.1, tri("straw"), i * 7 + 2)); });
    p.push(...dry);
    spots.filter((_, i) => i % 2 === 0).forEach(([x, y], i) => p.push(blades(x + 0.07, y + 0.05, 0.195, 3, 0.11, 0.08, 0.02, tri("leaf"), i * 3)));
    if (hero) p.push(...stake(1.8, 0.88, 0.3));
  }
  return group(p, { id: "garden-" + GARDEN_STAGES[st], shadow: [0, 0, w, d] });
}

/* ======================================================================
   The specs. draw(x, y, rot, o): the thing placed in the room; o.z lifts it (on a desk, on a wall). */
export function lift(s, dz) { return dz ? move(s, 0, 0, dz) : s; }
/* grounding (kit.mjs): a hung thing casts on its wall (its front is local +y), a standing one on what it stands on */
const grounded = (build, ex) => (o) => { const g = build(o); if (ex.hung) g.mount = [0, 1]; else if (!ex.doorway && !g.shadow) g.shadow = true; return g; };
const mkSpec = (id, name, w, d, h, build0, ex = {}, build = grounded(build0, ex)) => ({
  id, name, w, d, h, build, ...ex,
  fp: (rot = 0) => (rot & 1 ? [d, w] : [w, d]),
  draw: (x, y, rot = 0, o = {}) => {
    if (!ex.lathe) return lift(place(build(o), rot, w, d, x, y), o.z || 0);
    // a lathe form is built after the turn, in the world, for the camera view (o.view, and the scene's o.W, o.D)
    const placed = lift(place(build({ ...o, noLathe: true }), rot, w, d, x, y), o.z || 0);
    const [fw, fd] = rot & 1 ? [d, w] : [w, d], [rx, ry] = rotVec(BELL_AX[0] - w / 2, BELL_AX[1] - d / 2, rot);
    const lathe = latheLeaf(x + fw / 2 + rx, y + fd / 2 + ry, o.z || 0, o.view || 0, o.W, o.D, BELL_PROF);
    const g = group([...placed.items, lathe], { id: "bell" }); g.mount = placed.mount; return g;
  },
});
export const HERO = {
  desk: mkSpec("desk", "Desk", 2.4, 1.2, DESK_TOP + 0.54, deskBuild, { top: TOP, spots: DESK_SPOTS }),
  desktop: mkSpec("desktop", "Desk computer", 0.84, 0.86, 0.78, desktopBuild, { states: ["idle", "lit"] }),
  terminal: mkSpec("terminal", "Terminal", 0.8, 0.82, 0.62, terminalBuild, { states: ["idle", "lit"] }),
  greenscreen: mkSpec("greenscreen", "Green-screen", 0.84, 0.8, 0.68, greenBuild, { states: ["idle", "lit"] }),
  laptop: mkSpec("laptop", "Laptop", 0.8, 0.62, 0.5, laptopBuild, { states: ["idle", "lit"] }),
  doorPlank: mkSpec("door-plank", "Plank door", DOOR_W, 1.2, DOOR_H, doorBuild("plank"), { states: ["closed", "open"], doorway: true }),
  doorArch: mkSpec("door-arch", "Arched door", DOOR_W, 1.2, DOOR_H, doorBuild("arch"), { states: ["closed", "open"], doorway: true }),
  doorBeads: mkSpec("door-beads", "Bead curtain", DOOR_W, 1.2, DOOR_H, doorBuild("beads"), { states: ["closed", "open"], doorway: true }),
  bell: mkSpec("bell", "Ship's bell", 0.6, 0.64, 0.95, bellBuild, { hung: true, lathe: true }),
  shelfBamboo: mkSpec("shelf-bamboo", "Bamboo shelf", 1.3, 0.44, 0.82, shelfBamboo, { hung: true }),
  shelfCrate: mkSpec("shelf-crate", "Crate shelf", 1.3, 0.55, 0.68, shelfCrate, { hung: true }),
  shelfBrass: mkSpec("shelf-brass", "Brass rail shelf", 1.3, 0.46, 0.8, shelfBrass, { hung: true }),
  shelfGlass: mkSpec("shelf-glass", "Glass case", 1.3, 0.5, 1.04, shelfGlass, { hung: true }),
  library: mkSpec("library-crate", "Crate bookcase", 1.4, 0.55, 1.2, libraryBuild),
  petDog: mkSpec("pet-dog", "Dog bed", 1.3, 1.0, 0.22, dogBed),
  petCat: mkSpec("pet-cat", "Cat basket", 1.0, 1.0, 0.34, catBasket),
  petParrot: mkSpec("pet-parrot", "Parrot perch", 0.6, 0.6, 1.05, parrotPerch),
  petBowl: mkSpec("pet-bowl", "Fish bowl", 0.8, 0.8, 0.63, fishBowl),
  garden: mkSpec("garden", "Garden bed", 2.0, 1.0, 0.7, gardenBed, { states: GARDEN_STAGES }),
};
export { SCREEN_BOX };

/* ---- showing one thing alone -------------------------------------------- */
/* The scenery a standalone drawing needs to read: a wall with its doorway, a floor patch. */
function scenery(spec, o, view) {
  const wallMat = "wood", out = { floor: [], solids: [] };
  if (spec.doorway && o.surround !== false) {
    const wo = { boards: 0.75, lineMat: wallMat };
    out.solids.push(box(-0.45, 0, 0, 0.45, WALL_T, 2.55, wallMat, wo), box(DOOR_W, 0, 0, 0.45, WALL_T, 2.55, wallMat, wo), box(0, 0, DOOR_H, DOOR_W, WALL_T, 0.35, wallMat, wo));
  }
  return out;
}
/* Draw a spec in a view. px: 0 for the room scale (S = 32), or the target size of the longer side at
   hero detail. o carries the build options (screen, open, stage, lit, ...); o.scene may add things. */
export function show(spec, o = {}, view = 0, px = 0) {
  const hero = px > 0, W = spec.w, D = spec.d;
  const mk = (S, sw) => {
    const sol = place(spec.build({ ...o, hero, view, W, D }), 0, W, D, 0, 0);
    const sc = scenery(spec, o, view), solids = [...sc.solids, sol];
    if (o.extra) solids.push(...o.extra(spec));
    const r = render({ W, D, floor: sc.floor, ground: [], solids }, { view, S }, { sw });
    return r;
  };
  let r = mk(32, 1);
  if (hero) {
    const k = Math.max(1, px / Math.max(r.w, r.h));
    r = mk(32 * k, k);
  }
  return r;
}
export { place };
