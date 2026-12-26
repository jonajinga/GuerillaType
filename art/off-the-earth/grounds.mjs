/* Paints the grounds of Off the Earth: what is behind the craft and the
   people, who are drawn as the game is played. Ours throughout.

     MOON_DATA=<folder> node art/off-the-earth/grounds.mjs [name]

   orbit()    the Earth from a few hundred kilometers up: a true ball, seen
              from where a craft flies, with seas, lands, and clouds that are
              chance and no real place, and a skin of air as thin as it is
   horizon()  the Moon's ground from low over it, from its measured heights
              (../moon/moon.mjs), at the place a crew saw it
   field()    a spring field under a wide sky */
import { save } from "./save.mjs";
import { at, heights, METERS, fbm, noise, clamp, tone } from "../moon/moon.mjs";
const D = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k, smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }, unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const W = 1600, H = 1000;
/* A camera: where it is (in radii), which way is level ahead, how far it
   looks down, how much it leans, and how wide it sees. */
function camera(pos, ahead, down, wide, roll = 0) { const up0 = unit(pos), f0 = unit(add(ahead, up0, -dot(ahead, up0))), f = unit(add(f0.map((v) => v * Math.cos(down)), up0, -Math.sin(down))), r0 = unit(cross(f, up0)), u0 = cross(r0, f), r = add(r0.map((v) => v * Math.cos(roll)), u0, Math.sin(roll)), u = cross(r, f), t = Math.tan(wide / 2); return (i, j) => { const x = ((i + 0.5) / W * 2 - 1) * t, y = (1 - (j + 0.5) / H * 2) * t * (H / W); return unit([0, 1, 2].map((k) => f[k] + r[k] * x + u[k] * y)); }; }
const film = (v) => 255 * (1 - Math.exp(-v * 1.25)) / (1 - Math.exp(-1.25) * 0.55);
/* The nearest place where a line meets a ball of radius R, or -1. */
const meet = (p, d, R) => { const b = dot(p, d), c = dot(p, p) - R * R, q = b * b - c; return q < 0 ? -1 : -b - Math.sqrt(q); };

/* Lamps in the dark: one to a cell, each in a place of its own and round, so
   that no row or cross is seen. */
