/* Ciphers' first place: a desk at a window, late on a winter's night. Five
   beacons stand on the hills outside, from near to far; each message that is
   read lights the next. */
import { house, poly, shade, pine, TAU } from "../scenery/kit.js";
import { hills } from "../scenery/parts.js";

const NIGHT = { hour: "night", season: "winter", sky: ["#0a1330", "#1c2c58", "#465a8c"], haze: "#33487a", on: [0.62, 0.58, 0.6], lamps: 1, stars: 1 };
const EVEN = { hour: "dusk", season: "winter", sky: ["#26407e", "#6f79ae", "#e0a9a0"], haze: "#8088b4", on: [0.78, 0.72, 0.72], lamps: 1, stars: 0.4 };
const DAWN = { hour: "dawn", season: "winter", sky: ["#5d8ac4", "#e7b9a8", "#ffe0a6"], haze: "#cdb3b6", on: [0.96, 0.88, 0.84], lamps: 0.7, stars: 0 };

/* The lines of the room, in units: the desk's far edge, and the window. */
export const room = (half, H) => { const edge = -H * 0.685, wide = Math.min(half * 0.78, 330), cx = half > 420 ? 40 : 34; return { edge, x0: cx - wide, x1: cx + wide, top: -H - 20, sill: edge - 34, lamp: [Math.min(half - (half < 560 ? 74 : 186), 470), edge + 34], me: [half > 420 ? -Math.min(half * 0.36, 250) : -half + 104, edge + 66] }; };
export const BEACON = (r, i) => { const w = r.x1 - r.x0, q = [[0.36, 30, 1], [0.54, 58, 0.8], [0.68, 78, 0.62], [0.8, 92, 0.48], [0.9, 101, 0.38]][i]; return [r.x0 + w * q[0], r.sill - q[1], q[2]]; };

