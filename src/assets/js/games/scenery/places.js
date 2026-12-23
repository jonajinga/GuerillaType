/* The places of the Fireworks game: each a picture in planes, as data. To add
   one, add an entry: its planes from far to near, what lives in it, and
   where its crowd stands. All of it is made up; no real place is drawn. */
import { house, pane, chimney, tree, pine, lamp, strung, person, poly, box, arch, shade, snowline, TAU } from "./kit.js";

/* A row of houses from x to x, each as chance has it. */
const WALLS = ["#d8b48a", "#c98f6b", "#b9a58c", "#a9694f", "#d9c9a4", "#8fa3a0", "#c7a0a0", "#b7b08a", "#8d7f9a"], ROOF = ["#7a3b2e", "#8a4a35", "#4d5668", "#5d4a55", "#3f5560"];
const SHOPS = [{ sign: "bread", awning: "#b8382f", wood: "#3d5a4c" }, { sign: "book", awning: "#2f5d73", wood: "#6b3b32" }, { sign: "key", awning: "#c98a2e", wood: "#33485e" }, { sign: "cup", awning: "#4b7a4f", wood: "#5b3a2a" }, { sign: "boot", awning: "#7a4470", wood: "#41513a" }];
function row(p, from, to, { min = 84, max = 150, y = 0, shops = 0, rise = 0, lit = 0.55 }) {
  let x = from, i = Math.floor(p.rand() * 9);
  while (x < to) {
    const w = 58 + p.rand() * 50, h = min + p.rand() * (max - min) + rise * Math.abs(x + w / 2), kind = ["side", "gable", "step", "mansard", "side", "gable", "flat"][Math.floor(p.rand() * 7)], shop = p.rand() < shops ? SHOPS[i % 5] : null, style = p.rand(), wall = WALLS[(i * 4 + Math.floor(p.rand() * 2)) % 9], roof = ROOF[Math.floor(p.rand() * 5)];
    if (x + w > to + 12) break;
    house(p, x, w, h, { y, wall, roof, kind, shop, beam: style < 0.24, brick: style > 0.76, shutter: style > 0.4 && style < 0.6 ? ["#3f6b5c", "#7d3b34", "#3f5670"][i % 3] : null, flowers: style > 0.3 && style < 0.62, lit, round: style > 0.62 && style < 0.76 });
    x += w + (p.rand() < 0.15 ? 7 : 0); i++;
  }
}
function hills(p, y, amp, seed, k, trees = 0) {
  const c = p.c, at = (x) => -y - amp * (0.5 + 0.5 * Math.sin(x / 260 + seed)) - amp * 0.34 * Math.sin(x / 97 + seed * 2.3); p.f(k); c.beginPath(); c.moveTo(-p.half, 60); for (let x = -p.half; x <= p.half; x += 8) c.lineTo(x, at(x)); c.lineTo(p.half, 60); c.closePath(); c.fill();
  if (trees) { p.f(shade(k, 0.8)); for (let x = -p.half; x < p.half; x += trees) { const q = trees * (0.8 + p.rand()), yy = at(x) + 3; poly(c, [[x - q * 0.36, yy], [x, yy - q * 1.2], [x + q * 0.36, yy]]); c.fill(); } } return at;
}
/* A town so far off that it is only roofs and lights. */
function faraway(p, at, from, to, n) { const c = p.c; for (let i = 0; i < n; i++) { const x = from + ((i + p.rand()) / n) * (to - from), w = 8 + p.rand() * 14, h = 8 + p.rand() * 15, y = at(x) + 5; p.f(WALLS[i % 9]); c.fillRect(x, y - h, w, h + 8); p.f(ROOF[i % 5]); poly(c, [[x - 1.5, y - h], [x + w / 2, y - h - w * 0.45], [x + w + 1.5, y - h]]); c.fill(); if (p.rand() < 0.7) { const wx = x + 2 + p.rand() * (w - 5), wy = y - h * (0.3 + p.rand() * 0.45); p.lamp((k) => { c.fillStyle = `rgba(255,205,120,${k})`; c.fillRect(wx, wy, 2.4, 2.8); p.glow(wx + 1, wy + 1, 8, 0.4); }); } else { p.rand(); p.rand(); } } }

