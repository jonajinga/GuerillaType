/* Which Way: a still for the boards of plans/new-games.md. A tale that forks,
   and the word typed is the way taken. Hill country from a rise: on the left a
   way down to a wood, a stream, and a footbridge; on the right a way up to a
   pass, a standing stone, and a shepherd's hut. A clear morning in the light
   theme, dusk in the dark one. The light comes from the left in both. */
import { TAU, rng, mix, alpha, clamp, sky, glow, ridge, stars, water, plate } from "../../trials/new-games/kit.js";

export const screen = {
  title: "Which Way", hud: "Fork 4 of 9", plates: [],
  line: `<span class="done">the path divides below the ridge and you must choose </span><span class="note">Type wood or pass. The word is the way you take.</span>`,
};

const DAY = {
  sky: [[0, "#5b9fd6"], [0.55, "#a9d3e6"], [1, "#fbeccb"]], sun: "#fff3c4", r1: "#a9c3d6", r2: "#8cb0c4", r3: "#7ba39f", lakeA: "#cfe6ea", lakeB: "#78b0cc",
  meadA: "#a8c06c", meadB: "#7fa650", mtA: "#9db277", mtB: "#86a955", mtShade: "#4e7355", rock: "#a39d92", rockD: "#77747a", heath: "#a884a0",
  way: "#ead2a0", wayD: "#b98f5c", rut: "#cfae77", stream: "#79b9d8", streamL: "#e2f4f8", bank: "#6b8a47",
  wood: ["#2f5a3a", "#3d7044", "#5c9150", "#93b85a"], fir: ["#24503f", "#367050", "#5f9462"], trunk: "#5a4030", hole: "#1c3527",
  nearA: "#86a94a", nearB: "#4c7434", tuft: "#3f652d", tuftL: "#a5c25c", wall: "#cfc2a6", wallD: "#8f8672",
  post: "#a87646", postL: "#d9a868", postD: "#6d4728", ink: "#24272e", inkL: "#3c4048", rim: "#fff0c0", face: "#6a645f", pack: "#b98146", packD: "#80552c", packL: "#dba962", roll: "#4d7f93", band: "#d0432c", bandD: "#9b2c1d",
};
const NIGHT = {
  sky: [[0, "#121a3c"], [0.45, "#3a3f72"], [0.78, "#a8637a"], [1, "#f3a566"]], sun: "#ffb26a", r1: "#6d5f88", r2: "#4f5080", r3: "#3b4470", lakeA: "#d99478", lakeB: "#4a4f80",
  meadA: "#3e5064", meadB: "#2b3f4e", mtA: "#46526e", mtB: "#304458", mtShade: "#1e2b42", rock: "#6d6c86", rockD: "#40425c", heath: "#5a4a70",
  way: "#a694a0", wayD: "#5d5870", rut: "#82768c", stream: "#7d7fae", streamL: "#f0b494", bank: "#24374a",
  wood: ["#121f2e", "#1a2c3b", "#263d49", "#46525c"], fir: ["#0f1c2b", "#182b3a", "#33454f"], trunk: "#17161f", hole: "#080e18",
  nearA: "#2c4048", nearB: "#131f2a", tuft: "#0e1a24", tuftL: "#3f5a5c", wall: "#77758e", wallD: "#454660",
  post: "#6a4d42", postL: "#b98253", postD: "#35272c", ink: "#12141b", inkL: "#262a36", rim: "#e59a72", face: "#5a5254", pack: "#7c5a42", packD: "#4a3530", packL: "#b98654", roll: "#3a5a74", band: "#c4432f", bandD: "#7f2a22",
};

const disc = (c, k, x, y, r, ry = r, a = 0) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, r, ry, a, 0, TAU); c.fill(); };
const poly = (c, k, pts) => { c.fillStyle = k; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const line = (c, k, lw, pts) => { c.strokeStyle = k; c.lineWidth = lw; c.lineCap = c.lineJoin = "round"; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
const grad = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
/* A smooth run through points of any number of parts. */
function run(pts, n = 14) {
  const o = [];
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n; o.push(b.map((v, m) => 0.5 * (2 * v + (d[m] - a[m]) * t + (2 * a[m] - 5 * v + 4 * d[m] - e[m]) * t * t + (3 * v - a[m] - 3 * d[m] + e[m]) * t * t * t))); } }
  o.push(pts[pts.length - 1]); return o;
}
/* A way over the ground: pts are x, y, and half width; it lies flat, so it is
   thin where it runs across and wide where it runs away. */
function sides(s, k = 1, dx = 0) {
  const L = [], R = [];
  s.forEach((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)]; let tx = b[0] - a[0], ty = (b[1] - a[1]) * 2.2; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m; const q = p[2] * k; L.push([p[0] + dx * p[2] - ty * q, p[1] + tx * q * 0.42]); R.push([p[0] + dx * p[2] + ty * q, p[1] - tx * q * 0.42]); });
  return [L, R];
}
const strip = (c, k, s, wk = 1, dx = 0) => { const [L, R] = sides(s, wk, dx); poly(c, k, L.concat(R.reverse())); };
const hill = (c, k, pts, foot) => { const s = run(pts); poly(c, k, [[s[0][0], foot], ...s, [s[s.length - 1][0], foot]]); return s; };

