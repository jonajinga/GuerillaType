/* The ford: a slow river between two banks on an autumn morning, a mill on
   the far side, birches in gold. Tug of War is pulled across it, and the
   side that loses is wet.

   Units: x 0 is the middle of the river and y 0 the ground the teams stand
   on. The river itself is drawn each frame (river()), since it rises: its
   edges are the lines the rules draw in. */
import { litPainter, poly, ell, css, mix, tint, clamp, lerp, ease, TAU, P, mulberry32, form } from "./lit.js";
import { shade, house, strung } from "../scenery/kit.js";
import { TREES, tuft, fern, rock, flower, bush } from "../scenery/woods.js";

const SUN = [255, 214, 150];
export const FORD = {
  name: "The ford", drop: "water",
  layout(w, h, size) {
    const S = Math.max(0.52, Math.min(1.35, h / 400)), half = w / S / 2, tight = clamp((half - 270) / 170), u = lerp(8.4, 16, tight), gap = lerp(size > 3 ? 34 : 43, 64, tight), first = u * 5 + lerp(44, 62, tight);
    /* The last of a side that is winning still has its back in the picture. */
    const tall = lerp(84, 104, tight), fit = Math.min(1, (half - 6) / (first + (size - 1) * gap + tall * 0.62 + u * 5));
    return { S, half, y0: h * 0.735, u: u * fit, gap: gap * fit, first: first * fit, tall: tall * fit };
  },
  bake(c, { w, h, S, half, y0 }) {
    const top = -y0 / S - 4, foot = (h - y0) / S + 6, mill = -Math.min(half * 0.6, 250);
    const p = litPainter({ hour: "dawn", season: "fall", ambient: [0.14, 0.12, 0.08], gain: 1, seed: 63, lights: [{ x: half * 0.42, y: -230, r: half * 1.5, ry: 420, k: 0.42, c: SUN }] });
    p.c = c; p.half = half; p.W = half * 2; p.warm = 0.5; c.save(); c.translate(w / 2, y0); c.scale(S, S); const r = p.rand, sun = [half * 0.36, -214];
    let g = c.createLinearGradient(0, top, 0, -90); g.addColorStop(0, "#5c94c4"); g.addColorStop(0.42, "#a9c9d2"); g.addColorStop(0.75, "#f6dfb0"); g.addColorStop(1, "#ffd293"); c.fillStyle = g; c.fillRect(-half, top, half * 2, -top + foot);
    g = c.createRadialGradient(...sun, 6, ...sun, 260); g.addColorStop(0, "rgba(255,250,224,1)"); g.addColorStop(0.09, "rgba(255,246,206,.95)"); g.addColorStop(0.16, "rgba(255,232,170,.5)"); g.addColorStop(1, "rgba(255,220,150,0)"); c.fillStyle = g; c.fillRect(-half, top, half * 2, 360);
    /* thin clouds, lit from under */
    for (let i = 0; i < 9; i++) { const x = (r() - 0.5) * half * 2.2, y = lerp(top + 14, -230, r()), l = 50 + r() * 120; for (let j = 0; j < 5; j++) { c.fillStyle = j < 2 ? "rgba(255,238,206,.5)" : "rgba(255,255,255,.34)"; ell(c, x + (j - 2) * l * 0.24, y + (j < 2 ? 3 : 0), l * (0.3 - Math.abs(j - 2) * 0.05), 5 + r() * 5); } }
    /* hills, one behind another, each nearer one warmer; mist lies between */
    const mist = (y, a) => { const q = c.createLinearGradient(0, y - 34, 0, y + 22); q.addColorStop(0, "rgba(255,236,204,0)"); q.addColorStop(0.6, `rgba(255,238,212,${a})`); q.addColorStop(1, "rgba(255,236,204,0)"); c.fillStyle = q; c.fillRect(-half, y - 34, half * 2, 56); };
    const ridge = (y, amp, sd, k, wl, trees, cols) => { const at = (x) => y - amp * (0.5 + 0.5 * Math.sin(x / wl + sd)) - amp * 0.36 * Math.sin(x / (wl * 0.41) + sd * 2.1) - amp * 0.1 * Math.sin(x / (wl * 0.13) + sd); const q = c.createLinearGradient(0, y - amp * 1.4, 0, y + 20); q.addColorStop(0, k); q.addColorStop(1, css(mix(k, "#ffe6c0", 0.45))); c.fillStyle = q; c.beginPath(); c.moveTo(-half, 0); for (let x = -half; x <= half + 5; x += 5) c.lineTo(x, at(x)); c.lineTo(half, 0); c.fill();
      if (trees) for (const row of [0, 1]) for (let x = -half - 10; x < half + 10; x += trees * (0.34 + r() * 0.4)) { const z = trees * (0.5 + r() * 0.6), yy = at(x) + z * (0.3 + row * 0.8), kk = cols[Math.floor(r() * cols.length)]; if (r() < 0.2) { c.fillStyle = tint(kk, 0.62); poly(c, [[x - z * 0.32, yy], [x, yy - z * 1.7], [x + z * 0.32, yy]]); c.fill(); continue; } c.fillStyle = tint(kk, 0.78); ell(c, x - z * 0.1, yy - z * 0.5, z * 0.58, z * 0.7); c.fillStyle = kk; ell(c, x + z * 0.03, yy - z * 0.62, z * 0.5, z * 0.58); c.fillStyle = tint(kk, 1.22); ell(c, x + z * 0.18, yy - z * 0.84, z * 0.25, z * 0.26); } return at; };
    ridge(-128, 74, 0.9, "#9aa9c4", 210); mist(-120, 0.5); ridge(-112, 54, 3.6, "#a59ab0", 160); mist(-100, 0.5); ridge(-92, 40, 5.2, "#b08a78", 170, 11, ["#b98764", "#c49a6c", "#a98058", "#9b936e"]); mist(-84, 0.6); ridge(-72, 26, 1.7, "#8f7a4c", 130, 21, ["#c8682e", "#d99232", "#a9522a", "#868c48", "#e3b045"]); mist(-62, 0.42);
    /* the mill, its wheel in the stream that joins the river */
    { const x = mill, y = -66; p.f("#7a5a3c"); c.fillRect(x - 74, y - 6, 200, 8); house(p, x - 52, 92, 70, { y, wall: "#dcc9a0", roof: "#8a4632", kind: "side", floors: 2, cols: 3, beam: true, lit: 0.8 }); house(p, x - 100, 50, 44, { y, wall: "#c9ae84", roof: "#6d4a3a", kind: "gable", floors: 1, cols: 1, chim: false }); }
    /* a footbridge far off, over the water's far end */
    p.f("#6b4a32"); for (const x of [-34, -12, 12, 34]) c.fillRect(x - 1.6, -92, 3.2, 26); p.f("#8a6442"); poly(c, [[-62, -84], [0, -95], [62, -84], [62, -80], [0, -91], [-62, -80]]); c.fill(); p.s("#6b4a32", 1.6); c.beginPath(); c.moveTo(-58, -96); c.quadraticCurveTo(0, -109, 58, -96); for (const x of [-46, -23, 0, 23, 46]) { c.moveTo(x, -86 - (1 - (x / 60) ** 2) * 8); c.lineTo(x, -96 - (1 - (x / 60) ** 2) * 9); } c.stroke();
    /* the meadow, near */
    g = c.createLinearGradient(0, -74, 0, foot); g.addColorStop(0, "#b9a254"); g.addColorStop(0.3, "#93943f"); g.addColorStop(0.62, "#74813a"); g.addColorStop(1, "#4b5c2c"); c.fillStyle = g; c.beginPath(); c.moveTo(-half, foot); for (let x = -half; x <= half + 8; x += 8) c.lineTo(x, -66 - 5 * Math.sin(x / 90) - 4 * Math.sin(x / 37)); c.lineTo(half, foot); c.fill();
    for (let i = 0, n = half * 0.9; i < n; i++) { const y = -60 + r() ** 0.7 * 62, x = (r() - 0.5) * half * 2, q = 3 + (y + 60) * 0.09; p.at(x, y); tuft(p, x, y, q, r() < 0.4 ? "#b3a04c" : "#86943f"); }
    /* the trees that frame it */
    /* A tree in leaf: its boughs, then leaves by the hundred, dark within,
       bright where the sun comes through. */
    const leafy = (x, y, s, cols, wide = 1) => { c.fillStyle = "rgba(60,44,16,.28)"; ell(c, x - s * 0.24, y + 2, s * 0.6, s * 0.075); const d = x < sun[0] ? 1 : -1; p.at(x, y - s * 0.4); p.f("#5a4030"); c.beginPath(); c.moveTo(x - s * 0.13, y + 2); c.quadraticCurveTo(x - s * 0.05, y - s * 0.2, x - s * 0.07, y - s * 0.62); c.lineTo(x + s * 0.07, y - s * 0.62); c.quadraticCurveTo(x + s * 0.05, y - s * 0.2, x + s * 0.14, y + 2); c.fill(); p.s("#5a4030", s * 0.05); c.lineCap = "round"; c.beginPath(); for (const [a, b] of [[-0.36, 0.86], [0.34, 0.9], [-0.14, 1.1], [0.16, 1.16]]) { c.moveTo(x, y - s * 0.46); c.quadraticCurveTo(x + a * s * 0.5, y - s * 0.62, x + a * s, y - s * b); } c.stroke(); p.f("#8a644a"); c.fillRect(x + d * s * 0.02, y - s * 0.5, s * 0.03, s * 0.46);
      const puffs = [[0, 1.02, 0.42], [-0.36, 0.86, 0.32], [0.36, 0.88, 0.33], [-0.2, 1.22, 0.3], [0.2, 1.24, 0.31], [0, 0.78, 0.34], [-0.52, 0.7, 0.2], [0.54, 0.7, 0.2]];
      for (const [k0, dx, dy, n, lo, hi] of [[0, -d * 0.03, 0.05, 520, 0.42, 0.62], [1, 0, 0, 520, 0.72, 0.98], [2, d * 0.08, -0.08, 330, 1.02, 1.36]]) for (let i = 0; i < n; i++) { const [a, b, q] = puffs[i % 8], an = r() * TAU, m = Math.sqrt(r()) * q * (k0 === 2 ? 0.74 : 1), lx = x + (a * wide + dx + Math.cos(an) * m * wide) * s, ly = y - (b - dy - Math.sin(an) * m * 0.82) * s; c.fillStyle = tint(cols[Math.floor(r() * cols.length)], lerp(lo, hi, r())); ell(c, lx, ly, s * (0.034 + r() * 0.02), s * 0.026, r() * 3); } };
    const RUST = ["#b4552a", "#c96a2c", "#9c4526", "#d98a35"], GOLD2 = ["#d99a34", "#e8b645", "#c47f2a"], OLIVE = ["#7d8a42", "#98994a", "#b39a45"];
    leafy(-half + 44, -44, 96, RUST, 1.1); leafy(half * 0.52, -54, 58, OLIVE); leafy(half - 62, -46, 92, RUST, 1.1); leafy(half * 0.74, -52, 52, GOLD2);
    const birch = (x, y, s) => { const w0 = s * 0.075; p.at(x, y - s); for (const [a, b, wd] of [[0, 1.5, 1], [0.2, 1.25, 0.5], [-0.22, 1.2, 0.5]]) { p.s("#e8e2d2", w0 * wd); c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + a * s * 0.3, y - s * b * 0.5, x + a * s, y - s * b); c.stroke(); } p.f("#3a3432"); for (let i = 0; i < 12; i++) c.fillRect(x - w0 * 0.5 + (i % 2) * w0 * 0.4, y - s * (0.06 + i * 0.1), w0 * 0.55, 1.8); for (let i = 0; i < 230; i++) { const a = r() * TAU, d = Math.sqrt(r()), lx = x + Math.cos(a) * d * s * 0.42, ly = y - s * 1.24 + Math.sin(a) * d * s * 0.56, v = r(); p.f(v < 0.3 ? "#c9922a" : v < 0.75 ? "#ecb93c" : "#ffdf7a"); ell(c, lx, ly, s * 0.034, s * 0.022, a); } };
    birch(-half * 0.3, -44, 74); birch(half * 0.24, -46, 66); birch(half * 0.31, -42, 82);
    /* where they pull, the grass is worn to earth */
    for (const s of [-1, 1]) for (let i = 0; i < 40; i++) { const x = s * (30 + r() * (half - 40)), y = -7 + r() * 15; p.at(x, y); p.f(r() < 0.5 ? "#8a6e44" : "#7a5f3a"); c.globalAlpha = 0.5; ell(c, x, y, 18 + r() * 24, 3 + r() * 3); } c.globalAlpha = 1;
    for (let i = 0, n = half * 0.55; i < n; i++) { const y = 14 + r() * (foot - 14), x = (r() - 0.5) * half * 2; p.at(x, y); tuft(p, x, y, 8 + y * 0.14, r() < 0.3 ? "#a39a48" : "#6d8038"); } for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * half * 2, y = 16 + r() * (foot - 20); p.at(x, y); if (i % 3 === 0) flower(p, x, y, 9, ["#f1e6b0", "#d9b8f0", "#f3a0a0"][i % 4 % 3]); else { p.f(["#d9973e", "#c4602a", "#ecb93c"][i % 3]); ell(c, x, y, 4.4, 2.4, r() * 3); } }
    c.restore();
  },
  /* The river, from the bridge to our feet. `l` and `r` are where its edges
     are, on the ground the teams stand on. */
  river(g, { t, l, r, half, h, y0, S, reduced }) {
    const foot = (h - y0) / S + 8, far = -66, tt = reduced ? 0 : t, bend = (y) => (y < 0 ? 46 * Math.sin((y / far) * Math.PI * 1.1) * (y / far) ** 0.4 * (y / far) : -y * 0.34), wild = (y, s) => (Math.sin(y * 0.13 + s * 2) * 3.4 + Math.sin(y * 0.31 + s) * 1.8) * clamp((y - far) / 50);
    const at = (y, e, s) => { const q = clamp((y - far) / -far, 0, 1); return bend(y) + (y < 0 ? lerp(s * 9, e, q ** 1.7) : e + s * y * (0.42 + Math.abs(e) * 0.004)) + s * wild(y, s) + (reduced ? 0 : Math.sin(tt * 1.1 + y * 0.09 + s) * 0.8 * q); };
    const ys = []; for (let y = far; y <= foot; y += 5) ys.push(y); const near = (y) => clamp((y - far) / 90, 0.04, 1.3);
    const edge = (off) => { g.beginPath(); for (const y of ys) g.lineTo(at(y, l, -1) - off * near(y), y); for (let i = ys.length - 1; i >= 0; i--) g.lineTo(at(ys[i], r, 1) + off * near(ys[i]), ys[i]); g.closePath(); };
    for (const [off, k] of [[24, "rgba(110,88,44,.55)"], [16, "#7a6138"], [10, "#a98c58"], [5, "#5c4a30"], [2.6, "rgba(244,250,242,.9)"]]) { g.fillStyle = k; edge(off); g.fill(); }
    const q = g.createLinearGradient(0, far, 0, foot); q.addColorStop(0, "#ffe6b4"); q.addColorStop(0.22, "#d9cfa4"); q.addColorStop(0.45, "#7fb0ac"); q.addColorStop(0.72, "#3f8791"); q.addColorStop(1, "#1f5a6a"); edge(0); g.fillStyle = q; g.fill();
    g.save(); g.clip();
    /* the trees in it, by the banks; the sky down the middle; the run of it */
    for (let i = 0; i < 16; i++) { const y = -44 + i * 8, wd = 10 + i * 3.4; g.fillStyle = ["rgba(190,92,40,.26)", "rgba(226,164,60,.26)", "rgba(96,104,52,.24)"][i % 3]; ell(g, at(y, l, -1) + wd * 0.5 + Math.sin(tt * 1.3 + i) * 3, y, wd, 2.8); ell(g, at(y, r, 1) - wd * 0.5 + Math.sin(tt * 1.1 + i) * 3, y, wd, 2.8); }
    g.lineCap = "round"; for (let i = 0; i < 34; i++) { const a = reduced ? (i * 0.618) % 1 : (t * 0.05 + i * 0.618) % 1, y = far + 5 + a ** 1.6 * (foot - far), x0 = at(y, l, -1), x1 = at(y, r, 1), m = (((i * 0.377) % 1) * 2 - 1) * 0.84, x = (x0 + x1) / 2 + (m * (x1 - x0)) / 2, len = 2 + a * 19, gold = Math.abs(m - 0.2) < 0.3; g.strokeStyle = gold ? "rgba(255,232,170,.95)" : "rgba(230,246,244,.7)"; g.globalAlpha = Math.sin(a * Math.PI) * 0.8; g.lineWidth = 0.8 + a * 1.6; g.beginPath(); g.moveTo(x - len, y); g.quadraticCurveTo(x, y - 2, x + len, y); g.stroke(); } g.globalAlpha = 1; g.restore();
    /* stones and rushes at its edge, which the water moves with it */
    for (let i = 0; i < 15; i++) { const y = -34 + ((i * 37) % 97) * ((foot + 20) / 97), s = i % 2 ? 1 : -1, z = near(y), x = at(y, s < 0 ? l : r, s) + s * (6 + (i % 4) * 5) * z, m = (4 + (i % 3) * 2.6) * z; if (i % 3 === 0) { g.strokeStyle = i % 2 ? "#6f7a36" : "#8f8a40"; g.lineWidth = 1.7 * z; g.beginPath(); for (let j = 0; j < 6; j++) { const b = (j - 2.5) * 2.4 * z; g.moveTo(x + b, y); g.quadraticCurveTo(x + b * 1.3, y - 13 * z, x + b * 2 + Math.sin(tt * 1.2 + i + j) * 1.4, y - (20 + (j % 3) * 7) * z); } g.stroke(); g.fillStyle = "#6b4527"; ell(g, x + 1, y - 29 * z, 1.5 * z, 4.6 * z); continue; } g.fillStyle = "rgba(50,36,14,.4)"; ell(g, x, y + m * 0.3, m * 1.3, m * 0.5); g.fillStyle = "#7f7c78"; ell(g, x, y - m * 0.2, m * 1.15, m * 0.72); g.fillStyle = "#b9b2a4"; ell(g, x + m * 0.24, y - m * 0.44, m * 0.7, m * 0.36); }
  },
  /* The mill's wheel turns, and mist lies over the far water. */
  behind(g, { t, half, reduced }) {
    const x = -Math.min(half * 0.6, 250) + 52, y = -84, a0 = reduced ? 0.2 : t * 0.5; g.strokeStyle = "#5b3a28"; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 25, 0, TAU); g.stroke(); g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 10; i++) { const a = a0 + (i / 10) * TAU; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 29, y + Math.sin(a) * 29); g.moveTo(x + Math.cos(a) * 27 - Math.sin(a) * 5, y + Math.sin(a) * 27 + Math.cos(a) * 5); g.lineTo(x + Math.cos(a) * 27 + Math.sin(a) * 5, y + Math.sin(a) * 27 - Math.cos(a) * 5); } g.stroke(); g.fillStyle = "#c9a26a"; ell(g, x, y, 4); g.strokeStyle = "rgba(240,250,250,.8)"; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 5; i++) { const q = ((reduced ? 0.4 : t * 0.9) + i / 5) % 1; g.moveTo(x + 24 + q * 5, y + q * 24); g.lineTo(x + 25 + q * 6, y + 6 + q * 24); } g.stroke();
    g.fillStyle = "rgba(255,244,220,.16)"; for (let i = 0; i < 6; i++) { const s = reduced ? 0 : Math.sin(t * 0.13 + i * 2) * 26; ell(g, (i - 2.5) * half * 0.36 + s, -70 + (i % 3) * 7, half * 0.24, 6 + (i % 2) * 3); }
  },
  /* An otter, on the stone in the middle: it watches the flag. */
  watcher(g, { t, x = 14, y = -17, look, glad, reduced }) {
    const b = reduced ? 0 : Math.sin(t * 2) * 0.6, k = "#7a5234"; g.save(); g.translate(x, y); g.fillStyle = "#6f7480"; g.beginPath(); g.ellipse(0, 3, 27, 9, 0, 0, TAU); g.fill(); g.fillStyle = "#a3a6a8"; g.beginPath(); g.ellipse(-3, -0.5, 21, 5.4, 0, 0, TAU); g.fill();
    g.translate(0, glad && !reduced ? -Math.abs(Math.sin(t * 7)) * 5 : 0); g.strokeStyle = tint(k, 0.8); g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.moveTo(6, -2); g.quadraticCurveTo(18, 0, 23, -5); g.stroke(); g.fillStyle = k; ell(g, 0, -13 + b * 0.3, 8.4, 13); g.fillStyle = "#d9b98c"; ell(g, look * 1.4, -12 + b * 0.3, 5, 9.6);
    g.fillStyle = tint(k, 0.86); for (const s of [-1, 1]) { ell(g, s * 5, -1, 4.4, 2.4); g.save(); g.translate(s * 5.6, -16); g.rotate(glad ? s * 2.4 : s * 0.5); ell(g, 0, 4, 2.4, 5.6); g.restore(); }
    g.translate(look * 2.6, -29 + b); g.fillStyle = k; ell(g, 0, 0, 8.2, 7.2); ell(g, -6, -4.6, 2.3); ell(g, 6, -4.6, 2.3); g.fillStyle = "#e6cba0"; ell(g, look * 2.4, 2.4, 5, 3.6); g.fillStyle = "#1c1210"; ell(g, look * 3, 0.8, 1.9, 1.4); for (const s of [-1, 1]) ell(g, look * 2.4 + s * 3.5, -1.8, 1.25, 1.5); g.restore();
  },
  over(g, { t, half, reduced }) { if (reduced) return; for (let i = 0; i < 11; i++) { const a = (t * (0.035 + (i % 4) * 0.008) + i * 0.137) % 1, x = (((i * 0.618) % 1) - 0.5) * half * 2.2 + Math.sin(t * 0.8 + i) * 20 - a * 60, y = -250 + a * 320; g.fillStyle = ["#e0a03c", "#c4602a", "#f0c650"][i % 3]; g.globalAlpha = Math.min(1, Math.sin(a * Math.PI) * 2); ell(g, x, y, 3.8, 1.9, t * 1.3 + i); } g.globalAlpha = 1; },
  front(c, { w, h, S, half, y0 }) { const p = litPainter({ hour: "dawn", season: "fall", ambient: [0, 0, 0], gain: 0.6, seed: 8 }); p.c = c; c.save(); c.translate(w / 2, y0); c.scale(S, S); const b = (h - y0) / S; for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const x = s * (half - p.rand() ** 1.6 * 110), l = 18 + p.rand() * 34; p.f(i % 3 ? "#4b5a28" : "#8a7a34"); poly(c, [[x - 2.4, b + 4], [x + (p.rand() - 0.5) * 16, b - l], [x + 2.4, b + 4]]); c.fill(); } c.restore(); },
  dark(c, { w, h }) { const v = c.createRadialGradient(w * 0.5, h * 0.46, h * 0.6, w * 0.5, h * 0.5, Math.max(w, h) * 0.8); v.addColorStop(0, "rgba(50,24,6,0)"); v.addColorStop(1, "rgba(50,24,6,.4)"); c.fillStyle = v; c.fillRect(0, 0, w, h); },
};
