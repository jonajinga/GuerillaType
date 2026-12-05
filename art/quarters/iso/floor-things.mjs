/* The floor things of the isometric quarters (design batch D6): 21 things that stand or lie on the floor.

   Each is { id, name, w, d, h, footprint: [w, d], build(o), fp(rot), draw(x, y, rot, o) } like hero.mjs:
   w is along world x and d along world y at rot 0, the front is local +y, and draw(x, y, rot) puts the
   min corner of the turned footprint at x, y. A footprint is in floor squares. build({ hero }) is the
   full-detail version (192 px); without hero it is the room-scale version (S = 32), under 6 KB.

   Three things here go beyond the kit and are local to this module (said in the report):
   1. Lathe forms (pots, balloons, a pumpkin, a pipe, fruit) are DEFERRED: lathe() makes a marker leaf at
      the form's axis, place() turns it with the thing, and resolve(solid, view, W, D) turns every marker
      into the real silhouette for the camera (as hero.mjs latheLeaf does, but for any material). Call
      resolve() on a placed thing before it goes into a scene; show() does it for a lone thing.
   2. A cluster is one leaf whose faces are sorted back to front at resolve() time, for foliage, so a
      leaf, a trunk and a bauble hide one another right in every view.
   3. Eight rug colors, taken from the bandana colors today's flat drawings use, as CSS variables
      --vb-rug-<color>(-hi|-lo): RUG_CSS gives them for both themes (the kit has no teal or purple). */

import { box, cyl, group, place, render as kitRender, rot as camRot, rotVec } from "./kit.mjs";
import { buildRoom } from "./room.mjs";
import { BANDANAS } from "../../../lib/og/picture.js";
import { bandTones, mix } from "../kit.mjs";

/* ---- the eight rug colors ------------------------------------------------------- */
export const RUG_IDS = BANDANAS.filter((b) => b.color).map((b) => b.id);
const rugHex = Object.fromEntries(BANDANAS.filter((b) => b.color).map((b) => [b.id, b.color]));
const cssBlock = (mode) => RUG_IDS.map((id) => { const t = bandTones(mode === "dark" ? mix(rugHex[id], "#000000", 0.16) : rugHex[id]); return `--vb-rug-${id}-hi:${t[0]};--vb-rug-${id}:${t[1]};--vb-rug-${id}-lo:${t[2]};`; }).join("");
export const RUG_CSS = `.ql,.qv{${cssBlock("light")}}.qd{${cssBlock("dark")}}`;

/* ---- small helpers -------------------------------------------------------------- */
let SEQ = 0;
const bbOf = (polys) => {
  const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (const p of polys) for (const [x, y, z] of p.pts) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], x); b[4] = Math.max(b[4], y); b[5] = Math.max(b[5], z); }
  return b;
};
const leafOf = (polys, o = {}) => ({ id: o.id || `f${++SEQ}`, polys, bb: bbOf(polys), layer: "solid", shadow: null, ...(o.cluster ? { cluster: true } : {}) });
const cluster = (polys) => leafOf(polys, { cluster: true });
const V = (n) => `var(--vb-${n})`;
const flat = (c) => [c, c, c];
const G = (items, id, shadow) => group(items.flat().filter(Boolean), { id, shadow });
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const RAD = Math.PI / 180;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const newell = (p) => {
  let x = 0, y = 0, z = 0;
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; x += (a[1] - b[1]) * (a[2] + b[2]); y += (a[2] - b[2]) * (a[0] + b[0]); z += (a[0] - b[0]) * (a[1] + b[1]); }
  return [x, y, z];
};
const unit = (n) => { const l = Math.hypot(...n) || 1; return n.map((v) => v / l); };
const facing = (pts, hint) => { let n = newell(pts); if (dot(n, hint) < 0) n = n.map((v) => -v); return unit(n); };
/* a flat sheet seen from both sides (the side turned away is dropped by the renderer) */
const two = (pts, mat, hint = [0, 0, 1], o = {}) => { const n = facing(pts, hint); return [{ pts, n, mat, ...o }, { pts, n: n.map((v) => -v), mat, ...o }]; };
/* a facet with a known outward side */
const facet = (pts, mat, hint, o = {}) => ({ pts, n: facing(pts, hint), mat, ...o });
const ell = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * 2 * Math.PI) * rx, cy + Math.sin((i / n) * 2 * Math.PI) * ry]);
const rsq = (cx, cy, hw, hd, c) => [[cx - hw + c, cy - hd], [cx + hw - c, cy - hd], [cx + hw, cy - hd + c], [cx + hw, cy + hd - c], [cx + hw - c, cy + hd], [cx - hw + c, cy + hd], [cx - hw, cy + hd - c], [cx - hw, cy - hd + c]];

/* A prism from a 2D outline. plane "xy": outline (x, y), rising from z = c[2] by t; "xz": outline (x, z)
   centered on y = c[1], thickness t along y; "yz": outline (y, z) centered on x = c[0], thickness along x.
   o.lines: polylines in outline units, drawn on the top cap (the s1 side). */
function extrude(pts, plane, c, t, mat, o = {}) {
  const n = pts.length; let a2 = 0;
  for (let i = 0; i < n; i++) { const [u0, v0] = pts[i], [u1, v1] = pts[(i + 1) % n]; a2 += u0 * v1 - u1 * v0; }
  const sg = a2 > 0 ? 1 : -1, s0 = plane === "xy" ? 0 : -t / 2, s1 = s0 + t;
  const P = (u, v, s) => (plane === "xz" ? [c[0] + u, c[1] + s, c[2] + v] : plane === "yz" ? [c[0] + s, c[1] + u, c[2] + v] : [c[0] + u, c[1] + v, c[2] + s]);
  const N = (nu, nv, ns) => (plane === "xz" ? [nu, ns, nv] : plane === "yz" ? [ns, nu, nv] : [nu, nv, ns]);
  const top = { pts: pts.map(([u, v]) => P(u, v, s1)), n: N(0, 0, 1), mat };
  if (o.lines) { top.lines = o.lines.map((l) => l.map(([u, v]) => P(u, v, s1))); top.lineMat = o.lineMat || mat; }
  const polys = [top];
  if (o.bottom) polys.push({ pts: pts.map(([u, v]) => P(u, v, s0)), n: N(0, 0, -1), mat });
  for (let i = 0; i < n; i++) {
    const [u0, v0] = pts[i], [u1, v1] = pts[(i + 1) % n], du = u1 - u0, dv = v1 - v0;
    if (!du && !dv) continue;
    const nn = unit([dv * sg, -du * sg, 0]);
    polys.push({ pts: [P(u0, v0, s0), P(u1, v1, s0), P(u1, v1, s1), P(u0, v0, s1)], n: N(nn[0], nn[1], 0), mat });
  }
  return polys;
}
const X = (pts, plane, c, t, mat, o) => leafOf(extrude(pts, plane, c, t, mat, o));

