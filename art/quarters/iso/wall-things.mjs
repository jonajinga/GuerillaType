/* The wall and window things of the isometric quarters (design batch D5).

   Twenty things in two families, written like hero.mjs:
     WALL_THINGS    wall-clock, wall-barometer, wall-pennants, wall-stars, wall-fern, wall-wheel,
                    wall-keycap, wall-calendar, wall-notice, wall-map, season-dead-picado,
                    season-newyear-clock, season-lunar-knot
     WINDOW_THINGS  win-curtains, win-shutters, win-box, win-chime, win-feeder, season-newyear-party,
                    season-valentine-roses

   A spec is { id, name, grade, w, d, h, hang, build(o), draw(x, y, rot, o), fp(rot) }.
   Frame of a wall thing: local x runs along the wall (0 to w), local y stands out of the wall (0 is
   the wall's inner face, the front is +y, never beyond 0.2), local z is up from the thing's own
   bottom; draw() lifts it by o.z (default spec.hang, the height of its bottom), like the ship's bell.
   Frame of a window thing: the room's window (room.mjs) is 1.2 wide, z 1.0 to 2.2, in a wall whose
   inner face is local y = 0; a window thing is built in that frame (x 0 to 1.2, z absolute, y from
   -0.04 to 0.45 at most), so its hang is 0.

   draw(x, y, rot, o) puts the min corner of the turned footprint at x, y, as hero.mjs does: against
   a wall, the footprint's wall edge is on the wall's inner face (rot 0 north wall, 1 east, 2 south,
   3 west). A wall thing is drawn only where its wall stands (see standing() in the board).

   build({ hero }) draws the full-detail version (96 to 192 px: more parts, the small marks);
   without hero it draws the room-scale version (S = 32): the silhouette and the main features,
   under 6 KB in every view. Everything is the kit's solids or polys made here with outward normals,
   in the kit's material variables; nothing is typed as a color. Translucent overlays (the folds,
   a glass sheen, a bulb's glow) use the kit's own single variables and lose their outline in the
   render wrapper below. */

import { box, cyl, group, place, rotVec, gableRoof } from "./kit.mjs";
import { leafOf, move, rotZ, lift, latheLeaf, render as heroRender } from "./hero.mjs";

/* ---- colors ------------------------------------------------------------ */
const V = (n) => `var(--vb-${n})`;
const tri = (n) => [V(n + "-hi"), V(n), V(n + "-lo")];
const flat = (c) => [c, c, c];
const SHADE = flat("var(--vb-shadow)"), SHEEN = flat("var(--q-sheen)"), GLOW = flat("var(--vb-glow)");
const INK = flat("var(--q-ink)");
const FRONT = [0, 1, 0];
const rad = (d) => (d * Math.PI) / 180;

/* ---- polygons in the wall plane (x along the wall, z up), a list of [x, z] -------------------- */
const circ = (cx, cz, r, n, a0 = 0, rz = r) => Array.from({ length: n }, (_, i) => { const a = a0 + (i * 2 * Math.PI) / n; return [cx + Math.cos(a) * r, cz + Math.sin(a) * rz]; });
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const rrect = (cx, cz, w, h, deg) => { const a = rad(deg), c = Math.cos(a), s = Math.sin(a); return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, z]) => [cx + x * c - z * s, cz + x * s + z * c]); };
const star = (cx, cz, R, r = R * 0.45, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = rad(-90 + (i * 180) / n), q = i % 2 ? r : R; return [cx + Math.cos(a) * q, cz - Math.sin(a) * q]; });
const seg = (a, b, wd) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = (-dz / l) * wd / 2, nz = (dx / l) * wd / 2; return [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]]; };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/* a sagging string between two points: points along it, u from 0 to 1 */
const sagPt = (a, b, sag, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u)];
/* a G, the way the site's key cap draws it: an open ring with a bar */
function gGlyph(cx, cz, R) {
  const r = R * 0.6, P = (q, a) => [cx + Math.cos(rad(a)) * q, cz + Math.sin(rad(a)) * q], out = [];
  const aOut = Array.from({ length: 21 }, (_, i) => 40 + (i * 310) / 20), aIn = Array.from({ length: 21 }, (_, i) => 340.5 - (i * 300.5) / 20);
  for (const a of aOut) out.push(P(R, a));
  out.push([cx + R * 0.985, cz + R * 0.12], [cx + R * 0.08, cz + R * 0.12], [cx + R * 0.08, cz - R * 0.2]);
  for (const a of aIn) out.push(P(r, a));
  return out;
}

/* ---- solids from polys -------------------------------------------------------------------------- */
/* A prism along y: the polygon pts [x, z] from y0 to y0 + t, front (+y) face first. o.lines: [[x, z], [x, z]] pairs on the front. */
function prism(pts, y0, t, mat, o = {}) {
  const n = pts.length, y1 = y0 + t;
  let a2 = 0; for (let i = 0; i < n; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % n]; a2 += x0 * z1 - x1 * z0; }
  const sg = a2 > 0 ? 1 : -1;
  const front = { pts: pts.map(([x, z]) => [x, y1, z]), n: FRONT, mat };
  if (o.lines) { front.lines = o.lines.map((l) => l.map(([x, z]) => [x, y1, z])); front.lineMat = o.lineMat || mat; }
  const polys = [front, { pts: pts.map(([x, z]) => [x, y0, z]), n: [0, -1, 0], mat }];
  for (let i = 0; i < n; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % n], ex = x1 - x0, ez = z1 - z0;
    if (Math.hypot(ex, ez) < 1e-6) continue;
    polys.push({ pts: [[x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]], n: [ez * sg, 0, -ex * sg], mat });
  }
  return polys;
}
/* An annulus from r0 to r1 stood out from y0 to y0 + t, n sectors: the rim of a clock, a wheel, a bezel. Its outer and inner
   faces are sectors, each shaded by where it faces, so a ring reads as round. */
function ringPolys(cx, cz, r0, r1, y0, t, mat, n, o = {}) {
  const y1 = y0 + t, a0 = o.a0 || 0, P = (r, a, y) => [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r], fr = [], ou = [], inn = [];
  for (let i = 0; i < n; i++) {
    const a = a0 + (i * 2 * Math.PI) / n, b = a0 + ((i + 1) * 2 * Math.PI) / n, m = (a + b) / 2, c = Math.cos(m), s = Math.sin(m);
    if (!o.noOuter) ou.push({ pts: [P(r1, a, y0), P(r1, b, y0), P(r1, b, y1), P(r1, a, y1)], n: [c, 0, s], mat });
    if (!o.noInner) inn.push({ pts: [P(r0, a, y0), P(r0, b, y0), P(r0, b, y1), P(r0, a, y1)], n: [-c, 0, -s], mat });
  }
  const h = Math.floor(n / 2), arc = (r, i0, i1) => Array.from({ length: i1 - i0 + 1 }, (_, i) => P(r, a0 + ((i0 + i) * 2 * Math.PI) / n, y1));
  for (const [i0, i1] of [[0, h], [h, n]]) fr.push({ pts: [...arc(r1, i0, i1), ...arc(r0, i0, i1).reverse()], n: FRONT, mat });
  return [...inn, ...ou, ...fr];
}
/* A decal: a flat sheet on the plane y = y, facing the room. d: { pts, mat, lines?, lineMat?, dy? } */
const decal = (d, y) => {
  const yy = y + (d.dy || 0), p = { pts: d.pts.map(([x, z]) => [x, yy, z]), n: FRONT, mat: d.mat };
  if (d.lines) { p.lines = d.lines.map((l) => l.map(([x, z]) => [x, yy, z])); p.lineMat = d.lineMat || d.mat; }
  if (d.tone != null) p.tone = d.tone;
  return p;
};
const D = (pts, mat, o = {}) => ({ pts, mat, ...o });
const EPS = 0.003;
/* A slab (a prism and the decals on its front): returns the leaf, with .top the y just above its decals. */
function slab(pts, y0, t, mat, decs = [], o = {}) {
  const polys = prism(pts, y0, t, mat, o), yd = y0 + t + EPS;
  for (const d of decs) polys.push(decal(d, yd));
  const l = leafOf(polys); l.top = yd + EPS; return l;
}
/* Flat decals alone on the plane y (a leaf of its own). */
const sheet = (y, decs) => { const l = leafOf(decs.map((d) => decal(d, y))); l.top = y + EPS; return l; };
const solid = (polys) => leafOf(polys);
const G = (items, id) => group(items.flat(3).filter(Boolean), id ? { id } : {});
const boxB = (x0, y0, z0, x1, y1, z1, mat, o) => box(x0, y0, z0, x1 - x0, y1 - y0, z1 - z0, mat, o);
const nail = (x, z, y = 0.0) => boxB(x - 0.02, y, z - 0.02, x + 0.02, y + 0.05, z + 0.02, "iron");
const hook = (x, z) => G([boxB(x - 0.02, 0, z - 0.012, x + 0.02, 0.03, z + 0.012, "iron"), boxB(x - 0.012, 0.03, z - 0.04, x + 0.012, 0.055, z + 0.012, "iron")]);

/* a stroked string as quads in the wall plane through the points */
const cordQuads = (pts, wd, mat) => pts.slice(1).map((p, i) => D(seg(pts[i], p, wd), mat));

/* ======================================================================
   1. THE CLOCKS: the wall clock (standard) and the clock at midnight (rare). One drawing, two kits. */
