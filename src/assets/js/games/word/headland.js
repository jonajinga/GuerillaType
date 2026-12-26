/* Punctuation Storm's first place: a lighthouse on a headland, a night of
   storm, and a small steamer that is coming home by its light. Four lights:
   the dark, a lighter hour that shows as the storm lifts, the sky lit from
   behind by lightning, and the morning after. */
import { rocks } from "../scenery/parts.js";
import { house, pane, poly, shade, TAU } from "../scenery/kit.js";

const DARK = { hour: "night", sky: ["#070b18", "#121c33", "#27405a"], haze: "#223750", on: [0.3, 0.36, 0.5], lamps: 1, stars: 0 };
const LIFT = { hour: "dusk", sky: ["#1b2c50", "#3f6383", "#9db7ac"], haze: "#577a8c", on: [0.52, 0.6, 0.7], lamps: 0.9, stars: 0 };
const LIT = { quick: true, hour: "dawn", sky: ["#4a5684", "#7c8bb8", "#b9c6de"], haze: "#8291b4", on: [0.72, 0.76, 0.98], lamps: 0.7, stars: 0 };
const MORN = { hour: "day", sky: ["#5ea6cf", "#f3cfa2", "#ffe7b8"], haze: "#d9c6b4", on: [1, 0.96, 0.94], lamps: 0.25, stars: 0 };

/* Where things stand, in units: the tower's foot and lamp, and the sea. On a
   phone the tower stands at the left edge of the middle; on a wide stage a
   third of the way in. */
export const spot = (half) => { const x = -Math.min(half - 86, half * 0.52 + 36); return { x, foot: -118, lamp: [x, -430], deck: -396, sea: 150 }; };
export const cloudShape = (c, x, y, q, seed, flat = 0.3) => { let s = seed * 97 + 13; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647), n = 5 + Math.floor(r() * 3); c.beginPath(); for (let i = 0; i < n; i++) { const p = (i + 0.5) / n, a = q * (0.24 + 0.3 * Math.sin(p * Math.PI) * (0.7 + r() * 0.6)), cx = x + (p - 0.5) * q * 2.3, cy = y - a * 0.3; c.moveTo(cx + a, cy); c.arc(cx, cy, a, 0, TAU); } c.moveTo(x - q * 1.2, y); c.roundRect(x - q * 1.25, y - q * 0.12, q * 2.5, q * flat, q * 0.14); };