const brass = (c, x, y, w, h) => { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "#8a6420"); g.addColorStop(0.32, "#f0cf7e"); g.addColorStop(0.6, "#b88a34"); g.addColorStop(1, "#6e4c16"); c.fillStyle = g; c.fillRect(x, y, w, h); };
function books(p, x, y, list) { const c = p.c; let a = x; for (const [w, h, k] of list) { p.f(k); c.fillRect(a, y - h, w, h); p.f(shade(k, 1.35)); c.fillRect(a, y - h, 1.8, h); p.f("#d9b65c"); c.fillRect(a + 2.4, y - h + 6, w - 4.4, 1.6); c.fillRect(a + 2.4, y - 9, w - 4.4, 1.6); a += w + 0.8; } }
export const deskPlace = (dark) => ({ H, half }) => { const r = room(half, H), D = r.edge; return {
  seed: 23, flat: true, still: true, slow: 75, moon: [0.5 + (r.x1 - 74) / (half * 2), 0.075],
  lights: { first: dark ? NIGHT : EVEN, dawn: DAWN },
  behind: [
    { up: 0, far: 0.62, tall: Math.ceil(H), paint(p) { const c = p.c, k = ["#dfe8f4", "#cfdcec", "#b9c9de"]; for (const [i, y, bow] of [[0, 92, 12], [1, 74, 10], [2, 50, 14]]) { p.f(k[2 - i]); c.beginPath(); c.moveTo(-p.half, D); for (let x = -p.half; x <= p.half + 8; x += 8) c.lineTo(x, r.sill - y - bow * Math.sin(x / (120 - i * 20) + i * 2.1)); c.lineTo(p.half, D); c.fill(); } } },
    { up: 0, far: 0.3, tall: Math.ceil(H), paint(p) { const c = p.c, at = (x) => r.sill - 20 - 6 * Math.sin(x / 84); p.f("#e6eef7"); c.beginPath(); c.moveTo(-p.half, D); for (let x = -p.half; x <= p.half + 8; x += 8) c.lineTo(x, at(x)); c.lineTo(p.half, D); c.fill(); let x = r.x0 + (r.x1 - r.x0) * 0.42; for (const [w, h, wall, kind] of [[34, 30, "#a9694f", "side"], [28, 36, "#d8b48a", "gable"], [36, 28, "#8fa3a0", "side"]]) { c.save(); c.translate(x, at(x) + 6); c.scale(0.56, 0.56); house(p, 0, w * 1.8, h * 1.8, { y: 0, wall, kind, floors: 1, cols: 2 }); c.restore(); x += w + 12; } for (let i = 0; i < 9; i++) { const a = r.x0 + ((i * 0.618) % 1) * (r.x1 - r.x0); if (a < r.x0 + (r.x1 - r.x0) * 0.4 || a > x) pine(p, a, at(a) + 9, 28 + (i % 4) * 9, "#2f5c56"); } } },
  ],
  front: [
    { up: 0, far: 0, tall: Math.ceil(H) + 6, paint(p) {
      const c = p.c, W = "#31504f", top = -H - 6; p.f(W); c.beginPath(); c.rect(-p.half, top, p.half * 2, D - top + 6); c.rect(r.x1, top - 4, r.x0 - r.x1, r.sill - top + 4); c.fill("evenodd");
      /* The wall's panels, and the lamplight that lies on it. */
      p.f(shade(W, 1.14)); for (let x = -p.half; x < p.half; x += 46) if (x + 46 < r.x0 - 14 || x > r.x1 + 14) { c.fillRect(x, top, 2, D - top); } p.f(shade(W, 0.78)); c.fillRect(-p.half, D - 22, r.x0 - 16 + p.half, 6); c.fillRect(r.x1 + 16, D - 22, p.half, 6);
      p.glow(r.lamp[0], r.lamp[1] - 96, 230, 0.26);
      /* The window: its frame, its bars, a sill with snow outside. */
      p.f("#e9ddc4"); for (const [x, w] of [[r.x0 - 12, 13], [r.x1 - 1, 13]]) c.fillRect(x, top, w, r.sill - top); p.f("#c7b797"); c.fillRect(r.x0 - 1, top, 2, r.sill - top); c.fillRect(r.x1 + 9, top, 3, r.sill - top); p.f("#e9ddc4"); const n = r.x1 - r.x0 > 420 ? 4 : 3; for (let i = 1; i < n; i++) c.fillRect(r.x0 + (i * (r.x1 - r.x0)) / n - 2.6, top, 5.2, r.sill - top); c.fillRect(r.x0, r.sill - 124, r.x1 - r.x0, 4.6);
      p.f("#f6fafe"); for (let i = 0; i < n; i++) { const a = r.x0 + (i * (r.x1 - r.x0)) / n + 3, w = (r.x1 - r.x0) / n - 6; c.beginPath(); c.moveTo(a, r.sill); c.quadraticCurveTo(a + 5, r.sill - 11, a + w * 0.3, r.sill - 7); c.quadraticCurveTo(a + w * 0.7, r.sill - 3, a + w, r.sill - 6); c.lineTo(a + w, r.sill); c.fill(); }
      p.f("#f3e8d0"); c.fillRect(r.x0 - 22, r.sill - 1, r.x1 - r.x0 + 44, 9); p.f("#b8a684"); c.fillRect(r.x0 - 22, r.sill + 8, r.x1 - r.x0 + 44, 3);
      /* Curtains, drawn back. */
      for (const [x, d] of [[r.x0 - 16, 1], [r.x1 + 16, -1]]) { const w = half > 420 ? 66 : 34; for (let i = 0; i < 5; i++) { p.f(i % 2 ? "#8f3a34" : "#a94a40"); const a = x - d * 10 + (d * i * w) / 5; c.beginPath(); c.moveTo(a, top); c.lineTo(a + (d * w) / 4.4, top); c.quadraticCurveTo(a + (d * w) / 5.4 - d * i * 3, D - 110, x - d * 8 + d * (i + 1) * w * 0.12, D - 74); c.lineTo(x - d * 8 + d * i * w * 0.12, D - 74); c.quadraticCurveTo(a - d * i * 3, D - 110, a, top); c.fill(); c.beginPath(); c.moveTo(x - d * 8 + d * i * w * 0.12, D - 74); c.lineTo(x - d * 8 + d * (i + 1) * w * 0.12, D - 74); c.lineTo(x - d * 10 + d * (i + 1) * w * 0.17, D - 22); c.lineTo(x - d * 10 + d * i * w * 0.17, D - 22); c.fill(); } p.f("#d9b04c"); c.fillRect(Math.min(x - d * 10, x + d * w * 0.62), D - 78, w * 0.62 + 10, 5); }
      if (half > 560) { p.f("#6b4a32"); c.fillRect(-half + 20, D - 128, 210, 8); books(p, -half + 30, D - 128, [[13, 62, "#8a3b34"], [10, 54, "#2f5d73"], [15, 66, "#6b7a3a"], [11, 58, "#b8863a"], [13, 50, "#5b4a7c"], [12, 63, "#77324a"], [9, 56, "#3f7050"], [14, 60, "#8a5a34"]]); }
    } },
  ],
}; };
/* The desk itself lies over whoever sits at it: painted once on a picture of
   its own by desk-scene.js, with the same painter's kit. k is a paint in the
   light of the moment. */
