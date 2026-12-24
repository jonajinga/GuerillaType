/* Catch the Word's first place: an orchard on a hill, in the last hour and a
   half of an October day. The round takes it from gold to dusk, when the
   lamps are lit. The player's gorilla rides a picker's cart under the trees. */
import { hills, faraway } from "../../src/assets/js/games/scenery/parts.js";
import { house, poly, shade, TAU } from "../../src/assets/js/games/scenery/kit.js";

const GOLD = { hour: "day", season: "fall", sky: ["#62aad6", "#c9ddc9", "#ffdf9c"], haze: "#e6c597", on: [1.02, 0.94, 0.8], lamps: 0, stars: 0 };
const DUSK = { hour: "dusk", season: "fall", sky: ["#2b3569", "#a8598a", "#ffa873"], haze: "#8d5f86", on: [0.66, 0.52, 0.62], lamps: 0.95, stars: 0.3 };
const NIGHT = { hour: "night", season: "fall", sky: ["#0a1026", "#1d2450", "#4a4477"], haze: "#2e315c", on: [0.36, 0.36, 0.55], lamps: 1, stars: 1 };

const GREEN = ["#33552e", "#4b7638", "#769a45", "#a9b957"];
/* An apple tree in a row on the hill: a round head, lit from the upper left. */
function apple(p, x, y, h, k = 1) {
  const c = p.c, r = p.rand; p.f("#5b4030"); poly(c, [[x - h * 0.05, y], [x - h * 0.03, y - h * 0.5], [x + h * 0.03, y - h * 0.5], [x + h * 0.06, y]]); c.fill();
  const puffs = [[0, 0.72, 0.27], [-0.2, 0.58, 0.2], [0.21, 0.58, 0.2], [0, 0.5, 0.22]];
  p.f(GREEN[0]); for (const [a, b, q] of puffs) { c.beginPath(); c.arc(x + a * h + h * 0.02, y - b * h + h * 0.03, q * h, 0, TAU); c.fill(); }
  p.f(GREEN[1]); for (const [a, b, q] of puffs) { c.beginPath(); c.arc(x + a * h, y - b * h, q * h * 0.95, 0, TAU); c.fill(); }
  p.f(GREEN[2]); for (let i = 0; i < 16 * k; i++) { const t = r() * TAU, d = Math.sqrt(r()) * 0.24 * h; c.beginPath(); c.ellipse(x - h * 0.08 + Math.cos(t) * d, y - h * 0.68 + Math.sin(t) * d, h * 0.03, h * 0.02, t, 0, TAU); c.fill(); }
  for (let i = 0; i < 9 * k; i++) { const t = r() * TAU, d = Math.sqrt(r()) * 0.32 * h; p.f(i % 3 ? "#c93a2e" : "#e88a3a"); c.beginPath(); c.arc(x + Math.cos(t) * d, y - h * 0.6 + Math.sin(t) * d * 0.8, h * 0.026, 0, TAU); c.fill(); }
}
function barn(p, x, y, s) {
  const c = p.c, w = 96 * s, h = 52 * s; p.f("#a33d2e"); c.fillRect(x, y - h, w, h + 6); p.f(shade("#a33d2e", 0.8)); c.fillRect(x + w * 0.62, y - h, w * 0.38, h + 6);
  p.f("#a33d2e"); poly(c, [[x, y - h], [x + w * 0.08, y - h * 1.42], [x + w * 0.31, y - h * 1.72], [x + w * 0.54, y - h * 1.42], [x + w * 0.62, y - h]]); c.fill();
  p.f("#5e4a50"); poly(c, [[x + w * 0.31, y - h * 1.76], [x + w * 0.54, y - h * 1.46], [x + w * 0.64, y - h * 0.98], [x + w * 1.03, y - h * 0.98], [x + w * 0.95, y - h * 1.46], [x + w * 0.74, y - h * 1.76]]); c.fill();
  p.s("#f1e2c4", 2.2 * s); c.beginPath(); c.moveTo(x - 2, y - h * 0.98); c.lineTo(x + w * 0.08, y - h * 1.42); c.lineTo(x + w * 0.31, y - h * 1.74); c.lineTo(x + w * 0.54, y - h * 1.42); c.lineTo(x + w * 0.63, y - h * 0.98); c.stroke();
  p.f("#5b231c"); c.fillRect(x + w * 0.17, y - h * 0.68, w * 0.28, h * 0.68 + 5); p.lamp((k) => { c.fillStyle = `rgba(255,190,100,${k * 0.9})`; c.fillRect(x + w * 0.2, y - h * 0.62, w * 0.22, h * 0.6); p.glow(x + w * 0.31, y - h * 0.3, w * 0.7, 0.45); });
  p.s("#f1e2c4", 1.8 * s); c.strokeRect(x + w * 0.17, y - h * 0.68, w * 0.28, h * 0.68 + 4); c.beginPath(); c.moveTo(x + w * 0.31, y - h * 0.68); c.lineTo(x + w * 0.31, y + 3); c.stroke();
}
function mill(p, x, y) { const c = p.c; p.f("#d9cdb4"); poly(c, [[x - 15, y + 4], [x - 9, y - 60], [x + 9, y - 60], [x + 15, y + 4]]); c.fill(); p.f("#ab9f88"); poly(c, [[x + 4, y + 4], [x + 2, y - 60], [x + 9, y - 60], [x + 15, y + 4]]); c.fill(); p.f("#7a3b2e"); c.beginPath(); c.moveTo(x - 12, y - 59); c.quadraticCurveTo(x - 9, y - 76, x, y - 77); c.quadraticCurveTo(x + 9, y - 76, x + 12, y - 59); c.fill(); p.f("#3a3036"); c.fillRect(x - 3, y - 12, 6, 14); p.f("#3a3036"); c.fillRect(x - 2.4, y - 42, 5, 7); p.lamp((k) => { c.fillStyle = `rgba(255,205,120,${k})`; c.fillRect(x - 2.4, y - 42, 5, 7); p.glow(x, y - 38, 24, 0.4); }); }
export const MILL = (half) => [Math.min(half * 0.62, 330), -206];
const land = (up, bow, wave, seed) => (x) => -up - bow * Math.cos(x / 520 + seed) - wave * Math.sin(x / 130 + seed * 3);
function field(p, at, k0, k1) { const c = p.c; p.f(k0); c.beginPath(); c.moveTo(-p.half, 60); for (let x = -p.half; x <= p.half + 8; x += 8) c.lineTo(x, at(x)); c.lineTo(p.half, 60); c.fill(); p.s(k1, 1.5); c.beginPath(); for (let i = 0; i < p.W / 7; i++) { const x = -p.half + p.rand() * p.half * 2, y = at(x) + 3 + p.rand() * 42; c.moveTo(x, y); c.lineTo(x + 5 + p.rand() * 9, y - 0.6); } c.stroke(); }
function fence(p, at, from, to) { const c = p.c; p.s("#8b6a4c", 2.6); c.beginPath(); for (let x = from; x < to; x += 26) { c.moveTo(x, at(x)); c.lineTo(x, at(x) - 17); } for (const q of [6, 13]) for (let x = from - 8; x < to; x += 26) { c.moveTo(x, at(x) - q); c.lineTo(x + 26, at(x + 26) - q); } c.stroke(); p.s("#c29a70", 0.9); c.beginPath(); for (let x = from - 8; x < to; x += 26) { c.moveTo(x, at(x) - 14); c.lineTo(x + 26, at(x + 26) - 14); } c.stroke(); }
export function crate(c, f, x, y, w, h) { f("#7a5232"); c.fillRect(x, y - h, w, h); f("#c39561"); for (let i = 0; i < 3; i++) c.fillRect(x, y - h + 1.5 + (i * h) / 3, w, h / 3 - 3); f("#e0b985"); for (let i = 0; i < 3; i++) c.fillRect(x, y - h + 1.5 + (i * h) / 3, w, 1.3); f("#8f6540"); c.fillRect(x, y - h, 3.4, h); c.fillRect(x + w - 3.4, y - h, 3.4, h); }

