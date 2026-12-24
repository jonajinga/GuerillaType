/* Mercury, for World by World: its story and what is drawn. */
import { fbm, mix, noise, smooth, TAU, craters, clamp } from "../worlds-art.js";
import { craft, brief, earth, strew } from "../worlds-pencil.js";
import { tale } from "../constellations-rules.js";

const chance = strew(53);
export const story = tale("mercury", `
  a Mercury is the smallest planet, and the nearest to the Sun.
  b It is a little more than a third as wide as Earth.
  c Its ground is gray and brown, and scarred by craters.
  d Bright rays are crushed rock, thrown far as a crater was made.
  e The Caloris basin is more than nine hundred miles across.
  f Tall cliffs rose as its inside cooled and shrank.
  g No planet is faster: it goes around the Sun in 88 days.
  h From one noon there to the next is 176 of our days.
  i Its days reach 800 degrees Fahrenheit, and its nights freeze.
  j Messenger, the first craft to circle it, did so for four years.
`, "The smallest planet, and the fastest.");

const LIT = [[0.42, -0.3, 0.03], [-0.5, 0.42, 0.024], [0.1, 0.66, 0.02], [-0.22, -0.62, 0.026]].map(([x, a, w]) => [x, a, Math.sqrt(1 - x * x - a * a), w]), CAL = [-0.28, 0.2, Math.sqrt(1 - 0.28 ** 2 - 0.2 ** 2)], HALF = 1550 / 2 / 2440;
const arc = (s, o) => Math.acos(clamp(s.x * o[0] + s.a * o[1] + s.b * o[2], -1, 1));
const ground = (n) => (s) => {
  const f = fbm(s.x * 4 + 9, s.a * 4, s.b * 4 + 3, 5), g = fbm(s.x * 2 + 1, s.a * 2 + 6, s.b * 2, 4); let k = n === 0 ? [150, 144, 138].map((v) => v * (0.86 + 0.28 * f)) : [mix(150, 122, smooth(0.45, 0.6, g)), mix(136, 116, smooth(0.45, 0.6, g)), mix(120, 112, smooth(0.45, 0.6, g))].map((v) => v * (0.8 + 0.42 * f));
  if (n > 2) { const d = arc(s, CAL) / HALF + (fbm(s.x * 8, s.a * 8 + 2, s.b * 8, 4) - 0.5) * 0.5, w = (1 - smooth(0.8, 1.06, d)) * 0.6; k = [mix(k[0], 186 * (0.86 + 0.28 * f), w), mix(k[1], 164 * (0.86 + 0.28 * f), w), mix(k[2], 132 * (0.86 + 0.28 * f), w)]; const rim = Math.exp(-(((d - 1.03) / 0.06) ** 2)) * 0.34 * noise(s.x * 16, s.a * 16, 3); k = k.map((v) => v * (1 - rim)); }
  if (n > 1) { let w = 0; for (const [i, o] of LIT.entries()) { const d = arc(s, o); if (d > 1) continue; const a = Math.atan2(s.a - o[1], s.x - o[0]), r = noise(Math.cos(a) * 7 + i * 9, Math.sin(a) * 7, 4) * 0.55 + noise(Math.cos(a) * 21, Math.sin(a) * 21, i) * 0.45; w = Math.max(w, smooth(0.5, 0.68, r) * (1 - smooth(0.08, (i ? 0.34 : 0.7) + 0.3 * noise(i, a * 2, 1), d)) * (i ? 0.3 : 0.5), (1 - smooth(o[3] * 1.2, o[3] * 2.6, d)) * 0.8); } k = k.map((v, j) => mix(v, [232, 228, 222][j], w)); }
  if (n > 3) for (const [x0, off, bend] of [[0.36, 0.05, 0.12], [-0.02, -0.42, -0.1]]) { const v = s.x - x0 - bend * (s.a - off) ** 2 * 3 - 0.02 * Math.sin(s.a * 9 + off * 9) - 0.05 * (noise(s.a * 22, 5, off) - 0.5), w = 1 - smooth(0.3, 0.5, Math.abs(s.a + 0.12 - off)); k = k.map((q) => q * (1 - 0.42 * w * Math.exp(-(((v - 0.012) / 0.012) ** 2))) + 26 * w * Math.exp(-(((v + 0.008) / 0.008) ** 2))); }
  return k;
};
function pair(g, k) { const a = brief(k); if (a <= 0) return; const r = Math.min(k.w * 0.075, k.h * 0.1), x = k.wide ? k.w * 0.14 : k.w * 0.15, y = k.wide ? k.h * 0.27 : k.h * 0.16; g.globalAlpha = a; earth(g, x, y, r, k); const q = g.createRadialGradient(x + r * 1.55, y - r * 0.12, 0, x + r * 1.68, y, r * 0.383); q.addColorStop(0, "#cfc4b6"); q.addColorStop(0.7, "#8f857a"); q.addColorStop(1, "#2c2826"); g.fillStyle = q; g.beginPath(); g.arc(x + r * 1.68, y, r * 0.383, 0, TAU); g.fill(); }
/* Its lap and ours, side by side: four of its years are nearly one of ours. */
function laps(g, k) {
  const a = brief(k); if (a <= 0) return; const r = Math.min(k.w * 0.1, k.h * 0.15), x = k.wide ? k.w * 0.15 : k.w * 0.17, y = k.wide ? k.h * 0.28 : k.h * 0.16, t = k.p * TAU; g.save(); g.translate(x, y); g.globalAlpha = a; g.lineWidth = 1.5; for (const [d, s, c, z] of [[0.39, 365 / 88, "#d8c4a4", 0.07], [1, 1, "#7fb4ff", 0.09]]) { g.strokeStyle = "rgba(176,192,232,.4)"; g.beginPath(); g.arc(0, 0, r * d, 0, TAU); g.stroke(); const u = -t * s; g.strokeStyle = c; g.beginPath(); g.arc(0, 0, r * d, u, u + 0.9 * Math.min(1, k.p * 3)); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(Math.cos(u) * r * d, Math.sin(u) * r * d, r * z, 0, TAU); g.fill(); } const q = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.2); q.addColorStop(0, "#fff3cc"); q.addColorStop(0.5, "#ffcf6e"); q.addColorStop(1, "rgba(255,190,90,0)"); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r * 0.2, 0, TAU); g.fill(); g.restore();
}
/* The Sun over its ground, from one noon to the next. */
function noon(g, k) {
  const a = brief(k); if (a <= 0) return; const r = Math.min(k.w * 0.13, k.h * 0.19), x = k.wide ? k.w * 0.15 : k.w * 0.2, y = k.wide ? k.h * 0.32 : k.h * 0.2; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(r, r); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.save(); g.clip(); g.fillStyle = "#05070f"; g.fillRect(-1, -1, 2, 2); g.fillStyle = "#c9d3ee"; for (let i = 0; i < 26; i++) g.fillRect(chance(i) * 2 - 1, chance(i, 1) * 1.4 - 1, 0.014, 0.014);
  const u = k.p * TAU - Math.PI / 2, X = Math.cos(u) * 0.86, Y = 0.5 + Math.sin(u) * 1.05, q = g.createRadialGradient(X, Y, 0, X, Y, 0.34); q.addColorStop(0, "#fffbe8"); q.addColorStop(0.55, "#fff0c0"); q.addColorStop(0.62, "rgba(255,220,150,.4)"); q.addColorStop(1, "rgba(255,210,140,0)"); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); const v = Math.round(mix(24, 142, 1 - smooth(0.2, 0.62, Y))); g.fillStyle = `rgb(${v},${Math.round(v * 0.93)},${Math.round(v * 0.86)})`; g.beginPath(); g.moveTo(-1, 0.5); g.quadraticCurveTo(-0.6, 0.38, -0.2, 0.48); g.quadraticCurveTo(0.4, 0.36, 1, 0.5); g.lineTo(1, 1); g.lineTo(-1, 1); g.fill(); g.restore(); g.strokeStyle = "rgba(220,220,230,.75)"; g.lineWidth = 2 / r; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.stroke(); g.restore();
}
/* Heat on the side toward the Sun, and cold on the other. */
function heat(g) { const q = g.createLinearGradient(-0.9, -0.4, 0.95, 0.45); q.addColorStop(0, "rgba(255,120,40,.62)"); q.addColorStop(0.45, "rgba(255,120,40,.2)"); q.addColorStop(0.6, "rgba(60,110,220,0)"); q.addColorStop(0.8, "rgba(70,120,240,.34)"); q.addColorStop(1, "rgba(90,140,255,.5)"); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 0.995, 0, TAU); g.fill(); }
const HOLES = craters(91, 190, { most: 0.07 }), way = (t) => [0.3 * Math.sin((t - 0.5) * 3.2) - 0.1, -1.6 + 3.2 * t];
export const scene = {
  tilt: 0.05, roll: 0, big: [0.35, 0.3], seed: 14,
  look: (n) => ({ skin: ground(n), rough: 0.08, dusk: [0, 0.02, 0.03], holes: n === 0 ? [] : [...HOLES, ...LIT.slice(0, n > 1 ? 4 : 0)] }),
  things: [{ skin: 0 }, { draw: pair, layer: "top" }, { skin: 1, sweep: "all" }, { skin: 2, sweep: "spot", at: [0.42, 0.3], reach: 1.9 }, { skin: 3, sweep: "spot", at: [-0.28, -0.2], reach: 0.5 }, { skin: 4, sweep: "all" }, { draw: laps, layer: "top" }, { draw: noon, layer: "top" }, { plate: heat, reach: 1, brief: true }, { draw: craft(way, { of: "messenger", size: 0.15, trail: "255,226,190" }) }],
  earth: true,
};
