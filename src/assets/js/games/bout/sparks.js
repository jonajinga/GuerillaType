/* Small things that fly, for all three games: chips, sparks, drops, dust,
   bits of a heart, and rings on water or stone. One list with a most, so a
   fast typist cannot slow the page with them. In the stage's own pixels. */
import { TAU } from "./lit.js";
const HEART = new Path2D("M0,3 C-6,-7 -16,-3 -14,5 C-13,11 -5,15 0,20 C5,15 13,11 14,5 C16,-3 6,-7 0,3 Z");
export function sparks(most = 220) {
  const all = [], rings = []; let share = 1;
  const add = (o) => { if (all.length >= most) all.shift(); all.push({ t: 0, life: 0.6, vx: 0, vy: 0, g: 0, drag: 0, r: 3, a: 0, va: 0, ...o }); };
  return {
    all, rings, add,
    /* Fewer of everything, on a slow machine. */
    thin(k) { share = k; },
    burst(kind, x, y, n, o = {}) { const { force = 200, up = 0, spread = TAU, dir = 0, life = 0.55, r = 3, k = "#fff", g = 700, drag = 0 } = o; n = Math.max(1, Math.round(n * share)); for (let i = 0; i < n; i++) { const a = dir + (Math.random() - 0.5) * spread, v = force * (0.35 + Math.random() * 0.8); add({ kind, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, r: r * (0.6 + Math.random() * 0.8), life: life * (0.6 + Math.random() * 0.7), g, drag, k: Array.isArray(k) ? k[i % k.length] : k, a: Math.random() * TAU, va: (Math.random() - 0.5) * 14 }); } },
    ring(x, y, r, o = {}) { if (rings.length > 14) rings.shift(); rings.push({ x, y, r, t: 0, life: 0.7, flat: 0.24, k: "rgba(255,255,255,.7)", w: 2.4, ...o }); },
    step(dt) { for (let i = all.length - 1; i >= 0; i--) { const q = all[i]; q.t += dt; if (q.t >= q.life) { all.splice(i, 1); continue; } if (q.drag) { const d = Math.exp(-q.drag * dt); q.vx *= d; q.vy *= d; } q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; if (q.floor && q.y > q.floor) { if (q.kind === "drop") { all.splice(i, 1); } else { q.y = q.floor; q.vy *= -0.35; q.vx *= 0.6; } } } for (let i = rings.length - 1; i >= 0; i--) { rings[i].t += dt; if (rings[i].t >= rings[i].life) rings.splice(i, 1); } },
    clear() { all.length = 0; rings.length = 0; },
    drawRings(g) { for (const q of rings) { const p = q.t / q.life, e = 1 - (1 - p) ** 2; g.globalAlpha = (1 - p); g.strokeStyle = q.k; g.lineWidth = q.w * (1 - p * 0.6); g.beginPath(); g.ellipse(q.x, q.y, q.r * (0.15 + e * 0.85), q.r * (0.15 + e * 0.85) * q.flat, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; },
    draw(g) {
      for (const q of all) {
        const p = q.t / q.life; g.globalAlpha = Math.min(1, (1 - p) * 2.2) * (q.soft || 1);
        if (q.kind === "spark") { g.strokeStyle = q.k; g.lineWidth = q.r; g.lineCap = "round"; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x - q.vx * 0.035, q.y - q.vy * 0.035); g.stroke(); }
        else if (q.kind === "chip") { g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.fillStyle = q.k; g.beginPath(); g.moveTo(-q.r, q.r * 0.6); g.lineTo(-q.r * 0.3, -q.r); g.lineTo(q.r, -q.r * 0.2); g.lineTo(q.r * 0.4, q.r); g.fill(); g.restore(); }
        else if (q.kind === "heart") { g.save(); g.translate(q.x, q.y); g.rotate(q.a * 0.3); const s = q.r / 14; g.scale(s, s); g.fillStyle = q.k; g.fill(HEART); g.restore(); }
        else if (q.kind === "puff") { g.fillStyle = q.k; g.globalAlpha = Math.sin(Math.min(1, p) * Math.PI) * (q.soft || 0.4); g.beginPath(); g.arc(q.x, q.y, q.r * (1 + p * 1.6), 0, TAU); g.fill(); }
        else if (q.kind === "bubble") { g.strokeStyle = q.k; g.lineWidth = 1.2; g.beginPath(); g.arc(q.x, q.y, q.r, 0, TAU); g.stroke(); }
        else if (q.kind === "word") { g.fillStyle = q.k; g.font = `700 ${q.r}px "JetBrains Mono",ui-monospace,monospace`; g.textAlign = "center"; g.fillText(q.text, q.x, q.y); }
        else { g.fillStyle = q.k; g.beginPath(); g.arc(q.x, q.y, q.r, 0, TAU); g.fill(); }
      }
      g.globalAlpha = 1;
    },
  };
}