/* A leaf, pointed, with its rib. */
export const leaf = (c, x, y, l, a) => { const q = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + (u * q - v * s) * l, y + (u * s + v * q) * l]; c.beginPath(); c.moveTo(...at(0, 0)); c.quadraticCurveTo(...at(0.45, 0.42), ...at(1, 0)); c.quadraticCurveTo(...at(0.45, -0.42), ...at(0, 0)); c.fill(); };
/* The boughs that hang into the top of the stage, and the two old trunks
   that hold them. */
function boughs(p, H) {
  const c = p.c, r = p.rand, top = -H, half = p.half - 40, low = (x) => 26 + 26 * Math.abs(x / half) ** 2.4 + 9 * Math.sin(x / 47) + 6 * Math.sin(x / 19 + 1);
  for (const d of [-1, 1]) {
    const x = d * (half + 2), w = 27; p.f("#4a3427"); c.beginPath(); c.moveTo(x - d * (w + 18), 0); c.quadraticCurveTo(x - d * w * 0.6, -60, x - d * w * 0.55, -H * 0.5); c.quadraticCurveTo(x - d * w * 0.7, top + 90, x - d * 120, top + 14); c.lineTo(x + d * 60, top); c.lineTo(x + d * 60, 0); c.fill();
    p.f("#6b4d38"); c.beginPath(); c.moveTo(x - d * (w + 18), 0); c.quadraticCurveTo(x - d * w * 0.6, -60, x - d * w * 0.55, -H * 0.5); c.quadraticCurveTo(x - d * w * 0.7, top + 90, x - d * 120, top + 14); c.lineTo(x - d * 108, top + 14); c.quadraticCurveTo(x - d * w * 0.4, top + 96, x - d * w * 0.34, -H * 0.5); c.quadraticCurveTo(x - d * w * 0.36, -60, x - d * (w + 2), 0); c.fill();
    p.s("#38271d", 1.6); c.beginPath(); for (let i = 0; i < 15; i++) { const y = -30 - r() * (H - 130), q = x - d * w * (0.1 + r() * 0.3); c.moveTo(q, y); c.quadraticCurveTo(q + 3, y - 12, q - 1, y - 24 - r() * 20); } c.stroke();
  }
  p.s("#4a3427", 7); c.lineCap = "round"; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * half, top + 40); c.quadraticCurveTo(d * half * 0.6, top + 4, d * half * 0.16, top + 17); } c.stroke();
  const puff = (k, dy, q, n) => { p.f(k); for (let x = -half - 40; x < half + 40; x += n) { c.beginPath(); c.arc(x + r() * 8, top + low(x) * 0.62 - dy, q + r() * 7, 0, TAU); c.fill(); } };
  puff("#22391f", 0, 23, 17);
  p.f("#22391f"); for (let x = -half; x < half; x += 7) leaf(c, x, top + low(x) + 4 + r() * 5, 14 + r() * 8, 0.4 + r() * 2.3);
  puff(GREEN[0], 9, 21, 19);
  for (const [k, n, dy] of [[GREEN[0], 7, -2], [GREEN[1], 6, 6], [GREEN[2], 11, 14], ["#c98d34", 38, 3], [GREEN[3], 25, 18]]) { p.f(k); for (let x = -half; x < half; x += n) leaf(c, x + r() * n, top + low(x) * (0.75 + r() * 0.28) - dy, 13 + r() * 7, 0.2 + r() * 2.7); }
  for (let x = -half + 24; x < half; x += 46 + r() * 34) { const y = top + low(x) - 3 + r() * 6, q = 6.4 + r() * 1.6; p.f("#8f2620"); c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); p.f("#cf3d30"); c.beginPath(); c.arc(x - q * 0.14, y - q * 0.12, q * 0.82, 0, TAU); c.fill(); p.f("#f3a184"); c.beginPath(); c.ellipse(x - q * 0.36, y - q * 0.4, q * 0.2, q * 0.13, -0.7, 0, TAU); c.fill(); p.f(GREEN[1]); leaf(c, x, y - q, 10, -0.5); }
}
/* The ground the cart runs on, y at x. */
export const GROUND = -40;