const hand = (cx, cz, deg, len, wd, tail = 0.05) => {
  const a = rad(deg), dx = Math.sin(a), dz = Math.cos(a), px = -dz, pz = dx, tip = [cx + dx * len, cz + dz * len];
  return [[cx - dx * tail + px * wd * 0.5, cz - dz * tail + pz * wd * 0.5], [cx + dx * len * 0.2 + px * wd * 0.5, cz + dz * len * 0.2 + pz * wd * 0.5], tip, [cx + dx * len * 0.2 - px * wd * 0.5, cz + dz * len * 0.2 - pz * wd * 0.5], [cx - dx * tail - px * wd * 0.5, cz - dz * tail - pz * wd * 0.5]];
};
function clockBuild(o, k) {
  const H = !!o.hero, R = 0.45, c = R, n = H ? 40 : 20, fr = 0.355, ticks = [], parts = [];
  const faceDecs = [D(circ(c, c, fr, n), k.face)];
  if (H) {
    // an inner shadow under the bezel, on the upper left, as a crescent
    const cres = []; for (let i = 0; i <= 12; i++) cres.push([c + Math.cos(rad(100 + i * 12.5)) * fr, c + Math.sin(rad(100 + i * 12.5)) * fr]);
    for (let i = 12; i >= 0; i--) cres.push([c + 0.02 + Math.cos(rad(100 + i * 12.5)) * (fr - 0.03), c - 0.02 + Math.sin(rad(100 + i * 12.5)) * (fr - 0.03)]);
    faceDecs.push(D(cres, SHADE));
    for (let i = 0; i < 12; i++) { const q = i % 3 === 0, a = rad(i * 30), r1 = fr - (q ? 0.1 : 0.065), r0 = fr - 0.03; ticks.push(D(seg([c + Math.sin(a) * r0, c + Math.cos(a) * r0], [c + Math.sin(a) * r1, c + Math.cos(a) * r1], q ? 0.03 : 0.018), k.tick)); }
    faceDecs.push(...ticks);
    if (k.extra) faceDecs.push(...k.extra(c));
  } else {
    for (let i = 0; i < 4; i++) { const a = rad(i * 90), r0 = fr - 0.02, r1 = fr - 0.09; faceDecs.push(D(seg([c + Math.sin(a) * r0, c + Math.cos(a) * r0], [c + Math.sin(a) * r1, c + Math.cos(a) * r1], 0.05), k.tick)); }
    if (k.extra) faceDecs.push(...k.extra(c));
  }
  // the hands, then the pivot
  const hd = H ? [D(hand(c, c, k.h[0], 0.19, 0.045), k.hand), D(hand(c, c, k.h[1], 0.29, 0.032), k.hand), D(circ(c, c, 0.035, 10), k.pivot)]
    : [D(hand(c, c, k.h[0], 0.19, 0.07), k.hand), D(hand(c, c, k.h[1], 0.29, 0.055), k.hand), D(circ(c, c, 0.045, 8), k.pivot)];
  faceDecs.push(...hd);
  const body = slab(circ(c, c, R, n), 0, 0.075, k.case, faceDecs);
  parts.push(body);
  parts.push(solid(ringPolys(c, c, fr, 0.415, 0.0775, H ? 0.03 : 0.025, k.bezel, n, { noOuter: false })));
  if (H) {
    if (k.studs) parts.push(sheet(0.1135, Array.from({ length: 12 }, (_, i) => D(circ(c + Math.cos(rad(i * 30 + 15)) * 0.4, c + Math.sin(rad(i * 30 + 15)) * 0.4, 0.014, 6), k.studs)).concat([])));
    // the glint on the glass, a thin band across the upper left, translucent
    parts.push(sheet(0.115, [D([[c - 0.3, c + 0.16], [c - 0.24, c + 0.2], [c - 0.06, c + 0.3], [c - 0.12, c + 0.3]], SHEEN)]));
  }
  return G(parts, k.id);
}
const clockKit = { id: "clock", case: "woodDark", bezel: "wood", face: "cream", tick: "iron", hand: "iron", pivot: "brass", h: [305, 60] };
const nyKit = {
  id: "ny-clock", case: "gold", bezel: "brass", face: "night", tick: "lit", hand: "lit", pivot: "gold", studs: "lit", h: [352, 0],
  extra: (c) => [D(star(c, c - 0.15, 0.065, 0.03), "gold"), ...[[-0.17, 0.2, 0.02], [0.2, 0.14, 0.016], [0.12, -0.2, 0.014]].map(([x, z, r]) => D(star(c + x, c + z, r * 1.8, r * 0.8), "gold"))],
};

/* ======================================================================
   2. THE BAROMETER (rare): an arched case, a brass dial, a glass tube of mercury. */
function barometerBuild(o) {
  const H = !!o.hero, cx = 0.31, br = 0.31, bc = 0.31, stemHW = 0.17, arcC = 1.13, nA = H ? 14 : 8, parts = [];
  const zi = bc + Math.sqrt(br * br - stemHW * stemHW);
  const out = [];
  for (let i = 0; i <= nA; i++) { const a = (Math.PI * i) / nA; out.push([cx + Math.cos(a) * stemHW, arcC + Math.sin(a) * stemHW]); } // the arch, right to left
  const nC = H ? 30 : 16, a0 = Math.atan2(zi - bc, -stemHW), a1 = Math.atan2(zi - bc, stemHW) + 2 * Math.PI;
  for (let i = 0; i <= nC; i++) { const a = a0 + ((a1 - a0) * i) / nC; out.push([cx + Math.cos(a) * br, bc + Math.sin(a) * br]); }
  const decs = [];
  // the inlay on the stem, a lighter wood, then the tube's glass
  const inl = []; const hw = stemHW - 0.03;
  inl.push([cx - hw, 0.62]);
  for (let i = 0; i <= nA; i++) { const a = Math.PI - (Math.PI * i) / nA; inl.push([cx + Math.cos(a) * hw, arcC + Math.sin(a) * hw]); }
  inl.push([cx + hw, 0.62]);
  decs.push(D(inl, "wood"));
  decs.push(D(rect(cx - 0.03, 0.66, cx + 0.03, 1.14), "cream"));
  decs.push(D(rect(cx - 0.016, 0.66, cx + 0.016, 0.93), "red"));
  if (H) {
    for (const z of [0.76, 0.84, 0.92, 1.0, 1.08]) decs.push(D(rect(cx + 0.045, z, cx + 0.095, z + 0.012), "iron"), D(rect(cx - 0.095, z, cx - 0.045, z + 0.012), "iron"));
    decs.push(D(circ(cx, 1.23, 0.03, 8), "brass")); // the finial boss
  }
  decs.push(D(circ(cx, bc, 0.225, H ? 28 : 16), "cream"));
  const dial = [];
  if (H) {
    for (let i = 0; i < 11; i++) { const a = rad(-120 + i * 24), r0 = 0.2, r1 = 0.17; dial.push(D(seg([cx + Math.sin(a) * r0, bc + Math.cos(a) * r0], [cx + Math.sin(a) * r1, bc + Math.cos(a) * r1], 0.014), "iron")); }
    dial.push(D(rect(cx - 0.07, bc - 0.1, cx + 0.07, bc - 0.082), "red"));
  }
  dial.push(D(hand(cx, bc, -48, 0.17, H ? 0.03 : 0.045, 0.045), "iron"), D(circ(cx, bc, 0.03, 8), "red"));
  decs.push(...dial);
  parts.push(slab(out, 0, 0.09, "woodDark", decs));
  parts.push(solid(ringPolys(cx, bc, 0.225, 0.275, 0.0935, H ? 0.03 : 0.025, "brass", H ? 28 : 16)));
  if (H) {
    parts.push(solid(ringPolys(cx, bc, 0.275, 0.295, 0.0935, 0.018, "brass-lo", 28, { noInner: true })));
    parts.push(sheet(0.1245, [D([[cx - 0.17, bc + 0.1], [cx - 0.1, bc + 0.17], [cx + 0.02, bc + 0.2], [cx - 0.15, bc + 0.15]], SHEEN)]));
  }
  return G(parts, "barometer");
}

/* ======================================================================
   3. THE PENNANT STRING (standard): six flags in the bandana colors on a sagging string. */
const PEN_COLORS = ["red", "pumpkin", "gold", "pine", "water", "blue"];
function pennantsBuild(o) {
  const H = !!o.hero, a = [0.05, 0.5], b = [1.45, 0.5], sag = 0.17, parts = [];
  parts.push(hook(a[0], a[1]), hook(b[0], b[1]));
  const n = H ? 14 : 8, pts = Array.from({ length: n + 1 }, (_, i) => sagPt(a, b, sag, i / n));
  const strand = sheet(0.04, cordQuads(pts, H ? 0.014 : 0.02, "rope"));
  parts.push(strand);
  const flags = [], shade = [];
  PEN_COLORS.forEach((m, i) => {
    const u = (i + 0.62) / 6.3, [x, z] = sagPt(a, b, sag, u), hw = 0.1, ln = 0.25;
    flags.push(D([[x - hw, z], [x + hw, z], [x, z - ln]], m));
    if (H) { shade.push(D([[x, z], [x + hw, z], [x, z - ln]], SHADE)); }
  });
  parts.push(sheet(0.05, [...flags, ...shade]));
  if (H) parts.push(sheet(0.052, PEN_COLORS.map((m, i) => { const [x, z] = sagPt(a, b, sag, (i + 0.62) / 6.3); return D(rect(x - 0.1, z - 0.014, x + 0.1, z + 0.004), "rope"); })));
  return G(parts, "pennants");
}

/* ======================================================================
   4. THE STAR CHART (rare): a dark chart in a frame, with the stars gold and the lines pale. */
