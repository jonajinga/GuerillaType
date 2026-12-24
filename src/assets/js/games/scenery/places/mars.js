/* On Mars. True of it: the sky is the color of its dust, but round the
   setting sun it glows blue; the sun looks two thirds as wide as from here;
   of its two moons one is small and lumpy, about a third as wide as ours
   looks, and the other hardly more than a bright star; the pull is a little
   over a third of the Earth's. */
import { dome, module, dish, rover } from "../parts.js";
import { poly, shade, TAU } from "../kit.js";
import { steadyStars } from "./moon.js";

/* Mesas in bands, as the cliffs there are. */
function mesas(p, list, k) { const c = p.c; for (const [x, w, h] of list) { const e = w * 0.16, bands = ["#1", 1.14, 0.9, 1.08, 0.82, 1]; p.f(k); poly(c, [[x - w / 2 - e * 2, 12], [x - w / 2 - e, -h * 0.4], [x - w / 2, -h], [x + w * 0.36, -h], [x + w / 2, -h * 0.94], [x + w / 2 + e, -h * 0.4], [x + w / 2 + e * 2.2, 12]]); c.fill(); for (let i = 1; i < 6; i++) { const y0 = -h + (i - 1) * h * 0.1 + 3, y1 = y0 + h * 0.07, a = (h + y0) / h; p.f(shade(k, bands[i])); poly(c, [[x - w / 2 - a * e * 0.9, y0], [x + w / 2 + a * e * 0.7, y0], [x + w / 2 + a * e, y1], [x - w / 2 - a * e * 1.2, y1]]); c.fill(); } p.f(shade(k, 1.3)); c.fillRect(x - w / 2, -h - 1.4, w * 0.86, 2.6); for (let i = 0; i < w / 16; i++) { const xx = x - w / 2 + p.rand() * w; p.f(shade(k, 0.7)); poly(c, [[xx, -h * 0.9], [xx + 3, -h * 0.9], [xx + 5, -h * 0.3], [xx - 2, -h * 0.3]]); c.fill(); } } }
function dunes(p, y, amp, seed, k) { const c = p.c, at = (x) => -y - amp * Math.abs(Math.sin(x / 190 + seed)) ** 0.7; p.f(k); c.beginPath(); c.moveTo(-p.half, 70); for (let x = -p.half; x <= p.half + 6; x += 6) c.lineTo(x, at(x)); c.lineTo(p.half, 70); c.fill(); p.s(shade(k, 1.2), 1.1); c.beginPath(); for (let r = 0; r < 7; r++) for (let x = -p.half; x < p.half; x += 40) { const yy = at(x) + 8 + r * 9 + Math.sin(x) * 2; c.moveTo(x, yy); c.quadraticCurveTo(x + 12, yy - 3.4, x + 26, yy + 0.6); } c.stroke(); return at; }
/* A whirl of dust, far off, that wanders. */
function whirl(g, e) { const t = e.reduced ? 2 : e.t, x = -200 + Math.sin(t * 0.05) * 330, k = e.k(x, -40); g.save(); for (let i = 0; i < 13; i++) { const p = i / 12, w = 3 + p * 15, yy = -6 - p * 92, q = Math.sin(t * 2.6 + i * 0.7) * (2 + p * 6); g.globalAlpha = 0.24 * (1 - p * 0.6); g.fillStyle = k("#d99a6a"); g.beginPath(); g.ellipse(x + q + p * 14, yy, w, 4.6, 0, 0, TAU); g.fill(); } g.restore(); }
function boulders(p, at, n) { const c = p.c; for (let i = 0; i < n; i++) { const x = -p.half + p.rand() * p.half * 2, y = at(x) + 8 + p.rand() * 34, r = 2 + p.rand() ** 3 * 13; p.f("#6d3524"); poly(c, [[x - r, y], [x - r * 0.7, y - r * 0.8], [x + r * 0.2, y - r], [x + r, y - r * 0.3], [x + r * 0.9, y + 1]]); c.fill(); p.f("#b8664a"); poly(c, [[x - r, y], [x - r * 0.7, y - r * 0.8], [x + r * 0.2, y - r], [x - r * 0.1, y - r * 0.4]]); c.fill(); } }