function clockTower(p, x, y) {
  const c = p.c, w = 58, h = 214; p.wall = "#c8b591";
  p.f(p.wall); c.fillRect(x - w / 2, y - h, w, h); p.f(shade(p.wall, 0.8)); c.fillRect(x + w * 0.26, y - h, w * 0.24, h);
  p.f(shade(p.wall, 1.18)); for (const q of [0, 62, 124, 150]) c.fillRect(x - w / 2 - 3, y - h + q, w + 6, 4); for (let i = 0; i < 17; i++) { p.f(shade(p.wall, i % 2 ? 0.88 : 1.12)); c.fillRect(x - w / 2 - 1, y - h + 4 + i * 12, 7, 6); c.fillRect(x + w / 2 - 6, y - h + 4 + i * 12, 7, 6); }
  pane(p, x - 7, y - h + 76, 14, 32, { round: true, lit: true, who: false }); pane(p, x - 7, y - 62, 14, 26, { round: true, lit: false }); p.f("#5b3a2a"); arch(c, x - 10, y - 30, 20, 30); c.fill();
  /* The belfry, open, with its bell. */
  p.f(shade(p.wall, 1.05)); c.fillRect(x - w / 2 + 5, y - h - 46, w - 10, 46); p.f("#141a2a"); for (const q of [-15, 1]) { arch(c, x + q, y - h - 40, 14, 38); c.fill(); } p.f("#c39a3e"); c.beginPath(); c.moveTo(x - 5, y - h - 14); c.quadraticCurveTo(x - 4, y - h - 27, x, y - h - 28); c.quadraticCurveTo(x + 4, y - h - 27, x + 5, y - h - 14); c.closePath(); c.fill();
  p.f(shade(p.wall, 1.2)); c.fillRect(x - w / 2, y - h - 50, w, 6);
  p.f("#3f6a63"); c.beginPath(); c.moveTo(x - w / 2 - 3, y - h - 49); c.quadraticCurveTo(x - 9, y - h - 66, x - 6, y - h - 96); c.lineTo(x, y - h - 122); c.lineTo(x + 6, y - h - 96); c.quadraticCurveTo(x + 9, y - h - 66, x + w / 2 + 3, y - h - 49); c.closePath(); c.fill();
  p.f("#63958b"); c.beginPath(); c.moveTo(x - w / 2 - 3, y - h - 49); c.quadraticCurveTo(x - 9, y - h - 66, x - 6, y - h - 96); c.lineTo(x, y - h - 122); c.lineTo(x - 1, y - h - 62); c.lineTo(x - 5, y - h - 49); c.closePath(); c.fill();
  p.s("#d9b04c", 1.8); c.beginPath(); c.moveTo(x, y - h - 120); c.lineTo(x, y - h - 140); c.stroke(); if (p.L.snow) { p.f("#f4f8fb"); c.fillRect(x - w / 2 - 1, y - h - 53, w + 2, 4); }
  p.f("#8f7a52"); c.beginPath(); c.arc(x, y - h + 34, 25, 0, TAU); c.fill(); p.f("#f4ead2"); c.beginPath(); c.arc(x, y - h + 34, 21.5, 0, TAU); c.fill();
  p.lamp((k) => { c.fillStyle = `rgba(255,240,196,${k})`; c.beginPath(); c.arc(x, y - h + 34, 21.5, 0, TAU); c.fill(); p.glow(x, y - h + 34, 80, 0.45); });
}
/* The hands tell the reader's own time. */
function hands(g, e, x, y, r) { const d = new Date(), m = d.getMinutes() + d.getSeconds() / 60, hh = (d.getHours() % 12) + m / 60; g.strokeStyle = "#2a2430"; g.lineCap = "round"; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.lineWidth = i % 3 ? 1 : 2; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94); g.lineTo(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78); g.stroke(); } for (const [a, l, q] of [[(hh / 12) * TAU, 0.52, 2.8], [(m / 60) * TAU, 0.76, 1.9]]) { g.lineWidth = q; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * r * l, y - Math.cos(a) * r * l); g.stroke(); } }
function vane(g, e, x, y) { const a = e.reduced ? 0.3 : Math.sin(e.t * 0.4) * 0.8 + Math.sin(e.t * 1.3) * 0.2, q = Math.cos(a), k = e.k(x, y); g.strokeStyle = k("#d9b04c"); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 11 * q, y); g.lineTo(x + 11 * q, y); g.stroke(); g.fillStyle = k("#d9b04c"); poly(g, [[x + 11 * q, y - 3.4], [x + 17 * q, y], [x + 11 * q, y + 3.4]]); g.fill(); poly(g, [[x - 6 * q, y - 1], [x - 1 * q, y - 9], [x + 2 * q, y - 4], [x + 6 * q, y - 10], [x + 5 * q, y - 1]]); g.fill(); }

