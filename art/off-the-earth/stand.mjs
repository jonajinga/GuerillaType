/* Standing on the Moon: the ground at eye height, for Off the Earth.

   stand({ site, eye, down, wide, toward, sun, ... }) gives a picture's pixels. The
   hills far off are the Moon's own, from its measured heights at that place
   (../moon/moon.mjs), rounded between the points that were measured; with
   `site` left out the land is flat. What lies near, the dust, the small
   craters, the stones, and the prints, is made here by chance, as the measures
   are too coarse for it. Meters, x to the right and y ahead. */
import { heights, METERS, at, noise, clamp } from "../moon/moon.mjs";
import { W as W0, H as H0 } from "./grounds.mjs";
const small = Number(process.env.SMALL || 1), W = Math.round(W0 * small), H = Math.round(H0 * small);   // SMALL=0.5, for a quick look
const D = Math.PI / 180, { hypot, sin, cos, floor, max, min, exp, sqrt } = Math, mix = (a, b, k) => a + (b - a) * k, smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const fbm = (x, y, s, n) => { let v = 0, a = 0.5, t = 0; for (let i = 0; i < n; i++) { v += a * noise(x, y, s + i * 7.7); t += a; a *= 0.5; x = x * 2.03 + 11; y = y * 2.03 + 5; } return v / t; };
const chance = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* A sheet of heights, n by n, `cell` meters to a point, its middle at (cx, cy). */
function sheet(n, cell, cx, cy) {
  const z = new Float32Array(n * n), X0 = cx - (n / 2) * cell, Y0 = cy - (n / 2) * cell;
  const each = (x, y, r, go) => { const a = max(0, floor((x - r - X0) / cell)), b = min(n - 1, floor((x + r - X0) / cell) + 1), c = max(0, floor((y - r - Y0) / cell)), d = min(n - 1, floor((y + r - Y0) / cell) + 1); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const q = hypot(X0 + i * cell - x, Y0 + j * cell - y) / r; if (q < 1) z[j * n + i] = go(z[j * n + i], q, X0 + i * cell - x, Y0 + j * cell - y); } };
  return {
    z, each, fill(f) { for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) z[j * n + i] += f(X0 + i * cell, Y0 + j * cell); },
    /* A bowl with a low rim; `old` ones are shallow and soft. */
    crater(x, y, r, old) { const deep = r * mix(0.36, 0.07, old), rim = r * mix(0.075, 0.012, old); each(x, y, r * 2, (v, q) => { const u = q * 2; const worn = smooth(0.1, 0.5, old), soft = -deep * exp(-u * u * 1.9) + rim * 1.4 * exp(-(((u - 1.15) / 0.38) ** 2)); if (worn >= 1) return v + soft * (1 - smooth(1.4, 2, u)); return v + soft * worn * (1 - smooth(1.4, 2, u)) + (1 - worn) * (u < 1 ? -deep * (1 - u * u) ** mix(1, 1.6, old) + rim * u ** 4 : rim * exp(-(u - 1) * 3.2) * (1 - smooth(1.5, 2, u))); }); },
    at(x, y) { const u = (x - X0) / cell, v = (y - Y0) / cell; if (u < 1 || v < 1 || u > n - 3 || v > n - 3) return 0; const i = floor(u), j = floor(v), a = u - i, b = v - j, p = j * n + i; return mix(mix(z[p], z[p + 1], a), mix(z[p + n], z[p + n + 1], a), b); },
    edge(x, y) { const m = (n / 2) * cell; return smooth(m, m * 0.72, max(Math.abs(x - cx), Math.abs(y - cy))); },
  };
}

