/* Over the ringed planet: the place of Star Shooter's trial. The sky, the
   planet, and its rings are painted once for each size, lit by one sun, high on
   the right. The planet throws its shadow on the rings and the rings throw
   theirs on the planet. What moves over it is in stars-stage.js. */
import { mulberry32 } from "../../../src/assets/js/util/rng.js";
import { css, mix, rgb } from "../../../src/assets/js/games/scenery/light.js";
import { TAU, canvas } from "./common.js";

export const TILT = -0.36, FLAT = 0.23;
export function layout(w, h) { const tall = h > w * 0.9, R = tall ? Math.min(w * 0.52, h * 0.36) : Math.min(h * 0.56, w * 0.3); return { x: tall ? w * 0.12 : w * 0.17, y: h * (tall ? 0.9 : 0.92), R, in: R * 1.28, out: R * 2.36 }; }
/* A ring's color by how far out it is: bands of ice and dust, and one gap. */
const rr = mulberry32(61), BANDS = Array.from({ length: 64 }, (_, i) => { const p = i / 63, gap = p > 0.6 && p < 0.67, dim = p < 0.16; return { p, a: gap ? 0.03 : (dim ? 0.2 + p * 1.6 : 0.52 + 0.42 * Math.sin(i * 0.9) * Math.sin(i * 0.31)) * (0.72 + rr() * 0.4), c: css(mix(mix("#e9c9a0", "#b98a7c", rr()), "#f6ead2", rr() * 0.7)) }; });
export function ringAt(L, a, k = 1) { const r = L.in + (L.out - L.in) * k, x = Math.cos(a) * r, y = Math.sin(a) * r * FLAT, c = Math.cos(TILT), s = Math.sin(TILT); return [L.x + x * c - y * s, L.y + x * s + y * c]; }

function sky(g, w, h) {
  const r = mulberry32(9), q = Math.max(w, h); let gr = g.createLinearGradient(0, 0, w * 0.4, h); gr.addColorStop(0, "#0a0c22"); gr.addColorStop(0.5, "#131238"); gr.addColorStop(1, "#25164a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  /* Clouds of far light, laid in soft heaps along two arms. */
  g.globalCompositeOperation = "lighter"; const heap = (x, y, s, c, a) => { const k = g.createRadialGradient(x, y, 0, x, y, s); k.addColorStop(0, css(rgb(c), a)); k.addColorStop(0.5, css(rgb(c), a * 0.4)); k.addColorStop(1, css(rgb(c), 0)); g.fillStyle = k; g.fillRect(x - s, y - s, s * 2, s * 2); };
  for (let i = 0; i < 80; i++) { const p = r(), x = w * (0.18 + p * 0.95), y = h * (0.92 - p * 0.86) + (r() - 0.5) * h * 0.4; heap(x, y, q * (0.05 + r() * 0.14), ["#5b3aa8", "#a8407e", "#2f5fae", "#c8604a"][Math.floor(r() * 4)], 0.05 + r() * 0.06); }
  for (let i = 0; i < 26; i++) { const p = r(), x = w * (0.35 + p * 0.7), y = h * (0.66 - p * 0.62) + (r() - 0.5) * h * 0.14; heap(x, y, q * (0.02 + r() * 0.05), ["#f0a0a0", "#8fc0ff", "#ffd0a0"][Math.floor(r() * 3)], 0.07 + r() * 0.06); }
  g.globalCompositeOperation = "source-over";
  /* Dust that hides some of it. */
  for (let i = 0; i < 30; i++) { const p = r(), x = w * (0.2 + p * 0.9), y = h * (0.86 - p * 0.8) + (r() - 0.5) * h * 0.18, s = q * (0.03 + r() * 0.07), k = g.createRadialGradient(x, y, 0, x, y, s); k.addColorStop(0, "rgba(9,8,28,.34)"); k.addColorStop(1, "rgba(9,8,28,0)"); g.fillStyle = k; g.fillRect(x - s, y - s, s * 2, s * 2); }
  for (let i = 0, n = Math.min(620, (w * h) / 1500); i < n; i++) { const x = r() * w, y = r() * h, b = r() ** 6; g.globalAlpha = 0.3 + r() * 0.7; g.fillStyle = r() < 0.18 ? "#ffd9ae" : r() < 0.4 ? "#bcd2ff" : "#ffffff"; g.beginPath(); g.arc(x, y, 0.45 + b * 1.5, 0, TAU); g.fill(); if (b > 0.5) { g.globalAlpha = 0.3; g.fillRect(x - 6, y - 0.4, 12, 0.8); g.fillRect(x - 0.4, y - 6, 0.8, 12); } } g.globalAlpha = 1;
  /* The sun, just out of sight. */
  g.globalCompositeOperation = "lighter"; gr = g.createRadialGradient(w * 1.02, -h * 0.06, 0, w * 1.02, -h * 0.06, q * 0.6); gr.addColorStop(0, "rgba(255,232,190,.75)"); gr.addColorStop(0.16, "rgba(255,190,130,.26)"); gr.addColorStop(1, "rgba(255,150,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "source-over";
}
/* A small cratered moon. */
export function moon(size, seed, k) { const c = canvas(size * 2.2, size * 2.2), g = c.getContext("2d"), r = mulberry32(seed), m = size * 1.1; g.save(); g.beginPath(); g.arc(m, m, size, 0, TAU); g.clip(); g.fillStyle = k; g.fillRect(0, 0, c.width, c.height); for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()) * size * 0.95, x = m + Math.cos(a) * d, y = m + Math.sin(a) * d, q = size * (0.05 + r() ** 3 * 0.24), sq = Math.sqrt(Math.max(0.15, 1 - (d / size) ** 2)); g.save(); g.translate(x, y); g.rotate(a); g.scale(sq, 1); g.fillStyle = "rgba(40,34,60,.28)"; g.beginPath(); g.arc(0, 0, q, 0, TAU); g.fill(); g.restore(); g.strokeStyle = "rgba(255,246,230,.4)"; g.lineWidth = Math.max(0.6, size * 0.018); g.beginPath(); g.arc(x, y, q, 1.6, 3.6); g.stroke(); } const s = g.createRadialGradient(m + size * 0.55, m - size * 0.55, size * 0.3, m + size * 0.2, m - size * 0.2, size * 1.75); s.addColorStop(0, "rgba(255,240,214,.2)"); s.addColorStop(0.4, "rgba(20,14,44,.08)"); s.addColorStop(0.74, "rgba(12,10,34,.86)"); s.addColorStop(1, "rgba(8,8,26,.97)"); g.fillStyle = s; g.fillRect(0, 0, c.width, c.height); g.restore(); return c; }