function bandstand(p, x, y) {
  const c = p.c; p.f("#6f6a72"); c.fillRect(x - 58, y - 13, 116, 13); p.f("#918b90"); c.fillRect(x - 61, y - 15, 122, 4); c.fillRect(x - 16, y - 8, 32, 8); p.f("#7a747b"); c.fillRect(x - 19, y - 4, 38, 4);
  p.f("#241f33"); c.fillRect(x - 50, y - 64, 100, 50); p.lamp((k) => { const g = c.createRadialGradient(x, y - 58, 3, x, y - 44, 56); g.addColorStop(0, `rgba(255,214,140,${0.9 * k})`); g.addColorStop(1, `rgba(190,96,50,${0.2 * k})`); c.fillStyle = g; c.fillRect(x - 50, y - 64, 100, 50); p.glow(x, y - 44, 110, 0.3); });
}
const bandFront = (p, x, y) => { const c = p.c; p.f("#efe6d0"); for (const q of [-52, -31, 28, 49]) { c.fillRect(x + q, y - 66, 3.6, 52); c.fillRect(x + q - 1.6, y - 66, 6.8, 3); } p.s("#efe6d0", 1.4); c.beginPath(); c.moveTo(x - 50, y - 27); c.lineTo(x - 28, y - 27); c.moveTo(x + 30, y - 27); c.lineTo(x + 51, y - 27); for (let i = 0; i < 6; i++) { c.moveTo(x - 47 + i * 3.6, y - 27); c.lineTo(x - 47 + i * 3.6, y - 15); c.moveTo(x + 33 + i * 3.6, y - 27); c.lineTo(x + 33 + i * 3.6, y - 15); } c.stroke();
  p.f("#a93a34"); c.beginPath(); c.moveTo(x - 66, y - 64); c.quadraticCurveTo(x - 24, y - 74, x - 7, y - 104); c.lineTo(x + 7, y - 104); c.quadraticCurveTo(x + 24, y - 74, x + 66, y - 64); c.closePath(); c.fill(); p.f("#f0e4cb"); for (const q of [-44, -8, 26]) { c.beginPath(); c.moveTo(x + q, y - 66); c.quadraticCurveTo(x + q * 0.4, y - 78, x + q * 0.13, y - 104); c.lineTo(x + q * 0.13 + 3, y - 104); c.quadraticCurveTo(x + (q + 18) * 0.4, y - 78, x + q + 18, y - 66); c.closePath(); c.fill(); }
  p.f("#d9b04c"); c.beginPath(); c.arc(x, y - 108, 4.4, 0, TAU); c.fill(); p.f("#e6d8ba"); for (let i = 0; i < 11; i++) { c.beginPath(); c.arc(x - 60 + i * 12, y - 63, 6, 0, Math.PI); c.fill(); } strung(p, x - 62, y - 60, x + 62, y - 60, 5, { n: 12 }); if (p.L.snow) { p.f("#f4f8fb"); c.beginPath(); c.moveTo(x - 60, y - 67); c.quadraticCurveTo(x - 24, y - 78, x - 8, y - 106); c.lineTo(x + 8, y - 106); c.quadraticCurveTo(x + 24, y - 84, x + 44, y - 76); c.quadraticCurveTo(x, y - 86, x - 60, y - 67); c.fill(); } };
