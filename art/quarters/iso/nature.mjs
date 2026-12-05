/* The nature kit for the isometric quarters outsides (design batch D19).

   Trees, plants, rocks, smoke, and the ground itself (snow drifts, dunes, paths, stepping stones, a fire pit,
   a stump). A tree looks the same from every side, so each kind is a shaped 2D drawing anchored at its
   ground point, not a stack of lathe solids. The anchor is projected with the kit's P for the view; views 1
   and 3 mirror the shape (lean, clump layout) but never the light: tone is chosen after mirroring, so hi is
   always upper left and lo lower right (art/STANDARD.md, section 3).

   Every kind is a function (x, y, size, view, opts) returning
     { id, svg, shadow, body, bb, bbox, bytes, flat }
   x, y are world coordinates when opts.scene = { W, D, S, ox, oy } is given (the same origin the kit's render
   uses), and screen pixels otherwise. size 1 is the base size (a large tree is about 70 px tall at S = 32).
   bb is the trunk-sized sort box [x0, y0, z0, x1, y1, z1] in world units, for the kit's painter's sort
   (compose() below uses it); flat things (paths, stones, decals) are drawn before everything that stands.
   opts: seed (variety), noShadow, plus the options named at each kind. Colors are only var(--vb-...)
   materials the kit already has: three tones each (hi, base, lo), ink outline var(--vb-line). */

import { P, rotVec, order, COS } from "./kit.mjs";

const LINE = "var(--vb-line)", SHADOW = "var(--vb-shadow)";
const V = (n) => `var(--vb-${n})`;
const f1 = (v) => { v = Math.round(v * 10) / 10; return v === 0 ? 0 : v; };
const nf = (v) => String(f1(v)).replace(/^(-?)0\./, "$1.");
const tok = (a) => { let s = "", dot = false; a.forEach((v, i) => { const t = nf(v); if (i && t[0] !== "-" && !(t[0] === "." && dot)) s += " "; s += t; dot = t.includes("."); }); return s; };
const lerp = (a, b, t) => a + (b - a) * t;
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const hashStr = (s) => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0; return h; };
const rnd = (seed) => { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/* ---- the path builder: absolute in, short relative commands out, bounds kept -------------------- */
function pb(B) {
  let d = "", x = 0, y = 0, sx = 0, sy = 0, first = true;
  const bo = (px, py) => { B.x0 = Math.min(B.x0, px); B.y0 = Math.min(B.y0, py); B.x1 = Math.max(B.x1, px); B.y1 = Math.max(B.y1, py); };
  const o = {
    M(px, py) { px = f1(px); py = f1(py); bo(px, py); if (first) { d += "M" + tok([px, py]); first = false; } else d += "m" + tok([px - x, py - y]); x = sx = px; y = sy = py; return o; },
    L(px, py) { px = f1(px); py = f1(py); bo(px, py); const dx = f1(px - x), dy = f1(py - y); if (dx || dy) d += dy === 0 ? "h" + nf(dx) : dx === 0 ? "v" + nf(dy) : "l" + tok([dx, dy]); x = px; y = py; return o; },
    Q(cx, cy, px, py) { cx = f1(cx); cy = f1(cy); px = f1(px); py = f1(py); bo(px, py); bo(cx, cy); d += "q" + tok([cx - x, cy - y, px - x, py - y]); x = px; y = py; return o; },
    C(a, b, c2, d2, px, py) { a = f1(a); b = f1(b); c2 = f1(c2); d2 = f1(d2); px = f1(px); py = f1(py); bo(px, py); bo(a, b); bo(c2, d2); d += "c" + tok([a - x, b - y, c2 - x, d2 - y, px - x, py - y]); x = px; y = py; return o; },
    Z() { d += "z"; x = sx; y = sy; return o; },
    get d() { return d; },
  };
  return o;
}
/* a smooth chain through points (midpoint technique); the pen is at pts[0] */
function chain(p, pts) { for (let i = 1; i < pts.length - 1; i++) p.Q(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); const l = pts[pts.length - 1]; p.L(l[0], l[1]); }
const ellD = (B, cx, cy, rx, ry) => { rx = f1(rx); ry = f1(ry); cx = f1(cx); cy = f1(cy); B.x0 = Math.min(B.x0, cx - rx); B.x1 = Math.max(B.x1, cx + rx); B.y0 = Math.min(B.y0, cy - ry); B.y1 = Math.max(B.y1, cy + ry); return `M${tok([cx - rx, cy])}a${tok([rx, ry, 0])} 1 0 ${tok([2 * rx, 0])}a${tok([rx, ry, 0])} 1 0 ${tok([-2 * rx, 0])}z`; };
const dotsD = (B, pts) => { const p = pb(B); for (const [x, y] of pts) { p.M(x, y); p.L(x + 0.1, y); } return p.d; };

/* ---- shapes: closed outlines of vertices v with a quad control c[i] for v[i] to v[i + 1] ---------- */
const sc = (p, k, ct) => [ct[0] + (p[0] - ct[0]) * k, ct[1] + (p[1] - ct[1]) * k];
function ring(rng, cx, cy, rx, ry, n, o = {}) {
  const jit = o.jit ?? 0.2, bulge = o.bulge ?? 0.66, rot = o.rot ?? 0, v = [];
  for (let i = 0; i < n; i++) { const a = rot + ((i + (rng() - 0.5) * 0.3) / n) * Math.PI * 2, r = 1 + (rng() - 0.5) * jit * 2; v.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]); }
  const c = v.map((p, i) => { const q = v[(i + 1) % n], m = mid(p, q); let ox = m[0] - cx, oy = (m[1] - cy) * (rx / ry); const l = Math.hypot(ox, oy) || 1, ch = Math.hypot(q[0] - p[0], q[1] - p[1]), b = bulge * (0.8 + rng() * 0.5) * ch; return [m[0] + (ox / l) * b, m[1] + (oy / l) * b * (ry / rx)]; });
  return { v, c, ctr: [cx, cy], R: (rx + ry) / 2 };
}
function full(B, sh, k = 1) { const p = pb(B), n = sh.v.length, ct = sh.ctr; p.M(...sc(sh.v[0], k, ct)); for (let i = 0; i < n; i++) p.Q(...sc(sh.c[i], k, ct), ...sc(sh.v[(i + 1) % n], k, ct)); p.Z(); return p.d; }
/* a tone patch: vertices s..s + L - 1 of the outline (scaled in by k so the ink line stays whole), closed by an
   inner curve that passes the fraction t of the way from the run's middle to the shape's centre. */
