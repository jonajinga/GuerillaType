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
const boxHit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
function finish(c, els, h, o = {}) {
  const { B, ax, ay, k, S } = c, rs = o.shadow ?? 0;
  let shadow = "", contact = null, cast = null;
  if (!c.o.noShadow) {
    if (o.shadowPath) { // a drift or a bank: its own shape, pushed down and right, twice
      const [x0, y0, x1, y1] = o.shadowBox, ds = [[3.2 * k, 3.8 * k], [1.2 * k, 1.6 * k]];
      shadow = ds.map(([dx, dy]) => `<path d="${o.shadowPath}" fill="${SHADOW}" transform="translate(${f1(dx)} ${f1(dy)})"/>`).join("");
      cast = [x0 + ds[0][0], y0 + ds[0][1], x1 + ds[0][0], y1 + ds[0][1]]; contact = [x0 + ds[1][0], y0 + ds[1][1], x1 + ds[1][0], y1 + ds[1][1]];
      B.x1 = Math.max(B.x1, cast[2]); B.y1 = Math.max(B.y1, cast[3]);
    } else if (rs) {
      const cr = o.contact ?? rs * 0.5, cry = o.cry ?? 0.42, el = (cx, cy, rx, ry) => { const d = ellD(B, cx, cy, rx, ry); return [`<path d="${d}" fill="${SHADOW}"/>`, [cx - rx, cy - ry, cx + rx, cy + ry]]; };
      const [e1, b1] = el(ax + rs * 0.42, ay + rs * 0.1, rs, rs * 0.4), [e2, b2] = el(ax, ay + 0.04 * rs, cr, cr * cry), [e3, b3] = el(ax + 0.03 * rs, ay + 0.05 * rs, cr * 0.62, cr * cry * 0.62);
      shadow = e1 + e2 + e3; cast = b1; contact = b2;
    }
  }
  const body = `<g stroke-linejoin="round" stroke-linecap="round">${els.join("")}</g>`;
  const r = o.r ?? 0.35 * c.size;
  const bb = c.o.scene ? [c.x - r, c.y - r, 0, c.x + r, c.y + r, Math.max(0.2, h / S)] : null;
  const svg = shadow + body;
  return { id: c.kind, svg, shadow, body, bb, bbox: [B.x0 - 1, B.y0 - 1, B.x1 + 1, B.y1 + 1], bytes: Buffer.byteLength(svg), flat: !!o.flat, anchor: [ax, ay], contact, cast, S };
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

/* ---- the trunk: an S curve, a root flare splitting into curved roots, knots, bark lines that follow the curve --- */
function trunk(c, o) {
  const { B, rng, sx, ax, ay, k } = c, { H, b, t } = o, lean = (o.lean || 0) * sx, sway = (o.sway || 0) * sx, pw = o.pow ?? 1.5;
  const tri = o.tri || TRI("wood");
  const cxAt = (u) => ax + lean * u + sway * Math.sin(u * Math.PI * 1.7), yAt = (u) => ay - H * u;
  const w = (u) => t + (b - t) * Math.pow(1 - u, pw);
  const us = [1, 0.74, 0.5, 0.3, 0.16], nU = us.length - 1;
  const Lp = us.map((u) => [cxAt(u) - w(u), yAt(u)]), Rp = us.map((u) => [cxAt(u) + w(u), yAt(u)]);
  const rl = 2.0 + rng() * 0.6, rr = 1.9 + rng() * 0.6, three = o.roots === 3 || (o.roots == null && rng() < 0.5);
  const tipL = [ax - rl * b, ay + 0.1 * b], tipR = [ax + rr * b, ay + 0.2 * b], tipF = [ax + (rng() - 0.5) * 0.6 * b, ay + 0.9 * b];
  const nL = [ax - 0.8 * b, ay + 0.05 * b], nR = [ax + 0.8 * b, ay + 0.08 * b], nM = [ax, ay + 0.3 * b];
  const L2 = Lp[nU], R2 = Rp[nU], flareL = [L2[0] - 0.1 * b, tipL[1] - 0.1 * b], flareR = [R2[0] + 0.1 * b, tipR[1] - 0.1 * b];
  const p = pb(B); p.M(...Lp[0]); chain(p, Lp);
  p.Q(...flareL, ...tipL);
  const under = (a2, d2, k2) => { const m = mid(a2, d2); return [m[0], m[1] + k2 * b]; };
  if (three) { p.Q(...under(tipL, nL, 0.45), ...nL); p.Q(...under(nL, tipF, 0.55), ...tipF); p.Q(...under(tipF, nR, 0.55), ...nR); p.Q(...under(nR, tipR, 0.45), ...tipR); }
  else { p.Q(...under(tipL, nM, 0.55), ...nM); p.Q(...under(nM, tipR, 0.55), ...tipR); }
  p.Q(...flareR, ...R2); chain(p, [...Rp].reverse()); p.Z();
  const els = [inkEl(p.d, V(tri[1]))];
  const ins = 0.7, lo = pb(B), kx = 0.1; lo.M(Rp[0][0] - ins, Rp[0][1]); chain(lo, Rp.map(([x, y]) => [x - ins, y]));
  lo.Q(flareR[0] - ins, flareR[1], tipR[0] - 1.2, tipR[1] - 0.4);
  lo.Q(...(three ? under(nR, tipR, 0.45) : under(nM, tipR, 0.55)).map((v, i) => v - (i ? 0.4 : 1)), ...(three ? nR : nM));
  lo.L(cxAt(0.16) + kx * w(0.16), yAt(0.16)); chain(lo, [0.16, 0.3, 0.5, 0.74, 1].map((u) => [cxAt(u) + kx * w(u), yAt(u)]));
  lo.Z(); els.push(pathEl(lo.d, V(tri[2])));
  const hi = pb(B); hi.M(Lp[0][0] + ins, Lp[0][1]); chain(hi, Lp.map(([x, y]) => [x + ins, y]));
  chain(hi, [[Lp[nU][0] + ins, Lp[nU][1]], ...[0.3, 0.5, 0.74, 1].map((u) => [cxAt(u) - 0.3 * w(u), yAt(u)])]); hi.Z();
  els.push(pathEl(hi.d, V(tri[0])));
  // knots
  if ((o.knots ?? 2) > 0) { const kn = pb(B); for (let i = 0; i < (o.knots ?? 2); i++) { const u = 0.4 + i * 0.22 + rng() * 0.05, f = (i % 2 ? 0.35 : -0.2), x0 = cxAt(u) + f * w(u), y0 = yAt(u), rx = Math.max(1.1, w(u) * 0.22), ry = rx * 1.45; kn.M(x0 - rx, y0); kn.Q(x0 - rx, y0 - ry, x0, y0 - ry); kn.Q(x0 + rx, y0 - ry, x0 + rx, y0); kn.Q(x0 + rx, y0 + ry, x0, y0 + ry); kn.Q(x0 - rx, y0 + ry, x0 - rx, y0); kn.Z(); } els.push(pathEl(kn.d, V(tri[2]))); }
  // bark lines, bending with the trunk
  const bk = pb(B), nb = o.bark ?? 3;
  for (let i = 0; i < nb; i++) { const f = (i / Math.max(1, nb - 1) - 0.5) * 1.2 + (rng() - 0.5) * 0.1, u0 = 0.12 + rng() * 0.15, u1 = Math.min(0.92, u0 + 0.3 + rng() * 0.25), pts = [0, 1, 2, 3].map((j) => { const u = lerp(u0, u1, j / 3); return [cxAt(u) + (f + (j % 2 ? 0.08 : -0.04)) * w(u), yAt(u)]; }); bk.M(...pts[0]); chain(bk, pts); }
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

/* ---- leafy trees: one mass --------------------------------------------------------------------------------
   A back silhouette of the whole crown in the darkest tone, then the branches and the trunk, then the clumps
   from the back forward. Every branch runs into a clump and ends under it. */
const OAK = [[-0.64, -0.3, 0.52, 0], [0.12, -0.52, 0.5, 0], [0.74, -0.24, 0.46, 0], [-1.08, 0.06, 0.32, 0], [1.14, 0.12, 0.3, 0],
  [-0.4, -0.1, 0.4, 1], [0.44, -0.08, 0.42, 1], [-0.9, 0.24, 0.35, 1], [0.94, 0.28, 0.33, 1], [0.0, -0.3, 0.3, 1],
  [-0.5, 0.34, 0.36, 2], [0.5, 0.4, 0.32, 2]];
const BIRCH = [[0.02, -0.82, 0.3, 0], [-0.46, -0.56, 0.3, 0], [0.44, -0.62, 0.29, 0], [-0.2, -0.3, 0.29, 1], [0.3, -0.2, 0.28, 1], [-0.66, -0.12, 0.27, 2], [0.68, -0.02, 0.26, 2], [0.0, 0.12, 0.24, 2]];
const WILLOW = [[-0.56, -0.3, 0.5, 0], [0.56, -0.3, 0.5, 0], [0.0, -0.58, 0.46, 0], [-0.8, -0.02, 0.36, 1], [0.8, -0.02, 0.36, 1], [-0.3, -0.12, 0.36, 1], [0.3, -0.1, 0.34, 2]];
function leafTree(c, cfg) {
  const { B, rng, sx, ax, ay, k } = c, R = cfg.R * k, H = cfg.H * k;
  const cx = ax + (cfg.lean || 0) * sx * R, cy = ay - H;
  const keep = cfg.layout.slice(0, cfg.count ?? cfg.layout.length);
  const cl = keep.map(([dx, dy, r, d], i) => ({ x: cx + (dx * sx + (rng() - 0.5) * 0.1) * R, y: cy + (dy + (rng() - 0.5) * 0.08) * R, r: r * (0.86 + rng() * 0.3) * R, d, i }));
  const ramp = (i) => RAMP[cfg.ramps[i % cfg.ramps.length]];
  const els = [];
  // the back silhouette: the whole crown, darkest tone
  const xs = cl.map((m) => m.x - m.r), xe = cl.map((m) => m.x + m.r), ys = cl.map((m) => m.y - m.r * 0.86), ye = cl.map((m) => m.y + m.r * 0.86);
  const sx0 = Math.min(...xs), sx1 = Math.max(...xe), sy0 = Math.min(...ys), sy1 = Math.max(...ye) - 0.1 * R;
  const sil = ring(rng, (sx0 + sx1) / 2, (sy0 + sy1) / 2, (sx1 - sx0) * 0.46, (sy1 - sy0) * 0.44, 11, { jit: 0.1, bulge: 0.55 });
  els.push(inkEl(full(B, sil), V(ramp(0)[4])));
  const hk = cfg.hook ? cfg.hook({ cx, cy, R, cl }) : null;
  if (hk) els.push(...hk.back);
  const tr = trunk(c, { H: H + 0.1 * R, b: cfg.b * R, t: cfg.t * R, lean: (cfg.lean || 0) * R, sway: cfg.sway * R, tri: cfg.tri, bark: cfg.bark, roots: cfg.roots, pow: cfg.pow, knots: cfg.knots });
  // branches: to every clump hanging below the fork and to the largest ones above it
  const F = [tr.top[0], tr.top[1] + 0.05 * R], low = cl.filter((m) => m.y > F[1] - 0.1 * R), up = cl.filter((m) => m.y <= F[1] - 0.1 * R).sort((a, b) => b.r - a.r).slice(0, cfg.upBranches ?? 3);
  const bl = [...low, ...up].map((m) => { const e = [lerp(m.x, F[0], 0.25), lerp(m.y, F[1], 0.25)], d = Math.hypot(e[0] - F[0], e[1] - F[1]); return [F, e, cfg.bw * R, cfg.bw * 0.4 * R, (m.x > F[0] ? -1 : 1) * 0.1 * d * (rng() < 0.5 ? 1 : -0.6)]; });
  els.push(branches(c, bl, cfg.tri), ...tr.els);
  if (hk) els.push(...hk.front);
  // clumps, back to front; marks in the hi tone on the lit side, in the lo tone on the shaded side
  const order2 = [...cl].sort((a, b) => a.d - b.d || a.y - b.y);
  for (const m of order2) {
    const tn = byDepth(ramp(m.i), m.d), lit = m.x < cx + 0.05 * R, mk = [];
    const q = clumpParts(B, rng, m.x, m.y, m.r * cfg.sq, m.r * 0.86, m.r > 12 * k ? 7 : 6, tn, {});
    els.push(...partEls(q));
    if (m.d === 0) continue;
    const n = Math.max(2, Math.round(m.r / (5 * k))), p = pb(B);
    for (let j = 0; j < n; j++) { const a = rng() * 6.28, rr = (0.15 + rng() * 0.35) * m.r, x0 = m.x + Math.cos(a) * rr * 0.9 + (lit ? 0.1 : -0.05) * m.r, y0 = m.y + Math.sin(a) * rr * 0.5, w2 = (1.5 + rng() * 1.3) * k; p.M(x0 - w2, y0); p.Q(x0 - w2 * 0.2, y0 - w2 * 1.1, x0 + w2, y0 - w2 * 0.2); }
    els.push(strokeEl(p.d, V(lit ? tn[0] : tn[2]), 0.9));
  }
  const fr = cfg.fruit;
  if (fr) {
    const pts = [];
    for (const m of cl.filter((q) => q.d > 0)) for (let j = 0; j < 2; j++) { const a = 0.4 + rng() * 1.8; pts.push([m.x + Math.cos(a) * m.r * 0.6, m.y + Math.sin(a) * m.r * 0.4]); }
    els.push(strokeEl(dotsD(B, pts), LINE, 4.6 * Math.max(1, k * 0.9)), strokeEl(dotsD(B, pts), V(fr), 3.2 * Math.max(1, k * 0.9)), strokeEl(dotsD(B, pts.map(([x, y]) => [x - 0.6, y - 0.7])), V(fr + "-hi"), 1.1));
  }
  const res = { els, cl, cx, cy, R, tr };
  if (cfg.extra) cfg.extra(res, els);
  return finish(c, els, H + 1.0 * R, { shadow: 1.0 * R, contact: Math.max(0.4 * R, 2.6 * cfg.b * R), r: cfg.r ?? 0.32 * c.size });
}
/* Broadleaf (oak-like), wider than tall. opts: seed, autumn, tall (extra trunk height in px), trunkW (a multiplier). size 0.6, 1, 1.4 */
export function broadleaf(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("broadleaf", x, y, size, view, o);
  return leafTree(c, { R: 30, H: 34 + (o.tall || 0) / c.k, layout: OAK, count: size < 0.8 ? 7 : 9, sq: 1.14, ramps: o.autumn ? ["autumnA", "autumnB"] : ["leaf"], b: 0.2 * (o.trunkW || 1), t: 0.1 * (o.trunkW || 1), sway: 0.1 * (c.rng() < 0.5 ? 1 : -1), lean: (c.rng() - 0.5) * 0.1, bw: 0.07, tri: TRI("wood"), fruit: o.fruit, bark: 3, knots: 2 });
}
export function fruitTree(x, y, size = 1, view = 0, o = {}) { const r = broadleaf(x, y, size, view, { ...o, fruit: o.fruit || "red" }); r.id = "fruitTree"; return r; }
/* Birch: a slim pale trunk with dark marks, an airy lighter crown. */
export function birch(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("birch", x, y, size, view, o), { B, rng, ax, ay, k } = c;
  const marks = [];
  const r = leafTree(c, { R: 33, H: 46, layout: BIRCH, count: 8, sq: 1.05, ramps: ["birch"], b: 0.09, t: 0.05, sway: 0.1 * (c.rng() - 0.5) * 2, lean: (c.rng() - 0.5) * 0.14, bw: 0.04, upBranches: 2, tri: TRI("cream"), bark: 0, knots: 0, roots: 2, pow: 1.8, r: 0.25 * size,
    extra: (res, els) => { const p = pb(B), n = 7; for (let i = 0; i < n; i++) { const u = 0.1 + i * 0.11 + rng() * 0.04, [x0, y0] = res.tr.at(u), w = (1.7 + rng() * 2.2) * k, ww = res.tr.w(u); p.M(x0 - ww * 0.5 + rng() * ww * 0.6, y0); p.L(x0 + w * 0.5, y0 + 0.3); } els.push(strokeEl(p.d, V("hole"), 1.5 * Math.max(0.8, k * 0.8))); } });
  return r;
}
/* Willow: a drooping dome with curtains of hanging strands that sway. */
export function willow(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("willow", x, y, size, view, o), { B, rng, sx, ax, ay, k } = c, dirn = rng() < 0.5 ? 1 : -1;
  // a strand: a thin blade that leaves the crown, arches outward, falls and tapers to a point; sway leans it to one side
  const strands = (res, x0, x1, n, lenLo, lenHi, w, gap, tone, hiTone) => {
    const p = pb(B), hl = hiTone ? pb(B) : null, { cx, R } = res;
    for (let i = 0; i < n; i++) {
      const x = lerp(x0, x1, (i + 0.3 + rng() * 0.4) / n);
      if (gap && Math.abs(x - cx) < gap * R) continue;
      const t0 = cy0(res, x) - 3 * k, room = ay - 4 * k - t0, len = room * lerp(lenLo, lenHi, rng()) * (1 - 0.2 * Math.pow(Math.abs(x - cx) / (1.15 * R), 2));
      const out = Math.sign(x - cx || 1) * (0.5 + rng()) * 0.1 * len, swy = dirn * (0.06 + rng() * 0.12) * len, ww = w * (0.8 + rng() * 0.5);
      const tx = x + out * 0.4 + swy, ty = t0 + len, mx = x + out + swy * 0.25, my = t0 + len * 0.5;
      p.M(x - ww, t0); p.Q(mx - ww * 0.8, my, tx, ty); p.Q(mx + ww * 0.8, my, x + ww, t0); p.Z();
      if (hl) { hl.M(x - ww * 0.35, t0 + len * 0.1); hl.Q(mx - ww * 0.4, my, lerp(mx, tx, 0.7), lerp(my, ty, 0.8)); }
    }
    return [pathEl(p.d, V(tone)), ...(hl ? [strokeEl(hl.d, V(hiTone), 0.7)] : [])];
  };
  return leafTree(c, { R: 30, H: 44, layout: WILLOW, sq: 1.18, ramps: ["willow"], b: 0.18, t: 0.11, sway: 0.08 * (c.rng() < 0.5 ? 1 : -1), lean: (c.rng() - 0.5) * 0.1, bw: 0.07, upBranches: 2, tri: TRI("woodDark"), bark: 3, knots: 1, r: 0.32 * size,
    hook: (res) => {
      const R = res.R, cx = res.cx;
      return { back: strands(res, cx - 1.15 * R, cx + 1.15 * R, 13, 0.66, 0.95, 1.8 * k, 0, "leaf-lo"),
        front: [...strands(res, cx - 1.12 * R, cx + 1.12 * R, 11, 0.58, 0.98, 1.8 * k, 0.2, "moss-lo"), ...strands(res, cx - 1.05 * R, cx + 1.05 * R, 10, 0.45, 0.88, 1.6 * k, 0.24, "moss", "moss-hi")] };
    } });
}
const cy0 = (res, x) => res.cy + (0.02 + 0.34 * Math.pow((x - res.cx) / (1.05 * res.R), 2)) * res.R;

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
/* Palm: a curved trunk, a crown of 11 clean arching fronds from one point (each a midrib and a comb of hanging leaflets), lit ones on top, darker ones behind, and coconuts at the crown. */
export function palm(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("palm", x, y, size, view, o), { B, rng, sx, ax, ay, k } = c, H = 74 * k, R = 46 * k;
  const lean = (0.18 + rng() * 0.2) * H * 0.5;
  const tr = trunk(c, { H, b: 4.6 * k, t: 3.2 * k, lean, sway: -0.1 * H * 0.2, tri: TRI("cork"), bark: 0, roots: 2, pow: 0.9 });
  const els = [...tr.els], K = [tr.top[0], tr.top[1] + 1.5 * k];
  const rp = pb(B); for (let i = 1; i <= 9; i++) { const u = i / 10.5, [cx2, y2] = tr.at(u), w = tr.w(u); rp.M(cx2 - w, y2); rp.Q(cx2, y2 + 1.8 * k, cx2 + w, y2); }
  els.push(strokeEl(rp.d, V("cork-lo"), 0.9));
  const kw = Math.max(1, k);
  // [side, rise, reach, length, tip drop, leaflet tone, midrib tone]: each frond rises from the crown, arches over and droops at the tip.
  // The first four are behind, in the dark; two hang low below the crown and two cross in front of the trunk.
  const back = [[-1, 0.6, 0.95, 1.0, 0.5, "pine", "leaf-lo"], [1, 0.55, 1.0, 1.0, 0.55, "pine", "leaf-lo"], [-1, 1, 0.3, 0.78, -0.25, "pine", "leaf-lo"], [1, 1, 0.32, 0.72, -0.2, "pine", "leaf-lo"]];
  const front = [[-1, 0.8, 0.72, 0.95, 0.2, "leaf", "leaf-hi"], [1, 0.8, 0.78, 0.92, 0.25, "leaf-lo", "leaf"], [-1, 0.28, 0.62, 0.82, 0.8, "leaf", "leaf-hi"], [1, 0.3, 0.58, 0.85, 0.85, "leaf-lo", "leaf"], [-1, 0.4, 0.16, 0.72, 0.95, "leaf", "leaf-hi"], [1, 0.4, 0.2, 0.66, 0.9, "leaf-lo", "leaf"]];
  const drawFrond = ([side0, rise, reach, ln, drop, tl, tr2]) => {
    const side = side0 * sx, Lf = R * ln, P1 = [K[0] + side * 0.12 * reach * Lf, K[1] - rise * 0.85 * Lf], P2 = [K[0] + side * 0.7 * reach * Lf, K[1] - rise * 0.72 * Lf], P3 = [K[0] + side * reach * Lf, K[1] + drop * Lf];
    const at = (t) => { const m = 1 - t, a0 = m * m * m, a1 = 3 * m * m * t, a2 = 3 * m * t * t, a3 = t * t * t; return [a0 * K[0] + a1 * P1[0] + a2 * P2[0] + a3 * P3[0], a0 * K[1] + a1 * P1[1] + a2 * P2[1] + a3 * P3[1]]; };
    const dt = (t) => { const m = 1 - t, v = [0, 1].map((i) => 3 * m * m * (P1[i] - K[i]) + 6 * m * t * (P2[i] - P1[i]) + 3 * t * t * (P3[i] - P2[i])), l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
    const lf = pb(B), rb = pb(B), n = 8;
    rb.M(...K); rb.C(...P1, ...P2, ...P3);
    for (let j = 1; j <= n; j++) {
      const t = 0.12 + 0.86 * (j / n), P0 = at(t), T = dt(t), env = Math.sin(Math.PI * Math.min(0.97, 0.12 + 0.82 * t)) ** 0.7, len = Lf * 0.3 * env;
      for (const sg of [1, -1]) {
        const vx = T[0] * 0.5 - T[1] * sg, vy = T[1] * 0.5 + T[0] * sg + 0.75, l = Math.hypot(vx, vy) || 1, ll = len * (sg > 0 ? 1 : 0.8);
        lf.M(...P0); lf.L(P0[0] + vx / l * ll, P0[1] + vy / l * ll);
      }
    }
    els.push(strokeEl(lf.d, V(tl), 1.5 * kw), strokeEl(rb.d, V(tr2), 1.9 * kw));
  };
  back.forEach(drawFrond);
  front.forEach(drawFrond);
  const nuts = [[-2.6, 3.2], [0.4, 4.2], [2.9, 3]].map(([a, b]) => [K[0] + a * k, K[1] + b * k]);
  els.push(strokeEl(dotsD(B, nuts), LINE, 5.6 * kw), strokeEl(dotsD(B, nuts), V("woodDark"), 4 * kw), strokeEl(dotsD(B, nuts.map(([a, b]) => [a - 0.7, b - 0.8])), V("woodDark-hi"), 1.2));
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
/* Bush (round, lobed): a dark back mass, clumps over it, leaf marks. opts: autumn, ramp. */
export function bush(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("bush", x, y, size, view, o), { B, rng, sx, ax, ay, k } = c, R = 15 * k, rp = RAMP[o.ramp || (o.autumn ? "autumnA" : "leaf")], els = [];
  const L = [[0, -0.5, 0.58, 0], [-0.66, -0.08, 0.5, 1], [0.7, -0.04, 0.46, 1], [-0.1, 0.1, 0.44, 2], [0.38, -0.5, 0.34, 1]];
  const cl = L.map(([dx, dy, r, d]) => ({ x: ax + (dx * sx + (rng() - 0.5) * 0.08) * R, y: ay - 0.5 * R + (dy + (rng() - 0.5) * 0.06) * R * 0.95, r: r * (0.9 + rng() * 0.2) * R, d }));
  els.push(inkEl(full(B, ring(rng, ax, ay - 0.62 * R, 1.3 * R, 0.78 * R, 9, { jit: 0.08, bulge: 0.5 })), V(rp[4])));
  for (const m of cl.sort((a, b) => a.d - b.d || a.y - b.y)) {
    const tn = byDepth(rp, m.d), lit = m.x < ax + 0.05 * R;
    els.push(...partEls(clumpParts(B, rng, m.x, m.y, m.r * 1.15, m.r * 0.9, 6, tn, {})));
    if (m.d) { const p = pb(B); for (let j = 0; j < 2; j++) { const x0 = m.x + (rng() - 0.5) * m.r, y0 = m.y + (rng() - 0.4) * m.r * 0.4, w2 = 1.5 * k; p.M(x0 - w2, y0); p.Q(x0 - w2 * 0.2, y0 - w2 * 1.1, x0 + w2, y0 - w2 * 0.2); } els.push(strokeEl(p.d, V(lit ? tn[0] : tn[2]), 0.9)); }
    if (o.flowers) els.push(strokeEl(dotsD(B, [[m.x - 0.3 * m.r, m.y - 0.2 * m.r], [m.x + 0.3 * m.r, m.y]]), V(o.flowers), 2.8 * Math.max(1, k)));
  }
  return finish(c, els, 1.7 * R, { shadow: 1.2 * R, contact: 1.1 * R, r: 0.25 * size });
}
/* Hedge segment along a world axis: a dark back mass, two rows of clumps, berries optional. opts: axis, len, berries. */
export function hedge(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("hedge", x, y, size, view, o), { B, rng, ax, ay, k, S } = c, { u } = frame(c, o.axis || "x"), R = 11 * k, len = (o.len || 2) * S * c.size, n = Math.max(4, Math.round(len / (1.2 * R))), els = [];
  const pts = []; for (let i = 0; i < n; i++) { const s = (i / (n - 1) - 0.5) * len; pts.push({ x: ax + u[0] * s, y: ay + u[1] * s, r: R * (0.92 + rng() * 0.3), up: (rng() - 0.5) * 2 * k }); }
  pts.sort((a, b) => a.y - b.y);
  const sd = pb(B); for (const m of pts) { const cy = m.y - m.r * 0.5, e = ring(rng, m.x, cy, m.r * 1.35, m.r * 1.05, 6, { jit: 0.06, bulge: 0.5 }); sd.M(...e.v[0]); for (let i = 0; i < 6; i++) sd.Q(...e.c[i], ...e.v[(i + 1) % 6]); sd.Z(); }
  els.push(inkEl(sd.d, V("pine-lo")));
  pts.forEach((m, i) => {
    const tn = byDepth(RAMP.leaf, 1 + (i % 2)), lit = m.x < ax;
    els.push(...partEls(clumpParts(B, rng, m.x, m.y - m.r * 0.95 + m.up, m.r * 1.15, m.r * 0.9, 6, tn, {})));
    const p = pb(B); for (let j = 0; j < 2; j++) { const x0 = m.x + (rng() - 0.5) * m.r, y0 = m.y - m.r * 0.95 + (rng() - 0.4) * m.r * 0.4, w2 = 1.5 * k; p.M(x0 - w2, y0); p.Q(x0 - w2 * 0.2, y0 - w2 * 1.1, x0 + w2, y0 - w2 * 0.2); } els.push(strokeEl(p.d, V(lit ? tn[0] : tn[2]), 0.9));
    if (o.berries) els.push(strokeEl(dotsD(B, [[m.x - 0.3 * m.r, m.y - 1.1 * m.r], [m.x + 0.35 * m.r, m.y - 0.7 * m.r]]), V(o.berries), 2.6 * Math.max(1, k)));
  });
  const shp = pb(B); for (const m of pts) shp.M(m.x - 1.2 * m.r, m.y), shp.Q(m.x - 1.2 * m.r, m.y - 0.5 * m.r, m.x, m.y - 0.5 * m.r), shp.Q(m.x + 1.2 * m.r, m.y - 0.5 * m.r, m.x + 1.2 * m.r, m.y), shp.Q(m.x + 1.2 * m.r, m.y + 0.5 * m.r, m.x, m.y + 0.5 * m.r), shp.Q(m.x - 1.2 * m.r, m.y + 0.5 * m.r, m.x - 1.2 * m.r, m.y), shp.Z();
  const bx = pts.map((m) => m.x), by = pts.map((m) => m.y), mr = Math.max(...pts.map((m) => m.r));
  const r = finish(c, els, 2.2 * R, { shadowPath: shp.d, shadowBox: [Math.min(...bx) - 1.2 * mr, Math.min(...by) - 0.5 * mr, Math.max(...bx) + 1.2 * mr, Math.max(...by) + 0.5 * mr], r: 0.25 * size });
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
  g.forEach((p) => { const sh = 0.86 + rng() * 0.1; m.push([cx + (p[0] - cx) * sh, cy + (p[1] - cy) * sh - h1 * (0.85 + rng() * 0.3)]); t.push([cx + (p[0] - cx) * (0.42 + rng() * 0.12), cy + (p[1] - cy) * (0.42 + rng() * 0.12) - h2 * (0.9 + rng() * 0.2)]); });
  const polys = [], tone = (a, up) => { const c2 = Math.cos(a); return up ? (c2 < -0.45 ? 0 : c2 < 0.35 ? 1 : 2) : (c2 < -0.2 ? 1 : 2); };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = ang[i] + (ang[j] - ang[i] + (j === 0 ? Math.PI * 2 : 0)) / 2, sn = Math.sin(a);
    if (sn > -0.25) polys.push({ pts: [g[i], g[j], m[j], m[i]], tone: tone(a, false), kind: "side" });
    if (sn > -0.7) polys.push({ pts: [m[i], m[j], t[j], t[i]], tone: tone(a, true), kind: "slope" });
  }
  polys.push({ pts: t, tone: 0, kind: "top" });
  return polys;
}
const hullOf = (pts) => { const P2 = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o2, a, b) => (a[0] - o2[0]) * (b[1] - o2[1]) - (a[1] - o2[1]) * (b[0] - o2[0]), lo = [], up = []; for (const q of P2) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } for (const q of [...P2].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); } return [...lo.slice(0, -1), ...up.slice(0, -1)]; };
/* faces by tone without ink, hairline edges in the lo tone, one ink line round the whole rock */
function rockEls(B, polys, tones, cap) {
  const els = [], all = polys.flatMap((q) => q.pts);
  for (const tIdx of [2, 1, 0]) { const fl = polys.filter((q) => (q.kind === "top" ? 0 : q.tone) === tIdx); if (!fl.length) continue; const p = pb(B); for (const q of fl) polyD(p, q.pts); els.push(pathEl(p.d, V(tones[tIdx]))); }
  if (cap) { const t3 = TRI(cap); for (const tIdx of [2, 1, 0]) { const fl = polys.filter((q) => q.kind !== "side" && (q.kind === "top" ? 0 : q.tone) === tIdx); if (!fl.length) continue; const p = pb(B); for (const q of fl) polyD(p, q.pts); els.push(pathEl(p.d, V(t3[tIdx]))); } }
  const ed = pb(B); for (const q of polys) polyD(ed, q.pts); els.push(strokeEl(ed.d, V(tones[2]), 0.6));
  const hp = pb(B); polyD(hp, hullOf(all)); els.push(pathEl(hp.d, "none", ` stroke="${LINE}"`));
  return els;
}
/* Boulder with flat faces in three tones. opts: moss, snow. */
export function boulder(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("boulder", x, y, size, view, o), { B, rng, ax, ay, k } = c, rx = 11 * k, h = 11 * k;
  const polys = rockFaces(B, rng, ax, ay - 1 * k, rx, h, {});
  const els = rockEls(B, polys, TRI("stone"), o.snow ? "snow" : o.moss ? "moss" : null);
  return finish(c, els, h + 4 * k, { shadow: 1.5 * rx, contact: 1.15 * rx, r: 0.3 * size });
}
/* A pile of three rocks, back to front. */
export function rocks(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("rocks", x, y, size, view, o), { B, rng, sx, ax, ay, k } = c, els = [];
  const spec = [[-0.3 * sx, -0.5, 8.5, 9], [0.65 * sx, -0.15, 6.5, 6], [-0.35 * sx, 0.3, 5.5, 5]];
  for (const [dx, dy, rx, h] of spec) { const polys = rockFaces(B, rng, ax + dx * 12 * k, ay + dy * 6 * k - 1 * k, rx * k, h * k, { n: 5 }); els.push(...rockEls(B, polys, TRI("stone"), o.moss ? "moss" : null)); }
  return finish(c, els, 18 * k, { shadow: 21 * k, contact: 15 * k, r: 0.5 * size });
}