/* A square rod from a to b, thickness t0 at a and t1 at b. */
function strut(a, b, t0, t1, mat) {
  const d = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
  const hv = Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const u = unit(cr(d, hv)), v = cr(d, u);
  const C = (p, t, su, sv) => [p[0] + (u[0] * su + v[0] * sv) * t / 2, p[1] + (u[1] * su + v[1] * sv) * t / 2, p[2] + (u[2] * su + v[2] * sv) * t / 2];
  const cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]], polys = [];
  for (let i = 0; i < 4; i++) {
    const [s0, r0] = cs[i], [s1, r1] = cs[(i + 1) % 4], mid = [(s0 + s1) / 2, (r0 + r1) / 2];
    const nn = unit([u[0] * mid[0] + v[0] * mid[1], u[1] * mid[0] + v[1] * mid[1], u[2] * mid[0] + v[2] * mid[1]]);
    polys.push({ pts: [C(a, t0, s0, r0), C(a, t0, s1, r1), C(b, t1, s1, r1), C(b, t1, s0, r0)], n: nn, mat });
  }
  polys.push({ pts: cs.map(([s, r]) => C(b, t1, s, r)), n: d, mat });
  return polys;
}

/* A leaf blade: base point, yaw (about z, from +x) and pitch (up from level) in degrees, length, width,
   droop (how far the tip falls), segments; V-folded along the midrib so its two halves take two tones. */
function blade(base, yaw, pitch, len, wid, droop, mat, o = {}) {
  const segs = o.segs || 2, fold = o.fold ?? 0.3, ser = !!o.serrate;
  const cy = Math.cos(yaw * RAD), sy = Math.sin(yaw * RAD), cp = Math.cos(pitch * RAD), sp = Math.sin(pitch * RAD);
  const S = (t) => [base[0] + cy * cp * len * t, base[1] + sy * cp * len * t, base[2] + len * (sp * t - droop * t * t)];
  const E = (i, s) => {
    const t = i / segs; let w = (wid / 2) * Math.sin(Math.PI * Math.pow(t, 0.75));
    if (ser && i % 2 === 1) w *= 0.6;
    const c = S(t);
    return [c[0] - sy * s * w, c[1] + cy * s * w, c[2] - fold * w];
  };
  const polys = [];
  for (const s of [1, -1]) for (let i = 0; i < segs; i++) polys.push(...two([S(i / segs), S((i + 1) / segs), E(i + 1, s), E(i, s)], mat));
  return polys;
}

/* ---- the lathe -------------------------------------------------------------------- */
const K = Math.SQRT1_2, N_VIEW = [[1, 1, 0], [1, -1, 0], [-1, -1, 0], [-1, 1, 0]];
const unrot = (x, y, view, W, D) => { switch (view & 3) { case 0: return [x, y]; case 1: return [y, D - x]; case 2: return [W - x, D - y]; default: return [W - y, x]; } };
const mark = (m, k) => { const n = m + (k ? "-" + k : ""); return `var(--vb-${n},var(--vb-${n}))`; };
const tri3 = (m) => [V(m + "-hi"), V(m), V(m + "-lo")];
/* a deferred lathe form: prof = [radius, height] pairs from the top down, axis (cx, cy), base height z */
export const lathe = (cx, cy, z, prof, mat, o = {}) => ({
  id: `l${++SEQ}`, polys: [{ pts: [[cx, cy, z], [o.hideBack ? o.hideBack[0] : cx, o.hideBack ? o.hideBack[1] : cy, z], [cx, cy, z]], n: [0, 0, -1], mat: "iron" }], bb: [cx, cy, z, cx, cy, z], layer: "solid", shadow: null,
  lathe: { prof, mat, o, r: Math.max(...prof.map((q) => q[0])) },
});
/* ball: a sphere of radius r with its centre at z + r (a fruit, a bauble) */
const ballProf = (r) => [[0, 2 * r], [0.5 * r, 1.93 * r], [0.87 * r, 1.5 * r], [r, r], [0.87 * r, 0.5 * r], [0.5 * r, 0.07 * r], [0.2 * r, 0]];
export function latheLeaf(wx, wy, z0, view, W, D, prof, mat, o = {}) {
  const [ax, ay] = camRot(wx, wy, view, W, D), nW = N_VIEW[view & 3], ins = o.ins ?? 0.016;
  const pt = (du, z) => { const [x, y] = unrot(ax + du, ay - du, view, W, D); return [x, y, z0 + z]; };
  const lipZ = prof[prof.length - 1][1], lipR = prof[prof.length - 1][0];
  const band = (f0, f1, inset) => {
    const pts = [], rr = (r) => Math.max(0, r - inset);
    for (const [r, z] of prof) pts.push(pt(K * rr(r) * f0, z));
    for (let k = 0; k <= 6; k++) { const f = f0 + (f1 - f0) * k / 6; pts.push(pt(K * rr(lipR) * f, lipZ - K * rr(lipR) * Math.sqrt(Math.max(0, 1 - f * f)))); }
    for (let i = prof.length - 1; i >= 0; i--) pts.push(pt(K * rr(prof[i][0]) * f1, prof[i][1]));
    return pts;
  };
  const [b0, b1, b2, b3] = o.bands || [-1, -0.3, 0.34, 1];
  const polys = [{ pts: band(-1, 1, 0), n: nW, mat: tri3(mat), tone: 1 }];
  polys.push({ pts: band(b0, b1, ins), n: nW, mat: flat(mark(mat, "hi")) }, { pts: band(b2, b3, ins), n: nW, mat: flat(mark(mat, "lo")) });
  if (o.extra) {
    /* ring(r, z): the front arc of a ring round the form, as points; at(u, z): a point in the plane, u in units of the radius */
    const ring = (r, z, f0 = -1, f1 = 1, n = 8) => Array.from({ length: n + 1 }, (_, k) => { const f = f0 + (f1 - f0) * k / n; return pt(K * r * f, z - K * r * Math.sqrt(Math.max(0, 1 - f * f))); });
    const at = (u, z) => pt(K * u, z);
    const lo = polys[2];
    for (const p of o.extra({ ring, at, mark, nW })) {
      if (p.lines && !p.pts) { lo.lines = [...(lo.lines || []), ...p.lines]; lo.lineMat = p.lineMat; if (p.lineRank) lo.lineRank = p.lineRank; } else polys.push({ n: nW, ...p });
    }
  }
  const l = leafOf(polys); l.latheR = Math.max(...prof.map((q) => q[0])); l.axis = [wx, wy];
  return l;
}
/* Turn every deferred lathe into its drawing for the camera view and sort every cluster back to front. */
export function resolve(s, view, W, D) {
  if (s.items) { const g = group(s.items.map((i) => resolve(i, view, W, D)).filter(Boolean), { id: s.id }); g.layer = s.layer; g.shadow = s.shadow; return g; }
  if (s.lathe) {
    const [x, y, z] = s.polys[0].pts[0];
    if (s.lathe.o.hideBack) { // a fruit on the far side of its crown is hidden by it: drop it for this view
      const [mx, my] = s.polys[0].pts[1], [ax, ay] = camRot(x, y, view, W, D), [bx, by] = camRot(mx, my, view, W, D);
      if (ax - bx + (ay - by) <= 0.02) return null;
    }
    return latheLeaf(x, y, z, view, W, D, s.lathe.prof, s.lathe.mat, s.lathe.o);
  }
  if (s.cluster) {
    const key = (p) => { let a = 0, b = 0, c = 0; for (const q of p.pts) { a += q[0]; b += q[1]; c += q[2]; } const n = p.pts.length, [rx, ry] = camRot(a / n, b / n, view, W, D); return rx + ry + c / n; };
    return { ...s, polys: s.polys.map((p) => [key(p), p]).sort((a, b) => a[0] - b[0]).map((a) => a[1]) };
  }
  return s;
}
/* the kit's render; the two inner lathe bands (and any marker-filled detail) lose their strokes */
export function render(scene, cam, o) {
  const r = kitRender(scene, cam, o);
  r.svg = r.svg.replace(/(fill="var\(--vb-([\w-]+),var\(--vb-\2\)\)")\/>/g, '$1 stroke="none"/>');
  r.body = r.svg; r.bytes = Buffer.byteLength(r.svg);
  return r;
}

