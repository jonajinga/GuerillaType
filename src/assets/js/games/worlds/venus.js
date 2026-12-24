/* Venus, for World by World: its story and what is drawn. Its ground is shown
   in the orange that radar maps are given; nobody has seen it whole by eye. */
import { fbm, mix, noise, smooth, TAU, craters, clamp } from "../worlds-art.js";
import { craft, brief, earth, strew } from "../worlds-pencil.js";
import { tale } from "../constellations-rules.js";

const chance = strew(19);
export const story = tale("venus", `
  a Venus is nearly as wide as Earth.
  b After the Moon, it is the brightest thing in our night sky.
  c Clouds of acid cover it and hide its ground from view.
  d Under them is the hottest planet, where lead would melt.
  e The air at its ground presses over ninety times as hard as ours.
  f It spins backward, so there the Sun rises in the west.
  g One turn takes longer than one trip around the Sun.
  h It has phases, as our Moon has: full, half, and thin.
  i Beneath the clouds are mountains and many volcanoes.
  j Magellan mapped that hidden ground by radar.
`, "Our nearest neighbor among the planets, under its clouds.");

const cloud = (n) => (s) => { if (n === 0) return [232, 214, 178]; const lean = Math.abs(s.a) * 0.9 - s.lon * 0.12, f = fbm(s.x * 2 + 3, lean * 7, s.b * 2, 5), g = fbm(s.x * 5 + f * 3, lean * 15, s.b * 5 + 1, 4), v = 0.86 + 0.3 * (f - 0.2) * 0.8 + 0.12 * (g - 0.5); return [246 * v, 226 * v, 184 * v * (0.94 + 0.1 * g)]; };
const PEAKS = [[-0.42, 0.36, 0.11], [0.1, -0.32, 0.085], [0.42, 0.22, 0.07], [-0.12, 0.02, 0.05], [-0.5, -0.28, 0.06], [0.22, 0.6, 0.06]].map(([x, a, w]) => [x, a, Math.sqrt(1 - x * x - a * a), w]);
const under = (s) => {
  const f = fbm(s.x * 3 + 8, s.a * 3, s.b * 3, 6), g = fbm(s.x * 9, s.a * 9 + 2, s.b * 9, 4), high = smooth(0.52, 0.64, f), crack = Math.exp(-(((fbm(s.x * 4, s.a * 4 + 9, s.b * 4, 4) - 0.5) / 0.012) ** 2)); let k = [mix(168, 244, high) * (0.7 + 0.6 * g), mix(84, 168, high) * (0.66 + 0.66 * g), mix(30, 76, high) * (0.66 + 0.66 * g)]; k = [mix(k[0], 255, crack * 0.35), mix(k[1], 198, crack * 0.35), mix(k[2], 104, crack * 0.35)];
  for (const o of PEAKS) { const d = Math.acos(clamp(s.x * o[0] + s.a * o[1] + s.b * o[2], -1, 1)) / o[3]; if (d > 2) continue; const side = clamp((-(s.x - o[0]) * 0.7 + (s.a - o[1]) * 0.6) / o[3], -1, 1) * (1 - smooth(0.7, 1.4, d)), a = Math.atan2(s.a - o[1], s.x - o[0]), flow = smooth(0.52, 0.7, noise(Math.cos(a) * 5 + o[0] * 9, Math.sin(a) * 5, 2)) * (1 - smooth(0.4, 2, d)); k = k.map((v, i) => mix(v * (1 + 0.5 * side), [255, 206, 120][i], flow * 0.45)); if (d < 0.16) k = k.map((v) => v * 0.45); }
  return k;
};
/* Earth and Venus side by side at one scale. */
function pair(g, k) { const a = brief(k); if (a <= 0) return; const r = Math.min(k.w * 0.062, k.h * 0.09), x = k.wide ? k.w * 0.1 : k.w * 0.1, y = k.wide ? k.h * 0.27 : k.h * 0.14, X = x + r * 2.3; g.globalAlpha = a; earth(g, x, y, r, k); const q = g.createRadialGradient(X - r * 0.4, y - r * 0.35, r * 0.2, X, y, r * 0.95); q.addColorStop(0, "#fbe9c0"); q.addColorStop(0.65, "#d6bd8c"); q.addColorStop(1, "#2a2218"); g.fillStyle = q; g.beginPath(); g.arc(X, y, r * 0.95, 0, TAU); g.fill(); }
/* The evening sky from here: a low glow, hills, and one bright point. */
const window_ = (g, k, draw) => { const a = brief(k); if (a <= 0) return; const r = Math.min(k.w * 0.13, k.h * 0.19), x = k.wide ? k.w * 0.15 : k.w * 0.2, y = k.wide ? k.h * 0.32 : k.h * 0.2; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(r, r); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.save(); g.clip(); draw(a); g.restore(); g.globalAlpha = a; g.strokeStyle = "rgba(232,220,196,.75)"; g.lineWidth = 2 / r; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.stroke(); g.restore(); };
function evening(g, k) {
  window_(g, k, (a) => { const q = g.createLinearGradient(0, -1, 0, 0.7); q.addColorStop(0, "#0d1432"); q.addColorStop(0.6, "#3b3f6b"); q.addColorStop(1, "#c98a62"); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.fillStyle = "#dfe6fa"; for (let i = 0; i < 12; i++) g.fillRect(chance(i) * 1.8 - 0.9, chance(i, 1) - 1, 0.016, 0.016); const up = smooth(0, 0.7, k.p), e = g.createRadialGradient(0.2, -0.12, 0, 0.2, -0.12, 0.3); e.addColorStop(0, "#fffdf2"); e.addColorStop(0.13, "#fff6d8"); e.addColorStop(0.2, "rgba(255,240,200,.3)"); e.addColorStop(1, "rgba(255,240,200,0)"); g.globalAlpha = a * up; g.fillStyle = e; g.fillRect(-1, -1, 2, 2); g.globalAlpha = a; g.fillStyle = "#10142a"; g.beginPath(); g.moveTo(-1, 0.62); g.quadraticCurveTo(-0.5, 0.36, 0, 0.6); g.quadraticCurveTo(0.5, 0.42, 1, 0.66); g.lineTo(1, 1); g.lineTo(-1, 1); g.fill(); });
}
/* Its own ground, under a heavy sky. */
function floor(g, k) {
  window_(g, k, () => { const q = g.createLinearGradient(0, -1, 0, 0.5); q.addColorStop(0, "#7a4a14"); q.addColorStop(1, "#e8a83e"); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); const h = smooth(0, 1, k.p); for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(96,54,14,${0.2 * h})`; g.fillRect(-1, -1 + i * 0.05, 2, 0.35 + h * (0.12 * i)); } g.fillStyle = "#7c4614"; g.beginPath(); g.moveTo(-1, 0.4); g.quadraticCurveTo(-0.4, 0.14, 0, 0.36); g.quadraticCurveTo(0.5, 0.2, 1, 0.4); g.lineTo(1, 1); g.lineTo(-1, 1); g.fill(); g.fillStyle = "#4e2a0c"; for (let i = 0; i < 16; i++) { const y = 0.45 + chance(i, 1) * 0.5, w = 0.1 + 0.2 * (y - 0.4); g.beginPath(); g.ellipse(chance(i) * 2 - 1, y, w, w * 0.22, 0, 0, TAU); g.fill(); } });
}
/* The weight of its air: arrows of light pressing in from all round. */
function press(g, k) { const a = brief(k); if (a <= 0) return; const e = smooth(0, 1, k.p); g.lineCap = "round"; g.strokeStyle = "#ffe6b0"; g.lineWidth = Math.max(k.unit * 1.5, 0.014); for (let i = 0; i < 24; i++) { const w = (i / 24) * TAU, d = 1.42 - 0.24 * e, l = 0.06 + 0.12 * e, c = Math.cos(w), q = Math.sin(w), t = 0.035 + 0.02 * e; g.globalAlpha = a * (0.35 + 0.5 * e); g.beginPath(); g.moveTo(c * (d + l), q * (d + l)); g.lineTo(c * d, q * d); g.moveTo(c * (d + t) - q * t, q * (d + t) + c * t); g.lineTo(c * d, q * d); g.lineTo(c * (d + t) + q * t, q * (d + t) - c * t); g.stroke(); } }
/* Which way it turns: a bead against the way of the others. */
function turn(g, k) { const a = smooth(0, 0.12, k.p) * (1 - smooth(0.2, 0.8, k.gone)) * (k.hazy ? 0.5 : 1); if (a <= 0) return; const r = 1.1, B = 0.2, w = Math.PI * 0.95 - (k.p * Math.PI * 0.9); g.lineCap = "round"; g.lineWidth = Math.max(k.unit * 1.4, 0.012); g.strokeStyle = "#cfe0ff"; for (let i = 0; i < 30; i++) { const x = w + (i / 30) * 1.4; if (x > Math.PI * 0.98) break; g.globalAlpha = a * (1 - i / 30); g.beginPath(); g.ellipse(0, 0, r, r * B, 0, x, x + 0.06); g.stroke(); } g.globalAlpha = a; g.fillStyle = "#fff"; g.beginPath(); g.arc(Math.cos(w) * r, Math.sin(w) * r * B, 0.026, 0, TAU); g.fill(); }
/* Its day against its year: two bars, 243 of our days and 225. */
function bars(g, k) { const a = brief(k); if (a <= 0) return; const W = k.w * (k.wide ? 0.24 : 0.5), x = k.wide ? k.w * 0.05 : k.w * 0.06, y = k.wide ? k.h * 0.2 : k.h * 0.08, h = Math.max(5, k.h * 0.016), n = 243 * Math.min(1, k.p * 1.05); g.globalAlpha = a; for (const [i, days, c] of [[0, 243, "#ffd98e"], [1, 225, "#8fb8ff"]]) { const Y = y + i * h * 3.4; g.fillStyle = "rgba(150,170,220,.2)"; g.fillRect(x + h * 3, Y, W * (days / 243), h); g.fillStyle = c; g.fillRect(x + h * 3, Y, W * (Math.min(n, days) / 243), h); if (i) { g.beginPath(); g.arc(x + h, Y + h / 2, h * 0.5, 0, TAU); g.fillStyle = "#ffd36e"; g.fill(); g.strokeStyle = c; g.lineWidth = 1.5; g.beginPath(); g.arc(x + h, Y + h / 2, h * 1.05, 0, TAU); g.stroke(); } else { g.fillStyle = "#e9d6ae"; g.beginPath(); g.arc(x + h, Y + h / 2, h, 0, TAU); g.fill(); g.strokeStyle = "#7a6a48"; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x + h, Y + h / 2, h, h * 0.35, 0, 0, Math.PI); g.stroke(); } } }
/* Five phases, small when full and far, large when thin and near. */
function phases(g, k) {
  const a = brief(k); if (a <= 0) return; const R0 = Math.min(k.w * 0.03, k.h * 0.045); let x = k.wide ? k.w * 0.05 : k.w * 0.05; const y = k.wide ? k.h * 0.17 : k.h * 0.11;
  for (let i = 0; i < 5; i++) { const s = R0 * [0.55, 0.65, 0.85, 1.2, 1.6][i], lit = [1, 0.8, 0.5, 0.22, 0.08][i], u = smooth(i * 0.17, i * 0.17 + 0.25, k.p); x += s; g.globalAlpha = a * u; g.fillStyle = "#2a2a34"; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); g.fillStyle = "#fbeec8"; g.beginPath(); g.arc(x, y, s, -Math.PI / 2, Math.PI / 2, true); const b = (1 - 2 * lit) * s; g.ellipse(x, y, Math.abs(b), s, 0, Math.PI / 2, -Math.PI / 2, b < 0); g.fill(); x += s + R0 * 0.7; }
}
const way = (t) => [0.28 * Math.sin((t - 0.5) * 3) + 0.1, -1.6 + 3.2 * t];
export const scene = {
  tilt: 0.03, roll: 0.05, big: [0.35, 0.3], seed: 61, earth: true,
  look: (n) => (n < 2 ? { skin: cloud(n), dusk: [0, 0.06, 0.14], air: [250, 232, 190, 0.5, 20] } : { skin: under, rough: 0.07, dusk: [0, 0.1, 0.1], air: [255, 190, 90, 0.35, 22], holes: craters(55, 16, { most: 0.035 }) }),
  things: [{ skin: 0, draw: pair, layer: "top" }, { draw: evening, layer: "top" }, { skin: 1, sweep: "pole" }, { draw: floor, layer: "top" }, { draw: press }, { draw: turn }, { draw: bars, layer: "top" }, { draw: phases, layer: "top" }, { skin: 2, sweep: "spot", at: [-0.15, -0.05], reach: 1.3 }, { draw: craft(way, { of: "magellan", size: 0.15, trail: "255,226,190" }) }],
};
