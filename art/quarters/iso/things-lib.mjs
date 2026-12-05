/* The shared parts of the thing modules that came after D4 to D6 (things-gap.mjs, things-new.mjs,
   things-switch.mjs): small solids made from polygons with outward normals, the glow of a light, and the
   way one thing is shown alone.

   A thing is { id, name, grade, place, kind, w, d, h, build(o), states?, frames?, switch?, desc? } and builds in a
   local frame: x 0 to w, y 0 to d (the front is +y), z up from what it stands on (a wall thing: y 0 is the
   wall's face and it stands out to +y). build({ hero, on, frame }) returns a kit group. A light's `on` draws
   the lit part, its halo and its pool; a thing with `frames` takes o.frame (0 to frames - 1) and moves one
   part of itself by it.

   Every color is a kit material (a token name) or a kit variable: nothing is typed. Light is the kit's: top
   left, three tones, and the kit grounds anything marked with `shadow` (or `mount`, on a wall). */

import { box, cyl, revolve, slope, group, place, rotVec, render as kitRender } from "./kit.mjs";
export { box, cyl, revolve, slope, group, place, rotVec };

/* ---- colors ---------------------------------------------------------------------------------- */
export const V = (n) => `var(--vb-${n})`;
export const tri = (n) => [V(n + "-hi"), V(n), V(n + "-lo")];
export const flat = (c) => [c, c, c];
export const fl = (n) => flat(V(n));                 // a flat color from a token
export const hi = (n) => flat(V(n + "-hi"));         // its light tone, flat (a lit part: self-lit)
export const lo = (n) => flat(V(n + "-lo"));
export const GLOW = flat("var(--vb-glow)"), POOL = flat("var(--q-lamp-pool)");

/* ---- solids from polygons ------------------------------------------------------------------- */
let SEQ = 0;
const bbOf = (polys) => {
  const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (const p of polys) for (const [x, y, z] of p.pts) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], x); b[4] = Math.max(b[4], y); b[5] = Math.max(b[5], z); }
  return b;
};
export const leaf = (polys, o = {}) => ({ id: o.id || `t${++SEQ}`, polys, bb: bbOf(polys), layer: "solid", shadow: null, ...(o.glow ? { lightOnly: true } : {}), ...(o.free ? { free: true } : {}), ...(o.part ? { part: o.part } : {}) });
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const cen = (pts) => pts[0].map((_, i) => pts.reduce((s, p) => s + p[i], 0) / pts.length);
const newell = (pts) => {
  let n = [0, 0, 0];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; n = [n[0] + (a[1] - b[1]) * (a[2] + b[2]), n[1] + (a[2] - b[2]) * (a[0] + b[0]), n[2] + (a[0] - b[0]) * (a[1] + b[1])]; }
  return unit(n);
};
/* a face whose outward side is away from the interior point `inside` */
export function face(pts, mat, inside, extra = {}) {
  let n = newell(pts);
  if (dot(n, sub(cen(pts), inside)) < 0) n = n.map((v) => -v);
  return { pts, n, mat, ...extra };
}
/* a face with its outward side toward `hint` */
export function facing(pts, mat, hint, extra = {}) {
  let n = newell(pts);
  if (dot(n, hint) < 0) n = n.map((v) => -v);
  return { pts, n, mat, ...extra };
}
/* a flat sheet seen from both sides (the side turned away is dropped by the renderer) */
export const two = (pts, mat, hint = [0, 0, 1], extra = {}) => { const f = facing(pts, mat, hint, extra); return [f, { ...f, pts: [...pts].reverse(), n: f.n.map((v) => -v) }]; };

