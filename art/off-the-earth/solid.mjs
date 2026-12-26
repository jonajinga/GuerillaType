/* A small painter of solids, for the craft and the people of Off the Earth.
   A thing is told as how far any point is from it (a distance), so that
   shapes can be joined softly; a line from the eye walks up to it, and the
   Sun, the Earth's own light from below, and the shadows do the rest. Ours
   throughout: nothing is traced or taken from a model of another's.

   paint(model, { size: [w, h], eye, look, wide, sun, ... }) gives pixels with
   their own edge. A model is a function (x, y, z) that calls put(distance,
   stuff) for each of its parts; a stuff is { c: [r, g, b] or (x, y, z) => it,
   metal, rough, glow, bump }. */
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, k) => a + (b - a) * k, smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const { hypot, sqrt, abs, max, min, sin, cos } = Math;
let best = 9, which = null; export const put = (d, s) => { if (d < best) { best = d; which = s; } };
export const near = () => best;
/* Distances. */
export const ball = (x, y, z, r) => hypot(x, y, z) - r;
export const egg = (x, y, z, a, b, c) => { const k = hypot(x / a, y / b, z / c), q = hypot(x / (a * a), y / (b * b), z / (c * c)); return q ? (k * (k - 1)) / q : -min(a, b, c); };
export const rod = (x, y, z, ax, ay, az, bx, by, bz, r, r2 = r) => { const px = x - ax, py = y - ay, pz = z - az, dx = bx - ax, dy = by - ay, dz = bz - az, h = clamp((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz)); return hypot(px - dx * h, py - dy * h, pz - dz * h) - mix(r, r2, h); };
/* A round tapering drum along x, from x0 (radius r0) to x1 (radius r1). */
export const drum = (x, y, z, x0, x1, r0, r1, soft = 0) => { const q = hypot(y, z), H = (x1 - x0) / 2 - soft, u = x - (x0 + x1) / 2, a = r0 - soft, b = r1 - soft, k = b - a, dx = q - min(q, u < 0 ? a : b), dy = abs(u) - H, t = clamp(((b - q) * k + (H - u) * 2 * H) / (k * k + 4 * H * H)), cx = q - b + k * t, cy = u - H + 2 * H * t; return (cx < 0 && dy < 0 ? -1 : 1) * sqrt(min(dx * dx + dy * dy, cx * cx + cy * cy)) - soft; };
export const box = (x, y, z, a, b, c, r = 0) => { const X = abs(x) - a + r, Y = abs(y) - b + r, Z = abs(z) - c + r; return hypot(max(X, 0), max(Y, 0), max(Z, 0)) + min(max(X, Y, Z), 0) - r; };
export const hoop = (x, y, z, R, r) => hypot(hypot(y, z) - R, x) - r;   // round the x axis
export const join = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
/* The first with the second taken out of it. */
export const cut = (a, b, k = 0.001) => -join(-a, b, k);
/* A place of its own: at (x, y, z), turned about x, then y, then z. */
export function frame([ox, oy, oz], rx = 0, ry = 0, rz = 0, s = 1) { const a = cos(rx), b = sin(rx), c = cos(ry), d = sin(ry), e = cos(rz), f = sin(rz), m = [e * c, f * c, -d, e * d * b - f * a, f * d * b + e * a, c * b, e * d * a + f * b, f * d * a - e * b, c * a]; return (x, y, z, go) => { x = (x - ox) / s; y = (y - oy) / s; z = (z - oz) / s; if (s === 1) return go(m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z); const was = best, kept = which; best = was / s; go(m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z); best *= s; }; }
/* Chance. */
const T = (() => { let a = 9; const r = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return Float32Array.from({ length: 32768 }, r); })();
export function noise(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let u = x - X, v = y - Y, w = z - Z; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const g = (a, b, c) => T[((X + a) & 31) + (((Y + b) & 31) << 5) + (((Z + c) & 31) << 10)]; return mix(mix(mix(g(0, 0, 0), g(1, 0, 0), u), mix(g(0, 1, 0), g(1, 1, 0), u), v), mix(mix(g(0, 0, 1), g(1, 0, 1), u), mix(g(0, 1, 1), g(1, 1, 1), u), v), w); }
export const fbm = (x, y, z, n = 4) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < n; i++) { s += a * noise(x, y, z); t += a; a *= 0.5; x = x * 2.03 + 7; y = y * 2.03 + 3; z = z * 2.03 + 5; } return s / t; };
const unit = (a) => { const l = hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* The light where a thing is: `sun` a direction, `below` the light from under
   it (the Earth, by day), `above` from the sky. */
const SPACE = { sun: [-0.55, 0.6, 0.6], bright: [3.1, 3.0, 2.85], below: [0.16, 0.3, 0.62], above: [0.018, 0.022, 0.04] };
export const SPACE_LIGHT = SPACE, FIELD_LIGHT = { sun: [-0.5, 0.62, 0.55], bright: [2.7, 2.5, 2.2], below: [0.2, 0.22, 0.1], above: [0.42, 0.55, 0.78] }, NIGHT_LIGHT = { sun: [-0.7, 0.45, 0.4], bright: [0.62, 0.78, 1.15], below: [0.05, 0.045, 0.05], above: [0.02, 0.03, 0.06] }, ROOM_LIGHT = { sun: [-0.35, 0.55, 0.75], bright: [2.3, 1.75, 1.05], below: [0.1, 0.07, 0.05], above: [0.1, 0.13, 0.22] };
export function paint(model, { size: [w, h], eye = [0, 0, 9], look = [0, 0, 0], wide = 0.4, light = SPACE, aa = 2, reach = 40, up = [0, 1, 0], hair = 0 }) {
  const f = unit(look.map((v, i) => v - eye[i])), r = unit(cross(f, up)), u = cross(r, f), t = Math.tan(wide / 2), px = Buffer.alloc(w * h * 4), S = unit(light.sun), RIM = light.rim ? unit(light.rim.dir) : null, d1 = (x, y, z) => { best = 9; which = null; model(x, y, z); return best; };
  let seen = null;
  const back = (dx, dy, dz) => { const e = smooth(0.12, -0.12, dy), s = max(0, dx * S[0] + dy * S[1] + dz * S[2]); return [0, 1, 2].map((i) => mix(light.above[i] * 1.5, light.below[i] * 1.6, e) + light.bright[i] * (s ** 700 * 9 + s ** 60 * 0.55 + s ** 9 * 0.06)); };
  const ray = (i, j, out) => {
    const X = ((i / w) * 2 - 1) * t, Y = (1 - (j / h) * 2) * t * (h / w), D = unit([0, 1, 2].map((k) => f[k] + r[k] * X + u[k] * Y)); let s = 0, d = 0, hit = false, least = 9; const e0 = (2 * t) / w; s = 0; for (let n = 0; n < 160 && s < reach; n++) { d = d1(eye[0] + D[0] * s, eye[1] + D[1] * s, eye[2] + D[2] * s); if (d < e0 * s * 0.35) { hit = true; break; } s += d * 0.86; } if (!hit) return;
    const x = eye[0] + D[0] * s, y = eye[1] + D[1] * s, z = eye[2] + D[2] * s; d1(x, y, z); const m = which, e = max(0.0008, e0 * s * 0.5); let nx = 0, ny = 0, nz = 0; for (const [a, b, c] of [[1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]]) { const v = d1(x + a * e, y + b * e, z + c * e); nx += a * v; ny += b * v; nz += c * v; } if (m.bump) { const B = m.bump, k = m.fine || 14, q = fbm(x * k, y * k, z * k, 3); nx += (fbm(x * k + 0.13, y * k, z * k, 3) - q) * -B * e * 60; ny += (fbm(x * k, y * k + 0.13, z * k, 3) - q) * -B * e * 60; nz += (fbm(x * k, y * k, z * k + 0.13, 3) - q) * -B * e * 60; } const l = hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    /* Shade: the Sun, and what stands in its way; the Earth below; the corners. */
    let sun = max(0, nx * S[0] + ny * S[1] + nz * S[2]); if (sun > 0) { let k = 1, q = 0.012 * 1 + e * 6; for (let n = 0; n < 44 && q < 5; n++) { const v = d1(x + nx * e * 4 + S[0] * q, y + ny * e * 4 + S[1] * q, z + nz * e * 4 + S[2] * q); if (v < 0.0006) { k = 0; break; } k = min(k, (26 * v) / q); q += clamp(v, 0.012, 0.3); } sun *= m.hair ? max(k, 0.38) : k; }
    let ao = 0; for (const q of [0.03, 0.09, 0.2, 0.4]) ao += max(0, q - d1(x + nx * q, y + ny * q, z + nz * q)) / q; ao = clamp(1 - ao * 0.27, 0.12, 1);
    const rim = light.rim ? max(0, nx * RIM[0] + ny * RIM[1] + nz * RIM[2]) * smooth(0, 0.35, 1 - clamp(-(D[0] * nx + D[1] * ny + D[2] * nz))) : 0, c = typeof m.c === "function" ? m.c(x, y, z, nx, ny, nz) : m.c, metal = m.metal || 0, rough = m.rough ?? 0.6, vn = -(D[0] * nx + D[1] * ny + D[2] * nz), rx = D[0] + 2 * vn * nx, ry = D[1] + 2 * vn * ny, rz = D[2] + 2 * vn * nz, hx = S[0] - D[0], hy = S[1] - D[1], hz = S[2] - D[2], hl = hypot(hx, hy, hz), nh = max(0, (nx * hx + ny * hy + nz * hz) / hl), shine = Math.exp(mix(6.8, 1.2, rough)), spec = nh ** shine * (shine + 8) * 0.035 * (sun > 0 ? smooth(0, 0.1, sun) : 0), fres = 0.04 + 0.96 * (1 - clamp(vn)) ** 5, b = metal || rough < 0.35 ? back(rx, ry, rz) : null, low = 0.5 - 0.5 * ny, G = m.glow || [0, 0, 0];
    for (let i = 0; i < 3; i++) { const diff = c[i] * (sun * light.bright[i] * 0.34 + (light.below[i] * low + light.above[i] * (1 - low)) * ao), ref = b ? b[i] * (metal ? mix(c[i], 1, fres) : fres) * ao * (1 - rough * 0.75) : 0; out[i] += diff * (1 - metal * 0.82) + ref * (metal ? 0.42 : 0.8) + spec * light.bright[i] * (metal ? c[i] * 0.6 : m.shine ?? 0.09) + G[i] + (rim ? rim * light.rim.c[i] * (0.25 + c[i]) * ao : 0); } out[3] += 1; if (seen) { seen.m = m; seen.p = [x, y, z]; seen.n = [nx, ny, nz]; seen.s = s * (D[0] * f[0] + D[1] * f[1] + D[2] * f[2]); }
  };
  /* One look at each point, and then aa by aa of them where a point differs
     from those beside it: the edges and the fine things. */
  const at = (i, j, m) => { const o = [0, 0, 0, 0], p = (j * w + i) * 4; for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) ray(i + (a + 0.5) / m, j + (b + 0.5) / m, o); if (!o[3]) { px[p + 3] = 0; return; } for (let e = 0; e < 3; e++) px[p + e] = clamp(255 * Math.pow(1 - Math.exp((-o[e] / o[3]) * 1.55), 1 / 1.75), 0, 255); px[p + 3] = (255 * o[3]) / (m * m); };
  const roots = [], deep = hair ? new Float32Array(w * h).fill(1e9) : null;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (hair) seen = {}; at(i, j, 1); if (hair && seen.m) { deep[j * w + i] = seen.s; if (seen.m.hair) roots.push([i, j, seen]); } } seen = null;
  if (aa > 1) { const one = Buffer.from(px), odd = (p, q) => abs(one[p + 3] - one[q + 3]) > 8 || abs(one[p] - one[q]) + abs(one[p + 1] - one[q + 1]) + abs(one[p + 2] - one[q + 2]) > 26; for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const p = (j * w + i) * 4; if (odd(p, p - 4) || odd(p, p + 4) || odd(p, p - w * 4) || odd(p, p + w * 4)) at(i, j, aa); } }
  if (hair) comb(px, w, h, roots, deep, (p) => { const v = [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]], z = v[0] * f[0] + v[1] * f[1] + v[2] * f[2]; return [((v[0] * r[0] + v[1] * r[1] + v[2] * r[2]) / (z * t) + 1) * w / 2, (1 - ((v[0] * u[0] + v[1] * u[1] + v[2] * u[2]) / (z * t)) * (w / h)) * h / 2, z]; }, hair);
  return px;
}