const hash = (x, y, z, k) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(k, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function lamps(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let v = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const p = X + a, q = Y + b, r = Z + c, d = (x - p - hash(p, q, r, 1)) ** 2 + (y - q - hash(p, q, r, 2)) ** 2 + (z - r - hash(p, q, r, 3)) ** 2, s = hash(p, q, r, 4); v += (0.25 + 5 * s ** 5) * Math.exp(-d * (24 - 13 * s)); } return v * 0.75; }
function orbit({ sun, down, wide = 62 * D, high = 0.047, seed = 0, roll = 0, land = 0.52, cloud = 0.5, lights = 0, coarse = 1 }) {
  const pos = [0, 0, 1 + high], see = camera(pos, [0, 1, 0], down, wide, roll), S = unit(sun), px = Buffer.alloc(W * H * 3), AIR = 0.0135;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const d = see(i, j), t = meet(pos, d, 1), o = (j * W + i) * 3; let c = [0, 0, 0];
    /* The air along the line: thickest where the line runs along the edge. */
    const b = -dot(pos, d), low = Math.sqrt(Math.max(0, dot(pos, pos) - b * b)), near = add(pos, d, Math.max(0, b)), n0 = unit(near);
    if (t > 0) {
      const p = add(pos, d, t), n = p, face = dot(n, S), look = -dot(n, d), q = [p[0] * coarse + seed, p[1] * coarse, p[2] * coarse], w1 = fbm(q, 9, 4, 3), w2 = fbm(q, 9, 4, 19), g = fbm([q[0] + 0.05 * w1, q[1] + 0.05 * w2, q[2]], 5.5, 6, 31), isle = smooth(land - 0.012, land + 0.012, g), hill = fbm(q, 60, 5, 7), dry = fbm(q, 8, 3, 77);
      const sea = [0.012 + 0.02 * smooth(land - 0.06, land, g), 0.055 + 0.09 * smooth(land - 0.05, land, g), 0.15 + 0.1 * smooth(land - 0.06, land, g)], soil = [mix(0.09, 0.42, smooth(0.42, 0.6, dry)), mix(0.14, 0.31, smooth(0.42, 0.6, dry)), mix(0.06, 0.18, smooth(0.42, 0.6, dry))].map((v) => v * (0.55 + 0.9 * hill));
      let k = sea.map((v, e) => mix(v, soil[e], isle)); const half = unit(add(S, d, -1)), glint = Math.pow(clamp(dot(n, half)), 220) * 1.5 * (1 - isle);
      const a1 = fbm(q, 14, 4, 41), a2 = fbm(q, 14, 4, 53), Q = [q[0] + 0.11 * (a1 - 0.5), q[1] + 0.11 * (a2 - 0.5), q[2] + 0.08 * (a1 - a2)], big = fbm(Q, 6.5, 3, 11), cl0 = fbm(Q, 22, 7, 5), cl = smooth(cloud - 0.02, cloud + 0.16, 0.58 * cl0 + 0.42 * big), off = fbm([Q[0] - S[0] * 0.0016, Q[1] - S[1] * 0.0016, Q[2]], 22, 7, 5), relief = clamp(0.86 + (cl0 - off) * 9, 0.5, 1.25);
      const day = smooth(-0.07, 0.3, face) * (0.25 + 0.75 * clamp(face)), dusk = Math.exp(-(((face - 0.02) / 0.09) ** 2)), white = [0.98, 0.98, 1]; k = k.map((v, e) => mix(v * (1 - 0.35 * smooth(cloud - 0.06, cloud + 0.05, 0.58 * off + 0.42 * big)), white[e] * relief, cl * 0.94)); k = k.map((v, e) => (v + glint * [1, 0.93, 0.8][e] * (1 - cl)) * day * [1 + 0.5 * dusk, 1 - 0.06 * dusk, 1 - 0.38 * dusk][e] * 1.25);
      if (lights && isle > 0.12) { const shore = smooth(0.12, 0.7, isle + 0.5 * (fbm(q, 60, 3, 23) - 0.5)), fine = lamps(q[0] * 2300, q[1] * 2300, q[2] * 2300), thick = shore * smooth(0.4, 0.62, fbm(q, 16, 3, 91)), town = smooth(0.62, 0.86, fbm(q, 130, 3, 17)), core = smooth(0.7, 0.9, fbm(q, 130, 3, 17)), dots = lamps(q[0] * 900, q[1] * 900, q[2] * 900), dark = 1 - smooth(-0.1, 0.03, face), far = smooth(0.42, 0.12, t); const v = ((town * (0.1 + 0.75 * dots + 0.85 * fine) + core * (0.3 + 0.8 * fine) + dots * 0.1) * thick) * dark * lights * (1 - cl * 0.8) * (0.55 + 0.45 * far); k = k.map((e, z) => e + v * [1.2, 0.86, 0.46][z]); }
      if (lights) { const moon = 0.42 * (1 - smooth(-0.15, 0.05, face)); k = k.map((v, e) => v + moon * (0.16 + 0.1 * isle * hill + cl * relief * 0.9) * [0.5, 0.72, 1.2][e]); }
      const air = clamp(1 - Math.exp(-0.17 / Math.max(0.05, look))), sky = smooth(-0.12, 0.22, face), blue = [0.30, 0.52, 0.95]; c = k.map((v, e) => mix(v, blue[e] * sky * 0.95 * [1 + 0.8 * dusk, 1, 1 - 0.3 * dusk][e], air * 0.86)); if (look < 0.03) { const e = smooth(0.03, 0, look); c = c.map((v, z) => mix(v, [0.72, 0.88, 1.05][z] * sky, e * 0.6)); }
    } else {
      const over = low - 1, face = dot(n0, S), sky = smooth(-0.16, 0.16, face), dawn = Math.exp(-(((face + 0.02) / 0.1) ** 2)) * clamp(0.25 + 0.9 * dot(d, S)); const v = Math.exp(-over / AIR * 3.1) * sky, thin = Math.exp(-over / AIR * 1.25) * sky; c = [0.28 * v * v + 0.1 * thin + 0.6 * v, 0.5 * v + 0.26 * thin + 0.35 * v * v, 0.85 * v + 0.62 * thin]; const warm = Math.exp(-over / AIR * 5) * dawn * 1.5; c = [c[0] + 1.25 * warm, c[1] + 0.58 * warm, c[2] + 0.18 * warm]; if (lights) { const glow = Math.exp(-(((over - AIR * 1.5) / (AIR * 0.16)) ** 2)) * 0.05; c = [c[0] + glow * 0.5, c[1] + glow, c[2] + glow * 0.45]; }
      const s = noise(i * 0.71 + seed * 90, j * 0.71, 3.3), st = s > 0.93 ? Math.pow((s - 0.93) / 0.07, 3) * 0.75 * (0.4 + noise(i * 0.05, j * 0.05, 9)) : 0; c = c.map((v, e) => v + st * [0.95, 0.97, 1][e] * Math.exp(-(c[2]) * 6) + [0.004, 0.006, 0.014][e]);
      const sn = dot(d, S), disk = smooth(0.99985, 0.99995, sn) * 6 + Math.exp((sn - 1) * 900) * 0.8 + Math.exp((sn - 1) * 90) * 0.2; if (sn > 0.9) c = [c[0] + disk, c[1] + disk * 0.92, c[2] + disk * 0.78];
    }
    for (let e = 0; e < 3; e++) px[o + e] = clamp(film(c[e]), 0, 255);
  } return px;
}