export const ngon = (cx, cy, r, n, a0 = 0, ry = r) => Array.from({ length: n }, (_, i) => { const a = a0 + (i * 2 * Math.PI) / n; return [cx + r * Math.cos(a), cy + ry * Math.sin(a)]; });
export const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/* a plan polygon (x, y) stood up from z0 by h, convex; the top is flat and faces up */
export function prismPlan(pts2, z0, h, mat, o = {}) {
  const c = cen(pts2.map(([x, y]) => [x, y, 0])), ins = [c[0], c[1], z0 + h / 2], P = [];
  for (let i = 0; i < pts2.length; i++) { const j = (i + 1) % pts2.length; P.push(face([[...pts2[i], z0], [...pts2[j], z0], [...pts2[j], z0 + h], [...pts2[i], z0 + h]], mat, ins)); }
  P.push({ pts: pts2.map(([x, y]) => [x, y, z0 + h]), n: [0, 0, 1], mat, ...(o.lines ? { lines: o.lines.map((l) => l.map(([x, y]) => [x, y, z0 + h])), lineMat: o.lineMat || mat } : {}) });
  return leaf(P, o);
}
/* a frustum from plan rings of n sides (r1 = 0 a cone) */
export function frust(cx, cy, z0, z1, r0, r1, n, mat, a0 = 0, o = {}) {
  const A = ngon(cx, cy, r0, n, a0), B = ngon(cx, cy, r1, n, a0), ins = [cx, cy, (z0 + z1) / 2], P = [];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; P.push(face(r1 > 1e-6 ? [[...A[i], z0], [...A[j], z0], [...B[j], z1], [...B[i], z1]] : [[...A[i], z0], [...A[j], z0], [cx, cy, z1]], mat, ins)); }
  if (r1 > 1e-6) P.push({ pts: B.map(([x, y]) => [x, y, z1]), n: [0, 0, 1], mat });
  return leaf(P, o);
}
/* a polygon in the (x, z) plane thickened along y from y0 to y0 + t; the front (+y) face first.
   o.lines: [[x, z], [x, z]] pairs on the front */
export function prismXZ(pts, y0, t, mat, o = {}) {
  const n = pts.length, y1 = y0 + t;
  let a2 = 0; for (let i = 0; i < n; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % n]; a2 += x0 * z1 - x1 * z0; }
  const sg = a2 > 0 ? 1 : -1;
  const fr = { pts: pts.map(([x, z]) => [x, y1, z]), n: [0, 1, 0], mat };
  if (o.lines) { fr.lines = o.lines.map((l) => l.map(([x, z]) => [x, y1, z])); fr.lineMat = o.lineMat || mat; }
  const P = [fr, { pts: pts.map(([x, z]) => [x, y0, z]), n: [0, -1, 0], mat }];
  for (let i = 0; i < n; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % n], ex = x1 - x0, ez = z1 - z0;
    if (Math.hypot(ex, ez) < 1e-6) continue;
    P.push({ pts: [[x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]], n: unit([ez * sg, 0, -ex * sg]), mat });
  }
  return leaf(P, o);
}
/* a polygon in the (y, z) plane thickened along x from x0 to x0 + t; the +x face first */
export function prismYZ(pts, x0, t, mat, o = {}) {
  const n = pts.length, x1 = x0 + t;
  let a2 = 0; for (let i = 0; i < n; i++) { const [y0, z0] = pts[i], [y1, z1] = pts[(i + 1) % n]; a2 += y0 * z1 - y1 * z0; }
  const sg = a2 > 0 ? 1 : -1;
  const fr = { pts: pts.map(([y, z]) => [x1, y, z]), n: [1, 0, 0], mat };
  if (o.lines) { fr.lines = o.lines.map((l) => l.map(([y, z]) => [x1, y, z])); fr.lineMat = o.lineMat || mat; }
  const P = [fr, { pts: pts.map(([y, z]) => [x0, y, z]), n: [-1, 0, 0], mat }];
  for (let i = 0; i < n; i++) {
    const [y0, z0] = pts[i], [y1, z1] = pts[(i + 1) % n], ey = y1 - y0, ez = z1 - z0;
    if (Math.hypot(ey, ez) < 1e-6) continue;
    P.push({ pts: [[x0, y0, z0], [x0, y1, z1], [x1, y1, z1], [x1, y0, z0]], n: unit([0, -ez * sg, ey * sg]), mat });
  }
  return leaf(P, o);
}
/* a thin rod between two points, a square section of half width h; tip: an end taper to a point */
export function rod(p0, p1, h, mat, o = {}) {
  const d = unit(sub(p1, p0)), s = Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], u = unit(crs(d, s)), v = unit(crs(d, u));
  const ring = (p, k = 1) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => p.map((c, i) => c + k * h * (a * u[i] + b * v[i])));
  const A = ring(p0), B = ring(p1), mid = cen([p0, p1]), P = [];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; P.push(face([A[i], A[j], B[j], B[i]], mat, mid)); }
  if (o.tip) { const ap = p1.map((c, i) => c + d[i] * o.tip); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; P.push(face([B[i], B[j], ap], o.tipMat || mat, mid)); } }
  else P.push(face([B[0], B[1], B[2], B[3]], mat, mid));
  if (o.cap) P.push(face([A[0], A[1], A[2], A[3]], mat, mid));
  return leaf(P, o);
}
/* an annulus in the (x, z) plane at depth y0, thickness t: a wheel, a ring, a frame. Front and back faces in n
   sectors, the outer rim and the inner rim shaded by where they face. */