/* Hair, one at a time: each grows from a point that was seen, along the way
   the coat lies there, bends a little down, and thins to its tip. They lie
   like shingles: `last` says which go on over the others. `thick` is how many there are for each point seen. */
function comb(px, w, h, roots, deep, place, thick) {
  let a = 77; const R = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, was = Buffer.from(px), k = w / 900, L = [], furry = new Uint8Array(w * h); for (const [i, j] of roots) furry[j * w + i] = 1;
  /* Beside a thing with no hair, an eye or a strap, the hair is short. */
  const beside = (i, j) => { const e = Math.ceil(4 * k); for (const [a1, b1] of [[e, 0], [-e, 0], [0, e], [0, -e]]) { const p = (j + b1) * w + i + a1; if (i + a1 >= 0 && i + a1 < w && p >= 0 && p < w * h && deep[p] < 1e8 && !furry[p]) return true; } return false; };
  for (const [i, j, s] of roots) for (let q = 0; q < 1; q++) if (R() < thick / (k * k)) L.push([i, j, s, R(), R(), R()]); for (const v of L) v.push(v[2].m.hair.last ? v[2].m.hair.last(...v[2].p) : -v[2].s); L.sort((p, q) => p[6] - q[6]);
  for (const [i, j, s, r1, r2, r3] of L) {
    const H = s.m.hair, [x, y, z] = s.p, n = s.n, fl = H.flow(x, y, z), dn = fl[0] * n[0] + fl[1] * n[1] + fl[2] * n[2], t = unit([fl[0] - n[0] * dn, fl[1] - n[1] * dn, fl[2] - n[2] * dn]), len = (typeof H.len === "function" ? H.len(x, y, z) : H.len) * (0.55 + 0.8 * r1) * (beside(i, j) ? 0.3 : 1), lift = H.lift ?? 0.3, side = cross(n, t), go = (r2 - 0.5) * 0.7, m1 = [0, 1, 2].map((e) => s.p[e] + (t[e] + side[e] * go * 0.5 + n[e] * lift) * len * 0.5), m2 = [0, 1, 2].map((e) => s.p[e] + (t[e] + side[e] * go + n[e] * lift * 0.7) * len - (e === 1 ? len * 0.12 : 0)), A = place(s.p), B = place(m1), C = place(m2), o = (j * w + i) * 4, tone = 0.7 + 0.62 * r3, N = max(3, Math.ceil(hypot(C[0] - A[0], C[1] - A[1]) * 1.3)), wide = (H.wide || 1.15) * k;
    for (let q = 0; q <= N; q++) { const v = q / N, X = mix(mix(A[0], B[0], v), mix(B[0], C[0], v), v), Y = mix(mix(A[1], B[1], v), mix(B[1], C[1], v), v), Z = mix(A[2], C[2], v), rad = wide * (1 - 0.75 * v), hi = tone * mix(0.8, 1.16, v); for (let Yj = Math.floor(Y - rad); Yj <= Y + rad + 1; Yj++) for (let Xi = Math.floor(X - rad); Xi <= X + rad + 1; Xi++) { if (Xi < 0 || Yj < 0 || Xi >= w || Yj >= h) continue; const p = Yj * w + Xi; if (deep[p] < Z - (furry[p] ? 0.03 + len * 0.5 * v : 0.004)) continue; const al = clamp(rad + 0.5 - hypot(Xi + 0.5 - X, Yj + 0.5 - Y)) * (0.62 - 0.3 * v); if (al <= 0) continue; const P = p * 4, was1 = px[P + 3] / 255, all = al + was1 * (1 - al); for (let e = 0; e < 3; e++) px[P + e] = clamp((was[o + e] * hi * al + px[P + e] * was1 * (1 - al)) / all, 0, 255); px[P + 3] = 255 * all; } }
  }
}
