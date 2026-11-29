/* Measuring today's mark, and rebuilding it as new paths (E6, as the
   owner corrected it on November 28, 2026: "I wanted close to the
   original logo"). The master mark is today's design, redrawn as clean
   paths of our own: the same silhouette, head, brow, grin, eye, bandana
   and keyboard, built fresh on the 96-unit grid.

   How a path is rebuilt: today's outline is sampled densely; its corners
   are found (where the direction turns by more than 24 degrees); then a
   new outline is grown through points ON today's outline, a smooth curve
   (geom.path) between corners, adding a point wherever the new curve
   strays more than the tolerance, until it holds everywhere. The result
   is a list of points and corner flags, our own construction, and
   deviation() measures how far it lies from today's (the board prints
   it).

   Run: node art/parts/trace.mjs  (writes art/parts/mark-points.mjs) */

import { writeFileSync } from "node:fs";
import { path } from "./geom.mjs";

/* ---- reading a path: absolute M, L, H, V, C, Z (all today's mark uses),
   plus A for our own rounded rectangles ---- */
export function segments(d) {
  const tok = d.match(/[MLHVCQZAmlhvcqza]|-?\d*\.?\d+(?:e[-+]?\d+)?/g);
  const subs = []; let cur = null, x = 0, y = 0, sx = 0, sy = 0, cmd = "", i = 0;
  const n = () => parseFloat(tok[i++]);
  while (i < tok.length) {
    if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
    const C = cmd.toUpperCase();
    if (C === "M") { x = sx = n(); y = sy = n(); cur = []; subs.push(cur); cmd = "L"; }
    else if (C === "L") { const a = n(), b = n(); cur.push({ t: "L", p0: [x, y], p1: [a, b] }); x = a; y = b; }
    else if (C === "H") { const a = n(); cur.push({ t: "L", p0: [x, y], p1: [a, y] }); x = a; }
    else if (C === "V") { const b = n(); cur.push({ t: "L", p0: [x, y], p1: [x, b] }); y = b; }
    else if (C === "C") { const c1 = [n(), n()], c2 = [n(), n()], p1 = [n(), n()]; cur.push({ t: "C", p0: [x, y], c1, c2, p1 }); [x, y] = p1; }
    else if (C === "Q") { const q = [n(), n()], p1 = [n(), n()]; cur.push({ t: "C", p0: [x, y], c1: [x + (2 / 3) * (q[0] - x), y + (2 / 3) * (q[1] - y)], c2: [p1[0] + (2 / 3) * (q[0] - p1[0]), p1[1] + (2 / 3) * (q[1] - p1[1])], p1 }); [x, y] = p1; }
    else if (C === "A") {
      // an arc, as a few cubic pieces (only circular arcs with small turns are written by us)
      const rx = n(); n(); n(); const large = n(), sweep = n(), p1 = [n(), n()];
      const p0 = [x, y], dx = (p1[0] - p0[0]) / 2, dy = (p1[1] - p0[1]) / 2, h = Math.hypot(dx, dy);
      const r = Math.max(rx, h), s = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, r * r - h * h)) / (h || 1);
      const cx = p0[0] + dx - s * dy, cy = p0[1] + dy + s * dx;
      let a0 = Math.atan2(p0[1] - cy, p0[0] - cx), a1 = Math.atan2(p1[1] - cy, p1[0] - cx), da = a1 - a0;
      if (sweep && da < 0) da += 2 * Math.PI; if (!sweep && da > 0) da -= 2 * Math.PI;
      const parts = Math.max(1, Math.ceil(Math.abs(da) / (Math.PI / 2))), step = da / parts, k = (4 / 3) * Math.tan(step / 4);
      for (let j = 0; j < parts; j++) {
        const t0 = a0 + step * j, t1 = t0 + step;
        const q0 = [cx + r * Math.cos(t0), cy + r * Math.sin(t0)], q1 = [cx + r * Math.cos(t1), cy + r * Math.sin(t1)];
        cur.push({ t: "C", p0: q0, c1: [q0[0] - k * r * Math.sin(t0), q0[1] + k * r * Math.cos(t0)], c2: [q1[0] + k * r * Math.sin(t1), q1[1] - k * r * Math.cos(t1)], p1: q1 });
      }
      [x, y] = p1;
    }
    else if (C === "Z") { if (Math.hypot(x - sx, y - sy) > 1e-6) cur.push({ t: "L", p0: [x, y], p1: [sx, sy] }); x = sx; y = sy; cmd = ""; }
    else i++;
  }
  return subs;
}
const at = (s, u) => {
  if (s.t === "L") return [s.p0[0] + (s.p1[0] - s.p0[0]) * u, s.p0[1] + (s.p1[1] - s.p0[1]) * u];
  const v = 1 - u;
  return [0, 1].map((k) => v * v * v * s.p0[k] + 3 * v * v * u * s.c1[k] + 3 * v * u * u * s.c2[k] + u * u * u * s.p1[k]);
};
const dir = (s, end) => {
  let a, b;
  if (s.t === "L") { a = s.p0; b = s.p1; }
  else if (end) { a = Math.hypot(s.c2[0] - s.p1[0], s.c2[1] - s.p1[1]) > 1e-6 ? s.c2 : s.c1; b = s.p1; }
  else { a = s.p0; b = Math.hypot(s.c1[0] - s.p0[0], s.c1[1] - s.p0[1]) > 1e-6 ? s.c1 : s.c2; }
  return Math.atan2(b[1] - a[1], b[0] - a[0]);
};
/* A subpath as dense samples (about every `step` units) with a corner
   flag on each segment's start. */