export const orchard = (dark) => ({ H, half }) => ({
  seed: 41, moon: dark ? [0.24, 0.24] : [0.22, 0.3],
  lights: dark ? { first: DUSK, last: NIGHT } : { first: GOLD, last: DUSK },
  behind: [
    { up: 0, far: 0.86, tall: 420, paint(p) { hills(p, 236, 60, 2.2, "#7c86a0"); hills(p, 196, 48, 4.9, "#6d8478", 9); } },
    { up: 0, far: 0.55, tall: 420, paint(p) { const at = land(172, 26, 6, 0.8); field(p, at, "#93a04e", "#b3b55e"); faraway(p, at, -p.half, -p.half * 0.3, 7); for (let i = 0; i < p.W / 30; i++) { const x = -p.half + 14 + i * 30; apple(p, x, at(x) + 24, 30 + p.rand() * 6, 0.5); } mill(p, MILL(half)[0], at(MILL(half)[0]) + 2); } },
    { up: 0, far: 0.26, tall: 420, paint(p) { const at = land(112, 20, 6, -0.6); field(p, at, "#7e963f", "#a5b352"); const bx = -Math.min(half * 0.72, 420); barn(p, bx, at(bx + 30) + 6, 0.82); house(p, bx + 100, 50, 42, { y: at(bx + 120) + 6, wall: "#efe0bf", roof: "#6d4a52", kind: "side", floors: 1, cols: 2 }); fence(p, at, bx + 164, bx + 330); for (let i = 0; i < p.W / 64; i++) { const x = bx + 190 + i * 64; if (x < p.half) apple(p, x, at(x) + 30 + (i % 2) * 8, 66 + p.rand() * 10); } for (let x = bx - 60; x > -p.half; x -= 64) apple(p, x, at(x) + 26, 70); } },
    { up: 0, far: 0.05, tall: 420, paint(p) {
      const c = p.c, at = (x) => -70 - 7 * Math.sin(x / 210); field(p, at, "#6c8a3a", "#93a948");
      p.f("#b98f5a"); c.beginPath(); c.moveTo(-p.half, -52); for (let x = -p.half; x <= p.half; x += 12) c.lineTo(x, -52 - 2.5 * Math.sin(x / 90)); for (let x = p.half; x >= -p.half; x -= 12) c.lineTo(x, -22 + 2.5 * Math.sin(x / 70)); c.fill(); p.f("#d3ab72"); c.beginPath(); c.moveTo(-p.half, -47); for (let x = -p.half; x <= p.half; x += 12) c.lineTo(x, -47 - 2.5 * Math.sin(x / 90)); for (let x = p.half; x >= -p.half; x -= 12) c.lineTo(x, -40 + 1.5 * Math.sin(x / 70)); c.fill();
      p.s("#8f6b41", 1.6); c.beginPath(); for (let i = 0; i < p.W / 26; i++) { const x = -p.half + p.rand() * p.half * 2, y = -45 + p.rand() * 20; c.moveTo(x, y); c.lineTo(x + 6 + p.rand() * 14, y); } c.stroke();
      p.f("#5c7a33"); c.beginPath(); c.moveTo(-p.half, 60); for (let x = -p.half; x <= p.half; x += 12) c.lineTo(x, -24 + 2.5 * Math.sin(x / 70)); c.lineTo(p.half, 60); c.fill();
      for (const [x, y] of [[-half + 74, -60], [half - 96, -62], [half * 0.36, -66]]) { p.s("#8b6a4c", 3.4); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 44); c.lineTo(x + 13, y - 44); c.stroke(); p.f("#3a3036"); c.fillRect(x + 8, y - 42, 11, 14); p.f("#f3e2b8"); c.fillRect(x + 10, y - 39, 7, 9); p.lamp((k) => { c.fillStyle = `rgba(255,214,130,${k})`; c.fillRect(x + 10, y - 39, 7, 9); p.glow(x + 13.5, y - 35, 74, 0.62); }); }
    } },
  ],
  front: [
    { up: 0, far: 0, tall: Math.ceil(H) + 6, paint(p) { boughs(p, H); const c = p.c; for (const [k, n, l] of [["#3f5c28", 5, 15], ["#5f8234", 6, 13], ["#8ba548", 15, 11]]) { p.s(k, 2); c.lineCap = "round"; c.beginPath(); for (let x = -p.half; x < p.half; x += n) { const a = x + p.rand() * n, q = l * (0.5 + p.rand() * 0.7) * (0.75 + 0.5 * Math.abs(a / p.half)); c.moveTo(a, 3); c.quadraticCurveTo(a + 1, -q * 0.6, a + (p.rand() - 0.5) * 9, -q); } c.stroke(); } for (let i = 0; i < p.W / 60; i++) { const x = -p.half + p.rand() * p.half * 2; p.f(["#f3e8d2", "#e9b94a", "#d86f8a"][i % 3]); for (let q = 0; q < 5; q++) { const a = (q / 5) * TAU; c.beginPath(); c.arc(x + Math.cos(a) * 2.2, -11 + Math.sin(a) * 2.2, 1.7, 0, TAU); c.fill(); } p.f("#8a5a24"); c.beginPath(); c.arc(x, -11, 1.4, 0, TAU); c.fill(); } } },
  ],
});