export function stand({ site = null, seed = 1, eye = 1.7, down = 8, wide = 58, toward = 0, sun = [-70, 12], stones = 1100, big = 0, bowls = 1, rough = 1, prints = [], wheels = [], dig = [], tint = null, near = 44, bright = 1.35, swell = 1, coarse = 1.1 }) {
  const R = chance(seed * 977), cy = near * 0.42, fine = sheet(2048, near / 2048 * 1.0, 0, cy), wideS = sheet(2048, coarse, 0, coarse * 820), M = 1737400, s = seed * 13.7;
  /* Far: the measured heights, along the way the picture looks. */
  const g = site ? heights("ldem_64_uint.tif", 23040, 11520) : null, st = sin(toward * D), ct = cos(toward * D), k = 1 / (M * D), cl = site ? cos(site[0] * D) : 1, raw = (x, y) => { const e = x * ct + y * st, n = -x * st + y * ct; return METERS(at(g, site[0] + n * k, site[1] + (e * k) / cl)); };
  /* The measured points stand some 470 m apart. They are read on a sheet of
     our own and joined by a smooth curve, so that no slope has a crease. */
  const C = 500, N = 340, far = site ? Float32Array.from({ length: N * N }, (_, i) => { const x = ((i % N) - N / 2) * C, y = (floor(i / N) - 30) * C; let v = 0; for (const [a, b, w] of [[0, 0, 0.4], [1, 0, 0.15], [-1, 0, 0.15], [0, 1, 0.15], [0, -1, 0.15]]) v += w * raw(x + a * 240, y + b * 240); return v; }) : null;
  const dem = (x, y) => { const u = clamp(x / C + N / 2, 2, N - 4), v = clamp(y / C + 30, 2, N - 4), i = floor(u), j = floor(v), a = u - i, b = v - j, w = (f) => [(1 - f) ** 3 / 6, (3 * f ** 3 - 6 * f * f + 4) / 6, (-3 * f ** 3 + 3 * f * f + 3 * f + 1) / 6, f ** 3 / 6], A = w(a), B = w(b); let o = 0; for (let q = 0; q < 4; q++) { const r = (j + q - 1) * N + i - 1; o += B[q] * (A[0] * far[r] + A[1] * far[r + 1] + A[2] * far[r + 2] + A[3] * far[r + 3]); } return o; }, z0 = site ? dem(0, 0) : 0;
  const land = (x, y) => { const r2 = x * x + y * y, r = sqrt(r2); let v = -r2 / (2 * M); if (!site) return v; const f = smooth(300, 2600, r); if (f > 0) v += (dem(x, y) - z0) * f + ((fbm(x / 1500, y / 1500, s, 6) - 0.5) * 230 + (noise(x / 190, y / 190, s + 4) - 0.5) * 9) * smooth(1800, 12000, r); return v; };
  wideS.fill((x, y) => (fbm(x / 260, y / 260, s, 4) - 0.5) * 9 * swell * smooth(8, 160, hypot(x, y)) + (fbm(x / 23, y / 23, s + 3, 4) - 0.5) * 1.1 * swell);
  for (let i = 0; i < 5200 * bowls; i++) { const r = 1.7 * (1 - R()) ** -0.6; if (r > 90) continue; const x = (R() - 0.5) * 2000 * coarse, y = coarse * (-180 + R() * 1980); if (hypot(x, y) < r * 1.4 + 9) continue; wideS.crater(x, y, r, 0.35 + 0.65 * R()); }
  fine.fill((x, y) => (fbm(x / 2.1, y / 2.1, s + 9, 4) - 0.5) * 0.12 * rough + ((fbm(x * 4, y * 4, s + 21, 3) - 0.5) * 0.034 + (noise(x * 19, y * 19, s) - 0.5) * 0.008) * rough);
  for (let i = 0; i < 2600 * bowls; i++) { const r = 0.05 * (1 - R()) ** -0.62; if (r > 2.2) continue; fine.crater((R() - 0.5) * near, cy + (R() - 0.5) * near, r, 0.2 + 0.8 * R()); }
  /* Wheels, prints, and a place that was dug. */
  for (const w of wheels) for (let i = 0; i < w.length - 1; i++) { const [a, b] = [w[i], w[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 0.05); for (let q = 0; q < n; q++) { const t = q / n, x = mix(a[0], b[0], t), y = mix(a[1], b[1], t); fine.each(x, y, 0.15, (v, u) => v - 0.0035 * (1 - u * u) - (q % 3 === 0 ? 0.0022 * (1 - u) : 0)); } }
  for (const [x, y, a = 0, z = 1] of prints) { const c = cos(a * D), d = sin(a * D); fine.each(x, y, 0.23 * z, (v, q, u, w) => { const p = (u * c - w * d) / z, l = (u * d + w * c) / z, e = hypot(p / (0.062 + 0.012 * smooth(-0.05, 0.12, l)), l / 0.165); return v + (e < 1 ? -0.017 * smooth(1, 0.8, e) - (sin(l * 210) > 0.1 ? 0.006 : 0) * smooth(1, 0.9, e) : 0.007 * exp(-(((e - 1.12) / 0.14) ** 2))); }); }
  for (const [x, y, r] of dig) fine.each(x, y, r, (v, q, a, b) => v - 0.05 * r * (1 - q * q) * (0.6 + 0.8 * noise(a * 9 / r, b * 9 / r, 3)));
  /* Stones: half sunk, of every size, more of the small. */
  const list = Array.from({ length: stones }, () => [(R() - 0.5) * near * 0.98, cy + (R() - 0.5) * near * 0.98, 0.013 * (1 - R()) ** -0.52]).filter(([x, y, r]) => r < 0.55 && hypot(x, y) > r * 3 + 1), stone = (S) => ([x, y, r]) => { const p = noise(x * 9, y * 9, 5) * 6, f = 0.55 + 0.5 * noise(x * 3, y, 8); S.each(x, y, r * 1.5, (v, q, a, b) => { const c = cos(p), d = sin(p), u = (a * c - b * d) / r, w = (a * d + b * c) / (r * 0.72), g0 = hypot(u, w) || 1, e = g0 * (0.8 + 0.5 * noise((u / g0) * 1.4 + x * 3, (w / g0) * 1.4 + y * 3, 4)); return e < 1 ? v + r * f * sqrt(1 - e ** 2.4) * (0.78 + 0.44 * noise(u * 1.3 + y, w * 1.3, x)) - r * 0.05 : v; }); };
  list.forEach(stone(fine)); Array.from({ length: big }, () => [(R() - 0.5) * 420, 24 + R() * 480, 1.3 * (1 - R()) ** -0.4]).filter((v) => v[2] < 7).forEach(stone(wideS));
  const Z = (x, y) => { const f = fine.edge(x, y); return land(x, y) + wideS.at(x, y) * wideS.edge(x, y) * 1 + (f > 0 ? fine.at(x, y) * f : 0); };
  const base = Z(0, 0), E = base + eye, p = down * D, t = Math.tan((wide * D) / 2), sa = (sun[0]) * D, se = sun[1] * D, S = [sin(sa) * cos(se), cos(sa) * cos(se), sin(se)], px = Buffer.alloc(W * H * 3), film = (v) => 255 * (1 - exp(-v * 1.5)) ** 0.8;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const a = ((i + 0.5) / W * 2 - 1) * t, b = (1 - (j + 0.5) / H * 2) * t * (H / W), dx0 = a, dy0 = cos(p) + b * sin(p), dz0 = -sin(p) + b * cos(p), l = hypot(dx0, dy0, dz0), dx = dx0 / l, dy = dy0 / l, dz = dz0 / l, o = (j * W + i) * 3; let q = 0.2, was = 0, hit = false;
    for (let n = 0; n < 1500 && q < (site ? 70000 : 9000); n++) { const over = E + dz * q - Z(dx * q, dy * q); if (over < 0) { hit = true; break; } if (dz > 0.02 && over > 5200) break; was = q; q += max(over * 0.5, q * 0.005, 0.006); }
    if (!hit) { px[o] = 3; px[o + 1] = 4; px[o + 2] = 7; continue; }
    let lo = was, hi = q; for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2; if (E + dz * m < Z(dx * m, dy * m)) hi = m; else lo = m; } q = hi;
    const x = dx * q, y = dy * q, h = max(0.0035, q * t * 2 / W * 1.4), z = Z(x, y), gx = (Z(x + h, y) - Z(x - h, y)) / (2 * h), gy = (Z(x, y + h) - Z(x, y - h)) / (2 * h), nl = hypot(gx, gy, 1), nx = -gx / nl, ny = -gy / nl, nz = 1 / nl; let lit = max(0, nx * S[0] + ny * S[1] + nz * S[2]);
    if (lit > 0) { let e = h * 2.5, sh = 1; for (let n = 0; n < 60 && e < (q > 800 ? 30000 : 400); n++) { const u = z + S[2] * e + h * 0.6 - Z(x + S[0] * e, y + S[1] * e); if (u < 0) { sh = 0; break; } sh = min(sh, (u / e) * 34 + 0.12); e += max(u * 0.7, e * 0.09, h); } lit *= min(1, sh); }
    const view = max(0.02, -(nx * dx + ny * dy + nz * dz)), back = max(0, -(dx * S[0] + dy * S[1] + dz * S[2])), v = (lit / (lit + view * 0.8 + 1e-6)) * 0.72 * (0.8 + 0.5 * back ** 6) + lit * 0.35 + 0.012, al = 0.86 + 0.22 * (fbm(x / 9 + 3, y / 9, s, 4) - 0.5) + 0.12 * (noise(x * 60, y * 60, 2) - 0.5) * smooth(14, 2, q); let c = [1.03, 0.99, 0.93]; if (tint) c = tint(c, x, y);
    for (let e = 0; e < 3; e++) px[o + e] = clamp(film(v * al * c[e] * 0.8 * bright), 0, 255);
  }
  return px;
}
