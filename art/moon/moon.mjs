/* The Moon, painted by us from its measured heights, for the Moon's mode of
   World by World (plans/worlds.md).

   The heights are NASA's: the Lunar Orbiter Laser Altimeter's grid, as the CGI
   Moon Kit gives it (science.nasa.gov/svs/cgi-moon-kit/), ldem_16_uint.tif and
   ldem_64_uint.tif, in half meters. They are not kept here; MOON_DATA names
   the folder they stand in. Everything else is ours: the light, the shadows,
   the seas and their tones, the rays, and the paler and darker ground. No
   photograph is used.

   view({ lat, lon, wide, size, from, high, up }) paints a square: `wide` is
   how many degrees of the Moon it spans (180 is a whole face), `from` where
   the Sun stands (degrees, 0 north, 270 west) and `high` its height over the
   middle of the view; `up` makes the ground steeper than it is. */
import { openSync, readSync, fstatSync, closeSync } from "node:fs";
import { join } from "node:path";
const DATA = process.env.MOON_DATA || ".", D = Math.PI / 180;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, k) => a + (b - a) * k, smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export function heights(name, w, h) {   // an uncompressed 16-bit TIFF: its rows are the file's tail or stand at the first strip
  const f = openSync(join(DATA, name), "r"), size = fstatSync(f).size, head = Buffer.alloc(65536); readSync(f, head, 0, 65536, 0); const le = head[0] === 0x49, u16 = (o) => (le ? head.readUInt16LE(o) : head.readUInt16BE(o)), u32 = (o) => (le ? head.readUInt32LE(o) : head.readUInt32BE(o)); let at = 0, dir = u32(4);
  const db = Buffer.alloc(4096); readSync(f, db, 0, 4096, dir); const r16 = (o) => (le ? db.readUInt16LE(o) : db.readUInt16BE(o)), r32 = (o) => (le ? db.readUInt32LE(o) : db.readUInt32BE(o)); for (let i = 0, n = r16(0); i < n; i++) if (r16(2 + i * 12) === 273) { const c = r32(2 + i * 12 + 4), v = r32(2 + i * 12 + 8); if (c === 1) at = v; else { const s = Buffer.alloc(4); readSync(f, s, 0, 4, v); at = le ? s.readUInt32LE(0) : s.readUInt32BE(0); } }
  if (at + w * h * 2 > size) at = size - w * h * 2; const a = new Uint16Array(w * h), b = Buffer.from(a.buffer); for (let o = 0; o < b.length; ) o += readSync(f, b, o, Math.min(1 << 28, b.length - o), at + o); closeSync(f); if (!le) b.swap16();
  /* The finer grid has a seam at longitude 0: a few columns that repeat, and
     then a step. The ground is carried across it in a straight line. */
  if (w > 20000) for (let y = 0, c = w / 2; y < h; y++) { const i = y * w + c, p = a[i - 6], q = a[i + 2]; for (let x = -5; x < 2; x++) a[i + x] = p + ((q - p) * (x + 6)) / 8; }
  return { a, w, h, k: w / 360 };
}
export const METERS = (v) => v * 0.5 - 10000;
/* Height at a place, smoothed between the four nearest. */
export function at(g, lat, lon) { let u = (lon + 180) * g.k - 0.5, v = (90 - lat) * g.k - 0.5; const y = clamp(Math.floor(v), 0, g.h - 2), fy = clamp(v - y), x = Math.floor(u), fx = u - x, x0 = ((x % g.w) + g.w) % g.w, x1 = (x0 + 1) % g.w, i = y * g.w, j = i + g.w; return (g.a[i + x0] * (1 - fx) + g.a[i + x1] * fx) * (1 - fy) + (g.a[j + x0] * (1 - fx) + g.a[j + x1] * fx) * fy; }

