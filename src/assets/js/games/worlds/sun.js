/* The Sun, for World by World: its story and what is drawn. Its gold is the
   color a camera's filter gives it; to the eye it is white. */
import { fbm, noise, mix, rng, smooth, TAU, clamp } from "../worlds-art.js";
import { craft, earth, brief } from "../worlds-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("sun", `
  a The Sun is a star, a ball of hot hydrogen and helium.
  b More than a million Earths would fit inside it.
  c Its heat is made at the center, where atoms of hydrogen join.
  d It has no ground, and its equator turns faster than its poles.
  e Dark spots come and go on it, and some are larger than Earth.
  f Loops of gas hang above its edge, held up by magnetic force.
  g Around it lies the corona, which is far hotter than its face.
  h A wind of tiny bits blows from it, out past all the planets.
  i Its light takes about eight minutes to reach us.
  j In 2021 a craft flew through the corona for the first time.
`, "Our own star, with its spots, its loops, and its crown.");

const TILT = 0.12, over = (k, to, w) => [mix(k[0], to[0], w), mix(k[1], to[1], w), mix(k[2], to[2], w)];
/* The spots, by place on the side we see [x, y, width]: near the middle, in
   pairs. Earth is a hundred and ninth of the Sun, 0.018 in these. */
const SPOTS = [[0.24, 0.26, 0.05], [0.34, 0.24, 0.034], [0.16, 0.275, 0.018], [-0.36, -0.2, 0.042], [-0.27, -0.22, 0.026], [-0.12, 0.34, 0.02], [0.5, -0.27, 0.03], [0.57, -0.26, 0.018]];
const THREADS = [[-0.46, 0.4, 0.5, 0.17, 0.05], [0.56, 0.02, -1.2, 0.13, -0.04], [0.1, -0.56, 1, 0.15, 0.05]];
function face(spots) {
  return (s) => {
    const g = fbm(s.x * 9, s.a * 9 + 3, s.b * 9, 3), f = noise(s.x * 46, s.a * 46, s.b * 46), edge = clamp(s.b), base = over([255, 150, 52], [255, 226, 150], Math.pow(edge, 0.6)); let k = base.map((v) => v * (0.9 + 0.12 * g + 0.07 * f));
    /* A few long dark threads lie across it: loops seen from above. */
    for (const [x, y, a, long, bend] of THREADS) { const c = Math.cos(a), n = Math.sin(a), u = ((s.x - x) * c + (s.a - y) * n) / long, v = -(s.x - x) * n + (s.a - y) * c - bend * u * u + 0.03 * (noise(s.x * 14, s.a * 14, 5) - 0.5); if (Math.abs(u) < 1) k = over(k, [206, 92, 28], Math.exp(-((v / 0.011) ** 2)) * (1 - smooth(0.6, 1, Math.abs(u))) * 0.75); }
    if (spots) for (const [x, y, r] of SPOTS) { const d = Math.hypot(s.x - x, (s.a - y) * 1.15) / r * (1 + 0.5 * (noise(s.x * 60, s.a * 60, 3) - 0.5)); if (d < 4) k = over(k, [255, 244, 196], d > 1.2 ? (1 - smooth(1.2, 4, d)) * 0.4 : 0); if (d < 1.2) k = over(k, d < 0.55 ? [60, 24, 10] : [172, 84, 30], d < 0.55 ? 0.95 : 1 - smooth(0.95, 1.2, d)); }
    return k;
  };
}
/* The crown: long soft streams, drawn once. */
function crown(g) {
  const r = rng(12), q = g.createRadialGradient(0, 0, 0.98, 0, 0, 1.75); q.addColorStop(0, "rgba(255,226,170,.5)"); q.addColorStop(0.25, "rgba(255,206,150,.2)"); q.addColorStop(1, "rgba(255,196,150,0)"); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1.75, 0, TAU); g.fill();
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 150; i++) { const a = r() * TAU, flat = 0.55 + 0.45 * Math.abs(Math.cos(a)), len = 0.25 + 1.05 * r() ** 2 * flat, w = 0.02 + 0.07 * r(), e = g.createLinearGradient(0.96, 0, 1 + len, 0), o = 0.05 + 0.09 * r(); e.addColorStop(0, `rgba(255,232,196,${o})`); e.addColorStop(1, "rgba(220,214,255,0)"); g.save(); g.rotate(a); g.fillStyle = e; g.beginPath(); g.moveTo(0.96, -w); g.quadraticCurveTo(1 + len * 0.4, -w * 0.9, 1 + len, (r() - 0.5) * 0.12); g.quadraticCurveTo(1 + len * 0.4, w * 0.9, 0.96, w); g.fill(); g.restore(); }
}
/* A quarter opened, down to the core. */
function inside(g, k) {
  const a = brief(k); if (a <= 0) return; const open = smooth(0, 0.7, k.p), wide = (TAU / 7) * open, from = -0.42 - wide / 2; g.save(); g.globalAlpha = a; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 0.985, from, from + wide); g.closePath(); g.clip();
  const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (const [at, c] of [[0, "#fffbe8"], [0.2, "#fff0b0"], [0.27, "#ffce62"], [0.45, "#f79a35"], [0.69, "#dd6a22"], [0.72, "#b8481a"], [0.98, "#8d3112"], [1, "#6e240e"]]) q.addColorStop(at, c); g.fillStyle = q; g.fillRect(-1, -1, 2, 2);
  g.strokeStyle = "rgba(255,240,200,.35)"; g.lineWidth = Math.max(k.unit, 0.006); for (const r of [0.25, 0.7]) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); } g.restore();
  g.save(); g.globalAlpha = a * 0.5; g.strokeStyle = "#5a1d0b"; g.lineWidth = Math.max(k.unit, 0.008); g.beginPath(); g.moveTo(Math.cos(from) * 0.985, Math.sin(from) * 0.985); g.lineTo(0, 0); g.lineTo(Math.cos(from + wide) * 0.985, Math.sin(from + wide) * 0.985); g.stroke(); g.restore();
}
/* Loops at the edge: [where, width, height]. */
const LOOPS = [[-0.62, 0.13, 0.25], [2.5, 0.085, 0.16], [3.9, 0.12, 0.1]];
function loops(g, k) {
  g.globalCompositeOperation = "lighter"; g.lineCap = "round"; for (const [i, [a, w, high]] of LOOPS.entries()) { const up = smooth(i * 0.18, 0.6 + i * 0.18, k.p); if (up <= 0) continue; g.save(); g.rotate(a); g.translate(0.985, 0); const h = high * up * (1 + 0.05 * Math.sin(k.t * 0.5 + i * 2)); const fat = k.hazy ? 0.05 : 0.02; for (let j = 0; j < 9; j++) { const s = 0.8 + 0.026 * j + 0.05 * Math.sin(j * 2.7 + i), lean = 0.03 * Math.sin(j * 1.9 + i * 3), o = (j % 3 === 0 ? 0.5 : 0.22) * (k.hazy ? 0.35 : 1); g.strokeStyle = `rgba(255,${104 + (j % 4) * 26},${38 + (j % 4) * 16},${o})`; g.lineWidth = fat * (0.5 + 0.5 * Math.abs(Math.sin(j * 5.1))); g.beginPath(); g.moveTo(-0.03, -w * s); g.bezierCurveTo(h * 1.5 * s, -w * 1.25 + lean, h * 1.45 * s, w * 1.15 + lean, -0.03, w * s); g.stroke(); } g.restore(); }
}
/* The wind: faint bits that go out for as long as the sky is there. */
const BITS = (() => { const r = rng(40); return Array.from({ length: 90 }, () => [r() * TAU, r(), 0.6 + 0.8 * r()]); })();
function wind(g, k) { g.fillStyle = "#ffe9c4"; for (const [a, at, s] of BITS) { const q = (at + k.t * 0.045 * s) % 1, d = 1.08 + q * 3.1 * smooth(0, 1, k.p), o = 0.6 * smooth(0, 0.12, q) * (1 - q) * k.p * (k.hazy ? 0.4 : 1), z = Math.max(k.unit * 1.3, 0.011) * s; g.globalAlpha = o; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, z, 0, TAU); g.fill(); } }
/* The one thing here drawn to its true size beside the Sun: our Earth, a dot
   in a ring. */
function dot(g, k) { const a = smooth(0, 0.3, k.p) * (1 - smooth(0.12, 0.6, k.gone)), x = 1.13, y = -0.62; if (a <= 0) return; g.globalAlpha = a * (k.hazy ? 0.5 : 1); g.fillStyle = "#7fb4ff"; g.beginPath(); g.arc(x, y, 1 / 109, 0, TAU); g.fill(); g.strokeStyle = "rgba(200,220,255,.8)"; g.lineWidth = Math.max(k.unit, 0.005); g.beginPath(); g.arc(x, y, 0.075, 0, TAU); g.stroke(); }
/* Light on its way to an Earth that is neither so near nor so large. */
function light(g, k) {
  const X = k.wide ? k.w * 0.9 : k.w * 0.86, Y = k.wide ? k.h * 0.26 : k.h * 0.16, r = Math.max(7, Math.min(k.h, k.w) * 0.026), a = smooth(0, 0.15, k.p) * (k.hazy ? 0.55 : 1), dx = X - k.x, dy = Y - k.y, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, x0 = k.x + ux * k.R * 1.04, y0 = k.y + uy * k.R * 1.04, x1 = X - ux * r * 1.5, y1 = Y - uy * r * 1.5, e = smooth(0, 0.98, k.p), x = mix(x0, x1, e), y = mix(y0, y1, e);
  g.globalAlpha = a; earth(g, X, Y, r, k); const show = 1 - smooth(0.2, 0.9, k.gone); if (show <= 0) return; g.globalAlpha = a * show; const q = g.createLinearGradient(x0, y0, x, y); q.addColorStop(0, "rgba(255,240,200,.08)"); q.addColorStop(1, "rgba(255,246,220,.95)"); g.strokeStyle = q; g.lineWidth = 2; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
}
const way = (t) => [-0.35 + 3.1 * (t - 0.5), -1.36 - 1.15 * (t - 0.5) ** 2];
export const scene = {
  tilt: TILT, roll: 0, glow: true, earth: true, big: [0.33, 0.3], small: [0.24, 0.17],
  look: (n) => ({ glow: true, air: [255, 190, 104, 0.8, 13], skin: n === 0 ? (s) => over([244, 138, 46], [255, 214, 130], Math.pow(clamp(s.b), 0.7)) : face(n === 2) }),
  things: [
    { skin: 0 }, { draw: dot }, { draw: inside }, { skin: 1, sweep: "pole" }, { skin: 2, sweep: "spot", at: [0.05, -0.05], reach: 1.2 },
    { draw: loops, layer: "back" }, { plate: crown, reach: 2.2, layer: "back" }, { draw: wind, layer: "back", away: true }, { draw: light, layer: "top" }, { draw: craft(way, { of: "parker", size: 0.17, trail: "255,240,214" }) },
  ],
};
