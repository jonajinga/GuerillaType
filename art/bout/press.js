/* The print shop's cellar: a press, cases of type, sheets hung to dry, and
   ink over the floor. The Typo got in through the drain. */
import { litPainter, poly, ell, css, mix, tint, lerp, clamp, mulberry32, TAU } from "./lit.js";
import { shade } from "../../src/assets/js/games/scenery/kit.js";
import { ashlar } from "./lock.js";
const LAMP = [255, 196, 110];
/* Where a party of n stands: in a row along the front, the beast behind and
   over them, larger than for one. */
export const partyAt = (w, h, n, { up = 0.72, wide = 560, most = 1, x = 0 } = {}) => { const S = Math.max(0.5, Math.min(1.25, h / 470)), half = w / S / 2, b = Math.min(most, (half * 2) / wide), gap = Math.min(150, (half * 2 - 40) / n); return { S, half, y0: h * up, beast: { x: x * b, y: 0, s: b }, players: Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * gap, y: (h * (1 - up)) / S - 14 - (i === 0 || i === n - 1 ? 5 : 0) })), size: 104 * lerp(0.84, 1, clamp((half * 2 - 500) / 300)) }; };
export const standing = (w, h, n, { up = 0.77, wide = 640, most = 0.95, right = 180, px = 0.19 } = {}) => { const S = Math.max(0.5, Math.min(1.25, h / 460)), half = w / S / 2, b = Math.min(most, (half * 2) / wide); return { S, half, y0: h * up, beast: { x: Math.min(half - right * b, 190), y: 10, s: b }, players: Array.from({ length: n }, (_, i) => ({ x: -half + Math.max(58, half * px) + i * 70, y: 34 + (i % 2) * 8 })), size: 116 * lerp(1, 0.94, clamp((1 - b) * 2)) }; };
export const vignette = (c, w, h, k = "6,6,12", a = 0.62) => { const v = c.createRadialGradient(w * 0.5, h * 0.46, h * 0.5, w * 0.5, h * 0.5, Math.max(w, h) * 0.76); v.addColorStop(0, `rgba(${k},0)`); v.addColorStop(1, `rgba(${k},${a})`); c.fillStyle = v; c.fillRect(0, 0, w, h); };
const lampsAt = (half) => [-half * 0.62, half * 0.02, half * 0.7];
export const PRESS = {
  id: "press", water: false, name: "The print shop", warm: [255, 190, 110], cool: [130, 190, 170], mood: ["rgba(120,40,16,0)", "rgba(140,40,14,.4)"],
  layout: (w, h, n = 1) => n > 1 ? partyAt(w, h, n, { wide: 600, most: 1.02 }) : standing(w, h, n, { wide: 620, right: 200 }),
  bake(c, { w, h, S, half, y0 }) {
    const top = -y0 / S - 4, foot = (h - y0) / S + 4, L = lampsAt(half), p = litPainter({ hour: "night", ambient: [0.2, 0.17, 0.14], gain: 0.95, seed: 12, lights: L.map((x) => ({ x, y: -210, r: 270, ry: 300, k: 0.75, c: LAMP })) }); p.c = c; c.save(); c.translate(w / 2, y0); c.scale(S, S); const r = p.rand;
    ashlar(p, -half - 4, half + 4, top, 6, { size: 30, k: "#7c5a46", moss: 0 });
    /* a high window, barred, and the street's blue in it */
    { const x = -half * 0.28, y = top + 34; p.at(x, y + 30); p.f("#8d7a64"); c.fillRect(x - 44, y - 6, 88, 62); const g = c.createLinearGradient(0, y, 0, y + 50); g.addColorStop(0, "#24406a"); g.addColorStop(1, "#4d7a96"); c.fillStyle = g; c.fillRect(x - 38, y, 76, 50); c.fillStyle = "#1d1814"; for (let i = 0; i < 5; i++) c.fillRect(x - 38 + i * 18, y, 3, 50); c.fillStyle = "rgba(120,170,200,.06)"; poly(c, [[x - 38, y + 50], [x + 38, y + 50], [x + 150, 6], [x + 20, 6]]); c.fill(); }
    /* cases of type to the wall, a drawer or two pulled out */
    for (let x = -half + 4, i = 0; x < half; x += 118, i++) { if (i % 3 === 1) continue; p.at(x + 50, -80); p.f("#3a271c"); c.fillRect(x, -150, 104, 156); for (let q = 0; q < 8; q++) { const out = r() < 0.18 ? 7 : 0, k = shade("#7a5436", 0.82 + r() * 0.3); p.f(k); c.fillRect(x + 4 - out * 0.4, -146 + q * 18.6, 96 + out * 0.8, 16); p.f(shade(k, 1.35)); c.fillRect(x + 4, -146 + q * 18.6, 96, 2); p.f("#b8934e"); c.fillRect(x + 44, -139 + q * 18.6, 16, 4); } p.f("#8a6444"); c.fillRect(x - 4, -156, 112, 7); for (let q = 0; q < 5; q++) { p.f(["#a8602f", "#7d8f4a", "#54789a", "#8d6aa0"][Math.floor(r() * 4)]); c.beginPath(); c.roundRect(x + 6 + q * 19, -170 + r() * 2, 14, 13, 2.6); c.fill(); } }
    /* the press */
    { const x = -half * 0.2, k = "#4a4e54"; p.at(x, -110); p.f("#2a2d32"); c.fillRect(x - 74, -22, 148, 30); p.f(k); for (const s of [-1, 1]) { c.fillRect(x + s * 58 - 9, -206, 18, 190); p.f(shade(k, 1.5)); c.fillRect(x + s * 58 - 9, -206, 4, 190); p.f(k); } c.beginPath(); c.roundRect(x - 78, -226, 156, 28, 8); c.fill(); p.f(shade(k, 1.5)); c.fillRect(x - 74, -224, 148, 4); p.f("#9aa0a6"); c.fillRect(x - 8, -200, 16, 74); p.s("#5c6268", 2); c.beginPath(); for (let i = 0; i < 9; i++) { c.moveTo(x - 8, -196 + i * 8); c.lineTo(x + 8, -192 + i * 8); } c.stroke(); p.f("#6d4a30"); c.fillRect(x - 46, -128, 92, 18); p.f("#c8bfa4"); c.fillRect(x - 50, -88, 100, 7); p.f("#6d4a30"); c.fillRect(x - 58, -80, 116, 16); c.fillRect(x - 50, -64, 9, 60); c.fillRect(x + 41, -64, 9, 60); p.s("#8a5f3a", 7); c.beginPath(); c.moveTo(x + 6, -150); c.lineTo(x + 76, -166); c.stroke(); p.f("#c99a4a"); ell(c, x + 80, -167, 7); }
    /* sheets on a line, every one with its mistake struck out */
    p.s("#2c211a", 1.6); c.beginPath(); c.moveTo(-half, -214); c.quadraticCurveTo(0, -184, half, -222); c.stroke(); for (let x = -half + 30, i = 0; x < half - 20; x += 74 + r() * 22, i++) { if (Math.abs(x + half * 0.2) < 90) continue; const q = (x + half) / (half * 2), y = -214 + 60 * q * (1 - q) - 8 * q; p.at(x, y + 30); c.save(); c.translate(x, y); c.rotate((r() - 0.5) * 0.1); p.f("#b8ad8e"); c.fillRect(-19, 0, 38, 50); p.f("#5a4e3c"); for (let j = 0; j < 7; j++) c.fillRect(-14, 7 + j * 6, 16 + r() * 12, 2); c.strokeStyle = "rgba(150,50,30,.8)"; c.lineWidth = 2; c.beginPath(); c.moveTo(-15, 20 + (i % 3) * 6); c.lineTo(12, 17 + (i % 3) * 6); c.stroke(); p.f("#8a6444"); c.fillRect(-12, -4, 4, 9); c.fillRect(8, -4, 4, 9); c.restore(); }
    /* lamps with green shades */
    for (const x of L) { p.glow(x, -206, 190, 0.42, LAMP); c.strokeStyle = "#1a1512"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, top); c.lineTo(x, -236); c.stroke(); c.fillStyle = "#2f6b52"; poly(c, [[x - 9, -240], [x + 9, -240], [x + 27, -216], [x - 27, -216]]); c.fill(); c.fillStyle = "#5c9a7c"; poly(c, [[x - 9, -240], [x - 3, -240], [x - 14, -216], [x - 27, -216]]); c.fill(); c.fillStyle = "#ffe3a2"; ell(c, x, -215, 20, 5); }
    p.at(0, 0); c.fillStyle = "#1d130d"; c.fillRect(-half - 4, 5, half * 2 + 8, foot);
    /* boards, and the ink that has run over them */
    for (let y = 6, j = 0; y < foot; j++) { const hh = 9 + j * 5; for (let x = -half - r() * 120; x < half; x += 110 + j * 30) { p.at(x, -60); const k = shade("#6d4d36", 0.74 + r() * 0.36); p.f(k); c.fillRect(x, y, 108 + j * 30, hh - 1.6); p.f(shade(k, 1.3)); c.fillRect(x, y, 108 + j * 30, 1.4); } y += hh; }
    c.fillStyle = "#0c1a22"; for (let i = 0; i < 16; i++) { const x = (r() * 1.3 - 0.3) * half, y = 12 + r() * (foot - 16); ell(c, x, y, 20 + r() * 60, 3 + r() * 6); } c.fillStyle = "rgba(110,180,150,.24)"; for (let i = 0; i < 8; i++) ell(c, (r() * 1.2 - 0.2) * half, 14 + r() * (foot - 20), 16 + r() * 24, 1.6);
    { const x = -half + 20; p.at(x, 0); for (const [a, b] of [[0, 0], [40, 6]]) { p.f("#5b4030"); c.beginPath(); c.roundRect(x + a - 18, b - 42, 36, 50, 7); c.fill(); p.f("#2b2f34"); c.fillRect(x + a - 19, b - 34, 38, 4); c.fillRect(x + a - 19, b - 8, 38, 4); c.fillStyle = "#101c24"; ell(c, x + a, b - 41, 15, 4.6); } }
    c.restore();
  },
  dark: (c, { w, h }) => vignette(c, w, h), near: () => [], front() {}, behind() {},
  over(g, { t, half, reduced }) { if (reduced) return; g.fillStyle = "#ffe2ae"; for (let i = 0; i < 14; i++) { const a = (t * 0.02 * (1 + (i % 3) * 0.5) + i * 0.17) % 1; g.globalAlpha = Math.sin(a * Math.PI) * 0.4; ell(g, (((i * 0.618) % 1) - 0.5) * half * 2 + Math.sin(t * 0.4 + i) * 14, -230 + a * 200, 1.1); } g.globalAlpha = 1; },
};