/* Chance on the ball's own face, in three directions, so nothing has a seam. */
const rng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const LAT = (() => { const r = rng(9), a = new Float32Array(262144); for (let i = 0; i < a.length; i++) a[i] = r(); return a; })();
export function noise(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let u = x - X, v = y - Y, w = z - Z; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const g = (a, b, c) => LAT[((X + a) & 63) + (((Y + b) & 63) << 6) + (((Z + c) & 63) << 12)]; return mix(mix(mix(g(0, 0, 0), g(1, 0, 0), u), mix(g(0, 1, 0), g(1, 1, 0), u), v), mix(mix(g(0, 0, 1), g(1, 0, 1), u), mix(g(0, 1, 1), g(1, 1, 1), u), v), w); }
export const fbm = (p, k, n, s = 0) => { let v = 0, a = 0.5, t = 0, x = p[0] * k + s, y = p[1] * k + s * 1.7, z = p[2] * k + s * 0.3; for (let i = 0; i < n; i++) { v += a * noise(x, y, z); t += a; a *= 0.5; x = x * 2.03 + 7; y = y * 2.03 + 3; z = z * 2.03 + 5; } return v / t; };
const point = (lat, lon) => { const c = Math.cos(lat * D); return [c * Math.sin(lon * D), Math.sin(lat * D), c * Math.cos(lon * D)]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* ---- the seas ----
   Each: latitude, longitude, half width, and its own tone, from 0 (the palest)
   to 1 (the darkest). The outlines are only where to look: a shore is found
   from the ground, where it is low and smooth. */
const SEAS = [[33, -16, 20, 0.6], [28, 17, 11.5, 0.42], [21, 24, 9, 0.85], [8.5, 31, 15, 0.95], [17, 59, 9.5, 0.6], [-8, 51, 14, 0.62], [-15, 35, 7, 0.42], [-21, -17, 14, 0.62], [-24, -39, 8, 0.78], [18, -57, 22, 0.72], [-2, -52, 18, 0.78], [40, -62, 16, 0.5], [-10, -23, 9, 0.66], [6, -31, 13, 0.6], [0, -16, 11, 0.55], [13, 4, 7, 0.85], [57, -38, 10, 0.34], [57, -15, 10, 0.32], [57, 5, 10, 0.34], [56, 25, 9, 0.3], [-3, -8, 8, 0.45], [10, -5, 7, 0.82], [37, 35, 6, 0.4], [13, 87, 7, 0.5], [-2, 87, 8, 0.45], [57, 80, 6, 0.4], [-20, -93, 8, 0.6], [-38, 93, 7, 0.4], [27, 147, 7, 0.85], [-34, 163, 9, 0.6], [47, -45, 10, 0.45], [-15, -45, 8, 0.6], [1, 22, 8, 0.75], [2, 1, 6, 0.7], [11, 22, 8, 0.95], [13, 4, 8, 0.88], [5, -4, 7, 0.7], [16, 32, 8, 0.8], [-9, -9, 6, 0.5], [-13, -38, 9, 0.7], [45, -8, 6, 0.35], [5, 68, 5, 0.6], [22, 68, 5, 0.55], [-20.4, 129, 3.4, 0.98], [-5.5, -68.3, 3.2, 0.95], [51.6, -9.3, 1.6, 0.92], [44, -32, 5, 0.52], [-31, -30, 5, 0.6]].map(([a, b, w, t]) => [point(a, b), w * D, t]);
let sea = null, H16 = null, H64 = null;
function box(a, w, h, r) { const o = new Float32Array(a.length), n = 2 * r + 1; for (let y = 0; y < h; y++) { let s = 0; for (let i = -r; i <= r; i++) s += a[y * w + ((i + w) % w)]; for (let x = 0; x < w; x++) { o[y * w + x] = s / n; s += a[y * w + ((x + r + 1) % w)] - a[y * w + ((x - r + w) % w)]; } } const q = new Float32Array(a.length); for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += o[clamp(i, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { q[y * w + x] = s / n; s += o[Math.min(h - 1, y + r + 1) * w + x] - o[Math.max(0, y - r) * w + x]; } } return q; }
const blur = (a, w, h, r) => box(box(a, w, h, r), w, h, r);
/* Worked out once at four dots to a degree: how smooth the ground is, how
   high the sea about it stands, and which rough ground is only a crater in a
   sea, which keeps the sea's tone. */
function seas() {
  if (sea) return sea; H16 = H16 || heights("ldem_16_uint.tif", 5760, 2880); const w = 1440, h = 720, m = new Float32Array(w * h), rough = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) s += H16.a[(y * 4 + j) * 5760 + x * 4 + i]; m[y * w + x] = METERS(s / 16); }
  const wide = blur(m, w, h, 3); for (let i = 0; i < m.length; i++) rough[i] = (m[i] - wide[i]) ** 2; const ro = blur(rough, w, h, 2), reg = blur(m, w, h, 9), flat = new Float32Array(w * h), zone = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, p = point(90 - (y + 0.5) / 4, (x + 0.5) / 4 - 180); let z = 0; for (const [c, r] of SEAS) z = Math.max(z, 1 - smooth(r * 0.95, r * 1.35, Math.acos(clamp(dot(p, c), -1, 1)))); zone[i] = z; flat[i] = z > 0.02 && Math.sqrt(ro[i]) < 105 && reg[i] < 200 ? 1 : 0; }
  /* The sea's own level, from the flat ground near by. */
  const near = blur(flat, w, h, 8), nearZ = blur(m.map((v, i) => v * flat[i]), w, h, 8), far = blur(flat, w, h, 30), farZ = blur(m.map((v, i) => v * flat[i]), w, h, 30), level = near.map((v, i) => (nearZ[i] + farZ[i] * 0.12) / Math.max(1e-6, v + far[i] * 0.12));
  /* Rough ground wholly inside a sea and less than about six degrees across. */
  const isle = new Float32Array(w * h), seen = new Uint8Array(w * h), stack = []; for (let i = 0; i < flat.length; i++) { if (seen[i] || flat[i] || zone[i] < 0.02) continue; const part = []; let edge = 0; stack.push(i); seen[i] = 1; while (stack.length) { const q = stack.pop(); part.push(q); const x = q % w, y = (q - x) / w; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const Y = y + dy; if (Y < 0 || Y >= h) continue; const j = Y * w + ((x + dx + w) % w); if (zone[j] < 0.02) { edge++; continue; } if (!seen[j] && !flat[j]) { seen[j] = 1; stack.push(j); } } } if (!edge && part.length < 190) { const k = 1 - smooth(60, 190, part.length); for (const q of part) isle[q] = k; } }
  const soft = (a, r) => box(a, w, h, r); const full = flat.map((v, i) => Math.max(v, isle[i])); return (sea = { w, h, lap: soft(soft(full, 7), 5), level: soft(level, 2), isle: soft(soft(isle, 2), 1), zone });
}
const from = (s, a, lat, lon) => { const u = (lon + 180) * 4 - 0.5, v = (90 - lat) * 4 - 0.5, x = Math.floor(u), y = clamp(Math.floor(v), 0, s.h - 2), fx = u - x, fy = clamp(v - y), x0 = ((x % s.w) + s.w) % s.w, x1 = (x0 + 1) % s.w, i = y * s.w, j = i + s.w; return (a[i + x0] * (1 - fx) + a[i + x1] * fx) * (1 - fy) + (a[j + x0] * (1 - fx) + a[j + x1] * fx) * fy; };