/* ---- 1. the woven mat ------------------------------------------------------------- */
function wovenMat(o = {}) {
  const hero = !!o.hero, cx = 0.9, cy = 0.55, p = [];
  p.push(X(ell(cx, cy, 0.9, 0.55, 24), "xy", [0, 0, 0], 0.035, "straw"));
  p.push(X(ell(cx, cy, 0.76, 0.45, 24), "xy", [0, 0, 0.035], 0.008, "red"));
  const ln = [], step = hero ? 0.09 : 0.14;
  for (let x = cx - 0.6; x <= cx + 0.61; x += step) { const h = 0.34 * Math.sqrt(Math.max(0, 1 - ((x - cx) / 0.64) ** 2)); if (h > 0.03) ln.push([[x, cy - h], [x, cy + h]]); }
  if (hero) for (let y = cy - 0.3; y <= cy + 0.31; y += 0.1) { const h = 0.64 * Math.sqrt(Math.max(0, 1 - ((y - cy) / 0.37) ** 2)); ln.push([[cx - h * 0.98, y], [cx + h * 0.98, y]]); }
  p.push(X(ell(cx, cy, 0.64, 0.37, 24), "xy", [0, 0, 0.043], 0.008, "straw", { lines: ln, lineMat: "straw" }));
  if (hero) p.push(X(ell(cx, cy, 0.17, 0.1, 14), "xy", [0, 0, 0.051], 0.006, "red"));
  return G(p, "floor-mat");
}

/* ---- 2. the footlocker ------------------------------------------------------------ */
function footlocker(o = {}) {
  const hero = !!o.hero, w = 1.1, d = 0.72, p = [];
  p.push(box(0.03, 0.04, 0, 1.04, 0.6, 0.05, "woodDark")); // the foot rim
  p.push(box(0.03, 0.04, 0.05, 1.04, 0.6, 0.32, "olive", hero ? { boards: 0.26, lineMat: "olive" } : {}));
  p.push(box(0, 0, 0.37, w, 0.68, 0.13, "olive"));
  for (const x of [0.16, 0.85]) {
    p.push(box(x, 0.64, 0.05, 0.09, 0.04, 0.32, "steel"), box(x, 0.68, 0.37, 0.09, 0.04, 0.13, "steel"), box(x, 0, 0.5, 0.09, 0.68, 0.02, "steel"));
    p.push(box(x, 0.04, 0.05, 0.09, 0.04, 0.32, "steel"), box(x, 0, 0.37, 0.09, 0.04, 0.13, "steel"));
  }
  p.push(box(0.5, 0.68, 0.27, 0.1, 0.04, 0.17, "brass")); // the hasp
  p.push(box(0.53, 0.72, 0.31, 0.04, 0, 0.05, "iron"));
  if (hero) {
    for (const [x, y] of [[0, 0], [w - 0.1, 0], [0, 0.58], [w - 0.1, 0.58]]) p.push(box(x, y, 0.37, 0.1, 0.1, 0.16, "steel"));
    p.push(box(0, 0.24, 0.2, 0.03, 0.2, 0.05, "iron"), box(w - 0.03, 0.24, 0.2, 0.03, 0.2, 0.05, "iron"));
    p.push(box(0.1, 0.64, 0.05, 0.03, 0.04, 0.02, "iron"));
  }
  return G(p, "floor-locker", [0, 0, w, d]);
}

/* ---- 3. the hammock (rare) -------------------------------------------------------- */
function hammock(o = {}) {
  const hero = !!o.hero, y0 = 0.45, p = [];
  for (const px of [0.12, 2.28]) {
    p.push(box(px - 0.06, y0 - 0.06, 0, 0.12, 0.12, 1.2, "woodDark"), box(px - 0.1, 0.05, 0, 0.2, 0.8, 0.09, "woodDark"), box(px - 0.075, y0 - 0.075, 1.2, 0.15, 0.15, 0.05, "brass"));
    p.push(X([[0.08, 0.09], [0.39, 0.09], [0.39, 0.55]], "yz", [px, 0, 0], 0.05, "woodDark"), X([[0.51, 0.09], [0.82, 0.09], [0.51, 0.55]], "yz", [px, 0, 0], 0.05, "woodDark"));
    if (hero) p.push(box(px - 0.04, y0 - 0.04, 1.02, 0.08, 0.08, 0.03, "brass"));
  }
  const xa = 0.32, xb = 2.08, zEnd = 1.02, sag = 0.5, nu = hero ? 10 : 6, nv = hero ? 4 : 2;
  const hw = (u) => 0.1 + 0.2 * Math.pow(Math.sin(Math.PI * u), 0.6);
  const GR = [];
  for (let i = 0; i <= nu; i++) {
    const u = i / nu, row = [];
    for (let j = 0; j <= nv; j++) { const v = -1 + (2 * j) / nv; row.push([xa + (xb - xa) * u, y0 + v * hw(u), zEnd - sag * (1 - Math.pow(2 * u - 1, 2)) - 0.1 * (1 - v * v) * Math.sin(Math.PI * u)]); }
    GR.push(row);
  }
  const cl = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const lines = hero && (j === 1 || j === 3) ? [[GR[i][j], GR[i + 1][j]]] : null;
    cl.push(...two([GR[i][j], GR[i + 1][j], GR[i + 1][j + 1], GR[i][j + 1]], "rug-green", [0, 0, 1], lines ? { lines, lineMat: "cream" } : {}));
  }
  for (const [ix, hx] of [[0, 0.18], [nu, 2.22]]) for (const j of [0, nv / 2, nv]) cl.push(...strut([hx, y0, 1.15], GR[ix][j], 0.02, 0.02, "rope"));
  cl.push(...box(0.5, 0.33, 0.66, 0.3, 0.24, 0.1, "cream").polys);
  if (hero) for (const j of [0, 1, 2, 3, 4]) { const a = GR[nu][j]; cl.push(...strut(a, [a[0] + 0.03, a[1], a[2] - 0.13], 0.025, 0.02, "rope")); const b = GR[0][j]; cl.push(...strut(b, [b[0] - 0.03, b[1], b[2] - 0.13], 0.025, 0.02, "rope")); }
  p.push(cluster(cl));
  return G(p, "floor-hammock", [0.02, 0.05, 2.38, 0.85]);
}

