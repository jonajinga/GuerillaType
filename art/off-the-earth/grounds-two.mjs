/* The grounds of the second chapter of Off the Earth, On the Moon:
     MOON_DATA=<folder> LAND=<file> node art/off-the-earth/grounds-two.mjs [names]
   MOON_DATA is the folder of the Moon's measured heights (../moon/make.mjs).
   LAND is the shape of the Earth's lands, 4096 by 2048 bytes, 1 for land, made
   from Natural Earth's (public domain); only `earth` reads it. */
import { readFileSync } from "node:fs";
import { save } from "./save.mjs"; import { stand } from "./stand.mjs"; import { horizon, W as W0, H as H0 } from "./grounds.mjs"; import { fbm, noise, clamp, mix, smooth } from "./solid.mjs"; import { view } from "../moon/moon.mjs";
const small = Number(process.env.SMALL || 1), W = Math.round(W0 * small), H = Math.round(H0 * small);
/* A line of prints: from one place to another, left and right. */
const walk = (x0, y0, x1, y1, step = 0.52) => { const l = Math.hypot(x1 - x0, y1 - y0), n = Math.round(l / step), a = (Math.atan2(x1 - x0, y1 - y0) * 180) / Math.PI; return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = i % 2 ? 1 : -1, w = 0.13 + 0.05 * Math.sin(i * 5.1); return [mix(x0, x1, t) + s * w * Math.cos((a * Math.PI) / 180), mix(y0, y1, t) - s * w * Math.sin((a * Math.PI) / 180), a + s * 7 + 6 * Math.sin(i * 3.3)]; }); };
const about = (x, y, r, n) => Array.from({ length: n }, (_, i) => { const a = i * 2.4, q = r * Math.sqrt((i + 0.5) / n); return [x + Math.cos(a) * q, y + Math.sin(a) * q, i * 77]; });
/* The pad in a storm: low cloud, rain, and the sea's gray edge. */
function storm() {
  const px = Buffer.alloc(W * H * 3), Y = 0.78; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = (i / W - 0.5) * 1.6, v = j / H, o = (j * W + i) * 3; let c;
    if (v < Y) { const z = 1 / (1.02 - v / Y * 0.92), p = [u * z * 1.3, z * 1.9], w = fbm(p[0] * 0.8, p[1] * 0.8, 3, 4), n = fbm(p[0] + w * 1.6, p[1] + w, 6, 7), up = fbm(p[0] + w * 1.6, p[1] + w - 0.09, 6, 7), k = clamp(0.36 + (n - 0.5) * 1.1 + (up - n) * 1.6, 0.08, 0.9), low = smooth(0.55, 1, v / Y); c = [mix(58, 150, k), mix(66, 160, k), mix(80, 172, k)].map((q, e) => mix(q, [128, 138, 148][e], low * 0.75)); const rain = fbm(u * 5 + v * 0.9, v * 0.5, 9, 3), s = noise(u * 260 + v * 42, v * 7, 4); c = c.map((q) => q * mix(1, 0.86 + 0.1 * s, smooth(0.42, 0.72, rain) * smooth(0.25, 0.7, v))); }
    else { const t = (v - Y) / (1 - Y), z = 1 / (t + 0.05), n = fbm(u * z * 2.2, z * 1.6, 2, 5), wet = smooth(0.52, 0.6, fbm(u * z * 0.9, z * 0.8, 8, 4)); c = [70, 76, 62].map((q, e) => mix(q * (0.6 + 0.7 * n), [112, 122, 134][e] * (0.8 + 0.3 * n), wet * 0.8)); c = c.map((q, e) => mix(q, [122, 132, 142][e], smooth(0.16, 0, t))); }
    for (let e = 0; e < 3; e++) px[o + e] = clamp(c[e], 0, 255);
  }
  /* The tower beside the rocket, and three low masts, dark in the rain. */
  const bar = (x0, y0, x1, y1, w, k = 0.32) => { for (let j = Math.floor(Math.min(y0, y1) * H); j < Math.max(y0, y1) * H; j++) for (let i = Math.floor((Math.min(x0, x1) - w) * W); i < (Math.max(x0, x1) + w) * W; i++) { if (i < 0 || j < 0 || i >= W || j >= H) continue; const t = Math.abs(y1 - y0) < 1e-6 ? 0 : clamp((j / H - y0) / (y1 - y0)), d = Math.abs(i / W - mix(x0, x1, t)), a = smooth(w, w * 0.6, d), o = (j * W + i) * 3; for (let e = 0; e < 3; e++) px[o + e] = mix(px[o + e], [44, 50, 58][e], a * (1 - k)); } };
  for (const x of [0.553, 0.578]) bar(x, 0.29, x, 0.795, 0.0016); for (let i = 0; i < 17; i++) { const y = 0.29 + i * 0.0297; bar(0.553, y, 0.578, y + 0.0297, 0.001, 0.45); bar(0.578, y, 0.553, y + 0.0297, 0.001, 0.45); bar(0.553, y, 0.578, y + 0.0032, 0.013, 0.4); } bar(0.5655, 0.235, 0.5655, 0.29, 0.0011); for (const y of [0.36, 0.47, 0.58, 0.68]) bar(0.52, y, 0.553, y + 0.007, 0.012, 0.3); bar(0.47, 0.785, 0.6, 0.812, 0.05, 0.25); return [px, W, H, 3];
}
/* The lightning, drawn once and left to stand: it comes slowly with the line
   and never flickers. */