export function annulusXZ(cx, cz, r0, r1, y0, t, mat, n = 16, o = {}) {
  const y1 = y0 + t, a0 = o.a0 || 0, A = (r, a, y) => [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r], P = [];
  for (let i = 0; i < n; i++) {
    const a = a0 + (i * 2 * Math.PI) / n, b = a0 + ((i + 1) * 2 * Math.PI) / n, m = (a + b) / 2, c = Math.cos(m), s = Math.sin(m);
    P.push({ pts: [A(r0, a, y1), A(r1, a, y1), A(r1, b, y1), A(r0, b, y1)], n: [0, 1, 0], mat });
    P.push({ pts: [A(r0, a, y0), A(r0, b, y0), A(r1, b, y0), A(r1, a, y0)], n: [0, -1, 0], mat });
    if (!o.noOuter) P.push({ pts: [A(r1, a, y0), A(r1, b, y0), A(r1, b, y1), A(r1, a, y1)], n: [c, 0, s], mat: o.outerMat || mat });
    if (!o.noInner) P.push({ pts: [A(r0, a, y0), A(r0, a, y1), A(r0, b, y1), A(r0, b, y0)], n: [-c, 0, -s], mat });
  }
  return leaf(P, o);
}
/* a ball of radius r centered at (cx, cy, cz): a solid of revolution of the kit, three tones round */
export function ball(cx, cy, cz, r, mat, o = {}) {
  const prof = [[0, r], [r * 0.5, r * 0.87], [r * 0.87, r * 0.5], [r, 0], [r * 0.87, -r * 0.5], [r * 0.5, -r * 0.87], [0, -r]];
  return revolve(cx, cy, cz - r, prof.map(([a, b]) => [a, b + r]), mat, { n: o.n || 10, id: o.id });
}
/* a flat plan disc (a plate, a pad) at height z, thin: a cylinder of the kit */
export const disc = (cx, cy, z, r, h, mat) => cyl(cx, cy, z, r, h, mat);

/* ---- transforms of a leaf made of polys ------------------------------------------------------ */
export function xf(s, pf, nf = (n) => n) {
  if (s.items) { const g = group(s.items.map((i) => xf(i, pf, nf)), { id: s.id }); g.layer = s.layer; g.shadow = s.shadow; if (s.mount) g.mount = s.mount; return g; }
  if (s.cyl) throw new Error("xf: a cyl cannot be turned");
  const polys = s.polys.map((p) => ({ ...p, pts: p.pts.map(pf), n: nf(p.n), ...(p.lines ? { lines: p.lines.map((l) => l.map(pf)) } : {}) }));
  return { ...s, polys, bb: bbOf(polys) };
}
/* turn about the vertical axis through (cx, cy) by `ang` radians (positive: from +x toward +y) */
export function turnZ(s, cx, cy, ang) {
  const c = Math.cos(ang), n = Math.sin(ang);
  return xf(s, ([x, y, z]) => [cx + (x - cx) * c - (y - cy) * n, cy + (x - cx) * n + (y - cy) * c, z], ([x, y, z]) => [x * c - y * n, x * n + y * c, z]);
}
/* tip about the y axis through (px, pz): positive lifts +x */
export function tipX(s, px, pz, ang) {
  const c = Math.cos(ang), n = Math.sin(ang);
  return xf(s, ([x, y, z]) => [px + (x - px) * c - (z - pz) * n, y, pz + (x - px) * n + (z - pz) * c], ([x, y, z]) => [x * c - z * n, y, x * n + z * c]);
}
/* tip about the x axis through (py, pz): positive lifts +y */
export function tipY(s, py, pz, ang) {
  const c = Math.cos(ang), n = Math.sin(ang);
  return xf(s, ([x, y, z]) => [x, py + (y - py) * c - (z - pz) * n, pz + (y - py) * n + (z - pz) * c], ([x, y, z]) => [x, y * c - z * n, y * n + z * c]);
}
export const shift = (s, dx, dy, dz = 0) => xf(s, ([x, y, z]) => [x + dx, y + dy, z + dz]);