export function paintDesk(g, k, r, half, H, lamps) {
  const D = r.edge; const wood = g.createLinearGradient(0, D, 0, 0); wood.addColorStop(0, k("#8a5a36")); wood.addColorStop(1, k("#6a4227")); g.fillStyle = wood; g.fillRect(-half - 2, D, half * 2 + 4, -D + 4);
  g.fillStyle = k("#b98250"); g.fillRect(-half - 2, D, half * 2 + 4, 3); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.strokeStyle = k("#573420"); g.lineWidth = 1.2; g.globalAlpha = 0.5; g.beginPath(); for (let i = 0; i < 44; i++) { const y = D + 8 + rnd() ** 1.2 * -D, x = -half + rnd() * half * 2, l = 60 + rnd() * 190; g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y + 4, x + l * 0.7, y - 4, x + l, y + 1); } g.stroke(); g.globalAlpha = 1;
  /* The pool of lamplight. */
  const [lx, ly] = r.lamp; g.save(); g.beginPath(); g.rect(-half - 2, D, half * 2 + 4, -D + 4); g.clip(); g.translate(lx - 40, ly + 90); g.scale(1, 0.56); const q = g.createRadialGradient(0, 0, 0, 0, 0, 640); q.addColorStop(0, `rgba(255,206,122,${0.6 * lamps})`); q.addColorStop(0.45, `rgba(255,186,98,${0.24 * lamps})`); q.addColorStop(1, "rgba(255,170,80,0)"); g.globalCompositeOperation = "lighter"; g.fillStyle = q; g.fillRect(-900, -640, 1800, 1500); g.restore();
  paintLamp(g, r);
}
export function paintLamp(g, r) {
  const [lx, ly] = r.lamp;
  /* The lamp: a brass foot and stem, and a green glass shade lit from in it. */
  g.fillStyle = "rgba(20,10,6,.4)"; g.beginPath(); g.ellipse(lx, ly + 4, 46, 9, 0, 0, TAU); g.fill(); brass(g, lx - 34, ly - 6, 68, 9); g.beginPath(); g.ellipse(lx, ly - 6, 34, 7, 0, 0, TAU); g.fillStyle = "#e8c36c"; g.fill(); brass(g, lx - 4, ly - 104, 8, 98); g.fillStyle = "#f0cf7e"; g.beginPath(); g.arc(lx, ly - 34, 7, 0, TAU); g.fill();
  const sh = (a) => { g.beginPath(); g.moveTo(lx - 64, ly - 96); g.quadraticCurveTo(lx - 58 + a, ly - 136, lx - 26 + a, ly - 142); g.lineTo(lx + 26 - a, ly - 142); g.quadraticCurveTo(lx + 58 - a, ly - 136, lx + 64, ly - 96); g.closePath(); }; g.fillStyle = "#1c6b4c"; sh(0); g.fill(); g.fillStyle = "#2f9468"; g.beginPath(); g.moveTo(lx - 64, ly - 96); g.quadraticCurveTo(lx - 58, ly - 136, lx - 26, ly - 142); g.lineTo(lx - 2, ly - 142); g.quadraticCurveTo(lx - 34, ly - 132, lx - 38, ly - 96); g.fill(); g.fillStyle = "#8fdcb0"; g.beginPath(); g.ellipse(lx - 40, ly - 122, 4, 11, 0.6, 0, TAU); g.fill();
  g.fillStyle = "#ffe9b0"; g.beginPath(); g.ellipse(lx, ly - 96, 64, 7, 0, 0, TAU); g.fill(); brass(g, lx - 9, ly - 150, 18, 9);
}