function broad(c, P, x, y, s, r, rim) {
  const [k0, k1, k2, k3] = P.wood; c.fillStyle = P.trunk; c.fillRect(x - s * 0.035, y - s * 0.42, s * 0.07, s * 0.42);
  const lobes = []; for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + r() * 0.5, d = 0.2 + r() * 0.07; lobes.push([x + Math.cos(a) * d * s, y - s * 0.62 + Math.sin(a) * d * s * 1.05, s * (0.13 + r() * 0.05)]); }
  disc(c, k0, x, y - s * 0.6, s * 0.27, s * 0.29); lobes.forEach(([a, b, q]) => disc(c, k0, a, b, q));
  lobes.forEach(([a, b, q]) => disc(c, k1, a - s * 0.03, b - s * 0.035, q * 0.8)); disc(c, k1, x - s * 0.04, y - s * 0.66, s * 0.2);
  for (const [a, b, q] of [[-0.14, -0.8, 0.1], [-0.2, -0.64, 0.085], [-0.02, -0.72, 0.09], [0.08, -0.84, 0.07], [-0.08, -0.54, 0.06]]) disc(c, k2, x + a * s, y + b * s, q * s);
  if (rim) for (const [a, b, q] of [[-0.18, -0.82, 0.055], [-0.25, -0.67, 0.042], [-0.06, -0.89, 0.045]]) disc(c, k3, x + a * s, y + b * s, q * s);
}
function pine(c, P, x, y, s) {
  c.fillStyle = P.trunk; c.fillRect(x - s * 0.025, y - s * 0.18, s * 0.05, s * 0.18);
  for (let i = 0; i < 5; i++) { const yy = y - s * (0.13 + i * 0.165), q = s * (0.25 - i * 0.042), top = yy - s * 0.26; const saw = (sx) => { const o = [[x, top], [x + sx * q, yy]]; for (let j = 4; j >= 0; j--) o.push([x + (sx * q * j) / 5, yy + (j % 2 ? s * 0.012 : -s * 0.018)]); return o; }; poly(c, P.fir[0], saw(1)); poly(c, P.fir[1], saw(-1)); poly(c, P.fir[2], [[x, top], [x - q, yy], [x - q * 0.62, yy - s * 0.02]]); }
}
function sheep(c, D, x, y, s, f = 1) {
  c.save(); c.translate(x, y); c.scale(f, 1); disc(c, alpha("#0c1626", 0.25), s * 0.25, 0, s * 0.75, s * 0.12);
  line(c, D ? "#1d1f2b" : "#3b3634", s * 0.09, [[-s * 0.25, -s * 0.3], [-s * 0.25, 0]]); line(c, D ? "#1d1f2b" : "#3b3634", s * 0.09, [[s * 0.25, -s * 0.3], [s * 0.25, 0]]);
  const b = D ? "#8f8ba6" : "#d9d3c2", l = D ? "#d9b0a4" : "#fffaf0";
  for (const [a, e, q] of [[-0.3, -0.42, 0.24], [0, -0.4, 0.3], [0.3, -0.44, 0.23], [0, -0.55, 0.25]]) disc(c, b, a * s, e * s, q * s);
  for (const [a, e, q] of [[-0.3, -0.5, 0.17], [-0.05, -0.6, 0.2], [0.2, -0.54, 0.16]]) disc(c, l, a * s, e * s, q * s);
  disc(c, D ? "#1d1f2b" : "#3b3634", s * 0.55, -s * 0.42, s * 0.16, s * 0.12, 0.7); disc(c, D ? "#1d1f2b" : "#3b3634", s * 0.42, -s * 0.52, s * 0.09, s * 0.04, 0.4); c.restore();
}
/* A dry stone wall along points. */
function wall(c, P, pts, hh, r) {
  const s = run(pts, 10); poly(c, P.wallD, s.concat(s.map(([x, y]) => [x, y - hh]).reverse()));
  for (const [x, y] of s) for (let j = 0; j < 2; j++) disc(c, r() > 0.4 ? P.wall : mix(P.wall, P.wallD, 0.5), x + (r() - 0.5) * hh, y - hh * (0.3 + j * 0.55), hh * 0.42, hh * 0.24);
}
function hut(c, P, D, x, y, s) {
  const W = s, H = s * 0.42;
  poly(c, alpha("#0d1a26", 0.25), [[x + W * 0.5, y], [x + W * 1.05, y + H * 0.22], [x - W * 0.3, y + H * 0.22], [x - W * 0.5, y]]);
  for (let i = 0; i < 9; i++) { const v = i / 9; glow(c, x + W * (0.3 + v * v * 1.1 + Math.sin(i * 1.4) * 0.05), y - H * 2.05 - v * W * 0.95, W * (0.09 + v * 0.22), D ? "#d9b9c0" : "#ffffff", 0.7 * (1 - v * 0.8)); }
  poly(c, P.rockD, [[x + W * 0.22, y - H * 1.3], [x + W * 0.22, y - H * 2], [x + W * 0.38, y - H * 2], [x + W * 0.38, y - H * 1.2]]); poly(c, P.wall, [[x + W * 0.22, y - H * 1.3], [x + W * 0.22, y - H * 2], [x + W * 0.28, y - H * 2], [x + W * 0.28, y - H * 1.3]]);
  poly(c, P.wall, [[x - W / 2, y], [x - W / 2, y - H], [x + W / 2, y - H], [x + W / 2, y]]);
  const r = rng(6); for (let i = 0; i < 26; i++) { c.fillStyle = alpha(P.wallD, 0.35 + r() * 0.4); c.fillRect(x - W * 0.48 + r() * W * 0.88, y - H * (0.05 + r() * 0.9), W * 0.075, H * 0.1); }
  const th = D ? "#5d4c50" : "#b58b4e", tl = D ? "#96705f" : "#ddb873"; poly(c, th, [[x - W * 0.6, y - H * 0.88], [x - W * 0.42, y - H * 1.68], [x + W * 0.42, y - H * 1.68], [x + W * 0.6, y - H * 0.88]]); poly(c, tl, [[x - W * 0.6, y - H * 0.88], [x - W * 0.42, y - H * 1.68], [x - W * 0.05, y - H * 1.68], [x - W * 0.14, y - H * 0.88]]);
  for (let i = 0; i < 14; i++) line(c, alpha("#2a1a10", 0.22), 0.8, [[x + W * (-0.4 + i * 0.062), y - H * 1.66], [x + W * (-0.56 + i * 0.086), y - H * 0.9]]);
  poly(c, D ? "#2a1d22" : "#6b4527", [[x + W * 0.06, y], [x + W * 0.06, y - H * 0.7], [x + W * 0.24, y - H * 0.7], [x + W * 0.24, y]]);
  const q = [x - W * 0.3, y - H * 0.68, W * 0.2, H * 0.4]; if (D) glow(c, q[0] + q[2] / 2, q[1] + q[3] / 2, W * 1.1, "#ffc566", 0.6);
  c.fillStyle = D ? "#ffd98a" : "#4c6470"; c.fillRect(...q); c.fillStyle = P.wallD; c.fillRect(q[0] + q[2] * 0.45, q[1], q[2] * 0.12, q[3]); c.fillRect(q[0], q[1] + q[3] * 0.44, q[2], q[3] * 0.12);
}
function stone(c, P, x, y, s) {
  poly(c, P.rockD, [[x - s * 0.16, y], [x - s * 0.19, y - s * 0.6], [x - s * 0.06, y - s], [x + s * 0.1, y - s * 0.93], [x + s * 0.19, y - s * 0.45], [x + s * 0.2, y]]);
  poly(c, P.rock, [[x - s * 0.16, y], [x - s * 0.19, y - s * 0.6], [x - s * 0.06, y - s], [x + s * 0.01, y - s * 0.9], [x - s * 0.02, y - s * 0.4], [x + s * 0.03, y]]);
  line(c, P.rim, Math.max(1, s * 0.03), [[x - s * 0.17, y - s * 0.1], [x - s * 0.19, y - s * 0.6], [x - s * 0.06, y - s]]);
  for (const [a, b] of [[-0.34, 0.12], [0.3, 0.1], [0.42, 0.06]]) disc(c, P.rockD, x + a * s, y, b * s, b * s * 0.8);
}
/* The footbridge: from a (near) to b (far), a low arch of planks with rails. */
function bridge(c, P, a, b, half, U) {
  const N = 11, at = (t, o) => [a[0] + (b[0] - a[0]) * t + o * half * 0.55, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * U * 0.016 + o * half * 0.62];
  const rail = (o) => { for (let i = 0; i <= 4; i++) { const p = at(i / 4, o); line(c, P.postD, U * 0.006, [p, [p[0], p[1] - U * 0.036]]); line(c, P.postL, U * 0.002, [[p[0] - U * 0.002, p[1]], [p[0] - U * 0.002, p[1] - U * 0.036]]); } for (const k of [0.034, 0.019]) line(c, k > 0.03 ? P.postL : P.post, U * 0.005, Array.from({ length: 9 }, (_, i) => { const p = at(i / 8, o); return [p[0], p[1] - U * k]; })); };
  poly(c, alpha("#0b1a26", 0.35), [at(0, 1), at(0.5, 1.9), at(1, 1), at(1, -1), at(0, -1)]); rail(-1);
  for (let i = 0; i < N; i++) { const t = i / N, u = (i + 0.86) / N; poly(c, i % 3 ? P.post : mix(P.post, P.postL, 0.45), [at(t, -1), at(u, -1), at(u, 1), at(t, 1)]); }
  const e = Array.from({ length: 9 }, (_, i) => at(i / 8, 1)); poly(c, P.postD, e.concat(e.map(([x, y]) => [x, y + U * 0.009]).reverse())); rail(1);
}
function tuft(c, P, x, y, s, r) { for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.24 + (r() - 0.5) * 0.2, l = s * (0.6 + r() * 0.5); c.fillStyle = i < 2 ? P.tuftL : P.tuft; c.beginPath(); c.moveTo(x + i * s * 0.05 - s * 0.15, y); c.quadraticCurveTo(x + a * l * 0.4, y - l * 0.6, x + a * l * 1.3, y - l); c.quadraticCurveTo(x + a * l * 0.4 + s * 0.08, y - l * 0.5, x + i * s * 0.05 - s * 0.05, y); c.fill(); } }
function hare(c, P, D, x, y, s) {
  const k = D ? "#4d4349" : "#a87c50", l = D ? "#a37a68" : "#dcb27c", d = D ? "#2b2730" : "#7a5534"; disc(c, alpha("#08131c", 0.3), x + s * 0.15, y, s * 0.55, s * 0.08);
  disc(c, k, x + s * 0.12, y - s * 0.27, s * 0.34, s * 0.26, 0.15); disc(c, k, x - s * 0.12, y - s * 0.38, s * 0.19, s * 0.28, 0.25); disc(c, d, x + s * 0.2, y - s * 0.18, s * 0.2, s * 0.15, 0.2); disc(c, l, x + s * 0.44, y - s * 0.2, s * 0.09);
  disc(c, d, x - s * 0.1, y - s * 0.96, s * 0.055, s * 0.25, 0.22); disc(c, k, x - s * 0.2, y - s * 0.96, s * 0.06, s * 0.26, -0.02); disc(c, l, x - s * 0.21, y - s * 0.95, s * 0.028, s * 0.19, -0.02);
  disc(c, k, x - s * 0.24, y - s * 0.65, s * 0.17, s * 0.13, -0.25); disc(c, l, x - s * 0.33, y - s * 0.6, s * 0.08, s * 0.06); disc(c, "#14100e", x - s * 0.25, y - s * 0.69, s * 0.028); line(c, l, s * 0.03, [[x - s * 0.3, y - s * 0.46], [x - s * 0.31, y - s * 0.2]]);
  line(c, k, s * 0.09, [[x - s * 0.2, y - s * 0.25], [x - s * 0.22, y - s * 0.04]]); line(c, k, s * 0.09, [[x + s * 0.02, y - s * 0.04], [x + s * 0.26, y - s * 0.04]]);
}
function hawk(c, k, x, y, s) { c.fillStyle = k; c.beginPath(); c.moveTo(x - s, y - s * 0.22); c.quadraticCurveTo(x - s * 0.5, y - s * 0.42, x - s * 0.08, y - s * 0.06); c.lineTo(x + s * 0.02, y - s * 0.2); c.lineTo(x + s * 0.12, y - s * 0.05); c.quadraticCurveTo(x + s * 0.5, y - s * 0.4, x + s, y - s * 0.12); c.quadraticCurveTo(x + s * 0.55, y - s * 0.12, x + s * 0.16, y + s * 0.12); c.lineTo(x + s * 0.12, y + s * 0.4); c.lineTo(x - s * 0.08, y + s * 0.38); c.lineTo(x - s * 0.06, y + s * 0.12); c.quadraticCurveTo(x - s * 0.5, y - s * 0.16, x - s, y - s * 0.22); c.fill(); }
function signpost(c, P, x, y, s) {
  poly(c, alpha("#08131c", 0.28), [[x - s * 0.03, y], [x + s * 0.03, y + s * 0.01], [x + s * 0.62, y + s * 0.13], [x + s * 0.55, y + s * 0.14]]);
  for (const [a, b] of [[-0.09, 0.05], [0.07, 0.06], [0.0, 0.065]]) { disc(c, P.rockD, x + a * s, y + s * 0.01, b * s, b * s * 0.6); disc(c, P.rock, x + a * s - s * 0.01, y, b * s * 0.7, b * s * 0.36); }
  poly(c, P.post, [[x - s * 0.034, y], [x - s * 0.028, y - s * 0.97], [x, y - s], [x + s * 0.028, y - s * 0.97], [x + s * 0.034, y]]); poly(c, P.postD, [[x + s * 0.008, y], [x + s * 0.008, y - s * 0.985], [x + s * 0.028, y - s * 0.97], [x + s * 0.034, y]]); poly(c, P.postL, [[x - s * 0.034, y], [x - s * 0.028, y - s * 0.97], [x - s * 0.018, y - s * 0.98], [x - s * 0.02, y]]);
  const arm = (dir, yy, tilt) => {
    c.save(); c.translate(x, y - s * yy); c.rotate(tilt); c.scale(dir, 1); const L = s * 0.46, H = s * 0.058, B = s * 0.08;
    const sh = (d, k) => poly(c, k, [[-B, -H + d], [L - H, -H + d], [L + H * 0.4, d], [L - H, H + d], [-B, H + d], [-B * 0.8, H * 0.3 + d]]);
    sh(s * 0.014, P.postD); sh(0, dir < 0 ? mix(P.post, P.postL, 0.55) : P.post); line(c, P.postL, s * 0.008, [[-B, -H], [L - H, -H], [L + H * 0.4, 0]]);
    line(c, alpha("#2a170c", 0.3), s * 0.006, [[-B * 0.4, -H * 0.3], [L * 0.45, -H * 0.42], [L * 0.8, -H * 0.2]]); line(c, alpha("#2a170c", 0.25), s * 0.006, [[L * 0.1, H * 0.45], [L * 0.6, H * 0.35]]); disc(c, P.postD, -s * 0.012, -H * 0.4, s * 0.008); disc(c, P.postD, s * 0.012, H * 0.4, s * 0.008); c.restore();
  };
  arm(1, 0.72, -0.16); arm(-1, 0.86, -0.1);
}
/* The walker: the site's gorilla from behind and a little to the side, with a
   red bandana, a pack, a stick, and at dusk a lantern. s is the height. */
