/* Our Earth, for World by World: its story and what is drawn. */
import { fbm, mix, smooth, TAU, clamp, craters, rng } from "../worlds-art.js";
import { craft, brief } from "../worlds-pencil.js";
import { earthSkin } from "../worlds-land.js";
import { tale } from "../constellations-rules.js";

export const story = tale("earth", `
  a Earth is the only place we know of where anything lives.
  b Its name simply means the ground.
  c Yet the sea covers about seven tenths of it.
  d Its air shields us, and most small rocks from space burn up in it.
  e The center is a solid ball of iron and nickel, and very hot.
  f The land and the sea floor ride on great plates that move.
  g It leans as it goes around the Sun, and so it has seasons.
  h Near its poles, bits from the Sun make the air glow.
  i No other planet has just one moon.
  j People have lived aboard a station above it since 2000.
`, "Home, with its one Moon.");

const TILT = 0.12, ROLL = 0.41;   // it leans 23.4 degrees
const arc = (g, r, a, b) => { g.beginPath(); g.arc(0, 0, r, a, b); g.stroke(); };
/* Small rocks that end as streaks, high in the air. */
function streaks(g, k) { const a = brief(k); if (a <= 0) return; g.lineCap = "round"; const r = rng(19); g.strokeStyle = "rgba(140,200,255,.5)"; g.lineWidth = 0.022; g.globalAlpha = a * 0.7 * smooth(0, 0.4, k.p); arc(g, 1.025, 0, TAU); for (let i = 0; i < 9; i++) { const w = -2.7 + r() * 2.4, at = 0.1 + r() * 0.75, u = clamp((k.p - at) / 0.16), d = mix(1.5, 1.05, smooth(0, 1, u)), c = Math.cos(w), s = Math.sin(w), l = 0.16 * (1 - smooth(0.7, 1, u)); if (u <= 0 || u >= 1) continue; const q = g.createLinearGradient(c * d, s * d, c * (d + l), s * (d + l)); q.addColorStop(0, "rgba(255,240,206,.95)"); q.addColorStop(1, "rgba(255,190,110,0)"); g.globalAlpha = a; g.strokeStyle = q; g.lineWidth = 0.014; g.beginPath(); g.moveTo(c * d, s * d); g.lineTo(c * (d + l), s * (d + l)); g.stroke(); } }
/* A quarter opened, down to the ball of metal: its layers at their true
   depths, of 3,960 miles. */
function inside(g, k) { const a = brief(k); if (a <= 0) return; const wide = (TAU / 6.5) * smooth(0, 0.7, k.p), from = -0.75 - wide / 2; g.save(); g.globalAlpha = a; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 0.99, from, from + wide); g.closePath(); g.clip(); for (const [r, c] of [[1, "#6d4a34"], [0.99, "#a5431f"], [0.77, "#c9602a"], [0.546, "#f0a035"], [0.192, "#fff3c4"]]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); } const q = g.createRadialGradient(0, 0, 0, 0, 0, 0.55); q.addColorStop(0, "rgba(255,250,220,.8)"); q.addColorStop(1, "rgba(255,210,120,0)"); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); }
/* The edges of the plates, roughly: the ridge down the ocean, and the others
   on this side. They glow while the line is typed. */