/* ---- smoke ---------------------------------------------------------------------------------------- */
/* A rising plume of puffs that grow and thin out. opts: puffs (3 to 5), wind (px drift per puff, default 3). */
export function smoke(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("smoke", x, y, size, view, o), { B, rng, ax, ay, k, sx } = c, n = o.puffs || 5, els = [], wind = (o.wind ?? 3) * sx;
  let px = ax, py = ay;
  for (let j = 0; j < n; j++) {
    const r = (3.2 + j * 2.5) * k, op = 0.88 * Math.pow(1 - j / (n + 0.6), 1.15), cy = py - r * 0.6;
    const a = ring(rng, px, cy, r * 1.15, r * 0.95, 7, { jit: 0.14, bulge: 0.45 }), b = ring(rng, px + 0.28 * r, cy + 0.25 * r, r * 0.78, r * 0.62, 6, { jit: 0.14, bulge: 0.45 });
    els.push(`<g opacity="${f1(op)}">${pathEl(full(B, a), V("stone-hi"))}${pathEl(full(B, b), V("stone"), ' opacity=".5"')}</g>`);
    px += (wind + (rng() - 0.5) * 3) * k; py -= (r * 1.35 + 2.5 * k);
  }
  return finish(c, els, (py - ay) * -1, { shadow: 0, r: 0.1 * size });
}

