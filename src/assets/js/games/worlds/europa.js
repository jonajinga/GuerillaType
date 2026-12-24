/* Europa, for World by World: its story and what is drawn. */
import { smooth, TAU, fbm } from "../worlds-art.js";
import { craft, brief, pane, pairOf } from "../worlds-pencil.js";
import { LOOK, scene as jupiter } from "./jupiter.js";
import { tale } from "../constellations-rules.js";

export const story = tale("europa", `
  a Europa is a quarter as wide as Earth.
  b Its ground is mostly ice, and brighter than our Moon's.
  c Long dark cracks and ridges crisscross its ice.
  d The two sides of some dark bands match like puzzle pieces.
  e It has few large craters, so its ice is thought to be young.
  f The ice is probably ten miles thick or more.
  g Under it there may be a sea forty miles deep or more.
  h That sea may hold twice as much water as all our oceans.
  i Thin plumes of water may rise above the ice, but none is proven.
  j Europa Clipper is on its way, and should arrive in 2030.
`, "A shell of ice, and perhaps a sea.");

const full = LOOK.europa.skin, ground = (n) => (s) => { const f = fbm(s.x * 4 + 4, s.a * 4 + 1, s.b * 4, 5); if (n === 0) return [168, 166, 164].map((v) => v * (0.86 + 0.28 * f)); if (n === 1) return [236 * (0.92 + 0.14 * f), 232 * (0.92 + 0.14 * f), 224 * (0.92 + 0.14 * f)]; return full(s); };
/* Two edges that drew apart, and what came up between them. */
const jigsaw = pane((g, k) => { g.fillStyle = "#5d3524"; g.fillRect(-1, -1, 2, 2); const open = 0.24 * (1 - smooth(0.25, 0.95, k.p)) + 0.015, edge = [-1.1, -0.8, -0.6, -0.38, -0.2, 0.05, 0.22, 0.45, 0.66, 0.9, 1.1], z = (i) => 0.12 * Math.sin(i * 2.1) + 0.07 * Math.sin(i * 5.3); for (const s of [-1, 1]) { g.fillStyle = s < 0 ? "#e9e3d8" : "#dfd8cb"; g.beginPath(); g.moveTo(s * 1.4, -1.2); edge.forEach((y, i) => g.lineTo(z(i) + s * open, y)); g.lineTo(s * 1.4, 1.2); g.fill(); g.strokeStyle = "rgba(140,84,58,.6)"; g.lineWidth = 0.025; for (const [y, d] of [[-0.55, 0.3], [0.1, -0.24], [0.55, 0.14]]) { g.beginPath(); g.moveTo(s * open + 0.02 * s + z(4), y); g.lineTo(s * 1.2, y + d * s); g.stroke(); } } });
/* The shell and the sea, cut through: the ice at 12 miles and the sea at 60,
   to one scale, over rock. */
const cut = (n) => pane((g, k) => { g.fillStyle = "#05070f"; g.fillRect(-1, -1, 2, 2); const top = -0.62, ice = 0.24, sea = 1.0 * (n ? 1 : 0.001), p = smooth(0, 0.9, k.p); g.fillStyle = "#e6eef4"; g.fillRect(-1, top, 2, n ? ice : ice * p); if (n) { const d = sea * p, q = g.createLinearGradient(0, top + ice, 0, top + ice + 1); q.addColorStop(0, "#5fb0dc"); q.addColorStop(1, "#0f2f5c"); g.fillStyle = "#3b2a22"; g.fillRect(-1, top + ice, 2, 2); g.fillStyle = q; g.fillRect(-1, top + ice, 2, d); g.fillStyle = "rgba(255,255,255,.18)"; for (let i = 0; i < 7; i++) g.fillRect(((i * 0.37 + k.t * 0.02) % 1) * 2 - 1, top + ice + 0.08 + ((i * 0.61) % 1) * Math.max(0, d - 0.12), 0.22, 0.012); } else { g.fillStyle = "#1c3c60"; g.fillRect(-1, top + ice * p, 2, 2); } g.strokeStyle = "rgba(150,90,64,.7)"; g.lineWidth = 0.018; for (const x of [-0.6, -0.1, 0.5]) { g.beginPath(); g.moveTo(x, top); g.lineTo(x + 0.05, top + ice * (n ? 1 : p) * 0.8); g.stroke(); } });
/* All the water of each, as a drop: twice as much is a quarter wider. */
function drops(g, k) { const a = brief(k); if (a <= 0) return; const r = Math.min(k.w * 0.055, k.h * 0.085), x = k.wide ? k.w * 0.1 : k.w * 0.11, y = k.wide ? k.h * 0.3 : k.h * 0.15; let X = x; for (const [i, [s, c]] of [[1, ["#8fd0ff", "#2a6cb4", "#0d2446"]], [1.26, ["#d6f2ff", "#5aa7cf", "#143a56"]]].entries()) { const R = r * s * smooth(i * 0.3, i * 0.3 + 0.5, k.p); g.globalAlpha = a; if (R > 0.5) { const q = g.createRadialGradient(X - R * 0.4, y - R * 0.4, R * 0.05, X, y, R); c.forEach((v, j) => q.addColorStop([0, 0.6, 1][j], v)); g.fillStyle = q; g.beginPath(); g.arc(X, y, R, 0, TAU); g.fill(); } X += r * 2.7; } }
function plumes(g, k) { const a = smooth(0, 0.7, k.p) * (1 - 0.4 * smooth(0, 1, k.gone)) * (k.hazy ? 0.4 : 1); for (const [w, h, wide] of [[2.1, 0.16, 0.05], [2.28, 0.12, 0.04]]) { g.save(); g.rotate(w); for (let i = 0; i < 8; i++) { const t = i / 8, d = h * a * (1 + 0.06 * Math.sin(k.t * 0.5 + w)); g.globalAlpha = 0.34 * (1 - t) * a; g.fillStyle = "#dff0ff"; g.beginPath(); g.ellipse(0.99 + d * t, 0, d * 0.24, wide * (0.4 + 1.6 * t), 0, 0, TAU); g.fill(); } g.restore(); } }
export const scene = {
  tilt: 0, roll: -0.08, big: [0.34, 0.28], seed: 37, behind: { scene: jupiter, size: 0.13, x: [0.88, 0.84], y: [0.22, 0.13] },
  look: (n) => ({ ...LOOK.europa, skin: ground(n) }),
  things: [{ skin: 0, draw: pairOf([["#cfe4ff", "#3f7fbe", "#0d1c3a"], 1.5], [["#fbf7ee", "#cdbfae", "#352c26"], 0.375]), layer: "top" }, { skin: 1, sweep: "all" }, { skin: 2, sweep: "spot", at: [-0.3, -0.2], reach: 1.8 }, { draw: jigsaw, layer: "top" }, { plate: calm, reach: 1.05, brief: true }, { draw: cut(0), layer: "top" }, { draw: cut(1), layer: "top" }, { draw: drops, layer: "top" }, { draw: plumes, layer: "back" }, { draw: craft((t) => [-1.8 + 3.6 * t, -0.9 + 1.3 * (t - 0.5) ** 2 * 2], { of: "clipper", size: 0.17, trail: "220,236,255" }) }],
};
/* The few craters there are, ringed. */
function calm(g) { g.strokeStyle = "rgba(255,236,190,.95)"; g.lineWidth = 0.012; for (const [x, y, r] of [[-0.34, 0.3, 0.09], [0.28, -0.36, 0.07]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.fillStyle = "rgba(120,72,52,.75)"; g.beginPath(); g.arc(x, y, r * 0.4, 0, TAU); g.fill(); } }