/* ---- the rays ----
   A young crater: latitude, longitude, half width in degrees, how far its
   rays reach, how bright, and its few long rays (which way, how far, how
   wide). The rest is a feather of fine uneven streaks that all point home. */
const YOUNG = [[-43.3, -11.4, 1.4, 34, 1, [[-10, 62, 0.9], [-15, 50, 0.7], [27, 95, 1.1], [58, 80, 0.8], [70, 54, 0.6], [88, 60, 0.9], [-44, 48, 0.8], [-62, 40, 0.6], [122, 44, 0.9], [-98, 40, 0.8], [165, 34, 0.8], [8, 38, 0.6]]], [9.6, -20.1, 1.55, 11, 0.62, [[20, 26, 0.5], [75, 20, 0.5], [-50, 22, 0.5], [140, 20, 0.4]]], [8.1, -38, 0.55, 7, 0.58, [[-80, 14, 0.4], [60, 12, 0.3]]], [23.7, -47.5, 0.66, 5, 0.9, [[150, 12, 0.4]]], [16.1, 46.8, 0.46, 9, 0.75, [[25, 18, 0.5], [130, 16, 0.5]]], [-8.9, 61, 2.1, 12, 0.6, []], [-34.5, 61.5, 1, 15, 0.75, [[-60, 30, 0.7]]], [5.6, 46.5, 0.3, 4, 0.5, []], [62, 7, 0.9, 10, 0.5, []], [35.9, 102.8, 0.36, 14, 1, [[-70, 30, 0.6], [-140, 26, 0.5]]], [22, -163, 1.2, 22, 0.9, [[30, 50, 0.9], [200, 44, 0.8]]], [-16.8, -19.5, 0.2, 3, 0.5, []], [-21, 0.6, 0.3, 4, 0.35, []], [49.5, 22, 0.3, 4, 0.4, []], [-61, -86, 1.1, 14, 0.45, []], [-20.5, -65, 0.5, 9, 0.6, []], [-14.7, -58, 0.3, 5, 0.5, []], [-5, -45.5, 0.2, 3, 0.5, []], [27.7, 11.8, 0.2, 2, 0.5, []], [-28, 25, 0.4, 5, 0.35, []], [-27, 80, 0.5, 8, 0.6, []]].map(([lat, lon, r, soft, much, long], i) => { const c = point(lat, lon), e = unit(cross([0, 1, 0], c)); return { c, e, o: cross(c, e), r, soft, much, far: Math.max(soft * 3.4, ...long.map((l) => l[1])), long: long.map(([a, f, w], k) => ({ a: a * D, f, w, s: k * 9 + i * 31 })), s: i * 17 }; });
/* So near that a ray would fill the view, the rays are faint. */
let near = 1;
function rayed(p, fine) {
  let all = 0; for (const y of YOUNG) {
    const d = Math.acos(clamp(dot(p, y.c), -1, 1)) / D; if (d > y.far) continue; const X = dot(p, y.e), N = dot(p, y.o), a = Math.atan2(X, N), c = Math.cos(a), s = Math.sin(a), u = d / y.r, comb = (f, k, b) => noise(c * f + 40 + b, s * f + 40, d * k + y.s);
    const streak = clamp(0.55 * comb(5, 0.1, 0) + 0.65 * comb(17, 0.22, 9) + 0.5 * comb(46, 0.4, 3) - 0.52, 0, 1), near = smooth(1.05, 2.4, u); let v = 2.1 * streak * Math.exp(-d / y.soft) * near + 0.34 * Math.exp(-(((u - 2.2) / 2.2) ** 2)) * smooth(1.1, 1.8, u) + (u < 1 ? 0.42 : 0);
    for (const l of y.long) { if (d > l.f) continue; let t = a - l.a - 0.05 * (noise(d * 0.09 + l.s, l.s, 1) - 0.5); t = Math.atan2(Math.sin(t), Math.cos(t)); const side = Math.abs(t) * Math.sin(d * D) / D, w = l.w * (0.45 + 0.8 * d / l.f); if (side > w * 2.6) continue; v += 0.95 * Math.exp(-((side / w) ** 2)) * (0.25 + 1.1 * comb(60, 0.35, 5)) * (0.2 + 0.8 * smooth(0.36, 0.6, noise(d * 0.35 + l.s, l.s, 7))) * near * (1 - smooth(l.f * 0.5, l.f, d)); }
    all = Math.max(all, clamp(v * (0.7 + 0.6 * fine)) * y.much);
  } return all;
}
/* Small young craters, each a bright speck. */
const SPECKS = (() => { const r = rng(31), g = new Map(); for (let i = 0; i < 9000; i++) { const z = r() * 2 - 1, a = r() * 360 - 180, lat = Math.asin(z) / D, s = 0.05 + 0.2 * r() ** 5, k = `${Math.floor(lat / 4)},${Math.floor(a / 4)}`; if (!g.has(k)) g.set(k, []); g.get(k).push([point(lat, a), s * D, 0.25 + 0.6 * r()]); } return g; })();
function specks(p, lat, lon) { let v = 0; const y = Math.floor(lat / 4), x = Math.floor(lon / 4); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const l = SPECKS.get(`${y + j},${((x + i + 45 + 90) % 90) - 45}`); if (l) for (const [c, r, m] of l) { const d = Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) / r; if (d < 3) v = Math.max(v, m * Math.exp(-d * d * 0.8)); } } return v; }

