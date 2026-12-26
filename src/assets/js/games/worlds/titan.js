/* Titan, for World by World: its story and what is drawn. */
import { fbm, mix, noise, smooth, TAU } from "../worlds-art.js";
import { brief, pane, pairOf, strew } from "../worlds-pencil.js";
import { scene as saturn } from "./saturn.js";
import { tale } from "../constellations-rules.js";

const chance = strew(58);
export const story = tale("titan", `
  a Titan is Saturn's largest moon, and wider than Mercury.
  b A golden haze hides its ground from view.
  c No other moon has thick air, and Titan's is thicker than ours.
  d Dark dunes stretch around its middle.
  e Rain falls there, but it is methane, not water.
  f It fills rivers, lakes, and seas.
  g It is so cold that ice there is as hard as rock.
  h Far below the ground there may be a sea, or only slush.
  i In 2005 the Huygens probe came down through its air.
  j Its year is as long as Saturn's: 29 of ours.
`, "The moon with weather.");

/* Under the haze: pale highlands, dark dunes at the middle, and the seas of
   the far north. */
const under = (s) => { const f = fbm(s.x * 3 + 1, s.a * 3 + 6, s.b * 3 + 2, 6), low = Math.exp(-((s.a / 0.3) ** 2)) * smooth(0.44, 0.54, f), g = 0.86 + 0.28 * fbm(s.x * 9, s.a * 9, s.b * 9, 4), rows = 1 - 0.16 * low * (0.5 + 0.5 * Math.sin((s.a + 0.05 * noise(s.x * 7, s.a * 5, 1)) * 150)); const k = [mix(208, 112, low), mix(150, 70, low), mix(84, 38, low)].map((v) => v * g * rows); return k; };
const lakes = (s) => { const w = smooth(0.62, 0.68, s.a + 0.02) * smooth(0.52, 0.56, fbm(s.x * 6 + 4, s.a * 6, s.b * 6, 5)); const r = Math.exp(-(((fbm(s.x * 5 + 9, s.a * 5, s.b * 5, 4) - 0.5) / 0.012) ** 2)) * smooth(0.35, 0.6, s.a) * 0.7, k = under(s), t = Math.max(w, r); return [mix(k[0], 18, t), mix(k[1], 30, t), mix(k[2], 44, t)]; };
const haze = (n) => (s) => { const w = 0.93 + 0.1 * fbm(s.x * 2 + 5, s.a * 4 + 2, s.b * 2, 4), pole = smooth(0.6, 0.95, s.a) * 0.4; return n ? [mix(234, 200, pole) * w, mix(168, 140, pole) * w, mix(72, 90, pole) * w] : [186 * w, 160 * w, 126 * w]; };
/* Slow heavy drops over a still dark lake. */
const rain = pane((g, k) => { const q = g.createLinearGradient(0, -1, 0, 0.5); q.addColorStop(0, "#8a5a1c"); q.addColorStop(1, "#d99a3c"); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.fillStyle = "#5e3a14"; g.beginPath(); g.moveTo(-1, 0.42); g.quadraticCurveTo(-0.5, 0.12, -0.05, 0.38); g.quadraticCurveTo(0.5, 0.2, 1, 0.4); g.lineTo(1, 1); g.lineTo(-1, 1); g.fill(); g.fillStyle = "#22201f"; g.beginPath(); g.ellipse(0, 0.86, 1, 0.34, 0, 0, TAU); g.fill(); g.fillStyle = "rgba(120,80,30,.75)"; for (const [x, y, w] of [[-0.45, -0.68, 0.5], [0.2, -0.78, 0.6], [0.65, -0.62, 0.4]]) { g.beginPath(); g.ellipse(x, y, w, 0.16, 0, 0, TAU); g.fill(); } g.fillStyle = "#ffe0a0"; const n = 34 * smooth(0, 0.6, k.p); for (let i = 0; i < n; i++) { const y = ((chance(i, 1) + k.t * 0.12) % 1) * 1.4 - 0.6; g.beginPath(); g.ellipse(chance(i) * 2 - 1, y, 0.014, 0.026, 0, 0, TAU); g.fill(); } });
/* A shore of rounded stones of ice, and one that rings like rock. */
const stones = pane((g) => { const q = g.createLinearGradient(0, -1, 0, 0.1); q.addColorStop(0, "#a86a22"); q.addColorStop(1, "#e2a648"); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.fillStyle = "#8a551d"; g.fillRect(-1, -0.1, 2, 1.2); for (let i = 0; i < 40; i++) { const t = i / 40, y = -0.06 + t * 1.0, s = 0.03 + 0.14 * t * (0.5 + chance(i, 2) * 0.6), x = chance(i) * 2.2 - 1.1; g.fillStyle = "rgba(60,32,8,.6)"; g.beginPath(); g.ellipse(x + s * 0.15, y + s * 0.4, s * 1.05, s * 0.4, 0, 0, TAU); g.fill(); const e = g.createRadialGradient(x - s * 0.35, y - s * 0.3, 0, x, y, s); e.addColorStop(0, "#fbe6c0"); e.addColorStop(1, "#b98443"); g.fillStyle = e; g.beginPath(); g.ellipse(x, y, s, s * 0.62, 0, 0, TAU); g.fill(); } });
/* Its air against ours, drawn as deep as each goes, over balls of one size. */
function air(g, k) { const a = brief(k); if (a <= 0) return; const e = smooth(0, 0.9, k.p), q = g.createRadialGradient(0, 0, 0.98, 0, 0, 1.23); q.addColorStop(0, "rgba(255,190,96,.75)"); q.addColorStop(0.5, "rgba(236,170,110,.3)"); q.addColorStop(1, "rgba(180,150,220,0)"); g.globalAlpha = a * e; g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1.23, 0, TAU); g.fill(); }
function wedge(g, k) { const a = brief(k); if (a <= 0) return; const wide = (TAU / 6.5) * smooth(0, 0.7, k.p), from = -0.45 - wide / 2; g.save(); g.globalAlpha = a; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 0.99, from, from + wide); g.closePath(); g.clip(); for (const [r, c] of [[1, "#e8e2d2"], [0.975, "#3f93cc"], [0.86, "#bcd0dd"], [0.777, "#7c6654"]]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); } g.restore(); }
/* The probe under its parachute, over the haze and then the ground. */
const fall = pane((g, k) => { const d = smooth(0, 1, k.p), q = g.createLinearGradient(0, -1.4 - d, 0, 1.6 - d); q.addColorStop(0, "#6b4a86"); q.addColorStop(0.35, "#c9823a"); q.addColorStop(1, "#e6ab50"); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.fillStyle = "#8a551d"; g.beginPath(); g.moveTo(-1, 1.5 - 0.95 * d); g.quadraticCurveTo(0, 1.3 - 0.95 * d, 1, 1.5 - 0.95 * d); g.lineTo(1, 2); g.lineTo(-1, 2); g.fill(); const x = 0.05 * Math.sin(k.t * 0.6), y = -0.5 + 0.72 * d; g.strokeStyle = "#f4ead8"; g.lineWidth = 0.012; for (const s of [-0.3, -0.1, 0.1, 0.3]) { g.beginPath(); g.moveTo(x + s, y - 0.2); g.lineTo(x, y + 0.14); g.stroke(); } g.fillStyle = "#f7f2e8"; g.beginPath(); g.moveTo(x - 0.34, y - 0.18); g.quadraticCurveTo(x, y - 0.62, x + 0.34, y - 0.18); g.quadraticCurveTo(x, y - 0.28, x - 0.34, y - 0.18); g.fill(); g.fillStyle = "#c9862f"; g.beginPath(); g.ellipse(x, y + 0.18, 0.12, 0.055, 0, 0, TAU); g.fill(); g.fillStyle = "#5c5f6b"; g.fillRect(x - 0.08, y + 0.1, 0.16, 0.06); }, { stay: true });
function year(g, k) { const a = smooth(0, 0.1, k.p) * (1 - smooth(0.5, 1, k.gone)) * (k.hazy ? 0.5 : 1); if (a <= 0) return; const W = k.w * (k.wide ? 0.3 : 0.6), x = k.wide ? k.w * 0.64 : k.w * 0.2, y = k.h * 0.93, n = Math.floor(k.p * 29.5); g.globalAlpha = a; for (let i = 0; i < 29; i++) { g.fillStyle = i < n ? "#8fc0ff" : "rgba(150,170,220,.22)"; g.beginPath(); g.arc(x + (W * i) / 28, y, Math.max(1.6, W / 90), 0, TAU); g.fill(); } }
export const scene = {
  tilt: 0, roll: -0.06, big: [0.33, 0.28], seed: 58, behind: { scene: saturn, size: 0.085, x: [0.86, 0.8], y: [0.22, 0.12] },
  look: (n) => (n < 2 ? { skin: haze(n), air: [255, 184, 100, n ? 0.75 : 0.2, 15] } : { skin: n === 2 ? under : lakes, air: [255, 184, 100, 0.6, 15], rough: 0.05 }),
  things: [{ skin: 0, draw: pairOf([["#ffd88e", "#c98c34", "#33200a"], 1.055], [["#cfc4b6", "#8f857a", "#2c2826"], 1]), layer: "top" }, { skin: 1, sweep: "all" }, { draw: air, layer: "back" }, { skin: 2, sweep: "spot", at: [-0.1, 0.05], reach: 1.4 }, { draw: rain, layer: "top" }, { skin: 3, sweep: "pole" }, { draw: stones, layer: "top" }, { draw: wedge }, { draw: fall, layer: "top" }, { draw: year, layer: "top" }],
};