export function tower(p, x, y, deck) {
  const c = p.c, h = y - deck, w0 = 34, w1 = 25, at = (q) => w0 + (w1 - w0) * q, n = 5;
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; for (const [k, m0, m1] of [[i % 2 ? "#f1e6d2" : "#c2402f", -1, 1], [i % 2 ? "#cdbfa9" : "#8f2a22", 0.35, 1]]) { p.f(k); poly(c, [[x + at(a) * m0, y - h * a], [x + at(b) * m0, y - h * b], [x + at(b) * m1, y - h * b], [x + at(a) * m1, y - h * a]]); c.fill(); } p.f(i % 2 ? "#fff8ea" : "#e0604a"); poly(c, [[x - at(a), y - h * a], [x - at(b), y - h * b], [x - at(b) + 5, y - h * b], [x - at(a) + 5, y - h * a]]); c.fill(); }
  for (const q of [0.3, 0.62]) pane(p, x - 13, y - h * q - 22, 13, 21, { round: true, lit: true, who: false });
  p.f("#4d2a22"); c.beginPath(); c.moveTo(x - 9, y + 2); c.lineTo(x - 9, y - 24); c.arc(x, y - 24, 9, Math.PI, 0); c.lineTo(x + 9, y + 2); c.fill();
  /* The gallery: wide enough for a keeper of some size. */
  /* It runs past a keeper of the broadest build with the board stood at its hip (plans/gorilla-body.md), so both feet and the board stand over it. */
  p.f("#2b3040"); poly(c, [[x - 30, deck + 16], [x - 62, deck + 2], [x + 74, deck + 2], [x + 34, deck + 16]]); c.fill(); p.f("#59617a"); c.fillRect(x - 66, deck - 3, 144, 6); p.f("#8d97b0"); c.fillRect(x - 66, deck - 3, 144, 1.8);
  /* The lamp room, its panes and its cap. */
  p.f("#2b3040"); c.fillRect(x - 24, deck - 12, 48, 10); p.f("#f4e3b0"); c.fillRect(x - 21, deck - 58, 42, 47); p.f("#2b3040"); for (const q of [-23, -8.4, 5.6, 20]) c.fillRect(x + q, deck - 60, 3, 50);
  p.f("#a93428"); c.beginPath(); c.moveTo(x - 30, deck - 58); c.quadraticCurveTo(x - 24, deck - 88, x, deck - 91); c.quadraticCurveTo(x + 24, deck - 88, x + 30, deck - 58); c.fill(); p.f("#d8604a"); c.beginPath(); c.moveTo(x - 30, deck - 58); c.quadraticCurveTo(x - 24, deck - 88, x, deck - 91); c.quadraticCurveTo(x - 14, deck - 80, x - 16, deck - 58); c.fill(); p.f("#2b3040"); c.fillRect(x - 32, deck - 61, 64, 4); c.fillRect(x - 1.6, deck - 106, 3.2, 17); p.f("#d9b04c"); c.beginPath(); c.arc(x, deck - 107, 3.6, 0, TAU); c.fill();
}
function headland(p, s, half) {
  const c = p.c, r = p.rand, { x, foot } = s, edge = x + 128, left = -p.half - 10;
  const top = (q) => foot + 6 - 10 * Math.sin((q - x) / 60) * (q < x ? 1 : 0.3);
  p.f("#3d4456"); c.beginPath(); c.moveTo(left, 60); c.lineTo(left, foot - 16); c.quadraticCurveTo(x - 90, foot - 10, x, foot); c.quadraticCurveTo(x + 74, foot, edge - 26, foot + 14); c.lineTo(edge - 12, foot + 34); c.lineTo(edge + 2, foot + 40); c.lineTo(edge + 8, foot + 66); c.lineTo(edge + 34, foot + 78); c.lineTo(edge + 40, 60); c.fill();
  for (let i = 0; i < 30; i++) { const a = left + r() * (edge - left - 10), b = foot + 26 + r() * 76, q = 10 + r() * 20; p.f(["#596178", "#4a5268", "#2f3546"][i % 3]); poly(c, [[a, b], [a + q, b - 9 - r() * 6], [a + q * 1.7, b + 3], [a + q * 1.2, b + 16], [a + q * 0.2, b + 14]]); c.fill(); }
  p.s("#8b94ad", 2); c.beginPath(); c.moveTo(edge - 26, foot + 14); c.lineTo(edge - 12, foot + 34); c.lineTo(edge + 2, foot + 40); c.lineTo(edge + 8, foot + 66); c.stroke();
  p.f("#4f6b45"); c.beginPath(); c.moveTo(left, foot + 12); c.lineTo(left, foot - 18); c.quadraticCurveTo(x - 90, foot - 12, x, foot - 3); c.quadraticCurveTo(x + 74, foot - 3, edge - 22, foot + 13); c.quadraticCurveTo(x + 60, foot + 15, x + 14, foot + 9); c.quadraticCurveTo(x - 60, foot + 18, left, foot + 12); c.fill();
  p.s("#7d9a5c", 1.7); c.beginPath(); for (let q = left; q < edge - 24; q += 5) { const b = top(q) - 3; c.moveTo(q, b); c.lineTo(q + 5, b - 4 - r() * 6); } c.stroke();
}
export const headlandPlace = ({ H, half }) => { const s = spot(half); return {
  seed: 67, moon: [0.62, 0.2], soft: 2, wide: true,
  lights: { dark: DARK, lift: LIFT, lit: LIT, morn: MORN },
  heaven(g, e) {
    const { w, h, S, hour, css } = e;
    if (hour === "day") { const x = w * 0.68, y = h * 0.62, r = 28 * S, gr = g.createRadialGradient(x, y, r * 0.6, x, y, r * 9); gr.addColorStop(0, "rgba(255,244,196,.75)"); gr.addColorStop(1, "rgba(255,226,160,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#fff6d2"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); for (let i = 0; i < 7; i++) { g.fillStyle = ["rgba(255,236,206,.75)", "rgba(246,190,166,.55)"][i % 2]; cloudShape(g, ((i * 0.618 + 0.1) % 1) * w, h * (0.12 + ((i * 0.377) % 1) * 0.36), (40 + (i % 3) * 22) * S, i + 2, 0.2); g.fill(); } return; }
    /* A break low in the sky, where the weather came from. */
    const y = h - (s.sea + 34) * S, gr = g.createRadialGradient(w * 0.74, y, 0, w * 0.74, y, w * 0.6 + 120); gr.addColorStop(0, hour === "dusk" ? "rgba(255,228,170,.62)" : hour === "dawn" ? "rgba(240,244,255,.5)" : "rgba(120,160,176,.3)"); gr.addColorStop(1, css([120, 150, 176], 0)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const tone = { dawn: ["#98a4cc", "#b4c0e2"], dusk: ["#3a5573", "#547089"], night: ["#17223a", "#22314b"] }[hour];
    for (let i = 0; i < 7; i++) { g.fillStyle = tone[i % 2]; cloudShape(g, ((i * 0.618 + 0.3) % 1) * w, h * (0.34 + ((i * 0.377) % 1) * 0.24), (46 + (i % 3) * 24) * S, i + 1, 0.2); g.fill(); }
  },
  behind: [
    { up: 0, far: 0.8, tall: 420, paint(p) { const c = p.c; p.f("#4a5a6c"); c.beginPath(); c.moveTo(half * 0.34, -s.sea + 8); c.quadraticCurveTo(half * 0.62, -s.sea - 46, half * 0.86, -s.sea - 30); c.quadraticCurveTo(half * 1.1, -s.sea - 60, p.half + 20, -s.sea - 34); c.lineTo(p.half + 20, -s.sea + 8); c.fill(); for (let i = 0; i < 6; i++) { const x = half * (0.6 + i * 0.08), y = -s.sea - 24 - (i % 3) * 7; p.lamp((k) => { c.fillStyle = `rgba(255,214,140,${k})`; c.fillRect(x, y, 2.4, 2.4); p.glow(x + 1, y + 1, 15, 0.45); }); } } },
    { up: 0, far: 0.4, tall: 240, paint(p) { const c = p.c; for (const [q, k] of [[0, "#4f7f93"], [30, "#477486"], [70, "#3c6577"], [112, "#325769"]]) { p.f(k); c.fillRect(-p.half, -s.sea + q, p.half * 2, 90); } p.s("#8fb8c4", 1.2); c.beginPath(); for (let i = 0; i < p.W / 9; i++) { const d = p.rand() ** 1.4, x = -p.half + p.rand() * p.half * 2, y = -s.sea + 3 + d * 110, l = 4 + d * 22; c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 2, x + l, y); } c.stroke(); } },
  ],
  front: [
    { up: 0, far: 0.03, tall: Math.ceil(H) + 4, paint(p) { headland(p, s, half); house(p, s.x - 128, 74, 46, { y: s.foot - 8, wall: "#e8dcc4", roof: "#5a4a55", kind: "side", floors: 1, cols: 2 }); tower(p, s.x, s.foot, s.deck); } },
    { up: 0, far: 0, tall: 200, paint(p) { rocks(p, s.x + 96, s.x + 176, -2, 15, "#454c60"); rocks(p, p.half - Math.min(half * 0.3, 200), p.half, 0, 15, "#454c60"); } },
  ],
}; };
export { shade };
