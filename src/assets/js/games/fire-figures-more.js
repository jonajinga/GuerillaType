/* These four kinds are drawn for the releases that follow and no night uses
   them yet; a page imports this file only when a night has them. */
import { TAU, ell, poly, fourLegs, torso, eye, fourFB, bodyFB, addFigures } from "./fire-figures.js";

const FIGURES = {
  fox: {
    name: "Fox", len: 112, high: 40, leg: 40, thick: 8.5, stride: 46, lift: 13, gait: "trot", bob: 2.6, pace: 150, paw: 0.9, col: { base: "#c8622a", belly: "#f1e4cf", leg: "#3b2b28" },
    draw(g, T, ph, st, o) {
      const by = -o.leg - o.high * 0.5 + Math.sin(ph * 2) * o.bob, sway = Math.sin(ph) * 5 * (1 - st.fear);
      fourLegs(g, T, o, ph, true, by);
      /* the brush */
      const tx = -o.len * 0.5, ty = by - 4 + st.fear * 16; g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(tx + 8, ty - 7); g.bezierCurveTo(tx - 28, ty - 26 + sway, tx - 62, ty - 10 + sway, tx - 70, ty + 12 + sway); g.bezierCurveTo(tx - 48, ty + 22 + sway, tx - 16, ty + 16, tx + 8, ty + 8); g.fill(); g.fillStyle = T.lo(o.col.base); g.beginPath(); g.moveTo(tx + 4, ty + 6); g.bezierCurveTo(tx - 18, ty + 16, tx - 46, ty + 20 + sway, tx - 60, ty + 13 + sway); g.bezierCurveTo(tx - 40, ty + 8 + sway, tx - 16, ty + 4, tx + 4, ty + 6); g.fill(); g.fillStyle = T.k("#f4ece0"); g.beginPath(); g.moveTo(tx - 52, ty - 13 + sway); g.bezierCurveTo(tx - 64, ty - 8 + sway, tx - 72, ty + 2 + sway, tx - 70, ty + 12 + sway); g.bezierCurveTo(tx - 60, ty + 16 + sway, tx - 52, ty + 6 + sway, tx - 52, ty - 13 + sway); g.fill();
      torso(g, T, o, by, st); fourLegs(g, T, o, ph, false, by);
      /* neck, head, ears */
      const hx = o.len * 0.6, hy = by - o.high * 0.52 + Math.sin(ph * 2 + 1) * 1.6 + st.fear * 8; g.fillStyle = T.k(o.col.base); poly(g, [[o.len * 0.26, by - o.high * 0.5], [hx - 8, hy - 12], [hx + 4, hy + 12], [o.len * 0.42, by + o.high * 0.3]]);
      g.fillStyle = T.k(o.col.belly); poly(g, [[o.len * 0.4, by + o.high * 0.26], [hx - 2, hy + 2], [hx + 6, hy + 13], [o.len * 0.46, by + o.high * 0.36]]);
      const back = st.fear * 0.7 + st.struck * 0.5; for (const [ex, k] of [[-9, T.lo(o.col.base)], [-1, T.k(o.col.base)]]) { g.fillStyle = k; poly(g, [[hx + ex - 6, hy - 10], [hx + ex - 4 - back * 14, hy - 33 + back * 12], [hx + ex + 7, hy - 13]]); g.fillStyle = T.k("#2c1f1d"); poly(g, [[hx + ex - 4.6 - back * 9, hy - 25 + back * 8], [hx + ex - 4 - back * 14, hy - 33 + back * 12], [hx + ex + 1 - back * 4, hy - 24 + back * 4]]); }
      g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(hx - 15, hy - 9); g.quadraticCurveTo(hx - 2, hy - 20, hx + 12, hy - 8); g.lineTo(hx + 34, hy + 3); g.lineTo(hx + 31, hy + 8); g.quadraticCurveTo(hx + 6, hy + 15, hx - 12, hy + 10); g.closePath(); g.fill();
      g.fillStyle = (st.ahead > 0 ? T.hi : T.k)(o.col.belly); g.beginPath(); g.moveTo(hx - 12, hy + 10); g.quadraticCurveTo(hx - 2, hy + 2, hx + 12, hy + 3); g.lineTo(hx + 33, hy + 5); g.lineTo(hx + 31, hy + 8); g.quadraticCurveTo(hx + 6, hy + 16, hx - 16, hy + 14); g.closePath(); g.fill();
      g.fillStyle = "#17121a"; ell(g, hx + 33.4, hy + 3.6, 3, 2.5); eye(g, T, hx + 8, hy - 4, 3.1, st, "#e2a23a", 0.36);
      if (st.struck > 0.2) { g.fillStyle = "#3a1414"; ell(g, hx + 22, hy + 9, 5, 3.4 * st.struck); }
    },
  },
  wolf: {
    name: "Wolf", len: 164, high: 62, leg: 68, thick: 16, stride: 78, lift: 18, gait: "walk", bob: 3, pace: 120, paw: 1, hump: 0.1, col: { base: "#7d8693", belly: "#c5ccd6", leg: "#6a727f" },
    draw(g, T, ph, st, o) {
      const by = -o.leg - o.high * 0.5 + Math.sin(ph * 2) * o.bob, low = 14 + st.fear * 10;
      fourLegs(g, T, o, ph, true, by);
      const tx = -o.len * 0.5, ty = by - 6, sw = Math.sin(ph) * 4; g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(tx + 10, ty - 8); g.bezierCurveTo(tx - 20, ty - 4, tx - 40 + sw, ty + 26, tx - 46 + sw, ty + 62 + st.fear * 8); g.bezierCurveTo(tx - 28 + sw, ty + 52, tx - 8, ty + 28, tx + 10, ty + 12); g.fill(); g.fillStyle = T.lo(o.col.base); g.beginPath(); g.moveTo(tx - 28 + sw, ty + 30); g.bezierCurveTo(tx - 38 + sw, ty + 44, tx - 44 + sw, ty + 54, tx - 46 + sw, ty + 62); g.bezierCurveTo(tx - 32 + sw, ty + 54, tx - 22, ty + 40, tx - 28 + sw, ty + 30); g.fill();
      torso(g, T, o, by, st);
      /* the ruff along the neck and shoulder */
      g.fillStyle = T.lo(o.col.base); for (let i = 0; i < 7; i++) { const x = o.len * (0.02 + i * 0.045), y = by - o.high * (0.56 + 0.04 * Math.sin(i)); poly(g, [[x - 7, y + 4], [x - 9, y - 9 - (i % 2) * 3], [x + 5, y + 2]]); }
      fourLegs(g, T, o, ph, false, by);
      const hx = o.len * 0.62, hy = by - o.high * 0.36 + low + Math.sin(ph * 2 + 1) * 2; g.fillStyle = T.k(o.col.base); poly(g, [[o.len * 0.22, by - o.high * 0.52], [hx - 12, hy - 20], [hx + 6, hy + 18], [o.len * 0.42, by + o.high * 0.34]]);
      g.fillStyle = (st.ahead > 0 ? T.hi : T.k)(o.col.belly); poly(g, [[o.len * 0.42, by + o.high * 0.3], [hx - 2, hy + 6], [hx + 6, hy + 18], [o.len * 0.44, by + o.high * 0.4]]);
      const back = st.fear * 0.8 + st.struck * 0.5; for (const [ex, k] of [[-13, T.lo(o.col.base)], [-3, T.k(o.col.base)]]) { g.fillStyle = k; poly(g, [[hx + ex - 8, hy - 14], [hx + ex - 5 - back * 16, hy - 38 + back * 14], [hx + ex + 8, hy - 18]]); }
      g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(hx - 22, hy - 12); g.quadraticCurveTo(hx - 4, hy - 27, hx + 16, hy - 12); g.lineTo(hx + 50, hy - 2); g.lineTo(hx + 49, hy + 6); g.lineTo(hx + 18, hy + 9); g.quadraticCurveTo(hx - 2, hy + 20, hx - 18, hy + 14); g.closePath(); g.fill();
      /* the jaw, open a little: teeth */
      const jaw = 3 + st.struck * 9 + Math.max(0, Math.sin(ph * 0.5)) * 2; g.fillStyle = T.lo(o.col.base); poly(g, [[hx + 6, hy + 9], [hx + 44, hy + 6 + jaw], [hx + 40, hy + 11 + jaw], [hx + 4, hy + 16]]); g.fillStyle = T.k("#f2efe6"); for (let i = 0; i < 4; i++) poly(g, [[hx + 24 + i * 6, hy + 6], [hx + 27 + i * 6, hy + 6], [hx + 25.5 + i * 6, hy + 10.5]]);
      g.fillStyle = T.hi(o.col.belly); poly(g, [[hx + 14, hy - 2], [hx + 49, hy - 1], [hx + 49, hy + 5], [hx + 18, hy + 8]]);
      g.fillStyle = "#17121a"; ell(g, hx + 49.6, hy + 0.6, 4.2, 3.4); eye(g, T, hx + 9, hy - 7, 3.8, st, "#d8c24a", 0.6);
    },
  },
  hedgehog: {
    name: "Hedgehog", len: 62, high: 40, leg: 9, thick: 5, stride: 12, lift: 4, gait: "trot", bob: 1, pace: 64, paw: 0.7, col: { base: "#7a6248", belly: "#c9a57a", leg: "#5a4636" },
    draw(g, T, ph, st, o) {
      const by = -o.leg - o.high * 0.42 + Math.sin(ph * 2) * o.bob, curl = st.struck;
      if (curl < 0.5) { fourLegs(g, T, o, ph, true, by + 6); fourLegs(g, T, o, ph, false, by + 6); }
      /* the face first, then the spines over it */
      const hx = o.len * 0.44 - curl * 18, hy = by + o.high * 0.2; g.fillStyle = (st.ahead > 0 ? T.hi : T.k)(o.col.belly); g.beginPath(); g.moveTo(hx - 16, hy - 15); g.quadraticCurveTo(hx + 8, hy - 15, hx + 22, hy + 3); g.quadraticCurveTo(hx + 8, hy + 14, hx - 14, hy + 12); g.closePath(); g.fill(); g.fillStyle = "#17121a"; ell(g, hx + 22, hy + 3, 2.8, 2.6); g.fillStyle = T.k("#a8845e"); ell(g, hx - 2, hy - 13, 5, 5.6); eye(g, T, hx + 8, hy - 4, 2.2, st, "#2a2018", 0);
      for (const [k, sz, off] of [[T.lo("#3f3026"), 1, 0], [T.k(o.col.base), 0.86, 3], [T.hi("#d9c9a0"), 0.7, 6]]) { g.fillStyle = k; for (let i = 0; i < 13; i++) { const a = Math.PI * (1.04 - (i / 12) * (0.98 + curl * 0.2)), cx = -4 + Math.cos(a) * o.len * 0.36, cy = by + 6 - Math.sin(a) * o.high * 0.5, n = 15 * sz + (i % 2) * 3 + st.struck * 5; poly(g, [[cx - 6, cy + 5], [cx + Math.cos(a - 0.25) * n - off * 0.4, cy - Math.sin(a - 0.25) * n], [cx + 7, cy + 5]]); } }
      g.fillStyle = T.k(o.col.base); g.beginPath(); g.ellipse(-4, by + 7, o.len * 0.37, o.high * 0.46, 0, Math.PI, 0); g.fill(); g.fillStyle = T.lo(o.col.base); ell(g, -4 - st.ahead * o.len * 0.2, by + 4, o.len * 0.16, o.high * 0.2); g.fillStyle = T.hi(o.col.base); ell(g, -4 + st.ahead * o.len * 0.22, by + 2, o.len * 0.1, o.high * 0.2);
    },
  },
  toad: {
    name: "Toad", len: 58, high: 34, leg: 0, hops: true, pace: 70, col: { base: "#6f8a3c", belly: "#d9d39a", leg: "#566f2e" },
    draw(g, T, ph, st, o) {
      /* ph runs one hop to the turn: gather, spring, fall, land */
      const q = (ph / TAU) % 1, air = q > 0.3 && q < 0.8 ? Math.sin(((q - 0.3) / 0.5) * Math.PI) : 0, squash = q < 0.3 ? 1 - 0.18 * Math.sin((q / 0.3) * Math.PI) : q > 0.8 ? 1 - 0.22 * Math.sin(((q - 0.8) / 0.2) * Math.PI) : 1 + 0.12 * air, y = -air * 34, throat = st.struck ? 1 : 0.5 + 0.5 * Math.sin(ph * 3);
      g.save(); g.translate(0, y); g.scale(1 + (1 - squash) * 0.7, squash); g.rotate(-air * 0.3 * (q < 0.55 ? 1 : -0.6));
      /* hind leg, folded or flung out */
      g.strokeStyle = T.k(o.col.leg); g.lineWidth = 8; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); if (air > 0.1) { g.moveTo(-14, -12); g.lineTo(-34, -4 + air * 4); g.lineTo(-50, 4 + air * 8); } else { g.moveTo(-12, -14); g.lineTo(-26, -24); g.lineTo(-22, -3); g.lineTo(-6, -2); } g.stroke();
      g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(-28, -4); g.bezierCurveTo(-32, -30, -6, -38, 12, -32); g.bezierCurveTo(26, -30, 32, -18, 30, -10); g.bezierCurveTo(22, 0, -10, 2, -28, -4); g.fill();
      g.fillStyle = (st.ahead > 0 ? T.hi : T.k)(o.col.belly); g.beginPath(); g.ellipse(14, -9, 15, 7 + throat * 3.4, -0.1, 0, TAU); g.fill();
      g.fillStyle = T.lo(o.col.base); ell(g, -st.ahead * 16 - 2, -16, 10, 12); g.fillStyle = T.hi(o.col.base); ell(g, st.ahead * 14, -24, 9, 5);
      g.fillStyle = T.lo("#4f6a2c"); for (const [a, b, r] of [[-14, -24, 2.6], [-4, -29, 2], [-18, -13, 2.2], [2, -20, 1.8], [-8, -17, 1.5]]) ell(g, a, b, r, r);
      g.strokeStyle = T.k(o.col.leg); g.lineWidth = 6; g.beginPath(); g.moveTo(16, -10); g.lineTo(22, -1 + air * 6); g.lineTo(30, -1 + air * 8); g.stroke();
      g.fillStyle = T.k(o.col.base); ell(g, 16, -33, 7.4, 6.4); eye(g, T, 18, -34, 4, st, "#e2b33a", -0.2); g.strokeStyle = T.lo("#2c3a1a"); g.lineWidth = 1.6; g.beginPath(); g.moveTo(30, -13); g.quadraticCurveTo(20, -10 + st.struck * 6, 8, -15); g.stroke();
      g.restore();
    },
  },
};