/* ---- light ------------------------------------------------------------------------------------ */
/* A pool of warm light on a flat surface at height z: two nested ellipses of the kit's lamp-pool color, so the
   middle is warmer than the edge. It casts nothing (kit.mjs: glow). */
export function pool(cx, cy, z, rx, ry = rx * 0.8, o = {}) {
  rx *= 0.72; ry *= 0.72; // a soft pool that stays on the surface and leaves the thing clear
  const p = (k) => ({ pts: ngon(cx, cy, rx * k, 14, 0, ry * k).map(([x, y]) => [x, y, z]), n: [0, 0, 1], mat: POOL, glow: true });
  return leaf([p(1), p(0.6)], { id: o.id || "pool", glow: true });
}
/* the same on a wall (a plane with normal +y at depth y; ellipse in (x, z)) */
export function wallPool(cx, cz, y, rx, rz = rx, o = {}) {
  rx *= 0.6; rz *= 0.6;
  const p = (k) => ({ pts: ngon(cx, cz, rx * k, 14, 0, rz * k).map(([x, z]) => [x, y, z]), n: [0, 1, 0], mat: POOL, glow: true });
  return leaf([p(1), p(0.6)], { id: o.id || "pool", glow: true });
}
/* A halo round a flame or a bulb at (cx, cy, cz): two soft discs standing in front of the thing (x-z at y = Y, y-z at x = X),
   drawn after what they light. */
export function halo(cx, cz, Y, cy, X, r, o = {}) {
  const sheet = (pts, n, mat) => two(pts, mat, n).map((p) => ({ ...p, glow: true }));
  const xz = ngon(cx, cz, r * 0.65, 14).map(([x, z]) => [x, Y, z]), yz = ngon(cy, cz, r * 0.65, 14).map(([y, z]) => [X, y, z]);
  return [leaf(sheet(xz, [0, 1, 0], GLOW), { id: "halo-a", glow: true }), leaf(sheet(yz, [1, 0, 0], GLOW), { id: "halo-b", glow: true })];
}
/* a flame: two crossing teardrop sheets, one flat color each, facing every way */
export function flame(cx, cy, z, h, w, outer = "marigold", inner = "lit") {
  const tear = (k) => [[0, 0], [0.5 * w * k, 0.22 * h * k], [0.46 * w * k, 0.55 * h * k], [0, h * k], [-0.46 * w * k, 0.55 * h * k], [-0.5 * w * k, 0.22 * h * k]];
  const mk = (k, mat, dz) => {
    const q = tear(k), xz = q.map(([u, v]) => [cx + u, cy, z + dz + v]), yz = q.map(([u, v]) => [cx, cy + u, z + dz + v]);
    return [{ pts: xz, n: [0, 1, 0], mat }, { pts: [...xz].reverse(), n: [0, -1, 0], mat }, { pts: yz, n: [1, 0, 0], mat }, { pts: [...yz].reverse(), n: [-1, 0, 0], mat }];
  };
  return leaf([...mk(1, fl(outer), 0), ...mk(0.55, fl(inner), 0.012 * h / 0.05)], { id: "flame" });
}

/* ---- a thing ----------------------------------------------------------------------------------- */
/* kind: floor | desk | wall | roof | yard (stands on the ground outside) | hang (hangs by its own hook).
   o.shadow: true grounds it (contact and cast), `mount` hangs it on a wall. */
