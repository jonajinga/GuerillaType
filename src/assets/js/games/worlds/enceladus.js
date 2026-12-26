/* Enceladus, for World by World: its story and what is drawn. */
import { craters, fbm, smooth, TAU } from "../worlds-art.js";
import { craft, brief, pane, spray, strew } from "../worlds-pencil.js";
import { LOOK, scene as saturn } from "./saturn.js";
import { tale } from "../constellations-rules.js";

const chance = strew(46);
export const story = tale("enceladus", `
  a Enceladus is a small moon of Saturn, about 310 miles across.
  b Nothing in the solar system is whiter or throws back more light.
  c Its north has craters, but its far south has almost none.
  d Warm cracks called the tiger stripes run across the south.
  e Ice and vapor rush out of them at 800 miles an hour.
  f They come from a salt sea that lies under all its ice.
  g Most of the ice falls back like snow, and keeps it white.
  h The rest has made a ring of its own around Saturn.
  i A larger moon, Dione, pulls on it, and that helps to warm it.
  j The Cassini spacecraft found the spray in 2005.
`, "A small white moon with a sea inside.");

const full = LOOK.enceladus.skin, ground = (n) => (s) => { const f = fbm(s.x * 6 + 3, s.a * 6, s.b * 6 + 1, 4); if (n === 0) return [170, 176, 184].map((v) => v * (0.92 + 0.16 * f)); if (n < 3) return [240, 246, 252].map((v) => v * (0.95 + 0.1 * f)); return full(s); };
const HOLES = craters(405, 60, { most: 0.08, keep: (o) => o[1] > 0.05 });
/* The jets: many thin ones that join into one tall veil. */
function jets(g, k) { const a = smooth(0, 0.9, k.p) * (k.hazy ? 0.4 : 1); g.globalAlpha = a; spray(g, { t: k.t, r: k.R, layer: "back" }); }
const sea = pane((g, k) => { const up = smooth(0, 0.9, k.p); g.fillStyle = "#05070f"; g.fillRect(-1, -1, 2, 2); g.fillStyle = "#4a3b32"; g.fillRect(-1, 0.62, 2, 0.5); const q = g.createLinearGradient(0, -0.2, 0, 0.62); q.addColorStop(0, "#6fc0e8"); q.addColorStop(1, "#143a66"); g.fillStyle = q; g.fillRect(-1, 0.62 - 0.76 * up, 2, 0.76 * up); g.fillStyle = "#eef5fa"; g.fillRect(-1, -0.42, 2, 0.28); g.fillStyle = "#8fd0f0"; for (const x of [-0.45, 0.02, 0.5]) { g.beginPath(); g.moveTo(x - 0.03, -0.14); g.lineTo(x - 0.012, -0.42); g.lineTo(x + 0.012, -0.42); g.lineTo(x + 0.03, -0.14); g.fill(); const e = g.createLinearGradient(0, -0.42, 0, -1); e.addColorStop(0, `rgba(226,242,255,${0.7 * up})`); e.addColorStop(1, "rgba(200,226,255,0)"); g.fillStyle = e; g.beginPath(); g.moveTo(x - 0.02, -0.42); g.lineTo(x - 0.18, -1); g.lineTo(x + 0.18, -1); g.lineTo(x + 0.02, -0.42); g.fill(); g.fillStyle = "#8fd0f0"; } g.fillStyle = "#ffb27a"; for (let i = 0; i < 9; i++) { const y = 0.6 - ((chance(i, 1) + k.t * 0.06) % 1) * 0.5 * up; g.globalAlpha *= 1; g.beginPath(); g.arc(-0.2 + 0.3 * chance(i), y, 0.014, 0, TAU); g.fill(); } });
/* Snow: slow bright bits that settle on the ball. */
function snow(g, k) { const a = brief(k); if (a <= 0) return; g.fillStyle = "#fff"; for (let i = 0; i < 90; i++) { const w = chance(i) * TAU, t = (chance(i, 1) + k.t * 0.08) % 1, d = 1.42 - 0.44 * t; g.globalAlpha = a * 0.85 * Math.sin(t * Math.PI) * smooth(0, 0.5, k.p); g.beginPath(); g.arc(Math.cos(w + t * 0.12) * d, Math.sin(w + t * 0.12) * d, 0.007 + 0.006 * chance(i, 2), 0, TAU); g.fill(); } }
/* Saturn from afar, its rings, and the wide faint one this moon makes. */
const ownRing = pane((g, k) => { g.fillStyle = "#060913"; g.fillRect(-1, -1, 2, 2); const e = smooth(0, 0.9, k.p); g.save(); g.scale(1, 0.4); for (let i = 0; i < 16; i++) { g.strokeStyle = `rgba(150,200,255,${0.05 + 0.13 * Math.exp(-(((i - 7) / 4) ** 2))})`; g.lineWidth = 0.03; g.beginPath(); g.arc(0, 0, 0.62 + i * 0.022, -1.2, -1.2 + TAU * e); g.stroke(); } g.restore(); const q = g.createLinearGradient(-0.22, -0.2, 0.22, 0.2); q.addColorStop(0, "#f6e2b4"); q.addColorStop(0.6, "#c9a468"); q.addColorStop(1, "#2c2110"); g.save(); g.scale(1, 0.4); g.strokeStyle = "rgba(232,214,176,.85)"; g.lineWidth = 0.12; g.beginPath(); g.arc(0, 0, 0.4, Math.PI, TAU); g.stroke(); g.restore(); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 0.22, 0, TAU); g.fill(); g.save(); g.scale(1, 0.4); g.beginPath(); g.arc(0, 0, 0.4, 0, Math.PI); g.stroke(); g.restore(); const u = -1.2 + TAU * e; g.fillStyle = "#fff"; g.beginPath(); g.arc(Math.cos(u) * 0.78, Math.sin(u) * 0.312, 0.035, 0, TAU); g.fill(); });
/* Twice round for each time Dione goes round once. */
const twice = pane((g, k) => { g.fillStyle = "#060913"; g.fillRect(-1, -1, 2, 2); g.fillStyle = "#d8b67c"; g.beginPath(); g.arc(0, 0, 0.2, 0, TAU); g.fill(); g.lineWidth = 0.012; g.strokeStyle = "rgba(176,192,232,.45)"; for (const r of [0.55, 0.87]) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); } const t = k.p * TAU, a = [Math.cos(-2 * t) * 0.55, Math.sin(-2 * t) * 0.55], b = [Math.cos(-t) * 0.87, Math.sin(-t) * 0.87], near = smooth(0.7, 0.33, Math.hypot(a[0] - b[0], a[1] - b[1])); g.strokeStyle = `rgba(255,214,150,${0.9 * near})`; g.lineWidth = 0.02; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.arc(...a, 0.05, 0, TAU); g.fill(); g.fillStyle = "#c9c6c2"; g.beginPath(); g.arc(...b, 0.085, 0, TAU); g.fill(); });
export const scene = {
  tilt: 0, roll: 0.05, big: [0.27, 0.26], small: [0.27, 0.26], seed: 66, behind: { scene: saturn, size: 0.1, x: [0.86, 0.8], y: [0.24, 0.13] },
  look: (n) => ({ ...LOOK.enceladus, skin: ground(n), rough: 0.05, holes: n > 1 ? HOLES : [] }),
  things: [{ skin: 0 }, { skin: 1, sweep: "all" }, { skin: 2, sweep: "pole" }, { skin: 3, sweep: "spot", at: [0, 0.65], reach: 1.1 }, { draw: jets, layer: "back" }, { draw: sea, layer: "top" }, { draw: snow }, { draw: ownRing, layer: "top" }, { draw: twice, layer: "top" }, { draw: craft((t) => [-1.9 + 3.8 * t, 1.28 + 0.5 * (t - 0.5) ** 2], { of: "cassini", size: 0.17, trail: "255,236,200" }) }],
};
