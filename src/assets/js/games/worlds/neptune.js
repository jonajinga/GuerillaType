/* Neptune, for World by World: its story and what is drawn. Its blue is the
   pale one of the pictures worked again in 2024, not the deep one of 1989. */
import { fbm, mix, noise, smooth, craters, TAU } from "../worlds-art.js";
import { craft, ovals, strew } from "../worlds-pencil.js";
import { tale } from "../constellations-rules.js";

const chance = strew(45);
export const story = tale("neptune", `
  a Neptune was the first planet found by mathematics, in 1846.
  b It is a little bluer than Uranus, and nearly the same size.
  c No planet's winds are stronger: they pass 1,200 miles an hour.
  d In 1989 it had a dark storm as large as Earth, now gone.
  e Noon there is as dim as twilight here.
  f One trip around the Sun takes it 165 years.
  g Some of the dust in its outer ring gathers in short arcs.
  h Triton goes around it backward, and was perhaps captured.
  i Triton is among the coldest worlds we know, yet it has geysers.
  j Voyager 2 passed in 1989, the only craft to visit so far.
`, "The farthest planet, and the windiest.");

const TILT = 0.36, ROLL = -0.2, FLAT = 0.983, SPOT = { lat: -0.36, lon: -0.1, a: 0.27, b: 0.125 };
const face = (n) => (s) => {
  const cl = Math.cos(s.lat), X = Math.sin(s.lon) * cl, Y = Math.cos(s.lon) * cl, u = ((s.lon - SPOT.lon) * cl) / SPOT.a, v = (s.lat - SPOT.lat) / SPOT.b, d = Math.hypot(u, v); let k = n === 0 ? [150, 176, 196] : [122, 178, 214]; const t = s.a + (fbm(X * 3, Y * 3, s.a * 9, 4) - 0.5) * 0.05, b = noise(3, 5, t * 13) * 0.6 + noise(7, 2, t * 34) * 0.4; k = k.map((q) => q * (0.93 + 0.13 * b));
  if (n > 0) { const w = smooth(0.62, 0.74, fbm(X * 5 + 3, Y * 5, s.a * 34, 4)) * smooth(0.75, 0.3, Math.abs(s.a)); k = k.map((q) => mix(q, 240, w * 0.5)); }
  if (n > 1 && d < 2) { const w = 1 - smooth(0.75, 1.08, d), under = Math.exp(-(((v + 1.25) / 0.22) ** 2)) * (1 - smooth(0.4, 1.3, Math.abs(u))); k = [mix(k[0], 62, w * 0.8), mix(k[1], 104, w * 0.8), mix(k[2], 158, w * 0.8)].map((q) => mix(q, 246, under * 0.8)); }
  return k;
};
/* The rings in km from the middle: three faint and one with its
   arcs; a fifth, Arago, is too faint to draw. */