export function sample(sub, step = 0.25) {
  const out = [];
  sub.forEach((s, i) => {
    const prev = sub[(i - 1 + sub.length) % sub.length];
    let turn = Math.abs(dir(s, false) - dir(prev, true)); if (turn > Math.PI) turn = 2 * Math.PI - turn;
    const len = s.t === "L" ? Math.hypot(s.p1[0] - s.p0[0], s.p1[1] - s.p0[1]) : Math.hypot(s.c1[0] - s.p0[0], s.c1[1] - s.p0[1]) + Math.hypot(s.c2[0] - s.c1[0], s.c2[1] - s.c1[1]) + Math.hypot(s.p1[0] - s.c2[0], s.p1[1] - s.c2[1]);
    const m = Math.max(2, Math.ceil(len / step));
    for (let j = 0; j < m; j++) out.push({ p: at(s, j / m), corner: j === 0 && turn > (24 * Math.PI) / 180, seg: i, line: s.t === "L" && len >= 3, first: j === 0, ang: s.t === "L" ? Math.atan2(s.p1[1] - s.p0[1], s.p1[0] - s.p0[0]) : null, prevLine: prev.t === "L" ? Math.atan2(prev.p1[1] - prev.p0[1], prev.p1[0] - prev.p0[0]) : null });
  });
  return out;
}
/* Distance from a point to a polyline. */
const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy; let u = l2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2 : 0; u = Math.max(0, Math.min(1, u)); return Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dy); };
export const polyDist = (p, poly) => { let m = Infinity; for (let i = 0; i < poly.length - 1; i++) m = Math.min(m, segDist(p, poly[i], poly[i + 1])); return m; };
export const densify = (d, step = 0.25) => segments(d).map((sub) => sample(sub, step).map((q) => q.p));

/* Rebuild one closed subpath, mapped by fn, within tol (in our units).
   A straight edge of today's (3 px or longer) stays one straight span;
   where it meets a curve smoothly, the point there takes the line's
   direction, so the curve leaves it without a bump. */