function walker(c, P, D, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); const ink = P.ink, soft = P.inkL;
  const g = c.createLinearGradient(-0.05, 0, 0.75, 0.14); g.addColorStop(0, alpha("#060d16", 0.42)); g.addColorStop(1, alpha("#060d16", 0)); poly(c, g, [[-0.2, 0], [0.2, -0.015], [0.8, 0.1], [0.72, 0.15], [0, 0.03]]);
  /* The stick is beyond the hand that holds it. */
  line(c, P.postD, 0.034, [[0.375, -0.9], [0.36, -0.5], [0.385, 0.005]]); line(c, P.postL, 0.011, [[0.366, -0.89], [0.351, -0.5], [0.376, -0.01]]); disc(c, P.post, 0.375, -0.91, 0.028);
  /* Legs and feet. */
  const leg = (k, d, f) => { c.fillStyle = k; c.beginPath(); c.moveTo(d - 0.1, -0.32); c.bezierCurveTo(d - 0.13, -0.2, d - 0.1, -0.1, d - 0.085, -0.03); c.lineTo(d + 0.08, -0.03); c.bezierCurveTo(d + 0.1, -0.12, d + 0.12, -0.2, d + 0.1, -0.32); c.closePath(); c.fill(); disc(c, k, d + 0.015 + f, -0.028, 0.105, 0.036); };
  leg(mix(ink, "#000000", 0.25), 0.12, 0.02); leg(P.rim, -0.105, 0); leg(ink, -0.094, 0.004);
  /* The far arm, out to the stick. */
  c.strokeStyle = mix(ink, soft, 0.35); c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = 0.125; c.beginPath(); c.moveTo(0.2, -0.62); c.quadraticCurveTo(0.36, -0.55, 0.32, -0.42); c.stroke(); c.lineWidth = 0.1; c.beginPath(); c.moveTo(0.325, -0.45); c.lineTo(0.35, -0.47); c.stroke(); for (let i = 0; i < 4; i++) line(c, soft, 0.024, [[0.335, -0.5 + i * 0.024], [0.385, -0.505 + i * 0.024]]);
  /* The body: broad at the shoulders, and heavy at the seat. Each part is
     laid once in the light and again in ink a little away from it. */
  const edge = c.createLinearGradient(-0.16, 0, 0.03, 0); edge.addColorStop(0, P.rim); edge.addColorStop(1, ink);
  const lit = (draw, dx = 0.014, dy = 0.009) => { c.save(); draw(edge); c.clip(); c.translate(dx, dy); draw(ink); c.restore(); };
  lit((k) => { c.fillStyle = k; c.beginPath(); c.moveTo(-0.07, -0.79); c.bezierCurveTo(-0.22, -0.78, -0.315, -0.7, -0.3, -0.56); c.bezierCurveTo(-0.285, -0.46, -0.25, -0.38, -0.245, -0.28); c.bezierCurveTo(-0.24, -0.16, -0.13, -0.13, 0, -0.13); c.bezierCurveTo(0.14, -0.13, 0.235, -0.17, 0.235, -0.29); c.bezierCurveTo(0.24, -0.4, 0.29, -0.48, 0.285, -0.59); c.bezierCurveTo(0.28, -0.71, 0.19, -0.78, 0.1, -0.79); c.closePath(); c.fill(); });
  /* The near arm: by the side, or holding the lantern. */
  { const e = D ? -0.03 : 0; lit((k) => { c.fillStyle = k; c.beginPath(); c.moveTo(-0.2, -0.73); c.bezierCurveTo(-0.31, -0.71, -0.37 + e, -0.57, -0.385 + e, -0.45); c.bezierCurveTo(-0.39 + e, -0.38, -0.375 + e * 1.4, -0.31, -0.35 + e * 1.2, D ? -0.345 : -0.25); c.lineTo(-0.255 + e * 1.8, D ? -0.345 : -0.25); c.bezierCurveTo(-0.235 + e, -0.36, -0.225, -0.42, -0.2, -0.5); c.closePath(); c.fill(); }); }
  disc(c, soft, D ? -0.355 : -0.3, D ? -0.335 : -0.245, 0.048, 0.04);
  for (let i = 0; i < 3; i++) line(c, alpha(ink, 0.9), 0.007, [[(D ? -0.375 : -0.32) + i * 0.018, D ? -0.325 : -0.235], [(D ? -0.375 : -0.32) + i * 0.018, D ? -0.305 : -0.215]]);
  /* The pack: a sack with a flap, two pockets, and a roll on top. */
  c.fillStyle = P.packD; rrect(c, -0.175, -0.69, 0.33, 0.42, 0.06); c.fill(); c.fillStyle = P.pack; rrect(c, -0.185, -0.69, 0.31, 0.41, 0.06); c.fill(); c.fillStyle = alpha(P.packL, 0.55); rrect(c, -0.185, -0.66, 0.05, 0.35, 0.025); c.fill();
  c.fillStyle = P.packD; rrect(c, -0.15, -0.455, 0.24, 0.15, 0.03); c.fill(); c.fillStyle = mix(P.pack, P.packL, 0.3); rrect(c, -0.155, -0.46, 0.235, 0.145, 0.03); c.fill();
  c.fillStyle = P.packD; c.beginPath(); c.moveTo(-0.19, -0.69); c.lineTo(0.13, -0.69); c.lineTo(0.12, -0.53); c.quadraticCurveTo(-0.03, -0.475, -0.18, -0.53); c.closePath(); c.fill(); c.fillStyle = mix(P.pack, P.packL, 0.5); c.beginPath(); c.moveTo(-0.19, -0.69); c.lineTo(0.13, -0.69); c.lineTo(0.12, -0.545); c.quadraticCurveTo(-0.03, -0.49, -0.18, -0.545); c.closePath(); c.fill();
  for (const a of [-0.115, 0.045]) { line(c, P.packD, 0.02, [[a, -0.68], [a, -0.42]]); c.fillStyle = P.packL; c.fillRect(a - 0.017, -0.475, 0.034, 0.03); c.fillStyle = P.packD; c.fillRect(a - 0.007, -0.467, 0.014, 0.014); }
  c.fillStyle = mix(P.roll, "#0a1420", 0.35); rrect(c, -0.225, -0.75, 0.4, 0.105, 0.05); c.fill(); c.fillStyle = P.roll; rrect(c, -0.225, -0.755, 0.39, 0.08, 0.04); c.fill(); disc(c, mix(P.roll, "#ffffff", 0.35), -0.2, -0.702, 0.033, 0.05); disc(c, P.roll, -0.2, -0.702, 0.018, 0.03); for (const a of [-0.115, 0.045]) line(c, P.packD, 0.018, [[a, -0.755], [a, -0.65]]);
  /* The head, turned a little to the right: crest, ear, cheek, brow, muzzle. */
  lit((k) => { c.fillStyle = k; c.beginPath(); c.moveTo(-0.13, -0.77); c.bezierCurveTo(-0.17, -0.86, -0.15, -0.98, -0.03, -1.01); c.bezierCurveTo(0.08, -1.035, 0.165, -0.98, 0.178, -0.9); c.bezierCurveTo(0.19, -0.84, 0.16, -0.78, 0.12, -0.755); c.bezierCurveTo(0.05, -0.73, -0.08, -0.73, -0.13, -0.77); c.fill(); }, 0.012, 0.012);
  c.fillStyle = P.face; c.beginPath(); c.moveTo(0.155, -0.895); c.bezierCurveTo(0.205, -0.9, 0.2, -0.865, 0.21, -0.852); c.bezierCurveTo(0.245, -0.84, 0.25, -0.79, 0.215, -0.77); c.bezierCurveTo(0.18, -0.755, 0.14, -0.765, 0.13, -0.79); c.closePath(); c.fill(); c.fillStyle = ink; c.beginPath(); c.ellipse(0.165, -0.905, 0.045, 0.021, 0.25, 0, TAU); c.fill(); line(c, alpha("#1a1414", 0.75), 0.008, [[0.235, -0.798], [0.19, -0.79]]); disc(c, "#1a1414", 0.236, -0.835, 0.008); disc(c, "#f4ecd8", 0.183, -0.872, 0.011, 0.013); disc(c, "#14100e", 0.188, -0.871, 0.006);
  disc(c, soft, 0.052, -0.845, 0.034, 0.045); disc(c, mix(P.face, ink, 0.35), 0.056, -0.842, 0.019, 0.028);
  /* The bandana: a band, its shade, a knot, and two tails. */
  c.fillStyle = P.bandD; c.beginPath(); c.moveTo(-0.13, -0.92); c.lineTo(-0.3, -0.845); c.lineTo(-0.255, -0.83); c.lineTo(-0.27, -0.79); c.closePath(); c.fill();
  c.fillStyle = P.band; c.beginPath(); c.moveTo(-0.152, -0.945); c.quadraticCurveTo(0.02, -0.9, 0.18, -0.945); c.lineTo(0.185, -0.888); c.quadraticCurveTo(0.02, -0.845, -0.155, -0.885); c.closePath(); c.fill(); c.fillStyle = alpha(P.bandD, 0.7); c.beginPath(); c.moveTo(-0.155, -0.9); c.quadraticCurveTo(0.02, -0.86, 0.184, -0.903); c.lineTo(0.185, -0.888); c.quadraticCurveTo(0.02, -0.845, -0.155, -0.885); c.closePath(); c.fill();
  c.fillStyle = P.band; c.beginPath(); c.moveTo(-0.12, -0.93); c.quadraticCurveTo(-0.22, -0.95, -0.33, -0.9); c.lineTo(-0.29, -0.888); c.lineTo(-0.305, -0.86); c.quadraticCurveTo(-0.2, -0.88, -0.12, -0.9); c.closePath(); c.fill(); disc(c, P.band, -0.125, -0.912, 0.026, 0.032); line(c, P.bandD, 0.008, [[-0.125, -0.935], [-0.12, -0.892]]);
  if (D) {
    glow(c, -0.36, -0.16, 0.75, "#ffb54e", 0.55); c.strokeStyle = "#d79a52"; c.lineWidth = 0.012; c.beginPath(); c.arc(-0.36, -0.265, 0.045, Math.PI, 0); c.stroke();
    poly(c, "#3a2a22", [[-0.42, -0.23], [-0.36, -0.29], [-0.3, -0.23]]); c.fillStyle = "#ffdf95"; rrect(c, -0.408, -0.23, 0.096, 0.12, 0.015); c.fill(); disc(c, "#fffbe6", -0.36, -0.16, 0.018, 0.034); line(c, "#3a2a22", 0.01, [[-0.408, -0.23], [-0.408, -0.11]]); line(c, "#3a2a22", 0.01, [[-0.312, -0.23], [-0.312, -0.11]]); c.fillStyle = "#3a2a22"; c.fillRect(-0.425, -0.115, 0.13, 0.024);
    c.strokeStyle = alpha("#ffc06a", 0.9); c.lineWidth = 0.013; c.beginPath(); c.moveTo(-0.235, -0.3); c.bezierCurveTo(-0.235, -0.2, -0.22, -0.16, -0.198, -0.06); c.stroke();
  }
  c.restore();
}
function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