function starsBuild(o) {
  const H = !!o.hero, parts = [];
  const U = (x, v) => [0.1 + x * 0.8, 0.1 + (1 - v) * 0.8];
  const pts = [[14, 16], [19, 13], [25, 17], [31, 15], [34, 22], [28, 27], [18, 31], [33, 33], [14, 26]].map(([x, y]) => U((x - 9.4) / 29.2, (y - 9.4) / 29.2));
  const decs = [D(rect(0.07, 0.07, 0.93, 0.93), "wood"), D(rect(0.1, 0.1, 0.9, 0.9), "night")];
  const cl = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2]].map(([i, j]) => [pts[i], pts[j]]);
  const ringL = []; const cc = [0.5, 0.5], rr = 0.33, nr = H ? 28 : 16;
  for (let i = 0; i < nr; i++) { const a0 = rad((i * 360) / nr), a1 = rad(((i + 1) * 360) / nr); ringL.push([[cc[0] + Math.cos(a0) * rr, cc[1] + Math.sin(a0) * rr], [cc[0] + Math.cos(a1) * rr, cc[1] + Math.sin(a1) * rr]]); }
  decs[1].lines = [...cl, ...ringL, ...(H ? [[[0.17, 0.5], [0.83, 0.5]], [[0.5, 0.17], [0.5, 0.83]]] : [])]; decs[1].lineMat = flat(V("steel"));
  const sel = H ? pts : [pts[1], pts[3], pts[5], pts[6]];
  sel.forEach((p, i) => decs.push(D(star(p[0], p[1], H ? (i % 3 ? 0.032 : 0.048) : 0.06, H ? (i % 3 ? 0.015 : 0.022) : 0.027), "gold")));
  if (H) for (let i = 0; i < 14; i++) decs.push(D(circ(0.14 + hash(i) * 0.72, 0.14 + hash(i + 5) * 0.72, 0.008, 5), "cream"));
  parts.push(slab(rect(0, 0, 1, 1), 0, 0.075, "woodDark", decs, { }));
  if (H) {
    // the rare finish: a brass liner round the chart, brass corner studs and a plate
    parts.push(sheet(0.0795, [D(rect(0.075, 0.075, 0.925, 0.085), "brass"), D(rect(0.075, 0.915, 0.925, 0.925), "brass"), D(rect(0.075, 0.085, 0.085, 0.915), "brass"), D(rect(0.915, 0.085, 0.925, 0.915), "brass")]));
    for (const [x, z] of [[0.035, 0.035], [0.965, 0.035], [0.035, 0.965], [0.965, 0.965]]) parts.push(solid(prism(circ(x, z, 0.022, 8), 0.075, 0.03, "brass")));
    parts.push(boxB(0.38, 0.075, 0.015, 0.62, 0.092, 0.058, "brass", {}));
  } else for (const [x, z] of [[0.04, 0.04], [0.96, 0.96]]) parts.push(boxB(x - 0.025, 0.075, z - 0.025, x + 0.025, 0.1, z + 0.025, "brass"));
  return G(parts, "stars");
}

/* ======================================================================
   5. THE HANGING FERN (standard): a half pot against the wall on three ropes, fronds spilling over. */
function frond(x0, z0, dir, up, drop, wd, y, mat, H, seed) {
  const p0 = [x0, z0], p1 = [x0 + dir * up * 0.9, z0 + up], p2 = [p1[0] + dir * drop * 0.9, p1[1] - drop];
  const q = (t) => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];
  const m = H ? 9 : 6, L = [], R = [], ln = [];
  for (let i = 0; i <= m; i++) {
    const t = i / m, c = q(t), c2 = q(Math.min(1, t + 0.02)), c1 = q(Math.max(0, t - 0.02)), dx = c2[0] - c1[0], dz = c2[1] - c1[1], l = Math.hypot(dx, dz) || 1;
    const w = wd * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1)) * (1 - 0.3 * t), nx = -dz / l, nz = dx / l;
    L.push([c[0] + nx * w, c[1] + nz * w]); R.unshift([c[0] - nx * w, c[1] - nz * w]);
    if (H && i % 1 === 0 && i > 0 && i < m) ln.push([[c[0] + nx * w * 0.9, c[1] + nz * w * 0.9], [c[0] - nx * w * 0.9, c[1] - nz * w * 0.9]]);
  }
  return { y, d: D([...L, ...R], mat, H ? { lines: ln, lineMat: tri("pine") } : {}) };
}
function fernBuild(o) {
  const H = !!o.hero, cx = 0.5, zt = 0.44, zb = 0.12, rt = 0.19, rb = 0.12, m = H ? 9 : 6, parts = [];
  parts.push(hook(cx, 1.22));
  // three ropes in the wall's plane
  parts.push(sheet(0.03, [D(seg([cx, 1.2], [cx - rt * 0.97, zt], 0.016), "rope"), D(seg([cx, 1.2], [cx + rt * 0.97, zt], 0.016), "rope"), D(seg([cx, 1.2], [cx, zt + 0.02], 0.016), "rope")]));
  // the pot: a half frustum, its flat side on the wall
  const pot = [], P = (r, th, z) => [cx + Math.cos(th) * r, Math.sin(th) * r, z];
  for (let i = 0; i < m; i++) {
    const t0 = (Math.PI * i) / m, t1 = (Math.PI * (i + 1)) / m, mid = (t0 + t1) / 2, k = 0.07 / 0.32;
    pot.push({ pts: [P(rb, t0, zb), P(rb, t1, zb), P(rt - 0.015, t1, zt - 0.06), P(rt - 0.015, t0, zt - 0.06)], n: [Math.cos(mid), Math.sin(mid), k], mat: "clay" });
    pot.push({ pts: [P(rt, t0, zt - 0.06), P(rt, t1, zt - 0.06), P(rt, t1, zt), P(rt, t0, zt)], n: [Math.cos(mid), Math.sin(mid), 0], mat: "clay" });
  }
  pot.push({ pts: Array.from({ length: m + 1 }, (_, i) => P(rt - 0.01, (Math.PI * i) / m, zt - 0.001)), n: [0, 0, 1], mat: "dirt" });
  if (H) pot.push({ pts: [P(rt, 0.4, zt - 0.06), P(rt, 0.4, zt - 0.06)], n: [0, 0, 1], mat: "clay" });
  parts.push(solid(pot.filter((p) => p.pts.length > 2)));
  // the fronds, back to front
  const fr = [[-1, 0.3, 0.38, 0.1, 0.05, "pine"], [1, 0.32, 0.4, 0.1, 0.05, "pine"], [-1, 0.5, 0.2, 0.1, 0.1, "leaf"], [1, 0.52, 0.22, 0.1, 0.1, "leaf"], [0, 0.55, 0.0, 0.12, 0.14, "leaf"], [-1, 0.22, 0.5, 0.09, 0.17, "leaf"], [1, 0.25, 0.5, 0.09, 0.17, "leaf"]];
  const sel = H ? fr : fr.filter((_, i) => i !== 5 && i !== 6);
  const items = sel.map(([dir, up, drop, wd, y, mat], i) => frond(cx + dir * 0.06, zt - 0.01, dir || (i % 2 ? 1 : -1) * 0.3, up, drop, wd, y, mat, H, i));
  for (const f of items.sort((a, b) => a.y - b.y)) parts.push(sheet(f.y, [f.d]));
  return G(parts, "fern");
}

/* ======================================================================
   6. THE SHIP'S WHEEL (unique, the finest): a turned wooden wheel, eight spokes, eight handles with
   brass tips, a brass hub, studs on the rim and a rope turk's head on the top spoke. */