const KM = 24764, ringAt = (q) => { for (const [d, w, o] of [[42000, 900, 0.07], [53200, 120, 0.34], [55200, 1800, 0.05], [62930, 110, 0.42]]) if (Math.abs(q - d / KM) < Math.max(w / KM, 0.007)) return [o, 168, 160, 158]; return null; };
function arcs(g, k) { const a = smooth(0.2, 0.95, k.p) * (k.hazy ? 0.4 : 1), q = 62930 / KM, B = Math.sin(TILT); g.strokeStyle = "#f1e6d2"; g.lineCap = "round"; g.lineWidth = Math.max(k.unit * 2, 0.018); const w = k.t * 0.05; for (const [at, l] of [[0.2, 0.07], [0.36, 0.1], [0.55, 0.07], [0.72, 0.16]]) for (let i = 0; i < 8; i++) { const x = at + 0.9 + w + (l * i) / 8; if (Math.sin(x) < 0 && Math.abs(Math.cos(x)) * q < 1) continue; g.globalAlpha = a * (0.5 + 0.5 * Math.sin((i / 8) * Math.PI)); g.beginPath(); g.ellipse(0, 0, q, q * B, 0, x, x + l / 8); g.stroke(); } }
const win = (g, k, draw) => { const a = smooth(0, 0.1, k.p) * (1 - smooth(0.12, 0.7, k.gone)) * (k.hazy ? 0.5 : 1); if (a <= 0) return; const r = Math.min(k.w * 0.13, k.h * 0.19), x = k.wide ? k.w * 0.15 : k.w * 0.2, y = k.wide ? k.h * 0.32 : k.h * 0.2; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(r, r); draw(a, r); g.restore(); };
/* The light of noon, here and there. */
function noon(g, k) { win(g, k, (a, r) => { g.save(); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.clip(); const u = smooth(0.1, 0.9, k.p); const q = g.createLinearGradient(0, -1, 0, 1); q.addColorStop(0, `rgb(${Math.round(mix(112, 26, u))},${Math.round(mix(170, 38, u))},${Math.round(mix(226, 70, u))})`); q.addColorStop(1, `rgb(${Math.round(mix(196, 60, u))},${Math.round(mix(222, 78, u))},${Math.round(mix(244, 112, u))})`); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); const R = mix(0.24, 0.02, u), e = g.createRadialGradient(0, -0.3, 0, 0, -0.3, R * 2.6 + 0.1); e.addColorStop(0, "#fffdf0"); e.addColorStop(0.3, "rgba(255,248,220,.8)"); e.addColorStop(1, "rgba(255,244,210,0)"); g.fillStyle = e; g.fillRect(-1, -1, 2, 2); g.restore(); g.strokeStyle = "rgba(214,228,250,.75)"; g.lineWidth = 2 / r; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.stroke(); }); }
/* One trip of its, and the Earth's hundred and sixty-five: the inner bead
   hardly seen, so only its ring. */
function trip(g, k) { win(g, k, (a, r) => { g.lineWidth = 1.4 / r; g.strokeStyle = "rgba(176,192,232,.4)"; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.stroke(); g.strokeStyle = "rgba(127,180,255,.9)"; g.beginPath(); g.arc(0, 0, 1 / 30 + 0.03, 0, TAU); g.stroke(); g.fillStyle = "#ffd36e"; g.beginPath(); g.arc(0, 0, 0.022, 0, TAU); g.fill(); const u = -Math.PI / 2 - k.p * TAU; g.strokeStyle = "#9fd0f2"; g.lineWidth = 2.4 / r; g.beginPath(); g.arc(0, 0, 1, u, -Math.PI / 2); g.stroke(); g.fillStyle = "#bfe2f8"; g.beginPath(); g.arc(Math.cos(u), Math.sin(u), 0.075, 0, TAU); g.fill(); }); }
/* Triton: pink ice in the south, a skin like a melon's in the north, and dark
   streaks downwind of its geysers. */