/* The fruit, by the length of the word. Each has a shape of its own, so that
   none is told by its color alone. r is about half its height. */
const body = (g, k, path, base, lit, x, y, r) => { g.fillStyle = k(shade(base, 0.7)); path(0, 0, 1); g.fill(); g.save(); path(0, 0, 1); g.clip(); g.fillStyle = k(base); path(-0.14, -0.12, 0.94); g.fill(); g.fillStyle = k(lit); g.globalAlpha = 0.85; g.beginPath(); g.ellipse(x - r * 0.38, y - r * 0.38, r * 0.27, r * 0.17, -0.7, 0, TAU); g.fill(); g.restore(); };
const stem = (g, k, x, y, r, l = 0.55) => { g.strokeStyle = k("#5b4030"); g.lineWidth = Math.max(1.6, r * 0.13); g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + r * 0.05, y - r * l * 0.6, x + r * 0.2, y - r * l); g.stroke(); };
export const FRUIT = {
  cherry(g, k, x, y, r) { g.strokeStyle = k("#6f8a3a"); g.lineWidth = 1.8; g.beginPath(); g.moveTo(x - r * 0.5, y + r * 0.1); g.quadraticCurveTo(x - r * 0.3, y - r * 0.7, x + r * 0.05, y - r * 1.15); g.moveTo(x + r * 0.55, y + r * 0.2); g.quadraticCurveTo(x + r * 0.5, y - r * 0.6, x + r * 0.05, y - r * 1.15); g.stroke(); for (const [a, b] of [[-0.52, 0.32], [0.54, 0.42]]) body(g, k, (dx, dy, s) => { g.beginPath(); g.arc(x + a * r + dx * r * 0.6, y + b * r + dy * r * 0.6, r * 0.56 * s, 0, TAU); }, "#c4213a", "#ffc2b4", x + a * r, y + b * r, r * 0.56); g.fillStyle = k("#5f8a36"); leaf(g, x + r * 0.05, y - r * 1.1, r * 0.95, 0.15); },
  plum(g, k, x, y, r) { stem(g, k, x, y - r * 0.85, r); body(g, k, (dx, dy, s) => { g.beginPath(); g.ellipse(x + dx * r, y + dy * r, r * 0.82 * s, r * s, 0, 0, TAU); }, "#74479c", "#d6c0ee", x, y, r); g.strokeStyle = k("#4a2a68"); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + r * 0.05, y - r * 0.92); g.quadraticCurveTo(x + r * 0.46, y, x + r * 0.1, y + r * 0.9); g.stroke(); g.fillStyle = k("#5f8a36"); leaf(g, x + r * 0.05, y - r * 1.05, r * 0.8, -0.3); },
  apple(g, k, x, y, r) { stem(g, k, x, y - r * 0.66, r, 0.6); body(g, k, (dx, dy, s) => { const X = x + dx * r, Y = y + dy * r, q = r * s; g.beginPath(); g.moveTo(X, Y - q * 0.7); g.bezierCurveTo(X + q * 0.5, Y - q * 1.12, X + q * 1.2, Y - q * 0.62, X + q * 1.02, Y + q * 0.1); g.bezierCurveTo(X + q * 0.9, Y + q * 0.8, X + q * 0.4, Y + q * 1.12, X, Y + q * 0.9); g.bezierCurveTo(X - q * 0.4, Y + q * 1.12, X - q * 0.9, Y + q * 0.8, X - q * 1.02, Y + q * 0.1); g.bezierCurveTo(X - q * 1.2, Y - q * 0.62, X - q * 0.5, Y - q * 1.12, X, Y - q * 0.7); }, "#d63b2f", "#ffc9a8", x, y, r); g.fillStyle = k("#5f8a36"); leaf(g, x + r * 0.1, y - r * 0.95, r * 0.85, -0.35); },
  pear(g, k, x, y, r) { stem(g, k, x, y - r * 1.1, r, 0.5); body(g, k, (dx, dy, s) => { const X = x + dx * r, Y = y + dy * r, q = r * s; g.beginPath(); g.moveTo(X, Y - q * 1.18); g.bezierCurveTo(X + q * 0.55, Y - q * 1.15, X + q * 0.36, Y - q * 0.42, X + q * 0.78, Y + q * 0.02); g.bezierCurveTo(X + q * 1.2, Y + q * 0.6, X + q * 0.6, Y + q * 1.08, X, Y + q * 1.02); g.bezierCurveTo(X - q * 0.6, Y + q * 1.08, X - q * 1.2, Y + q * 0.6, X - q * 0.78, Y + q * 0.02); g.bezierCurveTo(X - q * 0.36, Y - q * 0.42, X - q * 0.55, Y - q * 1.15, X, Y - q * 1.18); }, "#c9b43a", "#fbf3b0", x, y + r * 0.35, r); g.fillStyle = k("#5f8a36"); leaf(g, x + r * 0.08, y - r * 1.3, r * 0.8, 0.1); },
  grapes(g, k, x, y, r) { stem(g, k, x, y - r * 0.75, r, 0.6); let n = 0; for (const [row, many] of [[0, 4], [1, 3], [2, 2], [3, 1]]) for (let i = 0; i < many; i++) { const a = x + (i - (many - 1) / 2) * r * 0.52, b = y - r * 0.45 + row * r * 0.44, q = r * 0.31; g.fillStyle = k("#2d5a63"); g.beginPath(); g.arc(a, b, q, 0, TAU); g.fill(); g.fillStyle = k(n++ % 3 ? "#3f8791" : "#4f9ba4"); g.beginPath(); g.arc(a - q * 0.12, b - q * 0.12, q * 0.82, 0, TAU); g.fill(); g.fillStyle = k("#c9f0ee"); g.beginPath(); g.arc(a - q * 0.34, b - q * 0.36, q * 0.2, 0, TAU); g.fill(); } g.fillStyle = k("#5f8a36"); leaf(g, x, y - r * 0.8, r * 1.05, -0.25); leaf(g, x, y - r * 0.8, r * 0.95, 2.9); },
};
export const fruitFor = (n) => (n <= 3 ? "cherry" : n === 4 ? "plum" : n <= 6 ? "apple" : n <= 8 ? "pear" : "grapes");