function wheelBuild(o) {
  const H = !!o.hero, c = 0.75, nR = H ? 40 : 14, parts = [];
  const rO = 0.5, rI = 0.4, yw = 0.06, tw = 0.07;
  parts.push(solid(ringPolys(c, c, rI, rO, yw, tw, "leather", nR, H ? {} : { noInner: true })));
  parts.push(solid(ringPolys(c, c, rO, rO + 0.045, yw - 0.005, tw + 0.01, "iron", nR, H ? { noInner: true } : { noInner: true })));
  if (H) {
    parts.push(solid(ringPolys(c, c, rI - 0.014, rI, yw, tw, "brass", nR, { noOuter: true })));
    // a carved band on the rim's face, in the darker wood, with a stud between every handle
    { const arc = (r, i0, i1) => Array.from({ length: i1 - i0 + 1 }, (_, i) => { const t = ((i0 + i) * 2 * Math.PI) / nR; return [c + Math.cos(t) * r, c + Math.sin(t) * r]; }); parts.push(sheet(yw + tw + 0.004, [[0, nR / 2], [nR / 2, nR]].map(([i0, i1]) => D([...arc(0.465, i0, i1), ...arc(0.435, i0, i1).reverse()], "woodDark")))); }
    for (let i = 0; i < 8; i++) { const a = rad(i * 45 + 22.5); parts.push(solid(prism(circ(c + Math.cos(a) * 0.45, c + Math.sin(a) * 0.45, 0.014, 6), yw + tw + 0.004, 0.012, "brass"))); }
  }
  // spokes, handles and their brass tips
  const spokes = [], handles = [], tips = [];
  for (let i = 0; i < 8; i++) {
    const a = rad(i * 45 + 90), dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx, P = (r, w) => [c + dx * r + px * w, c + dz * r + pz * w];
    const hubR = H ? 0.17 : 0.16;
    spokes.push([P(hubR, 0.034), P(rI - 0.012, 0.022), P(rI - 0.012, -0.022), P(hubR, -0.034)]);
    handles.push([P(rO + 0.04, 0.03), P(rO + 0.17, 0.022), P(rO + 0.17, -0.022), P(rO + 0.04, -0.03)]);
    if (H) {
      // turned swells on the spoke, a ferrule, then the handle's knob
      const mid = (hubR + rI) / 2;
      tips.push(solid(prism([P(mid - 0.045, 0.028), P(mid, 0.044), P(mid + 0.045, 0.028), P(mid + 0.045, -0.028), P(mid, -0.044), P(mid - 0.045, -0.028)], yw + 0.004, 0.056, "leather")));
      tips.push(solid(prism(circ(c + dx * (rO + 0.2), c + dz * (rO + 0.2), 0.034, 10), yw + 0.01, 0.05, "brass")));
      tips.push(solid(prism([P(rO + 0.016, 0.034), P(rO + 0.05, 0.03), P(rO + 0.05, -0.03), P(rO + 0.016, -0.034)], yw + 0.0, 0.05, "brass")));
    } else tips.push(D(circ(c + dx * (rO + 0.19), c + dz * (rO + 0.19), 0.045, 6), "brass"));
  }
  if (H) {
    parts.push(...handles.map((q) => solid(prism(q, yw + 0.01, 0.05, "iron"))));
    parts.push(...spokes.map((q) => solid(prism(q, yw + 0.005, 0.06, "leather"))));
    parts.push(...tips);
  } else {
    parts.push(sheet(yw + 0.05, [...spokes.map((q) => D(q, "leather")), ...handles.map((q) => D(q, "iron")), ...tips]));
  }
  // the hub: a brass drum on a short shaft, a boss and, on it, a star
  parts.push(solid(prism(circ(c, c, 0.06, 10), 0, 0.06, "iron")));
  parts.push(solid(prism(circ(c, c, 0.18, H ? 24 : 12), yw - 0.01, 0.1, "brass")));
  const hubTop = yw - 0.01 + 0.1;
  if (H) {
    parts.push(solid(ringPolys(c, c, 0.075, 0.145, hubTop, 0.012, "brass-lo", 24, { noInner: true })));
    parts.push(solid(prism(circ(c, c, 0.075, 16), hubTop, 0.03, "brass")));
    parts.push(sheet(hubTop + 0.034, [D(star(c, c, 0.055, 0.024), "gold")]));
    // the king spoke's turk's head: a rope band on the top spoke
    parts.push(sheet(yw + 0.0645, [D(rrect(c, c + 0.275, 0.1, 0.05, 0), "rope", { lines: [[[c - 0.045, c + 0.255], [c - 0.045, c + 0.295]], [[c - 0.015, c + 0.255], [c - 0.015, c + 0.295]], [[c + 0.015, c + 0.255], [c + 0.015, c + 0.295]], [[c + 0.045, c + 0.255], [c + 0.045, c + 0.295]]], lineMat: tri("rope") })]));
  } else parts.push(solid(prism(circ(c, c, 0.09, 10), hubTop, 0.025, "gold")));
  return G(parts, "wheel");
}

/* ======================================================================
   7. THE FRAMED KEY CAP (rare): the site's own G key, paper and ink, in a dark frame with a glass front. */
function keycapBuild(o) {
  const H = !!o.hero, parts = [];
  const decs = [D(rect(0.1, 0.1, 0.9, 0.9), "cream")];
  if (H) decs.push(D(rect(0.1, 0.86, 0.9, 0.9), SHADE), D(rect(0.1, 0.1, 0.14, 0.86), SHADE));
  parts.push(slab(rect(0, 0, 1, 1), 0, 0.075, "woodDark", decs));
  if (H) parts.push(sheet(0.0825, [D(rect(0.085, 0.085, 0.915, 0.1), "brass"), D(rect(0.085, 0.9, 0.915, 0.915), "brass"), D(rect(0.085, 0.1, 0.1, 0.9), "brass"), D(rect(0.9, 0.1, 0.915, 0.9), "brass")]));
  // the cap: a short frustum, four sloped sides and a top, in the paper's tones
  const yb = 0.09, yt = 0.185, B = [0.22, 0.3, 0.78, 0.84], T = [0.28, 0.35, 0.72, 0.79], cap = [];
  const Q = (x, z, y) => [x, y, z];
  const sd = (p, q, n) => cap.push({ pts: [Q(...p, yb), Q(...q, yb), Q(...[q[0] + (T[0] - B[0]) * (q[0] < 0.5 ? 1 : -1) * (q[0] === p[0] ? 0 : 1), 0], yt)], n, mat: "steel" });
  void sd;
  const cw = B[2] - B[0], ch = B[3] - B[1], ins = 0.06, rise = yt - yb;
  cap.push({ pts: [Q(B[2], B[1], yb), Q(B[2], B[3], yb), Q(T[2], T[3], yt), Q(T[2], T[1], yt)], n: [rise, ins, 0], mat: "steel" });
  cap.push({ pts: [Q(B[0], B[1], yb), Q(B[0], B[3], yb), Q(T[0], T[3], yt), Q(T[0], T[1], yt)], n: [-rise, ins, 0], mat: "steel" });
  cap.push({ pts: [Q(B[0], B[3], yb), Q(B[2], B[3], yb), Q(T[2], T[3], yt), Q(T[0], T[3], yt)], n: [0, ins, rise], mat: "steel" });
  cap.push({ pts: [Q(B[0], B[1], yb), Q(B[2], B[1], yb), Q(T[2], T[1], yt), Q(T[0], T[1], yt)], n: [0, ins, -rise], mat: "steel" });
  void cw; void ch;
  cap.push({ pts: [Q(T[0], T[1], yt), Q(T[2], T[1], yt), Q(T[2], T[3], yt), Q(T[0], T[3], yt)], n: FRONT, mat: tri("paper") });
  const cz = (T[1] + T[3]) / 2, cxx = (T[0] + T[2]) / 2;
  if (H) cap.push({ pts: circ(cxx, cz, 0.0, 3).map(([x, z]) => Q(x, z, yt)), n: FRONT, mat: tri("paper") });
  cap.push({ pts: gGlyph(cxx, cz, 0.108).map(([x, z]) => Q(x, z, yt + 0.003)), n: FRONT, mat: INK });
  parts.push(solid(cap.filter((p) => new Set(p.pts.map((q) => q.join())).size > 2)));
  // the brass plate under the cap
  parts.push(boxB(0.36, 0.09, 0.14, 0.64, 0.105, 0.2, "brass"));
  if (H) parts.push(sheet(0.108, [D(rect(0.4, 0.165, 0.6, 0.172), "brass-lo"), D(rect(0.43, 0.145, 0.57, 0.152), "brass-lo")].map((d) => ({ ...d, mat: flat(V("brass-lo")) }))));
  // the glass: a translucent band across the front
  parts.push(sheet(0.192, [D([[0.02, 0.62], [0.2, 0.98], [0.34, 0.98], [0.02, 0.34]], SHEEN)].concat(H ? [D([[0.4, 0.98], [0.48, 0.98], [0.98, 0.34], [0.98, 0.22]], SHEEN)] : [])));
  return G(parts, "keycap");
}

/* ======================================================================
   8. THE WALL CALENDAR (standard): a picture over a month, spiral-bound, a red day. */
function calendarBuild(o) {
  const H = !!o.hero, parts = [];
  parts.push(nail(0.4, 1.02));
  parts.push(boxB(0.05, 0, 0, 0.8, 0.02, 0.96, "page"));
  const decs = [D(rect(0, 0.6, 0.75, 0.96), "moss"), D([[0, 0.6], [0.14, 0.78], [0.3, 0.66], [0.44, 0.84], [0.6, 0.7], [0.75, 0.8], [0.75, 0.6]], "leaf"), D(rect(0, 0.58, 0.75, 0.6), "iron")];
  if (H) decs.push(D(circ(0.58, 0.88, 0.04, 8), "lit"));
  const cells = [], gl = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
    const x0 = 0.055 + c * 0.108, z0 = 0.44 - r * 0.115;
    if (r === 2 && c === 3) decs.push(D(rect(x0 - 0.005, z0 - 0.005, x0 + 0.07, z0 + 0.065), "red"));
    else if (H) cells.push(D(rect(x0, z0, x0 + 0.06, z0 + 0.055), flat(V("stone"))));
  }
  if (!H) for (let r = 0; r < 4; r++) gl.push([[0.04, 0.49 - r * 0.115], [0.71, 0.49 - r * 0.115]]);
  if (!H) for (let c = 0; c < 7; c++) gl.push([[0.045 + c * 0.108, 0.04], [0.045 + c * 0.108, 0.49]]);
  decs.push(...cells);
  const front = slab(rect(0, 0, 0.75, 0.96), 0.02, 0.03, "page", decs, { lines: gl.length ? gl : undefined, lineMat: flat(V("text-line")) });
  parts.push(front);
  // the spiral: iron rings across the top
  for (let i = 0; i < (H ? 8 : 5); i++) { const x = H ? 0.07 + i * 0.1 : 0.08 + i * 0.15; parts.push(boxB(x - 0.014, 0.012, 0.93, x + 0.014, 0.075, 1.0, "iron")); }
  return G(parts, "calendar");
}

/* ======================================================================
   9. THE NOTICE BOARD (standard): cork in a dark frame, four notes, red pins. */
