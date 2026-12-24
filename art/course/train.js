/* The little train of the coast road, and its line. It runs on a low viaduct
   over the edge of the sea, then behind the pines, then along the quay, at one
   even pace from the start to the line. In a race of two it is each one's own
   usual speed.

   In the scenery's units: y 0 at the foot of the stage, up less than 0. The
   rails lie at RAIL. A train's x is the front of its engine. */
import { shade } from "../../src/assets/js/games/scenery/kit.js";
const TAU = Math.PI * 2;
export const RAIL = 146;

/* The line, as long as the road: at(x) is how far along it x lies, 0 to 1. */
export function layRails(p, wide, at) {
  const c = p.c, foot = -112, top = -RAIL + 4;
  for (let x = 0; x < wide; x += 58) {
    const e = at(x); if (e > 0.72) continue;
    p.f("#cdb795"); c.beginPath(); c.moveTo(x, top); c.lineTo(x + 58.6, top); c.lineTo(x + 58.6, foot); c.lineTo(x + 50, foot); c.lineTo(x + 50, -128); c.arc(x + 29, -126, 21, 0, Math.PI, true); c.lineTo(x + 8, foot); c.lineTo(x, foot); c.fill();
    p.f("#a08a6e"); c.beginPath(); c.arc(x + 29, -126, 21, Math.PI, 0); c.arc(x + 31.5, -123.5, 20, 0, Math.PI, true); c.fill();
    p.f("#efe0c2"); c.fillRect(x, top - 1, 58.6, 3); p.f("#b8a180"); c.fillRect(x, top + 2, 58.6, 1.6);
    p.f("#b39c7c"); for (let i = 0; i < 4; i++) c.fillRect(x + 3 + ((i * 17) % 52), top + 5 + (i % 2) * 4, 8, 1.2);
  }
  p.f("#6b4b38"); for (let x = 0; x < wide; x += 13) c.fillRect(x, -RAIL + 1, 7, 2.6);
  p.f("#4c4650"); c.fillRect(0, -RAIL - 1, wide, 2.4); p.f("#e6dccb"); c.fillRect(0, -RAIL - 1, wide, 0.9);
}

function wheel(c, k, x, r, a, spokes = true) {
  c.save(); c.translate(x, -RAIL - r); c.fillStyle = k("#231f26"); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.fillStyle = k("#b23a2e"); c.beginPath(); c.arc(0, 0, r * 0.74, 0, TAU); c.fill();
  if (spokes) { c.strokeStyle = k("#231f26"); c.lineWidth = r * 0.16; c.beginPath(); for (let i = 0; i < 4; i++) { const q = a + (i / 4) * Math.PI; c.moveTo(Math.cos(q) * r * 0.74, Math.sin(q) * r * 0.74); c.lineTo(-Math.cos(q) * r * 0.74, -Math.sin(q) * r * 0.74); } c.stroke(); } c.fillStyle = k("#e8c36a"); c.beginPath(); c.arc(0, 0, r * 0.2, 0, TAU); c.fill(); c.restore();
}
/* A body lit from the upper left: its color, a bright top, a dark sill. */
function hull(c, k, x, y, w, h, col, r = 3) { c.fillStyle = k(col); c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.fillStyle = k(shade(col, 1.3)); c.fillRect(x + 2, y + 1.4, w - 4, 2.4); c.fillStyle = k(shade(col, 0.66)); c.fillRect(x + 1, y + h - 6, w - 2, 5); }