function globe(g, L, k) {
  const { R } = L, r = mulberry32(31), N = 34, c = canvas(R * 2 * k, R * 2 * k), q = c.getContext("2d"); q.scale(k, k); q.translate(R, R); q.beginPath(); q.arc(0, 0, R, 0, TAU); q.clip(); q.save(); q.rotate(TILT); const cols = ["#e8b27a", "#d98f66", "#f3d6a8", "#c9785c", "#eec490", "#b96a5c", "#f7e3bf", "#d49a78"]; q.fillStyle = "#dba277"; q.fillRect(-R, -R, R * 2, R * 2);
  /* Bands of weather, each with a wandering edge. */
  for (let i = 0; i < N; i++) { const y = -R + (i / N) * R * 2.04, hh = (R * 2) / N, a = r() * 9, b = r() * 9, amp = R * (0.006 + r() * 0.02), bow = (yy, x) => yy + FLAT * R * 0.62 * Math.sqrt(Math.max(0, 1 - (x / R) ** 2)) * (1 - Math.abs(yy / R) * 0.5) + Math.sin((x / R) * 7 + a) * amp + Math.sin((x / R) * 15 + b) * amp * 0.5; q.globalAlpha = 0.5 + r() * 0.4; q.fillStyle = cols[Math.floor(r() * 8)]; q.beginPath(); for (let x = -R; x <= R; x += R / 26) q.lineTo(x, bow(y - FLAT * R * 0.3, x)); for (let x = R; x >= -R; x -= R / 26) q.lineTo(x, bow(y + hh * (0.8 + r() * 0.01) - FLAT * R * 0.3, x)); q.fill(); }
  q.globalAlpha = 1; for (const [x, y, s, a] of [[0.34, -0.3, 0.12, "#c25d4a"], [0.02, 0.2, 0.05, "#f9ead0"], [0.52, 0.02, 0.04, "#f9ead0"]]) { q.save(); q.translate(x * R, y * R); for (let i = 7; i > 0; i--) { q.fillStyle = css(mix(a, "#f0c69a", i / 9), 0.55); q.beginPath(); q.ellipse(s * R * 0.02 * i, 0, (s * R * i) / 7, (s * R * 0.5 * i) / 7, 0.08, 0, TAU); q.fill(); } q.restore(); }
  /* The rings' shadow, a thin dark band across the face. */
  for (let i = 0; i < 16; i++) { q.strokeStyle = `rgba(46,20,44,${0.05 + BANDS[i * 4].a * 0.16})`; q.lineWidth = R * 0.017; q.beginPath(); q.ellipse(-R * 0.1, -R * 0.1, R * (1.1 + i * 0.045), R * (0.5 + i * 0.016), 0, Math.PI, TAU); q.stroke(); } q.restore();
  let s = q.createRadialGradient(R * 0.62, -R * 0.62, R * 0.2, R * 0.2, -R * 0.2, R * 1.72); s.addColorStop(0, "rgba(255,244,214,.24)"); s.addColorStop(0.22, "rgba(120,50,70,.06)"); s.addColorStop(0.55, "rgba(44,18,60,.58)"); s.addColorStop(1, "rgba(8,7,26,.98)"); q.fillStyle = s; q.fillRect(-R, -R, R * 2, R * 2);
  /* The air at its edge, on the side of the sun. */
  q.globalCompositeOperation = "lighter"; s = q.createRadialGradient(-R * 0.07, R * 0.07, R * 0.86, 0, 0, R); s.addColorStop(0, "rgba(255,180,140,0)"); s.addColorStop(0.7, "rgba(255,190,150,.05)"); s.addColorStop(1, "rgba(255,206,170,.34)"); q.fillStyle = s; q.fillRect(-R, -R, R * 2, R * 2); q.globalCompositeOperation = "source-over"; q.globalAlpha = 1;
  g.drawImage(c, L.x - R, L.y - R, R * 2, R * 2);
}
function rings(g, L, from, to) { g.save(); g.translate(L.x, L.y); g.rotate(TILT); const step = (L.out - L.in) / 63; for (const b of BANDS) { const r = L.in + (L.out - L.in) * b.p; g.globalAlpha = Math.min(0.94, b.a); g.strokeStyle = b.c; g.lineWidth = step * 1.12; g.beginPath(); g.ellipse(0, 0, r, r * FLAT, 0, from, to); g.stroke(); } g.globalAlpha = 1; g.restore(); }
export function paintPlace(g, w, h, k) {
  const L = layout(w, h); sky(g, w, h);
  /* A glow of its air on the dark round it. */
  g.globalCompositeOperation = "lighter"; const a = g.createRadialGradient(L.x, L.y, L.R * 0.96, L.x, L.y, L.R * 1.3); a.addColorStop(0, "rgba(255,170,130,.28)"); a.addColorStop(1, "rgba(255,150,130,0)"); g.fillStyle = a; g.beginPath(); g.arc(L.x, L.y, L.R * 1.3, 0, TAU); g.fill(); g.globalCompositeOperation = "source-over";
  /* The far half of the rings, with the planet's shadow on it. */
  const back = canvas(w * k, h * k), b = back.getContext("2d"); b.scale(k, k); rings(b, L, Math.PI, TAU); b.globalCompositeOperation = "source-atop"; b.save(); b.translate(L.x, L.y); b.rotate(2.36); const sh = b.createLinearGradient(0, -L.R, 0, L.R); sh.addColorStop(0, "rgba(8,7,26,0)"); sh.addColorStop(0.08, "rgba(8,7,26,.92)"); sh.addColorStop(0.92, "rgba(8,7,26,.92)"); sh.addColorStop(1, "rgba(8,7,26,0)"); b.fillStyle = sh; b.fillRect(0, -L.R, L.out * 1.2, L.R * 2); b.restore(); g.drawImage(back, 0, 0, w, h);
  globe(g, L, k);
  g.save(); g.translate(L.x, L.y); g.rotate(TILT); g.strokeStyle = "rgba(52,28,58,.55)"; g.lineWidth = (L.out - L.in) * 0.8; const mid = L.in + (L.out - L.in) * 0.58; g.beginPath(); g.arc(0, 0, L.R * 1.004, 0, TAU); g.clip(); g.scale(1, FLAT); g.beginPath(); g.arc(0, 0, mid, 0, Math.PI); g.stroke(); g.restore();
  rings(g, L, 0, Math.PI);
  return L;
}