export function horizon({ lat, lon, high, toward, down, wide, sun, up = 1 }) {
  const g = heights("ldem_64_uint.tif", 23040, 11520), M = 1737400, pt = (a, b) => { const c = Math.cos(a * D); return [c * Math.sin(b * D), Math.sin(a * D), c * Math.cos(b * D)]; }, Z = pt(lat, lon), E = unit(cross([0, 1, 0], Z)), N = cross(Z, E), pos = Z.map((v) => v * (1 + high / M)), see = camera(pos, add(E.map((v) => v * Math.sin(toward * D)), N, Math.cos(toward * D)), down * D, wide * D), S = unit([0, 1, 2].map((k) => (E[k] * Math.sin(sun[0] * D) + N[k] * Math.cos(sun[0] * D)) * Math.cos(sun[1] * D) + Z[k] * Math.sin(sun[1] * D))), px = Buffer.alloc(W * H * 3);
  const h = (p, l) => METERS(at(g, Math.asin(clamp(p[1] / l, -1, 1)) / D, Math.atan2(p[0], p[2]) / D)) * up, TOP = 1 + 9000 / M;
  for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) {
    const d = see(i, j), o = (j * W + i) * 3; let t = pos.reduce((a, v) => a + v * v, 0) > TOP * TOP ? meet(pos, d, TOP) : 0, hit = false, was = t; const b = -dot(pos, d), far = b + Math.sqrt(Math.max(0, TOP * TOP - (dot(pos, pos) - b * b)));
    if (t >= 0) for (let n = 0; n < 900 && t < far; n++) { const p = add(pos, d, t), l = Math.hypot(...p), over = (l - 1) * M - h(p, l); if (over < 0) { hit = true; break; } was = t; t += Math.max((over / M) * 0.55, 0.00012 + t * 0.0007); }
    if (!hit) { px[o] = 3; px[o + 1] = 4; px[o + 2] = 8; continue; }
    let lo = was, hi = t; for (let n = 0; n < 12; n++) { const m = (lo + hi) / 2, p = add(pos, d, m), l = Math.hypot(...p); if ((l - 1) * M < h(p, l)) hi = m; else lo = m; }
    const p = add(pos, d, hi), l = Math.hypot(...p), n0 = p.map((v) => v / l), e = unit(cross([0, 1, 0], n0)), n = cross(n0, e), st = Math.max((0.95 / g.k) * D, hi * 0.0009), hh = (v, s) => { const q = add(n0, v, s), L = Math.hypot(...q); return h(q, L); }, dx = (hh(e, st) - hh(e, -st)) / (2 * st * M), dy = (hh(n, st) - hh(n, -st)) / (2 * st * M), grain = (fbm(n0, 9000, 3, 1) - 0.5) * 0.12 * smooth(0.12, 0, hi), nn = unit([0, 1, 2].map((k) => n0[k] - e[k] * (dx + grain) - n[k] * (dy + grain * 0.7))); let lit = clamp(dot(nn, S)); const face = dot(n0, S);
    if (lit > 0 && face < 0.5) { const f = unit(add(S, n0, -face)), rise = face / Math.sqrt(1 - face * face), z0 = hh(e, 0); for (let s = st * 1.6, k = 0; k < 46 && s < 0.09; k++, s = s * 1.1 + st * 0.5) if (hh(f, s) - z0 - (rise * s + s * s / 2) * M > 0) { lit *= 0.04; break; } }
    const la = Math.asin(clamp(n0[1], -1, 1)) / D, lon2 = Math.atan2(n0[0], n0[2]) / D, c = tone(n0, la, lon2, h(p, l) / up, Math.hypot(dx, dy)), view = clamp(-dot(nn, d)), v = (0.5 * Math.pow(lit, 0.8) + lit / (lit + Math.max(0.12, view) + 1e-6)) * 0.98; for (let q = 0; q < 3; q++) px[o + q] = clamp(c[q] * v + 2, 0, 255);
  } return px;
}