function noticeBuild(o) {
  const H = !!o.hero, parts = [];
  const decs = [D(rect(0.08, 0.08, 1.22, 0.92), "cork")];
  if (H) decs.push(D(rect(0.08, 0.88, 1.22, 0.92), SHADE), D(rect(0.08, 0.08, 0.11, 0.88), SHADE));
  if (H) for (let i = 0; i < 30; i++) decs.push(D(circ(0.1 + hash(i) * 1.1, 0.1 + hash(i + 40) * 0.8, 0.008 + hash(i + 80) * 0.006, 5), flat(V("cork-lo"))));
  parts.push(slab(rect(0, 0, 1.3, 1), 0, 0.075, "woodDark", decs));
  const notes = [[0.3, 0.7, 0.28, 0.3, "page", -4], [0.8, 0.74, 0.33, 0.27, "lit", 3], [0.34, 0.33, 0.3, 0.3, "glass", 2], [0.92, 0.32, 0.27, 0.32, "page", -3]];
  if (H) parts.push(sheet(0.0795, notes.map(([x, z, w, h, , r]) => D(rrect(x + 0.02, z - 0.02, w, h, r), SHADE))));
  notes.forEach(([x, z, w, h, m, r], i) => {
    const lines = [], q = rrect(x, z, w, h, r), ang = rad(r), c = Math.cos(ang), s = Math.sin(ang);
    if (H) for (let k = 0; k < 4; k++) { const zz = -h / 2 + 0.07 + k * 0.05, ww = k === 3 ? 0.55 : 0.8; const A = [-w * 0.4, zz], B = [-w * 0.4 + w * ww, zz]; lines.push([[x + A[0] * c - A[1] * s, z + A[0] * s + A[1] * c], [x + B[0] * c - B[1] * s, z + B[0] * s + B[1] * c]]); }
    else { const A = [-w * 0.35, -0.02], B = [w * 0.3, -0.02]; lines.push([[x + A[0] * c - A[1] * s, z + A[0] * s + A[1] * c], [x + B[0] * c - B[1] * s, z + B[0] * s + B[1] * c]]); }
    parts.push(solid(prism(q, 0.081, H ? 0.012 : 0.01, m, { lines, lineMat: flat(V("text-line")) })));
    const pin = [x - (h / 2 - 0.045) * s, z + (h / 2 - 0.045) * c];
    parts.push(solid(prism(circ(pin[0], pin[1], H ? 0.026 : 0.032, 8), 0.093, 0.022, "red")));
    void i;
  });
  return G(parts, "notice");
}

/* ======================================================================
   10. THE MAP (standard): parchment on two rods, folds, an island, a red dashed route, a red star. */
function mapBuild(o) {
  const H = !!o.hero, parts = [];
  const W = 1.3, z0 = 0.08, z1 = 0.9, edge = (zz, up, seed) => { const out = []; const n = 9; for (let i = 0; i <= n; i++) out.push([0.05 + (W - 0.1) * (i / n), zz + (up ? 1 : -1) * (hash(seed + i) * 0.02)]); return out; };
  const outline = [...edge(z0, false, 3), ...edge(z1, true, 13).reverse()];
  const sheetD = [D(outline, "cream")];
  // the folds: every other strip lit, the others shaded, translucent
  const nf = 4, fw = (W - 0.1) / nf;
  for (let i = 0; i < nf; i++) if (i % 2) sheetD.push(D(rect(0.05 + i * fw, z0, 0.05 + (i + 1) * fw, z1), SHADE));
  const island = [[0.2, 0.55], [0.3, 0.68], [0.46, 0.66], [0.52, 0.6], [0.6, 0.62], [0.64, 0.52], [0.56, 0.4], [0.44, 0.34], [0.34, 0.36], [0.26, 0.42], [0.18, 0.46]];
  const isl = [[0.78, 0.6], [0.86, 0.7], [0.97, 0.66], [1.02, 0.56], [0.94, 0.46], [0.84, 0.48]];
  sheetD.push(D(island, "leaf"), D(isl, "leaf"));
  if (H) sheetD.push(D([[0.3, 0.6], [0.38, 0.64], [0.44, 0.58], [0.36, 0.5]], "pine"), D([[0.9, 0.58], [0.95, 0.6], [0.93, 0.52]], "pine"));
  // a river and the route
  sheetD.push(...cordQuads([[0.44, 0.34], [0.5, 0.26], [0.46, 0.2], [0.55, 0.14]], H ? 0.02 : 0.03, "water"));
  const route = [[0.4, 0.5], [0.58, 0.5], [0.74, 0.58], [0.88, 0.56]], dashes = [];
  for (let i = 0; i < route.length - 1; i++) { const a = route[i], b = route[i + 1], n = H ? 5 : 3; for (let k = 0; k < n; k++) dashes.push(D(seg([a[0] + (b[0] - a[0]) * (k / n), a[1] + (b[1] - a[1]) * (k / n)], [a[0] + (b[0] - a[0]) * ((k + 0.55) / n), a[1] + (b[1] - a[1]) * ((k + 0.55) / n)], 0.022), "red")); }
  sheetD.push(...dashes, D(star(0.96, 0.62, 0.075, 0.032), "red"));
  if (H) {
    // a compass rose in the corner, the sea's name in ruled lines, and the waves
    sheetD.push(D(star(1.12, 0.22, 0.09, 0.025, 4), "iron"), D(star(1.12, 0.22, 0.05, 0.02, 4, 0), "brass"));
    for (const [x, zz] of [[0.2, 0.24], [0.7, 0.3], [0.85, 0.18], [0.3, 0.14]]) sheetD.push(D(seg([x, zz], [x + 0.1, zz], 0.014), "water"), D(seg([x + 0.03, zz - 0.035], [x + 0.13, zz - 0.035], 0.012), "water"));
  }
  parts.push(slab(outline, 0.03, 0.02, "cream", sheetD.slice(1)));
  // the rods
  for (const zz of [z1 - 0.01, z0 - 0.045]) parts.push(boxB(0.0, 0.0, zz, 1.3 + 0.0, 0.07, zz + 0.055, "wood"), boxB(-0.03, 0.0, zz - 0.012, 0.0, 0.08, zz + 0.067, "woodDark"), boxB(1.3, 0.0, zz - 0.012, 1.33, 0.08, zz + 0.067, "woodDark"));
  parts.push(boxB(0.62, 0.0, z1 + 0.04, 0.68, 0.03, z1 + 0.12, "rope"));
  void H;
  return G(parts, "map");
}

/* ======================================================================
   11. THE PAPEL PICADO BANNER (rare): five tissue flags, cut-out medallions, a fringe, on a string. */
const PIC_COLORS = ["rose", "blue", "water", "marigold", "red"];
/* A flag with cut-outs is one path of several outlines filled evenodd: the flag and its holes share a marker fill (the color's
   own var, with a harmless fallback), the kit merges the neighbours into one path, and the render wrapper adds fill-rule="evenodd".
   The kit could do this itself: a poly with a holes list. */
const cutMat = (m) => ["hi", "", "lo"].map((t) => `var(--vb-${m}${t ? "-" + t : ""},var(--vb-${m}-cut))`);
function picadoBuild(o) {
  const H = !!o.hero, a = [0.05, 0.72], b = [1.45, 0.72], parts = [];
  parts.push(hook(a[0], a[1]), hook(b[0], b[1]));
  parts.push(sheet(0.035, cordQuads([a, b], 0.016, "rope")));
  const fl = [];
  PIC_COLORS.forEach((m, i) => {
    const cx = 0.25 + i * 0.25, hw = 0.105, top = 0.715, bot = 0.4, teeth = H ? 5 : 3;
    const outer = [[cx - hw, top], [cx + hw, top]];
    for (let k = 0; k <= teeth; k++) { const x = cx + hw - (2 * hw * k) / teeth; outer.push([x, bot + (k % 2 === 0 ? 0 : 0.035)]); }
    outer.push([cx - hw, bot + 0.02]);
    const holes = [];
    if (H) {
      holes.push(circ(cx, 0.56, 0.032, 10));
      for (const s of [-1, 1]) holes.push(rect(cx + s * 0.062 - 0.012, 0.5, cx + s * 0.062 + 0.012, 0.6));
      holes.push([[cx - 0.015, 0.65], [cx, 0.67], [cx + 0.015, 0.65], [cx, 0.63]]);
      for (const s of [-1, 1]) holes.push([[cx + s * 0.07 - 0.012, 0.44], [cx + s * 0.07, 0.465], [cx + s * 0.07 + 0.012, 0.44]]);
    } else holes.push(circ(cx, 0.56, 0.03, 7));
    fl.push({ m, outer, holes, cx });
  });
  parts.push(...fl.map((f) => leafOf([decal({ pts: f.outer, mat: cutMat(f.m) }, 0.05), ...f.holes.map((h) => decal({ pts: h, mat: cutMat(f.m) }, 0.05))])));
  // the header band folded over the string, a darker line
  parts.push(sheet(0.0525, fl.map((f) => D(rect(f.cx - 0.105, 0.69, f.cx + 0.105, 0.715), SHADE))));
  if (H) parts.push(sheet(0.0545, fl.map((f) => D(rect(f.cx - 0.105, 0.455, f.cx + 0.105, 0.47), SHEEN))));
  return G(parts, "picado");
}

/* ======================================================================
   12. THE LUCKY KNOT (rare): a red cord, a gold bead, a woven knot, a tassel with a gold collar. */