/* ---- 4. the wood stove (rare) ----------------------------------------------------- */
function stove(o = {}) {
  const hero = !!o.hero, p = [];
  for (const [x, y] of [[0.1, 0.1], [0.72, 0.1], [0.1, 0.62], [0.72, 0.62]]) p.push(box(x, y, 0, 0.08, 0.08, 0.12, "iron"));
  p.push(box(0.06, 0.06, 0.12, 0.78, 0.68, 0.07, "iron"));
  p.push(box(0.08, 0.08, 0.19, 0.74, 0.64, 0.5, "iron", hero ? { boards: 0.185, lineMat: "iron" } : {}));
  p.push(box(0.2, 0.72, 0.25, 0.5, 0.035, 0.4, "steel")); // the door frame
  p.push(box(0.1, 0.04, 0.2, 0.7, 0.04, 0.46, "iron")); // the back panel
  p.push(box(0.36, 0, 0.42, 0.18, 0.04, 0.18, "steel")); // the flue collar's flange
  p.push(leafOf([{ pts: Array.from({ length: 8 }, (_, i) => [0.45 + Math.cos(i * Math.PI / 4 + 0.4) * 0.055, 0, 0.51 + Math.sin(i * Math.PI / 4 + 0.4) * 0.055]), n: [0, -1, 0], mat: flat(V("hole")) }]));
  if (hero) for (const x of [0.15, 0.73]) p.push(box(x, 0.005, 0.57, 0.04, 0.035, 0.04, "steel"), box(x, 0.005, 0.27, 0.04, 0.035, 0.04, "steel")); // rivets: a fine mark, under a pixel at the room scale
  p.push(box(0.04, 0.04, 0.69, 0.82, 0.72, 0.05, "iron")); // the top plate
  p.push(box(0.04, 0.745, 0.69, 0.82, 0.015, 0.05, "brass")); // its brass lip
  p.push(box(0.66, 0.755, 0.38, 0.03, 0.03, 0.16, "brass")); // the handle
  if (hero) p.push(box(0.08, 0.08, 0.64, 0.74, 0.64, 0.02, "brass"), box(0.22, 0.755, 0.28, 0.46, 0.012, 0.02, "iron"));
  // the fire seen through the door: flat, never shaded
  const Y = 0.76, S = (pts, c) => ({ pts: pts.map(([x, z]) => [x, Y, z]), n: [0, 1, 0], mat: flat(V(c)) });
  const fire = [S([[0.27, 0.31], [0.63, 0.31], [0.63, 0.57], [0.27, 0.57]], "hole"), S([[0.27, 0.31], [0.63, 0.31], [0.63, 0.39], [0.27, 0.39]], "pumpkin"),
    S([[0.29, 0.31], [0.37, 0.52], [0.43, 0.31]], "marigold"), S([[0.4, 0.31], [0.47, 0.55], [0.54, 0.31]], "marigold"), ...(hero ? [S([[0.52, 0.31], [0.58, 0.47], [0.62, 0.31]], "marigold")] : []),
    S([[0.42, 0.31], [0.47, 0.46], [0.52, 0.31]], "lit")];
  p.push(leafOf(fire));
  if (hero) for (const [cx, cy] of [[0.28, 0.46], [0.6, 0.46]]) p.push(cyl(cx, cy, 0.74, 0.1, 0.014, "iron"), cyl(cx, cy, 0.754, 0.022, 0.03, "brass"));
  // the pipe: a lathe, two brass bands and a cap
  const px = 0.45, py = 0.24;
  p.push(lathe(px, py, 0.74, [[0.1, 0.18], [0.1, 0.08], [0.068, 0.04], [0.068, 0]], "iron"));
  p.push(cyl(px, py, 0.92, 0.082, 0.05, "brass"));
  if (hero) {
    p.push(lathe(px, py, 0.97, [[0.07, 0.43], [0.07, 0]], "iron"), cyl(px, py, 1.4, 0.082, 0.05, "brass"), lathe(px, py, 1.45, [[0.07, 0.4], [0.07, 0]], "iron"));
  } else p.push(lathe(px, py, 0.97, [[0.07, 0.88], [0.07, 0]], "iron"));
  p.push(cyl(px, py, 1.85, 0.085, 0.04, "iron"), cyl(px, py, 1.89, 0.06, 0.016, "brass"));
  return G(p, "floor-stove", [0.04, 0.04, 0.86, 0.76]);
}

