/* Our Moon, for World by World: its story and what is drawn. Its dark plains
   and its largest craters are laid where they are, by latitude and longitude
   (art/worlds/sources.json); the small craters are chance. */
import { fbm, mix, smooth, TAU, craters, place, clamp, noise, rng } from "../worlds-art.js";
import { craft, earth, smallMoon, brief, strew } from "../worlds-pencil.js";
import { tale } from "../constellations-rules.js";

const chance = strew(79);
export const story = tale("moon", `
  a The Moon keeps the same side turned toward us.
  b It is less than a third as wide as Earth.
  c It likely began when a world the size of Mars struck Earth.
  d Its dark plains are lava that cooled long ago.
  e It has almost no air, so nothing slows the rocks that strike it.
  f The crater Tycho is more than fifty miles wide.
  g Ice lies near the poles, in craters the Sun never reaches.
  h Thirty Earths would fit in the space between us.
  i The Moon pulls at our seas, and so the tides rise and fall.
  j A craft has circled it since 2009, and maps its ground.
`, "Our own Moon, with its plains of old lava.");

/* The plains: [latitude, longitude, half width in degrees, how dark]. */
const SEAS = [[33, -16, 18, 1], [28, 17, 11, 0.95], [8.5, 31, 14, 1], [17, 59, 9, 1], [-8, 51, 13, 0.85], [-15, 35, 6, 0.85], [-21, -17, 12, 0.8], [-24, -39, 7, 0.95], [18, -57, 17, 0.9], [2, -45, 14, 0.75], [38, -60, 11, 0.8], [-10, -23, 6, 0.8], [8, -31, 8, 0.6], [13, 4, 4.5, 0.8], [56, -20, 6, 0.6], [56, 3, 6, 0.65], [55, 28, 5, 0.55]].map(([a, b, w, k]) => [...place(a, b), (w * Math.PI) / 180, k]);
const RAYED = [[-43, -11, 1, 0.026], [10, -20, 0.38, 0.027], [8, -38, 0.24, 0.011], [24, -47, 0.2, 0.013]].map(([a, b, k, w]) => [...place(a, b), k, w]);
const near = (s, o) => Math.acos(clamp(s.x * o[0] + s.a * o[1] + s.b * o[2], -1, 1));
function sea(s) { let w = 0; const rag = (fbm(s.x * 5 + 2, s.a * 5, s.b * 5 + 7, 4) - 0.5) * 0.16; for (const o of SEAS) { const d = near(s, o) + rag; w = Math.max(w, (1 - smooth(o[3] * 0.84, o[3] * 1.06, d)) * o[4]); } return w; }
/* Tycho's rays: long, thin, and uneven. */
function rays(s, all) {
  let w = 0; for (const [i, o] of RAYED.entries()) { if (!i && !all) continue; const d = near(s, o), far = 1.25 * o[3]; if (d > far) continue; const ex = [o[2], 0, -o[0]], l = Math.hypot(ex[0], ex[2]) || 1, u = (s.x * ex[0] + s.b * ex[2]) / l, v = (s.x * (o[1] * ex[2]) + s.a * (o[2] * ex[0] - o[0] * ex[2]) - s.b * o[1] * ex[0]) / l, a = Math.atan2(v, u), n = noise(Math.cos(a) * 6 + i * 5, Math.sin(a) * 6, 2) * 0.6 + noise(Math.cos(a) * 19, Math.sin(a) * 19 + i, 7) * 0.4; w = Math.max(w, smooth(0.5, 0.68, n) * (1 - smooth(far * 0.25, far, d)) * (i ? 0.34 : 0.62), (1 - smooth(o[4] * 1.2, o[4] * 2.8, d)) * (i ? 0.4 : 0.6)); }
  return w;
}
const ground = (n) => (s) => {
  const f = fbm(s.x * 4 + 1, s.a * 4, s.b * 4 + 3, 5); let v = 176 + 46 * (f - 0.5) + 14 * (s.a < 0 ? -s.a : 0); let k = [v * 1.02, v, v * 0.95];
  if (n > 0) { const w = sea(s) * (0.86 + 0.28 * (f - 0.5)); k = [mix(k[0], 92, w), mix(k[1], 92, w), mix(k[2], 96, w)]; }
  if (n > 1) { const w = rays(s, n > 2); k = k.map((q) => mix(q, 236, w)); }
  return k;
};
const HOLES = craters(21, 150, { most: 0.06, keep: (o) => SEAS.every((v) => Math.acos(clamp(o[0] * v[0] + o[1] * v[1] + o[2] * v[2], -1, 1)) > v[3]) });
const FALLEN = craters(22, 110, { most: 0.045 }), NAMED = RAYED.map((o) => [o[0], o[1], o[2], o[4]]);