function knotBuild(o) {
  const H = !!o.hero, parts = [], cx = 0.25, kz = 0.75, L = 0.165, wd = 0.1, offs = [-0.1, 0, 0.1];
  parts.push(hook(cx, 1.17));
  parts.push(sheet(0.03, [D(seg([cx, 1.16], [cx, 0.99], 0.03), "red")]));
  parts.push(solid(prism(circ(cx, 0.95, 0.045, 10), 0.0, 0.07, "gold")));
  // the knot: three thick cords one way woven with three the other, at 45 degrees; a cord is a prism with chamfered ends
  const bar = (off, ang, y0, t, len = L, a = 0) => {
    const q = rad(ang), dx = Math.cos(q), dz = Math.sin(q), px = -dz, pz = dx, mx = cx + px * off + dx * a, mz = kz + pz * off + dz * a, c = wd * 0.3, h = wd / 2;
    const P = (u, v) => [mx + dx * u + px * v, mz + dz * u + pz * v];
    return prism([P(-len + c, -h), P(len - c, -h), P(len, -h + c), P(len, h - c), P(len - c, h), P(-len + c, h), P(-len, h - c), P(-len, -h + c)], y0, t, "red", H ? { lines: [[P(-len * 0.6, 0), P(len * 0.6, 0)]], lineMat: tri("red") } : {});
  };
  for (const f of offs) parts.push(solid(bar(f, 45, 0.03, 0.035)));
  for (const f of offs) parts.push(solid(bar(f, -45, 0.065, 0.035)));
  // the weave: at every other crossing the first cord is carried over the second, a short piece of it
  offs.forEach((i, ii) => offs.forEach((j, jj) => { if ((ii + jj) % 2) parts.push(solid(bar(i, 45, 0.1, 0.03, wd * 0.6, j))); }));
  // the collar, the cord and the tassel
  const cz = 0.4;
  parts.push(sheet(0.03, [D(seg([cx, kz - 0.17], [cx, cz + 0.1], 0.03), "red")]));
  parts.push(solid(prism(rect(cx - 0.06, cz + 0.03, cx + 0.06, cz + 0.12), 0.0, 0.07, "gold")));
  const ts = H ? 5 : 4, tas = [];
  for (let i = 0; i < ts; i++) { const u = i / (ts - 1) - 0.5, x = cx + u * 0.2; tas.push(D([[cx + u * 0.07 - 0.024, cz + 0.03], [cx + u * 0.07 + 0.024, cz + 0.03], [x + 0.03, 0.0], [x - 0.03, 0.0]], "red")); }
  parts.push(sheet(0.034, tas));
  parts.push(solid(prism(rect(cx - 0.075, cz - 0.03, cx + 0.075, cz - 0.005), 0.0, 0.075, "gold")));
  return G(parts, "knot");
}

/* ======================================================================
   THE WINDOW THINGS. The room's window: x 0 to 1.2, z 1.0 to 2.2, frame 0.09 wide, sill at z 1.09 standing 0.07 into the room. */
const bandMat = (o) => o.band || "red";
/* 13. Curtains (standard): a brass rod, two panels in the bandana's color, gathered by tie-backs. */
function curtainsBuild(o) {
  const H = !!o.hero, mat = bandMat(o), parts = [];
  parts.push(boxB(0.0, 0.1, 2.145, 1.2, 0.125, 2.175, "brass"));
  for (const x of [0.04, 1.16]) parts.push(solid(prism(circ(x, 2.16, 0.036, H ? 8 : 6), 0.095, 0.06, "brass")));
  for (const x of [0.12, 1.08]) parts.push(boxB(x - 0.015, 0.0, 2.14, x + 0.015, 0.11, 2.18, "iron"));
  const zs = [2.13, 1.92, 1.7, 1.52, 1.4, 1.22, 1.12], ws = [0.5, 0.5, 0.42, 0.26, 0.26, 0.42, 0.48];
  const nf = H ? 6 : 4, side = (s) => {
    const strips = [];
    for (let i = 0; i < nf; i++) {
      const u0 = i / nf, u1 = (i + 1) / nf, y0 = i % 2 ? 0.145 : 0.075, y1 = (i + 1) % 2 ? 0.145 : 0.075;
      const X = (u, z) => { const k = zs.indexOf(z), w = ws[k]; return s > 0 ? 1.2 - w * u : w * u; };
      const L = zs.map((z) => [X(u0, z), y0, z]), R = zs.map((z) => [X(u1, z), y1, z]).reverse();
      const pts = [...L, ...R], up = (s > 0 ? -1 : 1) * (y1 - y0);
      strips.push({ pts, n: [up > 0 ? -1 : 1, 1, 0].map((v, k) => (k === 0 ? v * (Math.abs(up) / 0.06) : v)), mat: tri(mat) });
    }
    // the tie-back: a brass band across the gathered waist, on the front
    const tw = ws[3] + 0.02;
    strips.push({ pts: [[s > 0 ? 1.2 - tw : 0, 0.15, 1.47], [s > 0 ? 1.2 : tw, 0.15, 1.47], [s > 0 ? 1.2 : tw, 0.15, 1.53], [s > 0 ? 1.2 - tw : 0, 0.15, 1.53]], n: FRONT, mat: "brass" });
    return strips;
  };
  const L = side(-1), R = side(1);
  parts.push(solid(L), solid(R));
  if (H) {
    // hems and the header's pleat shadows
    for (const s of [-1, 1]) parts.push(sheet(0.1475, [D(s > 0 ? rect(0.8, 1.12, 1.2, 1.145) : rect(0, 1.12, 0.4, 1.145), SHADE), D(s > 0 ? rect(0.8, 2.08, 1.2, 2.13) : rect(0, 2.08, 0.4, 2.13), SHADE)]));
  }
  return G(parts, "curtains");
}
/* 14. Shutters (standard): two louvered leaves hinged on the window's outer frame, open flat against the wall on either side,
   the same in every view. A leaf is 0.55 wide and 1.0 high; the hinge side (iron straps) is the side by the window. */