/* A dog's face from the front: ears, a mask, a muzzle, two eyes. */
function canid(g, T, o, hy, hs, st, { tip = "#2c1f1d", mask = "#f1e4cf", scowl = 0.3, wide = 1, eyeCol = "#e2a23a", teeth = false }) {
  const back = st.fear * 0.6 + st.struck * 0.4; for (const d of [-1, 1]) { g.fillStyle = T.k(o.col.base); poly(g, [[d * hs * 0.14, hy - hs * 0.4], [d * hs * (0.36 + back * 0.3), hy - hs * (1.02 - back * 0.4)], [d * hs * 0.52 * wide, hy - hs * 0.2]]); g.fillStyle = T.k(tip); poly(g, [[d * hs * 0.27, hy - hs * 0.66], [d * hs * (0.36 + back * 0.3), hy - hs * (1.02 - back * 0.4)], [d * hs * 0.44, hy - hs * 0.52]]); }
  g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(-hs * 0.52 * wide, hy - hs * 0.18); g.quadraticCurveTo(0, hy - hs * 0.72, hs * 0.52 * wide, hy - hs * 0.18); g.quadraticCurveTo(hs * 0.5 * wide, hy + hs * 0.2, hs * 0.13, hy + hs * 0.5); g.lineTo(-hs * 0.13, hy + hs * 0.5); g.quadraticCurveTo(-hs * 0.5 * wide, hy + hs * 0.2, -hs * 0.52 * wide, hy - hs * 0.18); g.fill();
  g.fillStyle = (st.ahead > 0 ? T.hi : T.k)(o.col.base); g.beginPath(); g.moveTo(st.ahead * hs * 0.52 * wide, hy - hs * 0.18); g.quadraticCurveTo(st.ahead * hs * 0.5 * wide, hy + hs * 0.2, st.ahead * hs * 0.13, hy + hs * 0.5); g.quadraticCurveTo(st.ahead * hs * 0.3, hy + hs * 0.1, st.ahead * hs * 0.52 * wide, hy - hs * 0.18); g.fill();
  g.fillStyle = T.k(mask); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * hs * 0.5 * wide, hy - hs * 0.04); g.quadraticCurveTo(d * hs * 0.44 * wide, hy + hs * 0.24, d * hs * 0.13, hy + hs * 0.5); g.quadraticCurveTo(d * hs * 0.12, hy + hs * 0.16, d * hs * 0.5 * wide, hy - hs * 0.04); g.fill(); } g.beginPath(); g.moveTo(-hs * 0.1, hy - hs * 0.1); g.lineTo(hs * 0.1, hy - hs * 0.1); g.lineTo(hs * 0.14, hy + hs * 0.5); g.lineTo(-hs * 0.14, hy + hs * 0.5); g.fill();
  if (teeth || st.struck > 0.2) { g.fillStyle = "#3a1414"; ell(g, 0, hy + hs * 0.5, hs * 0.11, hs * (0.04 + st.struck * 0.08)); }
  g.fillStyle = "#17121a"; ell(g, 0, hy + hs * 0.42, hs * 0.075, hs * 0.058); for (const d of [-1, 1]) { g.save(); g.translate(d * hs * 0.24, hy - hs * 0.12); g.scale(d, 1); eye(g, T, 0, 0, hs * 0.07, st, eyeCol, scowl); g.restore(); }
}
const backHead = (g, T, o, hy, hs, tip, wide = 1) => { for (const d of [-1, 1]) { g.fillStyle = T.lo(o.col.base); poly(g, [[d * hs * 0.12, hy - hs * 0.3], [d * hs * 0.34, hy - hs * 0.92], [d * hs * 0.5 * wide, hy - hs * 0.1]]); g.fillStyle = T.k(tip); poly(g, [[d * hs * 0.26, hy - hs * 0.62], [d * hs * 0.34, hy - hs * 0.92], [d * hs * 0.42, hy - hs * 0.5]]); } g.fillStyle = T.k(o.col.base); ell(g, 0, hy, hs * 0.46 * wide, hs * 0.4); };
function quadView(o, opt) { return {
  front(g, T, ph, st) { const deep = o.len * 0.15, by = -o.leg * 0.74 - o.high * 0.42 + Math.sin(ph * 2) * o.bob, hs = o.high * opt.head, sw = Math.sin(ph) * 5;
    fourFB(g, T, o, ph, true, by, deep, false);
    /* the tail: a full brush that curves round from behind to one side and hangs */
    { const x0 = o.high * 0.34, y0 = by - deep * 0.6, x1 = o.high * 1.05 + sw, y1 = by + o.high * (0.18 + st.fear * 0.3), fat = hs * 0.26; g.fillStyle = T.lo(o.col.base); g.beginPath(); g.moveTo(x0, y0 - fat * 0.5); g.bezierCurveTo(x0 + hs * 0.5, y0 - hs * 0.5, x1 + fat * 0.9, y0 - hs * 0.1, x1 + fat * 0.3, y1); g.bezierCurveTo(x1 - fat * 0.2, y1 + fat * 0.5, x1 - fat * 1.1, y1 - fat * 0.2, x1 - fat * 1.0, y0 + hs * 0.16); g.bezierCurveTo(x1 - fat * 1.2, y0 + hs * 0.02, x0 + hs * 0.2, y0 + fat * 0.7, x0, y0 + fat * 0.5); g.closePath(); g.fill(); g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(x0 + hs * 0.1, y0 - fat * 0.3); g.bezierCurveTo(x0 + hs * 0.5, y0 - hs * 0.36, x1 + fat * 0.5, y0, x1 + fat * 0.1, y1 - fat * 0.3); g.bezierCurveTo(x1 - fat * 0.5, y0 + hs * 0.1, x0 + hs * 0.3, y0 + fat * 0.1, x0 + hs * 0.1, y0 - fat * 0.3); g.fill(); if (opt.tailTip) { g.fillStyle = T.k(opt.tailTip); g.beginPath(); g.ellipse(x1 - fat * 0.3, y1 - fat * 0.1, fat * 0.62, fat * 0.5, 0.5, 0, TAU); g.fill(); } }
    bodyFB(g, T, o, by, deep, st); fourFB(g, T, o, ph, false, by, deep, false); g.fillStyle = T.k(o.col.belly || o.col.base); ell(g, 0, by + o.high * 0.3, o.high * 0.3, o.high * 0.2);
    canid(g, T, o, by - o.high * 0.05 + (opt.low || 0) + Math.sin(ph * 2 + 1) * 1.5, hs, st, opt); },
  back(g, T, ph, st) { const deep = o.len * 0.15, by = -o.leg * 0.74 - o.high * 0.42 + Math.sin(ph * 2) * o.bob, hs = o.high * opt.head, sw = Math.sin(ph) * 6;
    fourFB(g, T, o, ph, true, by, deep, true); backHead(g, T, o, by - deep - hs * 0.2 + (opt.low || 0) * 0.5, hs, opt.tip || "#2c1f1d", opt.wide || 1);
    bodyFB(g, T, o, by, deep, st); fourFB(g, T, o, ph, false, by, deep, true);
    g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(-hs * 0.14, by - o.high * 0.2); g.bezierCurveTo(-hs * 0.34 + sw, by + o.high * 0.3, -hs * 0.2 + sw, by + o.high * (0.9 + st.fear * 0.2), sw, by + o.high * (1.0 + st.fear * 0.2)); g.bezierCurveTo(hs * 0.2 + sw, by + o.high * 0.9, hs * 0.34 + sw, by + o.high * 0.3, hs * 0.14, by - o.high * 0.2); g.fill(); g.fillStyle = T.lo(o.col.base); g.globalAlpha = 0.5; ell(g, sw * 0.6 - st.ahead * hs * 0.1, by + o.high * 0.45, hs * 0.1, o.high * 0.4); g.globalAlpha = 1; if (opt.tailTip) { g.fillStyle = T.k(opt.tailTip); ell(g, sw, by + o.high * (0.9 + st.fear * 0.2), hs * 0.12, hs * 0.16); } },
}; }
FIGURES.fox.views = quadView(FIGURES.fox, { head: 0.92, tailTip: "#f4ece0", scowl: 0.3 });
FIGURES.wolf.views = quadView(FIGURES.wolf, { head: 0.8, low: 10, mask: "#c5ccd6", tip: "#4b525e", scowl: 0.6, wide: 1.1, eyeCol: "#d8c24a", teeth: true });
{ const o = FIGURES.toad, hop = (ph) => { const q = (ph / TAU) % 1, air = q > 0.3 && q < 0.8 ? Math.sin(((q - 0.3) / 0.5) * Math.PI) : 0; return { air, squash: q < 0.3 ? 1 - 0.18 * Math.sin((q / 0.3) * Math.PI) : q > 0.8 ? 1 - 0.22 * Math.sin(((q - 0.8) / 0.2) * Math.PI) : 1 + 0.1 * air }; };
  const body = (g, T, st, air, back) => { g.strokeStyle = T.k(o.col.leg); g.lineWidth = 8; g.lineCap = "round"; g.lineJoin = "round"; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 16, -12); g.lineTo(d * (30 + air * 8), -20 + air * 14); g.lineTo(d * (26 + air * 12), -2 + air * 10); g.lineTo(d * (38 + air * 6), 0 + air * 12); g.stroke(); }
    g.fillStyle = T.k(o.col.base); g.beginPath(); g.ellipse(0, -15, 26, 17, 0, 0, TAU); g.fill(); g.fillStyle = T.lo(o.col.base); g.globalAlpha = 0.6; ell(g, -st.ahead * 18, -14, 10, 15); g.globalAlpha = 1; g.fillStyle = T.hi(o.col.base); ell(g, st.ahead * 18, -17, 7, 11);
    g.fillStyle = T.lo("#4f6a2c"); for (const [a, b, r] of back ? [[-10, -22, 3], [6, -26, 2.4], [12, -14, 2.6], [-4, -12, 2.2], [-16, -12, 2], [2, -18, 1.8]] : [[-18, -22, 2.2], [18, -20, 2]]) ell(g, a, b, r, r); };
  o.views = {
    front(g, T, ph, st) { const { air, squash } = hop(ph); g.save(); g.translate(0, -air * 30); g.scale(1 + (1 - squash) * 0.7, squash); body(g, T, st, air, false); g.fillStyle = (st.ahead > 0 ? T.hi : T.k)(o.col.belly); g.beginPath(); g.ellipse(0, -8, 17, 8 + (st.struck ? 3 : 1.6 + 1.6 * Math.sin(ph * 3)), 0, 0, TAU); g.fill(); g.strokeStyle = T.lo("#2c3a1a"); g.lineWidth = 1.8; g.beginPath(); g.moveTo(-17, -15); g.quadraticCurveTo(0, -10 + st.struck * 6, 17, -15); g.stroke(); for (const d of [-1, 1]) { g.fillStyle = T.k(o.col.base); ell(g, d * 12, -30, 7, 6.4); g.save(); g.translate(d * 12, -31); g.scale(d, 1); eye(g, T, 0, 0, 3.8, st, "#e2b33a", -0.2); g.restore(); g.strokeStyle = T.k(o.col.leg); g.lineWidth = 6; g.beginPath(); g.moveTo(d * 10, -6); g.lineTo(d * 14, 0 + air * 6); g.lineTo(d * 20, 0 + air * 7); g.stroke(); } g.restore(); },
    back(g, T, ph, st) { const { air, squash } = hop(ph); g.save(); g.translate(0, -air * 30); g.scale(1 + (1 - squash) * 0.7, squash); for (const d of [-1, 1]) { g.fillStyle = T.lo(o.col.base); ell(g, d * 12, -31, 6.4, 5.6); } body(g, T, st, air, true); g.restore(); },
  }; }
