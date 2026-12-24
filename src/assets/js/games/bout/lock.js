/* The drowned lock: a canal's great gates, abandoned, with the river behind
   them coming through. Night, a moon over the gorge, one lamp still lit on
   the quay where the player stands. The Backspace lives in the pool.

   Units: x 0 is the stage's middle and y 0 the water's line, up less than 0;
   S pixels to a unit. */
import { litPainter, poly, ell, css, rgb, mix, tint, mulberry32, clamp, lerp, TAU, P, form, rim } from "./lit.js";
import { shade } from "../scenery/kit.js";
import { fern, tuft, tone, spruce, rock } from "../scenery/woods.js";

const WARM = [255, 176, 92], MOON = [150, 190, 255];
/* Dressed stone, in courses, worn and wet toward the water. */
export function ashlar(p, x0, x1, y0, y1, { k = "#76807f", size = 34, moss = 0.4 } = {}) {
  const c = p.c, r = p.rand; for (let y = y1, row = 0; y > y0; y -= size * 0.62, row++) for (let x = x0 - (row % 2) * size * 0.5 - r() * 6; x < x1; ) {
    const w = size * (0.8 + r() * 0.8), a = Math.max(x, x0), b = Math.min(x + w, x1), t = Math.max(y - size * 0.62, y0); if (b - a > 2) {
      const wet = clamp(1 - (y1 - y) / 60), v = 0.8 + r() * 0.3; p.at((a + b) / 2, (t + y) / 2); const kk = shade(k, v * (1 - wet * 0.35));
      p.f(shade(kk, 0.46)); c.fillRect(a, t, b - a, y - t); p.f(kk); c.beginPath(); c.roundRect(a + 1.4, t + 1.4, b - a - 2.4, y - t - 2.4, 3); c.fill(); p.f(shade(kk, 1.3)); c.fillRect(a + 3, t + 1.6, b - a - 6, 2); p.f(shade(kk, 0.7)); c.fillRect(a + 3, y - 4, b - a - 6, 2.4);
      if (r() < 0.3) { p.s(shade(kk, 0.6), 1); c.beginPath(); const cx = a + (b - a) * r(); c.moveTo(cx, t + 2); c.lineTo(cx + 5, (t + y) / 2); c.lineTo(cx + 1, y - 3); c.stroke(); }
      if (r() < moss) for (let i = 0; i < 5; i++) { p.f(i % 2 ? "#4f8a5a" : "#3a6b4a"); ell(c, a + r() * (b - a), t + 1 + r() * 3, 3 + r() * 5, 2 + r() * 2.4); }
    } x += w; }
}
/* The three places where the river comes through: x from the gate's middle, y, width, strength. */
const FALLS = [[-74, -128, 20, 1], [1, -190, 7, 0.7], [58, -60, 11, 0.8]];
const gateX = (half) => -Math.min(66, half * 0.1);