function band(g, e, x, y) { const b = e.reduced ? 0 : e.t; [["#a63a34", -24], ["#a63a34", 0], ["#a63a34", 24]].forEach(([coat, dx], i) => { const k = e.k(x + dx, y - 30), bob = Math.sin(b * 5 + i * 2) * 0.8; person(g, (c) => k(c), x + dx, y - 14 + bob * 0.3, 36, { coat, hat: "#2c3040" }); g.fillStyle = "#e2b94e"; g.strokeStyle = "#e2b94e"; g.lineWidth = 2; if (i === 0) { g.beginPath(); g.moveTo(x + dx + 2, y - 40 + bob); g.lineTo(x + dx + 13, y - 41 + bob * 2); g.stroke(); poly(g, [[x + dx + 13, y - 45 + bob * 2], [x + dx + 13, y - 37 + bob * 2], [x + dx + 9, y - 41 + bob * 2]]); g.fill(); } else if (i === 1) { g.fillStyle = "#e9dfc8"; g.beginPath(); g.ellipse(x + dx, y - 27, 8, 6.4, 0, 0, TAU); g.fill(); g.strokeStyle = "#a63a34"; g.lineWidth = 1.6; g.stroke(); } else { g.beginPath(); g.arc(x + dx + 5, y - 33, 5.4, 0, TAU); g.stroke(); g.beginPath(); g.arc(x + dx + 8, y - 41, 4, 0, TAU); g.fill(); } }); }
function cat(g, e, x, y) { const k = e.k(x, y), w = e.reduced ? 0 : Math.sin(e.t * 1.7); g.fillStyle = k("#1c1a22"); g.strokeStyle = k("#1c1a22"); g.lineWidth = 2; g.lineCap = "round"; g.beginPath(); g.ellipse(x, y - 5, 4.4, 5.6, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(x + 1, y - 13, 3.5, 0, TAU); g.fill(); poly(g, [[x - 2, y - 15], [x - 1.4, y - 19], [x + 0.8, y - 16]]); g.fill(); poly(g, [[x + 1.4, y - 16], [x + 3.6, y - 19], [x + 4, y - 15]]); g.fill(); g.beginPath(); g.moveTo(x - 3, y - 2); g.quadraticCurveTo(x - 11, y - 1, x - 11 + w * 2, y - 8 - w * 2); g.stroke(); }
function dog(g, e, x, y) { const k = e.k(x, y), w = e.reduced ? 0 : Math.sin(e.t * 9) * 2.4; g.fillStyle = k("#b9824a"); g.strokeStyle = k("#b9824a"); g.lineWidth = 2.6; g.lineCap = "round"; g.beginPath(); g.ellipse(x, y - 9, 9, 5, -0.5, 0, TAU); g.fill(); g.beginPath(); g.arc(x + 9, y - 18, 4.6, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x + 14, y - 18, 3.4, 2.2, -0.3, 0, TAU); g.fill(); g.fillStyle = k("#7a4e2a"); g.beginPath(); g.ellipse(x + 6.4, y - 17, 2, 4.4, 0.4, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x + 5, y - 7); g.lineTo(x + 6, y); g.moveTo(x - 5, y - 5); g.lineTo(x - 2, y); g.moveTo(x - 8, y - 7); g.lineTo(x - 14, y - 14 + w); g.stroke(); }

/* Cobbles that shrink as they go back. */
function cobbles(p, top) { const c = p.c, base = p.L.snow ? "#b9c4d2" : "#5b5964"; p.f(base); c.fillRect(-p.half, -top, p.half * 2, top + 70); for (let y = 0, r = 0; y < top + 8; r++) { const near = 1 - y / (top + 8), hh = 2 + near * 5.4, ww = hh * 2.5; for (let x = -p.half + ((r % 2) * ww) / 2; x < p.half; x += ww) { const v = p.rand(); p.f(shade(p.L.snow ? "#d3dce7" : "#76737e", 0.72 + v * 0.42)); c.beginPath(); c.ellipse(x, -y, ww * 0.44, hh * 0.42, 0, 0, TAU); c.fill(); if (v > 0.86) { p.f("#a9a7b4"); c.fillRect(x - ww * 0.2, -y - hh * 0.26, ww * 0.34, 0.9); } } y += hh * 0.92; } }

const square = {
  id: "square", name: "Town square", seed: 11, moon: [0.82, 0.15],
  planes: [
    { up: 118, far: 0.86, drift: 3, tall: 160, paint(p) { const at = hills(p, 34, 44, 1.4, "#4a6a5e", 13); faraway(p, at, -p.half, p.half, Math.round(p.W / 34)); } },
    { up: 92, far: 0.44, drift: 6, tall: 390, paint(p) { row(p, -1240, -478, { min: 86, max: 132 }); church(p, -420, 0); row(p, -362, 150, { min: 78, max: 118 }); clockTower(p, 196, 0); row(p, 232, 1240, { min: 86, max: 136 }); },
      live(g, e) { hands(g, e, 196, -180, 21.5); vane(g, e, 196, -350); } },
    { up: 64, far: 0.14, drift: 9, tall: 400, paint(p) { bandstand(p, -30, 0); row(p, -1260, -158, { min: 108, max: 150, shops: 0.75, rise: 0.05, lit: 0.62 }); row(p, 262, 1260, { min: 108, max: 150, shops: 0.75, rise: 0.05, lit: 0.62 }); }, live(g, e) { band(g, e, -30, 0); cat(g, e, -236, -158); } },
    { up: 0, far: 0, drift: 13, tall: 260, wet: { from: 62, much: 0.13 }, paint(p) { cobbles(p, 62); bandFront(p, -30, -64); for (const x of [-560, -205, 178, 560, 940, -940]) lamp(p, x, -40, 104, { three: true }); for (const [x, h] of [[-330, 128], [330, 134], [-760, 140], [760, 130], [-1120, 134], [1120, 140]]) { p.f("#6d6872"); p.c.beginPath(); p.c.ellipse(x, -44, 22, 5, 0, 0, TAU); p.c.fill(); tree(p, x, -45, h); } for (const [a, b] of [[-940, -560], [-560, -205], [-205, 178], [178, 560], [560, 940]]) { strung(p, a, -144, b, -144, 26); strung(p, a, -132, b, -132, 34, { flags: true }); } bench(p, -96, -40); bench(p, 92, -42); }, live(g, e) { dog(g, e, 62, -22); } },
  ],
  crowd: { on: 3, from: 3, deep: 30, size: 50 },
};
function bench(p, x, y) { const c = p.c; p.f("#6b4a2b"); c.fillRect(x - 18, y - 9, 36, 2.6); c.fillRect(x - 18, y - 16, 36, 2.2); c.fillRect(x - 18, y - 20, 36, 2.2); p.f("#2b2d36"); c.fillRect(x - 16, y - 20, 2, 20); c.fillRect(x + 14, y - 20, 2, 20); }
function church(p, x, y) { const c = p.c, w = 92; p.wall = "#b4a894"; p.f("#a0957f"); c.fillRect(x - 10, y - 74, w * 0.7, 74); p.f("#5a4a55"); poly(c, [[x - 14, y - 74], [x + 4, y - 112], [x + 48, y - 112], [x + 60, y - 74]]); c.fill(); for (let i = 0; i < 3; i++) pane(p, x + 14 + i * 15, y - 58, 8, 30, { round: true, lit: true, who: false }); p.f(p.wall); c.fillRect(x - 40, y - 138, 34, 138); p.f(shade(p.wall, 0.8)); c.fillRect(x - 16, y - 138, 10, 138); pane(p, x - 28, y - 120, 10, 24, { round: true, lit: false }); pane(p, x - 28, y - 70, 10, 24, { round: true, lit: true, who: false }); p.f("#4d5668"); poly(c, [[x - 44, y - 137], [x - 23, y - 222], [x - 2, y - 137]]); c.fill(); p.f("#6f7a90"); poly(c, [[x - 44, y - 137], [x - 23, y - 222], [x - 25, y - 137]]); c.fill(); p.f("#d9b04c"); c.beginPath(); c.arc(x - 23, y - 224, 3, 0, TAU); c.fill(); if (p.L.snow) snowline(p, [[x - 44, y - 137], [x - 23, y - 220]], 3); }

export const PLACES = Object.freeze({ square });