export const TRITON = { light: [-0.6, 0.68, 0.42], rough: 0.05, holes: craters(84, 6, { most: 0.04 }), skin: (s) => { const f = fbm(s.x * 5 + 3, s.a * 5, s.b * 5, 5), edge = s.a + 0.1 + (fbm(s.x * 3, s.a * 3, s.b * 3 + 4, 4) - 0.5) * 0.5, w = smooth(-0.04, 0.06, edge), pits = Math.abs(fbm(s.x * 9 + 0.7 * noise(s.a * 6, s.x * 6, 3), s.a * 9, s.b * 9, 2) - 0.5) * 4; let k = [mix(236, 188, w), mix(212, 192, w), mix(204, 184, w)].map((v) => v * (0.84 + 0.3 * f) * (1 - 0.16 * w * (1 - smooth(0.05, 0.3, pits)))); if (w < 0.5) for (const [x, y] of [[-0.3, -0.42], [0.05, -0.5], [0.28, -0.36], [-0.1, -0.68]]) { const u = s.x - x, v = s.a - y - u * 0.25, d = Math.exp(-((v / 0.018) ** 2)) * smooth(-0.01, 0.02, u) * (1 - smooth(0.05, 0.2, u)); k = k.map((q) => q * (1 - 0.5 * d)); } return k; } };
/* Its geysers: thin dark columns that bend with the wind. */
export function geysers(g, { t, r, layer }, on) { if (layer !== "front" || r < 14 || on <= 0) return; g.lineCap = "round"; for (const [x, y, h] of [[-0.3, 0.42, 0.34], [0.05, 0.5, 0.28], [0.28, 0.36, 0.24]]) for (let i = 0; i < 10; i++) { const u = i / 10, v = (i + 1) / 10, X = (q) => x + 0.22 * q * q * h * 3 + 0.004 * Math.sin(t * 0.6 + q * 5), Y = (q) => y - h * on * (q < 0.7 ? q / 0.7 : 1); g.globalAlpha = 0.55 * (1 - u * 0.8); g.strokeStyle = "#4b4048"; g.lineWidth = 0.014 + 0.04 * u * u; g.beginPath(); g.moveTo(X(u), Y(u)); g.lineTo(X(v), Y(v)); g.stroke(); } g.globalAlpha = 1; }
export const scene = {
  tilt: TILT, roll: ROLL, flat: FLAT, big: [0.33, 0.29], small: [0.25, 0.105], ringAt, wide: 2.58, seed: 90,
  look: (n) => ({ skin: face(n), air: [140, 200, 244, 0.45, 24], dusk: [0.08, 0.02, 0] }),
  things: [{ skin: 0 }, { skin: 1, sweep: "pole" }, { draw: gusts }, { skin: 2, sweep: "spot", at: [-0.1, 0.05], reach: 0.75 }, { draw: noon, layer: "top" }, { draw: trip, layer: "top" }, { ring: { from: 1.6, to: 2.56 }, draw: arcs }, { moon: "triton", look: TRITON, orbit: [3.5, 0.8, -5.9, 0.15] }, { draw: spout, layer: "top" }, { draw: craft((t) => [-1.9 + 3.8 * t, 1.5 - 3.1 * t + 0.6 * t * t], { of: "voyager", size: 0.2, trail: "220,232,255" }) }],
  drift: ovals([[-0.3, 0.07, 0.014, 1], [0.34, 0.06, 0.012, 1], [-0.55, 0.05, 0.014, 1], [0.1, 0.08, 0.01, 1]], { line: 1, tilt: TILT, flat: FLAT, turn: 0.12, light: "250,253,255" }),
};
/* Long thin gusts that cross the face. */
function gusts(g, k) { const a = smooth(0, 0.2, k.p) * (1 - smooth(0.3, 0.95, k.gone)) * (k.hazy ? 0.4 : 1); if (a <= 0) return; g.save(); g.beginPath(); g.arc(0, 0, 0.985, 0, TAU); g.clip(); g.lineCap = "round"; g.strokeStyle = "#f4fbff"; for (let i = 0; i < 15; i++) { const y = -0.62 + chance(i) * 1.24, w = Math.sqrt(1 - y * y), u = ((i * 0.377 + k.t * (0.1 + 0.05 * chance(i, 2))) % 1) * 2.6 - 1.3, x = u * w, sag = 0.3 * (1 - (x / w) ** 2) * 0.4; if (Math.abs(x) > w) continue; g.globalAlpha = a * 0.55 * Math.sin(((u + 1.3) / 2.6) * Math.PI); g.lineWidth = 0.008; g.beginPath(); g.moveTo(x - 0.16, y + sag); g.quadraticCurveTo(x, y + sag + 0.02, x + 0.16, y + sag); g.stroke(); } g.restore(); }
/* Triton near, once more, for its own line. */
function spout(g, k) { const a = smooth(0, 0.12, k.p) * (1 - smooth(0.12, 0.7, k.gone)) * (k.hazy ? 0.5 : 1); if (a <= 0 || !k.moon) return; const q = Math.min(k.h * 0.17, k.w * 0.125), x = k.wide ? k.w * 0.17 : k.w * 0.2, y = k.wide ? k.h * 0.32 : k.h * 0.24, m = k.moon("triton"); if (!m) return; const s = (q / m.r) * m.c.width; g.globalAlpha = a; g.drawImage(m.c, x - s / 2, y - s / 2, s, s); g.save(); g.translate(x, y); g.scale(q, q); geysers(g, { t: k.t, r: q, layer: "front" }, smooth(0.2, 0.95, k.p) * a); g.restore(); }
