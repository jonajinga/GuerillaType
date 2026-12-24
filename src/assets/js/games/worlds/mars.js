/* Mars, for World by World: its story and what is drawn. We look down on the
   side with the great volcanoes and the long canyon, each laid where it is
   (art/worlds/sources.json). */
import { fbm, mix, smooth, TAU, craters, place, clamp, noise, rng } from "../worlds-art.js";
import { strew } from "../worlds-pencil.js";
import { tale } from "../constellations-rules.js";

const chance = strew(31);
export const story = tale("mars", `
  a Mars is about half as wide as Earth.
  b It is red because the iron in its dirt has rusted.
  c It has seasons, and ice lies at both its poles.
  d One canyon would reach from California to New York.
  e Its volcano Olympus Mons is the largest known on any planet.
  f Mars had rivers and lakes billions of years ago.
  g Now and then, storms of dust cover much of the planet.
  h Phobos creeps nearer, and will one day fall or break apart.
  i Loose dirt in its craters makes Deimos look smoother than Phobos.
  j In 2021 a small helicopter made the first powered flight there.
`, "The red planet, with its two small moons.");

const MID = -92, TILT = 0.2, at = (lat, lon) => place(lat, lon, MID), RAD = Math.PI / 180;
/* Where a place falls on the picture, as the ball is tilted: [x, y down]. */
const seen = ([x, a, b]) => [x, -(a * Math.cos(TILT) - b * Math.sin(TILT))];
const PEAKS = [[18.6, -134, 0.09], [11, -104.5, 0.062], [1.5, -113, 0.052], [-8.3, -120, 0.066], [40, -110, 0.15]].map(([a, b, w]) => [...at(a, b), w]);
const DARK = [[45, -32, 0.42, 0.9], [-26, -88, 0.16, 0.6], [-42, -60, 0.45, 0.65], [-45, -130, 0.5, 0.7], [-12, -40, 0.24, 0.5], [30, -75, 0.2, 0.35], [-30, -165, 0.35, 0.6]].map(([a, b, w, k]) => [...at(a, b), w, k]);
const arc = (s, o) => Math.acos(clamp(s.x * o[0] + s.a * o[1] + s.b * o[2], -1, 1));
const ground = (n) => (s) => {
  const f = fbm(s.x * 3.4 + 6, s.a * 3.4, s.b * 3.4 + 2, 5), g = fbm(s.x * 11, s.a * 11 + 4, s.b * 11, 3); let k = [178, 146, 122].map((v) => v * (0.84 + 0.32 * f));
  if (n > 0) {
    k = [214 * (0.84 + 0.3 * f), 122 * (0.8 + 0.34 * f + 0.06 * g), 74 * (0.78 + 0.34 * f)]; let w = 0; const rag = (fbm(s.x * 4 + 9, s.a * 4 + 1, s.b * 4, 5) - 0.5) * 0.8; for (const o of DARK) w = Math.max(w, (1 - smooth(o[3] * 0.5, o[3] * 1.05, arc(s, o) + rag * o[3])) * o[4]); k = [mix(k[0], 92, w * 0.75), mix(k[1], 60, w * 0.75), mix(k[2], 50, w * 0.75)];
  }
  if (n > 1) { const rag = (fbm(s.x * 7, s.a * 7, s.b * 7 + 5, 4) - 0.5) * 0.09, w = Math.max(smooth(0.93, 0.955, s.a + rag * 0.8), smooth(0.955, 0.975, -s.a + rag * 0.6)); const swirl = 0.93 + 0.07 * Math.sin(s.lon * 3 + s.a * 90); k = [mix(k[0], 244 * swirl, w), mix(k[1], 244 * swirl, w), mix(k[2], 248 * swirl, w)]; }
  if (n > 2) {
    /* The canyon: a long torn cut a little south of the middle. */
    const lat = s.lat / RAD, lon = s.lon / RAD + MID, t = (lon + 100) / 66; if (t > -0.05 && t < 1.1) { const u = clamp(t), mid = -7 - 6.5 * Math.sin(u * 2.2) + 3.2 * (noise(lon * 0.22, 3, 1) - 0.5) + (u > 0.85 ? (u - 0.85) * 40 : 0), wide = (0.9 + 4.4 * Math.exp(-(((u - 0.42) / 0.2) ** 2)) + 0.6 * noise(lon * 0.6, 9, 2)) * smooth(-0.05, 0.06, t) * (1 - smooth(0.92, 1.1, t)), d = (lat - mid) / Math.max(0.05, wide), w = 1 - smooth(0.6, 1.05, Math.abs(d)); k = [mix(k[0], 74, w * 0.85), mix(k[1], 36, w * 0.85), mix(k[2], 28, w * 0.85)]; const lip = Math.exp(-(((d + 1.15) / 0.3) ** 2)) * 0.45 * smooth(-0.05, 0.1, t) * (1 - smooth(0.9, 1.05, t)); k = k.map((v, i) => mix(v, [248, 176, 124][i], lip)); }
  }
  if (n > 3) for (const [i, o] of PEAKS.entries()) { const d = arc(s, o) / o[3]; if (d > 1.7) continue; const lit = (s.x - o[0]) * -0.62 + (s.a - o[1]) * 0.55, side = clamp(lit / o[3], -1, 1) * (1 - smooth(0.85, 1.25, d)) * smooth(0.12, 0.35, d); k = k.map((v) => v * (1 + 0.42 * side)); if (i === 0) { const cliff = Math.exp(-(((d - 1.02) / 0.09) ** 2)) * 0.35; k = k.map((v) => v * (1 - cliff)); } const pit = 1 - smooth(0.13, 0.19, d); k = k.map((v) => v * (1 - 0.5 * pit)); }
  return k;
};
/* Rivers that are gone: small ones run together into a large one, and that
   into a lake: in the old ground of the south, and out of the canyon's east
   end to the low plain. They come up out of the ground, and dry again. */