export default {
  id: "mars", name: "Mars", group: "worlds", seed: 89, foot: 48, falls: false, always: { season: "summer", weather: "clear" },
  hours: {
    night: { sky: ["#0a0710", "#160d18", "#2c1a20"], haze: "#33201f", on: [0.4, 0.3, 0.36], lamps: 1, stars: 1 },
    dusk: { sky: ["#2a1c22", "#6b4436", "#a98468"], haze: "#8a6450", on: [0.62, 0.5, 0.52], lamps: 0.9, stars: 0.3 },
    dawn: { sky: ["#4a3230", "#96664c", "#c9a07c"], haze: "#a87c60", on: [0.8, 0.68, 0.64], lamps: 0.4, stars: 0 },
    day: { sky: ["#b98a62", "#d2a478", "#e6c8a0"], haze: "#d0a27a", on: [1, 0.94, 0.88], lamps: 0, stars: 0 },
  },
  pull: 0.38, long: 1.2,
  heaven(g, { w, h, S, L, r, hour, ...e }) {
    if (L.stars) steadyStars(g, { w, h, S, r }, L.stars, 300);
    const q = Math.max(0.8, S), sun = hour === "dusk" || hour === "dawn" ? [0.3, 0.52] : hour === "day" ? [0.3, 0.2] : null;
    if (sun) { const [x, y] = [w * sun[0], h * sun[1]], gl = g.createRadialGradient(x, y, 4, x, y, h * 0.5); gl.addColorStop(0, hour === "day" ? "rgba(255,246,226,.8)" : "rgba(206,232,255,.95)"); gl.addColorStop(0.18, hour === "day" ? "rgba(255,236,200,.4)" : "rgba(132,184,236,.6)"); gl.addColorStop(0.55, hour === "day" ? "rgba(255,230,190,.12)" : "rgba(110,150,210,.22)"); gl.addColorStop(1, "rgba(110,150,210,0)"); g.fillStyle = gl; g.fillRect(0, 0, w, h); g.fillStyle = "#fbfdff"; g.beginPath(); g.arc(x, y, 12.6 * q, 0, TAU); g.fill(); }
    if (hour !== "day") { const x = w * 0.76, y = h * 0.17, s = 6.6 * q; g.fillStyle = "#b5a698"; g.beginPath(); g.moveTo(x - s, y); g.quadraticCurveTo(x - s * 0.9, y - s * 0.8, x - s * 0.1, y - s * 0.74); g.quadraticCurveTo(x + s, y - s * 0.7, x + s * 1.06, y + s * 0.1); g.quadraticCurveTo(x + s * 0.8, y + s * 0.84, x, y + s * 0.7); g.quadraticCurveTo(x - s * 0.9, y + s * 0.7, x - s, y); g.fill(); g.fillStyle = "rgba(70,56,52,.6)"; g.beginPath(); g.arc(x - s * 0.44, y - s * 0.06, s * 0.28, 0, TAU); g.arc(x + s * 0.3, y + s * 0.26, s * 0.13, 0, TAU); g.fill(); g.fillStyle = "#fff4e4"; g.beginPath(); g.arc(w * 0.58, h * 0.1, 1.9 * q, 0, TAU); g.fill(); }
  },
  planes: [
    { up: 126, far: 0.72, drift: 2, tall: 240, paint(p) { mesas(p, [[-620, 260, 96], [-250, 190, 124], [60, 130, 72], [310, 240, 140], [680, 210, 92], [980, 260, 120], [-980, 240, 116]], "#a85a3e"); }, live: whirl },
    { up: 100, far: 0.4, drift: 4, tall: 240, paint(p) { mesas(p, [[-420, 130, 92], [500, 150, 104], [1080, 160, 88], [-1090, 150, 100]], "#9a4e34"); const at = dunes(p, 4, 24, 0.7, "#b0613f"); dish(p, 268, at(268) + 4, 26); dish(p, -590, at(-590) + 4, 28); } },
    { up: 56, far: 0.12, drift: 7, tall: 280, paint(p) { const at = dunes(p, 30, 10, 2.1, "#a5563a"); dome(p, -96, -32, 62, "garden"); module(p, -30, -34, 122); dome(p, 128, -34, 40, "room"); module(p, -300, -34, 132); dome(p, 396, -32, 56, "garden"); module(p, 456, -34, 126); dome(p, -520, -34, 48, "garden"); module(p, -680, -34, 116); module(p, 700, -34, 130); dome(p, -880, -34, 50, "room"); for (const x of [196, 224, 252, -390, -418, 640, 668]) { const c = p.c; p.f("#8d93a2"); c.fillRect(x - 1.4, -58, 2.8, 28); p.f("#2f4a7a"); poly(c, [[x - 13, -52], [x + 9, -70], [x + 13, -66], [x - 9, -48]]); c.fill(); p.s("#7fa4d8", 0.8); c.beginPath(); c.moveTo(x - 2, -61); c.lineTo(x + 2, -57); c.stroke(); } }, live(g, e) { rover(g, e, -260, 360, -10); } },
    { up: 0, far: 0, drift: 11, tall: 200, paint(p) { const at = dunes(p, 46, 9, 1.3, "#b8653f"); boulders(p, at, Math.round(p.W / 9)); for (const x of [-234, 228, 640, -660, 1030, -1030]) { const c = p.c, y = at(x) + 12; p.f("#8d93a2"); c.fillRect(x - 1.6, y - 84, 3.2, 84); p.f("#d3d8e2"); c.fillRect(x - 9, y - 88, 18, 5); p.lamp((k) => { c.fillStyle = `rgba(255,232,196,${k})`; c.fillRect(x - 8, y - 84, 16, 2.6); p.glow(x, y - 82, 62, 0.42); }); } } },
  ],
  crowd: { on: 3, from: 4, deep: 28, size: 50, suits: true, hop: 6 },
};