export function G(items, id, o = {}) {
  const g = group(items.flat(3).filter(Boolean), { id });
  if (o.mount) g.mount = [0, 1]; else if (o.shadow !== false) g.shadow = true;
  return g;
}
export function mkThing(spec) {
  const { id, w, d, kind } = spec;
  const build = (o = {}) => spec.build({ hero: false, on: false, frame: 0, ...o });
  return {
    ...spec, build,
    fp: (rot = 0) => (rot & 1 ? [d, w] : [w, d]),
    draw: (x, y, rot = 0, o = {}) => { const g = place(build(o), rot, w, d, x, y); return o.z ? shiftGroup(g, o.z) : g; },
    scene: kind,
  };
}
/* lift a solid (cylinders too) by dz */
export function shiftGroup(s, dz) {
  if (s.items) { const g = group(s.items.map((i) => shiftGroup(i, dz)), { id: s.id }); g.layer = s.layer; g.shadow = s.shadow; if (s.mount) g.mount = s.mount; return g; }
  if (s.cyl) { const c = { ...s.cyl, z: s.cyl.z + dz }; return { ...s, cyl: c, bb: [s.bb[0], s.bb[1], s.bb[2] + dz, s.bb[3], s.bb[4], s.bb[5] + dz] }; }
  return xf(s, ([x, y, z]) => [x, y, z + dz]);
}

/* what a thing alone stands on */
function scenery(spec, view) {
  const { w, d, kind } = spec;
  if (kind === "desk") return [box(-0.04, -0.04, -0.03, w + 0.08, d + 0.08, 0.03, "wood")];
  if (kind === "roof") return [box(-0.12, -0.12, -0.07, w + 0.24, d + 0.24, 0.07, "clay", { courses: [-0.035] })];
  if (kind === "wall") {
    const r = rotVec(0, 1, view);
    if (!(r[0] > 0 || r[1] > 0)) return [];
    const z0 = (spec.hang || 0) - 0.1, z1 = (spec.hang || 0) + spec.h + 0.1;
    return [box(-0.12, -0.25, z0, w + 0.24, 0.25, z1 - z0, "wood", { boards: 0.75, lineMat: "wood" })];
  }
  return [];
}
/* Draw a thing in a view. px: 0 for the room scale (S = 32), else the target size of the longer side at hero detail. */
export function showThing(spec, o = {}, view = 0, px = 0) {
  /* a wall thing is seen from the room side: views 1 and 2 would show the back of its wall, so they show the two room-side views (3 and 0) */
  if ((spec.kind === "wall" || spec.kind === "window") && (view === 1 || view === 2)) view = view === 1 ? 3 : 0;
  if (spec.show) return spec.show(o, view, px);
  const hero = px > 0, W = spec.w, D = spec.d;
  const mk = (S, sw, wall = true) => {
    const sol0 = place(spec.build({ ...o, hero, view }), 0, W, D, 0, 0), sol = spec.kind === "wall" && spec.hang ? shiftGroup(sol0, spec.hang) : sol0;
    const solids = [...(wall ? scenery(spec, view) : []), sol];
    const r = kitRender({ W, D, floor: [], ground: spec.flat ? [sol] : [], solids: spec.flat ? solids.filter((s) => s !== sol) : solids }, { view, S }, { sw });
    r.svg = r.svg.replace(/(fill="var\(--(?:vb-glow|q-lamp-pool|vb-shadow)\)")\/>/g, '$1 stroke="none"/>');
    r.body = r.svg; r.bytes = Buffer.byteLength(r.svg);
    return r;
  };
  let r = mk(32, spec.kind === "desk" ? 0.6 : 1);
  if (hero) {
    const a0 = spec.kind === "wall" ? mk(32, 1, false) : r, k = Math.max(1, px / Math.max(a0.w, a0.h));
    r = mk(32 * k, spec.kind === "desk" ? 1.3 : k);
  }
  return r;
}
export const walk = (s, f) => { if (s.items) s.items.forEach((i) => walk(i, f)); else f(s); };