function shutterLeaf(H, hingeRight) {
  const parts = [], x0 = 0.0, x1 = 0.55, z0 = 1.1, z1 = 2.1;
  parts.push(boxB(x0, 0.0, z0, x1, 0.05, z1, "pine", H ? {} : { courses: Array.from({ length: 9 }, (_, i) => z0 + 0.1 * (i + 1)), lineMat: "pine" }));
  if (H) {
    for (let z = z0 + 0.1; z < z1 - 0.08; z += 0.088) parts.push(boxB(x0 + 0.06, 0.05, z, x1 - 0.06, 0.068, z + 0.036, "pine"));
    parts.push(boxB(x0, 0.05, z0, x0 + 0.05, 0.07, z1, "olive"), boxB(x1 - 0.05, 0.05, z0, x1, 0.07, z1, "olive"), boxB(x0 + 0.05, 0.05, z0, x1 - 0.05, 0.07, z0 + 0.06, "olive"), boxB(x0 + 0.05, 0.05, z1 - 0.06, x1 - 0.05, 0.07, z1, "olive"));
    parts.push(boxB(x0 + 0.05, 0.05, 1.58, x1 - 0.05, 0.07, 1.64, "olive"));
  }
  const hx = hingeRight ? [x1 - 0.22, x1] : [x0, x0 + 0.22];
  for (const z of [1.28, 1.92]) parts.push(boxB(hx[0], 0.05, z, hx[1], 0.062, z + 0.04, "iron"));
  const lx = hingeRight ? x0 + 0.04 : x1 - 0.08;
  parts.push(boxB(lx, 0.07, 1.55, lx + 0.035, 0.088, 1.66, "iron"));
  return G(parts, "leaf");
}
function shuttersBuild(o) {
  const H = !!o.hero;
  // the left leaf lies against the wall beside the window (x -0.57 to -0.02), the right leaf on the other side (1.22 to 1.77)
  return G([move(shutterLeaf(H, true), -0.57, 0, 0), move(shutterLeaf(H, false), 1.22, 0, 0)], "shutters");
}
/* 15. The window box (standard): a wooden planter on the sill, flowers in red, gold and rose. */
function boxWinBuild(o) {
  const H = !!o.hero, parts = [], x0 = 0.1, x1 = 1.1, z0 = 1.09, z1 = 1.31;
  parts.push(boxB(x0, -0.04, z0, x1, 0.16, z1, "wood", { boards: 0.25, lineMat: "wood" }));
  parts.push(boxB(x0 - 0.015, -0.04, z1 - 0.045, x1 + 0.015, 0.175, z1, "woodDark"));
  parts.push(boxB(x0 + 0.03, -0.02, z1, x1 - 0.03, 0.14, z1 + 0.012, "dirt"));
  const bl = [], fl = [];
  const sprigs = [[0.2, 22], [0.38, -14], [0.58, 12], [0.76, -22], [0.94, 16]];
  const gy = [0.03, 0.09, 0.05, 0.1, 0.06];
  sprigs.forEach(([x, a], i) => {
    const q = rad(a), L = 0.22 + (i % 2) * 0.05, w = 0.04, tip = [x + Math.sin(q) * L, z1 + Math.cos(q) * L], mid = [x + Math.sin(q) * L * 0.5, z1 + Math.cos(q) * L * 0.5], px = Math.cos(q) * w, pz = -Math.sin(q) * w;
    bl.push({ y: gy[i], d: D([[x, z1], [mid[0] + px, mid[1] + pz], tip, [mid[0] - px, mid[1] - pz]], i % 2 ? "pine" : "leaf") });
    if (H) bl.push({ y: gy[i] + 0.003, d: D([[x - 0.012, z1], [x + 0.012, z1], [tip[0] * 0.5 + x * 0.5, tip[1] * 0.5 + z1 * 0.5]], "pine") });
  });
  const fls = [[0.28, 0.5, "red"], [0.5, 0.55, "gold"], [0.66, 0.46, "rose"], [0.84, 0.52, "red"], [0.42, 0.42, "rose"], [0.9, 0.42, "gold"]];
  (H ? fls : fls.filter((_, i) => i < 4)).forEach(([x, z, m], i) => { const zz = z1 + z * 0.55, y = gy[i % 5] + 0.012; fl.push({ y, d: D(star(x, zz, H ? 0.062 : 0.07, 0.034), m) }); if (H) fl.push({ y: y + 0.003, d: D(circ(x, zz, 0.016, 6), "gold") }); });
  for (const e of [...bl, ...fl].sort((a, b) => a.y - b.y)) parts.push(sheet(e.y, [e.d]));
  if (H) parts.push(sheet(0.1605, [D(rect(x0 + 0.04, z0 + 0.02, x1 - 0.04, z0 + 0.027), "wood-lo".replace("wood-lo", "woodDark"))]));
  return G(parts, "winbox");
}
/* a bracket on the wall above the window's middle: an iron arm that reaches into the room */
const bracket = (x, len = 0.26) => G([boxB(x - 0.02, 0.0, 2.1, x + 0.02, len, 2.14, "iron"), boxB(x - 0.02, 0.0, 2.04, x + 0.02, 0.03, 2.1, "iron"), boxB(x - 0.01, 0.03, 2.06, x + 0.01, len * 0.6, 2.1, "iron")]);
/* the little wooden drop at the chime's heart and the glass jar of the roses are lathe forms */
const BOB = [[0, 0.1], [0.03, 0.096], [0.052, 0.074], [0.056, 0.044], [0.04, 0.014], [0.0, 0.0]];
const JAR = [[0.0, 0.3], [0.05, 0.3], [0.05, 0.285], [0.06, 0.27], [0.1, 0.245], [0.11, 0.2], [0.11, 0.05], [0.1, 0.015], [0.07, 0.0]];
/* 16. The wind chime (standard) */
function chimeBuild(o) {
  const H = !!o.hero, parts = [], cx = 0.6, cy = 0.24;
  parts.push(bracket(cx, cy));
  parts.push(boxB(cx - 0.006, cy - 0.006, 1.97, cx + 0.006, cy + 0.006, 2.1, "rope"));
  parts.push(cyl(cx, cy, 1.935, 0.13, 0.038, "wood"));
  const lens = [0.5, 0.42, 0.46, 0.36, 0.4];
  lens.forEach((L, i) => { const a = rad(90 + i * 72), x = cx + Math.cos(a) * 0.085, y = cy + Math.sin(a) * 0.085; parts.push(cyl(x, y, 1.935 - L, H ? 0.021 : 0.024, L, "steel")); if (H) parts.push(boxB(x - 0.004, y - 0.004, 1.925, x + 0.004, y + 0.004, 1.935, "rope")); });
  parts.push(boxB(cx - 0.005, cy - 0.005, 1.55, cx + 0.005, cy + 0.005, 1.935, "rope"));
  o.lat.push({ cx, cy, z: 1.45, prof: BOB, mat: "wood" });
  parts.push(boxB(cx - 0.05, cy - 0.012, 1.3, cx + 0.05, cy + 0.012, 1.4, "wood"));
  if (H) { parts.push(boxB(cx - 0.004, cy - 0.004, 1.4, cx + 0.004, cy + 0.004, 1.45, "rope")); parts.push(solid(prism(circ(cx, 1.935 + 0.0, 0.01, 4), cy, 0.01, "brass").slice(0, 0))); parts.push(cyl(cx, cy, 1.972, 0.04, 0.012, "brass")); }
  return G(parts, "chime");
}
/* 17. The bird feeder (rare): a glass seed house under a shingled roof, a tray, a songbird. */
function feederBuild(o) {
  const H = !!o.hero, parts = [], cx = 0.62, cy = 0.22, x0 = cx - 0.2, x1 = cx + 0.2, y0 = cy - 0.15, y1 = cy + 0.15;
  parts.push(bracket(cx, cy));
  parts.push(boxB(cx - 0.007, cy - 0.007, 1.9, cx + 0.007, cy + 0.007, 2.1, "rope"));
  // the roof, with courses
  const roof = gableRoof(x0 - 0.03, y0 - 0.03, 1.8, x1 - x0 + 0.06, y1 - y0 + 0.06, 0.13, "clay", "x");
  const [r0, r1] = roof.polys, hs = (y1 - y0 + 0.06) / 2, h = 0.13, nc = H ? 4 : 2;
  for (const [p, ys, sgn] of [[r0, y0 - 0.03, 1], [r1, y1 + 0.03, -1]]) { const ln = []; for (let k = 1; k < nc; k++) { const u = k / nc; ln.push([[x0 - 0.03, ys + sgn * hs * u, 1.8 + h * u], [x1 + 0.03, ys + sgn * hs * u, 1.8 + h * u]]); } p.lines = ln; p.lineMat = "clay"; }
  parts.push(roof);
  if (H) parts.push(cyl(cx, cy, 1.93, 0.016, 0.03, "brass"));
  // the hopper: four posts and glass between, seed in the lower third
  for (const [x, y] of [[x0 + 0.01, y0 + 0.01], [x1 - 0.01, y0 + 0.01], [x0 + 0.01, y1 - 0.01], [x1 - 0.01, y1 - 0.01]]) parts.push(boxB(x - 0.014, y - 0.014, 1.74, x + 0.014, y + 0.014, 1.8, "woodDark"));
  parts.push(boxB(x0 + 0.02, y0 + 0.02, 1.745, x1 - 0.02, y1 - 0.02, 1.79, "glass"));
  parts.push(boxB(x0 + 0.025, y0 + 0.025, 1.745, x1 - 0.025, y1 - 0.025, 1.765, "straw"));
  if (H) parts.push(sheet(y1 - 0.02 + 0.002, [D(rect(x0 + 0.04, 1.775, x0 + 0.12, 1.786), SHEEN)]));
  // the tray and the perch
  parts.push(boxB(cx - 0.25, cy - 0.2, 1.715, cx + 0.25, cy + 0.2, 1.74, "wood"));
  parts.push(boxB(cx - 0.25, cy + 0.2, 1.715, cx + 0.25, cy + 0.215, 1.755, "woodDark"));
  // the songbird, in the ink, on the tray's front edge
  const bx = cx + 0.12, by = cy + 0.17, bz = 1.74, ink = tri("ink");
  parts.push(box(bx - 0.045, by - 0.02, bz, 0.09, 0.05, 0.06, ink));
  parts.push(box(bx - 0.06, by - 0.015, bz + 0.035, 0.03, 0.03, 0.05, ink));
  parts.push(box(bx + 0.03, by - 0.016, bz + 0.05, 0.045, 0.036, 0.04, ink));
  parts.push(box(bx + 0.074, by - 0.008, bz + 0.058, 0.02, 0.016, 0.014, "marigold"));
  if (H) parts.push(box(bx - 0.02, by + 0.03, bz + 0.015, 0.05, 0.004, 0.03, tri("paper")));
  return G(parts, "feeder");
}
/* 18. Party lights (rare): three swags of bulbs across the head of the window, each with its glow. */
function partyBuild(o) {
  const H = !!o.hero, parts = [], ys = 0.08, anchors = [0.04, 0.42, 0.8, 1.16], bulbMats = ["gold", "rose", "water", "lit"], glow = [], wires = [], bulbs = [];
  let k = 0;
  for (let s = 0; s < 3; s++) {
    const a = [anchors[s], 2.12], b = [anchors[s + 1], 2.12], n = H ? 10 : 4, pts = Array.from({ length: n + 1 }, (_, i) => sagPt(a, b, 0.16, i / n));
    wires.push(...cordQuads(pts, H ? 0.012 : 0.016, "iron"));
    for (const u of (H ? [0.22, 0.5, 0.78] : [0.3, 0.7])) { const [x, z] = sagPt(a, b, 0.16, u), m = bulbMats[k++ % 4]; bulbs.push({ x, z, m }); if (H) glow.push(D(circ(x, z - 0.075, 0.1, 14), GLOW)); }
  }
  for (const x of (H ? anchors : [anchors[0], anchors[3]])) parts.push(boxB(x - 0.015, 0.0, 2.1, x + 0.015, 0.075, 2.14, "iron"));
  if (H) parts.push(sheet(ys - 0.01, glow));
  parts.push(sheet(ys, wires));
  for (const { x, z, m } of bulbs) { if (H) parts.push(boxB(x - 0.014, ys - 0.014, z - 0.03, x + 0.014, ys + 0.014, z, "iron")); parts.push(cyl(x, ys, z - 0.095, H ? 0.032 : 0.036, 0.07, m)); if (H) parts.push(cyl(x, ys, z - 0.105, 0.012, 0.012, "brass")); }
  return G(parts, "party");
}
/* 19. Roses in a jar (standard): three roses in a glass jar standing on the sill. */
function rosesBuild(o) {
  const H = !!o.hero, parts = [], cx = 0.6, cy = 0.05, jz = 1.09;
  const heads = [[cx - 0.07, cy - 0.015, 1.64], [cx + 0.0, cy + 0.03, 1.74], [cx + 0.08, cy - 0.01, 1.58]];
  o.lat.push({ cx, cy, z: jz, prof: JAR, mat: "glass" });
  heads.forEach(([x, y, z], i) => {
    parts.push(boxB(x - 0.011, y - 0.011, jz + 0.26, x + 0.011, y + 0.011, z, "pine"));
    if (H) parts.push(cyl(x, y, z - 0.012, 0.03, 0.024, "pine"));
    parts.push(cyl(x, y, z, 0.07, 0.04, "rose"));
    parts.push(cyl(x, y, z + 0.04, 0.045, 0.04, "rose"));
    if (H) parts.push(cyl(x, y, z + 0.08, 0.03, 0.034, "rose"));
    if (H) parts.push(cyl(x, y, z + 0.104, 0.014, 0.018, "rose"));
    void i;
  });
  const lv = [[cx - 0.07, 1.34, -1, "pine"], [cx + 0.0, 1.42, 1, "leaf"], [cx + 0.08, 1.38, 1, "pine"], [cx - 0.07, 1.48, 1, "leaf"]], items = [];
  (H ? lv : lv.slice(0, 3)).forEach(([x, z, dir, m], i) => { const L = 0.15, w = 0.034, tip = [x + dir * L, z + L * 0.55], mid = [x + dir * L * 0.5, z + L * 0.2]; items.push(D([[x, z], [mid[0], mid[1] + w], tip, [mid[0], mid[1] - w]], m)); void i; });
  parts.push(sheet(cy + 0.075, items));
  return G(parts, "roses");
}

