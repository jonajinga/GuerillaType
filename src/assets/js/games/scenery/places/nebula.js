/* From a station at the edge of a cloud where stars are made. True of it: the
   red is hydrogen that hot young stars have set glowing, the blue green is
   oxygen, and the dark parts are dust with more behind it; the pillars are
   left standing where the dust is thickest; the cloud is far thinner than any
   air, and so wide that light takes years to cross it. To the eye alone it
   would be faint and gray: the windows here gather its light. */
import { dome, module, dish } from "../parts.js";
import { glowing, poly, shade, strung, TAU } from "../kit.js";
import { steadyStars } from "./moon.js";

const puff = (g, x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.5, `rgba(${c},${a * 0.45})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
/* A pillar of dust: a leaning stem of dark cloud, lit along the edge that
   faces the young stars, with small fingers at its head. */
function pillar(g, r, x, foot, top, w, lean, s) {
  const n = 90, seed = x * 0.013 + w, mid = (q) => x + lean * q * q + Math.sin(q * 4 + seed) * w * 0.22, half = (q, d) => w * (q < 0.8 ? 1.5 * (1 - q) ** 1.7 + 0.42 + q * 0.12 : 0.52 * Math.sqrt(Math.max(0, 1 - ((q - 0.8) / 0.2) ** 2.2))) * (1 + 0.16 * Math.sin(q * 15 + d * 2 + seed) + 0.09 * Math.sin(q * 33 + d * 5 + seed * 2) + 0.06 * Math.sin(q * 71 + d * 3 + seed * 5)), at = (q, d, m = 1) => [mid(q) + d * half(q, d) * m, foot + (top - foot) * q];
  const shape = (m) => { g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(...at(i / n, -1, m)); for (let i = n; i >= 0; i--) g.lineTo(...at(i / n, 1, m)); g.closePath(); };
  /* The gas that the starlight lifts off it, then the dust itself. */
  for (let i = 0; i < 26; i++) { const q = 0.4 + (i / 26) * 0.62, [px, py] = at(Math.min(1, q), 0.8); puff(g, px + 5 * s, py - 4 * s, w * (0.5 + r() * 0.6), "236,170,130", 0.07 * q); }
  const body = g.createLinearGradient(0, foot, 0, top); body.addColorStop(0, "#150c1c"); body.addColorStop(0.55, "#22121f"); body.addColorStop(1, "#4a2630"); g.fillStyle = body; shape(1); g.fill(); g.save(); shape(1); g.clip();
  for (let i = 0; i < 130; i++) { const q = r(), d = r() * 1.9 - 0.95, [px, py] = at(q, d); puff(g, px, py, w * (0.1 + r() * 0.3), d > 0 ? "186,104,84" : "12,7,18", d > 0 ? 0.2 * q : 0.4); }
  g.restore(); g.lineCap = g.lineJoin = "round"; const rim = g.createLinearGradient(0, foot, 0, top); rim.addColorStop(0.2, "rgba(255,204,156,0)"); rim.addColorStop(1, "rgba(255,214,168,.8)"); g.strokeStyle = rim; for (const [z, o] of [[5, 0.2], [2.4, 0.4], [1, 0.9]]) { g.globalAlpha = o; g.lineWidth = z * s; g.beginPath(); for (let i = Math.round(n * 0.3); i <= n; i++) g.lineTo(...at(i / n, 1)); for (let i = n; i > n * 0.9; i--) g.lineTo(...at(i / n, -1)); g.stroke(); } g.globalAlpha = 1;
}
/* A young star, with four fine points. */
function young(g, x, y, r, k) { puff(g, x, y, r * 7, k, 0.42); g.strokeStyle = `rgba(${k},.75)`; g.lineWidth = Math.max(0.7, r * 0.24); g.beginPath(); for (const [a, b] of [[1, 0], [0, 1]]) { g.moveTo(x - a * r * 5, y - b * r * 5); g.lineTo(x + a * r * 5, y + b * r * 5); } g.stroke(); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
/* Small tugs on their rounds, each with a lamp before it. */
function tugs(g, e, list) { const t = e.reduced ? 6 : e.t; for (const [x0, y0, s, v, paint] of list) { const span = e.half * 2 + 200, x = ((((x0 + t * v) % span) + span) % span) - span / 2, y = y0 + Math.sin(t * 0.33 + x0) * 6, k = e.k(x, y), d = v < 0 ? -1 : 1; g.save(); g.translate(x, y); g.scale(s * d, s); g.fillStyle = k("#6d7384"); g.fillRect(-27, -5, 9, 10); g.fillStyle = k(paint); g.beginPath(); g.roundRect(-20, -9, 34, 18, 7); g.fill(); g.fillStyle = k("#f3ead6"); g.fillRect(-18, -1.4, 30, 2.4); g.fillStyle = "#ffd98e"; g.beginPath(); g.ellipse(9, -3.6, 5, 3.6, 0, 0, TAU); g.fill(); g.strokeStyle = k("#aeb4c2"); g.lineWidth = 1.6; g.beginPath(); g.moveTo(12, 6); g.lineTo(23, 9); g.lineTo(27, 5); g.stroke(); g.fillStyle = "rgba(150,210,255,.55)"; g.beginPath(); g.ellipse(-31, 0, 5, 2.6, 0, 0, TAU); g.fill(); g.restore(); } }
/* An arm of the station: a long truss, with wings that take light. */
function truss(p, x0, x1, y) { const c = p.c; p.s("#9aa0b0", 1.5); c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.moveTo(x0, y - 13); c.lineTo(x1, y - 13); for (let x = x0; x < x1; x += 13) { c.moveTo(x, y); c.lineTo(x + 6.5, y - 13); c.lineTo(x + 13, y); } c.stroke(); }
function wing(p, x, y, w, h) { const c = p.c; p.f("#c4c9d4"); c.fillRect(x - 1.6, y - h - 8, 3.2, h + 10); for (const d of [-1, 1]) { const q = d < 0 ? x - w - 4 : x + 4; p.f("#c39a3e"); c.fillRect(q - 1.5, y - h - 5.5, w + 3, h + 3); p.f("#3d5f9a"); c.fillRect(q, y - h - 4, w, h); p.s("#7d9fd0", 0.8); c.beginPath(); for (let i = 1; i < 6; i++) { c.moveTo(q, y - h - 4 + (h * i) / 6); c.lineTo(q + w, y - h - 4 + (h * i) / 6); } c.moveTo(q + w / 2, y - h - 4); c.lineTo(q + w / 2, y - 4); c.stroke(); } }

export default {
  id: "nebula", name: "Star cloud", group: "worlds", seed: 167, foot: 46, falls: false, always: { hour: "night", season: "summer", weather: "clear" },
  hours: { night: { sky: ["#07060f", "#120d1e", "#22162c"], haze: "#2a1c34", on: [0.46, 0.44, 0.54], lamps: 1, stars: 1 } },
  pull: 0.02, long: 1.5,
  heaven(g, { w, h, S, r }) {
    steadyStars(g, { w, h, S, r }, 0.9, 420); const M = Math.min(w, h * 1.5), cx = w * (w < 600 ? 0.56 : 0.6), cy = h * 0.36; glowing(g, w, h, (c) => {
    /* Red without, blue green within, and gold where the two are mixed. */
    for (let i = 0; i < 96; i++) { const a = r() * TAU, q = 0.32 + r() * 0.5; puff(c, cx + Math.cos(a) * M * q * 0.82, cy + Math.sin(a) * M * q * 0.46, M * (0.08 + r() * 0.15), i % 3 ? "196,58,84" : "150,48,112", 0.05 + r() * 0.05); }
    for (let i = 0; i < 46; i++) { const a = r() * TAU, q = r() * 0.34; puff(c, cx + Math.cos(a) * M * q * 0.86, cy + Math.sin(a) * M * q * 0.5, M * (0.05 + r() * 0.12), i % 3 ? "52,132,150" : "70,110,176", 0.06 + r() * 0.05); }
    for (let i = 0; i < 26; i++) { const a = r() * TAU, q = 0.3 + r() * 0.1; puff(c, cx + Math.cos(a) * M * q * 0.86, cy + Math.sin(a) * M * q * 0.5, M * (0.03 + r() * 0.06), "224,146,84", 0.07); }
    /* Folds of brighter gas: long torn wisps, thick here and gone there. */
    for (let i = 0; i < 9; i++) { let x = cx + (r() - 0.5) * M * 1.1, y = cy + (r() - 0.5) * M * 0.62, a = r() * TAU; const k = ["240,124,116", "124,196,200", "246,190,132"][i % 3], n = 16 + Math.floor(r() * 18); for (let j = 0; j < n; j++) { const q = Math.sin((j / n) * Math.PI); puff(c, x, y, M * (0.01 + r() * 0.03) * (0.5 + q), k, 0.075 * q); a += (r() - 0.5) * 0.9; x += Math.cos(a) * M * 0.014; y += Math.sin(a) * M * 0.009; } }
    });
    /* Lanes of dust across it. */
    for (let i = 0; i < 40; i++) { const q = i / 40; puff(g, w * (q * 1.1 - 0.05) + (r() - 0.5) * 40 * S, h * (0.66 - 0.1 * Math.sin(q * 5)) + (r() - 0.5) * 34 * S, (26 + r() * 50) * S, "16,9,22", 0.34); }
    const z = Math.max(0.74, S), base = h * 0.86; pillar(g, r, cx - 100 * z, base, h * 0.17, 52 * z, 40 * z, z); pillar(g, r, cx + 78 * z, base, h * 0.42, 34 * z, 18 * z, z); pillar(g, r, cx - 6 * z, base, h * 0.31, 42 * z, 26 * z, z);
    for (let i = 0; i < 60; i++) puff(g, r() * w, h * (0.8 + r() * 0.12), (40 + r() * 60) * S, "14,9,20", 0.4);
    for (const [a, b, q, k] of [[0.13, -0.17, 2.6, "190,220,255"], [0.17, -0.13, 1.9, "210,230,255"], [0.09, -0.15, 1.5, "200,224,255"], [0.2, -0.19, 1.3, "255,236,214"], [0.15, -0.075, 1.2, "200,224,255"], [-0.3, -0.05, 1.5, "255,214,170"], [0.36, 0.05, 1.4, "190,220,255"]]) young(g, cx + a * M, cy + b * M, q * z, k);
  },
  planes: [
    { up: 122, far: 0.24, drift: 3, tall: 250, paint(p) { truss(p, -p.half - 20, p.half + 20, -26); for (const x of [-268, -640, 300, 640, 1000, -1000]) wing(p, x, -39, 34, 92); dish(p, -150, -38, 20); dish(p, 470, -38, 22); for (let x = -p.half; x < p.half; x += 86) { const c = p.c; p.lamp((k) => { c.fillStyle = `rgba(255,214,140,${k})`; c.beginPath(); c.arc(x, -19, 2.2, 0, TAU); c.fill(); p.glow(x, -19, 18, 0.4); }); } }, live(g, e) { tugs(g, e, [[80, -112, 0.8, 9, "#d97a3c"], [-380, -146, 0.66, -7, "#4f8f9a"], [600, -92, 0.76, 8, "#d9b04c"]]); } },
    { up: 54, far: 0.08, drift: 7, tall: 290, paint(p) { const c = p.c; for (const [x0, x1] of [[-230, 236], [-640, -290], [320, 690], [770, 1130], [-1130, -720]]) { p.f("#59606e"); poly(c, [[x0, -24], [x1, -24], [x1 - 22, 8], [x0 + 22, 8]]); c.fill(); p.f("#aeb4c2"); c.fillRect(x0 - 4, -28, x1 - x0 + 8, 5); for (let x = x0 + 26; x < x1 - 16; x += 38) p.lamp((k) => { c.fillStyle = `rgba(190,226,255,${k})`; c.fillRect(x, -14, 13, 4); p.glow(x + 6, -12, 20, 0.22); }); } truss(p, -p.half, p.half, -2); dome(p, -130, -28, 62, "garden"); module(p, -50, -28, 112); dome(p, 148, -28, 48, "room"); dome(p, -530, -28, 54, "garden"); module(p, -460, -28, 120); module(p, 350, -28, 118); dome(p, 570, -28, 56, "garden"); dome(p, 850, -28, 52, "room"); module(p, 920, -28, 124); module(p, -1090, -28, 124); dome(p, -860, -28, 54, "garden"); for (const [x, h] of [[-226, 88], [232, 86], [-640, 88], [690, 88]]) { p.f("#8d93a2"); c.fillRect(x - 1.8, -28 - h, 3.6, h); p.lamp((a) => { c.fillStyle = `rgba(120,220,170,${a})`; c.beginPath(); c.arc(x, -30 - h, 2.8, 0, TAU); c.fill(); p.glow(x, -30 - h, 20, 0.3); }); } strung(p, -226, -110, 232, -108, 18); strung(p, 232, -108, 690, -110, 20); strung(p, -640, -110, -226, -110, 18); } },
    { up: 0, far: 0, drift: 11, tall: 180, paint(p) { const c = p.c; p.f("#6a6b80"); c.fillRect(-p.half, -52, p.half * 2, 130); p.f("#b4b2c4"); c.fillRect(-p.half, -56, p.half * 2, 5); p.s("#55566a", 1.2); c.beginPath(); for (const y of [-42, -26, -6]) { c.moveTo(-p.half, y); c.lineTo(p.half, y); } for (let i = -30; i <= 30; i++) { c.moveTo(i * 44 + 22, -52); c.lineTo(i * 62 + 31, 20); } c.stroke(); /* Panes let into the deck, with the cloud under them. */ for (const x of [-140, 116, 390, -420, 700, -730, 980, -990]) { p.f("#8c4a6a"); poly(c, [[x - 34, -40], [x + 34, -40], [x + 42, -22], [x - 42, -22]]); c.fill(); p.f("#4f8f9a"); poly(c, [[x - 10, -40], [x + 12, -40], [x + 2, -22], [x - 24, -22]]); c.fill(); p.s("#c4c9d4", 1.8); poly(c, [[x - 34, -40], [x + 34, -40], [x + 42, -22], [x - 42, -22]]); c.stroke(); } p.s("#c4c9d4", 1.8); c.beginPath(); for (let x = -p.half; x < p.half; x += 38) { c.moveTo(x, -56); c.lineTo(x, -80); } c.moveTo(-p.half, -80); c.lineTo(p.half, -80); c.moveTo(-p.half, -69); c.lineTo(p.half, -69); c.stroke(); for (const x of [-250, 236, 640, -660, 1040, -1040]) { p.f("#8d93a2"); c.fillRect(x - 1.8, -140, 3.6, 88); p.f("#d3d8e2"); c.fillRect(x - 9, -144, 18, 5); p.lamp((k) => { c.fillStyle = `rgba(255,232,196,${k})`; c.fillRect(x - 8, -140, 16, 2.6); p.glow(x, -138, 62, 0.42); }); } for (const x of [-196, 176, 440, -480]) { p.f("#7a5a9a"); c.beginPath(); c.roundRect(x - 17, -62, 34, 15, 4); c.fill(); for (let i = 0; i < 9; i++) { p.f(i % 2 ? "#4f8a4c" : "#77ad5e"); c.beginPath(); c.ellipse(x - 14 + i * 3.5, -66 - (i % 3) * 4, 4.4, 6, 0, 0, TAU); c.fill(); } } } },
  ],
  crowd: { on: 2, from: 4, deep: 26, size: 50, suits: true, hop: 4 },
};
