/* Uranus, for World by World: its story and what is drawn. It lies on its
   side, so the whole picture is turned, and the light with it. */
import { fbm, mix, smooth, craters, leaning, noise } from "../worlds-art.js";
import { craft, ovals } from "../worlds-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("uranus", `
  a Uranus was the first planet found with a telescope, in 1781.
  b It is four times as wide as Earth, and has no true surface.
  c Methane in its air takes up red light and leaves it blue-green.
  d It lies on its side, and rolls around the Sun like a ball.
  e Each pole has years of light, and then years of dark.
  f Thirteen faint rings go around it, and most are dark and narrow.
  g Miranda looks as if it had been put together from odd parts.
  h Titania is the largest of its moons.
  i Most of its moons are named from Shakespeare, and a few from Pope.
  j Voyager 2 flew past in 1986, and no other craft has been there.
`, "The planet that lies on its side.");

const TILT = 0.42, ROLL = 1.36, LIGHT = leaning(ROLL);
const face = (n) => (s) => { const pole = smooth(0.35, 0.98, s.a), b = noise(3, 5, s.a * 14) * 0.5 + noise(7, 2, s.a * 40) * 0.5, base = n === 0 ? [176, 190, 196] : [148, 210, 218], v = 0.97 + 0.05 * (b - 0.5); return [mix(base[0], n ? 196 : base[0], pole * 0.7) * v, mix(base[1], n ? 226 : base[1], pole * 0.7) * v, mix(base[2], n ? 226 : base[2], pole * 0.7) * v]; };
/* The rings by their distance, in km from the middle, over half the planet's
   width: nine narrow ones, and the brighter Epsilon outside them. */
const KM = 25559, RINGS = [[41837, 60, 0.3], [42234, 60, 0.3], [42570, 60, 0.3], [44718, 90, 0.4], [45661, 90, 0.4], [47175, 70, 0.34], [47627, 70, 0.34], [48300, 80, 0.36], [51149, 170, 0.75]].map(([d, w, o]) => [d / KM, w / KM, o]);
const ringAt = (q) => { for (const [d, w, o] of RINGS) if (Math.abs(q - d) < Math.max(w, 0.006)) return [o, 158, 164, 172]; return null; };
const L = [-0.6, 0.68, 0.42], icy = (base, more) => (s) => { const n = 0.86 + 0.28 * fbm(s.x * 6 + 3, s.a * 6, s.b * 6 + 1, 4), k = base.map((v) => v * n); return more ? more(s, k) : k; };
/* Three ridged patches with sharp corners, and one cliff that shines. */
const PATCH = [[-0.35, 0.4, 0.36, 0.5], [0.38, 0.05, 0.34, -0.3], [-0.2, -0.5, 0.3, 1.1]];
const LOOK = {
  miranda: { light: L, rough: 0.16, holes: craters(71, 60, { most: 0.08 }), skin: icy([196, 198, 202], (s, k) => { const bend = fbm(s.x * 4 + 3, s.a * 4, s.b * 4, 4) - 0.5; for (const [x, y, w, a] of PATCH) { const c = Math.cos(a), n = Math.sin(a), u = ((s.x - x) * c + (s.a - y) * n) / w + bend * 0.5, v = (-(s.x - x) * n + (s.a - y) * c) / w - bend * 0.4, d = (Math.abs(u) ** 5 + Math.abs(v) ** 5) ** 0.2; if (d < 1) { const ridge = 0.9 + 0.13 * Math.sin(d * 30 + bend * 6) * smooth(0.1, 0.4, d) + 0.05 * Math.sin(u * 40); return k.map((q) => q * mix(ridge * 0.8, 0.62, smooth(0.93, 1, d))); } } return k; }) },
  titania: { light: L, rough: 0.14, holes: craters(72, 80, { most: 0.09 }), skin: icy([178, 168, 160], (s, k) => { const v = s.x * 0.8 - s.a * 0.5 + 0.1 * Math.sin(s.a * 6), w = Math.exp(-(((v - 0.12) / 0.022) ** 2)); return k.map((q) => q * (1 - 0.45 * w)); }) },
  ariel: { light: L, rough: 0.12, holes: craters(73, 40, { most: 0.07 }), skin: icy([214, 212, 208]) },
  umbriel: { light: L, rough: 0.13, holes: craters(74, 60, { most: 0.08 }), skin: icy([118, 116, 116]) },
  oberon: { light: L, rough: 0.14, holes: craters(75, 70, { most: 0.09 }), skin: icy([170, 156, 148]) },
};
const moon = (id, orbit, more) => ({ moon: id, look: LOOK[id], orbit, ...more });
/* Its trip round the Sun, seen aslant: four places, and the poles that turn
   toward the light by turns. */
function trip(g, k) { const a = smooth(0, 0.12, k.p) * (1 - smooth(0.12, 0.7, k.gone)) * (k.hazy ? 0.5 : 1); if (a <= 0) return; const r = Math.min(k.w * 0.13, k.h * 0.2), x = k.wide ? k.w * 0.15 : k.w * 0.2, y = k.wide ? k.h * 0.28 : k.h * 0.14, b = 0.5; g.save(); g.translate(x, y); g.globalAlpha = a; g.strokeStyle = "rgba(176,192,232,.45)"; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, r, r * b, 0, 0, 7); g.stroke(); const q = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.24); q.addColorStop(0, "#fff3cc"); q.addColorStop(0.45, "#ffcf6e"); q.addColorStop(1, "rgba(255,190,90,0)"); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2);
  const u = Math.PI - k.p * Math.PI * 2, X = Math.cos(u) * r, Y = Math.sin(u) * r * b, z = r * 0.15; g.fillStyle = "#a9dfe6"; g.beginPath(); g.arc(X, Y, z, 0, 7); g.fill(); g.strokeStyle = "#f2f6ff"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X - z * 1.7, Y); g.lineTo(X + z * 1.7, Y); g.stroke(); const d = Math.atan2(-Y, -X), e = g.createLinearGradient(X + Math.cos(d) * z, Y + Math.sin(d) * z, X - Math.cos(d) * z, Y - Math.sin(d) * z); e.addColorStop(0.35, "rgba(6,10,24,0)"); e.addColorStop(0.65, "rgba(6,10,24,.85)"); g.fillStyle = e; g.beginPath(); g.arc(X, Y, z, 0, 7); g.fill(); g.restore(); }
/* The line it turns about, lying down. */
function axis(g, k) { const a = smooth(0, 0.15, k.p) * (1 - smooth(0.2, 0.9, k.gone)) * (k.hazy ? 0.5 : 1); if (a <= 0) return; const c = Math.cos(TILT), l = c + 0.4 * smooth(0, 0.6, k.p); g.globalAlpha = a; g.strokeStyle = "#dfe8ff"; g.lineWidth = Math.max(k.unit * 1.5, 0.012); g.lineCap = "round"; g.beginPath(); g.moveTo(0, -c); g.lineTo(0, -l); g.moveTo(0, 1); g.lineTo(0, 1.38); g.stroke(); }
export const scene = {
  tilt: TILT, roll: ROLL, flat: 0.977, light: LIGHT, big: [0.33, 0.28], small: [0.13, 0.09], ringAt, wide: 2.05, seed: 83,
  look: (n) => ({ skin: face(n), air: [180, 236, 240, 0.4, 24], dusk: [0.05, 0, 0] }),
  things: [{ skin: 0 }, { skin: 1, sweep: "all" }, { skin: 2, sweep: "pole" }, { draw: axis }, { draw: trip, layer: "top" }, { ring: { from: 1.5, to: 2.03 } }, moon("miranda", [2.35, 2.4, 1.41, 0.08]), moon("titania", [3.3, 0.9, 8.7, 0.14]), { moons: [moon("ariel", [2.65, 5, 2.52, 0.11], { stand: [[-0.95, -0.42], [-0.42, -0.2], 0.62] }), moon("umbriel", [2.95, 3.4, 4.14, 0.11], { late: 0.33, stand: [[0.45, -0.62], [1.02, -0.32], 0.62] }), moon("oberon", [3.65, 4.3, 13.5, 0.135], { late: 0.6, stand: [[0.02, 0.86], [2.42, -0.12], 0.62] })] }, { draw: craft((t) => [-1.7 + 0.5 * Math.sin(t * 3), 2.4 - 4.8 * t], { of: "voyager", size: 0.3, trail: "220,232,255" }) }],
  drift: ovals([[0.62, 0.05, 0.016, 1], [0.4, 0.045, 0.014, 1]], { line: 2, tilt: TILT, flat: 0.977, turn: 0.05 }),
};
