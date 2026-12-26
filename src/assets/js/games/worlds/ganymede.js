/* Ganymede, for World by World: its story and what is drawn. */
import { mix, smooth, TAU, fbm } from "../worlds-art.js";
import { brief, pane, pairOf } from "../worlds-pencil.js";
import { LOOK, scene as jupiter } from "./jupiter.js";
import { tale } from "../constellations-rules.js";

export const story = tale("ganymede", `
  a Ganymede is the largest moon in the solar system.
  b It is wider than Mercury, which is a planet.
  c Its dark ground is old and thick with craters.
  d Its bright ground is newer, and grooves run through it.
  e Some grooves go on for thousands of miles.
  f Deep inside, it has a core of iron.
  g It is the only moon known to have a magnetic field of its own.
  h So lights glow in the sky around its poles.
  i A salt sea may lie far down under its ice.
  j Galileo found it in 1610, with three more of Jupiter's moons.
`, "The largest moon of all.");

const full = LOOK.ganymede.skin, dark = (s) => { const f = fbm(s.x * 2 + 6, s.a * 2 + 3, s.b * 2, 4), g = fbm(s.x * 7, s.a * 7, s.b * 7 + 3, 4); return [mix(150, 112, smooth(0.42, 0.52, f)), mix(138, 98, smooth(0.42, 0.52, f)), mix(124, 86, smooth(0.42, 0.52, f))].map((v) => v * (0.8 + 0.4 * g)); };
const ground = (n) => (s) => { const f = fbm(s.x * 2 + 6, s.a * 2 + 3, s.b * 2, 4), g = fbm(s.x * 7, s.a * 7, s.b * 7 + 3, 4); return n === 0 ? [158, 148, 136].map((v) => v * (0.82 + 0.36 * g) + (f - 0.5) * 20) : n === 1 ? dark(s) : full(s); };
/* The grooves near: rows of ridges that lie against other rows. */
const grooves = pane((g, k) => { g.fillStyle = "#8f8478"; g.fillRect(-1, -1, 2, 2); for (const [w, x, y, n] of [[0.35, -0.5, -0.3, 13], [-0.7, 0.45, 0.35, 12], [1.25, 0.4, -0.65, 9]]) { g.save(); g.translate(x, y); g.rotate(w); g.beginPath(); g.rect(-1.4, -0.42, 2.8, 0.84); g.clip(); g.fillStyle = "#c9c0b2"; g.fillRect(-1.4, -0.42, 2.8, 0.84); const l = 2.8 * smooth(0, 0.9, k.p); for (let i = 0; i < n; i++) { const Y = -0.42 + ((i + 0.5) / n) * 0.84; g.fillStyle = "#7b7064"; g.fillRect(-1.4, Y, l, 0.024); g.fillStyle = "#efe8dc"; g.fillRect(-1.4, Y - 0.018, l, 0.014); } g.restore(); } });
/* A quarter opened: ice, sea, ice, rock, and the core. */
const wedge = (sea) => (g, k) => { const a = brief(k); if (a <= 0) return; const wide = (TAU / 6.5) * smooth(0, 0.7, k.p), from = -0.45 - wide / 2; g.save(); g.globalAlpha = a; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 0.99, from, from + wide); g.closePath(); g.clip(); for (const [r, c] of [[1, "#dfe8ee"], ...(sea ? [[0.943, "#3f93cc"], [0.905, "#bfd3e0"]] : []), [0.66, "#7c6654"], [0.3, sea ? "#b8562a" : "#ffb45a"], ...(sea ? [] : [[0.2, "#fff0c4"]])]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); } g.restore(); };
/* The lines of its field, from pole to pole. */
function field(g, k) { const a = smooth(0, 0.2, k.p) * (1 - 0.75 * smooth(0.2, 1, k.gone)) * (k.hazy ? 0.4 : 1); g.strokeStyle = "#a9c4ff"; g.lineWidth = Math.max(k.unit, 0.007); g.lineCap = "round"; for (const s of [-1, 1]) for (const [i, L] of [1.18, 1.42, 1.72, 2.1].entries()) { g.globalAlpha = a * (0.75 - i * 0.14); g.beginPath(); let on = false; const end = -1.25 + 2.5 * smooth(i * 0.1, 0.6 + i * 0.1, k.p); for (let q = -1.25; q <= end; q += 0.05) { const r = L * Math.cos(q) ** 2; if (r < 1) { on = false; continue; } const x = s * r * Math.cos(q), y = r * Math.sin(q); if (on) g.lineTo(x, y); else g.moveTo(x, y); on = true; } g.stroke(); } }
function lights(g, k) { const a = smooth(0, 0.6, k.p) * (1 - 0.5 * smooth(0, 1, k.gone)) * (k.hazy ? 0.4 : 1); g.globalCompositeOperation = "lighter"; for (const s of [-1, 1]) for (let i = 0; i < 48; i++) { const w = (i / 48) * TAU, x = Math.cos(w) * 0.5, y = s * 0.84 + Math.sin(w) * 0.05, h = s * (0.08 + 0.03 * Math.sin(i * 0.9 + k.t * 0.2)), q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, "rgba(120,190,255,.32)"); q.addColorStop(1, "rgba(160,120,255,0)"); g.globalAlpha = a * (Math.sin(w) > 0 ? 1 : 0.6); g.fillStyle = q; g.fillRect(x - 0.03, Math.min(y, y + h), 0.06, Math.abs(h)); } g.globalCompositeOperation = "source-over"; }
/* What was seen in a small telescope: a disk, and four points in a line that
   change places from night to night. */
const eyepiece = pane((g, k) => { g.fillStyle = "#060913"; g.fillRect(-1, -1, 2, 2); const t = k.p * 5 + (k.still ? 0 : k.gone * 0.6); g.fillStyle = "#f1e2c4"; g.beginPath(); g.arc(0, 0, 0.13, 0, TAU); g.fill(); g.fillStyle = "#c59f78"; g.fillRect(-0.125, -0.05, 0.25, 0.025); g.fillRect(-0.125, 0.03, 0.25, 0.025); for (const [i, [d, days]] of [[0.28, 1.77], [0.42, 3.55], [0.62, 7.15], [0.9, 16.7]].entries()) { const x = Math.cos((t * TAU) / days + i * 1.9) * d; g.fillStyle = "#fff"; g.globalAlpha *= 1; g.beginPath(); g.arc(x, 0.01 * i - 0.015, i === 2 ? 0.038 : 0.026, 0, TAU); g.fill(); } }, { stay: true });
export const scene = {
  tilt: 0, roll: 0, big: [0.34, 0.28], seed: 44, behind: { scene: jupiter, size: 0.1, x: [0.88, 0.85], y: [0.22, 0.12] },
  look: (n) => ({ ...LOOK.ganymede, skin: ground(n), holes: n ? LOOK.ganymede.holes : [] }),
  things: [{ skin: 0 }, { draw: pairOf([["#e6ddcf", "#a3978a", "#2c2723"], 1.078], [["#cfc4b6", "#8f857a", "#2c2826"], 1]), layer: "top" }, { skin: 1, sweep: "all" }, { skin: 2, sweep: "spot", at: [-0.3, 0.2], reach: 1.8 }, { draw: grooves, layer: "top" }, { draw: wedge(false) }, { draw: field }, { draw: lights }, { draw: wedge(true) }, { draw: eyepiece, layer: "top" }],
};