function patch(B, sh, s, L, k, t, wob = 1) {
  const n = sh.v.length, ct = sh.ctr, p = pb(B), at = (i) => (s + i) % n;
  p.M(...sc(sh.v[at(0)], k, ct));
  for (let i = 0; i < L - 1; i++) p.Q(...sc(sh.c[at(i)], k, ct), ...sc(sh.v[at(i + 1)], k, ct));
  const E = sc(sh.v[at(L - 1)], k, ct), S0 = sc(sh.v[at(0)], k, ct);
  let mx = 0, my = 0; for (let i = 0; i < L; i++) { mx += sh.v[at(i)][0]; my += sh.v[at(i)][1]; } mx /= L; my /= L;
  const M = [lerp(mx, ct[0], t), lerp(my, ct[1], t)];
  p.Q(2 * M[0] - (E[0] + S0[0]) / 2, 2 * M[1] - (E[1] + S0[1]) / 2, ...S0); p.Z(); return p.d;
}
/* the run of vertices facing a direction (screen angle dir, half width hw) */
function win(sh, dir, hw) {
  const n = sh.v.length, ct = sh.ctr, inc = sh.v.map((p) => { let d = Math.atan2(p[1] - ct[1], p[0] - ct[0]) - dir; d = ((d + 3 * Math.PI) % (2 * Math.PI)) - Math.PI; return Math.abs(d) <= hw; });
  let s = -1; for (let i = 0; i < n; i++) if (inc[i] && !inc[(i + n - 1) % n]) { s = i; break; }
  if (s < 0) { let b = 0, bd = 9; sh.v.forEach((p, i) => { let d = Math.atan2(p[1] - ct[1], p[0] - ct[0]) - dir; d = Math.abs(((d + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); if (d < bd) { bd = d; b = i; } }); return [b, 2]; }
  let L = 0; while (L < n && inc[(s + L) % n]) L++;
  return L < 2 ? [s, 2] : [s, Math.min(L, n - 1)];
}
const HI_DIR = -2.36, LO_DIR = 0.75;

/* one leaf clump or mound with the three tones: tn = [hi, base, lo] material names */
function clumpParts(B, rng, cx, cy, rx, ry, n, tn, o = {}) {
  const sh = ring(rng, cx, cy, rx, ry, n, { jit: o.jit, bulge: o.bulge }), R = sh.R, k = Math.max(0.72, 1 - 0.95 / R);
  const out = { base: full(B, sh), bf: V(tn[1]), lo: null, hi: null, lf: V(tn[2]), hf: V(tn[0]) };
  const [ls, ll] = win(sh, LO_DIR, 0.95); out.lo = patch(B, sh, ls, Math.min(ll, 4), k, 0.45);
  if (!o.noHi) { const [hs, hl] = win(sh, HI_DIR, 0.85); out.hi = patch(B, sh, hs, Math.min(hl, 4), k, 0.45); }
  return out;
}
const partEls = (q) => [inkEl(q.base, q.bf), pathEl(q.lo, q.lf), ...(q.hi ? [pathEl(q.hi, q.hf)] : [])];
function clump(B, rng, cx, cy, rx, ry, n, tn, o = {}) { return partEls(clumpParts(B, rng, cx, cy, rx, ry, n, tn, o)); }

/* kinds that mirror their shape in views 1 and 3; the others take a second variant of the seed there */
const MIRRORS = new Set(["broadleaf", "birch", "willow", "palm", "pine", "bush", "grass", "reeds"]);
/* ---- the common frame ------------------------------------------------------------------------ */
function ctx(kind, x, y, size, view, o = {}) {
  const S = o.scene?.S || o.S || 32;
  let ax = x, ay = y;
  if (o.scene) [ax, ay] = P(x, y, 0, view, S, { W: o.scene.W, D: o.scene.D, ox: o.scene.ox || 0, oy: o.scene.oy || 0 });
  return { kind, x, y, ax, ay, S, view, o, k: size * S / 32, size, sx: view & 1 ? -1 : 1, B: { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }, rng: rnd((o.seed ?? 1) * 7919 + hashStr(kind) + (MIRRORS.has(kind) ? 0 : (view & 1) * 101)) };
}
function finish(c, els, h, o = {}) {
  const { B, ax, ay, k, S } = c, rs = o.shadow ?? 0;
  let shadow = "";
  if (rs && !c.o.noShadow) { shadow = `<path d="${ellD(B, ax + rs * 0.28, ay + rs * 0.1, rs, rs * 0.46)}" fill="${SHADOW}"/>`; }
  const body = `<g stroke-linejoin="round" stroke-linecap="round">${els.join("")}</g>`;
  const r = o.r ?? 0.35 * c.size;
  const bb = c.o.scene ? [c.x - r, c.y - r, 0, c.x + r, c.y + r, Math.max(0.2, h / S)] : null;
  const svg = shadow + body;
  return { id: c.kind, svg, shadow, body, bb, bbox: [B.x0 - 1, B.y0 - 1, B.x1 + 1, B.y1 + 1], bytes: Buffer.byteLength(svg), flat: !!o.flat };
}
/* the iso screen unit vectors of a world axis and of the ground direction toward the viewer */
function frame(c, axis = "x") {
  const sv = (a) => { const [rx, ry] = rotVec(a === "x" ? 1 : 0, a === "x" ? 0 : 1, c.view); return [(rx - ry) * COS, (rx + ry) * 0.5]; };
  let u = sv(axis), w = sv(axis === "x" ? "y" : "x");
  if (u[0] < 0) u = [-u[0], -u[1]];
  if (w[1] < 0) w = [-w[0], -w[1]];
  return { u, w };
}
const pathEl = (d, fill, extra = "") => `<path d="${d}" fill="${fill}"${extra}/>`;
const inkEl = (d, fill) => pathEl(d, fill, ` stroke="${LINE}"`);
const strokeEl = (d, color, w, extra = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${f1(w)}"${extra}/>`;

/* ramps: five names from light to dark; a clump takes three in a row by depth (0 back, 1 middle, 2 front) */
const RAMP = {
  leaf: ["leaf-hi", "leaf", "leaf-lo", "pine", "pine-lo"],
  autumnA: ["marigold-hi", "marigold", "pumpkin", "pumpkin-lo", "red-lo"],
  autumnB: ["pumpkin-hi", "pumpkin", "pumpkin-lo", "red", "red-lo"],
  birch: ["canvas-hi", "leaf-hi", "leaf", "leaf-lo", "pine"],
  willow: ["moss-hi", "moss", "moss-lo", "leaf-lo", "pine-lo"],
  pine: ["pine-hi", "pine", "pine-lo", "pine-lo", "pine-lo"],
};
const byDepth = (r, d) => [r[2 - d], r[3 - d], r[4 - d]];
const TRI = (m) => [m + "-hi", m, m + "-lo"];

/* ---- the trunk: tapering, a root flare splitting into curved roots, bark lines -------------------- */
function trunk(c, o) {
  const { B, rng, sx, ax, ay } = c, { H, b, t } = o, lean = (o.lean || 0) * sx, sway = (o.sway || 0) * sx, pw = o.pow ?? 1.5;
  const tri = o.tri || TRI("wood");
  const cxAt = (u) => ax + lean * u + sway * Math.sin(u * Math.PI * 1.3), yAt = (u) => ay - H * u;
  const w = (u) => t + (b - t) * Math.pow(1 - u, pw);
  const us = [1, 0.62, 0.34, 0.18], Lp = us.map((u) => [cxAt(u) - w(u), yAt(u)]), Rp = us.map((u) => [cxAt(u) + w(u), yAt(u)]);
  const rl = 1.9 + rng() * 0.5, rr = 1.8 + rng() * 0.5, three = o.roots === 3 || (o.roots == null && rng() < 0.5);
  const tipL = [ax - rl * b, ay + 0.1 * b], tipR = [ax + rr * b, ay + 0.2 * b], tipF = [ax + (rng() - 0.5) * 0.6 * b, ay + 0.85 * b];
  const nL = [ax - 0.8 * b, ay + 0.1 * b], nR = [ax + 0.8 * b, ay + 0.1 * b], nM = [ax, ay + 0.3 * b];
  const L2 = Lp[3], R2 = Rp[3];
  const flareL = [L2[0] - 0.15 * b, tipL[1] - 0.15 * b], flareR = [R2[0] + 0.15 * b, tipR[1] - 0.15 * b];
  const p = pb(B); p.M(...Lp[0]); chain(p, Lp);
  p.Q(...flareL, ...tipL);
  const under = (a, d, k2) => { const m = mid(a, d); return [m[0], m[1] + k2 * b]; };
  if (three) { p.Q(...under(tipL, nL, 0.5), ...nL); p.Q(...under(nL, tipF, 0.6), ...tipF); p.Q(...under(tipF, nR, 0.6), ...nR); p.Q(...under(nR, tipR, 0.5), ...tipR); }
  else { p.Q(...under(tipL, nM, 0.6), ...nM); p.Q(...under(nM, tipR, 0.6), ...tipR); }
  p.Q(...flareR, ...R2); chain(p, [...Rp].reverse()); p.Z();
  const els = [inkEl(p.d, V(tri[1]))];
  // lo: the right side, inset from the ink line
  const ins = 0.7, lo = pb(B); lo.M(Rp[0][0] - ins, Rp[0][1]); chain(lo, Rp.map(([x, y]) => [x - ins, y]));
  lo.Q(flareR[0] - ins, flareR[1], tipR[0] - 1.2, tipR[1] - 0.4);
  lo.Q(...(three ? under(nR, tipR, 0.5) : under(nM, tipR, 0.6)).map((v, i) => v - (i ? 0.4 : 1)), ...(three ? nR : nM));
  lo.L(cxAt(0.18) + 0.2 * w(0.18), yAt(0.18)); chain(lo, [0.18, 0.34, 0.62, 1].map((u) => [cxAt(u) + 0.22 * w(u), yAt(u)]));
  lo.Z();
  els.push(pathEl(lo.d, V(tri[2])));
  const hi = pb(B); hi.M(Lp[0][0] + ins, Lp[0][1]); chain(hi, Lp.map(([x, y]) => [x + ins, y]));
  chain(hi, [[Lp[3][0] + ins, Lp[3][1]], ...[0.34, 0.62, 1].map((u) => [cxAt(u) - 0.4 * w(u), yAt(u)])]); hi.Z();
  els.push(pathEl(hi.d, V(tri[0])));
  // bark lines
  const bk = pb(B), nb = o.bark ?? 3;
  for (let i = 0; i < nb; i++) { const f = (i / Math.max(1, nb - 1) - 0.5) * 1.1, u0 = 0.16 + rng() * 0.15, u1 = u0 + 0.22 + rng() * 0.2; bk.M(cxAt(u0) + f * w(u0), yAt(u0)); bk.Q(cxAt((u0 + u1) / 2) + (f + 0.15) * w(u0), yAt((u0 + u1) / 2), cxAt(u1) + f * w(u1), yAt(u1)); }
  els.push(strokeEl(bk.d, V(tri[2]), 0.9));
  return { els, top: [cxAt(1), yAt(1)], at: (u) => [cxAt(u), yAt(u)], w };
}
function branches(c, list, tri) {
  const { B } = c, p = pb(B);
  for (const [S0, E0, w0, w1, bend] of list) {
    const dx = E0[0] - S0[0], dy = E0[1] - S0[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const m = [(S0[0] + E0[0]) / 2 + nx * bend, (S0[1] + E0[1]) / 2 + ny * bend];
    p.M(S0[0] + nx * w0, S0[1] + ny * w0); p.Q(m[0] + nx * (w0 + w1) / 2, m[1] + ny * (w0 + w1) / 2, E0[0] + nx * w1, E0[1] + ny * w1);
    p.L(E0[0] - nx * w1, E0[1] - ny * w1); p.Q(m[0] - nx * (w0 + w1) / 2, m[1] - ny * (w0 + w1) / 2, S0[0] - nx * w0, S0[1] - ny * w0); p.Z();
  }
  return inkEl(p.d, V(tri[1]));
}

/* ---- leafy trees -------------------------------------------------------------------------------- */
const OAK = [[0, -0.58, 0.5, 0], [-0.6, -0.36, 0.46, 0], [0.62, -0.3, 0.44, 0], [-0.8, 0.02, 0.4, 1], [0.82, 0.08, 0.38, 1], [-0.62, 0.36, 0.37, 2], [0.62, 0.4, 0.35, 2], [0.02, -0.3, 0.36, 0], [-0.3, 0.64, 0.2, 2]];
const BIRCH = [[0.02, -0.82, 0.3, 0], [-0.46, -0.56, 0.3, 0], [0.44, -0.62, 0.29, 0], [-0.2, -0.3, 0.29, 1], [0.3, -0.2, 0.28, 1], [-0.66, -0.12, 0.27, 2], [0.68, -0.02, 0.26, 2], [0.0, 0.12, 0.24, 2]];
function leafTree(c, cfg) {
  const { B, rng, sx, ax, ay, k } = c, R = cfg.R * k, H = cfg.H * k;
  const cx = ax + (cfg.lean || 0) * sx * R, cy = ay - H;
  const keep = cfg.layout.slice(0, cfg.count ?? cfg.layout.length);
  const cl = keep.map(([dx, dy, r, d], i) => ({ x: cx + (dx * sx + (rng() - 0.5) * 0.12) * R, y: cy + (dy + (rng() - 0.5) * 0.1) * R, r: r * (0.92 + rng() * 0.22) * R, d, i }));
  const ramp = (i) => RAMP[cfg.ramps[i % cfg.ramps.length]];
  const nl = (r) => 6;
  const make = (m) => clump(B, rng, m.x, m.y, m.r * cfg.sq, m.r * 0.86, nl(m.r), byDepth(ramp(m.i), m.d), { noHi: (m.d === 0 && cfg.thin) || (m.d === 1 && m.i % 2) });
  const els = [];
  const tr = trunk(c, { H: H + 0.12 * R, b: cfg.b * R, t: cfg.t * R, lean: (cfg.lean || 0) * R, sway: cfg.sway * R, tri: cfg.tri, bark: cfg.bark, roots: cfg.roots, pow: cfg.pow });
  { const bk = cl.filter((q) => q.d === 0).map((m) => clumpParts(B, rng, m.x, m.y, m.r * cfg.sq, m.r * 0.86, nl(m.r), byDepth(ramp(m.i), 0), { noHi: true }));
    const mg = (key) => bk.map((q) => q[key]).join("");
    for (const g of [0, 1, 2]) { const pick = bk.filter((q) => q.bf === bk[g]?.bf); }
    // one ink path per tone of the back tier (clumps of the same ramp share a fill)
    for (const q of bk) els.push(inkEl(q.base, q.bf)); }
  const top = tr.top, bl = cfg.branches.map(([ex, ey, w0, w1, bend]) => [[top[0], top[1] + 0.2 * R], [cx + ex * sx * R, cy + ey * R], w0 * R, w1 * R, bend * R * sx]);
  els.push(branches(c, bl, cfg.tri), ...tr.els);
  for (const m of cl.filter((q) => q.d > 0)) els.push(...make(m));
  const fr = cfg.fruit;
  if (fr) {
    const pts = [];
    for (const m of cl.filter((q) => q.d > 0)) for (let j = 0; j < 2; j++) { const a = 0.4 + rng() * 1.8; pts.push([m.x + Math.cos(a) * m.r * 0.6, m.y + Math.sin(a) * m.r * 0.4]); }
    els.push(strokeEl(dotsD(B, pts), LINE, 4.6 * Math.max(1, k * 0.9)), strokeEl(dotsD(B, pts), V(fr), 3.2 * Math.max(1, k * 0.9)), strokeEl(dotsD(B, pts.map(([x, y]) => [x - 0.6, y - 0.7])), V(fr + "-hi"), 1.1));
  }
  return finish(c, els, H + 0.95 * R, { shadow: 0.72 * R, r: cfg.r ?? 0.32 * c.size });
}
/* Broadleaf (oak-like). opts: seed, autumn, tall (extra trunk height in px), trunkW (a multiplier). size 0.6, 1, 1.4 */
export function broadleaf(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("broadleaf", x, y, size, view, o);
  return leafTree(c, { R: 34, H: 41 + (o.tall || 0) / c.k, layout: OAK, count: size < 0.8 ? 7 : 9, sq: 1.12, ramps: o.autumn ? ["autumnA", "autumnB"] : ["leaf"], b: 0.2 * (o.trunkW || 1), t: 0.1 * (o.trunkW || 1), sway: 0.05 * (c.rng() - 0.5) * 2, lean: (c.rng() - 0.5) * 0.12, branches: [[-0.5, -0.22, 0.07, 0.025, 0.1], [0.52, -0.3, 0.07, 0.025, -0.08], [0.0, -0.5, 0.05, 0.02, 0.05]], tri: TRI("wood"), thin: true, fruit: o.fruit, bark: 2 });
}
export function fruitTree(x, y, size = 1, view = 0, o = {}) { const r = broadleaf(x, y, size, view, { ...o, fruit: o.fruit || "red" }); r.id = "fruitTree"; return r; }
/* Birch: a slim pale trunk with dark marks, an airy lighter crown. */
export function birch(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("birch", x, y, size, view, o);
  const r = leafTree(c, { R: 33, H: 48, layout: BIRCH, count: 8, sq: 1.05, ramps: ["birch"], b: 0.1, t: 0.055, sway: 0.1 * (c.rng() - 0.5) * 2, lean: (c.rng() - 0.5) * 0.16, branches: [[-0.4, -0.35, 0.04, 0.015, 0.06], [0.42, -0.4, 0.04, 0.015, -0.05], [0.02, -0.7, 0.03, 0.012, 0.03]], tri: TRI("cream"), bark: 0, roots: 2, pow: 1.8, r: 0.25 * size });
  // dark bark marks across the pale trunk
  const { B, rng, ax, ay, k } = c, p = pb(B), n = 6; for (let i = 0; i < n; i++) { const yy = ay - (6 + i * 7 + rng() * 3) * k, xx = ax + (rng() - 0.5) * 2.2 * k + c.sx * 0.6 * i * 0.3 * k, w = (1.6 + rng() * 2) * k; p.M(xx - w / 2, yy); p.L(xx + w / 2, yy + 0.3); }
  const at = r.body.indexOf("</g>"); r.body = r.body.slice(0, at) + strokeEl(p.d, V("hole"), 1.5 * Math.max(0.8, k * 0.8)) + r.body.slice(at);
  r.svg = r.shadow + r.body; r.bytes = Buffer.byteLength(r.svg); r.bbox = [B.x0 - 1, B.y0 - 1, B.x1 + 1, B.y1 + 1]; return r;
}
/* Willow: a drooping dome with hanging strands. */
const WILLOW = [[-0.5, -0.3, 0.5, 0], [0.5, -0.3, 0.5, 0], [0.0, -0.58, 0.46, 0], [-0.72, -0.02, 0.34, 1], [0.72, -0.02, 0.34, 1], [0.0, -0.12, 0.38, 2]];
export function willow(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("willow", x, y, size, view, o), R0 = 32;
  const r = leafTree(c, { R: R0, H: 36, layout: WILLOW, sq: 1.15, ramps: ["willow"], b: 0.2, t: 0.12, sway: 0.06 * (c.rng() - 0.5) * 2, lean: (c.rng() - 0.5) * 0.1, branches: [[-0.4, -0.3, 0.07, 0.025, 0.08], [0.4, -0.3, 0.07, 0.025, -0.06]], tri: TRI("woodDark"), thin: true, bark: 3, r: 0.32 * size });
  const { B, rng, ax, ay, k, sx } = c, R = R0 * k, cy = ay - 36 * k;
  const strand = (p, i, n, lenK) => { const f = (i + 0.5) / n * 2 - 1, x0 = ax + f * R * 1.02, y0 = cy + (0.05 + 0.3 * f * f) * R, len = (0.45 + rng() * 0.5) * R * lenK * (1.1 - 0.3 * Math.abs(f)), dx = (rng() - 0.5) * 3 * k - f * 2 * k; p.M(x0, y0); p.Q(x0 + dx * 0.6, y0 + len * 0.5, x0 + dx, y0 + len); };
  const back = pb(B), front = pb(B), hi = pb(B);
  for (let i = 0; i < 7; i++) strand(back, i, 7, 0.85);
  for (let i = 0; i < 9; i++) strand(front, i, 9, 1);
  // light strands, thin, over the front ones on the lit side
  for (let i = 0; i < 3; i++) { const f = -0.8 + i * 0.4, x0 = ax + f * R * 1.0 - 1.2 * k, y0 = cy + (0.1 + 0.3 * f * f) * R; hi.M(x0, y0); hi.Q(x0 - 0.5 * k, y0 + 0.35 * R, x0 - 1 * k, y0 + (0.5 + rng() * 0.3) * R); }
  const els = [strokeEl(back.d, LINE, 3.2 * Math.max(1, k)), strokeEl(back.d, V("moss-lo"), 1.9 * Math.max(1, k))];
  const front2 = [strokeEl(front.d, LINE, 3.2 * Math.max(1, k)), strokeEl(front.d, V("moss"), 1.9 * Math.max(1, k)), strokeEl(hi.d, V("moss-hi"), 0.9)];
  // back strands go under the crown (after the trunk is drawn), front strands over it
  const g0 = r.body.indexOf(">") + 1, g1 = r.body.lastIndexOf("</g>");
  const inner = r.body.slice(g0, g1), firstClump = inner.indexOf("<path");
  r.body = r.body.slice(0, g0) + els.join("") + inner + front2.join("") + r.body.slice(g1);
  r.svg = r.shadow + r.body; r.bytes = Buffer.byteLength(r.svg); r.bbox = [B.x0 - 1, B.y0 - 1, B.x1 + 1, B.y1 + 1]; r.id = "willow"; return r;
}

/* ---- feathered fronds (palm, fern) ---------------------------------------------------------------- */
function frond(p, K, th, L, o = {}) {
  const m = o.m ?? 4, g = o.g ?? 1, wd = o.wd ?? 0.2, dx = Math.cos(th), up = -Math.sin(th), side = dx < 0 ? -1 : 1;
  // an arch: out and up, then drooping; the upper edge is smooth, the lower edge is cut into hanging leaflets
  const rib = (t) => [K[0] + (side * Math.max(0.35, Math.abs(dx))) * L * t, K[1] - up * L * 1.0 * t + g * L * 0.7 * t * t];
  const top = [], low = [];
  for (let j = 0; j <= m; j++) { const t = j / m, r = rib(t), w = wd * L * Math.sin(Math.PI * Math.min(0.96, t * 0.9 + 0.08)) ** 0.7; top.push([r[0], r[1] - 0.28 * w]); }
  for (let j = m; j >= 1; j--) { const t = j / m, t0 = (j - 0.5) / m, r = rib(t), r0 = rib(t0), ln = wd * L * 1.5 * Math.sin(Math.PI * Math.min(0.96, t * 0.9 + 0.08)) ** 0.7; low.push([r[0] - side * 0.1 * ln, r[1] + ln], [r0[0], r0[1] + 0.2 * ln]); }
  p.M(...rib(0)); chain(p, [rib(0), ...top.slice(1)]); for (const q of low) p.L(...q); p.Z();
}
/* Palm: a curved trunk in segments with ring marks, 8 arching feathered fronds that droop, coconuts. */
export function palm(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("palm", x, y, size, view, o), { B, rng, sx, ax, ay, k } = c, H = 74 * k, R = 46 * k;
  const lean = (0.18 + rng() * 0.2) * H * 0.5;
  const tr = trunk(c, { H, b: 4.6 * k, t: 3.2 * k, lean, sway: -0.1 * H * 0.2, tri: TRI("cork"), bark: 0, roots: 2, pow: 0.9 });
  const els = [...tr.els], K = [tr.top[0], tr.top[1] + 1.5 * k];
  const rp = pb(B); for (let i = 1; i <= 9; i++) { const u = i / 10.5, [cx2, y2] = tr.at(u), w = tr.w(u); rp.M(cx2 - w, y2); rp.Q(cx2, y2 + 1.8 * k, cx2 + w, y2); }
  els.push(strokeEl(rp.d, V("cork-lo"), 0.9));
  const n = o.fronds || 8, fr = [];
  for (let i = 0; i < n; i++) { const th = Math.PI + ((i + 0.5) / n) * Math.PI + (rng() - 0.5) * 0.2, up = -Math.sin(th); fr.push({ th, L: R * (0.95 + rng() * 0.2) * (0.75 + 0.3 * up), up }); }
  fr.push({ th: Math.PI / 2 + (rng() - 0.5) * 0.9, L: R * 0.78, up: -1, front: true });
  fr.sort((a, b) => b.up - a.up);
  const paint = (f) => { const p = pb(B), cs = Math.cos(f.th); frond(p, K, f.th, f.L, { m: 5, wd: 0.17, g: 0.9 + 0.7 * Math.abs(cs) }); return inkEl(p.d, V(cs < -0.3 ? "leaf-hi" : cs > 0.3 ? "leaf-lo" : "leaf")); };
  for (const f of fr.filter((f) => f.up > 0.45)) els.push(paint(f));
  const nuts = [[-2.4, 2.6], [0.8, 3.4], [2.8, 2.2]].map(([a, b]) => [K[0] + a * k, K[1] + b * k]);
  els.push(strokeEl(dotsD(B, nuts), LINE, 5.4 * Math.max(1, k)), strokeEl(dotsD(B, nuts), V("woodDark"), 3.8 * Math.max(1, k)), strokeEl(dotsD(B, nuts.map(([a, b]) => [a - 0.7, b - 0.8])), V("woodDark-hi"), 1.1));
  for (const f of fr.filter((f) => f.up <= 0.45)) els.push(paint(f));
  return finish(c, els, H + 0.4 * R, { shadow: 0.55 * R, r: 0.28 * size });
}

/* ---- pine --------------------------------------------------------------------------------------- */
/* Pine: tiered boughs with ragged edges. opts: snow, tiers (4 to 6). */
export function pine(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("pine", x, y, size, view, o), { B, rng, sx, ax, ay, k } = c, R = 26 * k, nT = o.tiers || 4;
  const tr = trunk(c, { H: 0.8 * R, b: 0.13 * R, t: 0.1 * R, tri: TRI("woodDark"), bark: 2, roots: 2, lean: 0 });
  const els = [...tr.els];
  const ytb = ay - 0.36 * R;
  for (let i = 0; i < nT; i++) {
    const w = R * (1 - 0.16 * i * (5 / nT) - 0.02 * i), yb = ytb - i * 0.5 * R * (5 / nT) * 0.95, th = 0.45 * R + 0.7 * w, jx = (rng() - 0.5) * 0.06 * R;
    const apex = [ax + jx + sx * 0.02 * R, yb - th], m = Math.max(4, Math.round(w / (4.4 * k)) + 1), vs = [apex, [ax - w, yb]], cs = [];
    const base = (s) => yb + 0.3 * w * Math.sin(Math.PI * s);
    const sw = (2 * w) / m;
    for (let j = 0; j <= m; j++) { const s = j / m; if (j) { const s2 = (j - 0.5) / m; vs.push([ax - w + 2 * w * s2, base(s2) - 0.55 * sw * (0.7 + rng() * 0.5)]); } if (j > 0 && j < m) { vs.push([ax - w + 2 * w * s + (rng() - 0.5) * 0.4 * sw, base(s) + (0.1 + rng() * 0.28) * sw]); } else if (j === m) vs.push([ax + w, yb + 0.05 * w]); }
    // vs: apex, left tip, notch, tip, notch, tip ..., right tip (the last is pushed in the loop)
    const n = vs.length; vs.splice(n - 1, 1); // remove the duplicate right tip pushed at j == m, then add one tip
    vs.push([ax + w, yb + 0.05 * w]);
    for (let j = 0; j < vs.length; j++) {
      const a = vs[j], b = vs[(j + 1) % vs.length], mm = mid(a, b);
      if (j === 0) cs.push([mm[0] + 0.07 * w, mm[1] - 0.04 * th]); // apex to left tip, hollowed
      else if (j === vs.length - 1) cs.push([mm[0] - 0.07 * w, mm[1] - 0.04 * th]);
      else cs.push([mm[0], mm[1] + 0.12 * Math.hypot(b[0] - a[0], b[1] - a[1]) * (j % 2 ? 1 : 0.4)]);
    }
    const ctr = [ax, yb - th * 0.45], sh = { v: vs, c: cs, ctr, R: w * 0.8 }, kk = Math.max(0.8, 1 - 0.9 / w);
    els.push(inkEl(full(B, sh), V("pine")));
    const nv = vs.length, near = (X) => { let b = 1, bd = 9e9; for (let j = 2; j < nv; j++) { const d = Math.abs(vs[j][0] - X); if (d < bd) { bd = d; b = j; } } return b; };
    const th2 = near(ax - 0.3 * w), tl = near(ax + 0.15 * w);
    els.push(pathEl(patch(B, sh, tl, nv - tl + 1, kk, 0.4, 0.5), V("pine-lo")));
    if (!o.snow || i > nT - 3) els.push(pathEl(patch(B, sh, 0, th2 + 1, kk, 0.45, 0.5), V("pine-hi")));
    if (o.snow) {
      const f = 0.68, Lf = [lerp(apex[0], ax - w, f), lerp(apex[1], yb, f)], Rf = [lerp(apex[0], ax + w, f), lerp(apex[1], yb, f)], q = 4, sv = [apex, Lf], sc2 = [[mid(apex, Lf)[0] + 0.04 * w, mid(apex, Lf)[1]]];
      for (let j = 1; j <= q; j++) { const t = j / (q + 1), px = lerp(Lf[0], Rf[0], t), py = lerp(Lf[1], Rf[1], t) + (j % 2 ? 0.2 : 0.04) * th * (0.6 + 0.4 * Math.sin(Math.PI * t)); sv.push([px, py]); }
      sv.push(Rf);
      const nn = sv.length, scs = []; for (let j = 0; j < nn; j++) { const a = sv[j], b = sv[(j + 1) % nn], mm = mid(a, b); scs.push(j === 0 ? sc2[0] : j === nn - 1 ? [mm[0] - 0.04 * w, mm[1]] : [mm[0], mm[1] + 0.09 * th]); }
      const ssh = { v: sv, c: scs, ctr: [ax, lerp(apex[1], yb, 0.28)], R: w * 0.7 };
      els.push(inkEl(full(B, ssh), V("snow")));
    }
  }
  return finish(c, els, ytb - ay + (nT * 0.5 + 0.7) * R, { shadow: 0.8 * R, r: 0.22 * size });
}

/* ---- low plants ----------------------------------------------------------------------------------- */
/* Bush (round, lobed). opts: autumn, mat (a ramp name), flowers. */
export function bush(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("bush", x, y, size, view, o), { B, rng, sx, ax, ay, k } = c, R = 15 * k, rp = RAMP[o.ramp || (o.autumn ? "autumnA" : "leaf")];
  const L = [[0.0, -0.5, 0.62, 0], [-0.55, -0.1, 0.52, 1], [0.58, -0.05, 0.5, 2]];
  const els = [];
  for (const [dx, dy, r, d] of L) els.push(...clump(B, rng, ax + dx * sx * R, ay - R * 0.5 + dy * R * 0.9, r * R * 1.2, r * R, 6, byDepth(rp, d), { noHi: d === 0 }));
  return finish(c, els, 1.7 * R, { shadow: 1.05 * R, r: 0.25 * size });
}
/* Hedge segment along a world axis. opts: axis "x" or "y", len (world units, 2). */
export function hedge(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("hedge", x, y, size, view, o), { B, rng, ax, ay, k, S } = c, { u } = frame(c, o.axis || "x"), R = 11 * k, len = (o.len || 2) * S * c.size, n = Math.max(3, Math.round(len / (1.5 * R))), els = [];
  const cl = []; for (let i = 0; i < n; i++) { const s = (i / (n - 1) - 0.5) * len; cl.push([ax + u[0] * s, ay + u[1] * s + (rng() - 0.5) * 1.5 * k]); }
  cl.sort((a, b) => a[1] - b[1]);
  cl.forEach((q, i) => els.push(...clump(B, rng, q[0], q[1] - R * 0.7, R * 1.15, R * 0.95, 6, byDepth(RAMP.leaf, 1 + (i % 2)), { noHi: i === 0 })));
  const r = finish(c, els, 2 * R, { shadow: len * 0.55, r: 0.25 * size });
  if (c.o.scene) { const hl = (o.len || 2) / 2 * c.size, [dx, dy] = (o.axis || "x") === "x" ? [hl, 0.3 * c.size] : [0.3 * c.size, hl]; r.bb = [c.x - dx, c.y - dy, 0, c.x + dx, c.y + dy, 0.8]; }
  return r;
}
/* Fern: a rosette of arching feathered fronds. */
export function fern(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("fern", x, y, size, view, o), { B, rng, ax, ay, k } = c, R = 15 * k, K = [ax, ay - 1 * k];
  const fr = []; for (let i = 0; i < 7; i++) fr.push({ th: Math.PI + ((i + 0.5) / 7) * Math.PI + (rng() - 0.5) * 0.25, L: R * (0.8 + rng() * 0.4) });
  const tri = [[], [], []], els = [];
  for (const f of fr) { const cs = Math.cos(f.th); tri[cs < -0.3 ? 0 : cs > 0.3 ? 2 : 1].push(f); }
  [1, 0, 2].forEach((g) => { if (!tri[g].length) return; const p = pb(B); for (const f of tri[g]) frond(p, K, f.th, f.L, { m: 3, wd: 0.22, g: 1.1 }); els.push(inkEl(p.d, V(["leaf-hi", "leaf", "leaf-lo"][g]))); });
  return finish(c, els, 0.9 * R, { shadow: 0.8 * R, r: 0.2 * size });
}
/* Grass tuft: curved blades in three tones. */
export function grass(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("grass", x, y, size, view, o), { B, rng, sx, ax, ay, k } = c, groups = [pb(B), pb(B), pb(B)], H = 11 * k;
  for (let i = 0; i < 7; i++) {
    const f = (i / 6 - 0.5) * 2, bx = ax + f * 3.5 * k, h = H * (0.6 + rng() * 0.5) * (1 - 0.25 * Math.abs(f)), lean = (f * 3.2 + (rng() - 0.5) * 2) * k * sx, g = f < -0.35 ? 2 : f > 0.35 ? 0 : 1, p = groups[[2, 1, 0][g] === g ? g : g];
    const gp = groups[i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2]; const q = f < -0.3 ? groups[2] : f > 0.3 ? groups[0] : groups[1];
    q.M(bx - 1.3 * k, ay); q.Q(bx + lean * 0.3, ay - h * 0.55, bx + lean, ay - h); q.Q(bx + lean * 0.6 + 0.3 * k, ay - h * 0.5, bx + 1.3 * k, ay); q.Z();
  }
  const els = [inkEl(groups[0].d, V("leaf-lo")), inkEl(groups[1].d, V("leaf")), inkEl(groups[2].d, V("leaf-hi"))].filter((e, i) => groups[i].d);
  return finish(c, els, H, { shadow: 5 * k, r: 0.12 * size });
}
/* Flower clump. opts.color: a material name (rose, marigold, red, blue, cream). */
export function flowers(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("flowers", x, y, size, view, o), { B, rng, ax, ay, k } = c, col = o.color || "rose", lf = pb(B), st = pb(B), pts = [], H = 11 * k;
  for (let i = 0; i < 5; i++) { const f = (i / 4 - 0.5) * 2, bx = ax + f * 4.5 * k, h = H * (0.65 + rng() * 0.4), tx = bx + f * 1.5 * k; st.M(bx, ay); st.L(tx, ay - h); pts.push([tx, ay - h]); }
  for (let i = 0; i < 4; i++) { const f = (i / 3 - 0.5) * 2, bx = ax + f * 4 * k, h = 5 * k * (0.7 + rng() * 0.5), l = f * 3.4 * k; lf.M(bx - 1.4 * k, ay); lf.Q(bx + l * 0.3, ay - h * 0.6, bx + l, ay - h); lf.Q(bx + l * 0.5 + 0.4 * k, ay - h * 0.4, bx + 1.4 * k, ay); lf.Z(); }
  const dk = Math.max(1, k);
  const els = [inkEl(lf.d, V("leaf")), strokeEl(st.d, LINE, 2 * dk), strokeEl(st.d, V("pine"), 0.9 * dk), strokeEl(dotsD(B, pts), LINE, 5.2 * dk), strokeEl(dotsD(B, pts), V(col), 3.8 * dk), strokeEl(dotsD(B, pts.map(([a, b]) => [a - 0.6, b - 0.7])), V(col + "-hi"), 1.3)];
  return finish(c, els, H + 2, { shadow: 5.5 * k, r: 0.15 * size });
}
/* Reeds with cattail heads, for the water's edge. */
export function reeds(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("reeds", x, y, size, view, o), { B, rng, sx, ax, ay, k } = c, bl = pb(B), hi = pb(B), tails = [], dk = Math.max(1, k);
  for (let i = 0; i < 7; i++) { const f = (i / 6 - 0.5) * 2, bx = ax + f * 5 * k, h = (22 + rng() * 16) * k * (1 - 0.2 * Math.abs(f)), l = (f * 4 + (rng() - 0.5) * 3) * k * sx; bl.M(bx, ay); bl.Q(bx + l * 0.2, ay - h * 0.6, bx + l, ay - h); hi.M(bx - 0.6, ay); hi.Q(bx + l * 0.2 - 0.6, ay - h * 0.6, bx + l - 0.4, ay - h * 0.8); if (i === 2 || i === 4) tails.push([bx + l * 0.93, ay - h * 0.9, bx + l, ay - h * 0.78]); }
  const tp = pb(B); for (const [a, b, c2, d] of tails) { tp.M(a, b); tp.L(c2, d - 4 * k); }
  const els = [strokeEl(bl.d, LINE, 3 * dk), strokeEl(bl.d, V("leaf"), 1.7 * dk), strokeEl(tp.d, LINE, 5 * dk), strokeEl(tp.d, V("cork-lo"), 3.3 * dk)];
  return finish(c, els, 40 * k, { shadow: 7 * k, r: 0.18 * size });
}

/* ---- rocks -------------------------------------------------------------------------------------- */
function rockFaces(B, rng, cx, cy, rx, h, o = {}) {
  const n = o.n || 6, ry = rx * 0.56, g = [], m = [], t = [], ang = [], ph = rng() * 6;
  for (let i = 0; i < n; i++) { const a = ph + (i / n) * Math.PI * 2 + (rng() - 0.5) * 0.4, r = 1 + (rng() - 0.5) * 0.3; ang.push(a); g.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]); }
  const h1 = h * (0.5 + rng() * 0.15), h2 = h;
  g.forEach((p, i) => { const a = ang[i], sh = 0.86 + rng() * 0.1; m.push([cx + (p[0] - cx) * sh, cy + (p[1] - cy) * sh - h1 * (0.85 + rng() * 0.3)]); t.push([cx + (p[0] - cx) * (0.42 + rng() * 0.12), cy + (p[1] - cy) * (0.42 + rng() * 0.12) - h2 * (0.9 + rng() * 0.2)]); });
  const polys = [], tone = (a, up) => { const c2 = Math.cos(a); return up ? (c2 < -0.45 ? 0 : c2 < 0.35 ? 1 : 2) : (c2 < -0.2 ? 1 : 2); };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = ang[i] + (ang[j] - ang[i] + (j === 0 ? Math.PI * 2 : 0)) / 2, sn = Math.sin(a);
    if (sn > -0.25) polys.push({ pts: [g[i], g[j], m[j], m[i]], tone: tone(a, false) });
    if (sn > -0.7) polys.push({ pts: [m[i], m[j], t[j], t[i]], tone: tone(a, true) });
  }
  polys.push({ pts: t, tone: 0, top: true });
  return polys;
}
function rockEls(B, polys, tones, snowTop) {
  const g = [[], [], []];
  for (const q of polys) { const tn = q.top ? (snowTop ? "top" : 0) : q.tone; g[q.top ? 0 : q.tone].push(q); }
  const els = [];
  for (const tIdx of [2, 1, 0]) { if (!g[tIdx].length) continue; const p = pb(B); for (const q of g[tIdx]) { p.M(...q.pts[0]); for (let i = 1; i < q.pts.length; i++) p.L(...q.pts[i]); p.Z(); } els.push(inkEl(p.d, V(tones[tIdx]))); }
  return els;
}
/* Boulder with flat faces in three tones. opts: moss, snow. */
export function boulder(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("boulder", x, y, size, view, o), { B, rng, ax, ay, k } = c, rx = 11 * k, h = 11 * k;
  const polys = rockFaces(B, rng, ax, ay - 1 * k, rx, h, {});
  const cap = o.snow ? "snow" : o.moss ? "moss" : null;
  const els = rockEls(B, polys, TRI("stone"));
  if (cap) { // the top and the lit upper faces take the cap's tones
    const p = [pb(B), pb(B), pb(B)]; for (const q of polys) { if (!q.top && q.pts[0][1] < ay - h * 0.3) continue; const tIdx = q.top ? 0 : q.tone; if (!q.top && q.pts[3][1] > ay - h * 0.55) continue; p[q.top ? 0 : Math.min(2, q.tone + 0)].M(...q.pts[0]); for (let i = 1; i < q.pts.length; i++) p[q.top ? 0 : Math.min(2, q.tone)].L(...q.pts[i]); p[q.top ? 0 : Math.min(2, q.tone)].Z(); }
    const t3 = TRI(cap); [2, 1, 0].forEach((i) => { if (p[i].d) els.push(inkEl(p[i].d, V(t3[i]))); });
  }
  return finish(c, els, h + 4 * k, { shadow: 1.1 * rx, r: 0.3 * size });
}
/* A pile of three rocks, back to front. */
export function rocks(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("rocks", x, y, size, view, o), { B, rng, sx, ax, ay, k } = c, els = [];
  const spec = [[-0.3 * sx, -0.5, 8.5, 9], [0.65 * sx, -0.15, 6.5, 6], [-0.35 * sx, 0.3, 5.5, 5]];
  for (const [dx, dy, rx, h] of spec) { const polys = rockFaces(B, rng, ax + dx * 12 * k, ay + dy * 6 * k - 1 * k, rx * k, h * k, { n: 5 }); els.push(...rockEls(B, polys, TRI("stone"))); }
  if (o.moss) { const p = pb(B); p.M(ax - 7 * k, ay - 14 * k); p.Q(ax - 3 * k, ay - 17 * k, ax + 1 * k, ay - 13 * k); p.Q(ax - 2 * k, ay - 11 * k, ax - 7 * k, ay - 14 * k); p.Z(); els.push(inkEl(p.d, V("moss"))); }
  return finish(c, els, 18 * k, { shadow: 17 * k, r: 0.5 * size });
}

/* ---- smoke ---------------------------------------------------------------------------------------- */
/* A rising plume of puffs that grow and thin out. opts: puffs (3 to 5), wind (px drift per puff, default 3). */
export function smoke(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("smoke", x, y, size, view, o), { B, rng, sx, ax, ay, k } = c, n = o.puffs || 4, els = [], wind = (o.wind ?? 3) * sx;
  let px = ax, py = ay;
  for (let j = 0; j < n; j++) {
    const r = (3 + j * 1.9) * k, op = 0.92 - j * (0.5 / n), sh = ring(rng, px, py - r * 0.6, r * 1.15, r * 0.95, 6, { jit: 0.12, bulge: 0.42 });
    els.push(`<g opacity="${f1(op)}">${inkEl(full(B, sh), V("stone-hi"))}${pathEl(patch(B, sh, ...win(sh, LO_DIR, 1.1).reduce((a, v, i) => (i ? [a[0], v, Math.max(0.78, 1 - 0.9 / r), 0.5] : [v]), []).slice(0, 4)), V("stone"))}</g>`);
    px += (wind + (rng() - 0.5) * 3) * k; py -= (r * 1.35 + 2.5 * k);
  }
  return finish(c, els, (py - ay) * -1, { shadow: 0, r: 0.1 * size });
}

/* ---- the ground ------------------------------------------------------------------------------------ */
/* a mound: Lp, scalloped bottom, Rp, then a crest over a shoulder and the peak; hi upper left, lo lower right */
function moundEls(B, rng, cx, cy, rx, h, tn, o = {}) {
  const ry = rx * 0.42, m = o.m || Math.max(4, Math.round(rx / 7)), v = [], c = [];
  const Lp = [cx - rx, cy], Rp = [cx + rx * (0.9 + rng() * 0.2), cy + ry * 0.1];
  v.push(Lp);
  for (let i = 1; i <= m; i++) { const a = Math.PI - (i / (m + 1)) * Math.PI, r = 1 + (rng() - 0.5) * 0.18; v.push([cx + Math.cos(a) * rx * 0.97 * r, cy + 0.05 * ry + Math.sin(a) * ry * r]); }
  v.push(Rp);
  const pk = [cx + (rng() - 0.5) * rx * 0.5, cy - h], P1 = [cx + rx * (0.45 + rng() * 0.15), cy - h * (0.5 + rng() * 0.2)], P2 = [cx - rx * (0.5 + rng() * 0.15), cy - h * (0.4 + rng() * 0.25)];
  v.push(P1, pk, P2);
  const n = v.length;
  for (let i = 0; i < n; i++) { const a = v[i], b = v[(i + 1) % n], mm = mid(a, b), ch = Math.hypot(b[0] - a[0], b[1] - a[1]); if (i < m + 1) c.push([mm[0], mm[1] + 0.3 * ch * (0.8 + rng() * 0.4)]); else c.push([mm[0] + (i === m + 1 ? 0.15 : 0) * ch, mm[1] - 0.22 * ch]); }
  const sh = { v, c, ctr: [cx, cy - h * 0.35], R: rx * 0.7 }, k = Math.max(0.8, 1 - 0.9 / rx);
  const els = [inkEl(full(B, sh), V(tn[1]))];
  els.push(pathEl(patch(B, sh, m - 0, 4, k, 0.5, 0.8), V(tn[2])), pathEl(patch(B, sh, m + 3, 4, k, 0.55, 0.8), V(tn[0])));
  return els;
}
/* a banked wall (snow or sand): a straight back edge against the wall, a scalloped front edge on the ground */
function bankEls(c, tn, o) {
  const { B, rng, ax, ay, k } = c, { u, w } = frame(c, o.axis || "x"), L = (o.len || 1.4) * c.S * 0.5 * c.size, Dq = (o.depth || 0.55) * c.S * c.size, hw = (o.h || 0.5) * c.S * c.size;
  const pt = (s, q, t) => [ax + u[0] * s + w[0] * q, ay + u[1] * s + w[1] * q - t];
  const A = pt(-L, 0, hw * 0.28), Bp = pt(L, 0, hw * 0.22), BG = pt(L, Dq * 0.55, 0), AG = pt(-L, Dq * 0.5, 0);
  const m = Math.max(3, Math.round(L / (5 * k))), v = [A, Bp, BG], cs = [];
  for (let i = 1; i <= m; i++) { const s = lerp(L, -L, i / (m + 1)); v.push(pt(s, Dq * (0.8 + 0.2 * Math.sin(Math.PI * i / (m + 1)) + (rng() - 0.5) * 0.15), 0)); }
  v.push(AG);
  const n = v.length;
  for (let i = 0; i < n; i++) { const a = v[i], b = v[(i + 1) % n], mm = mid(a, b), ch = Math.hypot(b[0] - a[0], b[1] - a[1]); if (i === 0) cs.push(pt(0, 0, hw * 1.75)); else if (i === 1) cs.push(pt(L * 1.08, Dq * 0.1, hw * 0.05)); else if (i === n - 1) cs.push(pt(-L * 1.08, Dq * 0.1, hw * 0.05)); else cs.push([mm[0] + w[0] * 0.3 * ch, mm[1] + w[1] * 0.3 * ch]); }
  const sh = { v, c: cs, ctr: pt(0, Dq * 0.3, hw * 0.35), R: Math.max(L, 8) * 0.55 }, kk = Math.max(0.82, 1 - 0.9 / Math.max(L * 0.5, 6));
  const els = [inkEl(full(B, sh), V(tn[1]))];
  els.push(pathEl(patch(B, sh, 1, 4, kk, 0.5, 0.7), V(tn[2])), pathEl(patch(B, sh, n - 1, 3, kk, 0.55, 0.7), V(tn[0])));
  return { els, pt, L, Dq, hw, u, w };
}
const spark = (B, rng, cx, cy, rx, ry, n, k) => { const p = pb(B); for (let i = 0; i < n; i++) { const x = cx + (rng() - 0.5) * 2 * rx, y = cy + (rng() - 0.5) * 2 * ry; p.M(x - 1.5 * k, y); p.L(x + 1.5 * k, y); p.M(x, y - 1.5 * k); p.L(x, y + 1.5 * k); } return strokeEl(p.d, V("water-hi"), 0.8); };
/* Snow drift. opts.kind: "free" (default), "wall" (banked against a wall, opts.axis), "rock" (capping a rock), "stump" (capping a stump). */
export function snowDrift(x, y, size = 1, view = 0, o = {}) {
  const kind = o.kind || "free", c = ctx("snowDrift", x, y, size, view, o), { B, rng, ax, ay, k } = c, tn = ["snow-hi", "snow", "snow-lo"];
  if (kind === "wall") { const b = bankEls(c, tn, o); b.els.push(spark(B, rng, ax, ay - b.hw * 0.4, b.L * 0.5, 2, 3, k)); const r = finish(c, b.els, b.hw + 3, { flat: false, shadow: 0, r: 0.2 * size }); if (c.o.scene) { const hl = (o.len || 1.4) / 2 * c.size; r.bb = (o.axis || "x") === "x" ? [c.x - hl, c.y, 0, c.x + hl, c.y + 0.5 * c.size, 0.4] : [c.x, c.y - hl, 0, c.x + 0.5 * c.size, c.y + hl, 0.4]; } return r; }
  if (kind === "rock" || kind === "stump") {
    const base = moundEls(B, rng, ax + 3 * k, ay + 1 * k, 16 * k, 4.5 * k, tn), r2 = kind === "rock" ? boulder(ax - 1 * k, ay - 1 * k, 0.9 * size, view, { ...o, snow: true, noShadow: true, scene: null, seed: o.seed }) : stump(ax - 1 * k, ay - 1 * k, 0.9 * size, view, { ...o, snow: true, noShadow: true, scene: null });
    const body = r2.body.replace(/^<g[^>]*>|<\/g>$/g, "");
    const rr = finish(c, [...base, body], 20 * k, { shadow: 0, r: 0.3 * size }); rr.bbox = [Math.min(rr.bbox[0], r2.bbox[0]), Math.min(rr.bbox[1], r2.bbox[1]), Math.max(rr.bbox[2], r2.bbox[2]), Math.max(rr.bbox[3], r2.bbox[3])]; return rr;
  }
  const els = moundEls(B, rng, ax, ay, 15 * k, 8 * k, tn); els.push(spark(B, rng, ax, ay - 3 * k, 8 * k, 1.5 * k, 3, k));
  return finish(c, els, 7 * k, { shadow: 0, r: 0.3 * size });
}
/* Sand dune: a sharp crest, a lit windward slope, a shaded lee slope, ripple lines. opts: axis, peaks (1 or 2), len (world units), ripples (default 3). */
export function dune(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("dune", x, y, size, view, o), { B, rng, ax, ay, k } = c, u = [1, 0.1 * c.sx], w = [-0.1 * c.sx, 1], tn = ["sand-hi", "sand", "sand-lo"];
  const peaks = o.peaks || 1, L = (o.len || (peaks > 1 ? 3 : 1.6)) * c.S * 0.5 * c.size, Dq = L * 0.24, H = L * (peaks > 1 ? 0.26 : 0.3);
  const pt = (s, q, t) => [ax + u[0] * s + w[0] * q, ay + u[1] * s + w[1] * q - t];
  const gl = pt(-L, 0, 0), gr = pt(L, 0, 0);
  const pks = peaks > 1 ? [[-L * 0.38, H * (0.95 + rng() * 0.1)], [L * 0.42, H * (0.7 + rng() * 0.15)]] : [[-L * 0.1 + (rng() - 0.5) * L * 0.2, H]];
  const sad = peaks > 1 ? [(pks[0][0] + pks[1][0]) / 2 + L * 0.05, H * 0.3] : null;
  const top = [gl]; pks.forEach((p, i) => { top.push(pt(p[0], 0, p[1])); if (i < pks.length - 1) top.push(pt(sad[0], 0, sad[1])); }); top.push(gr);
  const p = pb(B); p.M(...top[0]);
  // windward slope: long and concave, lee slope: short and steep
  for (let i = 1; i < top.length; i++) { const a = top[i - 1], b = top[i], rising = b[1] < a[1]; p.Q(rising ? lerp(a[0], b[0], 0.55) : lerp(a[0], b[0], 0.45), rising ? lerp(a[1], b[1], 0.15) : lerp(a[1], b[1], 0.4), ...b); }
  const bot = (s) => { const t = (L - s) / (2 * L), a = 1 - t; const P0 = gr, P1 = pt(L * 0.9, Dq * 1.45, 0), P2 = pt(-L * 0.9, Dq * 1.45, 0), P3 = gl; return [a * a * a * P0[0] + 3 * a * a * t * P1[0] + 3 * a * t * t * P2[0] + t * t * t * P3[0], a * a * a * P0[1] + 3 * a * a * t * P1[1] + 3 * a * t * t * P2[1] + t * t * t * P3[1]]; };
  p.C(...pt(L * 0.9, Dq * 1.45, 0), ...pt(-L * 0.9, Dq * 1.45, 0), ...gl); p.Z();
  const els = [inkEl(p.d, V(tn[1]))];
  // lee: from each crest down its steep side to the front edge
  const lee = pb(B);
  pks.forEach((pk, i) => {
    const peakP = pt(pk[0], 0, pk[1]), endS = i < pks.length - 1 ? sad[0] : L, endT = i < pks.length - 1 ? sad[1] : 0, endP = pt(endS, 0, endT), foot = bot(pk[0] + (endS - pk[0]) * 0.4), e2 = bot(endS - 0.5 * k);
    lee.M(...peakP); lee.Q(lerp(peakP[0], endP[0], 0.45), lerp(peakP[1], endP[1], 0.4), ...endP);
    chain(lee, [endP, e2, bot(lerp(endS, pk[0], 0.2)), foot]); lee.Q(...mid(foot, peakP).map((v, j) => v + (j ? 0 : -1.5 * k)), ...peakP); lee.Z();
  });
  els.push(pathEl(lee.d, V(tn[2])));
  // lit strip under the windward crest
  const hl = pb(B); { const a = top[0], pk = top[1], off = H * 0.2; hl.M(a[0] + 2 * k, a[1] - 0.5); hl.Q(lerp(a[0], pk[0], 0.55), lerp(a[1], pk[1], 0.15) , pk[0] - 1.2 * k, pk[1] + 1.2 * k); hl.Q(lerp(a[0], pk[0], 0.55) + 2 * k, lerp(a[1], pk[1], 0.15) + off, a[0] + 2 * k, a[1] + off * 0.35); hl.Z(); }
  els.push(pathEl(hl.d, V(tn[0])));
  // ripples across the windward face
  const rp = pb(B), nr = o.ripples ?? 3;
  for (let i = 0; i < nr; i++) { const q = Dq * (0.28 + i * 0.28), s0 = -L * (0.78 - i * 0.1), s1 = pks[0][0] - L * (0.02 + i * 0.07); rp.M(...pt(s0, q, 0.3 * H * (1 - i * 0.25))); rp.Q(...pt((s0 + s1) / 2, q + Dq * 0.05, 0.3 * H * (0.8 - i * 0.2) + 1.2), ...pt(s1, q, 0.2 * H * (1 - i * 0.25))); }
  els.push(strokeEl(rp.d, V("sand-lo"), 0.8));
  const r = finish(c, els, H + 2, { shadow: 0, r: 0.3 * size });
  if (c.o.scene) { const hl2 = (o.len || (peaks > 1 ? 3 : 1.6)) / 2 * c.size, [dx, dy] = (o.axis || "x") === "x" ? [hl2, 0.45 * c.size] : [0.45 * c.size, hl2]; r.bb = [c.x - dx, c.y - dy, 0, c.x + dx, c.y + dy, 0.6]; }
  return r;
}
/* Sand drift banked against a wall. opts: axis, len, h. */
export function sandBank(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("sandBank", x, y, size, view, o), { B, rng, ax, ay, k } = c, b = bankEls(c, ["sand-hi", "sand", "sand-lo"], { h: 0.34, ...o });
  const rp = pb(B); for (let i = 0; i < 2; i++) { const q = b.Dq * (0.28 + i * 0.25); rp.M(...b.pt(-b.L * 0.7, q, 0)); rp.Q(...b.pt(0, q + 1.5, 0), ...b.pt(b.L * 0.6, q, 0)); }
  b.els.push(strokeEl(rp.d, V("sand-lo"), 0.8));
  const r = finish(c, b.els, b.hw + 3, { shadow: 0, r: 0.2 * size });
  if (c.o.scene) { const hl = (o.len || 1.4) / 2 * c.size; r.bb = (o.axis || "x") === "x" ? [c.x - hl, c.y, 0, c.x + hl, c.y + 0.5 * c.size, 0.4] : [c.x, c.y - hl, 0, c.x + 0.5 * c.size, c.y + hl, 0.4]; }
  return r;
}
/* Snow mottling and a few sparkle marks, flat on the ground. */
export function snowMottle(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("snowMottle", x, y, size, view, o), { B, rng, ax, ay, k } = c, p = pb(B), rx = 22 * k;
  for (let i = 0; i < 5; i++) { const cx = ax + (rng() - 0.5) * 2 * rx, cy = ay + (rng() - 0.5) * rx * 0.7, r = (2.5 + rng() * 4) * k, sh = ring(rng, cx, cy, r, r * 0.42, 5, { bulge: 0.3 }); const q = pb(B); q.M(...sh.v[0]); for (let j = 0; j < 5; j++) q.Q(...sh.c[j], ...sh.v[(j + 1) % 5]); q.Z(); p.M(...sh.v[0]); for (let j = 0; j < 5; j++) p.Q(...sh.c[j], ...sh.v[(j + 1) % 5]); p.Z(); }
  return finish(c, [pathEl(p.d, V("snow-lo")), spark(B, rng, ax, ay, rx, rx * 0.3, 5, k)], 0, { flat: true, shadow: 0, r: 0.5 * size });
}
/* Sand ripples and scattered pebbles, flat on the ground. */
export function sandRipples(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("sandRipples", x, y, size, view, o), { B, rng, ax, ay, k } = c, { u } = frame(c, o.axis || "x"), rp = pb(B), pe = [];
  for (let i = 0; i < 4; i++) { const q = (i - 1.5) * 4.5 * k, s0 = -(11 + rng() * 5) * k, s1 = (8 + rng() * 8) * k, o0 = (rng() - 0.5) * 5 * k; rp.M(ax + u[0] * s0 - u[1] * 0 + o0, ay + u[1] * s0 + q); rp.Q(ax + u[0] * (s0 + s1) / 2 + o0, ay + u[1] * (s0 + s1) / 2 + q - 1.4 * k, ax + u[0] * s1 + o0, ay + u[1] * s1 + q); }
  for (let i = 0; i < 4; i++) pe.push([ax + (rng() - 0.5) * 30 * k, ay + (rng() - 0.5) * 12 * k]);
  const dk = Math.max(1, k);
  return finish(c, [strokeEl(rp.d, V("sand-lo"), 0.8), strokeEl(dotsD(B, pe), LINE, 3.8 * dk), strokeEl(dotsD(B, pe), V("stone"), 2.4 * dk), strokeEl(dotsD(B, pe.map(([a, b]) => [a - 0.4, b - 0.5])), V("stone-hi"), 0.9)], 0, { flat: true, shadow: 0, r: 0.5 * size });
}
/* A worn dirt path along a world axis. opts: axis, len (world units, 3). */
export function dirtPath(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("dirtPath", x, y, size, view, o), { B, rng, ax, ay, k, S } = c, { u } = frame(c, o.axis || "y"), L = (o.len || 2.4) * S * 0.5 * c.size, wd = 9.5 * k, n = 6, cl = [];
  const nrm = [-u[1], u[0]];
  for (let i = 0; i <= n; i++) { const s = lerp(-L, L, i / n), off = Math.sin(i * 1.3 + rng()) * 2.5 * k; cl.push([ax + u[0] * s + nrm[0] * off, ay + u[1] * s + nrm[1] * off, wd * (0.85 + rng() * 0.35) * (i === 0 || i === n ? 0.55 : 1)]); }
  const edge = (e) => { const p = pb(B), a = cl.map(([px, py, ww]) => [px + nrm[0] * ww * e, py + nrm[1] * ww * e * 0.55]), b = cl.map(([px, py, ww]) => [px - nrm[0] * ww * e, py - nrm[1] * ww * e * 0.55]); p.M(...a[0]); chain(p, a); chain(p, [a[n], ...b.reverse()]); p.Z(); return p.d; };
  const rut = pb(B); for (const sg of [-0.35, 0.35]) { rut.M(cl[1][0] + nrm[0] * wd * sg, cl[1][1] + nrm[1] * wd * sg * 0.55); for (let i = 2; i < n; i++) rut.L(cl[i][0] + nrm[0] * wd * sg, cl[i][1] + nrm[1] * wd * sg * 0.55); }
  const pe = []; for (let i = 0; i < 4; i++) pe.push([ax + (rng() - 0.5) * 2 * L * u[0] * 0.9 + (rng() - 0.5) * 5 * k, ay + (rng() - 0.5) * 2 * L * u[1] * 0.9]);
  return finish(c, [pathEl(edge(1.25), V("dirt-lo")), pathEl(edge(0.95), V("dirt")), strokeEl(rut.d, V("dirt-lo"), 0.9), strokeEl(dotsD(B, pe), V("stone"), 2.2 * Math.max(1, k)), strokeEl(dotsD(B, pe.map(([a, b]) => [a - 0.4, b - 0.5])), V("stone-hi"), 0.8)], 0, { flat: true, shadow: 0, r: 0.4 * size });
}
/* a flat-topped stone with a visible thickness: returns the top polygon and the side (the top shifted down) */
function stoneShape(rng, cx, cy, rx, th) {
  const n = 6 + (rng() < 0.4 ? 1 : 0), top = [], ph = rng() * 0.8;
  for (let i = 0; i < n; i++) { const a = ph + (i / n) * Math.PI * 2 + (rng() - 0.5) * 0.35, r = 0.82 + rng() * 0.3; top.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * rx * 0.58 * r]); }
  return { top, side: top.map(([x, y]) => [x, y + th]) };
}
const polyD = (p, pts) => { p.M(...pts[0]); for (let i = 1; i < pts.length; i++) p.L(...pts[i]); p.Z(); };
/* Stepping stones: irregular flat stones with thickness, in a line along a world axis. opts: axis, n, len. */
export function steppingStones(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("steppingStones", x, y, size, view, o), { B, rng, ax, ay, k, S } = c, { u } = frame(c, o.axis || "y"), n = o.n || 5, L = (o.len || 3) * S * 0.5 * c.size, nrm = [-u[1], u[0]], side = pb(B), tops = pb(B), hi = pb(B);
  for (let i = 0; i < n; i++) {
    const s = lerp(-L, L, n > 1 ? i / (n - 1) : 0.5), off = (rng() - 0.5) * 5 * k, cx = ax + u[0] * s + nrm[0] * off, cy = ay + u[1] * s + nrm[1] * off, st = stoneShape(rng, cx, cy, (6.5 + rng() * 2.5) * k, 2.4 * k);
    // the side is the hull of top and shifted top: draw both, the top covers the middle
    polyD(side, st.side); polyD(tops, st.top);
    const hp = [st.top[0], st.top[1], st.top[2].map((v, j) => v), st.top[st.top.length - 1]].map((q, j) => [lerp(q[0], cx, j === 2 ? 0.7 : 0.35) , lerp(q[1], cy, j === 2 ? 0.7 : 0.35)]);
    polyD(hi, [hp[3], hp[0], hp[1], hp[2]].map(([a, b]) => [a - 0.4 * k, b - 0.4 * k]));
  }
  // sides first (lo), then tops (base), then a lit patch on each top (hi)
  const els = [inkEl(side.d, V("stone-lo")), inkEl(tops.d, V("stone")), pathEl(hi.d, V("stone-hi"))];
  const r = finish(c, els, 2 * k, { flat: true, shadow: 0, r: 0.5 * size });
  return r;
}
/* Tree stump with growth rings. opts: snow. */
export function stump(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("stump", x, y, size, view, o), { B, rng, sx, ax, ay, k } = c, rx = 8 * k * (0.94 + rng() * 0.12), ry = rx * 0.5, h = 10 * k, p = pb(B);
  const top = ay - h, tri = TRI("wood");
  // body: sides with a root flare, scalloped base
  p.M(ax - rx, top); p.Q(ax - rx - 0.5 * k, top + h * 0.6, ax - rx * 1.5, ay + 0.4 * k); p.Q(ax - rx * 1.1, ay + ry * 0.9, ax - rx * 0.5, ay + ry * 0.75); p.Q(ax, ay + ry * 1.25, ax + rx * 0.5, ay + ry * 0.75); p.Q(ax + rx * 1.1, ay + ry * 0.9, ax + rx * 1.45, ay + 0.4 * k); p.Q(ax + rx + 0.5 * k, top + h * 0.6, ax + rx, top);
  p.Q(ax, top + ry * 1.3, ax - rx, top); p.Z();
  const els = [inkEl(p.d, V("woodDark"))];
  const lo = pb(B); lo.M(ax + rx * 0.3, top + ry * 1.1); lo.L(ax + rx - 0.6, top); lo.Q(ax + rx + 0.4 * k - 0.6, top + h * 0.6, ax + rx * 1.4 - 0.6, ay + 0.4 * k); lo.Q(ax + rx * 1.05, ay + ry * 0.85, ax + rx * 0.5, ay + ry * 0.7); lo.Q(ax + rx * 0.4, ay, ax + rx * 0.3, top + ry * 1.1); lo.Z();
  els.push(pathEl(lo.d, V("woodDark-lo")));
  const hi = pb(B); hi.M(ax - rx + 0.7, top + ry * 0.2); hi.Q(ax - rx - 0.2 * k + 0.7, top + h * 0.6, ax - rx * 1.3 + 0.7, ay); hi.L(ax - rx * 0.85, ay + ry * 0.5); hi.Q(ax - rx * 0.75, top + h * 0.6, ax - rx * 0.55, top + ry * 0.9); hi.Z();
  els.push(pathEl(hi.d, V("woodDark-hi")));
  // the cut top: a face with rings and a crack
  const tp = pb(B); tp.M(ax - rx, top); tp.Q(ax - rx, top - ry * 1.3, ax, top - ry); tp.Q(ax + rx, top - ry * 1.3, ax + rx, top); tp.Q(ax + rx, top + ry * 1.3, ax, top + ry); tp.Q(ax - rx, top + ry * 1.3, ax - rx, top); tp.Z();
  els.push(inkEl(tp.d, V(o.snow ? "snow" : "cork-hi")));
  if (!o.snow) {
    const rg = pb(B); for (const f of [0.72, 0.45, 0.2]) { const a = rx * f, b = ry * f; rg.M(ax - a, top); rg.Q(ax - a, top - b * 1.4, ax, top - b); rg.Q(ax + a, top - b * 1.4, ax + a, top); rg.Q(ax + a, top + b * 1.4, ax, top + b); rg.Q(ax - a, top + b * 1.4, ax - a, top); rg.Z(); }
    rg.M(ax, top); rg.L(ax + rx * 0.7, top - ry * 0.35);
    els.push(strokeEl(rg.d, V("cork-lo"), 0.8));
  } else { const lp = pb(B); lp.M(ax + rx * 0.2, top + ry * 0.9); lp.Q(ax + rx * 0.9, top + ry * 0.7, ax + rx - 0.7, top + 0.3); lp.Q(ax + rx - 0.5, top + ry * 1.1, ax + rx * 0.2, top + ry * 0.9); lp.Z(); els.push(pathEl(lp.d, V("snow-lo"))); }
  return finish(c, els, h + 2, { shadow: 1.5 * rx, r: 0.25 * size });
}
/* Fire pit: a ring of flat stones, ash, two logs and a flame. opts: lit (default true). */
export function firePit(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("firePit", x, y, size, view, o), { B, rng, ax, ay, k } = c, R = 14 * k, N = 9, els = [], cyy = ay - 1 * k;
  const st = [];
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 + 0.2, sx0 = ax + Math.cos(a) * R, sy0 = cyy + Math.sin(a) * R * 0.52; st.push({ a, s: stoneShape(rng, sx0, sy0 - 1 * k, (3.2 + rng() * 1.2) * k, 2.2 * k) }); }
  const ring2 = (list) => { const sd = pb(B), tp = pb(B), hi = pb(B); for (const q of list) { polyD(sd, q.s.side); polyD(tp, q.s.top); polyD(hi, [q.s.top[0], q.s.top[1], q.s.top[2]].map(([a, b]) => [lerp(a, ax + Math.cos(q.a) * R, 0.4) - 0.3, lerp(b, cyy + Math.sin(q.a) * R * 0.52 - 1 * k, 0.4) - 0.3])); } return [inkEl(sd.d, V("stone-lo")), inkEl(tp.d, V("stone")), pathEl(hi.d, V("stone-hi"))]; };
  const back = st.filter((q) => Math.sin(q.a) < 0), front = st.filter((q) => Math.sin(q.a) >= 0);
  els.push(...ring2(back));
  const pit = pb(B); pit.M(...[ax - R * 0.82, cyy]); pit.Q(ax - R * 0.82, cyy - R * 0.5, ax, cyy - R * 0.5); pit.Q(ax + R * 0.82, cyy - R * 0.5, ax + R * 0.82, cyy); pit.Q(ax + R * 0.82, cyy + R * 0.5, ax, cyy + R * 0.5); pit.Q(ax - R * 0.82, cyy + R * 0.5, ax - R * 0.82, cyy); pit.Z();
  els.push(pathEl(pit.d, V("hole")), pathEl(ellD(B, ax, cyy + 0.5 * k, R * 0.55, R * 0.27), V("stone-lo")));
  const lg = pb(B); const logs = [[-0.55, 0.05, 0.5, -0.12], [-0.45, -0.18, 0.45, 0.2]];
  for (const [a, b, c2, d] of logs) { const x0 = ax + a * R, y0 = cyy + b * R, x1 = ax + c2 * R, y1 = cyy + d * R, w = 1.9 * k; lg.M(x0, y0 - w); lg.L(x1, y1 - w); lg.L(x1, y1 + w); lg.L(x0, y0 + w); lg.Z(); }
  els.push(inkEl(lg.d, V("woodDark")), strokeEl(dotsD(B, [[ax + 0.5 * R, cyy - 0.12 * R], [ax + 0.45 * R, cyy + 0.2 * R]]), V("cork-hi"), 2.4 * Math.max(1, k)));
  if (o.lit !== false) {
    const fl = (w, h2, off) => { const q = pb(B), cx = ax + off * k, b0 = cyy - 1 * k; q.M(cx - w, b0); q.Q(cx - w * 1.1, b0 - h2 * 0.5, cx - w * 0.2, b0 - h2 * 0.75); q.Q(cx - w * 0.1, b0 - h2 * 0.9, cx + 0.1 * w, b0 - h2); q.Q(cx + w * 0.3, b0 - h2 * 0.7, cx + w * 0.55, b0 - h2 * 0.65); q.Q(cx + w * 1.2, b0 - h2 * 0.35, cx + w, b0); q.Q(cx, b0 + w * 0.45, cx - w, b0); q.Z(); return q.d; };
    els.push(inkEl(fl(5 * k, 14 * k, 0), V("red")), pathEl(fl(3.6 * k, 9.5 * k, 0.3), V("pumpkin")), pathEl(fl(2 * k, 5.5 * k, 0.5), V("lit")));
  }
  els.push(...ring2(front));
  return finish(c, els, 16 * k, { shadow: 1.25 * R, r: 0.45 * size });
}