const RIVERS = (() => {
  const r = rng(6), out = []; const run = (x, y, a, n, w) => { const pts = [[x, y]]; let turn = 0; for (let i = 0; i < n; i++) { turn = turn * 0.6 + (r() - 0.5) * 0.5; a += turn; x += Math.cos(a) * 0.028; y += Math.sin(a) * 0.028; pts.push([x, y]); if (w > 0.004 && i > 1 && r() < 0.34) run(x, y, a + (r() < 0.5 ? -0.75 : 0.75), Math.round(n * 0.5 + r() * 3), w * 0.62); } out.push([w, pts]); };
  for (const [x, y, a, n] of [[0.44, -0.3, 1.5, 12], [0.44, -0.3, 2.6, 8], [-0.16, 0.5, 2.1, 9], [0.16, 0.52, 1.1, 9]]) run(x, y, a, n, 0.013); return out;
})();
function rivers(g) {
  g.beginPath(); g.arc(0, 0, 0.985, 0, TAU); g.clip(); g.lineCap = g.lineJoin = "round"; for (const [w, pts] of RIVERS) { g.lineWidth = w; g.strokeStyle = "#3f8fc4"; g.beginPath(); for (const v of pts) g.lineTo(...v); g.stroke(); }
  g.fillStyle = "#3f8fc4"; for (const [x, y, a, b] of [[0.45, -0.32, 0.06, 0.05], [-0.15, 0.48, 0.055, 0.035], [0.17, 0.5, 0.06, 0.035]]) { g.beginPath(); for (let i = 0; i < 40; i++) { const t = (i / 40) * TAU, q = 1 + 0.12 * Math.sin(3 * t + x * 9) + 0.07 * Math.sin(5 * t + y * 9); g.lineTo(x + Math.cos(t) * a * q, y + Math.sin(t) * b * q); } g.fill(); }
  /* They fade toward the night, as the ground does. */
  const q = g.createRadialGradient(-0.45, -0.35, 0.85, -0.45, -0.35, 1.25); q.addColorStop(0, "rgba(0,0,0,0)"); q.addColorStop(1, "#000"); g.globalCompositeOperation = "destination-out"; g.fillStyle = q; g.fillRect(-1, -1, 2, 2);
}
/* The dust: a veil over most of the disk, drawn once. */
function dust(g) { const r = rng(17); g.save(); g.beginPath(); g.arc(0, 0, 0.995, 0, TAU); g.clip(); g.fillStyle = "rgba(196,132,84,.55)"; g.fillRect(-1, -1, 2, 2); for (let i = 0; i < 220; i++) { const x = r() * 2 - 1, y = r() * 2 - 1, s = 0.08 + 0.24 * r(), q = g.createRadialGradient(0, 0, 0, 0, 0, 1), c = r() < 0.6 ? "226,170,118" : "168,104,64"; q.addColorStop(0, `rgba(${c},.26)`); q.addColorStop(1, `rgba(${c},0)`); g.save(); g.translate(x, y); g.rotate(-0.2 + 0.5 * r()); g.scale(s * 1.9, s * 0.7); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); } const e = g.createRadialGradient(-0.4, -0.35, 0.3, 0, 0, 1.05); e.addColorStop(0, "rgba(20,8,4,0)"); e.addColorStop(1, "rgba(16,8,8,.82)"); g.fillStyle = e; g.fillRect(-1, -1, 2, 2); g.restore(); }
/* A small moon is no ball. */
const lump = (a, list) => list.reduce((s, [n, k, b]) => s + k * Math.cos(n * a + b), 1);
const rock = (tone) => (s) => { const f = fbm(s.x * 5 + 2, s.a * 5, s.b * 5 + 4, 4); return tone.map((v) => v * (0.82 + 0.36 * f)); };
const LIGHT = [-0.6, 0.68, 0.42];
/* The helicopter over its own ground, in a round window: two long blades that
   turn too fast to be seen as more than a pale ring. */