function field() {
  const px = Buffer.alloc(W * H * 3), Y = H * 0.56; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const o = (j * W + i) * 3, x = (i / W - 0.5) * (W / H); let c; const line = Y - 10 * fbm([i / W * 3, 1, 1], 1, 4, 2) - 9 * fbm([i / W * 9, 4, 1], 1, 3, 8);
    if (j < line) { const t = j / Y, u = (1 - t) + 0.06, p = [x / u * 1.1, 1 / u * 1.3, 2.2], w = fbm(p, 1.1, 3, 4), cl = smooth(0.5, 0.72, fbm([p[0] + w, p[1] * 1.2, p[2]], 1.5, 6, 9)), sh = fbm([p[0] + w - 0.09, p[1] * 1.2 - 0.05, p[2]], 1.5, 6, 9), sky = [mix(0.18, 0.72, t ** 1.6), mix(0.38, 0.84, t ** 1.4), mix(0.72, 0.93, t)], k = clamp(0.93 + (fbm([p[0] + w, p[1] * 1.2, p[2]], 1.5, 6, 9) - sh) * -1.6, 0.72, 1); c = sky.map((v, e) => mix(v, [1, 0.985, 0.96][e] * k, cl * 0.88 * smooth(1.02, 0.7, t))); }
    else {
      const t = (j - line) / (H - line), z = 1 / (t + 0.02), wx = x * z, wz = z, swell = fbm([wx * 0.22, wz * 0.16, 1], 1, 4, 3), g = fbm([wx * 13, wz * 5, 3], 1, 5, 7), blade = Math.pow(noise(i * 0.55, j * 0.11 + 5 * noise(i * 0.03, j * 0.02, 1), 4), 2), near = smooth(9, 1.4, z), strip = Math.floor(wz * 0.42 + 0.35 * swell + 0.02 * wx), pick = noise(strip * 5.3, 2, 7), row = Math.sin((wx * 1.0 + wz * 0.2) * 16);
      const spring = [0.3, 0.4, 0.13], young = [0.42, 0.47, 0.2], soil = [0.3, 0.22, 0.16]; let k = pick < 0.42 ? soil.map((v) => v * (0.8 + 0.24 * row * smooth(12, 3, z) + 0.4 * (g - 0.5))) : spring.map((v, e) => mix(v, young[e], smooth(0.5, 0.75, pick)) * (0.72 + 0.5 * swell + 0.5 * (g - 0.5))); if (z < 3.4 + 0.5 * swell) k = spring.map((v, e) => mix(v, [0.46, 0.44, 0.2][e], 0.5 * smooth(0.45, 0.7, g)) * (0.55 + 0.45 * swell + 0.75 * blade * near));
      const rim = smooth(0.15, 0, Math.abs(Math.sin(wz * 0.0))) * 0; c = k.map((v, e) => mix(v, [0.62, 0.72, 0.78][e], smooth(0.16, 0, t) * 0.8 + rim));
      /* The ravine, dark along its near lip, with thin trees over it. */
      const mid = 4.6 + 0.35 * Math.sin(wx * 0.7) + 0.7 * (fbm([wx * 0.7, 1, 2], 1, 4, 4) - 0.5), q = (wz - mid) / 0.42, in1 = smooth(-0.9, 0.5, wx + 0.4 * swell); if (Math.abs(q) < 1.15) { const e1 = smooth(1.15, 0.9, Math.abs(q)) * in1; c = c.map((v, e) => mix(v, mix([0.1, 0.085, 0.07][e], [0.4, 0.31, 0.21][e], smooth(-0.4, 0.9, q)) * (0.65 + 0.7 * g), e1)); }
    }
    for (let e = 0; e < 3; e++) px[o + e] = clamp(film(c[e] * 0.92), 0, 255);
  } return px;
}
/* A beach in the morning: the sky, the sea, and the sand in front. */
function beach() {
  const px = Buffer.alloc(W * H * 3), Y = H * 0.66, B = H * 0.76; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const o = (j * W + i) * 3, x = (i / W - 0.5) * (W / H); let c; const shore = B + 14 * Math.sin(i * 0.004 + 1) + 5 * fbm([i * 0.01, 3, 1], 1, 3, 2);
    if (j < Y) { const t = j / Y, u = 1 - t + 0.05, p = [x / u * 0.9 + 4, 1 / u * 1.5, 5.2], w = fbm(p, 1.1, 3, 14), n = fbm([p[0] + w, p[1] * 1.6, p[2]], 1.7, 6, 19), n2 = fbm([p[0] + w - 0.12, p[1] * 1.6 + 0.05, p[2]], 1.7, 6, 19), cl = smooth(0.54, 0.74, n) * smooth(1.02, 0.8, t); c = [mix(0.2, 0.95, t ** 2.2), mix(0.42, 0.82, t ** 1.8), mix(0.74, 0.8, t)].map((v, e) => mix(v, [1, 0.93, 0.86][e] * clamp(0.92 + (n - n2) * 1.8, 0.68, 1.04), cl * 0.85)); }
    else if (j < shore) { const t = (j - Y) / (B - Y), z = 1 / (t + 0.03), n = fbm([x * z * 5, z * 5, 2], 1, 5, 4), g = Math.pow(noise(x * z * 24, z * 34, 3), 7) * 1.7 * smooth(0.5, 0.05, Math.abs(x + 0.12) - 0.1 * t); c = [0.09 + 0.11 * n, 0.27 + 0.19 * n, 0.36 + 0.18 * n].map((v, e) => mix(v, [0.86, 0.82, 0.78][e], smooth(0.1, 0, t) * 0.55) + g * [1, 0.9, 0.72][e]); const foam = smooth(11, 2, shore - j) * (0.55 + 0.6 * noise(i * 0.09, j * 0.4, 2)) + smooth(0.05, 0.0, Math.abs(t - 0.62 - 0.04 * noise(i * 0.02, 1, 5))) * smooth(0.45, 0.62, noise(i * 0.024, j * 0.05, 8)) * 0.8; c = c.map((v) => mix(v, 0.97, clamp(foam))); }
    else { const t = (j - shore) / (H - shore), n = fbm([i * 0.021, j * 0.045, 2], 1, 5, 6), wet = smooth(0.2, 0.02, t); c = [0.84, 0.72, 0.53].map((v, e) => v * (0.7 + 0.5 * n) * mix(1, [0.66, 0.68, 0.74][e], wet) * mix(1, 0.8, t)); }
    for (let e = 0; e < 3; e++) px[o + e] = clamp(film(c[e] * 0.92), 0, 255);
  } return px;
}
export const GROUNDS = {
  beach,
  globe: () => orbit({ sun: [0.22, 0.86, 0.42], down: 90 * D, wide: 3.35 * D, high: 59, seed: 2.4, land: 0.51, cloud: 0.47, coarse: 0.42 }),
  far: () => horizon({ lat: 8, lon: -168, high: 1950000, toward: 250, down: 58, wide: 60, sun: [205, 40], up: 1.5 }),
  day: () => orbit({ sun: [-0.55, -0.1, 0.75], down: 15 * D, seed: 1.5, land: 0.55, cloud: 0.49 }),
  coast: () => orbit({ sun: [0.5, 0.05, 0.7], down: 21 * D, seed: 4.3, land: 0.5, cloud: 0.55, roll: 0.1 }),
  dawn: () => orbit({ sun: [0.18, 0.93, -0.262], down: 13.5 * D, seed: 7.7, land: 0.54, cloud: 0.5, lights: 1 }),
  night: () => orbit({ sun: [-0.8, 0.5, -0.5], down: 17 * D, seed: 11.2, land: 0.5, cloud: 0.6, lights: 1.5 }),
  field,
  rise: () => horizon({ lat: -11, lon: 114, high: 110000, toward: 262, down: 20, wide: 52, sun: [80, 19], up: 1.2 }),
  low: () => horizon({ lat: -1.6, lon: 39, high: 14500, toward: 276, down: 9, wide: 62, sun: [96, 7] }),
};
/* The Moon's edge under the Earth: its sky is left clear, for the Earth to
   come up behind it. */
const clear = (px) => { const o = Buffer.alloc(W * H * 4); for (let i = 0; i < W * H; i++) { for (let e = 0; e < 3; e++) o[i * 4 + e] = px[i * 3 + e]; o[i * 4 + 3] = 255; } for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) { const p = (j * W + i) * 3; if (px[p] !== 3 || px[p + 1] !== 4 || px[p + 2] !== 8) break; o[(j * W + i) * 4 + 3] = 0; } return o; };
if (process.argv[1].endsWith("grounds.mjs")) for (const [name, make] of Object.entries(GROUNDS)) { if (process.argv[2] && !process.argv[2].split(",").includes(name)) continue; const t = Date.now(), px = make(); if (name === "rise") await save(name, clear(px), W, H, 4); else await save(name, px, W, H, 3); console.log(name, Date.now() - t); }