function scene(c, w, h, D) {
  const P = D ? NIGHT : DAY, U = Math.min(w * 1.15, h), n = w < h, r = rng(41), q = (a) => a.map(([x, y, z]) => (z === undefined ? [x * w, y * h] : [x * w, y * h, z * U]));
  /* ---- Far: the sky, three ranges, and the lake. */
  sky(c, w, h, P.sky, 0, h * 0.44);
  if (D) stars(c, w, h * 0.24, 12, n ? 46 : 90, 0.95);
  const sx = w * (n ? 0.3 : 0.3), sy = h * (D ? 0.4 : 0.2); if (D) { c.save(); c.translate(sx, sy); c.scale(2.1, 1); glow(c, 0, 0, U * 0.3, P.sun, 0.75); c.restore(); const mx = w * 0.6, my = h * 0.1, m = U * 0.027; glow(c, mx, my, m * 3.4, "#f6ead0", 0.22); c.fillStyle = "#f6ead0"; c.beginPath(); c.arc(mx, my, m, 0.9, 0.9 + Math.PI); c.quadraticCurveTo(mx - m * 0.35, my + m * 0.45, mx + Math.cos(0.9) * m, my + Math.sin(0.9) * m); c.fill(); } else { glow(c, sx, sy, U * 0.55, P.sun, 0.75); disc(c, "#fffbe8", sx, sy, U * 0.042); }
  for (const [x, y, s] of [[0.12, 0.1, 1], [0.5, 0.07, 0.8], [0.44, 0.22, 0.7], [0.62, 0.17, 0.55], [0.06, 0.25, 0.6]]) { c.fillStyle = alpha(D ? "#e59a8c" : "#ffffff", D ? 0.3 : 0.78); c.beginPath(); for (let i = 0; i < 6; i++) { const cx = w * x + (i - 2.5) * U * 0.035 * s, cy = h * y + Math.abs(i - 2.5) * U * 0.004, rx = U * 0.05 * s; c.moveTo(cx + rx, cy); c.ellipse(cx, cy, rx, U * (D ? 0.005 : 0.016 - Math.abs(i - 2.5) * 0.003) * s, 0, 0, TAU); } c.fill(); }
  ridge(c, w, h * 0.385, h * 0.17, 5, P.r1, { step: 7, rough: 1.1, foot: h * 0.5 }); ridge(c, w, h * 0.4, h * 0.11, 9, P.r2, { step: 8, rough: 0.9, foot: h * 0.5 }); ridge(c, w, h * 0.41, h * 0.055, 23, P.r3, { step: 9, foot: h * 0.5 });
  c.fillStyle = grad(c, h * 0.3, h * 0.42, alpha(D ? "#f3a566" : "#fbeccb", 0), alpha(D ? "#f3a566" : "#fbeccb", 0.5)); c.fillRect(0, h * 0.3, w, h * 0.12);
  water(c, w, h * 0.405, h * 0.085, 0, P.lakeA, P.lakeB, { lx: sx + w * 0.05, light: P.sun, calm: true });
  for (const [x, l] of [[0.3, 0.07], [0.47, 0.05]]) { disc(c, P.r3, w * x, h * 0.417, w * l, h * 0.007); for (let i = 0; i < 6; i++) disc(c, mix(P.r3, P.wood[0], 0.4), w * (x - l * 0.6 + i * l * 0.24), h * 0.412, U * 0.009, U * (0.008 + (i % 3) * 0.004)); }
  /* ---- The valley floor. */
  hill(c, grad(c, h * 0.45, h * 0.78, P.meadA, P.meadB), q([[-0.05, 0.47], [0.12, 0.45], [0.3, 0.468], [0.45, 0.458], [0.6, 0.47], [1.05, 0.5]]), h);
  for (let i = 0; i < 7; i++) { const x = w * (0.33 + r() * 0.25), y = h * (0.49 + r() * 0.14); disc(c, alpha(i % 2 ? P.meadB : (D ? "#51647a" : "#c4d07e"), 0.4), x, y, U * 0.09, U * 0.012); }
  for (const pts of [[[0.36, 0.5], [0.44, 0.515], [0.54, 0.5]], [[0.4, 0.56], [0.46, 0.545], [0.55, 0.56]]]) { const s = run(q(pts), 8); s.forEach(([x, y], i) => disc(c, i % 3 ? P.wood[0] : P.wood[1], x, y, U * 0.008, U * 0.0075)); }
  /* ---- The mountain on the right, with its pass. */
  const mt = hill(c, grad(c, h * 0.12, h * 0.75, P.mtA, P.mtB), q([[0.42, 0.62], [0.5, 0.535], [0.57, 0.43], [0.63, 0.325], [0.675, 0.265], [0.715, 0.29], [0.765, 0.345], [0.81, 0.305], [0.86, 0.21], [0.915, 0.13], [0.97, 0.15], [1.05, 0.2]]), h);
  c.save(); c.beginPath(); c.moveTo(mt[0][0], h); mt.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(w * 1.05, h); c.closePath(); c.clip();
  const shade = (a, k) => poly(c, alpha(P.mtShade, k), run(q(a), 8));
  shade([[0.675, 0.255], [0.69, 0.33], [0.68, 0.38], [0.71, 0.44], [0.74, 0.4], [0.765, 0.345], [0.72, 0.28]], 0.55); shade([[0.915, 0.12], [0.9, 0.22], [0.925, 0.3], [0.9, 0.37], [0.95, 0.47], [0.98, 0.56], [1.08, 0.6], [1.08, 0.1]], 0.55); shade([[0.84, 0.25], [0.83, 0.32], [0.85, 0.36], [0.835, 0.42], [0.86, 0.38], [0.865, 0.3]], 0.35); shade([[0.6, 0.38], [0.61, 0.45], [0.59, 0.5], [0.63, 0.56], [0.64, 0.47], [0.62, 0.42]], 0.3);
  for (let i = 0; i < 26; i++) { const x = w * (0.55 + r() * 0.47), y = h * (0.4 + r() * 0.26); disc(c, alpha(i % 3 ? P.heath : P.mtShade, 0.32), x, y, U * (0.02 + r() * 0.03), U * (0.004 + r() * 0.005), -0.25); }
  for (const [px, py] of [[0.668, 0.275], [0.9, 0.155], [0.87, 0.215], [0.645, 0.32], [0.94, 0.17], [0.975, 0.25], [0.82, 0.32], [0.7, 0.33], [0.93, 0.36], [0.6, 0.42]]) for (let i = 0; i < 4; i++) { const x = w * px + (r() - 0.5) * U * 0.05, y = h * py + r() * U * 0.035, s = U * (0.008 + r() * 0.014); poly(c, P.rockD, [[x - s, y + s], [x - s * 0.4, y - s * 0.5], [x + s * 0.5, y - s * 0.3], [x + s * 1.1, y + s]]); poly(c, P.rock, [[x - s, y + s], [x - s * 0.4, y - s * 0.5], [x + s * 0.1, y - s * 0.42], [x - s * 0.1, y + s]]); }
  c.restore();
  line(c, alpha(P.rim, D ? 0.6 : 0.75), Math.max(1.2, U * 0.003), mt.filter(([x]) => x > w * 0.5 && x < w * 0.672)); line(c, alpha(P.rim, D ? 0.6 : 0.75), Math.max(1.2, U * 0.003), mt.filter(([x]) => x > w * 0.785 && x < w * 0.915));
  wall(c, P, q([[0.55, 0.525], [0.6, 0.505], [0.64, 0.455], [0.665, 0.4]]), U * 0.011, r); wall(c, P, q([[0.84, 0.52], [0.9, 0.54], [0.96, 0.52], [1.02, 0.53]]), U * 0.014, r);
  /* ---- The wood on the left: behind first, with the dark way in. */
  const G = n ? 0.8 : 1, trees = []; const row = (y, x0, x1, count, s) => { for (let i = 0; i < count; i++) trees.push([x0 + ((i + 0.2 + r() * 0.6) / count) * (x1 - x0), y + r() * 0.018, s * (0.8 + r() * 0.45), r()]); };
  row(0.5, -0.02, 0.36, n ? 9 : 17, 0.115); row(0.535, -0.02, 0.33, n ? 7 : 14, 0.15); row(0.57, -0.02, 0.115, n ? 3 : 5, 0.19); row(0.572, 0.205, 0.31, n ? 2 : 4, 0.17);
  trees.sort((a, b) => a[1] - b[1]).forEach(([x, y, s, k]) => { disc(c, alpha("#07141c", 0.2), x * w + s * U * 0.2, y * h, s * U * 0.36, s * U * 0.06); k < 0.36 ? pine(c, P, x * w, y * h, s * U * 1.25 * G) : broad(c, P, x * w, y * h, s * U * G, r, y > 0.53); });
  const hx = w * 0.158, hy = h * 0.582, H = U * 0.125; const dk = c.createRadialGradient(hx, hy - H * 0.35, H * 0.1, hx, hy - H * 0.35, H); dk.addColorStop(0, P.hole); dk.addColorStop(0.6, P.hole); dk.addColorStop(1, alpha(P.hole, 0)); c.fillStyle = dk; c.fillRect(hx - H, hy - H * 1.35, H * 2, H * 1.35);
  for (const [a, b] of [[-0.3, 0.8], [0.1, 0.7], [0.36, 0.75]]) line(c, mix(P.hole, P.trunk, 0.55), U * 0.007, [[hx + a * H, hy - H * 0.06], [hx + a * H * 1.05, hy - H * b]]);
  for (const d of [-1, 1]) { poly(c, P.trunk, [[hx + d * H * 0.68, hy + H * 0.05], [hx + d * H * 0.6, hy - H * 0.8], [hx + d * H * 0.74, hy - H * 0.8], [hx + d * H * 0.9, hy + H * 0.05]]); }
  for (let i = 0; i < 15; i++) { const a = Math.PI * (1.02 + (i / 14) * 0.96), x = hx + Math.cos(a) * H * 0.85, y = hy - H * 0.42 + Math.sin(a) * H * 0.72, z = H * (0.2 + r() * 0.08); disc(c, P.wood[0], x, y, z); disc(c, P.wood[1], x - z * 0.2, y - z * 0.25, z * 0.75); if (i % 2) disc(c, P.wood[2], x - z * 0.35, y - z * 0.4, z * 0.4); }
  /* ---- The stream, the two ways, and the bridge. */
  const st = run(q([[0.44, 0.482, 0.006], [0.415, 0.52, 0.01], [0.36, 0.55, 0.014], [0.335, 0.595, 0.02], [0.26, 0.635, 0.03], [0.14, 0.675, 0.042], [0.05, 0.72, 0.056], [-0.05, 0.78, 0.075]]));
  strip(c, P.bank, st, 1.4); strip(c, P.stream, st); strip(c, alpha(P.streamL, 0.75), st, 0.13, -0.35); strip(c, alpha(P.streamL, 0.55), st, 0.09, 0.3);
  for (let i = 0; i < 26; i++) { const p = st[Math.floor(r() * (st.length - 1))], a = r() > 0.5 ? 1 : -1; disc(c, r() > 0.5 ? P.rock : P.rockD, p[0] + a * p[2] * 0.3, p[1] + a * p[2] * 0.55, p[2] * 0.16 + 1, p[2] * 0.1 + 0.7); }
  const lw = run(q([[0.505, 0.765, 0.075], [0.44, 0.735, 0.05], [0.37, 0.72, 0.038], [0.3, 0.69, 0.031], [0.25, 0.645, 0.024], [0.205, 0.608, 0.019], [0.172, 0.59, 0.016], [0.158, 0.572, 0.013]]));
  const rw = run(q([[0.5, 0.765, 0.075], [0.575, 0.735, 0.05], [0.67, 0.705, 0.038], [0.775, 0.665, 0.03], [0.83, 0.625, 0.024], [0.77, 0.588, 0.02], [0.685, 0.555, 0.017], [0.665, 0.52, 0.014], [0.72, 0.488, 0.012], [0.795, 0.458, 0.01], [0.79, 0.425, 0.008], [0.745, 0.4, 0.006], [0.748, 0.37, 0.005], [0.766, 0.344, 0.004]]));
  strip(c, P.wayD, rw, 1.18); strip(c, P.way, rw); strip(c, alpha(P.rut, 0.8), rw, 0.14, -0.35); strip(c, alpha(P.rut, 0.8), rw, 0.14, 0.35);
  hut(c, P, D, w * (n ? 0.9 : 0.872), h * 0.455, U * (n ? 0.098 : 0.112)); stone(c, P, w * 0.79, h * 0.334, U * 0.085);
  for (const [x, y, s, f] of [[0.9, 0.6, 0.032, 1], [0.95, 0.625, 0.035, -1], [0.87, 0.572, 0.028, -1], [0.6, 0.6, 0.03, 1], [0.64, 0.63, 0.032, -1], [0.56, 0.625, 0.031, 1], [0.93, 0.57, 0.026, 1]]) sheep(c, D, x * w, y * h, s * U, f);
  strip(c, P.wayD, lw, 1.18); strip(c, P.way, lw); strip(c, alpha(P.rut, 0.8), lw, 0.14, -0.35); strip(c, alpha(P.rut, 0.8), lw, 0.14, 0.35);
  bridge(c, P, [w * 0.25 + U * 0.045, h * 0.652 + U * 0.018], [w * 0.25 - U * 0.055, h * 0.64 - U * 0.035], U * 0.032, U);
  /* ---- Near: the rise the walker stands on. */
  hill(c, grad(c, h * 0.74, h, P.nearA, P.nearB), q([[-0.05, 0.83], [0.12, 0.8], [0.3, 0.765], [0.42, 0.745], [0.5, 0.742], [0.6, 0.75], [0.76, 0.775], [0.9, 0.79], [1.05, 0.82]]), h * 1.02);
  c.save(); c.beginPath(); c.rect(0, h * 0.7, w, h); c.clip();
  const cm = run([[w * 0.5 - U * 0.06, h * 1.06, U * 0.3], [w * 0.5, h * 0.92, U * 0.19], [w * 0.505, h * 0.82, U * 0.105]]), L2 = run([[w * 0.5, h * 0.85, U * 0.1], [w * 0.5 - U * 0.09, h * 0.79, U * 0.07], [w * 0.41, h * 0.745, U * 0.05], [w * 0.37, h * 0.72, U * 0.038]]), R2 = run([[w * 0.51, h * 0.85, U * 0.1], [w * 0.51 + U * 0.1, h * 0.79, U * 0.07], [w * 0.61, h * 0.742, U * 0.05], [w * 0.67, h * 0.705, U * 0.038]]);
  for (const s of [cm, L2, R2]) strip(c, P.wayD, s, 1.14); for (const s of [cm, L2, R2]) strip(c, P.way, s); for (const s of [cm, L2, R2]) { strip(c, alpha(P.rut, 0.7), s, 0.1, -0.4); strip(c, alpha(P.rut, 0.7), s, 0.1, 0.4); }
  for (let i = 0; i < 40; i++) { const v = r(), y = h * (0.82 + v * 0.18), x = w * 0.5 - U * 0.04 * v + (r() - 0.5) * U * (0.2 + v * 0.36), s = U * (0.003 + v * 0.007); disc(c, alpha(P.wayD, 0.8), x + 1, y + 1, s * 1.3, s * 0.7); disc(c, mix(P.way, "#ffffff", D ? 0.08 : 0.4), x, y, s * 1.2, s * 0.6); }
  c.restore();
  /* Trees that frame the left, near enough to have leaves of light. */
  pine(c, P, w * 0.025, h * 0.83, U * (n ? 0.3 : 0.4)); broad(c, P, w * (n ? 0.1 : 0.085), h * 0.835, U * (n ? 0.2 : 0.3), r, true);
  const half = U * 0.3; for (let i = 0; i < (n ? 60 : 130); i++) { const v = Math.pow(r(), 0.8), y = h * (0.82 + v * 0.2), x = r() * w; if (Math.abs(x - w * 0.5 + U * 0.03 * v) < U * 0.12 + half * v) continue; tuft(c, P, x, y, U * (0.018 + v * 0.05), r); if (r() < 0.3) { const f = D ? ["#8f86b8", "#c69aa6"] : ["#fff6dc", "#e8b63c", "#b77ac0"]; for (let j = 0; j < 3; j++) { const fx = x + (r() - 0.5) * U * 0.05, fy = y - U * (0.01 + r() * 0.03); disc(c, f[Math.floor(r() * f.length)], fx, fy, U * 0.0045); } } }
  const px = w * 0.5 + U * (n ? 0.21 : 0.2), gx = w * 0.5 - U * (n ? 0.035 : 0.06);
  if (D) glow(c, gx - U * 0.15, h * 0.88, U * 0.4, "#ffb04a", 0.35);
  signpost(c, P, px, h * 0.875, U * 0.4); tuft(c, P, px + U * 0.05, h * 0.89, U * 0.04, r); tuft(c, P, px - U * 0.05, h * 0.893, U * 0.03, r);
  hare(c, P, D, w * (n ? 0.89 : 0.8), h * 0.935, U * 0.085); hawk(c, D ? "#141a34" : "#3d4148", w * (n ? 0.5 : 0.47), h * (n ? 0.21 : 0.16), U * 0.034);
  walker(c, P, D, gx, h * 0.955, U * (n ? 0.42 : 0.47));
  const g = c.createRadialGradient(w / 2, h * 0.5, Math.min(w, h) * 0.5, w / 2, h * 0.5, Math.hypot(w, h) * 0.56); g.addColorStop(0, "rgba(6,10,24,0)"); g.addColorStop(1, D ? "rgba(6,8,22,0.45)" : "rgba(20,40,30,0.18)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  /* The words, over the two ways. */
  const size = n ? 16 : 20; plate(c, Math.max(size * 2.3, w * 0.158), h * (n ? 0.39 : 0.375), "wood", { done: 2, hot: true, size, dim: "#5d626b" }); plate(c, w * 0.765, h * (n ? 0.19 : 0.17), "pass", { size });
}

/* A still is painted once for a size and a theme, and shown again after. */
let kept = null, key = "";
export function paint(c, w, h, t, D) {
  const k = clamp(devicePixelRatio || 1, 1, 2), now = [w, h, D, k].join();
  if (now !== key) { key = now; kept = document.createElement("canvas"); kept.width = Math.round(w * k); kept.height = Math.round(h * k); const o = kept.getContext("2d"); o.setTransform(k, 0, 0, k, 0, 0); scene(o, w, h, D); }
  c.drawImage(kept, 0, 0, w, h);
}
