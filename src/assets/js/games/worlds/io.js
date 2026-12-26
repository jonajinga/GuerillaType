/* Io, for World by World: its story and what is drawn. */
import { fbm, mix, smooth, TAU } from "../worlds-art.js";
import { craft, brief, pane, pairOf, strew } from "../worlds-pencil.js";
import { LOOK, scene as jupiter } from "./jupiter.js";
import { tale } from "../constellations-rules.js";

const chance = strew(34);
export const story = tale("io", `
  a Io is a little wider than our Moon.
  b It is the most volcanically active world in the solar system.
  c Some of them throw lava dozens of miles high.
  d Jupiter pulls it one way, and two other moons pull it another.
  e So its ground rises and falls by as much as 330 feet.
  f That keeps it hot inside, and melted rock finds a way out.
  g Fresh lava fills the craters that falling rocks make.
  h Its many colors may come from sulfur.
  i It always turns the same side toward Jupiter.
  j Voyager 1 saw the first signs of its volcanoes in 1979.
`, "Jupiter's moon of fire.");

const base = LOOK.io.skin;
const ground = (n) => (s) => { const k = base(s); if (n > 1) return k; const f = fbm(s.x * 3 + 2, s.a * 3, s.b * 3, 5), g = n ? [208, 188, 150] : [172, 164, 150]; return g.map((v, i) => mix(v * (0.78 + 0.44 * f), k[i], n ? 0.45 : 0.08)); };
/* Fountains at the edge: a fan of bright drops that rise and fall. */
const VENTS = [[-0.42, 0.34], [0.5, 0.22], [2.45, 0.28], [3.75, 0.22]];
function fountains(g, k) {
  for (const [n, [w, h]] of VENTS.entries()) { const up = smooth(n * 0.14, n * 0.14 + 0.4, k.p) * (k.hazy ? 0.5 : 1); if (up <= 0) continue; g.save(); g.rotate(w); const q = g.createRadialGradient(1, 0, 0, 1, 0, h * 1.15); q.addColorStop(0, `rgba(255,190,120,${0.5 * up})`); q.addColorStop(0.4, `rgba(214,190,255,${0.26 * up})`); q.addColorStop(1, "rgba(170,180,255,0)"); g.fillStyle = q; g.beginPath(); g.ellipse(1, 0, h * 1.15, h * 0.95, 0, 0, TAU); g.fill();
    for (let i = 0; i < 34; i++) { const a = chance(i) - 0.5, t = (chance(i, 1) + k.t * 0.11) % 1, d = h * up * 4 * t * (1 - t) * (0.6 + 0.4 * chance(i, 3)); g.globalAlpha = up * 0.9 * Math.sin(t * Math.PI); g.fillStyle = i % 3 ? "#ffcf8a" : "#ff8c42"; g.beginPath(); g.arc(1 + d, a * h * 1.7 * t, 0.008 + 0.006 * chance(i, 2), 0, TAU); g.fill(); } g.restore(); }
}
/* The pulls: arrows toward Jupiter on one side, and the two moons on the other. */
function pulls(g, k) { const a = brief(k); if (a <= 0) return; const e = smooth(0, 0.9, k.p), arrow = (y, d, l, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; const x0 = d * 1.12, x1 = d * (1.12 + l * e), h = w * 2.4; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.moveTo(x1 - d * h, y - h); g.lineTo(x1, y); g.lineTo(x1 - d * h, y + h); g.stroke(); }; g.globalAlpha = a; arrow(0, 1, 0.62, 0.05, "#ffd9a6"); arrow(-0.16, -1, 0.34, 0.022, "#cfe0ff"); arrow(0.16, -1, 0.34, 0.026, "#cfe0ff"); }
/* The bulge, many times larger than it is: a pale outline that breathes. */
function bulge(g, k) { const a = brief(k); if (a <= 0) return; const s = k.still ? 0.8 : 0.5 - 0.5 * Math.cos(k.t * 0.9); g.globalAlpha = a; g.strokeStyle = "#ffe9b8"; g.lineWidth = Math.max(k.unit * 1.5, 0.012); g.setLineDash([0.05, 0.04]); g.beginPath(); g.ellipse(0, 0, 1.05 + 0.13 * s, 1.05 - 0.02 * s, 0, 0, TAU); g.stroke(); g.setLineDash([]); }
const inside = pane((g, k, a) => { g.fillStyle = "#2a1410"; g.fillRect(-1, -1, 2, 2); const q = g.createRadialGradient(0, 1.1, 0.1, 0, 1.1, 1.5); q.addColorStop(0, "#ffe08a"); q.addColorStop(0.4, "#ff8a34"); q.addColorStop(0.8, "#8d2f14"); q.addColorStop(1, "rgba(60,20,12,0)"); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.fillStyle = "#05070f"; g.beginPath(); g.moveTo(-1, -1); g.lineTo(1, -1); g.lineTo(1, -0.42); g.quadraticCurveTo(0.4, -0.5, 0.08, -0.4); g.lineTo(-0.08, -0.4); g.quadraticCurveTo(-0.5, -0.52, -1, -0.4); g.fill(); const up = smooth(0, 0.9, k.p); g.strokeStyle = "#ffb74a"; g.lineCap = "round"; g.globalAlpha = a; for (const [w, c] of [[0.13, "#ff7a2a"], [0.06, "#ffe08a"]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(0, 1); for (let i = 1; i <= 12; i++) { const t = (i / 12) * up; g.lineTo(0.05 * Math.sin(t * 7), 1 - 1.4 * t); } g.stroke(); } });
const way = (t) => [-1.9 + 3.8 * t, 1.25 - 2.1 * t + 0.5 * t * t];
export const scene = {
  tilt: 0, roll: 0.06, big: [0.34, 0.28], seed: 23, behind: { scene: jupiter, size: 0.17, x: [0.88, 0.84], y: [0.22, 0.14] },
  look: (n) => ({ ...LOOK.io, skin: ground(n), rough: 0.03 }),
  things: [{ skin: 0, draw: pairOf([["#e8dcae", "#c2a85e", "#382c14"], 1.05], [["#dedcd6", "#a5a39f", "#2c2d33"], 1]), layer: "top" }, { skin: 1, sweep: "all" }, { draw: fountains, layer: "back" }, { draw: pulls }, { draw: bulge }, { draw: inside, layer: "top" }, { plate: fresh, reach: 1, brief: true }, { skin: 2, sweep: "pole" }, { draw: facing, layer: "top" }, { draw: craft(way, { of: "voyager", size: 0.17, trail: "255,232,200" }) }],
};
/* New lava over old pits: ragged pools with a bright heart. */
function fresh(g) { g.save(); g.beginPath(); g.arc(0, 0, 0.98, 0, TAU); g.clip(); for (const [n, [x, y, w, l]] of [[-0.42, -0.28, 0.5, 0.17], [0.12, 0.24, 2.3, 0.2], [0.24, -0.44, 1.2, 0.13], [-0.46, 0.34, -0.5, 0.14]].entries()) for (const [z, c] of [[1.25, "rgba(96,34,16,.8)"], [1, "#c9471a"], [0.62, "#f58b2e"], [0.3, "#ffe08e"]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 64; i++) { const t = (i / 64) * TAU, q = l * z * 0.6 * (0.1 + 1.7 * fbm(Math.cos(t) * 2.2 + n * 7, Math.sin(t) * 2.2, 3, 4)), u = Math.cos(t) * q * 1.7, v = Math.sin(t) * q * 0.8; g.lineTo(x + u * Math.cos(w) - v * Math.sin(w), y + u * Math.sin(w) + v * Math.cos(w)); } g.fill(); } g.restore(); }
/* It goes round, and a mark on it stays toward the planet. */
function facing(g, k) { const a = brief(k); if (a <= 0) return; const r = Math.min(k.w * 0.12, k.h * 0.17), x = k.wide ? k.w * 0.15 : k.w * 0.2, y = k.wide ? k.h * 0.32 : k.h * 0.18, u = -k.p * TAU - 1; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(r, r); g.strokeStyle = "rgba(176,192,232,.45)"; g.lineWidth = 1.2 / r; g.beginPath(); g.arc(0, 0, 0.92, 0, TAU); g.stroke(); const q = g.createLinearGradient(0, -0.3, 0, 0.3); ["#d9c3a2", "#b0683e", "#efe0c4", "#a65c36", "#cdb494"].forEach((c, i) => q.addColorStop(i / 4, c)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 0.3, 0, TAU); g.fill(); const X = Math.cos(u) * 0.92, Y = Math.sin(u) * 0.92; g.fillStyle = "#ecd27a"; g.beginPath(); g.arc(X, Y, 0.13, 0, TAU); g.fill(); g.fillStyle = "#b5431c"; g.beginPath(); g.arc(X - Math.cos(u) * 0.09, Y - Math.sin(u) * 0.09, 0.042, 0, TAU); g.fill(); g.strokeStyle = "rgba(255,226,180,.6)"; g.setLineDash([0.05, 0.05]); g.beginPath(); g.moveTo(X * 0.84, Y * 0.84); g.lineTo(X * 0.36, Y * 0.36); g.stroke(); g.restore(); }