/* ---- the catalogue, and the painter's sort for a scene of nature things ------------------------------ */
/* id, label, size, opts, budget (bytes of SVG at that size), what to call */
export const KINDS = [
  { id: "broadleafS", label: "Broadleaf, small", fn: broadleaf, size: 0.6, budget: 2800 },
  { id: "broadleafM", label: "Broadleaf, medium", fn: broadleaf, size: 1, budget: 3300 },
  { id: "broadleafL", label: "Broadleaf, large", fn: broadleaf, size: 1.4, budget: 3400 },
  { id: "broadleafAutumn", label: "Broadleaf, autumn", fn: broadleaf, size: 1, opts: { autumn: true }, budget: 3400 },
  { id: "birch", label: "Birch", fn: birch, size: 1, budget: 3300 },
  { id: "fruitTree", label: "Fruit tree", fn: fruitTree, size: 1, opts: { fruit: "red" }, budget: 3900 },
  { id: "pine", label: "Pine", fn: pine, size: 1.2, budget: 3100 },
  { id: "pineSnow", label: "Pine, snow", fn: pine, size: 1.2, opts: { snow: true }, budget: 3500 },
  { id: "palm", label: "Palm", fn: palm, size: 1.2, budget: 3500 },
  { id: "willow", label: "Willow", fn: willow, size: 1, budget: 3700 },
  { id: "bush", label: "Bush", fn: bush, size: 1.2, budget: 1200 },
  { id: "hedge", label: "Hedge segment", fn: hedge, size: 1, budget: 1500 },
  { id: "fern", label: "Fern", fn: fern, size: 1.2, budget: 1000 },
  { id: "grass", label: "Grass tuft", fn: grass, size: 1.2, budget: 700 },
  { id: "flowers", label: "Flower clump", fn: flowers, size: 1.2, opts: { color: "rose" }, budget: 1200 },
  { id: "reeds", label: "Reeds", fn: reeds, size: 1, budget: 1100 },
  { id: "boulder", label: "Boulder", fn: boulder, size: 1.2, budget: 1000 },
  { id: "boulderMoss", label: "Boulder, moss", fn: boulder, size: 1.2, opts: { moss: true }, budget: 1200 },
  { id: "rocks", label: "Pile of three", fn: rocks, size: 1.2, budget: 1800 },
  { id: "smoke", label: "Smoke plume", fn: smoke, size: 1.4, budget: 1500 },
  { id: "snowFree", label: "Snow drift, free", fn: snowDrift, size: 1.4, budget: 1000 },
  { id: "snowWall", label: "Snow drift, banked on a wall", fn: snowDrift, size: 1.4, opts: { kind: "wall" }, budget: 1000 },
  { id: "snowRock", label: "Snow on a rock", fn: snowDrift, size: 1.2, opts: { kind: "rock" }, budget: 1600 },
  { id: "snowStump", label: "Snow on a stump", fn: snowDrift, size: 1.2, opts: { kind: "stump" }, budget: 1600 },
  { id: "duneSmall", label: "Dune, small", fn: dune, size: 1, opts: { len: 1.1 }, budget: 1000 },
  { id: "duneLong", label: "Dune, long", fn: dune, size: 1.2, opts: { peaks: 2 }, budget: 1000 },
  { id: "sandBank", label: "Sand drift on a wall", fn: sandBank, size: 1.4, budget: 1000 },
  { id: "snowMottle", label: "Snow mottling", fn: snowMottle, size: 1.4, budget: 800 },
  { id: "sandRipples", label: "Sand ripples, pebbles", fn: sandRipples, size: 1.4, budget: 800 },
  { id: "dirtPath", label: "Worn dirt path", fn: dirtPath, size: 1, budget: 1000 },
  { id: "steppingStones", label: "Stepping stones", fn: steppingStones, size: 1, budget: 1000 },
  { id: "stump", label: "Stump with rings", fn: stump, size: 1.4, budget: 1100 },
  { id: "firePit", label: "Fire pit", fn: firePit, size: 1.2, budget: 2500 },
];
export const make = (k, x, y, view, o = {}) => k.fn(x, y, k.size, view, { ...(k.opts || {}), ...o });

/* Draw a list of nature results (each made with opts.scene) in painter's order: flat things first, then every
   shadow, then what stands, sorted by the kit's sort on the trunk-sized boxes. Returns the SVG fragment. */
export function compose(items, view, W, D) {
  const flat = items.filter((i) => i.flat), up = items.filter((i) => !i.flat), ord = order(up.map((i, n) => ({ id: "n" + n, bb: i.bb, i })), view, W, D);
  return flat.map((i) => i.svg).join("") + up.map((i) => i.shadow).join("") + ord.map((n) => up[n].body).join("");
}
export const bounds = (items) => items.reduce((a, i) => [Math.min(a[0], i.bbox[0]), Math.min(a[1], i.bbox[1]), Math.max(a[2], i.bbox[2]), Math.max(a[3], i.bbox[3])], [1e9, 1e9, -1e9, -1e9]);
