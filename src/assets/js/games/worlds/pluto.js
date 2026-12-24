/* Pluto, for World by World: its story and what is drawn. */
import { fbm, mix, noise, smooth, craters, TAU } from "../worlds-art.js";
import { craft, brief, earth, strew } from "../worlds-pencil.js";
import { tale } from "../constellations-rules.js";

const chance = strew(22);
export const story = tale("pluto", `
  a Pluto was found in 1930, and was long called the ninth planet.
  b Since 2006 it has been called a dwarf planet.
  c It is only about a fifth as wide as Earth.
  d It has a great pale region in the shape of a heart.
  e The left half of the heart is a sheet of frozen nitrogen.
  f Its mountains are great blocks of water ice.
  g A trip around the Sun takes it 248 years.
  h Its largest moon, Charon, is half as wide as Pluto itself.
  i The two always turn the same faces toward each other.
  j New Horizons flew past in 2015, after a trip of nine years.
`, "A small far world with a heart, and Charon beside it.");

/* The heart: two lobes and a point, a little right of the middle. */
const heart = (x, y) => { const X = (x - 0.12) / 0.62, Y = (y + 0.02) / 0.56, rag = 0.5 * (fbm(x * 6 + 3, y * 6, 2, 5) - 0.5); const l = Math.hypot((X + 0.36) / 0.44, (Y - 0.18) / 0.62), r = Math.hypot((X - 0.4) / 0.46, (Y - 0.26) / 0.5), low = Y < 0.1 && Y > -0.95 ? Math.abs(X + 0.06 + 0.1 * Y) / (0.76 * (1 - ((0.1 - Y) / 1.05) ** 1.3) + 0.001) : 9; return Math.min(l, r, low) + rag; };
const ground = (n) => (s) => {
  const f = fbm(s.x * 4 + 2, s.a * 4, s.b * 4 + 5, 5), g = fbm(s.x * 10, s.a * 10 + 3, s.b * 10, 4), belt = smooth(0.12, -0.12, s.a + 0.18 + (fbm(s.x * 3 + 4, s.a * 3, s.b * 3, 4) - 0.5) * 0.7) * smooth(-0.75, -0.4, s.a) * (0.35 + 0.65 * smooth(0.25, -0.15, s.x)); let k = [mix(206, 112, belt * (n ? 0.9 : 0.35)), mix(180, 70, belt * (n ? 0.9 : 0.35)), mix(150, 52, belt * (n ? 0.9 : 0.35))].map((v) => v * (0.78 + 0.44 * f)); const top = smooth(0.62, 0.95, s.a); k = [mix(k[0], 222, top * 0.5), mix(k[1], 194, top * 0.5), mix(k[2], 150, top * 0.5)];
  if (n > 1) { const w = (1 - smooth(0.82, 1.12, heart(s.x, s.a))) * (s.x > 0.12 ? 1 - 0.2 * smooth(0.12, 0.3, s.x) * smooth(0.35, 0.6, f + 0.1) : 1); k = [mix(k[0], 238 - 14 * g, w), mix(k[1], 222 - 16 * g, w), mix(k[2], 198 - 18 * g, w)];
    const plain = w * smooth(0.18, 0.02, s.x - 0.1 * s.a); if (n > 2 && plain > 0) { const cx = s.x * 13 + 0.7 * noise(s.x * 9, s.a * 9, 1), cy = s.a * 13 + 0.7 * noise(s.x * 9 + 5, s.a * 9, 1); let a = 9, b = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const X = Math.floor(cx) + i, Y = Math.floor(cy) + j, d = Math.hypot(X + 0.2 + 0.6 * noise(X * 1.7, Y * 2.3, 9) - cx, Y + 0.2 + 0.6 * noise(X * 2.9, Y * 1.3, 4) - cy); if (d < a) { b = a; a = d; } else if (d < b) b = d; } const seam = 1 - smooth(0.02, 0.12, b - a); k = [mix(k[0], 246, plain * 0.6), mix(k[1], 234, plain * 0.6), mix(k[2], 214, plain * 0.6)].map((v) => v * (1 - 0.13 * seam * plain)); }
    if (n > 3) { const e = heart(s.x, s.a), rim = Math.exp(-(((e - 0.98) / 0.1) ** 2)) * smooth(0.02, -0.12, s.x - 0.02) * smooth(0.45, 0.3, s.a), p = noise(s.x * 34, s.a * 34, 2), q = noise(s.x * 34 + 0.5, s.a * 34 - 0.5, 2); k = k.map((v, i) => mix(v, [226, 224, 226][i] * (0.55 + 1.9 * Math.max(0, p - q + 0.24)), rim * smooth(0.4, 0.55, p) * 0.95)); } }
  return k;
};
const CHARON = { light: [-0.6, 0.68, 0.42], rough: 0.13, holes: craters(95, 70, { most: 0.07 }), skin: (s) => { const f = fbm(s.x * 5 + 1, s.a * 5, s.b * 5, 5), cap = smooth(0.62, 0.92, s.a + 0.12 * (f - 0.5)), v = s.a + 0.04 - 0.12 * s.x + (noise(s.x * 9, 3, 1) - 0.5) * 0.08, cut = Math.exp(-((v / 0.022) ** 2)) * smooth(-0.95, -0.4, s.x) * smooth(0.95, 0.5, s.x); return [mix(172, 142, cap), mix(168, 94, cap), mix(164, 78, cap)].map((q) => q * (0.78 + 0.44 * f) * (1 - 0.45 * cut)); } };
function pair(g, k) { const a = brief(k); if (a <= 0) return; const r = Math.min(k.w * 0.075, k.h * 0.1), x = k.wide ? k.w * 0.14 : k.w * 0.15, y = k.wide ? k.h * 0.27 : k.h * 0.16, X = x + r * 1.5; g.globalAlpha = a; earth(g, x, y, r, k); const q = g.createRadialGradient(X - r * 0.07, y - r * 0.06, 0, X, y, r * 0.186); q.addColorStop(0, "#f0dcc0"); q.addColorStop(0.7, "#b3906c"); q.addColorStop(1, "#33271c"); g.fillStyle = q; g.beginPath(); g.arc(X, y, r * 0.186, 0, TAU); g.fill(); }
/* The others like it, far out: small worlds in a wide belt. */
function belt(g, k) { const a = brief(k); if (a <= 0) return; for (let i = 0; i < 46; i++) { const u = chance(i), v = chance(i, 1), x = -2.6 + u * 5.2, y = 0.95 - 0.42 * x + (v - 0.5) * 1.1; if (Math.hypot(x, y) < 1.15) continue; const s = 0.012 + 0.03 * chance(i, 2) ** 2; g.globalAlpha = a * smooth((i / 46) * 0.7, (i / 46) * 0.7 + 0.2, k.p) * 0.9; const q = g.createRadialGradient(x - s * 0.4, y - s * 0.4, 0, x, y, s); q.addColorStop(0, "#efe2d0"); q.addColorStop(0.7, "#a08a76"); q.addColorStop(1, "#2a221c"); g.fillStyle = q; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } }
/* Its long uneven path, across that of Neptune. */
function trip(g, k) { const a = brief(k); if (a <= 0) return; const r = Math.min(k.w * 0.13, k.h * 0.19), x = k.wide ? k.w * 0.15 : k.w * 0.2, y = k.wide ? k.h * 0.3 : k.h * 0.18, A = 39.5 / 49.3, E = 0.249, B = A * Math.sqrt(1 - E * E); g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(r, r); g.lineWidth = 1.4 / r; g.strokeStyle = "rgba(150,196,240,.5)"; g.beginPath(); g.arc(0, 0, 30.1 / 49.3, 0, TAU); g.stroke(); g.strokeStyle = "rgba(220,200,176,.4)"; g.beginPath(); g.ellipse(A * E, 0, A, B, 0, 0, TAU); g.stroke(); g.fillStyle = "#ffd36e"; g.beginPath(); g.arc(0, 0, 0.035, 0, TAU); g.fill(); const u = Math.PI - k.p * TAU; g.strokeStyle = "#ecd2b0"; g.lineWidth = 2.4 / r; g.beginPath(); g.ellipse(A * E, 0, A, B, 0, u, Math.PI); g.stroke(); g.fillStyle = "#f6e4cc"; g.beginPath(); g.arc(A * E + Math.cos(u) * A, Math.sin(u) * B, 0.055, 0, TAU); g.fill(); g.restore(); }
export const scene = {
  tilt: 0.08, roll: -0.1, big: [0.34, 0.29], small: [0.25, 0.17], seed: 99, earth: true,
  look: (n) => ({ skin: ground(n || 1), rough: 0.08, air: [150, 180, 226, 0.22, 26], dusk: [0, 0.03, 0.02], holes: craters(94, 70, { most: 0.05, keep: (o) => heart(o[0], o[1]) > 1.12 }) }),
  things: [{ skin: 0 }, { draw: belt, layer: "back" }, { draw: pair, layer: "top" }, { skin: 2, sweep: "spot", at: [0.12, -0.02], reach: 1.4 }, { skin: 3, sweep: "spot", at: [-0.1, -0.08], reach: 0.5 }, { skin: 4, sweep: "all" }, { draw: trip, layer: "top" }, { moon: "charon", look: CHARON, orbit: [2.35, 0.5, 6.4, 0.5] }, { draw: faces, layer: "back" }, { draw: craft((t) => [-1.8 + 3.6 * t, 1.3 - 2.3 * t], { of: "horizons", size: 0.15, trail: "255,232,196" }) }],
};
/* The line between them, which never turns away from either. */
function faces(g, k) { const a = smooth(0, 0.3, k.p) * (1 - smooth(0.4, 1, k.gone)) * (k.hazy ? 0.4 : 1), o = k.moonAt && k.moonAt("charon"); if (a <= 0 || !o) return; const l = Math.hypot(o.x, o.y); g.globalAlpha = a * 0.8; g.strokeStyle = "#e8eeff"; g.lineWidth = Math.max(k.unit, 0.008); g.setLineDash([0.05, 0.05]); g.beginPath(); g.moveTo((o.x / l) * 1.02, (o.y / l) * 1.02); g.lineTo(o.x * (1 - 0.5 / l), o.y * (1 - 0.5 / l)); g.stroke(); g.setLineDash([]); }
