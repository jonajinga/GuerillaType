/* What more than one world's picture draws: a craft on its way, small clouds
   that go round with the planet, a spray of ice, a small Earth
   (worlds/<name>.js). Everything is in the ball's own space, 1 to its radius,
   y down, and is our own drawing. */
import { TAU, clamp, fbm, noise, rng, smooth, SUN } from "./worlds-art.js";

const line = (g, ...pts) => { g.beginPath(); g.moveTo(...pts[0]); for (const v of pts.slice(1)) g.lineTo(...v); g.stroke(); };
const box = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const oval = (g, c, x, y, a, b, turn = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, turn, 0, TAU); g.fill(); };
/* The craft, each about 1 from the middle to its edge, nose up. */
export const CRAFT = {
  cassini(g) {
    g.strokeStyle = "#b9bfcc"; g.lineWidth = 0.05; line(g, [0.1, 0], [1.5, -0.35]); line(g, [-0.1, 0.1], [-0.95, 0.75]); line(g, [-0.1, 0], [-0.95, -0.7]);
    const q = g.createLinearGradient(-0.3, 0, 0.3, 0); q.addColorStop(0, "#ffd98a"); q.addColorStop(0.5, "#c88d35"); q.addColorStop(1, "#5e3a12"); g.fillStyle = q; g.beginPath(); g.moveTo(-0.26, -0.35); g.lineTo(0.26, -0.35); g.lineTo(0.2, 0.55); g.lineTo(-0.2, 0.55); g.fill(); box(g, "#7d5522", -0.32, 0.05, 0.12, 0.26); box(g, "#7d5522", 0.2, 0.15, 0.14, 0.2); oval(g, "#44392c", -0.33, 0.3, 0.2, 0.2);
    oval(g, "#f6f4ee", 0, -0.42, 0.58, 0.24); oval(g, "#c9ccd3", 0, -0.46, 0.46, 0.16); g.strokeStyle = "#fff"; g.lineWidth = 0.04; line(g, [0, -0.46], [0, -0.8]);
  },
  /* Three long wings of blue cells about a small body. */
  juno(g) {
    for (let i = 0; i < 3; i++) { g.save(); g.rotate((i * TAU) / 3); box(g, "#c9ced8", -0.03, -0.4, 0.06, 0.2); box(g, "#1d3f86", -0.16, -1.45, 0.32, 1.1); g.strokeStyle = "#8fb0e8"; g.lineWidth = 0.025; for (let j = 0; j < 5; j++) line(g, [-0.16, -0.5 - j * 0.2], [0.16, -0.5 - j * 0.2]); line(g, [0, -0.35], [0, -1.45]); g.restore(); }
    g.fillStyle = "#c79a4b"; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.cos((i * TAU) / 6) * 0.3, Math.sin((i * TAU) / 6) * 0.3); g.fill(); oval(g, "#f4f3ee", 0, 0, 0.2, 0.2); oval(g, "#c9ccd3", 0, 0, 0.06, 0.06);
  },
  /* A white shield turned to the Sun, and the craft in its shadow. */
  parker(g) {
    g.strokeStyle = "#aab2c2"; g.lineWidth = 0.05; line(g, [-0.18, -0.4], [-0.08, 0.1]); line(g, [0.18, -0.4], [0.08, 0.1]); box(g, "#cfd3dc", -0.14, -0.1, 0.28, 0.75); box(g, "#7f8798", -0.14, 0.18, 0.28, 0.1); box(g, "#24478f", -0.6, 0.12, 0.42, 0.14); box(g, "#24478f", 0.18, 0.12, 0.42, 0.14); g.strokeStyle = "#d8dce6"; g.lineWidth = 0.03; line(g, [-0.1, -0.3], [-0.8, -0.05]); line(g, [0.1, -0.3], [0.8, -0.05]); line(g, [0, 0.65], [0, 1.15]);
    oval(g, "#3c3a3a", 0, -0.44, 0.5, 0.15); oval(g, "#fffdf6", 0, -0.52, 0.5, 0.13);
  },
  /* A broad shade held toward the Sun, and a wing at each side. */
  messenger(g) {
    box(g, "#2b3f7c", -1.25, -0.02, 0.8, 0.26); box(g, "#2b3f7c", 0.45, -0.02, 0.8, 0.26); box(g, "#dfe4ee", -1.25, 0.08, 0.8, 0.05); box(g, "#dfe4ee", 0.45, 0.08, 0.8, 0.05); g.strokeStyle = "#b9bfcc"; g.lineWidth = 0.05; line(g, [-0.45, 0.11], [0.45, 0.11]); line(g, [0, 0.4], [0, 1.2]); box(g, "#8c93a4", -0.28, -0.15, 0.56, 0.6); g.fillStyle = "#f4efe2"; g.beginPath(); g.moveTo(-0.5, -0.42); g.quadraticCurveTo(0, -0.62, 0.5, -0.42); g.lineTo(0.42, 0.02); g.quadraticCurveTo(0, -0.14, -0.42, 0.02); g.fill();
  },
  /* Two very long wings of cells about a slim body, with a dish. */
  clipper(g) {
    for (const s of [-1, 1]) { box(g, "#1d3f86", s > 0 ? 0.3 : -2.05, -0.14, 1.75, 0.5); g.strokeStyle = "#8fb0e8"; g.lineWidth = 0.022; for (let i = 0; i <= 5; i++) line(g, [s * (0.3 + i * 0.35), -0.14], [s * (0.3 + i * 0.35), 0.36]); line(g, [s * 0.3, 0.11], [s * 2.05, 0.11]); } g.strokeStyle = "#b9bfcc"; g.lineWidth = 0.05; line(g, [-0.3, 0.11], [0.3, 0.11]); box(g, "#d9b25e", -0.18, -0.2, 0.36, 0.9); box(g, "#8c6428", 0.04, -0.2, 0.14, 0.9); oval(g, "#f7f6f2", 0, -0.32, 0.44, 0.17); oval(g, "#cfd3dc", 0, -0.36, 0.34, 0.1);
  },
  /* A large dish, a long arm, and a short one with a small box. */
  voyager(g) {
    g.strokeStyle = "#c2c8d6"; g.lineWidth = 0.04; line(g, [0.1, 0.05], [1.9, 0.5]); line(g, [-0.1, 0.05], [-1, 0.35]); line(g, [0, 0.1], [-0.7, 1.2]); line(g, [0, 0.1], [0.7, 1.2]); box(g, "#3a3f4c", -1.2, 0.26, 0.3, 0.2); box(g, "#54493a", -0.98, 0.42, 0.14, 0.3); g.fillStyle = "#8e7a52"; g.beginPath(); g.moveTo(-0.36, 0); g.lineTo(0.36, 0); g.lineTo(0.28, 0.24); g.lineTo(-0.28, 0.24); g.fill(); oval(g, "#c1a04c", 0.1, 0.13, 0.07, 0.07);
    oval(g, "#f7f6f2", 0, -0.12, 0.72, 0.26); oval(g, "#cfd3dc", 0, -0.17, 0.58, 0.17); g.strokeStyle = "#fff"; g.lineWidth = 0.035; line(g, [-0.3, -0.18], [0, -0.55]); line(g, [0.3, -0.18], [0, -0.55]); oval(g, "#fff", 0, -0.55, 0.08, 0.04);
  },
  /* A three-sided body of gold foil under a dish, and one dark finned rod. */
  horizons(g) {
    g.fillStyle = "#2e2a28"; g.fillRect(0.3, 0.02, 0.75, 0.2); g.fillStyle = "#575049"; for (let i = 0; i < 5; i++) g.fillRect(0.4 + i * 0.13, -0.06, 0.04, 0.36); const q = g.createLinearGradient(-0.5, 0, 0.5, 0); q.addColorStop(0, "#f0c878"); q.addColorStop(1, "#7a5420"); g.fillStyle = q; g.beginPath(); g.moveTo(-0.62, 0.5); g.lineTo(0.45, 0.42); g.lineTo(0.35, -0.12); g.lineTo(-0.35, -0.12); g.fill(); oval(g, "#f7f6f2", -0.02, -0.26, 0.62, 0.22); oval(g, "#cfd3dc", -0.02, -0.3, 0.5, 0.14); g.strokeStyle = "#fff"; g.lineWidth = 0.035; line(g, [-0.02, -0.3], [-0.02, -0.7]);
  },
  /* A box with two wings and a dish: it looks through cloud by radar. */
  magellan(g) {
    g.strokeStyle = "#b9bfcc"; g.lineWidth = 0.05; line(g, [-0.5, 0.2], [0.5, 0.2]); box(g, "#1d3f86", -1.35, -0.05, 0.75, 0.5); box(g, "#1d3f86", 0.6, -0.05, 0.75, 0.5); g.strokeStyle = "#86a8e4"; g.lineWidth = 0.025; for (const x of [-1.35, 0.6]) for (let i = 1; i < 4; i++) line(g, [x + i * 0.19, -0.05], [x + i * 0.19, 0.45]); box(g, "#c8ccd6", -0.22, -0.1, 0.44, 0.8); box(g, "#8c6428", -0.22, 0.4, 0.44, 0.3); oval(g, "#f7f6f2", 0, -0.24, 0.66, 0.24); oval(g, "#cfd3dc", 0, -0.29, 0.52, 0.15);
  },
  /* The station: a long truss, eight wings of cells, and its rooms. */
  station(g) {
    g.strokeStyle = "#c8cdd8"; g.lineWidth = 0.07; line(g, [-1.4, 0], [1.4, 0]); for (const x of [-1.32, -0.95, 0.95, 1.32]) for (const s of [-1, 1]) { box(g, "#b98a3c", x - 0.13, s > 0 ? 0.08 : -0.82, 0.26, 0.74); g.strokeStyle = "#f2d592"; g.lineWidth = 0.02; for (let i = 1; i < 5; i++) line(g, [x - 0.13, s * (0.08 + i * 0.15)], [x + 0.13, s * (0.08 + i * 0.15)]); } box(g, "#f1f2f5", -0.13, -0.5, 0.26, 1.05); box(g, "#d3d7e0", -0.4, -0.38, 0.8, 0.2); box(g, "#d3d7e0", -0.3, 0.2, 0.6, 0.16); box(g, "#eef0f4", 0.4, -0.3, 0.2, 0.06); box(g, "#dfe3ea", -0.62, 0.02, 0.24, 0.3);
  },
  /* A box, one broad panel, and a dish on an arm. */
  mapper(g) {
    g.strokeStyle = "#b9bfcc"; g.lineWidth = 0.05; line(g, [0.2, -0.1], [0.5, -0.2]); line(g, [-0.1, 0.4], [-0.45, 0.85]); box(g, "#1d3f86", 0.45, -0.62, 0.85, 0.85); g.strokeStyle = "#86a8e4"; g.lineWidth = 0.025; for (let i = 1; i < 4; i++) { line(g, [0.45 + i * 0.21, -0.62], [0.45 + i * 0.21, 0.23]); line(g, [0.45, -0.62 + i * 0.21], [1.3, -0.62 + i * 0.21]); }
    box(g, "#d9b25e", -0.25, -0.45, 0.5, 0.85); box(g, "#8c6428", 0.05, -0.45, 0.2, 0.85); box(g, "#3a3f4c", -0.18, -0.62, 0.16, 0.2); oval(g, "#f4f3ee", -0.52, 0.92, 0.3, 0.14, 0.7);
  },
};
/* A craft goes its way as its line is typed, a trail behind it, and after the
   line comes round again now and then. `way(t)` is where it is. With `cross`
   it passes under what is drawn between "through" and "front" from there on. */