export function drawTrain(c, k, x, { v, roll, t, night = false, W, smoke = [], small = false }) {
  const y = -RAIL, bob = (i) => (small ? 0 : Math.sin(t * 9 + i * 1.7) * 0.5 * Math.min(1, v / 40)), G = "#2f6b57", CREAM = "#f3e6c8";
  if (small) c.translate(30, RAIL);
  for (const s of smoke) { const e = s.t / 2.2, a = Math.min(1, s.t * 8) * (1 - e); c.fillStyle = `rgba(${night ? "170,164,190" : "255,250,240"},${0.8 * a})`; c.beginPath(); for (const [dx, dy, q] of [[0, 0, 1], [-7, 3, 0.7], [6, 2, 0.75]]) { c.moveTo(s.x + dx + 5 + e * 14, s.y + dy); c.arc(s.x + dx, s.y + dy, (5 + e * 14) * q, 0, TAU); } c.fill(); }
  if (!small && x < -420 || x - 90 > W + 40 && !small) return;
  /* three carriages, their windows, and who looks out of them */
  if (!small) for (let i = 0; i < 3; i++) {
    const x0 = x - 176 - i * 92, y0 = y - 48 + bob(i + 2), col = ["#b8432f", "#d29a3a", "#b8432f"][i];
    c.fillStyle = k("#2a2430"); c.fillRect(x0 + 80, y - 12, 14, 3); hull(c, k, x0, y0, 82, 40, col); c.fillStyle = k(CREAM); c.fillRect(x0 + 2, y0 + 6, 78, 16); c.fillStyle = k("#4b3a34"); c.beginPath(); c.roundRect(x0 - 3, y0 - 6, 88, 8, 4); c.fill(); c.fillStyle = k("#6b554a"); c.fillRect(x0, y0 - 5.4, 82, 2);
    for (let j = 0; j < 5; j++) { const xx = x0 + 5.5 + j * 15; c.fillStyle = night ? "#ffd27a" : k("#fbe0a0"); c.beginPath(); c.roundRect(xx, y0 + 7.5, 11, 13, 2); c.fill(); if ((i * 5 + j * 3) % 4) { c.fillStyle = k(["#5b3a2f", "#2f3b52", "#8a3b34", "#3f5a48"][(i + j) % 4]); c.beginPath(); c.arc(xx + 5.5, y0 + 14.5, 3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(xx + 5.5, y0 + 20.4, 4.6, 3.4, 0, Math.PI, 0); c.fill(); } }
    c.fillStyle = k("#231f26"); c.fillRect(x0 + 4, y - 10, 74, 4); for (const q of [14, 28, 54, 68]) wheel(c, k, x0 + q, 6.4, roll / 6.4, false);
  }
  const b = bob(0);
  /* the tender with its coal */
  c.fillStyle = k("#2a2430"); c.fillRect(x - 92, y - 12, 16, 3); c.fillStyle = k("#221e26"); c.beginPath(); c.moveTo(x - 126, y - 32); c.quadraticCurveTo(x - 118, y - 43, x - 108, y - 38); c.quadraticCurveTo(x - 98, y - 45, x - 90, y - 32); c.fill(); hull(c, k, x - 128, y - 34 + b, 40, 24, G); c.fillStyle = k("#231f26"); c.fillRect(x - 126, y - 10, 36, 3); wheel(c, k, x - 118, 6.6, roll / 6.6, false); wheel(c, k, x - 98, 6.6, roll / 6.6, false);
  /* the engine: cab, boiler, dome, funnel */
  c.fillStyle = k("#231f26"); c.fillRect(x - 82, y - 15, 80, 5); hull(c, k, x - 84, y - 54 + b, 30, 40, G); c.fillStyle = k("#4b3a34"); c.beginPath(); c.roundRect(x - 89, y - 60 + b, 39, 7, 3.5); c.fill(); c.fillStyle = night ? "#ffd27a" : k("#fbe0a0"); c.beginPath(); c.roundRect(x - 78, y - 49 + b, 17, 14, 2.5); c.fill(); c.fillStyle = k("#2b3a4e"); c.beginPath(); c.arc(x - 69, y - 41 + b, 4, 0, TAU); c.fill(); c.fillRect(x - 74, y - 46.4 + b, 10, 2.6);
  hull(c, k, x - 56, y - 41 + b, 52, 26, G, 5); c.fillStyle = k("#d9b04c"); for (const q of [-46, -28, -12]) c.fillRect(x + q, y - 41 + b, 2.6, 25); c.fillStyle = k("#231f26"); c.beginPath(); c.roundRect(x - 8, y - 42 + b, 7, 28, 3); c.fill();
  c.fillStyle = k("#d9b04c"); c.beginPath(); c.arc(x - 38, y - 41 + b, 7.4, Math.PI, 0); c.fill(); c.fillStyle = k("#231f26"); c.beginPath(); c.moveTo(x - 23, y - 40 + b); c.lineTo(x - 26, y - 62 + b); c.lineTo(x - 9, y - 62 + b); c.lineTo(x - 12, y - 40 + b); c.fill(); c.fillStyle = k("#b23a2e"); c.fillRect(x - 27, y - 65 + b, 19, 4.4);
  c.fillStyle = "#fff3cf"; c.beginPath(); c.arc(x + 1, y - 33 + b, 3.6, 0, TAU); c.fill(); c.fillStyle = k("#b23a2e"); c.beginPath(); c.moveTo(x - 4, y - 14); c.lineTo(x + 9, y - 2); c.lineTo(x - 4, y - 2); c.fill();
  for (const q of [-70, -48, -26]) wheel(c, k, x + q, 9.4, roll / 9.4); wheel(c, k, x - 9, 5.6, roll / 5.6, false);
  const a = roll / 9.4, rx = Math.cos(a) * 5, ry = Math.sin(a) * 5; c.strokeStyle = k("#d8d4cc"); c.lineWidth = 2.6; c.lineCap = "round"; c.beginPath(); c.moveTo(x - 70 + rx, y - 9.4 + ry); c.lineTo(x - 26 + rx, y - 9.4 + ry); c.stroke();
}
