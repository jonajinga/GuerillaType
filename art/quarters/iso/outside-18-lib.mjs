/* The small library the Mountain cabin's and the Desert outpost's outsides share (design batch D18, approved December 5, 2026):
   prisms and arches, sheets, a lathe for round things (a pine's tiers, a pot, a dome), the wall furniture (a box on a wall's
   face, a window with its frame and shutters, a plank door), a palm, a pole and a pennant, and the kit's render with the lathe
   bands' strokes taken off. Everything is the kit's solids, or solids made here with the kit's polygon shape, in the kit's
   material variables. Nothing here edits the kit. outside-mountain.mjs re-exports all of it, so a module that took these from
   the Mountain cabin's file still finds them there.

   Night: a window is lit by asking for it (o.lit), and lightWindow() also records it, so the render lays a halo round it. */

import { box, group, render as kitRender, rot as camRot } from "./kit.mjs";
import { leafOf } from "./hero.mjs";
import { CTX } from "./outside-17-lib.mjs";

const K = Math.SQRT1_2;
export const V = (n) => `var(--vb-${n})`;
export const WIN = ["var(--q-win-hi)", "var(--q-win)", "var(--q-win-lo)"];
const flat3 = (c) => [c, c, c];
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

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
/* a window: glass (lit lamplight when o.lit), frame, mullions, sill, and shutters (o.shut: a material) */
export function windowAt(face, c, a0, a1, z0, z1, o = {}) {
  const f = 0.06, out = [], fm = o.frame || "woodDark", mid = (a0 + a1) / 2;
  out.push(fb(face, c, a0, a1, z0, z1, 0, 0.03, o.lit ? "lit" : WIN));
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

export function palm(x, y, h, view, o = {}) {
  const lean = o.lean || 0, parts = [];
  parts.push(lathe(x, y, 0, view, o.W ?? 12, o.D ?? 8, [[0.1, h], [0.12, h * 0.8], [0.15, h * 0.4], [0.2, 0.05], [0.24, 0]], "cork", { id: "trunk" }));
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

/* A window that is lit at night: its glass is lamplight, and the render lays a soft halo round it where it faces the camera.
   By day it is plain glass. face S, E, N or W as for windowAt. */
const FACE_N = { S: [0, 1], E: [1, 0], N: [0, -1], W: [-1, 0] };
export function lightWindow(face, c, a0, a1, z0, z1, o = {}) {
  const lit = CTX.night && o.lit !== false;
  if (lit) CTX.wins.push({ n: FACE_N[face], x: face === "S" || face === "N" ? (a0 + a1) / 2 : c, y: face === "S" || face === "N" ? c : (a0 + a1) / 2, z: (z0 + z1) / 2, w: a1 - a0, h: z1 - z0 });
  return windowAt(face, c, a0, a1, z0, z1, { ...o, lit });
}
/* A pennant on a pole that the page can swap for a Country flag: with a flag worn (CTX.flag) the pole stands bare, and the
   cloth's lower left corner and a point on the cloth are recorded for the page to fly its own cloth from. */
export function flagOn(x, y, z, len, mat, h) {
  const p = pennant(x, y, z, len, mat, h);
  CTX.flagAt = [x, y, z + h - 0.5]; CTX.flagSpot = [x + 0.45, y, z + h - 0.27];
  return CTX.flag ? [p[0]] : p;
}
