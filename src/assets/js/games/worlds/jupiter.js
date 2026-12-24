/* Jupiter, for World by World: its story and what is drawn. */
import { fbm, mix, noise, smooth, TAU, craters, rng } from "../worlds-art.js";
import { craft, ovals } from "../worlds-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("jupiter", `
  a Jupiter is the largest planet, eleven times as wide as Earth.
  b Its stripes are cold clouds that winds blow east and west.
  c The Great Red Spot is a storm wider than Earth.
  d No planet has a shorter day: it turns in less than ten hours.
  e Its rings are dark and hard to see, and were first found in 1979.
  f Io has hundreds of volcanoes, and lakes of melted rock.
  g Under the ice of Europa there may be a salty sea.
  h Ganymede is the largest moon of any planet, wider than Mercury.
  i Callisto, the third largest moon, may hide a salty sea too.
  j Juno flew over the poles and found great storms crowded there.
`, "The largest planet, with its four great moons.");

const TILT = 0.1, FLAT = 0.935, ROLL = 0.05;
const BELT = [[-1, 128, 122, 124], [-0.86, 150, 138, 130], [-0.72, 186, 166, 146], [-0.62, 164, 134, 110], [-0.54, 214, 194, 166], [-0.44, 190, 148, 112], [-0.33, 232, 212, 180], [-0.27, 164, 96, 60], [-0.16, 176, 106, 66], [-0.1, 238, 218, 184], [0.02, 248, 234, 206], [0.1, 236, 206, 160], [0.14, 152, 84, 52], [0.27, 182, 114, 74], [0.32, 238, 220, 188], [0.42, 206, 172, 136], [0.48, 230, 212, 182], [0.57, 180, 154, 128], [0.68, 194, 178, 158], [0.82, 146, 138, 134], [1.01, 116, 116, 122]];
const belt = (s) => { let i = 0; while (i < BELT.length - 2 && s > BELT[i + 1][0]) i++; const a = BELT[i], b = BELT[i + 1], k = smooth(0, 1, smooth(a[0], b[0], s)); return [mix(a[1], b[1], k), mix(a[2], b[2], k), mix(a[3], b[3], k)]; };
/* The Red Spot, as it now is, a little wider than one Earth, which is an
   eleventh of Jupiter: its half width and half height. */
const SPOT = { lat: -0.38, lon: -0.12, a: 0.115, b: 0.082 };
const clouds = (n) => (s) => {
  const cl = Math.cos(s.lat), X = Math.sin(s.lon) * cl, Y = Math.cos(s.lon) * cl; let u = (s.lon - SPOT.lon) * cl / SPOT.a, v = (s.lat - SPOT.lat) / SPOT.b, d = Math.hypot(u, v), warp = 0;
  /* The bands part round the spot, and are torn behind it. */
  if (n > 1) { warp = (v < 0 ? -1 : 1) * 0.05 * Math.exp(-((d - 0.8) ** 2) / 1.6) * (d > 0.9 ? 1 : 0); if (u < -1 && u > -9 && Math.abs(v) < 1.6) warp += (fbm(X * 22, Y * 22, s.a * 22, 3) - 0.5) * 0.14 * smooth(-1, -2, u) * smooth(-9, -4, u) * (1 - Math.abs(v) / 1.6); }
  const rough = Math.exp(-(((Math.abs(s.a) - 0.16) / 0.2) ** 2)), t = s.a - warp + (fbm(X * 4 + 9, Y * 4 + 4, s.a * 20, 4) - 0.5) * (0.035 + 0.06 * rough), fine = noise(3.3, 8.1, t * 46) * 0.5 + noise(5.3, 2.1, t * 110) * 0.5, curl = fbm(X * 9 + t * 8, Y * 9, t * 46, 4), m = 0.86 + 0.14 * fine + 0.2 * (curl - 0.5); let k = belt(t).map((q) => q * m);
  if (n > 1 && d < 1.5) { const ang = Math.atan2(v, u), arm = 0.94 + 0.09 * Math.sin(d * 13 - ang * 2) + 0.12 * (noise(u * 4, v * 4, 6) - 0.5), rim = Math.exp(-(((d - 1.12) / 0.16) ** 2)), w = 1 - smooth(0.92, 1.06, d); k = k.map((q, i) => mix(q, [246, 230, 204][i], rim * 0.75)); k = k.map((q, i) => mix(q, [mix(214, 192, 1 - d), mix(116, 92, 1 - d), 74][i] * arm, w)); }
  return k;
};
const ringAt = (q) => { if (q < 1.42 || q > 1.812) return null; const o = q > 1.72 ? 0.3 * (1 - 0.35 * smooth(1.8, 1.812, q)) : 0.055 * smooth(1.42, 1.6, q); return [o, 176, 140, 118]; };
/* One bead goes round as the planet turns, once in ten seconds for ten hours. */
function turn(g, k) {
  const a = smooth(0, 0.15, k.p) * (1 - smooth(0.3, 0.95, k.gone)) * (k.hazy ? 0.5 : 1); if (a <= 0) return; const B = Math.sin(TILT) + 0.06, r = 1.09, w = k.still ? 0.9 : (k.t * TAU) / 9.9; g.lineWidth = Math.max(k.unit, 0.008); g.strokeStyle = "#cfe0ff"; g.lineCap = "round";
  for (let i = 0; i < 26; i++) { const x = w - (i / 26) * 2.2 * k.p; if (Math.sin(x) < -0.02) continue; g.globalAlpha = a * (1 - i / 26) * 0.9; g.beginPath(); g.ellipse(0, 0, r, r * B, 0, -x + Math.PI, -x + Math.PI + 0.09); g.stroke(); } if (Math.sin(w) > 0) { g.globalAlpha = a; g.fillStyle = "#fff"; g.beginPath(); g.arc(-Math.cos(w) * r, Math.sin(w) * r * B, 0.022, 0, TAU); g.fill(); }
}
const LIGHT = [-0.6, 0.68, 0.42], over = (k, to, w) => [mix(k[0], to[0], w), mix(k[1], to[1], w), mix(k[2], to[2], w)];
const IOPITS = (() => { const r = rng(71); return Array.from({ length: 34 }, () => { const u = r() * 1.8 - 0.9, a = r() * Math.PI, q = Math.sqrt(1 - u * u); return [Math.cos(a) * q, u, Math.sin(a) * q, 0.012 + 0.032 * r() ** 2]; }); })();
export const LOOK = {
  io: { skin: (s) => { const f = fbm(s.x * 3 + 2, s.a * 3, s.b * 3, 5), g = fbm(s.x * 7, s.a * 7 + 5, s.b * 7, 4); let k = over([232, 206, 118], [246, 240, 212], smooth(0.5, 0.66, f)); k = over(k, [206, 134, 58], smooth(0.52, 0.7, g) * 0.75); k = over(k, [150, 96, 60], smooth(0.55, 0.95, Math.abs(s.a)) * 0.6); for (const [i, o] of IOPITS.entries()) { const d = Math.hypot(s.x - o[0], s.a - o[1], s.b - o[2]) / o[3]; if (d < 2.6) k = over(k, i % 5 === 0 ? [214, 82, 40] : [250, 240, 200], (1 - smooth(1.2, 2.6, d)) * 0.5); if (d < 1) k = over(k, i % 3 === 0 ? [255, 122, 40] : [52, 34, 28], 1 - smooth(0.7, 1, d)); } return k; } },
  europa: { skin: (s) => { const f = fbm(s.x * 3 + 4, s.a * 3 + 1, s.b * 3, 5); let k = over([232, 226, 214], [186, 150, 120], smooth(0.5, 0.72, f) * 0.6); for (let i = 0; i < 9; i++) { const a = i * 0.71, v = s.x * Math.cos(a) + s.a * Math.sin(a) + 0.28 * Math.sin(i * 2.3) + 0.1 * s.b * Math.cos(i * 4) + 0.04 * Math.sin((s.x * Math.sin(a) - s.a * Math.cos(a)) * 5 + i), w = Math.exp(-((v / 0.011) ** 2)); k = over(k, [138, 78, 52], w * 0.75); } const c = Math.abs(fbm(s.x * 4 + 7, s.a * 4, s.b * 4, 3) - 0.5); return over(k, [150, 92, 64], Math.exp(-((c / 0.008) ** 2)) * 0.55); }, rough: 0.02, holes: craters(81, 4, { most: 0.03 }) },
  ganymede: { skin: (s) => { const f = fbm(s.x * 2 + 6, s.a * 2 + 3, s.b * 2, 4), g = fbm(s.x * 7, s.a * 7, s.b * 7 + 3, 4), old = smooth(0.49, 0.54, f), groove = 0.97 + 0.035 * Math.sin((s.x * 0.8 + s.a * 0.6 + 1.1 * fbm(s.x * 2.2, s.a * 2.2, 4, 2)) * 60) * (1 - old); const k = over([188, 178, 164], [112, 98, 86], old).map((v) => v * (0.82 + 0.36 * g) * groove); return over(k, [232, 234, 236], smooth(0.78, 0.94, Math.abs(s.a) + 0.1 * (g - 0.5)) * 0.6); }, rough: 0.05, holes: craters(82, 40, { most: 0.05 }) },
  callisto: { skin: (s) => { const f = fbm(s.x * 5, s.a * 5 + 3, s.b * 5, 5), r = fbm(s.x * 26, s.a * 26, s.b * 26, 2), d = Math.hypot(s.x + 0.3, s.a - 0.22, s.b - 0.93); let k = [108, 94, 82].map((v) => v * (0.76 + 0.48 * f)); k = over(k, [226, 222, 214], smooth(0.66, 0.74, r) * 0.7); if (d < 0.6) k = over(k, [196, 186, 172], (1 - smooth(0.08, 0.16, d)) * 0.7 + 0.24 * Math.exp(-((Math.sin(d * 48) - 1) ** 2) * 4) * (1 - d / 0.6)); return k; }, rough: 0.11, holes: craters(83, 110, { most: 0.06 }) },
};
for (const v of Object.values(LOOK)) v.light = LIGHT;
const moon = (id, orbit, more) => ({ moon: id, look: LOOK[id], orbit, ...more });
/* Io's tall plumes, at its edge. */
function plumes(g, { r, layer, t }) { if (layer !== "back" || r < 6) return; const a = g.globalAlpha; for (const [w, h] of [[-0.5, 0.34], [2.3, 0.26], [3.7, 0.2]]) { g.save(); g.rotate(w); const q = g.createRadialGradient(1, 0, 0, 1, 0, h * (1 + 0.05 * Math.sin(t * 0.7 + w))); q.addColorStop(0, "rgba(236,226,255,.6)"); q.addColorStop(0.55, "rgba(190,200,255,.24)"); q.addColorStop(1, "rgba(180,190,255,0)"); g.fillStyle = q; g.beginPath(); g.ellipse(1, 0, h, h * 0.75, 0, 0, TAU); g.fill(); g.restore(); } g.globalAlpha = a; }
/* The storms at the north pole, seen from above in a round window: one, and
   eight about it. */
function storms(g, k) {
  const a = smooth(0, 0.14, k.p) * (k.hazy ? 0.55 : 1), r = Math.min(k.w * 0.13, k.h * 0.19), x = k.wide ? k.w * 0.15 : k.w * 0.2, y = k.wide ? k.h * 0.32 : k.h * 0.2; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(r, r); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.save(); g.clip(); const q = g.createRadialGradient(0, 0, 0.1, 0, 0, 1); q.addColorStop(0, "#33405e"); q.addColorStop(0.7, "#58627c"); q.addColorStop(1, "#8f857c"); g.fillStyle = q; g.fillRect(-1, -1, 2, 2);
  const one = (X, Y, s, w) => { g.save(); g.translate(X, Y); g.rotate(w - k.t * 0.12); g.scale(s, s); const e = g.createRadialGradient(0, 0, 0, 0, 0, 1); e.addColorStop(0, "#1f2a44"); e.addColorStop(0.18, "#d9dfec"); e.addColorStop(0.6, "#8d99b6"); e.addColorStop(1, "rgba(70,82,112,0)"); g.fillStyle = e; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.strokeStyle = "rgba(240,244,252,.55)"; g.lineWidth = 0.07; g.lineCap = "round"; for (let i = 0; i < 4; i++) { g.beginPath(); for (let j = 0; j <= 14; j++) { const d = 0.2 + (j / 14) * 0.68, b = (i * TAU) / 4 + d * 3.4; g.lineTo(Math.cos(b) * d, Math.sin(b) * d); } g.stroke(); } g.restore(); };
  for (let i = 0; i < 9; i++) { const s = smooth(i * 0.09, i * 0.09 + 0.24, k.p); if (s <= 0) continue; if (i === 0) one(0, 0, 0.25 * s, 0); else { const b = (i * TAU) / 8; one(Math.cos(b) * 0.56, Math.sin(b) * 0.56, 0.235 * s, i); } }
  g.restore(); g.strokeStyle = "rgba(214,224,246,.75)"; g.lineWidth = 2 / r; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.stroke(); g.restore();
}
const fly = craft((t) => [0.16 - 1.5 * (t - 0.5) ** 2, -1.75 + 3.5 * t], { of: "juno", size: 0.15, trail: "206,220,255" });
export const scene = {
  tilt: TILT, roll: ROLL, flat: FLAT, big: [0.34, 0.3], small: [0.27, 0.115], ringAt, seed: 5,
  look: (n) => ({ skin: n === 0 ? () => [214, 186, 150] : clouds(n), dusk: [0, 0.08, 0.14] }),
  things: [
    { skin: 0 }, { skin: 1, sweep: "pole" }, { skin: 2, sweep: "spot", at: [Math.sin(SPOT.lon) * Math.cos(SPOT.lat), 0.43], reach: 0.62 }, { draw: turn }, { ring: { from: 1.4, to: 1.82 } },
    moon("io", [2.35, 2.5, 1.77, 0.09], { own: plumes }), moon("europa", [2.85, 0.8, 3.55, 0.078]), moon("ganymede", [3.4, 4, 7.15, 0.125]), moon("callisto", [4.05, 1.9, 16.7, 0.115]),
    { draw(g, k, layer) { if (layer === "top") storms(g, k); else fly(g, k, "front"); }, layer: "last" },
  ],
  drift: ovals([[-0.5, 0.05, 0.022, 1], [-0.52, 0.04, 0.02, 1], [-0.49, 0.045, 0.02, 1], [0.36, 0.05, 0.018, 1], [0.12, 0.09, 0.014, -1], [0.1, 0.11, 0.016, 1], [-0.14, 0.08, 0.014, 1], [0.6, 0.04, 0.016, 1]], { line: 1, tilt: TILT, flat: FLAT, turn: 0.09 }),
};