/* Earth and the Moon side by side at one scale, and the Moon's own sky. */
function pair(g, k) { const a = brief(k); if (a <= 0) return; const r = Math.min(k.w * 0.075, k.h * 0.1), x = k.wide ? k.w * 0.14 : k.w * 0.15, y = k.wide ? k.h * 0.27 : k.h * 0.16; g.globalAlpha = a; earth(g, x, y, r, k); smallMoon(g, x + r * 1.55, y, r * 0.2727); }
/* A world the size of Mars, half as wide as Earth, meets the young Earth. */
function struck(g, k) {
  const a = brief(k); if (a <= 0) return; const r = Math.min(k.w * 0.085, k.h * 0.12), x = k.wide ? k.w * 0.16 : k.w * 0.2, y = k.wide ? k.h * 0.3 : k.h * 0.17, e = smooth(0, 0.6, k.p), hit = smooth(0.55, 1, k.p), hot = (X, Y, R, c) => { const q = g.createRadialGradient(X - R * 0.35, Y - R * 0.3, R * 0.1, X, Y, R); q.addColorStop(0, c[0]); q.addColorStop(0.7, c[1]); q.addColorStop(1, c[2]); g.fillStyle = q; g.beginPath(); g.arc(X, Y, R, 0, TAU); g.fill(); };
  g.globalAlpha = a; hot(x, y, r, ["#d99a6a", "#8c4a2c", "#2c1710"]); const X = mix(x + r * 3.1, x + r * 1.16, e), Y = mix(y - r * 1.5, y - r * 0.55, e); hot(X, Y, r * 0.53, ["#d2a184", "#8a5038", "#28140e"]);
  if (hit > 0) { g.fillStyle = "#ffb066"; const v = rng(4); for (let i = 0; i < 70; i++) { const b = -0.45 + (v() + v() - 1) * 1.5, d = r * (1.02 + hit * 1.9 * v() ** 1.6), z = r * 0.034 * (0.4 + v()); g.globalAlpha = a * (0.3 + 0.6 * v()) * hit; g.beginPath(); g.arc(x + Math.cos(b) * d, y + Math.sin(b) * d, z, 0, TAU); g.fill(); } }
}
/* The ice, blue in the dark at each pole. */
function ice(g) { for (const [y, w] of [[-0.975, 0.2], [0.975, 0.2]]) for (let i = 0; i < 16; i++) { const u = chance(i) * 2 - 1, x = u * w, Y = y * Math.sqrt(1 - (x * 0.98) ** 2) * (1 - 0.03 * chance(i, 1)); g.fillStyle = "rgba(120,205,255,.9)"; g.beginPath(); g.ellipse(x, Y, 0.022 * (0.6 + chance(i, 2)), 0.007, 0, 0, TAU); g.fill(); } }
/* The space between, to scale: thirty Earths in a row, and the Moon. */
function row(g, k) {
  const a = brief(k); if (a <= 0) return; const D = (k.w * 0.9) / 31.3, x = k.w * 0.05, y = k.h * 0.94, n = Math.min(30, Math.floor(k.p * 31)); g.globalAlpha = a; earth(g, x + D / 2, y, D / 2, k); smallMoon(g, x + D * 31.15, y, Math.max(1.3, D * 0.136)); g.strokeStyle = "rgba(150,196,255,.85)"; g.fillStyle = "rgba(90,146,220,.28)"; g.lineWidth = 1; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(x + D * (1.5 + i), y, Math.max(1, D / 2 - 0.7), 0, TAU); g.fill(); g.stroke(); }
}
/* Earth with its seas drawn out toward the Moon and away from it; far more
   than they are. */
function tides(g, k) {
  const a = smooth(0, 0.2, k.p) * (k.hazy ? 0.5 : 1), r = Math.min(k.w * 0.06, k.h * 0.085), x = k.wide ? k.w * 0.86 : k.w * 0.8, y = k.wide ? k.h * 0.74 : k.h * 0.84, turn = Math.atan2(k.y - y, k.x - x), up = smooth(0.1, 1, k.p) * (1 + 0.04 * Math.sin(k.t * 0.6)); g.globalAlpha = a; g.save(); g.translate(x, y); g.rotate(turn); g.fillStyle = "rgba(96,170,236,.55)"; g.beginPath(); g.ellipse(0, 0, r * (1.04 + 0.3 * up), r * (1.04 - 0.02 * up), 0, 0, TAU); g.fill(); g.restore(); earth(g, x, y, r, k);
}
const way = (t) => [-0.16 + 0.42 * Math.sin((t - 0.5) * 3), -1.7 + 3.4 * t];
export const scene = {
  tilt: 0, roll: 0, big: [0.36, 0.3], small: [0.27, 0.24], earth: true, seed: 8,
  look: (n) => ({ skin: ground(n), rough: 0.09, light: [-0.58, 0.8, 0.14], dusk: [0, 0.02, 0.02], holes: n === 0 ? HOLES : n === 1 ? HOLES : [...HOLES, ...FALLEN, ...NAMED.slice(n > 2 ? 0 : 1)] }),
  things: [
    { skin: 0 }, { draw: pair, layer: "top" }, { draw: struck, layer: "top" }, { skin: 1, sweep: "spot", at: [-0.2, -0.3], reach: 1.6 }, { skin: 2, sweep: "all" }, { skin: 3, sweep: "spot", at: [place(-43, -11)[0], -place(-43, -11)[1]], reach: 1.9 },
    { plate: ice, reach: 1.05 }, { draw: row, layer: "top", away: true }, { draw: tides, layer: "top" }, { draw: craft(way, { of: "mapper", size: 0.13, trail: "206,220,255" }) },
  ],
};