/* ---- the potted plants ------------------------------------------------------------ */
/* a pot of height h and rim radius r at (cx, cy): lathe body, rim, soil; its top is at h + 0.012 */
function pot(cx, cy, r, h, mat, o = {}) {
  const rim = h * 0.17, p = [];
  p.push(lathe(cx, cy, 0, [[r * 0.88, h - rim], [r * 0.66, 0]], mat, o));
  p.push(cyl(cx, cy, h - rim, r, rim, mat), cyl(cx, cy, h, r * 0.86, 0.012, "leather"));
  return p;
}
function palm(o = {}) {
  const hero = !!o.hero, cx = 0.65, cy = 0.65, p = pot(cx, cy, 0.28, 0.42, "clay");
  const cl = [], tr = [[cx, cy, 0.44], [cx + 0.01, cy - 0.01, 0.8], [cx + 0.07, cy - 0.05, 1.15]];
  cl.push(...strut(tr[0], tr[1], 0.11, 0.09, "wood"), ...strut(tr[1], tr[2], 0.09, 0.07, "wood"));
  if (hero) for (const t of [0.6, 0.72, 0.84]) { const a = [cx + 0.0 + 0.0, cy, 0.44 + 0.7 * t]; cl.push(...strut([a[0], a[1], a[2]], [a[0], a[1], a[2] + 0.025], 0.115, 0.115, "woodDark")); }
  const c = tr[2], yaws = hero ? [20, 65, 110, 155, 200, 245, 290, 335] : [10, 70, 130, 190, 250, 310];
  yaws.forEach((y, i) => cl.push(...blade(c, y, i % 2 ? 28 : 52, 0.6, 0.3, 1.0, i % 2 ? "moss" : "leaf", { segs: hero ? 4 : 3, serrate: true, fold: 0.5 })));
  [60, 200, 330].slice(0, hero ? 3 : 2).forEach((y, i) => cl.push(...blade([c[0], c[1], c[2] + 0.02], y, 78, 0.36, 0.18, 0.2, "leaf", { segs: 2, fold: 0.4 })));
  p.push(cluster(cl));
  return G(p, "floor-palm", [0.3, 0.3, 1.0, 1.0]);
}
function plant(o = {}) {
  const hero = !!o.hero, cx = 0.5, cy = 0.5, p = pot(cx, cy, 0.22, 0.32, "clay"), cl = [], z = 0.34;
  cl.push(...strut([cx, cy, z], [cx, cy, 0.6], 0.07, 0.05, "pine"));
  const n = hero ? 6 : 5;
  /* outer leaves rise, arch outward and droop at their tips; a few taller ones stand in the middle */
  for (let k = 0; k < n; k++) cl.push(...blade([cx, cy, 0.62], k * (360 / n) + 12, 42 + (k % 2) * 8, 0.5 + (k % 2) * 0.06, 0.42, 1.25, k % 2 ? "leaf" : "pine", { segs: 3, fold: 0.15 }));
  for (const [y, l] of hero ? [[40, 0.7], [160, 0.64], [270, 0.68]] : [[40, 0.7], [220, 0.64]]) cl.push(...blade([cx, cy, 0.6], y, 74, l, 0.3, 1.0, "leaf", { segs: 3, fold: 0.15 }));
  p.push(cluster(cl));
  return G(p, "floor-plant", [0.27, 0.27, 0.73, 0.73]);
}

/* ---- the cushion ------------------------------------------------------------------ */
function cushion(o = {}) {
  const hero = !!o.hero, m = "rug-" + (o.band || "orange"), c = 0.45, p = [], n = hero ? 20 : 16;
  const ring = (s, z) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a); return [c + Math.sign(ca) * Math.pow(Math.abs(ca), 0.5) * 0.44 * s, c + Math.sign(sa) * Math.pow(Math.abs(sa), 0.5) * 0.44 * s, z]; });
  const R2 = (s) => ring(s, 0).map(([x, y]) => [x, y]);
  p.push(X(R2(0.97), "xy", [0, 0, 0], 0.15, m)); // the soft sides
  p.push(X(R2(1), "xy", [0, 0, 0.15], 0.02, m)); // the piping round the edge
  const e = ring(0.97, 0.17), mid = ring(0.7, 0.225).map(([x, y, z]) => [x, y, z]), top = [c, c, 0.255], f = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, h = [(e[i][0] + e[j][0]) / 2 - c, (e[i][1] + e[j][1]) / 2 - c, 0.5];
    f.push(facet([e[i], e[j], mid[j], mid[i]], flat(mark(m, "hi")), h), facet([mid[i], mid[j], top], flat(mark(m, "hi")), [h[0], h[1], 1]));
  }
  const tuft = [0, 4, 8, 12].map((i) => [mid[i], [c, c, 0.255]]);
  tuft.forEach((l, k) => { const fc = f[((k * n) / 4) * 2 + 1]; fc.lines = [l.map((q) => [q[0], q[1], q[2] + 0.004])]; fc.lineMat = m; }); // creases running to the button
  p.push(cluster(f)); // the puffed top
  p.push(cyl(c, c, 0.25, 0.04, 0.014, m)); // the one tufted button
  if (hero) for (const i of [0, 5, 10, 15]) p.push(cyl(e[i][0] + (c - e[i][0]) * 0.05, e[i][1] + (c - e[i][1]) * 0.05, 0.14, 0.03, 0.05, "gold"));
  return G(p, "floor-cushion", [0.04, 0.04, 0.86, 0.86]);
}

/* ---- the rugs: one spec in eight colors ------------------------------------------- */
function rug(color) {
  return (o = {}) => {
    const hero = !!o.hero, m = "rug-" + color, w = 2.4, d = 1.5, p = [];
    p.push(box(0.08, 0, 0, w - 0.16, d, 0.03, m));
    p.push(box(0, 0.04, 0, 0.08, d - 0.08, 0.012, "cream"), box(w - 0.08, 0.04, 0, 0.08, d - 0.08, 0.012, "cream")); // the fringe
    const f = 0.13, bw = 0.05;
    p.push(box(0.08 + f, f, 0.03, w - 0.16 - 2 * f, bw, 0.008, "cream"), box(0.08 + f, d - f - bw, 0.03, w - 0.16 - 2 * f, bw, 0.008, "cream"));
    p.push(box(0.08 + f, f + bw, 0.03, bw, d - 2 * f - 2 * bw, 0.008, "cream"), box(w - 0.08 - f - bw, f + bw, 0.03, bw, d - 2 * f - 2 * bw, 0.008, "cream"));
    const dm = [];
    for (let k = -2; k <= 2; k++) {
      const x = w / 2 + k * 0.45, y = d / 2, r = 0.22, hi = k % 2 === 0;
      dm.push({ pts: [[x, y - r, 0.0385], [x + r, y, 0.0385], [x, y + r, 0.0385], [x - r, y, 0.0385]], n: [0, 0, 1], mat: flat(hi ? mark(m, "hi") : V("cream")) });
      if (hero) dm.push({ pts: [[x, y - r * 0.4, 0.0395], [x + r * 0.4, y, 0.0395], [x, y + r * 0.4, 0.0395], [x - r * 0.4, y, 0.0395]], n: [0, 0, 1], mat: flat(hi ? V("cream") : V(m)) });
    }
    p.push(leafOf(dm));
    return G(p, "floor-rug-" + color);
  };
}