const EDGES = [[[-0.28, -0.93], [-0.36, -0.7], [-0.52, -0.5], [-0.6, -0.3], [-0.48, -0.12], [-0.42, 0.04], [-0.42, 0.22], [-0.38, 0.42], [-0.22, 0.6], [0.02, 0.72], [0.3, 0.74], [0.52, 0.62]], [[-0.52, -0.5], [-0.3, -0.52], [-0.06, -0.54], [0.16, -0.56], [0.36, -0.52], [0.52, -0.46]], [[0.36, -0.52], [0.42, -0.3], [0.56, -0.16], [0.74, -0.1]], [[0.56, -0.16], [0.46, 0.04], [0.44, 0.24], [0.5, 0.42], [0.52, 0.62]]];
function plates(g, k) { const a = brief(k); if (a <= 0) return; g.lineJoin = g.lineCap = "round"; for (const [c, w] of [["rgba(255,120,50,.35)", 0.05], ["rgba(255,206,130,.95)", 0.014]]) for (const e of EDGES) { const n = (e.length - 1) * smooth(0, 0.85, k.p); g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = Math.max(w, k.unit); g.beginPath(); g.moveTo(...e[0]); for (let i = 1; i < e.length; i++) { const u = clamp(n - i + 1); if (u <= 0) break; const p = e[i - 1], q = e[i], m = [mix(p[0], q[0], u * 0.5) + 0.02 * Math.sin(i * 5), mix(p[1], q[1], u * 0.5) + 0.02 * Math.cos(i * 3)]; g.quadraticCurveTo(...m, mix(p[0], q[0], u), mix(p[1], q[1], u)); } g.stroke(); } }
/* The line it turns about, and the way it leans. */
function axis(g, k) { const a = smooth(0, 0.15, k.p) * (1 - smooth(0.2, 0.9, k.gone)) * (k.hazy ? 0.5 : 1); if (a <= 0) return; const l = 1 + 0.36 * smooth(0, 0.5, k.p); g.globalAlpha = a; g.strokeStyle = "#dfe8ff"; g.lineWidth = Math.max(k.unit * 1.5, 0.012); g.lineCap = "round"; g.beginPath(); g.moveTo(0, -1); g.lineTo(0, -l); g.moveTo(0, 1); g.lineTo(0, l); g.stroke(); g.save(); g.rotate(-ROLL); g.strokeStyle = "rgba(190,206,246,.6)"; g.setLineDash([0.04, 0.05]); g.beginPath(); g.moveTo(0, -1.02); g.lineTo(0, -1.36); g.stroke(); g.setLineDash([]); const u = ROLL * smooth(0.35, 0.95, k.p); g.beginPath(); g.arc(0, 0, 1.28, -Math.PI / 2, -Math.PI / 2 + u); g.stroke(); g.restore(); }
/* The glow round the north pole, as from above it: soft curtains. */
function glow(g, k) { const a = smooth(0, 0.6, k.p) * (1 - 0.55 * smooth(0, 1, k.gone)) * (k.hazy ? 0.4 : 1); g.globalCompositeOperation = "lighter"; for (let i = 0; i < 70; i++) { const w = (i / 70) * TAU, x = Math.cos(w) * 0.33, y = -0.93 + Math.sin(w) * 0.055, h = 0.07 + 0.045 * Math.sin(i * 0.9 + k.t * 0.22) + 0.02 * Math.sin(i * 2.3), front = Math.sin(w) > 0 ? 1 : 0.6, q = g.createLinearGradient(0, y, 0, y - h); q.addColorStop(0, `rgba(90,255,170,${0.3 * front})`); q.addColorStop(0.6, `rgba(80,210,190,${0.13 * front})`); q.addColorStop(1, "rgba(150,110,240,0)"); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - 0.02, y - h, 0.04, h); } g.globalCompositeOperation = "source-over"; }
const LUNA = { skin: (s) => { const f = fbm(s.x * 4 + 1, s.a * 4, s.b * 4 + 3, 5), w = smooth(0.5, 0.58, fbm(s.x * 1.8 + 5, s.a * 1.8 + 3, s.b * 1.8, 4) + 0.06 * (s.a - s.x)) * 0.8; return [mix(182, 96, w), mix(180, 96, w), mix(174, 100, w)].map((v) => v * (0.8 + 0.4 * f)); }, rough: 0.09, light: [-0.6, 0.68, 0.42], holes: craters(77, 60, { most: 0.07 }) };
export const scene = {
  tilt: TILT, roll: ROLL, big: [0.34, 0.29], small: [0.27, 0.17], seed: 70,
  look: (n) => ({ skin: earthSkin({ mid: 5, land: n > 0, cloud: n > 1 }), air: [112, 176, 255, 0.75, 20], dusk: [-0.1, 0.05, 0.1] }),
  things: [{ skin: 0 }, { skin: 1, sweep: "all" }, { skin: 2, sweep: "pole" }, { draw: streaks }, { draw: inside }, { draw: plates }, { draw: axis }, { draw: glow }, { moon: "luna", look: LUNA, orbit: [2.5, 0.7, 6, 0.2] }, { draw: craft((t) => [-1.7 + 3.4 * t, -0.16 - 0.5 * Math.sin(t * Math.PI)], { of: "station", size: 0.13, trail: "220,232,255", lap: 18 }) }],
};