/* ======================================================================
   The specs. */
const WALL_Z = (h) => Math.round((1.7 - h / 2) * 100) / 100;
const mk = (id, name, grade, flatId, w, d, h, hang, build, ex = {}) => ({
  id, name, grade, flat: flatId || id, w, d, h, hang, build, ...ex,
  fp: (rot = 0) => (rot & 1 ? [d, w] : [w, d]),
  draw: (x, y, rot = 0, o = {}) => assemble({ id, w, d, hang, build, lathe: !!ex.lathe }, o, rot, x, y),
});
/* Lathe forms (a little wooden drop, a glass jar) are round, so they are built after the turn, in the world, for the
   camera's view, as the bell is in hero.mjs. latheOf swaps the bell's brass for the thing's own material. */
function latheOf(wx, wy, z0, view, W, D, prof, mat) {
  const l = latheLeaf(wx, wy, z0, view, W, D, prof), p = l.polys;
  p[0].mat = tri(mat); p[1].mat = flat(`var(--vb-${mat}-hi,var(--vb-${mat}-hi))`); p[2].mat = flat(`var(--vb-${mat}-lo,var(--vb-${mat}-lo))`);
  return leafOf(p.slice(0, 3));
}
export function assemble(spec, o, rot, x, y) {
  const lat = [], built = spec.build({ ...o, lat });
  built.mount = [0, 1]; // it hangs on the wall behind it (local -y), so it casts there (kit.mjs)
  const placed = place(built, rot, spec.w, spec.d, x, y), dz = o.z ?? spec.hang;
  let out = lift(placed, dz);
  if (lat.length) {
    const [fw, fd] = rot & 1 ? [spec.d, spec.w] : [spec.w, spec.d];
    const ls = lat.map(({ cx, cy, z, prof, mat }) => { const [rx, ry] = rotVec(cx - spec.w / 2, cy - spec.d / 2, rot); return latheOf(x + fw / 2 + rx, y + fd / 2 + ry, dz + z, o.view || 0, o.W, o.D, prof, mat); });
    out = group([...out.items, ...ls], { id: spec.id }); out.mount = placed.mount;
  }
  return out;
}
const sp = (id, name, grade, w, d, h, build, ex) => mk(id, name, grade, id, w, d, h, WALL_Z(h), build, ex);
export const WALL_THINGS = {
  clock: sp("wall-clock", "Wall clock", "standard", 0.9, 0.12, 0.9, (o) => clockBuild(o, clockKit)),
  barometer: sp("wall-barometer", "Barometer", "rare", 0.62, 0.15, 1.34, barometerBuild),
  pennants: sp("wall-pennants", "Pennant string", "standard", 1.5, 0.08, 0.56, pennantsBuild),
  stars: sp("wall-stars", "Star chart", "rare", 1.0, 0.12, 1.0, starsBuild),
  fern: sp("wall-fern", "Hanging fern", "standard", 1.0, 0.2, 1.3, fernBuild),
  wheel: sp("wall-wheel", "Ship's wheel", "unique", 1.5, 0.2, 1.5, wheelBuild),
  keycap: sp("wall-keycap", "Framed key cap", "rare", 1.0, 0.2, 1.0, keycapBuild),
  calendar: sp("wall-calendar", "Wall calendar", "standard", 0.8, 0.075, 1.0, calendarBuild),
  notice: sp("wall-notice", "Notice board", "standard", 1.3, 0.12, 1.0, noticeBuild),
  map: sp("wall-map", "Map", "standard", 1.36, 0.1, 1.06, mapBuild),
  picado: sp("season-dead-picado", "Papel picado banner", "rare", 1.5, 0.07, 0.4 + 0.35, picadoBuild),
  nyClock: sp("season-newyear-clock", "Clock at midnight", "rare", 0.9, 0.12, 0.9, (o) => clockBuild(o, nyKit)),
  knot: sp("season-lunar-knot", "Lucky knot", "rare", 0.52, 0.14, 1.2, knotBuild),
};
/* a window thing is built in the window's own frame (z absolute), so it hangs at 0 */
const wsp = (id, name, grade, build, ex) => mk(id, name, grade, id, 1.2, 0.45, 1.2, 0, build, { window: true, ...ex });
export const WINDOW_THINGS = {
  curtains: wsp("win-curtains", "Curtains", "standard", curtainsBuild),
  shutters: wsp("win-shutters", "Shutters", "standard", shuttersBuild, { wide: true }),
  box: wsp("win-box", "Window box", "standard", boxWinBuild),
  chime: wsp("win-chime", "Wind chime", "standard", chimeBuild, { lathe: true }),
  feeder: wsp("win-feeder", "Bird feeder", "rare", feederBuild),
  party: wsp("season-newyear-party", "Party lights", "rare", partyBuild),
  roses: wsp("season-valentine-roses", "Roses in a jar", "standard", rosesBuild, { lathe: true }),
};
export const ALL_THINGS = { ...WALL_THINGS, ...WINDOW_THINGS };
/* wide: a thing that lies on the wall beside the window (shutters) may reach 0.6 out on either side */
export const WINDOW_AREA = { x0: 0, x1: 1.2, z0: 1.0, z1: 2.2, ymin: -0.04, ymax: 0.45, wide: 0.6 };

/* ---- showing one thing alone ------------------------------------------------------------------- */
/* The scenery a standalone drawing needs: a piece of wall (a wall thing), or the wall with the window's frame, sill and glass. */
const WALL_MAT = "wood", WBOARD = { boards: 0.75, lineMat: WALL_MAT };
const TRIM = "woodDark", WIN_GLASS = ["var(--q-win-hi)", "var(--q-win)", "var(--q-win-lo)"];
function scenery(spec) {
  const out = [];
  if (!spec.window) {
    const z0 = spec.hang - 0.1, z1 = spec.hang + spec.h + 0.1;
    out.push(box(-0.12, -0.25, z0, spec.w + 0.24, 0.25, z1 - z0, WALL_MAT, WBOARD));
    return out;
  }
  const wx0 = -0.85, wx1 = 2.05, zb = 0.7, zt = 2.7, f = 0.09, mid = 0.125;
  out.push(box(wx0, -0.25, zb, -wx0, 0.25, zt - zb, WALL_MAT, WBOARD), box(1.2, -0.25, zb, wx1 - 1.2, 0.25, zt - zb, WALL_MAT, WBOARD));
  out.push(box(0, -0.25, zb, 1.2, 0.25, 1.0 - zb, WALL_MAT, WBOARD), box(0, -0.25, 2.2, 1.2, 0.25, zt - 2.2, WALL_MAT, WBOARD));
  const ob = (a0, a1, z0, z1, u0, u1, mat) => box(a0, -0.25 + u0, z0, a1 - a0, u1 - u0, z1 - z0, mat);
  out.push(ob(0, f, 1, 2.2, mid - 0.06, mid + 0.06, TRIM), ob(1.2 - f, 1.2, 1, 2.2, mid - 0.06, mid + 0.06, TRIM), ob(f, 1.2 - f, 2.2 - f, 2.2, mid - 0.06, mid + 0.06, TRIM));
  out.push(ob(f, 1.2 - f, 1, 1 + f, -0.07, 0.25 + 0.07, "wood"), ob(0.6 - 0.035, 0.6 + 0.035, 1 + f, 2.2 - f, mid - 0.04, mid + 0.04, TRIM), ob(f, 1.2 - f, 1 + f, 2.2 - f, mid - 0.02, mid + 0.02, WIN_GLASS));
  return out;
}
/* Is the thing's front toward the room in this view (the wall is behind it)? Views 0 and 3 for a thing on the north wall. */
export const faces = (view) => { const r = rotVec(0, 1, view); return r[0] > 0 || r[1] > 0; };
/* the kit's render, then the translucent overlays lose their outline */
export function render(scene, cam, o) {
  const r = heroRender(scene, cam, o);
  r.svg = r.svg.replace(/(fill="var\(--(?:vb-shadow|q-sheen|vb-glow)\)")\/>/g, '$1 stroke="none"/>').replace(/(fill="var\(--vb-[\w-]+,var\(--vb-[\w-]+-cut\)\)")\/>/g, '$1 fill-rule="evenodd"/>');
  r.bytes = Buffer.byteLength(r.svg);
  return r;
}
/* Draw a spec in a view. px: 0 for the room scale (S = 32), else the target size of the longer side at hero detail.
   o.wall: false leaves the piece of wall out (the bytes of the thing alone). */
export function show(spec, o = {}, view = 0, px = 0) {
  const hero = px > 0, W = spec.w, D = spec.d, withWall = o.wall !== false && faces(view);
  const mk2 = (S, sw, wall = withWall) => {
    const sol = assemble(spec, { ...o, hero, view, W, D }, 0, 0, 0), solids = wall ? [...scenery(spec), sol] : [sol];
    return render({ W, D, floor: [], ground: [], solids }, { view, S }, { sw });
  };
  let r = mk2(32, 1);
  if (hero) {
    const a0 = spec.window ? r : mk2(32, 1, false), k = Math.max(1, px * (spec.window ? 1.7 : 1) / Math.max(a0.w, a0.h));
    r = mk2(32 * k, k * 0.55);
    r.svg = r.svg.replace(/stroke-width="\.6"/g, `stroke-width="${Math.round(0.6 * k * 5.5) / 10}"`);
    r.bytes = Buffer.byteLength(r.svg);
  }
  return r;
}
export { place, group, move };
