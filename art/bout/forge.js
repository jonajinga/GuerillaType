/* The mountain's forge: a hall cut out of the rock where the keys were cast,
   its fires long unwatched. The Stuck Shift stands in the middle of it, one
   hoof sunk in the floor, and the party before it on the stones.

   Units: x 0 is the stage's middle, y 0 the floor under the beast. */
import { litPainter, poly, ell, css, mix, tint, clamp, lerp, TAU, P } from "./lit.js";
import { shade } from "../../src/assets/js/games/scenery/kit.js";
import { rock } from "../../src/assets/js/games/scenery/woods.js";
import { ashlar } from "./lock.js";

const FIRE = [255, 120, 44], GOLD = [255, 176, 84], VIOLET = [150, 120, 255];
export const FORGE = {
  id: "forge", water: false, name: "The mountain's forge",
  mood: ["rgba(255,80,10,0)", "rgba(190,40,10,.42)"],
  layout(w, h, n = 1) {
    const S = Math.max(0.5, Math.min(1.25, h / 480)), half = w / S / 2, b = Math.min(0.8, (half * 2) / 690), size = (n > 1 ? 104 : 116) * lerp(0.84, 1, clamp((half * 2 - 500) / 300)), gap = Math.min(150, (half * 2 - 40) / n);
    return { S, half, y0: h * 0.735, beast: { x: 0, y: 0, s: b }, players: Array.from({ length: n }, (_, i) => ({ x: n < 2 ? -half * 0.52 : (i - (n - 1) / 2) * gap, y: (h * 0.265) / S - 15 - (i === 0 || i === n - 1 ? 5 : 0) })), size };
  },
  bake(c, { w, h, S, half, y0 }) {
    const top = -y0 / S - 4, foot = (h - y0) / S, sx = Math.min(half - 46, 330);
    const p = litPainter({ hour: "night", ambient: [0.2, 0.13, 0.25], gain: 0.95, seed: 77, lights: [{ x: 0, y: -40, r: 360, ry: 300, k: 0.9, c: FIRE }, { x: -sx, y: -60, r: 230, k: 0.9, c: GOLD }, { x: sx, y: -60, r: 230, k: 0.9, c: GOLD }, { x: 0, y: -350, r: 320, k: 0.35, c: VIOLET }] });
    p.c = c; c.save(); c.translate(w / 2, y0); c.scale(S, S); const r = p.rand;
    /* the great arch at the back, and the night and the peaks beyond it */
    c.fillStyle = "#1a1022"; c.fillRect(-half, top, half * 2, -top + foot); const aw = Math.min(250, half * 0.86), ah = 330;
    c.save(); c.beginPath(); c.moveTo(-aw, 10); c.lineTo(-aw, -ah * 0.52); c.bezierCurveTo(-aw, -ah * 1.02, -aw * 0.4, -ah * 1.2, 0, -ah * 1.26); c.bezierCurveTo(aw * 0.4, -ah * 1.2, aw, -ah * 1.02, aw, -ah * 0.52); c.lineTo(aw, 10); c.closePath(); c.clip();
    let g = c.createLinearGradient(0, -ah * 1.2, 0, 0); g.addColorStop(0, "#1c1846"); g.addColorStop(0.45, "#5a3570"); g.addColorStop(0.72, "#b5524c"); g.addColorStop(1, "#f09a4a"); c.fillStyle = g; c.fillRect(-aw, -ah * 1.3, aw * 2, ah * 1.4);
    for (let i = 0; i < 46; i++) { c.globalAlpha = 0.4 + r() * 0.5; c.fillStyle = "#fff2dc"; ell(c, (r() - 0.5) * aw * 2, -ah * 1.2 + r() ** 1.6 * 200, 0.7 + r() ** 4 * 1.3); } c.globalAlpha = 1;
    for (const [k, y, amp, sd] of [["#6d3a62", -120, 120, 1], ["#4c2a50", -70, 110, 4]]) { c.fillStyle = k; c.beginPath(); c.moveTo(-aw, 20); for (let x = -aw; x <= aw + 14; x += 14) c.lineTo(x, y - amp * Math.abs(Math.sin(x / 74 + sd)) ** 1.6 - r() * 9); c.lineTo(aw, 20); c.fill(); }
    p.glow(0, -30, 300, 0.42, FIRE); c.restore();
    /* its stones, and the wall round it */
    c.save(); c.beginPath(); c.rect(-half, top, half * 2, -top + 12); c.moveTo(-aw, 12); c.lineTo(-aw, -ah * 0.52); c.bezierCurveTo(-aw, -ah * 1.02, -aw * 0.4, -ah * 1.2, 0, -ah * 1.26); c.bezierCurveTo(aw * 0.4, -ah * 1.2, aw, -ah * 1.02, aw, -ah * 0.52); c.lineTo(aw, 12); c.closePath(); c.clip("evenodd"); ashlar(p, -half, half, top, 14, { size: 50, k: "#6a5a6c", moss: 0 }); c.restore();
    const arch = (q) => { const t = q * 2 - 1, s = Math.sign(t) || 1, a = Math.abs(t); return a > 0.72 ? [s * aw, lerp(-ah * 0.52, 10, (a - 0.72) / 0.28)] : (() => { const u = a / 0.72, m = 1 - u, B = (p0, p1, p2, p3) => m * m * m * p0 + 3 * m * m * u * p1 + 3 * m * u * u * p2 + u * u * u * p3; return [s * B(0, aw * 0.4, aw, aw), B(-ah * 1.26, -ah * 1.2, -ah * 1.02, -ah * 0.52)]; })(); };
    for (let i = 0; i < 38; i++) { const [x, y] = arch(i / 38), [x2, y2] = arch((i + 1) / 38), a = Math.atan2(y2 - y, x2 - x), l = Math.hypot(x2 - x, y2 - y); if (l < 2) continue; p.at((x + x2) / 2, (y + y2) / 2); const k = shade("#8d7a86", 0.84 + r() * 0.3); c.save(); c.translate(x, y); c.rotate(a); p.f(shade(k, 0.45)); c.fillRect(-1, -30, l + 2, 36); p.f(k); c.beginPath(); c.roundRect(0.6, -28, l - 1.4, 32, 3); c.fill(); p.f(shade(k, 1.35)); c.fillRect(2, 0, l - 4, 3); p.f(shade(k, 0.66)); c.fillRect(2, -28, l - 4, 5); c.restore(); }
    /* pillars, with a furnace in the foot of each */
    for (const s of [-1, 1]) { const x = s * (sx + 6), pw = 62; for (const [y0b, y1b, ww, k] of [[top, 0, pw, "#5d4c60"]]) { ashlar(p, x - ww, x + ww, y0b, y1b + 14, { size: 44, k, moss: 0 }); c.save(); c.globalCompositeOperation = "source-over"; const q = c.createLinearGradient(x - ww, 0, x + ww, 0); q.addColorStop(s > 0 ? 1 : 0, "rgba(8,3,12,.72)"); q.addColorStop(0.5, "rgba(8,3,12,.1)"); q.addColorStop(s > 0 ? 0 : 1, "rgba(8,3,12,0)"); c.fillStyle = q; c.fillRect(x - ww, y0b, ww * 2, y1b - y0b + 14); c.restore(); }
      for (const [yy, hh, ex] of [[-250, 22, 12], [-6, 24, 16]]) { p.at(x, yy); p.f("#7a6878"); c.beginPath(); c.roundRect(x - pw - ex, yy, (pw + ex) * 2, hh, 4); c.fill(); p.f("#a8949e"); c.fillRect(x - pw - ex + 2, yy + 1, (pw + ex) * 2 - 4, 3); p.f("#43344a"); c.fillRect(x - pw - ex, yy + hh - 5, (pw + ex) * 2, 5); }
      const m = P(`M${x - 38},-6 L${x - 38},-66 C${x - 38},-112 ${x + 38},-112 ${x + 38},-66 L${x + 38},-6 Z`); p.at(x, -60); p.f("#3a2c3e"); c.save(); c.translate(x, -50); c.scale(1.2, 1.14); c.translate(-x, 50); c.fill(m); c.restore(); const f = c.createLinearGradient(0, -100, 0, -6); f.addColorStop(0, "#7a1d10"); f.addColorStop(0.5, "#ee6a1c"); f.addColorStop(1, "#ffd672"); c.fillStyle = f; c.fill(m); c.save(); c.clip(m); for (let i = 0; i < 15; i++) { c.fillStyle = i % 3 ? "#5a1a10" : "#ffe9a8"; ell(c, x - 36 + r() * 72, -8 - r() * 10, 5 + r() * 9, 4 + r() * 4); } c.restore(); c.fillStyle = "#1a0f1c"; for (let i = 0; i < 5; i++) c.fillRect(x - 32 + i * 15, -102, 4, 96); p.glow(x, -52, 190, 0.5, FIRE);
    }
    /* chains and hooks from the dark above */
    for (const [q, l] of [[-0.72, 150], [-0.5, 86], [0.52, 104], [0.78, 164]]) { const x = q * half; p.at(x, top + l); p.s("#4a3c50", 3.6); c.beginPath(); for (let i = 0; i < l / 12; i++) { c.moveTo(x + (i % 2 ? 2.6 : 5), top + i * 12); c.ellipse(x, top + i * 12, i % 2 ? 2.6 : 5, 7.4, 0, 0, TAU); } c.stroke(); p.s("#6b5a68", 5); c.beginPath(); c.arc(x, top + l + 9, 10, -Math.PI / 2, Math.PI * 0.8); c.stroke(); }
    /* the floor: great slabs, the joints between them alight */
    g = c.createLinearGradient(0, 0, 0, foot); g.addColorStop(0, "#5a3140"); g.addColorStop(0.35, "#38212f"); g.addColorStop(1, "#180d1a"); c.fillStyle = g; c.fillRect(-half, 6, half * 2, foot);
    const rows = [6, 22, 44, 74, 116, 170]; for (let j = 0; j < 5; j++) { const ya = rows[j], yb = rows[j + 1], wd = 52 + j * 26; for (let i = -14; i < 14; i++) { const x0 = (i + (j % 2) * 0.5) * wd, k = 1 + ya / 210, k2 = 1 + yb / 210, pts = [[x0 * k + 1, ya + 1], [(x0 + wd) * k - 1, ya + 1], [(x0 + wd) * k2 - 1.6, yb - 1.4], [x0 * k2 + 1.6, yb - 1.4]]; if (Math.min(...pts.map((v) => Math.abs(v[0]))) > half + 60) continue; p.at((x0 + wd / 2) * k, ya - 20); const kk = shade("#6a5262", 0.76 + r() * 0.34); p.f(kk); poly(c, pts); c.fill(); p.f(shade(kk, 1.36)); poly(c, [pts[0], pts[1], [pts[1][0] - 2, ya + 3.4], [pts[0][0] + 2, ya + 3.4]]); c.fill(); if (r() < 0.4) { p.s(shade(kk, 0.55), 1.4); c.beginPath(); const x = pts[0][0] + r() * wd; c.moveTo(x, ya + 2); c.lineTo(x + 9, (ya + yb) / 2); c.lineTo(x + 3, yb - 3); c.stroke(); } } }
    c.globalCompositeOperation = "lighter"; for (const [x0, y0b, n, d] of [[-90, 14, 9, -1], [80, 12, 9, 1], [-190, 40, 6, 1], [210, 34, 6, -1]]) for (const [lw, k] of [[7, "rgba(255,80,20,.28)"], [2.4, "rgba(255,170,80,.8)"]]) { let x = x0, y = y0b; c.strokeStyle = k; c.lineWidth = lw; c.beginPath(); c.moveTo(x, y); for (let i = 0; i < n; i++) { x += d * (14 + ((i * 37) % 17)); y += ((i * 53) % 13); c.lineTo(x, y); } c.stroke(); } c.globalCompositeOperation = "source-over";
    p.glow(0, 20, 340, 0.3, FIRE);
    /* the bed the stuck hoof stands in */
    p.at(-126, 0); p.f("#2a1a28"); c.beginPath(); c.ellipse(-126 * Math.min(0.88, half / 320), 6, 86, 15, 0, 0, TAU); c.fill(); p.s("#8a6a78", 2); c.stroke();
    /* an anvil and a barrow of cast keys, at the sides */
    { const x = -Math.min(half - 40, 262), y = 34; p.at(x, y - 40); p.f("#4a3428"); c.fillRect(x - 24, y - 26, 48, 30); p.f("#7a5a40"); c.fillRect(x - 24, y - 26, 48, 4); p.f("#4b4452"); poly(c, [[x - 46, y - 58], [x + 34, y - 58], [x + 30, y - 44], [x + 12, y - 40], [x + 16, y - 26], [x - 16, y - 26], [x - 12, y - 40], [x - 26, y - 46]]); c.fill(); p.f("#a79aae"); c.fillRect(x - 44, y - 58, 78, 4); p.s("#8a5f3a", 5); c.beginPath(); c.moveTo(x + 2, y - 62); c.lineTo(x + 30, y - 96); c.stroke(); p.f("#6b6470"); c.save(); c.translate(x, y - 62); c.rotate(0.72); c.fillRect(-15, -11, 30, 17); c.restore(); }
    { const x = Math.min(half - 44, 268), y = 40; for (let i = 0; i < 12; i++) { const a = x - 38 + ((i * 29) % 76), b = y - 4 - Math.floor(i / 4) * 13; p.at(a, b - 20); const k = ["#8d6aa0", "#c98a3e", "#6b5a78", "#a8584a"][i % 4]; p.f(shade(k, 0.5)); c.save(); c.translate(a, b); c.rotate((r() - 0.5) * 0.7); c.beginPath(); c.roundRect(-12, -11, 24, 21, 4); c.fill(); p.f(k); c.beginPath(); c.roundRect(-9, -10, 18, 15, 3); c.fill(); p.f(shade(k, 1.4)); c.fillRect(-8, -9.4, 15, 2); c.restore(); } }
    c.restore();
  },
  front(c, { w, h, S, half, y0 }) {
    const p = litPainter({ hour: "night", ambient: [0.09, 0.05, 0.1], gain: 0.8, seed: 5 }); p.c = c; c.save(); c.translate(w / 2, y0); c.scale(S, S); const b = (h - y0) / S; for (const [x, s] of [[-half + 8, 1.1], [-half + 54, 0.6], [half - 8, 1.2], [half - 58, 0.66]]) rock(p, x, b + 8, 36 * s, { k: "#54404e" }); c.restore();
  },
  dark(c, { w, h }) { const v = c.createRadialGradient(w * 0.5, h * 0.5, h * 0.52, w * 0.5, h * 0.5, Math.max(w, h) * 0.78); v.addColorStop(0, "rgba(12,4,14,0)"); v.addColorStop(1, "rgba(12,4,14,.66)"); c.fillStyle = v; c.fillRect(0, 0, w, h); },
  near: ({ w, h, S }) => [[0, h - 46 * S, 90 * S, 46 * S], [w - 92 * S, h - 46 * S, 92 * S, 46 * S]],
  behind(g, { t, half, reduced }) { /* the furnaces breathe */
    const sx = Math.min(half - 46, 330), a = reduced ? 0.4 : 0.4 + 0.12 * Math.sin(t * 1.3) + 0.05 * Math.sin(t * 3.1); g.save(); g.globalCompositeOperation = "lighter"; for (const s of [-1, 1]) { const x = s * (sx + 6), q = g.createRadialGradient(x, -40, 4, x, -40, 120); q.addColorStop(0, `rgba(255,150,60,${a * 0.6})`); q.addColorStop(1, "rgba(255,100,30,0)"); g.fillStyle = q; g.fillRect(x - 120, -160, 240, 240); } g.restore();
  },
  /* sparks that rise from the floor */
  over(g, { t, half, reduced }) { if (reduced) return; g.fillStyle = "#ffb45e"; for (let i = 0; i < 26; i++) { const a = (t * (0.07 + (i % 5) * 0.018) + i * 0.137) % 1, x = (((i * 0.618) % 1) - 0.5) * half * 2 + Math.sin(t * 0.9 + i * 2) * 16; g.globalAlpha = Math.sin(a * Math.PI) * 0.85; ell(g, x, 70 - a * 400, 1.6 * (1 - a * 0.5)); } g.globalAlpha = 1; },
};