/* The hedgehog: a face low in a ring of spines, or the spines alone. */
{ const o = FIGURES.hedgehog, dome = (g, T, by, st) => { for (const [k, sz] of [[T.lo("#3f3026"), 1], [T.k(o.col.base), 0.84], [T.hi("#d9c9a0"), 0.66]]) { g.fillStyle = k; for (let i = 0; i < 15; i++) { const a = Math.PI * (1.12 - (i / 14) * 1.24), cx = Math.cos(a) * o.high * 0.52, cy = by - Math.sin(a) * o.high * 0.5, n = 14 * sz + (i % 2) * 3 + st.struck * 5; poly(g, [[cx - 6, cy + 6], [cx + Math.cos(a) * n, cy - Math.sin(a) * n], [cx + 6, cy + 6]]); } } g.fillStyle = T.k(o.col.base); ell(g, 0, by, o.high * 0.56, o.high * 0.5); g.fillStyle = T.lo(o.col.base); g.globalAlpha = 0.6; ell(g, -st.ahead * o.high * 0.34, by, o.high * 0.2, o.high * 0.4); g.globalAlpha = 1; g.fillStyle = T.hi(o.col.base); ell(g, st.ahead * o.high * 0.36, by - 2, o.high * 0.12, o.high * 0.3); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? T.hi("#d9c9a0") : T.lo("#3f3026"); const x = ((i * 37) % 30) - 15, y = by - ((i * 53) % 22) + 6; poly(g, [[x - 2.4, y + 4], [x, y - 6], [x + 2.4, y + 4]]); } };
  const feet = (g, T, ph) => { g.fillStyle = T.k(o.col.leg); for (const d of [-1, 1]) ell(g, d * 11, -2 - Math.max(0, Math.sin(ph + (d > 0 ? Math.PI : 0))) * 3, 5, 3); };
  o.views = {
    front(g, T, ph, st) { const by = -o.high * 0.5 + Math.sin(ph * 2) * o.bob; feet(g, T, ph); dome(g, T, by, st); if (st.struck > 0.5) return; const hy = by + o.high * 0.26; g.fillStyle = (st.ahead > 0 ? T.hi : T.k)(o.col.belly); g.beginPath(); g.moveTo(-13, hy - 9); g.quadraticCurveTo(0, hy - 16, 13, hy - 9); g.quadraticCurveTo(10, hy + 6, 0, hy + 12); g.quadraticCurveTo(-10, hy + 6, -13, hy - 9); g.fill(); g.fillStyle = T.k("#a8845e"); ell(g, -12, hy - 10, 4.4, 5); ell(g, 12, hy - 10, 4.4, 5); g.fillStyle = "#17121a"; ell(g, 0, hy + 10, 3, 2.6); for (const d of [-1, 1]) { g.save(); g.translate(d * 5.4, hy - 2); g.scale(d, 1); eye(g, T, 0, 0, 2.2, st, "#2a2018", 0); g.restore(); } },
    back(g, T, ph, st) { const by = -o.high * 0.5 + Math.sin(ph * 2) * o.bob; feet(g, T, ph); dome(g, T, by, st); },
  }; }

const { fox, wolf, hedgehog, toad } = FIGURES;
addFigures({ fox, wolf, hedgehog, toad });
export const MORE_KINDS = ["fox", "wolf", "hedgehog", "toad"];