/* The ground's own color at a place: out of 255, before any light. */
export function tone(p, lat, lon, z, slope) {
  const s = seas(), big = fbm(p, 3.1, 4, 11), mid = fbm(p, 11, 5, 3), fine = fbm(p, 46, 4, 21); let v = 176 + 74 * (big - 0.5) + 52 * (mid - 0.5) + 34 * (fine - 0.5), warm = 0.6 + 0.8 * (big - 0.5);
  v -= 38 * smooth(1200, 5200, -z + 1400 * (mid - 0.5));   // the deep southern basin is darker ground
  const zone = from(s, s.zone, lat, lon); let w = 0, t = 0.6;
  if (zone > 0.01) {
    let a = 0, b = 0; for (const [c, r, k] of SEAS) { const d = Math.acos(clamp(dot(p, c), -1, 1)) / r, q = Math.exp(-((d / 0.62) ** 4)) + 0.02 * Math.exp(-d); a += q * k; b += q; } t = a / b + 0.7 * (fbm(p, 5.5, 4, 40) - 0.5) + 0.4 * (fbm(p, 17, 4, 51) - 0.5);
    /* A shore: the sea thins as the ground rises over its level and grows
       steep, over a band that the ground's small shapes break. */
    const A = lat + 1.6 * (fbm(p, 21, 4, 61) - 0.5) + 0.5 * (fbm(p, 90, 3, 63) - 0.5), B = lon + (1.6 * (fbm(p, 21, 4, 71) - 0.5) + 0.5 * (fbm(p, 90, 3, 73) - 0.5)) / Math.max(0.2, Math.cos(lat * D)), over = z - from(s, s.level, A, B) + (fine - 0.5) * 700 + (mid - 0.5) * 600 + (fbm(p, 190, 3, 5) - 0.5) * 420;
    w = smooth(0.02, 0.4, from(s, s.lap, A, B) + 0.5 * (mid - 0.5) + 0.3 * (fine - 0.5)) * smooth(0, 0.6, zone + 0.5 * (mid - 0.5)) * (1 - 0.58 * smooth(90, 420, over) - 0.32 * smooth(350, 1200, over)) * (1 - 0.3 * smooth(0.12, 0.45, slope));
  }
  const dark = mix(128, 56, clamp((t - 0.3) * 1.45)) + 26 * (mid - 0.5) + 20 * (fine - 0.5); v = mix(v, dark, w); warm = mix(warm, 0.6 + 2.4 * (fbm(p, 4.2, 3, 77) - 0.5), w); const y = clamp(rayed(p, fine) * near + specks(p, lat, lon) * 0.75); v = mix(v, 250, clamp(y * mix(0.95, 0.72, w))); v += 34 * smooth(0.28, 0.62, slope);
  return [v * (1 + 0.024 * warm), v, v * (1 - 0.045 * warm)];
}