export function craft(way, { cross = 2, of = "cassini", size = 0.115, trail = "255,226,166", lap = 15, still = 0.5 } = {}) {
  return (g, k, layer) => {
    const below = layer === "through"; let t = k.p, a = 1; if (k.still) t = still; else if (k.gone > 0) { t = (Math.max(0, k.t - k.whole) / lap) % 1; a = smooth(0, 0.1, t) * (1 - smooth(0.9, 1, t)); }
    if (k.gone > 0 && k.gone < 0.2 && !k.still) { t = 1; a = 1 - k.gone * 5; }
    const from = below ? cross : 0, to = below ? t : Math.min(t, cross);
    if (to > from) { g.lineWidth = Math.max(k.unit, 0.011); g.lineCap = "round"; const n = 26, tail = 0.34; for (let j = 0; j < n; j++) { const a0 = t - tail * (1 - j / n), a1 = t - tail * (1 - (j + 1) / n); if (a1 <= from || a0 >= to || a0 < 0) continue; g.strokeStyle = `rgba(${trail},${(k.hazy ? 0.3 : 0.75) * a * (j / n) ** 1.6})`; line(g, way(a0), way(a1)); } }
    if (t > cross !== below) return; const [x, y] = way(t), [x2, y2] = way(t + 0.01), s = Math.max(9 * k.unit, size); g.save(); g.translate(x, y); g.rotate(Math.atan2(y2 - y, x2 - x) - Math.PI / 2); g.scale(s, s); g.globalAlpha = a * (k.hazy ? 0.5 : 1); CRAFT[of](g); g.restore(); g.globalAlpha = 1;
  };
}
/* Small clouds that go round: [height, width, thickness, light or dark]. */
export function ovals(list, { line: at, tilt = 0, flat = 1, turn = 0.05, light = "255,248,228", dark = "126,86,48" }) {
  const S = Math.sin(tilt), C = Math.cos(tilt), all = list.map((v, i) => [...v, i * 2.4]);
  return { line: at, draw(g, t, a) {
    for (const [s, wide, tall, bright, from] of all) {
      const lon = (from + t * turn * (1 + 0.25 * Math.cos(s * 6))) % TAU, cl = Math.sqrt(1 - s * s), x = cl * Math.sin(lon), b = cl * Math.cos(lon), z = b * C + s * flat * S; if (z < 0.15) continue; const y = -(s * flat * C - b * S), lit = clamp(x * SUN[0] + b * SUN[1] + s * SUN[2]) * smooth(0.15, 0.5, z) * a * 0.5; if (lit < 0.02) continue;
      g.save(); g.translate(x, y); g.rotate(-Math.atan2(x * S, 1)); g.scale(wide * Math.max(0.25, Math.cos(lon)), tall); g.fillStyle = `rgba(${bright > 0 ? light : dark},${lit * 0.5})`; g.beginPath(); g.arc(0, 0, 1.5, 0, TAU); g.fill(); g.fillStyle = `rgba(${bright > 0 ? light : dark},${lit})`; g.beginPath(); g.arc(0, 0, 0.9, 0, TAU); g.fill(); g.restore();
    }
  } };
}
/* A fan of fine ice from a moon's south, widest and faintest far out. */
export function spray(g, { t, r, layer }) {
  if (layer !== "back") return; const a = g.globalAlpha;
  for (let j = 0; j < 7; j++) { const lean = (j - 3) * 0.15, x0 = (j - 3) * 0.075, len = 0.95 + 0.4 * noise(j * 3.1, t * 0.25, 4), q = g.createRadialGradient(0, -0.5, 0, 0, -0.5, 1); q.addColorStop(0, "rgba(214,236,255,.3)"); q.addColorStop(0.5, "rgba(190,220,255,.1)"); q.addColorStop(1, "rgba(180,210,255,0)"); g.save(); g.translate(x0 + Math.sin(lean) * len * 0.5, 0.93 + len * 0.5); g.rotate(-lean); g.scale(0.186, len * 0.5); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); }
  if (r > 12) for (let n = 0; n < 40; n++) { const v = rng(n * 13 + 5), j = v() - 0.5, k = (v() + t * (0.07 + 0.05 * v())) % 1, s = 0.022 * (0.6 + v()); g.globalAlpha = a * (1 - k) * 0.8 * smooth(0, 0.08, k); g.fillStyle = "#eaf5ff"; g.fillRect(j * 0.7 * (1 + k * 1.7), 0.88 + k * 1.3, s, s); }
  g.globalAlpha = a;
}
/* Our Earth, seen over Africa: [latitude, longitude, half height, half width]
   of its lands, their coasts torn by chance. */