/* ---- the chest ---------------------------------------------------------------------- */
function chest(o = {}) {
  const hero = !!o.hero, w = 1.0, d = 0.7, p = [];
  p.push(box(0, 0, 0, w, d, 0.06, "woodDark"));
  p.push(box(0.02, 0.03, 0.06, 0.96, 0.64, 0.3, "wood", hero ? { boards: 0.24, lineMat: "wood" } : {}));
  const a0 = [[0.03, 0], ...Array.from({ length: 7 }, (_, k) => { const a = Math.PI - ((k + 1) / 8) * Math.PI; return [0.35 + Math.cos(a) * 0.32, Math.sin(a) * 0.24]; }), [0.67, 0]];
  p.push(X(a0, "yz", [0.5, 0, 0.36], 0.96, "wood"));
  const a1 = [[0.02, 0], ...Array.from({ length: 7 }, (_, k) => { const a = Math.PI - ((k + 1) / 8) * Math.PI; return [0.35 + Math.cos(a) * 0.33, Math.sin(a) * 0.255]; }), [0.68, 0]];
  for (const x of [0.17, 0.83]) { p.push(X(a1, "yz", [x, 0, 0.36], 0.1, "iron")); p.push(box(x - 0.05, 0.67, 0.06, 0.1, 0.03, 0.3, "iron"), box(x - 0.05, 0, 0.06, 0.1, 0.03, 0.3, "iron")); }
  p.push(box(0.42, 0.67, 0.26, 0.16, 0.03, 0.17, "brass"));
  if (hero) { p.push(box(0.485, 0.7, 0.31, 0.03, 0, 0.06, "iron")); for (const x of [0, w - 0.04]) p.push(box(x, 0.3, 0.2, 0.04, 0.1, 0.06, "iron")); }
  return G(p, "floor-chest", [0, 0, w, d]);
}