export function view({ lat, lon, wide, size, from: dir, high, up = 1, cast = true }) {
  near = wide < 10 ? 0.35 : 1; const whole = wide >= 170, half = whole ? 1.03 : Math.sin((wide / 2) * D), g = wide > 70 ? (H16 = H16 || heights("ldem_16_uint.tif", 5760, 2880)) : (H64 = H64 || heights("ldem_64_uint.tif", 23040, 11520)), Z = point(lat, lon), X = unit(cross([0, 1, 0], Z)), Y = cross(Z, X), px = new Uint8Array(size * size * 3), cell = (half * 2) / size, step = Math.max(cell * 0.75, (0.95 / g.k) * D);
  const A = dir * D, E = high * D, L = unit([0, 1, 2].map((i) => (X[i] * Math.sin(A) + Y[i] * Math.cos(A)) * Math.cos(E) + Z[i] * Math.sin(E))), M = 1737400;
  /* Sunlit dust is as bright at the Moon's edge as at its middle, so the
     light is half that rule and half the slope's own; a low Sun is given a
     longer look, as an eye gives it. */
  const shade = (l, m) => 0.5 * Math.pow(l, 0.8) + 0.5 * (2 * l) / (l + Math.max(0.12, m) + 1e-6) , gain = whole ? 1 : 0.62 / shade(Math.sin(E), 1), film = (v) => (v < 150 ? v : 150 + 96 * (1 - Math.exp(-(v - 150) / 96)));
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const x = (i + 0.5 - size / 2) * cell, y = (size / 2 - j - 0.5) * cell, q = x * x + y * y, o = (j * size + i) * 3; if (q >= 1) { px[o] = 5; px[o + 1] = 7; px[o + 2] = 15; continue; }
    const z = Math.sqrt(1 - q), p = [0, 1, 2].map((k) => X[k] * x + Y[k] * y + Z[k] * z), la = Math.asin(clamp(p[1], -1, 1)) / D, lo = Math.atan2(p[0], p[2]) / D, e = unit(cross([0, 1, 0], p)), n = cross(p, e), h0 = METERS(at(g, la, lo));
    const st = Math.max(step, (cell * 0.6) / Math.max(z, 0.2)), move = (v, d) => { const r = [p[0] + v[0] * d, p[1] + v[1] * d, p[2] + v[2] * d], l = Math.hypot(...r); return METERS(at(g, Math.asin(clamp(r[1] / l, -1, 1)) / D, Math.atan2(r[0], r[2]) / D)); };
    /* The craft went from pole to pole, and on level ground its tracks show as
       faint upright lines. There the slope from east to west is taken over a
       wider step, and where the ground is rough it is left alone. */
    const dy = (move(n, st) - move(n, -st)) / (2 * st * M), fineE = (move(e, st) - move(e, -st)) / (2 * st * M), wideE = (move(e, st * 3.5) - move(e, -st * 3.5)) / (7 * st * M), dx = mix(wideE, fineE, smooth(0.012, 0.055, Math.abs(dy) + Math.abs(wideE))), slope = Math.hypot(dx, dy), N = unit([0, 1, 2].map((k) => p[k] - e[k] * dx * up - n[k] * dy * up)), face = dot(p, L); let lit = clamp(dot(N, L));
    /* What stands between this ground and the Sun throws its shadow here. */
    if (cast && lit > 0 && face > -0.05 && face < 0.55) { const flat = unit([0, 1, 2].map((k) => L[k] - p[k] * face)), rise = face / Math.sqrt(Math.max(1e-6, 1 - face * face)); let hid = 0; for (let s = step * 1.5, k = 0; k < 64 && s < 0.12; k++, s *= 1.085, s += step * 0.6) { const over = (move(flat, s) - h0) * up - (rise * s + (s * s) / 2) * M; if (over > 0) { hid = Math.max(hid, clamp(over / (s * M * 0.012))); if (hid >= 1) break; } if (rise * s * M > 9000 * up) break; } lit *= 1 - hid * 0.97; }
    const c = tone(p, la, lo, h0, slope), k = shade(lit, dot(N, Z)) * smooth(-0.02, 0.05, face) * Math.max(gain, 1), edge = whole ? clamp((1 - Math.sqrt(q)) / cell) : 1; for (let b = 0; b < 3; b++) px[o + b] = clamp(film(c[b] * k) * edge + (1 - edge) * [5, 7, 15][b] + [2, 2, 3][b] * edge, 0, 255);
  } return { data: px, size };
}