const LANDS = [[17, 5, 17, 21], [4, 22, 17, 17], [-16, 24, 18, 11], [-20, 47, 6, 2.6], [24, 45, 10, 9], [51, 12, 9, 15], [63, 22, 9, 11], [55, 55, 18, 26], [32, 58, 10, 13], [21, 77, 12, 8], [54, -3, 4, 3], [72, -41, 10, 13], [-9, -52, 17, 14]];
export const EARTH = {
  air: [120, 180, 255, 0.7, 24], dusk: [0, 0, 0], skin(s) {
    const lat = (s.lat * 180) / Math.PI, lon = (s.lon * 180) / Math.PI + 14, rag = (fbm(s.x * 7, s.a * 7, s.b * 7, 4) - 0.5) * 0.9, k = [28, 74, 134]; let land = 0; for (const [a, b, h, w] of LANDS) land = Math.max(land, 1 - smooth(0.92, 1.04, Math.hypot((lat - a) / h, ((lon - b) * Math.cos(s.lat)) / (w * Math.cos((a * Math.PI) / 180))) + rag * 0.5));
    const dry = Math.exp(-(((lat - 23) / 10) ** 2)) * smooth(-20, -8, lon), to = [66 + 128 * dry, 104 + 54 * dry, 52 + 46 * dry], ice = Math.max(smooth(-66, -70, lat + rag * 10), smooth(74, 80, lat + rag * 10)), sky = smooth(0.52, 0.72, fbm(s.x * 3 + 4, s.a * 7 + 2, s.b * 3, 5)) * 0.85;
    for (let i = 0; i < 3; i++) { k[i] += (to[i] - k[i]) * land; k[i] += (240 - k[i]) * ice; k[i] += (246 - k[i]) * sky; } return k;
  },
};
export function earth(g, x, y, r, k) { const c = k.earth; if (!c) return; const s = (r * 1.22 * c.width) / (c.width / 2 - 2); g.drawImage(c, x - s / 2, y - s / 2, s, s); }
/* A moon in one flat tone, for a picture where it is a few dots wide. */
export function smallMoon(g, x, y, r) { const q = g.createRadialGradient(x - r * 0.4, y - r * 0.35, r * 0.1, x, y, r); q.addColorStop(0, "#e2e0da"); q.addColorStop(0.7, "#a5a39f"); q.addColorStop(1, "#3c3d44"); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
/* Chance, the same each time: strew(seed)(i, j) is the j-th number of the i-th
   thing. A fixed step for each would put them in rows. */
export const strew = (seed) => { const r = rng(seed), all = Array.from({ length: 1200 }, () => r()); return (i, j = 0) => all[(i * 4 + j) % 1200]; };
/* A round window beside the ball, for a thing seen near: draw(g, k) fills a
   circle of 1. It stays while its line is typed, or for good with `stay`. */
export const pane = (draw, { stay = false, rim = "rgba(226,230,242,.75)" } = {}) => (g, k) => {
  const a = stay ? smooth(0, 0.12, k.p) * (k.hazy ? 0.55 : 1) : brief(k); if (a <= 0) return; const r = Math.min(k.w * 0.13, k.h * 0.19), x = k.wide ? k.w * 0.15 : k.w * 0.2, y = k.wide ? k.h * 0.32 : k.h * 0.2;
  g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(r, r); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.save(); g.clip(); draw(g, k, a); g.restore(); g.globalAlpha = a; g.strokeStyle = rim; g.lineWidth = 2 / r; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.stroke(); g.restore();
};
/* Two balls side by side at one scale: [colors, width] against another. */
export const pairOf = (one, two) => (g, k) => {
  const a = brief(k); if (a <= 0) return; const r = Math.min(k.w * 0.06, k.h * 0.09), x = k.wide ? k.w * 0.1 : k.w * 0.1, y = k.wide ? k.h * 0.27 : k.h * 0.14; g.globalAlpha = a; let X = x;
  for (const [c, w] of [one, two]) { const R = r * w; X += R; const q = g.createRadialGradient(X - R * 0.4, y - R * 0.35, R * 0.1, X, y, R); q.addColorStop(0, c[0]); q.addColorStop(0.65, c[1]); q.addColorStop(1, c[2]); g.fillStyle = q; g.beginPath(); g.arc(X, y, R, 0, TAU); g.fill(); X += R + r * 0.4; }
};
/* How strong a thing is that is shown only while its line is typed. */
export const brief = (k) => smooth(0, 0.08, k.p) * (1 - smooth(0.12, 0.7, k.gone)) * (k.hazy ? 0.5 : 1);