function bolt() {
  const w = Math.round(420 * small), h = Math.round(900 * small), px = Buffer.alloc(w * h * 4), glow = new Float32Array(w * h); let seed = 5; const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; const arm = (x, y, a, len, r, s) => { for (let q = 0, n = Math.round(len * 90); q < n; q++) { a = a * 0.9 + (rand() - 0.5) * 0.35; const b = clamp(a, -0.5, 0.5) + (rand() - 0.5) * 1.7, l = 0.008 + 0.03 * rand(), x1 = x + Math.sin(b) * l * 1.6, y1 = y + Math.cos(b) * l; const X0 = x * h, Y0 = y * h, dx = (x1 - x) * h, dy = (y1 - y) * h, dd = dx * dx + dy * dy, R = h * 0.03; for (let j = Math.max(0, Math.floor(Math.min(Y0, Y0 + dy) - R)); j < Math.min(h, Math.max(Y0, Y0 + dy) + R); j++) for (let i = Math.max(0, Math.floor(Math.min(X0, X0 + dx) - R)); i < Math.min(w, Math.max(X0, X0 + dx) + R); i++) { const f = clamp(((i - X0) * dx + (j - Y0) * dy) / dd), d = Math.hypot(i - X0 - dx * f, j - Y0 - dy * f) / h, v = smooth(r, r * 0.45, d) + 0.42 * Math.exp(-d / 0.0065) * (r / 0.0036); if (v > glow[j * w + i]) glow[j * w + i] = v; } x = x1; y = y1; if (y > 0.985) return; if (r > 0.002 && q % 8 === 5) arm(x, y, a + (q % 2 ? 0.9 : -0.9), len * 0.26, r * 0.5, s + q); } };
  arm(0.23, 0.0, 0.05, 1.0, 0.0036, 5); for (let i = 0; i < w * h; i++) { const v = clamp(glow[i]); px[i * 4] = mix(178, 255, v); px[i * 4 + 1] = mix(190, 252, v); px[i * 4 + 2] = 255; px[i * 4 + 3] = 255 * v; } return [px, w, h, 4];
}
/* The Moon by day, pale over a field. */
function pale() { const n = Math.round(260 * small), px = view({ lat: 0, lon: 0, wide: 180, size: n, from: 285, high: 22 }).data, out = Buffer.alloc(n * n * 4); for (let i = 0; i < n * n; i++) { const r = Math.hypot((i % n) + 0.5 - n / 2, Math.floor(i / n) + 0.5 - n / 2) / (n / 2 / 1.03), v = px[i * 3 + 1]; out[i * 4] = 246; out[i * 4 + 1] = 248; out[i * 4 + 2] = 252; out[i * 4 + 3] = r > 1 ? 0 : clamp((v - 26) * 1.05, 0, 215) * smooth(1, 0.985, r); } return [out, n, n, 4]; }
/* The whole Earth, Africa toward us and the ice below, on nothing. */
function earth() {
  const n = Math.round(1000 * small), px = Buffer.alloc(n * n * 4), land = readFileSync(process.env.LAND), D = Math.PI / 180, la0 = -26 * D, lo0 = 38 * D, tilt = -8 * D, S = [-0.34, 0.12, 0.93], at = (la, lo) => { const u = ((lo / D + 540) % 360) / 360 * 4096, v = (90 - la / D) / 180 * 2048; let s = 0; for (const [a, b] of [[0, 0], [1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]]) s += land[Math.floor(clamp(v + b, 0, 2047)) * 4096 + (Math.floor(u + a + 4096) % 4096)]; return s / 5; };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const X = (i + 0.5 - n / 2) / (n * 0.485), Y = (n / 2 - j - 0.5) / (n * 0.485), r = Math.hypot(X, Y), o = (j * n + i) * 4, edge = smooth(1.012, 1.0, r); if (r > 1.03) continue; const q = Math.min(r, 0.9995) / r, xs = X * q, ys = Y * q, x = xs * Math.cos(tilt) - ys * Math.sin(tilt), y = xs * Math.sin(tilt) + ys * Math.cos(tilt), z = Math.sqrt(1 - x * x - y * y), lat = Math.asin(clamp(y * Math.cos(la0) + z * Math.sin(la0), -1, 1)), lon = lo0 + Math.atan2(x, z * Math.cos(la0) - y * Math.sin(la0)), P = [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)], L = lat / D, G = lon / D, f3 = (k, m, s) => fbm(P[0] * k + s, P[1] * k + 5, P[2] * k + 9, m);
    const w = at(lat, lon), rough = f3(22, 5, 2), dry = clamp(Math.exp(-(((L - 22) / 11) ** 2)) * 1.15 + Math.exp(-(((L + 24) / 7) ** 2)) * 0.75 * smooth(30, 16, G) + smooth(38, 50, G) * Math.exp(-(((L - 6) / 8) ** 2)) + (rough - 0.5) * 0.9), wet = Math.exp(-(((L - 1) / 8) ** 2)) * smooth(45, 26, G); let c = [0.42, 0.38, 0.22].map((v, e) => mix(mix(v, [0.8, 0.62, 0.4][e], dry), [0.13, 0.24, 0.09][e], clamp(wet * 1.1 + (0.5 - rough) * 0.5))).map((v) => v * (0.75 + 0.5 * rough)); const sea = [0.025, 0.075, 0.2].map((v, e) => v + [0.0, 0.05, 0.06][e] * smooth(0, 0.5, at(lat + 0.012, lon) + at(lat - 0.012, lon + 0.012))); c = sea.map((v, e) => mix(v, c[e], w)); const ice = smooth(-66, -70, L + 5 * (rough - 0.5)); c = c.map((v, e) => mix(v, [0.92, 0.95, 1][e], ice));
    /* Clouds: bands that the wind drew out, and great curls over the south sea. */
    const s0 = f3(3.1, 4, 31), s1 = f3(3.1, 4, 47); let a = lon * 1.0 + (s0 - 0.5) * 1.6, b = lat * 1.9 + (s1 - 0.5) * 1.3; for (const [cl, cg, R, t] of [[-48, 20, 0.34, 5], [-52, 70, 0.3, 5], [-44, -18, 0.28, 5], [-38, 96, 0.24, 4], [-58, 42, 0.22, 4]]) { const dx = (G - cg) * D * Math.cos(cl * D), dy = (L - cl) * D, d = Math.hypot(dx, dy) / R, g = t * Math.exp(-d * d * 2.2); const c0 = Math.cos(g), s = Math.sin(g), u = dx * c0 - dy * s, v = dx * s + dy * c0; a += u - dx; b += (v - dy) * 1.9; }
    const cn = fbm(a * 3.2 + 4, b * 3.2, 7, 7), belt = 0.13 * Math.exp(-(((L + 50) / 13) ** 2)) + 0.07 * Math.exp(-(((L - 2) / 7) ** 2)) - 0.12 * Math.exp(-(((L - 23) / 9) ** 2)) - 0.05 * Math.exp(-(((L + 22) / 7) ** 2)), cl = smooth(0.49, 0.72, cn + belt), thin = smooth(0.44, 0.62, cn + belt) * 0.35, relief = clamp(1 + (cn - fbm(a * 3.2 + 4.05, b * 3.2 - 0.03, 7, 7)) * 3, 0.7, 1.15); c = c.map((v, e) => mix(v, [0.97, 0.98, 1][e] * relief, Math.max(cl * 0.95, thin)));
    const day = clamp(xs * S[0] + ys * S[1] + Math.sqrt(1 - xs * xs - ys * ys) * S[2]), rim = (1 - Math.sqrt(1 - xs * xs - ys * ys)) ** 3; c = c.map((v, e) => (mix(v, [0.3, 0.52, 0.95][e], 0.09 + 0.62 * rim)) * (0.06 + 1.1 * day ** 0.85)); for (let e = 0; e < 3; e++) px[o + e] = clamp(255 * (1 - Math.exp(-c[e] * 2.1)) ** 0.78, 0, 255); px[o + 3] = 255 * edge;
  } return [px, n, n, 4];
}
const g = (o) => () => [stand(o), W, H, 3];
const ROCKS = { site: [0.67, 23.47], seed: 3, toward: 270 };
export const GROUNDS = {
  above: g({ ...ROCKS, seed: 11, eye: 62, down: 27, wide: 62, sun: [-58, 14], big: 460, bowls: 0.13, stones: 0, coarse: 0.3 }),
  sea: g({ ...ROCKS, sun: [-64, 13], down: 6, prints: [...walk(-0.9, 2.6, -0.4, 9), ...walk(1.6, 3, 0.7, 10), ...about(0.2, 6.2, 1.9, 20)] }),
  behind: () => [horizon({ lat: 4, lon: 148, high: 105000, toward: 285, down: 17, wide: 60, sun: [80, 24] }), W0, H0, 3],
  storm, bolt, pale,
  nightfall: g({ site: [-0.68, 56.3], seed: 23, toward: 95, down: 6, sun: [-58, 24], bright: 0.34, tint: () => [0.72, 0.9, 1.22] }),
  rains: g({ site: [38.24, -35], seed: 29, toward: 160, down: 7, sun: [-70, 18], wheels: [-0.82, 0.82].flatMap((s) => [[[s + 0.7, 1.2], [s + 0.3, 4], [s + 0.6, 8], [s + 2.6, 14], [s + 6.5, 21]]]) }),
  hills: g({ site: [-3.65, -17.47], seed: 31, toward: 75, down: 6, sun: [-66, 20], swell: 1.8, prints: [...walk(-3.4, 12, 0.1, 5.4), ...about(0.1, 5, 0.9, 12)] }),
  hadley: g({ site: [26.13, 3.63], seed: 5, toward: 40, down: 0, sun: [66, 24], wheels: [[[-0.2, 1.4], [1.0, 5], [4.2, 13], [10, 24]], [[1.6, 1.4], [2.8, 4.6], [6.0, 12], [12, 22.5]]], prints: about(-1.6, 5.6, 1.5, 14) }),
  plain: g({ site: [26.13, 3.63], seed: 5, toward: 40, down: 0, sun: [66, 24], stones: 90, bowls: 0.12 }),
  dust: g({ site: null, seed: 41, eye: 1.45, down: 46, wide: 56, near: 14, sun: [62, 30], stones: 1500, bowls: 0.5, prints: [...about(-0.75, 2.3, 0.5, 4), [-0.62, 1.02, 20, 1], [0.7, 1.95, -35, 1]] }),
  soil: g({ site: [20.19, 30.77], seed: 7, toward: 250, down: 5, sun: [-118, 24], prints: [...about(1.1, 5.4, 1.2, 12)], dig: [[-0.9, 5.9, 0.6]], tint: (c, x, y) => { const k = smooth(1.05, 0.35, Math.hypot((x + 0.7) / 2.0, (y - 5.9) / 1.9) + 0.5 * (fbm(x * 1.7, y * 1.7, 3, 4) - 0.5)); return [mix(c[0], 1.42, k), mix(c[1], 0.8, k), mix(c[2], 0.38, k)]; } }),
  littrow: g({ site: [20.19, 30.77], seed: 13, toward: 205, down: 3, sun: [-72, 24], prints: [...walk(-2.6, 2.4, -0.2, 9), ...about(-0.3, 8, 1.8, 18)], wheels: [[[3.4, 1.5], [5.2, 9], [11, 22]], [[5.0, 1.5], [6.8, 8.6], [12.8, 21]]] }),
  earth,
};
if (process.argv[1].endsWith("grounds-two.mjs")) for (const [name, make] of Object.entries(GROUNDS)) { if (process.argv[2] && !process.argv[2].split(",").includes(name)) continue; const t = Date.now(), [px, w, h, c] = make(); await save(name, px, w, h, c); console.log(name, Date.now() - t); }