/* ---- the ground ------------------------------------------------------------------------------------ */
/* a mound with two humps: scalloped bottom edge on the ground, a crest over shoulders and peaks; hi upper left, lo lower right */
function moundEls(B, rng, cx, cy, rx, h, tn, o = {}) {
  const ry = rx * 0.4, m = o.m || Math.max(5, Math.round(rx / 5.5)), v = [], c = [];
  const Lp = [cx - rx, cy], Rp = [cx + rx * (0.92 + rng() * 0.16), cy + ry * 0.1];
  v.push(Lp);
  for (let i = 1; i <= m; i++) { const a = Math.PI - (i / (m + 1)) * Math.PI, r = 1 + (rng() - 0.5) * 0.2; v.push([cx + Math.cos(a) * rx * 0.97 * r, cy + 0.05 * ry + Math.sin(a) * ry * r]); }
  v.push(Rp);
  const pk = [cx + rx * (0.15 + rng() * 0.25), cy - h], pk2 = [cx - rx * (0.35 + rng() * 0.2), cy - h * (0.62 + rng() * 0.2)];
  v.push([cx + rx * (0.66 + rng() * 0.1), cy - h * (0.4 + rng() * 0.15)], pk, [cx - rx * 0.05, cy - h * (0.8 + rng() * 0.1)], pk2, [cx - rx * (0.75 + rng() * 0.08), cy - h * (0.3 + rng() * 0.1)]);
  const n = v.length;
  for (let i = 0; i < n; i++) { const a = v[i], b = v[(i + 1) % n], mm = mid(a, b), ch = Math.hypot(b[0] - a[0], b[1] - a[1]); if (i < m + 1) c.push([mm[0], mm[1] + 0.3 * ch * (0.8 + rng() * 0.4)]); else c.push([mm[0], mm[1] - 0.16 * ch * (0.7 + rng() * 0.6)]); }
  const sh = { v, c, ctr: [cx, cy - h * 0.35], R: rx * 0.7 }, k = Math.max(0.8, 1 - 0.9 / rx);
  const d = full(B, sh), els = [inkEl(d, V(tn[1]))];
  els.push(pathEl(patch(B, sh, m - 0, 4, k, 0.5, 0.8), V(tn[2])), pathEl(patch(B, sh, m + 3, 5, k, 0.55, 0.8), V(tn[0])));
  const xs = v.map((q) => q[0]), ys = v.map((q) => q[1]);
  return { els, d, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
}
/* a banked wall (snow or sand): a wedge that ramps up against an implied wall. Low and long at the toe, steep near the wall, flat on top, with a crisp cornice lip along the top edge. */
function bankEls(c, tn, o) {
  const { B, rng, ax, ay, k } = c, { u, w } = frame(c, o.axis || "x"), L = (o.len || 1.4) * c.S * 0.5 * c.size, Dq = (o.depth || 0.62) * c.S * c.size, hw = (o.h || 0.42) * c.S * c.size;
  const pt = (s, q, t) => [ax + u[0] * s + w[0] * q, ay + u[1] * s + w[1] * q - t];
  const F = [-1, -0.92, -0.5, 0, 0.5, 0.92, 1], Hh = [0.1, 0.9, 1, 1, 1, 0.9, 0.1], line = (q, f = 1, dh = 0) => F.map((g, i) => pt(g * L, q, Math.max(0, hw * Hh[i] * f - dh)));
  const m = Math.max(3, Math.round(L / (5 * k))), p = pb(B), top = line(0);
  p.M(...top[0]); chain(p, top); p.Q(...pt(L * 1.02, Dq * 0.3, 0), ...pt(L * 0.84, Dq * 0.75, 0));
  for (let i = 1; i <= m; i++) { const f = 0.84 - (1.68 * i) / (m + 1), b = 0.92 + 0.12 * Math.sin(Math.PI * i / (m + 1)) + (rng() - 0.5) * 0.1; p.Q(...pt(L * (f + 0.84 / (m + 1)), Dq * (b + 0.14), 0), ...pt(L * f, Dq * b, 0)); }
  p.Q(...pt(-L * 1.02, Dq * 0.3, 0), ...top[0]); p.Z();
  const d = p.d, els = [inkEl(d, V(tn[1]))];
  const band = (qa, fa, qb, fb, dh) => { const q = pb(B), A = line(qa, fa, dh), Bq = line(qb, fb, dh).reverse(); q.M(...A[0]); chain(q, A); chain(q, [A[A.length - 1], ...Bq]); q.Z(); return q.d; };
  els.push(pathEl(band(0.05 * Dq, 1, 0.17 * Dq, 1, 0.7), V(tn[0])), pathEl(band(0.17 * Dq, 1, 0.3 * Dq, 0.72, 0.7), V(tn[2])));
  const lip = pb(B), lp = line(0.17 * Dq, 1, 0.7); lip.M(...lp[0]); chain(lip, lp); els.push(strokeEl(lip.d, V(tn[2]), 0.9));
  const rp = pb(B); for (let i = 0; i < 3; i++) { const q = Dq * (0.42 + i * 0.16), t = hw * (0.34 - i * 0.1); rp.M(...pt(-L * 0.55, q, t)); rp.Q(...pt(0, q + 1, t + 0.8), ...pt(L * 0.45, q, t)); }
  els.push(strokeEl(rp.d, V(tn[2]), 0.7, ' opacity=".7"'));
  const xs = [-L, L].map((s) => pt(s, 0, 0)[0]).concat([pt(0, Dq * 1.25, 0)[0]]), ys = [pt(0, 0, hw)[1], pt(0, Dq * 1.2, 0)[1]];
  return { els, d, box: [Math.min(...xs) - 2, ys[0], Math.max(...xs) + 2, ys[1]], pt, L, Dq, hw, u, w };
}
const spark = (B, rng, cx, cy, rx, ry, n, k) => { const pts = []; for (let i = 0; i < n; i++) pts.push([cx + (rng() - 0.5) * 2 * rx, cy + (rng() - 0.5) * 2 * ry]); return strokeEl(dotsD(B, pts), V("snow-hi"), 1.3 * Math.max(0.8, k)); };
/* a long, low drift: a gentle windward slope up to a crest, then a wind-carved face that drops steeply in a hollow curve to a sharp toe, and a low tail */
function driftEls(B, rng, cx, cy, rx, h, tn, sg = 1) {
  const ry = rx * 0.15, X = (f) => cx + sg * rx * f, Y = (f, g = 0) => cy - h * f + ry * g, m = 6, v = [], p = pb(B), pt = [[X(-1), Y(0)], [X(-0.42), Y(0.55)], [X(0.3), Y(1)], [X(0.38), Y(0.78)], [X(0.62), Y(0.02)], [X(1), Y(-0.04)]];
  // outline: up the windward slope, down the carved face, along the tail, back along the scalloped foot
  p.M(...pt[0]); p.Q(X(-0.78), Y(0.14), ...pt[1]); p.Q(X(-0.1), Y(0.98), ...pt[2]); p.Q(X(0.4), Y(0.98), ...pt[3]); p.Q(X(0.4), Y(0.1), ...pt[4]); p.Q(X(0.82), Y(0.18), ...pt[5]);
  for (let i = 1; i <= m; i++) { const f = 1 - (2 * i) / (m + 1), b = (0.5 + 0.5 * Math.sin(Math.PI * i / (m + 1))) * (0.8 + rng() * 0.4); p.Q(X(f + 0.12), Y(0, 1.3 * b + 0.6), X(f), Y(0, 1.1 * b)); }
  p.L(...pt[0]); p.Z(); const d = p.d, els = [inkEl(d, V(tn[1]))];
  const lo = pb(B); lo.M(X(0.4) - sg * 0.6, Y(0.76)); lo.Q(X(0.37) , Y(0.1), X(0.58), Y(0.0, 0.5)); lo.Q(X(0.34), Y(0, 1.2), X(0.2), Y(0, 0.9)); lo.Q(X(0.17), Y(0.3), X(0.4) - sg * 0.6, Y(0.76)); lo.Z();
  const hi = pb(B); hi.M(X(-0.96), Y(0, -0.1)); hi.Q(X(-0.72), Y(0.12), X(-0.4), Y(0.5)); hi.Q(X(-0.08), Y(0.88), X(0.26), Y(0.93)); hi.Q(X(-0.12), Y(0.62), X(-0.3), Y(0.3)); hi.Q(X(-0.6), Y(0.02), X(-0.96), Y(0, -0.1)); hi.Z();
  els.push(pathEl(lo.d, V(tn[2])), pathEl(hi.d, V(tn[0])));
  const wl = pb(B); for (let i = 0; i < 3; i++) { const f0 = -0.7 + i * 0.25, yy = 0.18 + i * 0.12; wl.M(X(f0), Y(yy * 0.8)); wl.Q(X(f0 + 0.2), Y(yy * 0.95 + 0.04), X(f0 + 0.4), Y(yy * 0.8 + 0.1)); }
  els.push(strokeEl(wl.d, V(tn[2]), 0.7, ' opacity=".7"'));
  const xs = [cx - rx, cx + rx], ys = [cy - h, cy + ry * 2.4];
  return { els, d, box: [Math.min(...xs), ys[0], Math.max(...xs), ys[1]] };
}
/* Snow drift. opts.kind: "free" (default), "wall" (banked against a wall, opts.axis), "rock" (capping a rock), "stump" (capping a stump). */
export function snowDrift(x, y, size = 1, view = 0, o = {}) {
  const kind = o.kind || "free", c = ctx("snowDrift", x, y, size, view, o), { B, rng, ax, ay, k } = c, tn = ["snow-hi", "snow", "snow-lo"];
  if (kind === "wall") {
    const b = bankEls(c, tn, o); b.els.push(spark(B, rng, ax, ay - b.hw * 0.4, b.L * 0.5, 2, 3, k));
    const r = finish(c, b.els, b.hw + 3, { shadowPath: b.d, shadowBox: b.box, r: 0.2 * size });
    if (c.o.scene) { const hl = (o.len || 1.4) / 2 * c.size; r.bb = (o.axis || "x") === "x" ? [c.x - hl, c.y, 0, c.x + hl, c.y + 0.5 * c.size, 0.4] : [c.x, c.y - hl, 0, c.x + 0.5 * c.size, c.y + hl, 0.4]; }
    return r;
  }
  if (kind === "rock" || kind === "stump") {
    const bs = moundEls(B, rng, ax + 4 * k, ay + 1 * k, 21 * k, 6 * k, tn), r2 = kind === "rock" ? boulder(ax - 1 * k, ay - 1 * k, 0.9 * size, view, { ...o, snow: true, noShadow: true, scene: null, seed: o.seed }) : stump(ax - 1 * k, ay - 1 * k, 0.9 * size, view, { ...o, snow: true, noShadow: true, scene: null });
    const body = r2.body.replace(/^<g[^>]*>|<\/g>$/g, "");
    const rr = finish(c, [...bs.els, body], 20 * k, { shadowPath: bs.d, shadowBox: bs.box, r: 0.3 * size }); rr.bbox = [Math.min(rr.bbox[0], r2.bbox[0]), Math.min(rr.bbox[1], r2.bbox[1]), Math.max(rr.bbox[2], r2.bbox[2]), Math.max(rr.bbox[3], r2.bbox[3])]; return rr;
  }
  const bs = driftEls(B, rng, ax, ay, 32 * k, 8 * k, tn, c.sx), els = bs.els; els.push(spark(B, rng, ax, ay - 4 * k, 12 * k, 1.8 * k, 3, 0.7 * k));
  return finish(c, els, 9 * k, { shadowPath: bs.d, shadowBox: bs.box, r: 0.3 * size });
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
  const rp = pb(B); for (let i = 0; i < 3; i++) { const q = b.Dq * (0.25 + i * 0.2); rp.M(...b.pt(-b.L * 0.7, q, 0)); rp.Q(...b.pt(0, q + 1.5, 0), ...b.pt(b.L * 0.6, q, 0)); }
  b.els.push(strokeEl(rp.d, V("sand-lo"), 0.8));
  const r = finish(c, b.els, b.hw + 3, { shadowPath: b.d, shadowBox: b.box, r: 0.2 * size });
  if (c.o.scene) { const hl = (o.len || 1.4) / 2 * c.size; r.bb = (o.axis || "x") === "x" ? [c.x - hl, c.y, 0, c.x + hl, c.y + 0.5 * c.size, 0.4] : [c.x, c.y - hl, 0, c.x + 0.5 * c.size, c.y + hl, 0.4]; }
  return r;
}
/* an irregular flat patch of ground: a lobed blob, long along u */
const blobD = (B, rng, cx, cy, rx, ry, n = 9, o = {}) => { const e = ring(rng, cx, cy, rx, ry, n, { jit: o.jit ?? 0.14, bulge: o.bulge ?? 0.3 }), p = pb(B); p.M(...e.v[0]); for (let i = 0; i < n; i++) p.Q(...e.c[i], ...e.v[(i + 1) % n]); p.Z(); return p.d; };
const pebbleEls = (B, rng, list, k) => { const dk = Math.max(1, k); return [strokeEl(dotsD(B, list.map(([a, b]) => [a + 0.9 * dk, b + 0.9 * dk])), V("stone-lo"), 3.6 * dk), strokeEl(dotsD(B, list), V("stone"), 3 * dk), strokeEl(dotsD(B, list.map(([a, b]) => [a - 0.5, b - 0.6])), V("stone-hi"), 1.1)]; };
/* ---- ground patches: no ink and no shadow, flush in the ground plane, soft tonal changes of the ground ---- */
const closedD = (B, pts) => { const p = pb(B), n = pts.length; p.M(...mid(pts[n - 1], pts[0])); for (let i = 0; i < n; i++) p.Q(...pts[i], ...mid(pts[i], pts[(i + 1) % n])); p.Z(); return p.d; };
/* a ragged blob: radial noise around an ellipse turned by ang */
function raggedD(B, rng, cx, cy, a, b, ang = 0, n = 14, jit = 0.18) {
  const ca = Math.cos(ang), sa = Math.sin(ang), pts = [];
  for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2, r = 1 + (rng() - 0.5) * 2 * jit, X = Math.cos(t) * a * r, Y = Math.sin(t) * b * r; pts.push([cx + X * ca - Y * sa, cy + X * sa + Y * ca]); }
  return closedD(B, pts);
}
/* blades of grass standing at points; two greens in two paths */
function bladesEl(B, rng, pts, k, hs = 1) {
  const a = pb(B), b = pb(B);
  for (const [x, y] of pts) for (let j = 0; j < 3; j++) { const q = j === 1 ? b : a, h = (3 + rng() * 3) * k * hs, dx = (j - 1) * 1.3 * k + (rng() - 0.5) * 1.4 * k, x0 = x + (j - 1) * 0.9 * k; q.M(x0, y); q.Q(x0 + dx * 0.3, y - h * 0.6, x0 + dx, y - h); }
  return [strokeEl(a.d, V("leaf-lo"), 0.9), strokeEl(b.d, V("leaf"), 0.9)];
}
/* pebbles resting on the ground: [x, y, r]; a tiny dark contact shadow to the lower right, lo side, top, a glint */
function pebs(B, list, k) {
  const sh = [], lo = [], st = [], hi = [];
  for (const [x, y, r] of list) { sh.push(ellD(B, x + 0.7 * k, y + 0.8 * k, r * 1.2, r * 0.6)); lo.push(ellD(B, x, y + 0.1 * k, r, r * 0.74)); st.push(ellD(B, x - 0.2 * k, y - 0.35 * k, r * 0.92, r * 0.66)); hi.push(ellD(B, x - r * 0.3, y - r * 0.55, r * 0.34, r * 0.2)); }
  return [pathEl(sh.join(""), SHADOW), pathEl(lo.join(""), V("stone-lo")), pathEl(st.join(""), V("stone")), pathEl(hi.join(""), V("stone-hi"))];
}
/* a wavy line along u at offset q across the ground direction w, from s0 to s1 */
function wavy(p, ax, ay, u, w, s0, s1, q, amp, lam, ph, step) {
  const pts = []; for (let s = s0; s <= s1 + 0.01; s += step) { const o = q + amp * Math.sin(s / lam + ph); pts.push([ax + u[0] * s + w[0] * o, ay + u[1] * s + w[1] * o]); }
  p.M(...pts[0]); chain(p, pts);
}
/* Snow mottling: on a snow ground it is barely there. A few long, low, wind-scoured streaks in a faintly darker snow tone, and two or three tiny lit glints. */
export function snowMottle(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("snowMottle", x, y, size, view, o), { B, rng, ax, ay, k } = c, { u, w } = frame(c, o.axis || "x"), ang = Math.atan2(u[1], u[0]), lo = [], ln = pb(B);
  for (let i = 0; i < 5; i++) { const q = (i - 2) * 4.2 * k + (rng() - 0.5) * 3 * k, s0 = (rng() - 0.5) * 34 * k, a = (11 + rng() * 14) * k; lo.push(raggedD(B, rng, ax + u[0] * s0 + w[0] * q, ay + u[1] * s0 + w[1] * q, a, (1.3 + rng() * 1.2) * k, ang, 10, 0.2)); }
  for (let i = 0; i < 3; i++) { const q = (rng() - 0.5) * 14 * k, s0 = (rng() - 0.5) * 36 * k; wavy(ln, ax, ay, u, w, s0 - 7 * k, s0 + (7 + rng() * 6) * k, q, 0.7 * k, 6 * k, rng() * 6, 4.5 * k); }
  const els = [pathEl(lo.join(""), V("snow-lo"), ' opacity=".28"'), strokeEl(ln.d, V("snow-lo"), 0.6, ' opacity=".5"'), spark(B, rng, ax, ay, 20 * k, 5 * k, 3, 0.7 * k)];
  return finish(c, els, 0, { flat: true, r: 0.5 * size });
}
/* Sand ripples and a few pebbles: thin wavy lines in the lo tone of the sand, straight on the ground, each with a lit line beside it. */
export function sandRipples(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("sandRipples", x, y, size, view, o), { B, rng, ax, ay, k } = c, { u, w } = frame(c, o.axis || "x"), els = [], lo = pb(B), hi = pb(B), tapes = [];
  for (let g = 0; g < 3; g++) {
    const gx = (g - 1) * 22 * k, gq = (g - 1) * 3 * k + (rng() - 0.5) * 6 * k, ph = rng() * 6, nl = 3 + (g === 1 ? 1 : 0);
    for (let i = 0; i < nl; i++) { const q = gq + (i - (nl - 1) / 2) * 3.3 * k, half = (6.5 + rng() * 5) * k * (1 - Math.abs(i - (nl - 1) / 2) * 0.2), cs = gx + (rng() - 0.5) * 3 * k; wavy(lo, ax, ay, u, w, cs - half, cs + half, q, 1.7 * k, 5 * k, ph, 3 * k); wavy(hi, ax, ay, u, w, cs - half * 0.8, cs + half * 0.8, q - 1.1 * k, 1.7 * k, 5 * k, ph, 3 * k); }
  }
  els.push(strokeEl(hi.d, V("sand-hi"), 0.7), strokeEl(lo.d, V("sand-lo"), 0.7, ' opacity=".8"'));
  els.push(...pebs(B, [[ax - 20 * k, ay + 5 * k, 1.9 * Math.max(1, k)], [ax + 5 * k, ay - 7 * k, 1.5 * Math.max(1, k)], [ax + 23 * k, ay + 3 * k, 2.2 * Math.max(1, k)]], k));
  return finish(c, els, 0, { flat: true, r: 0.5 * size });
}
/* A worn dirt path along a world axis: no outline, a ragged edge feathered into the ground, a lighter worn middle, wheel marks, grass leaning in at the edge, pebbles with tiny contact shadows. opts: axis, len. */
export function dirtPath(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("dirtPath", x, y, size, view, o), { B, rng, ax, ay, k, S } = c, { u, w } = frame(c, o.axis || "y"), L = (o.len || 2.4) * S * 0.5 * c.size, wd = 8.5 * k, n = 20, cl = [], ph = rng() * 6, nzA = [], nzB = [];
  for (let i = 0; i <= n; i++) { const t = i / n, s = lerp(-L, L, t), off = Math.sin(t * 5 + ph) * 2.6 * k, ww = wd * Math.pow(Math.sin(Math.PI * (0.03 + 0.94 * t)), 0.5) * (0.85 + rng() * 0.3); cl.push([ax + u[0] * s + w[0] * off, ay + u[1] * s + w[1] * off, ww]); nzA.push(0.8 + rng() * 0.4); nzB.push(0.8 + rng() * 0.4); }
  const edge = (e, sg, nz) => cl.map(([px, py, ww], i) => [px + w[0] * ww * e * sg * (nz ? nz[i] : 1), py + w[1] * ww * e * sg * (nz ? nz[i] : 1)]);
  const outline = (e, noisy = true) => closedD(B, [...edge(e, 1, noisy ? nzA : null), ...edge(e, -1, noisy ? nzB : null).reverse()]);
  const rut = pb(B); for (const sg of [-0.42, 0.42]) { const q = edge(Math.abs(sg), Math.sign(sg)).slice(2, n - 1); rut.M(...q[0]); chain(rut, q); }
  const gp = []; for (let i = 0; i < 12; i++) { const j = 1 + Math.floor(rng() * (n - 1)), sg = rng() < 0.5 ? 1 : -1, [px, py, ww] = cl[j], nz = (sg > 0 ? nzA : nzB)[j]; gp.push([px + w[0] * ww * 1.0 * sg * nz, py + w[1] * ww * 1.0 * sg * nz + 0.6 * k]); }
  const pe = []; for (let i = 0; i < 5; i++) { const j = 2 + Math.floor(rng() * (n - 3)), [px, py, ww] = cl[j], q = (rng() - 0.5) * ww * 1.0; pe.push([px + w[0] * q, py + w[1] * q, (1.4 + rng() * 1.1) * Math.max(1, k)]); }
  const els = [pathEl(outline(1.22), V("dirt-lo"), ' opacity=".4"'), pathEl(outline(1), V("dirt")), pathEl(outline(0.4, false), V("dirt-hi"), ' opacity=".55"'), strokeEl(rut.d, V("dirt-lo"), 0.9, ' stroke-dasharray="8 4 3 5" opacity=".8"'), ...bladesEl(B, rng, gp, k, 0.75), ...pebs(B, pe, k)];
  return finish(c, els, 0, { flat: true, r: 0.4 * size });
}
/* a flat-topped stone with a visible thickness: returns the top polygon and the side (the top shifted down) */
function stoneShape(rng, cx, cy, rx, th) {
  const n = 7, top = [], ph = rng() * 0.8;
  for (let i = 0; i < n; i++) { const a = ph + (i / n) * Math.PI * 2 + (rng() - 0.5) * 0.3, r = 0.82 + rng() * 0.3; top.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * rx * 0.58 * r]); }
  return { top, side: top.map(([x, y]) => [x, y + th]) };
}
const polyD = (p, pts) => { p.M(...pts[0]); for (let i = 1; i < pts.length; i++) p.L(...pts[i]); p.Z(); };
/* Stepping stones, sunk in the ground: a thin dark rim below, the top almost flush, grass touching the edges. They wander in a line along a world axis. opts: axis, n, len. */
export function steppingStones(x, y, size = 1, view = 0, o = {}) {
  const c = ctx("steppingStones", x, y, size, view, o), { B, rng, ax, ay, k, S } = c, { u, w } = frame(c, o.axis || "y"), n = o.n || 5, L = (o.len || 3) * S * 0.5 * c.size, sh = [], sd = [], tp = [], hi = [], gp = [];
  for (let i = 0; i < n; i++) {
    const s = lerp(-L, L, n > 1 ? i / (n - 1) : 0.5) + (rng() - 0.5) * 5 * k, off = (rng() - 0.5) * 17 * k, cx = ax + u[0] * s + w[0] * off, cy = ay + u[1] * s + w[1] * off, st = stoneShape(rng, cx, cy, (5.5 + rng() * 4) * k, 1.1 * k);
    sh.push(closedD(B, st.top.map(([px, py]) => [cx + (px - cx) * 1.08 + 0.5 * k, cy + (py - cy) * 1.08 + 1.7 * k])));
    sd.push(closedD(B, st.side)); tp.push(closedD(B, st.top));
    hi.push(closedD(B, st.top.map(([px, py]) => [cx + (px - cx) * 0.55 - 0.7 * k, cy + (py - cy) * 0.55 - 0.5 * k])));
    for (let j = 0; j < 2; j++) { const q = st.top[Math.floor(rng() * st.top.length)]; gp.push([q[0] + (rng() - 0.5) * 1.5 * k, q[1] + 0.5 * k + (q[1] > cy ? 1.1 * k : 0)]); }
  }
  const els = [pathEl(sh.join(""), SHADOW), pathEl(sd.join(""), V("stone-lo")), pathEl(tp.join(""), V("stone")), pathEl(hi.join(""), V("stone-hi"), ' opacity=".75"'), ...bladesEl(B, rng, gp, k, 0.6)];
  return finish(c, els, 2 * k, { flat: true, shadow: 0, r: 0.5 * size });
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
  { id: "broadleafS", label: "Broadleaf, small", fn: broadleaf, size: 0.6, budget: 6000 },
  { id: "broadleafM", label: "Broadleaf, medium", fn: broadleaf, size: 1, budget: 6000 },
  { id: "broadleafL", label: "Broadleaf, large", fn: broadleaf, size: 1.4, budget: 6000 },
  { id: "broadleafAutumn", label: "Broadleaf, autumn", fn: broadleaf, size: 1, opts: { autumn: true }, budget: 6000 },
  { id: "birch", label: "Birch", fn: birch, size: 1, budget: 6000 },
  { id: "fruitTree", label: "Fruit tree", fn: fruitTree, size: 1, opts: { fruit: "red" }, budget: 6700 },
  { id: "pine", label: "Pine", fn: pine, size: 1.2, budget: 6000 },
  { id: "pineSnow", label: "Pine, snow", fn: pine, size: 1.2, opts: { snow: true }, budget: 6000 },
  { id: "palm", label: "Palm", fn: palm, size: 1.2, budget: 6400 },
  { id: "willow", label: "Willow", fn: willow, size: 1, budget: 6700 },
  { id: "bush", label: "Bush", fn: bush, size: 1.2, budget: 2700 },
  { id: "hedge", label: "Hedge segment", fn: hedge, size: 1, budget: 3800 },
  { id: "fern", label: "Fern", fn: fern, size: 1.2, budget: 2000 },
  { id: "grass", label: "Grass tuft", fn: grass, size: 1.2, budget: 1200 },
  { id: "flowers", label: "Flower clump", fn: flowers, size: 1.2, opts: { color: "rose" }, budget: 2000 },
  { id: "reeds", label: "Reeds", fn: reeds, size: 1, budget: 2000 },
  { id: "boulder", label: "Boulder", fn: boulder, size: 1.2, budget: 2000 },
  { id: "boulderMoss", label: "Boulder, moss", fn: boulder, size: 1.2, opts: { moss: true }, budget: 2000 },
  { id: "rocks", label: "Pile of three", fn: rocks, size: 1.2, budget: 2800 },
  { id: "smoke", label: "Smoke plume", fn: smoke, size: 1.4, budget: 2000 },
  { id: "snowFree", label: "Snow drift, free", fn: snowDrift, size: 1.4, budget: 2000 },
  { id: "snowWall", label: "Snow drift, banked on a wall", fn: snowDrift, size: 1.4, opts: { kind: "wall" }, budget: 2000 },
  { id: "snowRock", label: "Snow on a rock", fn: snowDrift, size: 1.2, opts: { kind: "rock" }, budget: 3000 },
  { id: "snowStump", label: "Snow on a stump", fn: snowDrift, size: 1.2, opts: { kind: "stump" }, budget: 3000 },
  { id: "duneSmall", label: "Dune, small", fn: dune, size: 1, opts: { len: 1.1 }, budget: 2000 },
  { id: "duneLong", label: "Dune, long", fn: dune, size: 1.2, opts: { peaks: 2 }, budget: 2000 },
  { id: "sandBank", label: "Sand drift on a wall", fn: sandBank, size: 1.4, budget: 2000 },
  { id: "snowMottle", label: "Snow mottling", fn: snowMottle, size: 1.4, budget: 3000 },
  { id: "sandRipples", label: "Sand ripples, pebbles", fn: sandRipples, size: 1.4, budget: 2400 },
  { id: "dirtPath", label: "Worn dirt path", fn: dirtPath, size: 1, budget: 4900 },
  { id: "steppingStones", label: "Stepping stones", fn: steppingStones, size: 1, budget: 3400 },
  { id: "stump", label: "Stump with rings", fn: stump, size: 1.4, budget: 2000 },
  { id: "firePit", label: "Fire pit", fn: firePit, size: 1.2, budget: 3000 },
];
export const make = (k, x, y, view, o = {}) => k.fn(x, y, k.size, view, { ...(k.opts || {}), ...o });

/* Draw a list of nature results (each made with opts.scene) in painter's order: flat things first, then every
   shadow, then what stands, sorted by the kit's sort on the trunk-sized boxes. Returns the SVG fragment. */
export function compose(items, view, W, D) {
  const flat = items.filter((i) => i.flat), up = items.filter((i) => !i.flat), ord = order(up.map((i, n) => ({ id: "n" + n, bb: i.bb, i })), view, W, D);
  return flat.map((i) => i.svg).join("") + up.map((i) => i.shadow).join("") + ord.map((n) => up[n].body).join("");
}
export const bounds = (items) => items.reduce((a, i) => [Math.min(a[0], i.bbox[0]), Math.min(a[1], i.bbox[1]), Math.max(a[2], i.bbox[2]), Math.max(a[3], i.bbox[3])], [1e9, 1e9, -1e9, -1e9]);
