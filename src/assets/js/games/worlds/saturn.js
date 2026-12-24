/* Saturn, for World by World: its story and what is drawn. */
import { clamp, fbm, mix, noise, smooth, rng, craters } from "../worlds-art.js";
import { craft, ovals, spray } from "../worlds-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("saturn", `
  a People have watched Saturn since ancient times.
  b It has no ground, and its stripes are bands of cloud.
  c Bits of ice and rock make up its rings, and a few are mountain size.
  d The main rings are vast, yet in most places about thirty feet thick.
  e One crater on Mimas is a third as wide as the moon itself.
  f Jets on Enceladus throw ice and vapor from a hidden sea into space.
  g Tethys, Dione, and Rhea are cold moons made largely of ice.
  h Titan has clouds, rain, and lakes, but not of water.
  i Iapetus is dark as coal on one side and bright on the other.
  j Cassini flew between Saturn and its rings, where no craft had been.
`, "The ringed planet, with seven of its moons.");

const TILT = (22 * Math.PI) / 180, FLAT = 0.902, ROLL = -0.13;
/* THE RINGS, in the planet's own radii: how much light each distance holds,
   and its color. The edges are the rings' own, in km from the planet's middle,
   over half the width of 120,500 km (art/worlds/sources.json). The fine grain
   is chance. */
const KM = 60250, RD = 66900 / KM, RC = 74658 / KM, RB = 92000 / KM, RG = 117580 / KM, RA = 122170 / KM, RE = 136775 / KM, RF = 140180 / KM, GAP = 133590 / KM, GAPW = 325 / KM / 2;
let made = null;
function ring() {
  if (made) return made; const n = 3000, r = rng(77), out = new Array(n); let v = 0.5; const fine = []; for (let i = 0; i < n; i++) { v += (r() - 0.5) * 0.5; v += (0.5 - v) * 0.09; fine[i] = clamp(v); }
  for (let i = 0; i < n; i++) {
    const q = 1 + (i / n) * 1.4, f = fine[i], wide = noise(q * 26, 1.5, 2.5); let o = 0, k = [205, 186, 150];
    if (q > RD && q < RC) { o = 0.03 + 0.03 * f; k = [120, 112, 104]; }
    else if (q >= RC && q < RB) { o = mix(0.13, 0.34, smooth(RC, RB, q)) + 0.14 * (f - 0.5) + (q > 1.448 && q < 1.453 ? 0.3 : 0); k = [142, 130, 116]; }
    else if (q >= RB && q < RG) { const m = smooth(RB, 1.66, q), s = mix(0.76, 1.03, m) * (0.86 + 0.24 * f) * (0.9 + 0.2 * wide); o = mix(0.68, 0.97, m) + 0.12 * (f - 0.5); k = [232 * s, 211 * s, 172 * s]; }
    else if (q >= RG && q < RA) { o = 0.09 + 0.1 * f + (Math.abs(q - 1.993) < 0.012 ? 0.1 : 0); k = [128, 120, 110]; }
    else if (q >= RA && q < RE) { const s = 0.8 + 0.12 * f; o = Math.abs(q - GAP) < GAPW ? 0.05 : 0.7 + 0.1 * (f - 0.5) - 0.12 * smooth(2.03, 2.26, q); k = [212 * s, 197 * s, 170 * s]; }
    else if (Math.abs(q - RF) < 0.0035) { o = 0.34; k = [205, 195, 180]; }
    out[i] = o > 0 ? [clamp(o), ...k] : null;
  }
  return (made = out);
}
const ringAt = (q) => { const i = Math.floor(((q - 1) / 1.4) * 3000); return i < 0 || i >= 3000 ? null : ring()[i]; };

const BELT = [[-1, 168, 142, 104], [-0.86, 186, 156, 112], [-0.72, 206, 176, 128], [-0.6, 190, 158, 110], [-0.5, 216, 186, 136], [-0.38, 204, 170, 118], [-0.28, 226, 197, 146], [-0.17, 212, 178, 124], [-0.09, 240, 219, 175], [0.06, 248, 231, 193], [0.14, 234, 208, 158], [0.22, 214, 180, 127], [0.31, 230, 203, 152], [0.4, 208, 175, 124], [0.5, 222, 196, 150], [0.6, 197, 168, 124], [0.7, 207, 186, 148], [0.8, 178, 163, 138], [0.88, 160, 158, 150], [0.95, 140, 150, 158], [1.01, 118, 134, 152]];
const belt = (s) => { let i = 0; while (i < BELT.length - 2 && s > BELT[i + 1][0]) i++; const a = BELT[i], b = BELT[i + 1], k = smooth(a[0], b[0], s); return [mix(a[1], b[1], k), mix(a[2], b[2], k), mix(a[3], b[3], k)]; };
function clouds({ a: s, lat, lon }) {
  const cl = Math.cos(lat), X = Math.cos(lon) * cl, Y = Math.sin(lon) * cl, t = s + (fbm(X * 3 + 9, Y * 3 + 4, s * 17, 4) - 0.5) * 0.05 * (0.4 + Math.abs(s)), fine = noise(3.3, 8.1, t * 58) * 0.6 + noise(5.3, 2.1, t * 130) * 0.4, curl = fbm(X * 7, Y * 7, t * 40, 3), m = 0.9 + 0.13 * fine + 0.08 * (curl - 0.5); let k = belt(t);
  k = [k[0] * m, k[1] * m, k[2] * m * (0.98 + 0.04 * curl)];
  /* The six-sided stream around the north pole. */
  const col = Math.acos(clamp(s, -1, 1)); if (col < 0.5) { const six = ((lon + 9) % (Math.PI / 3)) - Math.PI / 6, e = col - (0.235 * Math.cos(Math.PI / 6)) / Math.cos(six), w = 1 - smooth(0, 0.012, Math.abs(e)); k = k.map((v, q) => v * (e < 0 ? [0.84, 0.9, 0.98][q] : 1) * (1 - 0.24 * w) * (col < 0.045 ? 0.68 : 1)); }
  return k;
}
/* The rings' shadow on the clouds. */
const shade = (s, L) => { if (s.a >= 0) return 1; const t = (-s.a * FLAT) / L[2], e = ringAt(Math.hypot(s.x + L[0] * t, s.b + L[1] * t)); return e ? 1 - 0.86 * e[0] : 1; };

const LIGHT = [-0.6, 0.68, 0.42];
const icy = (base, more) => (s) => { const n = 0.94 + 0.12 * fbm(s.x * 6 + 3, s.a * 6, s.b * 6 + 1, 4); return more ? more(s, base.map((v) => v * n)) : base.map((v) => v * n); };
const over = (k, to, w) => [mix(k[0], to[0], w), mix(k[1], to[1], w), mix(k[2], to[2], w)];
export const LOOK = {
  mimas: { skin: icy([196, 194, 190]), rough: 0.2, holes: craters(303, 80, { big: [[-0.34, 0.12, 0.33]] }) },
  enceladus: { skin: icy([240, 246, 252], (s, k) => { let c = k; const cut = Math.exp(-(((fbm(s.x * 2.4 + 2, s.a * 2.4 + 4, s.b * 2.4, 3) - 0.5) / 0.012) ** 2)) * 0.28; c = over(c, [150, 190, 220], cut); for (let i = 0; i < 4; i++) { const off = s.a + 0.5 + i * 0.09 + 0.05 * Math.sin(s.x * 5 + i) - s.x * 0.12, w = Math.exp(-((off / 0.016) ** 2)) * (1 - smooth(0.3, 0.62, Math.abs(s.x + 0.04))); c = over(c, [92, 160, 206], w * 0.8); } return c; }), rough: 0.06, holes: craters(404, 14) },
  tethys: { skin: icy([222, 220, 214], (s, k) => { const v = s.x + 0.42 + 0.18 * s.a * s.a - 0.05 * Math.sin(s.a * 9), w = Math.exp(-((v / 0.03) ** 2)); return over(k, [120, 118, 116], w * 0.7); }), rough: 0.12, holes: craters(505, 46, { big: [[0.3, 0.34, 0.36]] }) },
  dione: { skin: icy([204, 202, 200], (s, k) => { const v = Math.min(...[0, 1, 2].map((i) => Math.abs(fbm(s.x * 1.5 + i * 9, s.a * 1.5 + 4, s.b * 1.5, 3) - 0.5))), w = Math.exp(-((v / 0.011) ** 2)) * smooth(-0.35, 0.35, s.x + 0.2); return over(k, [250, 250, 250], w * 0.8); }), rough: 0.16, holes: craters(606, 40) },
  rhea: { skin: icy([198, 193, 186]), rough: 0.17, holes: craters(707, 80) },
  titan: { air: [206, 160, 190, 0.75, 15], skin: (s) => { const w = 0.92 + 0.1 * fbm(s.x * 2 + 5, s.a * 4 + 2, s.b * 2, 4), ground = fbm(s.x * 3.2 + 1, s.a * 3.2 + 6, s.b * 3 + 2, 5), dark = smooth(0.53, 0.63, ground) * smooth(0.25, 0.8, s.b) * 0.4, pole = smooth(0.55, 0.95, s.a) * 0.5; return over(over([226 * w, 158 * w, 66 * w], [128, 78, 38], dark), [190, 128, 84], pole); } },
  iapetus: { skin: icy([214, 204, 188], (s, k) => { const line = s.x + 0.16 * Math.sin(s.a * 3.1 + 0.6) + (fbm(s.x * 4 + 1, s.a * 4, s.b * 4, 4) - 0.5) * 0.55, w = smooth(-0.02, 0.07, line), ridge = Math.exp(-((s.a / 0.014) ** 2)) * 0.3; return over(over(k, [74, 55, 42], w), [20, 16, 14], ridge); }), rough: 0.14, holes: craters(909, 60) },
};
for (const v of Object.values(LOOK)) v.light = LIGHT;
const moon = (id, orbit, more) => ({ moon: id, look: LOOK[id], orbit, ...more });

/* Cassini comes from over the north, passes the gap in front, and goes on
   beneath the rings: seen through them from there. */
const CROSS = 0.605, way = (t) => [0.1 + 3.4 * (t - CROSS) ** 2, -1.9 + 3.8 * t];
export const scene = {
  tilt: TILT, roll: ROLL, flat: FLAT, big: [0.315, 0.2], small: [0.27, 0.104], ringAt, wide: 2.3,
  look: (n) => (n === 0 ? { skin: () => [222, 192, 142] } : { skin: clouds, ...(n === 2 ? { shade } : {}) }),
  /* The view has drawn back before the first moon, one line early. */
  things: [
    { skin: 0 }, { skin: 1, sweep: "pole" }, { ring: { from: 1, to: RG }, skin: 2, sweep: "all" }, { ring: { from: RG, to: 2.4 } },
    moon("mimas", [2.58, 0.9, 1, 0.05]),
    moon("enceladus", [2.83, 3.6, 1.45, 0.062], { own: spray }),
    { moons: [moon("tethys", [3.08, 5.6, 2, 0.066], { stand: [[-0.95, -0.42], [-0.42, -0.2], 0.66] }), moon("dione", [3.33, 2.1, 2.9, 0.068], { late: 0.33, stand: [[0.45, -0.62], [1.02, -0.32], 0.66] }), moon("rhea", [3.62, 4.3, 4.8, 0.08], { late: 0.6, stand: [[0.02, 0.86], [2.42, -0.12], 0.66] })] },
    moon("titan", [4.02, 0.35, 16.8, 0.15]),
    moon("iapetus", [4.5, 2.75, 83.8, 0.078], { tip: 0.17 }),
    { draw: craft(way, { cross: CROSS }), layer: "both" },
  ],
  drift: ovals([[0.5, 0.075, 0.03, 1], [0.44, 0.05, 0.018, 1], [0.28, 0.1, 0.022, -1], [0.23, 0.06, 0.016, 1], [0.6, 0.055, 0.02, -1], [0.1, 0.12, 0.018, 1], [0.35, 0.05, 0.014, 1], [-0.05, 0.09, 0.016, -1], [0.67, 0.04, 0.016, 1]], { line: 1, tilt: TILT, flat: FLAT, turn: 0.055 }),
};
