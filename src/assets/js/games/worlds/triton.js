/* Triton, for World by World: its story and what is drawn. */
import { fbm, smooth, TAU } from "../worlds-art.js";
import { craft, brief, pane } from "../worlds-pencil.js";
import { TRITON, geysers, scene as neptune } from "./neptune.js";
import { tale } from "../constellations-rules.js";

export const story = tale("triton", `
  a Triton was found in 1846, days after Neptune itself.
  b It is by far the largest of Neptune's moons.
  c It is the only large moon that goes around its planet backward.
  d So it may have come from far away and been captured.
  e It is much like Pluto, the best known world of the Kuiper Belt.
  f Nitrogen lies frozen on its ground as frost.
  g That frost throws back most of the light that falls on it.
  h Its ground is thought to be young, with few craters.
  i It is one of the coldest places known, yet geysers rise there.
  j Voyager 2 flew past in 1989, and no other craft has been there.
`, "The moon that goes the other way.");

const full = TRITON.skin, ground = (n) => (s) => { const f = fbm(s.x * 5 + 3, s.a * 5, s.b * 5, 5); if (n === 0) return [150, 148, 150].map((v) => v * (0.86 + 0.28 * f)); const k = full(s); return n === 1 ? k.map((v, i) => v * 0.8 + [30, 26, 26][i] * f) : k; };
const eight = pane((g, k) => { g.fillStyle = "#060913"; g.fillRect(-1, -1, 2, 2); g.fillStyle = "#8fc6ea"; g.beginPath(); g.arc(0, 0, 0.2, 0, TAU); g.fill(); const lit = (r, t, s, c) => { g.strokeStyle = "rgba(176,192,232,.4)"; g.lineWidth = 0.012; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.lineCap = "round"; g.strokeStyle = c; g.lineWidth = 0.03; g.beginPath(); g.arc(0, 0, r, t, t + (t > 0 === s > 0 ? -1 : 1) * 0.001, false); g.stroke(); for (let i = 0; i < 14; i++) { g.globalAlpha *= 0.88; const u = t - s * i * 0.07; g.fillStyle = c; g.beginPath(); g.arc(Math.cos(u) * r, Math.sin(u) * r, i ? 0.022 : 0.075, 0, TAU); g.fill(); } }; const a = g.globalAlpha; const T = k.p * TAU * 1.2; lit(0.46, -T * 1.3, -1, "#b8c2d8"); g.globalAlpha = a; lit(0.82, T - 2, 1, "#ffcdbd"); g.globalAlpha = a; });
/* A long path from the dark, that bends into a ring about the planet. */
function caught(g, k) { const a = brief(k); if (a <= 0) return; const r = Math.min(k.w * 0.13, k.h * 0.19), x = k.wide ? k.w * 0.15 : k.w * 0.2, y = k.wide ? k.h * 0.32 : k.h * 0.2; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(r, r); g.fillStyle = "#8fc6ea"; g.beginPath(); g.arc(0, 0, 0.2, 0, TAU); g.fill(); const at = (t) => { const w = -0.7 + t * 9, d = 0.62 + 1.5 * (1 - smooth(0, 0.5, t)) ** 2; return [Math.cos(w) * d, Math.sin(w) * d * 0.7]; }; g.strokeStyle = "#ffcdbd"; g.lineWidth = 2 / r; g.lineCap = "round"; const e = k.p; for (let i = 0; i < 90; i++) { const t0 = (i / 90) * e, t1 = ((i + 1) / 90) * e; g.globalAlpha = a * (0.15 + 0.75 * (i / 90)); g.beginPath(); g.moveTo(...at(t0)); g.lineTo(...at(t1)); g.stroke(); } g.globalAlpha = a; g.fillStyle = "#ffe4da"; g.beginPath(); g.arc(...at(e), 0.07, 0, TAU); g.fill(); g.restore(); }
/* Triton and Pluto side by side: 1,680 miles and 1,477. */
function twins(g, k) { const a = brief(k); if (a <= 0) return; const r = Math.min(k.w * 0.055, k.h * 0.085), x = k.wide ? k.w * 0.1 : k.w * 0.1, y = k.wide ? k.h * 0.27 : k.h * 0.14; g.globalAlpha = a; for (const [X, R, c] of [[x, r, ["#fbe7e0", "#cbb8b4", "#332c30"]], [x + r * 2.3, r * 0.88, ["#f3dcbc", "#c09a74", "#33261b"]]]) { const q = g.createRadialGradient(X - R * 0.4, y - R * 0.35, R * 0.1, X, y, R); c.forEach((v, i) => q.addColorStop([0, 0.65, 1][i], v)); g.fillStyle = q; g.beginPath(); g.arc(X, y, R, 0, TAU); g.fill(); } }
/* The light that comes, and the seven tenths that go back. */
function light(g, k) { const a = brief(k); if (a <= 0) return; g.lineCap = "round"; g.lineWidth = Math.max(k.unit * 1.4, 0.012); for (let i = 0; i < 10; i++) { const w = -2.75 + i * 0.16, x = Math.cos(w), y = Math.sin(w), inn = smooth(0, 0.45, k.p), out = smooth(0.45, 0.95, k.p), back = i % 10 < 7, X = 1.02 * x, Y = 1.02 * y; g.strokeStyle = "#ffeec2"; g.globalAlpha = a * 0.8 * (1 - out); g.beginPath(); g.moveTo(X - 0.62, Y - 0.42); g.lineTo(X - 0.62 * (1 - inn), Y - 0.42 * (1 - inn)); g.stroke(); if (back && out > 0) { g.globalAlpha = a * 0.9; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + x * 0.5 * out, Y + y * 0.5 * out); g.stroke(); } } }
export const scene = {
  tilt: 0, roll: 0, big: [0.34, 0.28], seed: 78, behind: { scene: neptune, size: 0.11, x: [0.88, 0.84], y: [0.22, 0.13] },
  look: (n) => ({ ...TRITON, skin: ground(n), rough: n === 2 ? 0.04 : 0.03 }),
  things: [{ skin: 0 }, { draw: family, layer: "top" }, { draw: eight, layer: "top" }, { draw: caught, layer: "top" }, { draw: twins, layer: "top" }, { skin: 1, sweep: "pole" }, { draw: light }, { skin: 2, sweep: "all" }, { draw: (g, k) => geysers(g, { t: k.t, r: k.R, layer: "front" }, smooth(0, 0.95, k.p) * (k.hazy ? 0.5 : 1)) }, { draw: craft((t) => [-1.8 + 3.6 * t, -1.2 + 1.9 * t], { of: "voyager", size: 0.17, trail: "220,232,255" }) }],
};
/* Its size against the next largest, Proteus, about 260 miles wide. */
function family(g, k) { const a = brief(k); if (a <= 0) return; const r = Math.min(k.w * 0.075, k.h * 0.11), x = k.wide ? k.w * 0.1 : k.w * 0.12, y = k.wide ? k.h * 0.27 : k.h * 0.16; for (const [X, R] of [[x, r], [x + r * 1.55, r * 0.155]]) { const q = g.createRadialGradient(X - R * 0.4, y - R * 0.35, R * 0.1, X, y, R); q.addColorStop(0, "#f2e6e2"); q.addColorStop(0.65, "#b3a7a8"); q.addColorStop(1, "#2b282e"); g.globalAlpha = a; g.fillStyle = q; g.beginPath(); g.arc(X, y, R, 0, TAU); g.fill(); } }