/* ---- the seasonal pieces ------------------------------------------------------------ */
function pumpkin(o = {}) {
  const hero = !!o.hero, c = 0.4;
  const prof = [[0, 0.5], [0.07, 0.495], [0.14, 0.485], [0.21, 0.465], [0.28, 0.43], [0.33, 0.39], [0.36, 0.34], [0.375, 0.28], [0.37, 0.22], [0.35, 0.16], [0.3, 0.1], [0.22, 0.05], [0.12, 0.02]];
  /* the carved face is drawn on the lathe's plane, so it always turns to the viewer (in every view) */
  const extra = ({ at }) => {
    const F = (pts) => ({ pts: pts.map(([u, z]) => at(u, z)), mat: flat(V("lit")) });
    const out = [F([[-0.2, 0.3], [-0.07, 0.3], [-0.13, 0.4]]), F([[0.07, 0.3], [0.2, 0.3], [0.13, 0.4]]), F([[-0.025, 0.25], [0.025, 0.25], [0, 0.29]]),
      F([[-0.23, 0.21], [-0.15, 0.13], [-0.08, 0.18], [0, 0.12], [0.08, 0.18], [0.15, 0.13], [0.23, 0.21], [0.11, 0.19], [0, 0.22], [-0.11, 0.19]])];
    const ribs = (hero ? [-0.8, -0.5, 0.5, 0.8] : [-0.7, 0.7]).map((f) => prof.slice(1).map(([r, z]) => at(f * r, z)));
    out.push({ lines: ribs, lineMat: "pumpkin" });
    return out;
  };
  const p = [lathe(c, c, 0, prof, "pumpkin", { extra })];
  const cl = [...box(c - 0.025, c - 0.025, 0.5, 0.05, 0.05, 0.08, "moss").polys];
  cl.push(...blade([c, c, 0.53], 40, 45, 0.24, 0.13, 0.5, "moss", { segs: 2 }), ...blade([c, c, 0.53], 215, 45, 0.2, 0.11, 0.5, "pine", { segs: 2 }));
  p.push(cluster(cl));
  return G(p, "season-halloween-pumpkin", [0.1, 0.1, 0.7, 0.7]);
}
function basket(o = {}) {
  const hero = !!o.hero, c = 0.5, p = [];
  const weave = ({ ring }) => [{ lines: [0.06, 0.12, 0.19, 0.25].slice(0, hero ? 4 : 2).map((z) => ring(0.35 + (z / 0.3) * 0.09, z)), lineMat: "straw", lineRank: "fine" }]; // the weave: a fine mark
  p.push(lathe(c, c, 0, [[0.44, 0.3], [0.35, 0]], "straw", { extra: weave }));
  p.push(cyl(c, c, 0.3, 0.46, 0.035, "straw"), cyl(c, c, 0.335, 0.41, 0.01, "leather"));
  const fr = [[0.36, 0.42, 0.16, "pumpkin"], [0.64, 0.4, 0.1, "red"], [0.54, 0.62, 0.11, "gold"], [0.34, 0.64, 0.09, "rug-green"], [0.71, 0.6, 0.08, "rug-purple"]];
  for (const [x, y, r, m] of fr) p.push(lathe(x, y, 0.345, ballProf(r), m, hero ? { extra: ({ at }) => [{ pts: [at(-0.4 * r, 1.75 * r), at(-0.1 * r, 1.9 * r), at(-0.3 * r, 1.5 * r)], mat: flat(mark("cream", "hi")) }] } : {}));
  const arc = [], R = 0.43;
  for (let k = 0; k <= 8; k++) { const a = Math.PI - (k / 8) * Math.PI; arc.push([c + Math.cos(a) * R, c, 0.34 + Math.sin(a) * 0.46]); }
  const hd = [];
  for (let k = 0; k < 8; k++) hd.push(...strut(arc[k], arc[k + 1], 0.04, 0.04, "straw"));
  p.push(cluster(hd));
  return G(p, "season-thanks-basket", [0.06, 0.06, 0.94, 0.94]);
}
function tree(o = {}) {
  const hero = !!o.hero, c = 0.55, p = [];
  p.push(box(0.22, 0.22, 0, 0.66, 0.66, 0.28, "red"), box(0.2, 0.2, 0.17, 0.7, 0.7, 0.04, "gold"), box(0.28, 0.28, 0.28, 0.54, 0.54, 0.02, "leather"));
  p.push(box(0.8, 0.1, 0, 0.22, 0.22, 0.18, "blue"), box(0.88, 0.1, 0, 0.06, 0.22, 0.19, "gold"), box(0.8, 0.18, 0, 0.22, 0.06, 0.19, "gold"));
  p.push(box(0.06, 0.74, 0, 0.3, 0.26, 0.14, "gold"), box(0.06, 0.84, 0, 0.3, 0.06, 0.15, "red"));
  const cl = [...strut([c, c, 0.3], [c, c, 0.55], 0.1, 0.09, "woodDark")], n = hero ? 8 : 6;
  const tiers = [[0.42, 0.88, 0.55], [0.72, 1.2, 0.43], [1.0, 1.5, 0.3]], bauble = ["red", "gold", "blue"];
  tiers.forEach(([zb, zt, R], ti) => {
    const ring = Array.from({ length: 2 * n }, (_, i) => { const a = (i * Math.PI) / n + ti * 0.2, tip = i % 2 === 0, r = tip ? R : R * 0.72; return [c + Math.cos(a) * r, c + Math.sin(a) * r, tip ? zb - 0.07 : zb]; });
    const ap = [c, c, zt], fs = [];
    for (let i = 0; i < 2 * n; i++) {
      const a = ring[i], b = ring[(i + 1) % (2 * n)], mid = [(a[0] + b[0] + ap[0]) / 3 - c, (a[1] + b[1] + ap[1]) / 3 - c, 0.25];
      const f = facet([ap, a, b], ti % 2 ? "pine" : "pine", mid); cl.push(f); fs.push([f, a, b]);
    }
    fs.forEach(([f, a, b], i) => {
      if ((i + ti) % (hero ? 3 : 4) !== 1) return;
      const g = [(a[0] + b[0] + ap[0]) / 3, (a[1] + b[1] + ap[1]) / 3, (a[2] + b[2] + ap[2]) / 3], t1 = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), t2 = unit([ap[0] - (a[0] + b[0]) / 2, ap[1] - (a[1] + b[1]) / 2, ap[2] - (a[2] + b[2]) / 2]);
      const s = 0.052, q = (x, y) => [0, 1, 2].map((k) => g[k] + t1[k] * x * s + t2[k] * y * s + f.n[k] * 0.012);
      cl.push({ pts: [q(0, -1), q(0.9, 0), q(0, 1), q(-0.9, 0)], n: f.n, mat: bauble[(i + ti) % 3] });
    });
  });
  const star = (rot) => rotStar(extrude(Array.from({ length: 10 }, (_, i) => { const a = (-90 + i * 36) * RAD, q = i % 2 ? 0.045 : 0.1; return [Math.cos(a) * q, -Math.sin(a) * q]; }), "xz", [c, c, 1.6], 0.03, "gold", { bottom: true }), rot, c);
  cl.push(...star(0), ...star(1));
  p.push(cluster(cl));
  return G(p, "season-christmas-tree", [0.05, 0.05, 1.05, 1.05]);
}
/* turn a prism about the vertical axis through (c, c) by a quarter turn (for the crossed star) */
function rotStar(polys, q, c) {
  if (!q) return polys;
  const f = ([x, y, z]) => [c - (y - c), c + (x - c), z];
  return polys.map((p) => ({ ...p, pts: p.pts.map(f), n: [-p.n[1], p.n[0], p.n[2]] }));
}
function orangeTree(o = {}) {
  const hero = !!o.hero, c = 0.5, p = [];
  p.push(cyl(c, c, 0, 0.18, 0.03, "gold"));
  const band = ({ ring, at }) => {
    const out = [{ lines: [ring(0.3, 0.2, -1, 1, 10), ring(0.3, 0.12, -1, 1, 10)], lineMat: "gold", lineRank: "fine" }]; // the glaze's gold bands: fine marks
    out.push({ pts: [at(0, 0.27), at(0.07, 0.2), at(0, 0.13), at(-0.07, 0.2)], mat: flat(V("gold")) });
    if (hero) out.push({ pts: [at(0, 0.235), at(0.035, 0.2), at(0, 0.165), at(-0.035, 0.2)], mat: flat(V("red")) });
    return out;
  };
  p.push(lathe(c, c, 0.03, [[0.26, 0.37], [0.31, 0.27], [0.3, 0.15], [0.2, 0.04], [0.17, 0]], "blue", { extra: band }));
  p.push(cyl(c, c, 0.4, 0.27, 0.045, "gold"), cyl(c, c, 0.445, 0.23, 0.012, "leather"));
  // the trunk, ending under the crown, with a red lucky knot
  const tr = [...strut([c, c, 0.457], [c + 0.02, c - 0.01, 0.58], 0.09, 0.075, "woodDark"), ...strut([c + 0.02, c - 0.01, 0.58], [c, c, 0.69], 0.075, 0.07, "woodDark"), ...box(c - 0.065, c - 0.065, 0.52, 0.13, 0.13, 0.045, "red").polys];
  p.push(cluster(tr));
  // the crown: one rounded mass of leaves, lit from the upper left in three tones, its edge scalloped
  const zc = 0.99, R = 0.31, prof = [];
  for (let a = 90; a >= -90; a -= 15) { const e = a * RAD; prof.push([R * Math.cos(e) * (1 + 0.05 * Math.sin(a * 0.42 * 2)), zc + R * 0.92 * Math.sin(e)]); }
  const leafMark = ({ at }) => {
    const out = [], L = (u, z, w, h, kind) => ({ pts: [at(u, z - h), at(u + w, z), at(u, z + h), at(u - w * 0.4, z)], mat: flat(mark("leaf", kind)) });
    const spots = [[-0.17, zc + 0.17, "hi"], [-0.05, zc + 0.24, "hi"], [-0.22, zc + 0.02, "hi"], [-0.1, zc - 0.07, "hi"], [0.14, zc + 0.15, ""], [0.04, zc + 0.06, ""], [0.2, zc - 0.05, "lo"], [0.1, zc - 0.17, "lo"], [-0.04, zc - 0.2, "lo"], [0.22, zc + 0.04, "lo"]];
    spots.slice(0, hero ? 10 : 7).forEach(([u, z, k]) => out.push(L(u * 0.9, z, 0.07, 0.045, k)));
    return out;
  };
  p.push(lathe(c, c, 0, prof, "pine", { extra: leafMark }));
  // oranges, small and round, on the half of the crown that faces the viewer
  const n = hero ? 8 : 7;
  for (let k = 0; k < n; k++) {
    const az = (k * 360) / n + 12, el = -12 + (k % 3) * 24, r = 0.055, rr = R + 0.02;
    const ox = c + Math.cos(az * RAD) * rr * Math.cos(el * RAD), oy = c + Math.sin(az * RAD) * rr * Math.cos(el * RAD), oz = zc + rr * 0.92 * Math.sin(el * RAD) - r;
    p.push(lathe(ox, oy, oz, ballProf(r), "pumpkin", { hideBack: [c, c], extra: hero ? ({ at }) => [{ pts: [at(-0.4 * r, 1.75 * r), at(-0.1 * r, 1.9 * r), at(-0.3 * r, 1.5 * r)], mat: flat(mark("cream", "hi")) }] : undefined }));
  }
  return G(p, "season-lunar-orange", [0.2, 0.2, 0.8, 0.8]);
}
/* a small octahedron: a gem, a fruit at room scale */
function octa(x, y, z, r, mat) {
  const t = [x, y, z + r * 1.1], b = [x, y, z - r * 1.1], m = [[x + r, y, z], [x, y + r, z], [x - r, y, z], [x, y - r, z]], out = [];
  for (let i = 0; i < 4; i++) { const a = m[i], c = m[(i + 1) % 4], h = [(a[0] + c[0]) / 2 - x, (a[1] + c[1]) / 2 - y]; out.push(facet([t, a, c], mat, [h[0], h[1], 0.5]), facet([b, a, c], mat, [h[0], h[1], -0.5])); }
  return out;
}
function balloons(o = {}) {
  const hero = !!o.hero, p = [];
  p.push(cyl(0.4, 0.4, 0, 0.08, 0.06, "iron"), cyl(0.4, 0.4, 0.06, 0.03, 0.02, "steel"));
  const bs = [[0.24, 0.3, 1.0, "red"], [0.54, 0.26, 1.3, "rug-teal"], [0.52, 0.56, 0.9, "gold"]];
  const prof = [[0, 0.36], [0.08, 0.355], [0.14, 0.33], [0.17, 0.28], [0.165, 0.2], [0.12, 0.1], [0.06, 0.03], [0.025, 0]];
  const cl = [];
  for (const [x, y, z, m] of bs) {
    p.push(lathe(x, y, z, prof, m, { extra: ({ at }) => [{ pts: [at(-0.1, 0.3), at(-0.04, 0.33), at(-0.07, 0.2), at(-0.11, 0.24)], mat: flat(mark("cream", "hi")) }] }));
    cl.push(...strut([0.4, 0.4, 0.08], [x, y, z], 0.006, 0.006, "iron"));
  }
  if (hero) p.push(box(0.36, 0.36, 0.08, 0.08, 0.08, 0.02, "brass"));
  p.push(cluster(cl));
  return G(p, "season-birthday-balloons", [0.3, 0.3, 0.5, 0.5]);
}