import { partyAt } from "./press.js";
export const LOCK = {
  id: "lock", tall: 290, tallest: 372, /* wound up, before a party */ water: true, up: 0.755, moon: [-0.16, -302],
  name: "The drowned lock",
  mood: ["rgba(120,20,16,.0)", "rgba(150,34,20,.5)"],
  /* Where the beast and the players are. */
  layout(w, h, n = 1) {
    if (n > 1) { const L = partyAt(w, h, n, { up: 0.68, wide: 620, most: 0.96, x: 96 }); L.wet = h - 62 * L.S; return L; }
    const S = Math.max(0.5, Math.min(1.25, h / 460)), half = w / S / 2, b = Math.min(0.9, (half * 2) / 700, half > 230 ? (half * 1.79 - 110) / 594 : 1); // on a wide stage its nose keeps clear of the player
    return { S, half, y0: h * 0.755, beast: { x: Math.min(half - 268 * b, 170), y: 0, s: b }, players: [{ x: -half + Math.max(62, half * 0.21), y: 8 }], size: 116 * lerp(1, 0.94, clamp((1 - b) * 2)) };
  },
  bake(c, { w, h, S, half, y0, players }) {
    const party = players.length > 1, quay = players[0].x + 84, lampX = party ? -half + 20 : Math.max(-half + 18, players[0].x - 54), gx = gateX(half), top = -y0 / S - 4;
    const p = litPainter({ hour: "night", ambient: [0.15, 0.25, 0.31], gain: 0.95, seed: 41, lights: [{ x: lampX, y: -150, r: 330, k: 1, c: WARM }, { x: half * -0.16, y: -300, r: 420, k: 0.5, c: MOON }, { x: gx - 6, y: -40, r: 170, k: 0.35, c: [120, 220, 220] }] });
    p.c = c; c.save(); c.translate(w / 2, y0); c.scale(S, S); const r = p.rand;
    /* the gorge's sky */
    let g = c.createLinearGradient(0, top, 0, 0); g.addColorStop(0, "#071427"); g.addColorStop(0.5, "#123a52"); g.addColorStop(1, "#2e7480"); c.fillStyle = g; c.fillRect(-half, top, half * 2, -top + 40);
    for (let i = 0; i < 110; i++) { c.globalAlpha = 0.25 + r() * 0.6; c.fillStyle = r() < 0.2 ? "#ffe2b0" : "#eaf4ff"; ell(c, (r() - 0.5) * half * 2, top + r() ** 1.4 * 220, 0.6 + r() ** 5 * 1.6); } c.globalAlpha = 1;
    const mx = half * LOCK.moon[0], my = Math.max(top + 46, LOCK.moon[1]); p.glow(mx, my, 210, 0.5, MOON); c.fillStyle = "#eef3e4"; ell(c, mx, my, 25); c.fillStyle = "rgba(160,176,186,.55)"; for (const [a, b, q] of [[-8, -6, 6], [7, 3, 5], [-2, 11, 5.4], [10, -11, 3]]) ell(c, mx + a, my + b, q);
    /* cliffs, far to near, with trees along their heads */
    const cliff = (k, y, amp, seed, far, trees) => { const at = (x) => y - amp * (0.5 + 0.5 * Math.sin(x / 130 + seed)) - amp * 0.4 * Math.abs(Math.sin(x / 41 + seed * 2)) - Math.abs(x) * 0.16; c.fillStyle = css(mix(k, "#2a6a78", far)); c.beginPath(); c.moveTo(-half, 40); for (let x = -half; x <= half + 6; x += 6) c.lineTo(x, at(x)); c.lineTo(half, 40); c.fill(); c.fillStyle = css(mix(tint(k, 0.7), "#2a6a78", far)); for (let x = -half; x < half; x += trees * (0.5 + r())) { const q = trees * (0.9 + r() * 0.9), yy = at(x) + 4; for (let j = 0; j < 3; j++) { poly(c, [[x - q * (0.2 + j * 0.1), yy - q * (0.9 - j * 0.4)], [x, yy - q * (1.7 - j * 0.42)], [x + q * (0.2 + j * 0.1), yy - q * (0.9 - j * 0.4)]]); c.fill(); } c.fillRect(x - 1, yy - q * 0.3, 2, q * 0.4); } c.fillStyle = css(mix("#ffffff", "#2a6a78", 0.75), 0.18); for (let i = 0; i < 50; i++) { const x = (r() - 0.5) * half * 2, yy = at(x) + 10 + r() * 60; c.fillRect(x, yy, 1.4, 8 + r() * 26); } };
    cliff("#16384a", -150, 70, 1.4, 0.62, 13); cliff("#122c3a", -112, 60, 3.7, 0.36, 20);
    c.fillStyle = "rgba(140,210,214,.13)"; for (let i = 0; i < 7; i++) ell(c, (r() - 0.5) * half * 2, -70 - r() * 70, 120 + r() * 160, 9 + r() * 12);
    /* the lock's head: two piers of stone, and the leaves of the gate between */
    const gw = 128, gh = 214;
    ashlar(p, gx - gw - 74, gx - gw + 6, -gh - 34, 40, { size: 32 }); ashlar(p, gx + gw - 6, gx + gw + 74, -gh - 34, 40, { size: 32 });
    for (const s of [-1, 1]) { p.at(gx + s * (gw + 34), -gh - 40); p.f("#8a97a0"); c.beginPath(); c.roundRect(gx + s * (gw + 34) - 48, -gh - 48, 96, 17, 3); c.fill(); p.f("#b4c0c6"); c.fillRect(gx + s * (gw + 34) - 46, -gh - 47, 92, 3); for (let i = 0; i < 12; i++) { p.f(i % 2 ? "#4f8a5a" : "#3a6b4a"); ell(c, gx + s * (gw + 34) - 44 + r() * 88, -gh - 46, 4 + r() * 6, 2.5 + r() * 2); } }
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { /* planks */
      const x0 = gx + (s * i * gw) / 9, x1 = gx + (s * (i + 1) * gw) / 9, sag = 10 * (1 - i / 9), a = Math.min(x0, x1), ww = Math.abs(x1 - x0); p.at(a, -gh / 2); const k = shade("#5b4a3c", 0.78 + r() * 0.36); p.f(k); c.fillRect(a, -gh + sag, ww, gh + 50); p.f(shade(k, 0.5)); c.fillRect(a, -gh + sag, 1.8, gh + 50); p.f(shade(k, 1.35)); c.fillRect(a + 2.4, -gh + sag, 1.4, gh + 50); for (let j = 0; j < 4; j++) { p.s(shade(k, 0.66), 1); c.beginPath(); const yy = -gh + 20 + r() * gh; c.moveTo(a + 4 + r() * 6, yy); c.lineTo(a + 5 + r() * 6, yy + 16 + r() * 30); c.stroke(); } }
    for (const yy of [-gh + 24, -gh * 0.62, -gh * 0.28]) for (const s of [-1, 1]) { p.at(gx + s * 60, yy); const k = "#6b5643"; const pts = [[gx, yy + 10], [gx + s * gw, yy], [gx + s * gw, yy + 17], [gx, yy + 27]]; p.f(k); poly(c, pts); c.fill(); p.f(shade(k, 1.4)); poly(c, [pts[0], pts[1], [pts[1][0], yy + 3], [gx, yy + 13]]); c.fill(); p.f(shade(k, 0.5)); poly(c, [[gx, yy + 23], [gx + s * gw, yy + 13], pts[2], pts[3]]); c.fill(); for (let i = 0; i < 4; i++) { const q = (i + 0.6) / 4, bx = gx + s * gw * q, by = yy + 17 - 10 * q; p.f("#2b343c"); c.fillRect(bx - 5, by - 12, 10, 24); p.f("#9fb0b8"); ell(c, bx, by - 5, 1.9); ell(c, bx, by + 6, 1.9); } }
    p.f("#2b343c"); c.fillRect(gx - 5, -gh + 8, 10, gh + 40); /* the seam */
    /* the walk over the gates, with its rail and a wheel to work them */
    p.at(gx, -gh); p.f("#4a3c31"); c.fillRect(gx - gw - 10, -gh - 6, gw * 2 + 20, 12); p.f("#8a745c"); c.fillRect(gx - gw - 10, -gh - 6, gw * 2 + 20, 3); p.s("#36424a", 3); c.beginPath(); for (let i = 0; i <= 8; i++) { const x = gx - gw + (i * gw * 2) / 8; if (i === 2) continue; c.moveTo(x, -gh - 6); c.lineTo(x, -gh - 40); } c.moveTo(gx - gw, -gh - 40); c.lineTo(gx - gw * 0.62, -gh - 38); c.moveTo(gx - gw * 0.3, -gh - 40); c.lineTo(gx + gw, -gh - 40); c.moveTo(gx - gw * 0.24, -gh - 24); c.lineTo(gx + gw, -gh - 24); c.stroke();
    { const x = gx + 74, y = -gh - 34; p.s("#6b4a34", 5); c.beginPath(); c.arc(x, y, 21, 0, TAU); c.stroke(); p.s("#a07450", 1.6); c.beginPath(); c.arc(x, y - 1, 21, Math.PI, TAU); c.stroke(); p.s("#6b4a34", 3.4); c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26); } c.stroke(); }
    for (const [dx, y, w0, k] of FALLS) { const x = gx + dx; const l = -y + 4, q = c.createLinearGradient(0, y, 0, 6); q.addColorStop(0, `rgba(170,232,236,${0.75 * k})`); q.addColorStop(1, `rgba(214,248,250,${0.5 * k})`); c.fillStyle = q; c.beginPath(); c.moveTo(x - w0 * 0.5, y); c.bezierCurveTo(x - w0 * 0.5 - 3, y + l * 0.4, x - w0 * 0.7, y + l * 0.7, x - w0 * 0.9, 6); c.lineTo(x + w0 * 0.9, 6); c.bezierCurveTo(x + w0 * 0.7, y + l * 0.7, x + w0 * 0.5 + 3, y + l * 0.4, x + w0 * 0.5, y); c.fill(); }
    /* the side walls, coming toward us */
    for (const s of [-1, 1]) { const x0 = s < 0 ? -half : gx + gw + 70, x1 = s < 0 ? gx - gw - 70 : half; if (x1 - x0 < 10) continue; ashlar(p, x0, x1, -146, 46, { size: 42, k: "#6a7574", moss: 0.55 }); p.at((x0 + x1) / 2, -146); p.f("#8796a0"); c.fillRect(x0, -156, x1 - x0, 13); p.f("#aebcc4"); c.fillRect(x0, -156, x1 - x0, 3);
      for (let x = x0; x < x1; x += 12 + r() * 16) { p.at(x, -156); tuft(p, x, -154, 8 + r() * 12, "#5c8f4c"); } for (let x = x0 + 30; x < x1; x += 70 + r() * 80) { p.at(x, -170); fern(p, x, -152, 26 + r() * 12, { fx: lampX, n: 7 }); }
      /* chains that once held boats, and a ladder */
      for (let x = x0 + 60; x < x1 - 40; x += 210) { p.at(x, -90); p.s("#39454d", 3.4); c.beginPath(); for (let i = 0; i < 10; i++) { c.moveTo(x + 4 + Math.sin(i) * 1.5, -128 + i * 13); c.ellipse(x, -128 + i * 13, i % 2 ? 2.4 : 5, 7, 0, 0, TAU); } c.stroke(); p.f("#39454d"); ell(c, x, -134, 8, 8); p.f("#7b8b94"); ell(c, x - 2, -136, 3, 3); } }
    /* roots and creepers down the stones */
    for (let i = 0, n = Math.round(half / 26); i < n; i++) { const x = (r() - 0.5) * half * 2, y = -152, l = 30 + r() * 70; if (Math.abs(x - gx) < gw + 10) continue; p.at(x, y + l / 2); p.s("#3f7050", 1.8); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 8, y + l * 0.3, x - 8, y + l * 0.7, x + 3, y + l); c.stroke(); for (let j = 0; j < 9; j++) { p.f(j % 2 ? "#5c9a5c" : "#3f7a50"); ell(c, x + Math.sin(j * 2) * 5, y + (j * l) / 9, 4, 2.6, j); } }
    /* the pool */
    g = c.createLinearGradient(0, 0, 0, (h - y0) / S); g.addColorStop(0, "#1f5a66"); g.addColorStop(0.25, "#123f4e"); g.addColorStop(1, "#071c2a"); c.fillStyle = g; c.fillRect(-half, 0, half * 2, (h - y0) / S + 4);
    c.globalCompositeOperation = "lighter"; for (const [x, wd, col, a] of [[lampX + 20, 70, WARM, 0.5], [mx, 60, MOON, 0.34], [gx, 90, [90, 200, 200], 0.2]]) for (let i = 0; i < 26; i++) { const q = i / 26, l = wd * (0.3 + r() * 0.8) * (0.5 + q); c.strokeStyle = css(col, a * (1 - q) * (0.4 + r() * 0.6)); c.lineWidth = 1 + q * 2.6; c.beginPath(); c.moveTo(x - l + (r() - 0.5) * 20, 4 + q * 100); c.lineTo(x + l + (r() - 0.5) * 20, 4 + q * 100); c.stroke(); } c.globalCompositeOperation = "source-over";
    /* the quay the player stands on, its lamp, a bollard and a coil of rope */
    if (party) { /* a quay right across the front, and a lamp at its end */
      const f = (h - y0) / S, q = f - 62; p.at(0, 0); ashlar(p, -half - 10, half + 10, q + 10, f + 10, { size: 34, k: "#7a7f80", moss: 0.2 }); for (let x = -half - 10; x < half; x += 46) { p.at(x, q - 40); const k = shade("#8f8d84", 0.86 + r() * 0.2); p.f(k); poly(c, [[x, q], [x + 45, q], [x + 45, q + 46], [x, q + 46]]); c.fill(); p.f(shade(k, 1.3)); c.fillRect(x, q, 45, 2.4); p.f(shade(k, 0.6)); c.fillRect(x, q + 43, 45, 4); } for (let x = -half; x < half; x += 17 + r() * 30) { p.at(x, q); tuft(p, x, q + 2, 6 + r() * 6, "#6f9a52"); }
      const x = lampX; p.at(x, -60); p.f("#232c33"); c.fillRect(x - 3, q - 118, 6, 122); p.glow(x, q - 130, 170, 0.5, WARM); c.fillStyle = "#ffdf9a"; c.fillRect(x - 9, q - 142, 18, 24); c.fillStyle = "#232c33"; c.fillRect(x - 12, q - 146, 24, 5); c.fillRect(x - 12, q - 119, 24, 4); c.restore(); return; }
    ashlar(p, -half - 10, quay, 14, 130, { size: 30, k: "#7a7f80", moss: 0.3 });
    p.at(players[0].x, 0); p.f("#8f8d84"); poly(c, [[-half - 10, 4], [quay - 14, 4], [quay + 6, 18], [-half - 10, 18]]); c.fill(); p.f("#c4bda8"); c.fillRect(-half - 10, 3, quay + half - 4, 2.4); p.f("#5a5a58"); c.fillRect(-half - 10, 16, quay + half + 16, 4);
    for (let i = 0; i < 9; i++) { const x = -half + (i * (quay + half)) / 9 + r() * 8; p.s("#66665f", 1.4); c.beginPath(); c.moveTo(x, 5); c.lineTo(x + 7, 16); c.stroke(); }
    for (let x = -half; x < quay - 6; x += 13 + r() * 22) { p.at(x, 0); tuft(p, x, 6, 7 + r() * 7, "#6f9a52"); }
    { const x = quay - 24; p.at(x, 0); p.f("#2f3940"); c.beginPath(); c.roundRect(x - 6, -14, 12, 24, 3); c.fill(); p.f("#4a565e"); ell(c, x, -15, 9, 4.6); p.f("#93a2aa"); ell(c, x - 3, -16.4, 4, 1.6); p.s("#b99a64", 3); c.beginPath(); c.moveTo(x - 6, -4); c.lineTo(x + 6, -1); c.moveTo(x - 6, 0); c.lineTo(x + 6, 3); c.stroke(); }
    { const x = lampX; p.at(x, -60); p.f("#232c33"); c.fillRect(x - 3, -168, 6, 178); c.fillRect(x - 8, 0, 16, 10); c.fillRect(x - 5, -40, 10, 5); p.f("#5d6c74"); c.fillRect(x - 3, -168, 1.8, 178); p.s("#232c33", 4); c.beginPath(); c.moveTo(x, -160); c.quadraticCurveTo(x + 2, -184, x + 20, -182); c.stroke(); p.glow(x + 22, -160, 190, 0.5, WARM); c.fillStyle = "#232c33"; poly(c, [[x + 10, -176], [x + 34, -176], [x + 28, -184], [x + 16, -184]]); c.fill(); c.fillStyle = "#ffdf9a"; poly(c, [[x + 12, -176], [x + 32, -176], [x + 29, -152], [x + 15, -152]]); c.fill(); c.fillStyle = "#fff8df"; ell(c, x + 22, -163, 4.6, 7); c.strokeStyle = "#232c33"; c.lineWidth = 1.6; c.strokeRect(x + 14, -176, 16, 24); c.fillStyle = "#232c33"; c.fillRect(x + 13, -153, 18, 4); }
    c.restore();
  },
  /* What stands nearest, dark, at the edges. */
  front(c, { w, h, S, half, y0 }) {
    const p = litPainter({ hour: "night", ambient: [0.05, 0.1, 0.14], gain: 0.8, seed: 9 }); p.c = c; c.save(); c.translate(w / 2, y0); c.scale(S, S); const b = (h - y0) / S, r = p.rand;
    for (const [x, s] of [[half - 26, 1], [half - 74, 0.8], [half + 4, 1.2]]) { p.f("#26414a"); rock(p, x, b + 6, 40 * s, { k: "#3c5560" }); }
    for (let i = 0; i < 16; i++) { const x = half - r() * 120, l = 40 + r() * 54; p.s(i % 3 ? "#2c5a4a" : "#3b7058", 3); c.beginPath(); c.moveTo(x, b + 6); c.quadraticCurveTo(x - 3, b - l * 0.5, x - 12 + r() * 20, b - l); c.stroke(); if (i % 4 === 0) { p.f("#6a4a34"); c.beginPath(); c.roundRect(x - 11, b - l - 14, 6, 19, 3); c.fill(); } }
    c.restore();
  },
  dark(c, { w, h }) { const v = c.createRadialGradient(w * 0.5, h * 0.44, h * 0.5, w * 0.5, h * 0.5, Math.max(w, h) * 0.75); v.addColorStop(0, "rgba(3,10,18,0)"); v.addColorStop(1, "rgba(3,10,18,.62)"); c.fillStyle = v; c.fillRect(0, 0, w, h); },
  near: ({ w, h, S, wet }) => { if (wet) return []; const bw = Math.min(w, 150 * S), bh = Math.min(h, 118 * S); return [[w - bw, h - bh, bw, bh]]; },
  /* What is always alive: the water through the gate, moths at the lamp,
     and mist. In units, behind the beast. */
  behind(g, { t, half, reduced, lite }) {
    const gx = gateX(half), tt = reduced ? 0.6 : t;
    for (const [dx, y, w, k] of FALLS) { const x = gx + dx;
      const l = -y + 4;
      g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 1.5; g.beginPath(); const gap = lite ? 4 : 1.6; for (let i = 0; i < w / gap; i++) { const a = ((tt * (0.9 + ((i * 5) % 7) * 0.071) + (Math.sin(i * 12.9) * 43.7 + 44)) % 1), xx = x + ((i / (w / gap)) - 0.5) * w * (1 + a * 0.7); g.moveTo(xx, y + a * a * l); g.lineTo(xx, Math.min(4, y + a * a * l + 9 + a * 12)); } g.stroke();
      g.fillStyle = "rgba(225,250,252,.5)"; for (let i = 0; i < (lite ? 3 : 6); i++) { const a = (tt * 0.8 + i / 6) % 1; g.globalAlpha = (1 - a) * 0.6 * k; ell(g, x + Math.sin(i * 5) * w * 1.3 * (0.6 + a), 3 - a * 9, (5 + a * 13), 3 + a * 6); } g.globalAlpha = 1;
    }
  },
  over(g, { t, reduced, players, half }) { if (players.length > 1) return;
    const x = Math.max(-half + 18, players[0].x - 54) + 22; g.fillStyle = "#fff0c8"; for (let i = 0; i < 4; i++) { const a = (reduced ? 1 : t) * (1.7 + i * 0.4) + i * 2; g.globalAlpha = 0.85; ell(g, x + Math.cos(a) * (15 + i * 5), -163 + Math.sin(a * 1.6) * (11 + i * 3), 1.5, 1); } g.globalAlpha = 1;
  },
};