export function rebuild(sub, fn, tol = 0.3) {
  const S0 = sample(sub, 0.4);
  const S = S0.map((q) => ({ ...q, p: fn(q.p) }));
  const N = S.length;
  // an angle mapped by fn (a uniform scale keeps it)
  const lineStart = (i) => S[i].first && S[i].line;
  const lineEnd = (i) => S[i].first && S[(i - 1 + N) % N].line;
  let idx = S.map((q, i) => (q.corner || lineStart(i) || lineEnd(i) ? i : -1)).filter((i) => i >= 0);
  if (idx.length < 2) idx = [0, Math.floor(N / 3), Math.floor((2 * N) / 3)];
  const straight = (a) => S[a].line && lineStart(a);
  const mid = [];
  for (let j = 0; j < idx.length; j++) { const a = idx[j], b = j + 1 < idx.length ? idx[j + 1] : idx[0] + N; if (b - a > 3 && !straight(a)) mid.push(Math.floor((a + b) / 2) % N); }
  idx = [...new Set([...idx, ...mid])].sort((a, b) => a - b);
  const pt = (i) => {
    const q = S[i];
    if (q.corner) return [q.p[0], q.p[1], 0];
    if (lineStart(i)) return [q.p[0], q.p[1], "t", q.ang];
    if (lineEnd(i)) return [q.p[0], q.p[1], "t", q.prevLine];
    return [q.p[0], q.p[1]];
  };
  const pts = () => idx.map(pt);
  for (let round = 0; round < 80; round++) {
    const ours = densify(path(pts()), 0.2)[0];
    ours.push(ours[0]);
    let add = [];
    for (let j = 0; j < idx.length; j++) {
      const a = idx[j], b = j + 1 < idx.length ? idx[j + 1] : idx[0] + N;
      if (straight(a)) continue;
      let m = 0, mi = -1;
      for (let k = a + 1; k < b; k++) { const dd = polyDist(S[k % N].p, ours); if (dd > m) { m = dd; mi = k % N; } }
      if (m > tol && mi >= 0) add.push(mi);
    }
    if (!add.length) break;
    idx = [...new Set([...idx, ...add])].sort((a, b) => a - b);
  }
  const out = [];
  for (const p of pts()) {
    const q = [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100, ...p.slice(2).map((v) => (typeof v === "number" && v !== 0 ? Math.round(v * 10000) / 10000 : v))];
    const last = out[out.length - 1];
    if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) >= 0.3) out.push(q);
  }
  // and the last against the first, round the close
  while (out.length > 3 && Math.hypot(out[out.length - 1][0] - out[0][0], out[out.length - 1][1] - out[0][1]) < 0.3) out.pop();
  // every outline turns clockwise on the page, so shapes of one color can
  // share one path and overlap without cutting holes in each other
  let area = 0;
  for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length]; area += a[0] * b[1] - b[0] * a[1]; }
  if (area < 0) {
    const rev = out.slice().reverse().map((p) => (p[2] === "t" ? [p[0], p[1], "t", Math.round((((p[3] + Math.PI + Math.PI) % (2 * Math.PI)) - Math.PI) * 10000) / 10000] : p));
    return [rev[rev.length - 1], ...rev.slice(0, -1)];
  }
  return out;
}

/* How far a new path lies from today's: the largest distance from any
   point of either outline to the other (both ways), in our units. */
export function deviation(todayD, fn, oursD) {
  const A = densify(todayD, 0.5).map((s) => s.map(fn)), B = densify(oursD, 0.25);
  let m = 0;
  A.forEach((sa, i) => { const sb = B[i]; if (!sb) return; const pa = [...sa, sa[0]], pb = [...sb, sb[0]]; for (const p of sa) m = Math.max(m, polyDist(p, pb)); for (const p of sb) m = Math.max(m, polyDist(p, pa)); });
  return m;
}

/* ---- the run: today's layers to our points ---- */
async function main() {
  const P = await import("../../lib/og/picture.js");
  const M = (x, y) => [(x - 40.5) * (2 / 9), (y - 40) * (2 / 9)];   // a 432 px square around the mark onto 96 units
  const fn = (p) => M(p[0], p[1]);
  const layers = {};
  const all = [...P.MARK_HEAD, ...P.MARK_BANDANA, ...P.MARK_FACE, ...P.MARK_KEYBOARD];
  for (const [id, cls, d] of all) {
    const subs = segments(d);
    layers[id] = { cls, subs: subs.map((s) => rebuild(s, fn, id === "body" ? 0.28 : 0.18)) };
  }
  // the keys: rectangles, mapped
  const keys = P.MARK_KEYS.map(([x, y, w, h]) => { const [a, b] = M(x, y); return [a, b, w * 2 / 9, h * 2 / 9].map((v) => Math.round(v * 100) / 100); });
  const src = `/* Today's mark, rebuilt as new point lists on the 96-unit grid
   (written by art/parts/trace.mjs; see there). Each layer: its class
   (ink, paper, band, band-line) and its subpaths, each a list of
   [x, y] (smooth) or [x, y, 0] (a corner) for geom.path. */
export const LAYERS = ${JSON.stringify(layers)};
export const KEYS = ${JSON.stringify(keys)};
`;
  writeFileSync(new URL("./mark-points.mjs", import.meta.url), src);
  for (const [id, { subs }] of Object.entries(layers)) {
    const d = subs.map((s) => path(s)).join(" ");
    const today = all.find((a) => a[0] === id)[2];
    console.log(id.padEnd(14), "points", subs.map((s) => s.length).join("+").padEnd(10), "deviation", deviation(today, fn, d).toFixed(2));
  }
}
if (import.meta.url === `file://${process.argv[1]}`) main();