/* ---- the specs ----------------------------------------------------------------------- */
const mk = (id, name, w, d, h, grade, build, flatId = id, ex = {}) => ({
  id, name, w, d, h, grade, flat: flatId, footprint: [w, d], build, ...ex,
  fp: (rot = 0) => (rot & 1 ? [d, w] : [w, d]),
  draw: (x, y, rot = 0, o = {}) => place(build(o), rot, w, d, x, y),
});
/* every standing floor thing is grounded (kit.mjs: a contact and a cast shadow); a rug lies flat */
const groundedMk = (...a) => { const m = mk(...a), b = m.build; m.build = (o) => { const g = b(o); if (g.layer !== "ground" && !g.shadow) g.shadow = true; return g; }; m.draw = (x, y, rot = 0, o = {}) => place(m.build(o), rot, m.w, m.d, x, y); return m; };
export const FLOOR_THINGS = {
  "floor-mat": groundedMk("floor-mat", "Woven mat", 1.8, 1.1, 0.06, "standard", wovenMat),
  "floor-locker": groundedMk("floor-locker", "Footlocker", 1.1, 0.72, 0.52, "standard", footlocker),
  "floor-hammock": groundedMk("floor-hammock", "Hammock", 2.4, 0.9, 1.25, "rare", hammock),
  "floor-stove": groundedMk("floor-stove", "Wood stove", 0.9, 0.8, 1.93, "rare", stove),
  "floor-palm": groundedMk("floor-palm", "Potted palm", 1.3, 1.3, 1.2, "standard", palm),
  "floor-cushion": groundedMk("floor-cushion", "Floor cushion", 0.9, 0.9, 0.26, "standard", cushion),
  ...Object.fromEntries(RUG_IDS.map((c) => [`floor-rug-${c}`, groundedMk(`floor-rug-${c}`, `Rug, ${c}`, 2.4, 1.5, 0.05, "standard", rug(c))])),
  "floor-chest": groundedMk("floor-chest", "Chest", 1.0, 0.7, 0.62, "standard", chest),
  "floor-plant": groundedMk("floor-plant", "Plant", 1.0, 1.0, 1.05, "standard", plant),
  "season-halloween-pumpkin": groundedMk("season-halloween-pumpkin", "Carved pumpkin", 0.8, 0.8, 0.65, "standard", pumpkin),
  "season-thanks-basket": groundedMk("season-thanks-basket", "Harvest basket", 1.0, 1.0, 0.82, "standard", basket),
  "season-christmas-tree": groundedMk("season-christmas-tree", "Little tree", 1.1, 1.1, 1.72, "standard", tree),
  "season-lunar-orange": groundedMk("season-lunar-orange", "Orange tree", 1.0, 1.0, 1.5, "rare", orangeTree),
  "season-birthday-balloons": groundedMk("season-birthday-balloons", "Balloons", 0.8, 0.8, 1.66, "standard", balloons),
};

/* ---- showing one thing alone ---------------------------------------------------------- */
/* px: 0 for room scale (S = 32), or the target size of the longer side at hero detail. */
export function show(spec, o = {}, view = 0, px = 0) {
  const hero = px > 0, W = spec.w, D = spec.d;
  const mkr = (S, sw) => {
    const sol = resolve(place(spec.build({ ...o, hero }), 0, W, D, 0, 0), view, W, D);
    return render({ W, D, floor: [], ground: sol.layer === "ground" ? [sol] : [], solids: sol.layer === "ground" ? [] : [sol] }, { view, S }, { sw });
  };
  let r = mkr(32, 1);
  if (hero) {
    const k = Math.max(1, px / Math.max(r.w, r.h));
    r = mkr(32 * k, k);
    r.bytes = Buffer.byteLength(r.svg);
  }
  return r;
}

/* ---- the scene: the Lodge with eight floor things ---------------------------------------- */
export const SCENE = [
  ["floor-palm", 3.7, 0.1, 0], ["floor-cushion", 1.5, 2.3, 0], ["season-christmas-tree", 3.8, 2.6, 0],
  ["floor-hammock", -1.5, 1.5, 1], ["floor-plant", -3.1, 2.95, 0],
  ["floor-stove", -4.45, 3.4, 0], ["floor-chest", -6.0, 6.35, 0], ["floor-locker", -5.0, 6.45, 0],
];
export function lodgeScene(view) {
  const sc = buildRoom("lodge", { view, mode: "inside" });
  for (const [id, x, y, rot] of SCENE) {
    const s = resolve(FLOOR_THINGS[id].draw(x, y, rot), view, sc.W, sc.D);
    (s.layer === "ground" ? sc.ground : sc.solids).push(s);
  }
  return sc;
}
export { rotVec };