function flight(g, k) {
  const a = smooth(0, 0.12, k.p) * (k.hazy ? 0.55 : 1), r = Math.min(k.w * 0.13, k.h * 0.19), x = k.wide ? k.w * 0.15 : k.w * 0.2, y = k.wide ? k.h * 0.32 : k.h * 0.2, up = smooth(0.1, 0.95, k.p) * 0.62 + (k.gone > 0 ? 0.03 * Math.sin(k.t * 0.8) * k.gone : 0); g.globalAlpha = a; g.save(); g.translate(x, y); g.scale(r, r); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.save(); g.clip();
  const sky = g.createLinearGradient(0, -1, 0, 0.6); sky.addColorStop(0, "#8d6a55"); sky.addColorStop(1, "#d9ae86"); g.fillStyle = sky; g.fillRect(-1, -1, 2, 2); g.fillStyle = "#a8663f"; g.beginPath(); g.moveTo(-1, 0.34); g.quadraticCurveTo(-0.5, 0.18, -0.1, 0.32); g.quadraticCurveTo(0.5, 0.16, 1, 0.36); g.lineTo(1, 1); g.lineTo(-1, 1); g.fill(); const soil = g.createLinearGradient(0, 0.4, 0, 1); soil.addColorStop(0, "#b8714a"); soil.addColorStop(1, "#7c4128"); g.fillStyle = soil; g.fillRect(-1, 0.45, 2, 0.6); g.fillStyle = "rgba(70,32,20,.55)"; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(chance(i) * 2 - 1, 0.55 + chance(i, 1) * 0.42, 0.03 + 0.03 * chance(i, 2), 0.014, 0, 0, TAU); g.fill(); }
  g.fillStyle = `rgba(60,26,16,${0.5 - 0.25 * up})`; g.beginPath(); g.ellipse(0.02, 0.74, 0.34 - 0.08 * up, 0.045, 0, 0, TAU); g.fill();
  g.translate(0, 0.5 - up); g.strokeStyle = "#2c2a2c"; g.lineWidth = 0.026; g.lineCap = "round"; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.06, 0.02); g.lineTo(s * 0.3, 0.23); g.moveTo(s * 0.04, 0.02); g.lineTo(s * 0.14, 0.21); g.stroke(); } g.fillStyle = "#c4c0b6"; g.fillRect(-0.09, -0.06, 0.18, 0.15); g.fillStyle = "#6f6c69"; g.fillRect(0.02, -0.06, 0.07, 0.15); g.fillStyle = "#3a3838"; g.fillRect(-0.018, -0.36, 0.036, 0.3); g.fillStyle = "#27406f"; g.fillRect(-0.1, -0.385, 0.2, 0.03);
  for (const Y of [-0.16, -0.27]) { g.fillStyle = "rgba(240,240,244,.24)"; g.beginPath(); g.ellipse(0, Y, 0.62, 0.035, 0, 0, TAU); g.fill(); g.strokeStyle = "rgba(250,250,252,.5)"; g.lineWidth = 0.008; g.stroke(); }
  g.restore(); g.strokeStyle = "rgba(255,226,196,.75)"; g.lineWidth = 2 / r; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.stroke(); g.restore();
}
const spot = (lat, lon, reach) => ({ sweep: "spot", at: seen(at(lat, lon)), reach });
export const scene = {
  tilt: TILT, roll: 0.05, big: [0.34, 0.29], small: [0.27, 0.17], seed: 52,
  look: (n) => ({ skin: ground(n), rough: 0.05, air: [232, 170, 128, 0.35, 22], holes: craters(33, 46, { most: 0.035, keep: (o) => o[1] < -0.25 || o[0] > 0.62 }), dusk: [0.05, 0.12, 0.1] }),
  things: [
    { skin: 0 }, { skin: 1, sweep: "pole" }, { skin: 2, sweep: "all" }, { skin: 3, ...spot(-9, -66, 0.75) }, { skin: 4, ...spot(12, -122, 0.62) }, { plate: rivers, reach: 1, brief: true }, { plate: dust, reach: 1, brief: true },
    { moon: "phobos", orbit: [1.7, 0.7, 0.62, 0.06], look: { skin: rock([150, 134, 122]), rough: 0.16, light: LIGHT, holes: craters(61, 46, { most: 0.12, big: [[-0.52, 0.2, 0.4]] }), shape: (a) => lump(a, [[2, 0.1, 0.4], [3, 0.045, 1], [5, 0.02, 2]]) } },
    { moon: "deimos", orbit: [2.7, 3.7, 2.2, 0.045], look: { skin: rock([182, 162, 140]), rough: 0.05, light: LIGHT, holes: craters(62, 12, { most: 0.09 }), shape: (a) => lump(a, [[2, 0.075, 1.4], [3, 0.02, 0.3], [4, 0.012, 1]]) } },
    { draw: flight, layer: "top" },
  ],
};
