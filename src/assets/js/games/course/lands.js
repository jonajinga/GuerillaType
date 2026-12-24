/* The lands Typing Race may run through. A land is data and five painters, far
   to near: far (the sky's edge), mid, front (which holds the place where the
   race ends), near (the road and what stands by it), and nearest (the grass at
   the reader's feet). Each gets the painter and `e`, its plane's own measures:
   wide, W the stage's width, lead where the race begins and end where it
   finishes, len between them, X(0 to 1) a point of the way, at(x) the way back.

   The shared parts below are the surface of the road, the people at the rope,
   and the gate's far post. */
import { house, pine, tree, lamp, strung, person, poly, shade } from "../scenery/kit.js";
import { faraway, lighthouse, church, windmill, BOATS, clockTower, bench, hands } from "../scenery/parts.js";
import { fern, tuft, rock, flower } from "../scenery/woods.js";
import { css, mix, TAU } from "./paint.js";


export const TALL = 440, ROAD = 112, SEA = 236;
export const COATS = ["#8a3b34", "#2f5d73", "#6b4a7c", "#3f7050", "#b8863a", "#4a5168", "#a4553f", "#c9bfa8", "#77324a"], HAIR = ["#2a1f1c", "#4b3022", "#8a5a34", "#c39a5a", "#6e6a68", "#1c1a20"], SKIN = ["#e8bd98", "#c98f66", "#8d5a3c", "#5f3b28", "#d9a27c"];
export const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* A stone pine: a bare leaning trunk and a flat crown, dark below. */
function stonePine(p, x, y, h, lean = 0.1) {
  const c = p.c, tx = x + lean * h; p.s("#6a4b38", h * 0.055); c.lineCap = "round"; c.beginPath(); c.moveTo(x, y + 2); c.quadraticCurveTo(x + lean * h * 0.2, y - h * 0.4, tx, y - h * 0.74); c.moveTo(x + lean * h * 0.5, y - h * 0.5); c.lineTo(tx + h * 0.2, y - h * 0.78); c.moveTo(x + lean * h * 0.42, y - h * 0.46); c.lineTo(tx - h * 0.2, y - h * 0.78); c.stroke();
  p.s("#a5785a", h * 0.014); c.beginPath(); c.moveTo(x - h * 0.016, y); c.quadraticCurveTo(x + lean * h * 0.2 - h * 0.016, y - h * 0.4, tx - h * 0.016, y - h * 0.72); c.stroke();
  const puffs = Array.from({ length: 11 }, (_, i) => { const a = i / 10 - 0.5; return [tx + a * h * 0.84, y - h * (0.83 + 0.1 * Math.cos(a * 3) + p.rand() * 0.03), h * (0.1 + 0.05 * Math.cos(a * 3))]; });
  for (const [k, dy, q] of [["#2c4d38", 0.035, 1], ["#41704a", 0, 0.95], ["#7d9c56", -0.028, 0.6]]) { p.f(k); c.beginPath(); for (const [a, b, r] of puffs) { const xx = a - (q < 0.9 ? h * 0.02 : 0), yy = b + dy * h; c.moveTo(xx + r * q * 1.25, yy); c.ellipse(xx, yy, r * q * 1.25, r * q * 0.72, 0, 0, TAU); } c.fill(); }
}
function cypress(p, x, y, h) { const c = p.c, w = h * 0.12; for (const [k, a, b] of [["#2b4a3a", -w, w], ["#4d7450", -w, -w * 0.1]]) { p.f(k); c.beginPath(); c.moveTo(x, y - h); c.bezierCurveTo(x + b * 0.7, y - h * 0.7, x + b * 1.5, y - h * 0.3, x + b * 0.5, y); c.lineTo(x + a * 0.5, y); c.bezierCurveTo(x + a * 1.5, y - h * 0.3, x + a * 0.7, y - h * 0.7, x, y - h); c.fill(); } }
function agave(p, x, y, s) { const c = p.c; for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.08 + (0.84 * i) / 8), l = s * (0.75 + 0.3 * Math.sin((i / 8) * Math.PI)); p.f(i % 2 ? "#7fa08a" : "#5a7f70"); poly(c, [[x - Math.sin(a) * s * 0.09, y + Math.cos(a) * s * 0.09], [x + Math.cos(a) * l, y + Math.sin(a) * l], [x + Math.sin(a) * s * 0.09, y - Math.cos(a) * s * 0.09]]); c.fill(); } }
/* A milestone: one notch for each quarter of the way. */
function milestone(p, x, y, n) { const c = p.c; p.f("#8d8478"); c.beginPath(); c.roundRect(x - 11, y - 36, 24, 38, [12, 12, 2, 2]); c.fill(); p.f("#f0e8d6"); c.beginPath(); c.roundRect(x - 13, y - 36, 22, 38, [11, 11, 2, 2]); c.fill(); p.f("#c63a2c"); c.beginPath(); c.roundRect(x - 13, y - 36, 22, 13, [11, 11, 0, 0]); c.fill(); p.f("#3a3236"); for (let i = 0; i < n; i++) c.fillRect(x - 9 + i * 5.4, y - 18, 3, 10); }

function mountains(p, wide) {
  const c = p.c, r = p.rand; for (const [y0, amp, k, n] of [[SEA + 6, 118, "#8b8fb0", 7], [SEA + 2, 66, "#7c86a2", 10]]) {
    const pts = []; for (let i = 0; i <= n * 2; i++) pts.push([(i / (n * 2)) * wide, -y0 - (i % 2 ? amp * (0.55 + r() * 0.5) : amp * (0.1 + r() * 0.2))]);
    p.f(k); poly(c, [[0, -y0 + 30], ...pts, [wide, -y0 + 30]]); c.fill();
    for (let i = 1; i < pts.length - 1; i += 2) { const [x, y] = pts[i], [lx, ly] = pts[i - 1], [rx, ry] = pts[i + 1]; p.f(shade(k, 0.86)); poly(c, [[x, y], [rx, ry], [(x + rx) / 2 - 12, -y0 + 30], [x + 8, y + (ry - y) * 0.7], [x - 4, y + 22]]); c.fill(); if (amp > 100) { p.f("#fdf3e4"); poly(c, [[x, y], [x + (rx - x) * 0.24, y + (ry - y) * 0.24], [x + (rx - x) * 0.08, y + (ry - y) * 0.2], [x - 2, y + (ly - y) * 0.3], [x + (lx - x) * 0.14, y + (ly - y) * 0.2], [x + (lx - x) * 0.27, y + (ly - y) * 0.27]]); c.fill(); } }
  }
}
function capes(p, wide, W) {
  const c = p.c; const cape = (x0, x1, h, k) => { const n = 14, pts = []; for (let i = 0; i <= n; i++) { const e = i / n; pts.push([x0 + (x1 - x0) * e, -SEA + 34 - h * Math.sin(Math.min(1, e * 1.25) * Math.PI * 0.62) ** 0.7 * (1 - smooth(0.82, 1, e)) - p.rand() * 5]); } p.f(shade(k, 0.78)); poly(c, [[x0, -SEA + 40], ...pts, [x1, -SEA + 40]]); c.fill(); p.f(k); poly(c, [...pts, ...pts.slice().reverse().map(([x, y], i) => [x, y + 7 + ((i * 7) % 5) + (-SEA + 34 - y) * 0.25])]); c.fill(); p.f("#7fa05c"); poly(c, [...pts, ...pts.slice().reverse().map(([x, y], i) => [x, y + 3 + ((i * 5) % 4)])]); c.fill(); for (let i = 0; i < (x1 - x0) / 13; i++) { const xx = x0 + 6 + i * 13 + p.rand() * 6, q = 4 + p.rand() * 6; p.f(i % 2 ? "#8f7466" : "#a98874"); c.beginPath(); c.ellipse(xx, -SEA + 40, q * 1.3, q, 0, Math.PI, 0); c.fill(); } p.f("#fff6e4"); for (let i = 0; i < (x1 - x0) / 24; i++) c.fillRect(x0 + i * 24 + p.rand() * 9, -SEA + 39 + (i % 2) * 2, 13, 1.5); return pts; };
  const x = W * 0.62; cape(x - 60, x + 250, 62, "#c4926a"); c.save(); c.translate(x + 118, -SEA - 21); c.scale(0.46, 0.46); lighthouse(p, 0, 0); c.restore();
  cape(x + 520, x + 690, 30, "#b98a68"); faraway(p, () => -SEA + 8, x + 560, x + 650, 5); cape(W + wide * 0.42, W + wide * 0.66, 48, "#b48a70");
}
/* How high the hills behind the road stand along the way (0 to 1 of it). */
const rise = (e) => 14 + 168 * smooth(0.27, 0.42, e) * (1 - smooth(0.58, 0.72, e) * 0.5);
function backHills(p, wide, len, W) {
  const c = p.c, r = p.rand, e = (x) => (x - W * 0.5) / len, top = (x) => -108 - rise(e(x)) - 13 * Math.sin(x / 83) - 7 * Math.sin(x / 31 + 2);
  const run = (dy, k) => { p.f(k); c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= wide + 10; x += 10) c.lineTo(x, top(x) + dy(x)); c.lineTo(wide, 0); c.fill(); };
  run(() => 0, "#6f8f56"); run((x) => 26 + 9 * Math.sin(x / 47), "#5f8250"); run((x) => 60 + 12 * Math.sin(x / 61 + 1), "#527548");
  /* fields and paths on the open slopes, then pines where it is steep */
  for (let i = 0; i < wide / 60; i++) { const x = r() * wide, q = e(x); if (q > 0.33 && q < 0.62) continue; const y = top(x) + 24 + r() * 26; p.f(["#c9b264", "#a9b562", "#8fa95a", "#d6bd74"][i % 4]); poly(c, [[x, y], [x + 46, y - 5], [x + 60, y + 7], [x + 10, y + 11]]); c.fill(); }
  const list = Array.from({ length: Math.round(wide / 7) }, () => [r() * wide, r(), r()]).sort((a, b) => a[1] - b[1]);
  for (const [x, d, q] of list) { const w = e(x), thick = smooth(0.27, 0.38, w) * (1 - smooth(0.6, 0.7, w)); const y = top(x) + 3 + d * 95; if (q < 0.1 + thick * 0.9) { if (thick > 0.25 || q < 0.05) pine(p, x, y, 32 + d * 32, q < 0.4 ? "#4d7a52" : "#456f4e"); else cypress(p, x, y, 26 + d * 16); } }
  /* a waterfall among the pines: broken rock, a fall in three steps, a mist */
  { const x = W * 0.5 + len * 0.5, y = top(x) + 22; for (let i = 0; i < 26; i++) { const e = i / 26, xx = x + (r() - 0.5) * (34 + e * 52), yy = y + 4 + e * 132, q = 11 + r() * 12; p.f(["#8b8078", "#75695f", "#9d9187"][i % 3]); poly(c, [[xx - q, yy + q * 0.7], [xx - q * 0.7, yy - q * 0.5], [xx + q * 0.2, yy - q * 0.8], [xx + q, yy - q * 0.1], [xx + q * 0.8, yy + q * 0.8]]); c.fill(); }
    let px = x - 2, w0 = 7; for (let j = 0; j < 3; j++) { const y0 = y - 4 + j * 42, x1 = px + [5, -7, 4][j]; p.f("#eaf6f6"); poly(c, [[px - w0, y0], [px + w0, y0], [x1 + w0 + 4, y0 + 40], [x1 - w0 - 4, y0 + 40]]); c.fill(); p.f("#a9cfda"); for (const q of [-0.5, 0.1, 0.6]) { c.beginPath(); c.moveTo(px + q * w0, y0 + 3); c.lineTo(x1 + q * (w0 + 4) + 1.6, y0 + 38); c.lineTo(x1 + q * (w0 + 4), y0 + 38); c.fill(); } p.f("#ffffff"); for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x1 + (i - 2.5) * 4.6, y0 + 41 + (i % 2) * 2, 4.4, 0, TAU); c.fill(); } px = x1; w0 += 2.4; }
    for (const [dx, dy, h] of [[-46, 40, 50], [44, 34, 46], [-52, 92, 58], [54, 88, 54]]) pine(p, x + dx, y + dy + 20, h, "#33624c"); }
  /* the town on its slope */
  const t0 = W * 0.5 + len * 0.72; windmill(c, { k: () => p.k, t: 0.4, L: p.L }, t0 - 30, top(t0 - 30) + 8);
  for (let i = 0; i < 26; i++) { const row = i % 3, x = t0 + 40 + ((i * 47) % (len * 0.3 + W * 0.5)), y = top(x) + 18 + row * 24, w = 30 + r() * 18; p.f(["#f1e2c6", "#e6b98c", "#dfd0b0", "#d99a7a", "#efe8d8"][i % 5]); c.fillRect(x, y - 24, w, 30); p.f(shade("#c9a27a", 0.85)); c.fillRect(x + w * 0.78, y - 24, w * 0.22, 30); p.f(["#b5533a", "#a54a36", "#c4643f"][i % 3]); poly(c, [[x - 3, y - 23], [x + 5, y - 34], [x + w - 5, y - 34], [x + w + 3, y - 23]]); c.fill(); for (let j = 0; j < 2; j++) { const lit = r() < 0.7; p.f("#3b4558"); c.fillRect(x + 6 + j * 13, y - 17, 5, 7); if (lit) p.lamp((k) => { c.fillStyle = `rgba(255,210,128,${k})`; c.fillRect(x + 6 + j * 13, y - 17, 5, 7); p.glow(x + 8 + j * 13, y - 14, 14, 0.4); }); } }
  church(p, t0 + 190, top(t0 + 190) + 22);
}

const ROADS = {
  coast: { verge: [[0, "#d6b98a"], [0.24, "#cbb184"], [0.34, "#7d8a52"], [0.64, "#7f8c55"], [0.72, "#b9a88e"], [1, "#b9a88e"]], road: [[0, "#8f8580"], [0.28, "#8b827e"], [0.36, "#6f6e6c"], [0.62, "#737170"], [0.72, "#97867a"], [1, "#9c8a7c"]], foot: [[0, "#c9ad7e"], [0.28, "#bfa87a"], [0.36, "#66794a"], [0.62, "#6b7d4c"], [0.72, "#a99a84"], [1, "#a99a84"]] },
  pass: { verge: [[0, "#7c9a56"], [1, "#8a9c60"]], road: [[0, "#85858a"], [1, "#8e8a86"]], foot: [[0, "#6f8f4c"], [1, "#7c9252"]] },
  desert: { verge: [[0, "#d99a62"], [1, "#d6a270"]], road: [[0, "#8d7a72"], [1, "#96807a"]], foot: [[0, "#d08f58"], [1, "#cf9a68"]] },
  city: { verge: [[0, "#6d7080"], [1, "#6d7080"]], road: [[0, "#4b4e5c"], [1, "#4b4e5c"]], foot: [[0, "#5e6170"], [1, "#5e6170"]], cobble: 9 },
  snow: { verge: [[0, "#e4ecf4"], [1, "#e4ecf4"]], road: [[0, "#a9b3c0"], [1, "#adb5c0"]], foot: [[0, "#edf3f8"], [1, "#edf3f8"]], cobble: 9 },
};
function surface(p, wide, at, end, C = ROADS.coast) {
  const c = p.c, r = p.rand;
  /* the verge, the road in its light, its worn tracks and its line */
  const mixAt = (list, x) => { const e = at(x); let i = 0; while (i < list.length - 1 && e > list[i + 1][0]) i++; const a = list[i], b = list[Math.min(i + 1, list.length - 1)]; return mix(a[1], b[1], a === b ? 0 : smooth(a[0], b[0], e)); };
  const band = (list, y0, y1, step = 48) => { for (let x = 0; x < wide; x += step) { c.fillStyle = css(p.L.paint(mixAt(list, x))); c.fillRect(x, y0, step + 1, y1 - y0); } };
  band(C.verge, -ROAD - 13, -ROAD + 2);
  band(C.road, -ROAD, -20);
  band(C.foot, -22, 4);
  for (const [y, h, a] of [[-104, 9, 0.12], [-84, 8, 0.12], [-61, 10, 0.12], [-37, 9, 0.12]]) { c.fillStyle = `rgba(255,240,214,${a})`; c.fillRect(0, y, wide, h); }
  c.fillStyle = "rgba(40,28,40,.2)"; c.fillRect(0, -ROAD, wide, 4); c.fillRect(0, -25, wide, 4);
  for (let i = 0; i < wide / 9; i++) { const x = r() * wide, y = -ROAD + 6 + r() * 84, q = 0.4 + ((y + ROAD) / 90) * 0.8; c.fillStyle = r() < 0.5 ? "rgba(255,244,224,.2)" : "rgba(38,28,38,.2)"; c.beginPath(); c.ellipse(x, y, (2 + r() * 7) * q, (0.6 + r()) * q, 0, 0, TAU); c.fill(); }
  c.strokeStyle = "rgba(40,30,40,.28)"; c.lineWidth = 1; for (let i = 0; i < wide / 260; i++) { let x = r() * wide, y = -ROAD + 8 + r() * 60; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 5; j++) { x += 8 + r() * 14; y += (r() - 0.4) * 9; c.lineTo(x, y); } c.stroke(); }
  /* cobbles in the town */
  for (let x = 0; x < wide; x += 15) { const e = at(x); if (e < (C.cobble || 0.68)) continue; const k = smooth(0.68, 0.74, e); for (let y = 0; y < 8; y++) { const yy = -ROAD + 7 + y * 11.4, w = 11 + y * 0.6; c.fillStyle = r() < 0.5 ? `rgba(255,238,210,${0.055 * k})` : `rgba(44,28,38,${0.06 * k})`; c.beginPath(); c.roundRect(x + (y % 2) * 7, yy, w, 8, 3); c.fill(); } }
  p.f("#f3e8cf"); for (let x = 20; x < wide; x += 92) if (Math.abs(x - end) > 80 && at(x) < 0.69) { poly(c, [[x, -73], [x + 44, -73], [x + 41, -69], [x - 3, -69]]); c.globalAlpha = 0.86; c.fill(); c.globalAlpha = 1; }
}
function finish(p, end) {
  const c = p.c;
  /* the line, checked, across the road */
  for (let j = 0; j < 9; j++) for (let q = 0; q < 2; q++) { p.f((j + q) % 2 ? "#6a5d59" : "#f0e4cc"); const y0 = -ROAD + 2 + j * 10, sk = (9 - j) * 1.4; poly(c, [[end + q * 11 + sk, y0], [end + q * 11 + 11 + sk, y0], [end + q * 11 + 9.6 + sk, y0 + 10], [end + q * 11 - 1.4 + sk, y0 + 10]]); c.fill(); }
}
function along(p, wide, at, X, end) {
  const c = p.c, r = p.rand, y = -ROAD - 6;
  /* the coast: a low white wall with gaps, stone pines, agaves, flowers */
  for (let x = 0; x < X(0.3); x += 26) { if ((x / 26) % 23 > 19) continue; p.f("#cdbb9d"); c.fillRect(x, y - 17, 27, 20); p.f("#f6ecd8"); c.fillRect(x, y - 21, 27, 6); p.f("#b09a7c"); c.fillRect(x, y - 1, 27, 4); if (r() < 0.5) { p.f("#b9a486"); c.fillRect(x + r() * 14, y - 12 + r() * 6, 10, 1.4); } }
  for (const [e, h, l] of [[-0.055, 190, 0.12], [0.03, 150, -0.08], [0.108, 214, 0.1], [0.186, 172, -0.1], [0.262, 200, 0.08]]) stonePine(p, X(e), y + 2, h, l);
  for (let i = 0; i < 12; i++) { const x = (i + 0.3 + r() * 0.5) * (X(0.29) / 12); if (i % 3 === 0) agave(p, x, y + 4, 19 + r() * 8); else { for (let j = 0; j < 7; j++) { p.f(["#d8567c", "#e87f9c", "#c23f6a"][j % 3]); c.beginPath(); c.arc(x + (r() - 0.5) * 34, y - 14 - r() * 15, 3 + r() * 3, 0, TAU); c.fill(); p.f("#54804c"); c.beginPath(); c.arc(x + (r() - 0.5) * 34, y - 9 - r() * 12, 3, 0, TAU); c.fill(); } } }
  for (const e of [0.075, 0.24]) bench(p, X(e), y + 4);
  /* the pines: banks, rocks, ferns, tall trunks near the road */
  for (let x = X(0.27); x < X(0.7); x += 11) { const k = smooth(0.27, 0.33, at(x)) * (1 - smooth(0.64, 0.7, at(x))), h = (16 + 14 * Math.sin(x / 90) + r() * 6) * k; p.f(r() < 0.5 ? "#5b7a46" : "#6a8a4e"); c.beginPath(); c.ellipse(x, y + 5, 17, h, 0, Math.PI, 0); c.fill(); }
  { const list = []; const gapP = 150, m = Math.floor((X(0.67) - X(0.29)) / gapP); for (let i = 0; i < m; i++) { const x = X(0.29) + (i + 0.5) * gapP + (r() - 0.5) * 24; if (Math.abs(x - X(0.5)) < 130) continue; list.push([x, r()]); } for (const [x, q] of list) { pine(p, x, y + 2 - q * 5, 120 + q * 128, q < 0.5 ? "#2f5f48" : "#3c7050"); } }
  for (let i = 0; i < 44; i++) { const x = X(0.29 + r() * 0.38), q = r(); if (Math.abs(at(x) - 0.5) < 0.028) continue; if (q < 0.3) rock(p, x, y + 5, 10 + r() * 14, { k: "#8a8582", fx: x + 40 }); else if (q < 0.68) fern(p, x, y + 6, 24 + r() * 14, { fx: x - 40 }); else if (q < 0.86) flower(p, x, y + 5, 14, ["#f1e6b0", "#e8d2ee", "#f4b9a0"][i % 3]); else tuft(p, x, y + 6, 17); }
  /* the bridge over the stream */
  { const x = X(0.5), w = 150; p.f("#4f7f8f"); c.fillRect(x - w * 0.44, y - 5, w * 0.88, 9); p.f("#dff0f0"); for (let i = 0; i < 14; i++) c.fillRect(x - w * 0.4 + r() * w * 0.74, y - 4 + r() * 6, 6 + r() * 14, 1.2); for (let i = -4; i <= 4; i++) { const h = 24 - Math.abs(i) * 1.6; p.f(i % 2 ? "#a99c8c" : "#b8ab99"); c.fillRect(x + i * 21 - 10.5, y - h + 8, 21, h); p.f("#e2d6c2"); c.fillRect(x + i * 21 - 11.5, y - h + 4, 23, 5); } for (const q of [-1, 1]) { p.f("#988b7c"); c.fillRect(x + q * 100 - 9, y - 32, 18, 42); p.f("#e8dcc8"); c.fillRect(x + q * 100 - 11, y - 36, 22, 6); } }
  for (const [e, n] of [[0.25, 1], [0.5, 2], [0.75, 3]]) milestone(p, X(e) + (n === 2 ? 128 : 0), y + 10, n);
  /* the town's quay: lamps and flags, far enough apart not to flicker by */
  const stop = end + 620; for (let q = X(0.72); q < stop; q += 236) if (clearOf(q, end)) lamp(p, q, y + 6, 104);
  p.s("#c9b088", 2.2); c.beginPath(); for (let q = X(0.73); q < stop; q += 118) { c.moveTo(q, y - 12); c.quadraticCurveTo(q + 59, y - 3, q + 118, y - 12); } c.stroke(); for (let q = X(0.73); q < stop; q += 118) { p.f("#c63a2c"); c.fillRect(q - 2, y - 17, 4, 24); }
  finish(p, end);
}
/* The hour goes on as the road does: the land itself is darker the farther
   along it one is. */
export function later(p, wide, lead, len) { const c = p.c, k = p.L.night ? "16,14,56" : "150,52,60", g = c.createLinearGradient(lead, 0, lead + len, 0); g.addColorStop(0, `rgba(${k},0)`); g.addColorStop(1, `rgba(${k},${p.L.night ? 0.16 : 0.13})`); c.globalCompositeOperation = "source-atop"; c.fillStyle = g; c.fillRect(0, -600, wide, 700); c.globalCompositeOperation = "source-over"; }
/* What stands nearest the eye, low, and quicker than the road. */
function nearest(p, wide, W, len, C = null) {
  const c = p.c, r = p.rand; for (let x = 10; x < wide; x += 70 + r() * 30) {
    const wild = (x / 1.35 - W * 0.3) / len, s = 14 + r() * 12; if (wild > (C ? 2 : 0.7)) continue; const base = C ? C.blade : wild < 0.3 ? ["#8f9a56", "#a3a05c", "#768549"] : ["#47693f", "#577a46", "#3d5f3c"];
    for (let j = 0; j < 7; j++) { const a = (j - 3) * 4.4; p.f(base[j % 3]); c.beginPath(); c.moveTo(x + a - 2.6, 3); c.quadraticCurveTo(x + a * 1.3, -s * 0.6, x + a * 1.9, -s * (0.8 + ((j * 5) % 4) * 0.12)); c.quadraticCurveTo(x + a * 1.4 + 3, -s * 0.5, x + a + 2.6, 3); c.fill(); }
    if (r() < 0.36 && (!C || C.bloom)) { p.f(C ? C.bloom : wild < 0.3 ? "#d8433b" : "#f1e6b0"); for (const [a, b] of [[-7, 1.1], [6, 1.25], [0, 0.95]]) { c.beginPath(); c.arc(x + a, -s * b, 3.2, 0, TAU); c.fill(); } }
  }
}
/* The low wall the people stand behind, whole and of one color, so that no
   light flickers between their legs as they go by. */
export function planks(g, k, x0, x1, y) { if (x1 <= x0) return; g.fillStyle = k("#a98463"); g.fillRect(x0, y - 27, x1 - x0, 27); g.fillStyle = k("#c09c79"); g.fillRect(x0, y - 27, x1 - x0, 4); g.fillStyle = k("#93704f"); g.fillRect(x0, y - 11, x1 - x0, 1.5); }
function crowdAlong(p, t0, stop, y) {
  const c = p.c, r = p.rand;
  const n = Math.round((stop - t0) / 21); for (let j = 0; j < n; j++) { const q = r(); person(c, p.k, t0 + 30 + ((j + r()) / n) * (stop - t0), y + 5 + q * 4, 42 + q * 7 - (q < 0.2 ? 14 : 0), { coat: COATS[Math.floor(r() * 9)], hair: HAIR[Math.floor(r() * 6)], skin: SKIN[Math.floor(r() * 5)], hat: r() < 0.24 ? ["#2c3040", "#a63a34", "#d9b04c", "#e9dcc0"][Math.floor(r() * 4)] : null, does: ["stands", "cheers", "points", "stands", "lifts"][Math.floor(r() * 5)], up: 0.4 + r() * 0.6, turn: -1, child: "#e0b040" }); }
  planks(c, p.k, t0 + 10, stop, y + 12);
}
/* The town's fronts, across a wide quay from the road, with its people. The
   farther off they stand the slower they pass, and nothing in them flashes. */
function town(p, wide, end, len) {
  const c = p.c, r = p.rand, y = -ROAD - 12, stop = wide; let x = end - len * 0.24, i = 0; const t0 = x;
  p.f("#bfae94"); poly(c, [[t0 - 60, 0], [t0 - 8, y + 2], [wide, y + 2], [wide, 0]]); c.fill(); p.f("#d3c2a6"); poly(c, [[t0 - 20, y + 9], [t0 - 8, y + 2], [wide, y + 2], [wide, y + 9]]); c.fill();
  const WALL = ["#e6c79c", "#d9a081", "#e2cfa8", "#d3ae7c", "#dcb794", "#cb9078", "#cfc3a8"], ROOF = ["#b5533a", "#a94e3b", "#c06a42"], SHOP = [{ sign: "bread", awning: "#b8382f", wood: "#3d5a4c" }, { sign: "book", awning: "#2f5d73", wood: "#6b3b32" }, { sign: "cup", awning: "#4b7a4f", wood: "#5b3a2a" }, { sign: "key", awning: "#c98a2e", wood: "#33485e" }], gapAt = end + p.gap;
  while (x < stop) { const w = 74 + r() * 44; if (x + w > gapAt && x < gapAt + 190) { if (x < gapAt + 60) { clockTower(p, gapAt + 96, y + 2); hands(c, null, gapAt + 96, y + 2 - 180, 21); tree(p, gapAt + 18, y + 3, 116); tree(p, gapAt + 168, y + 3, 104); } x = gapAt + 196; continue; } const h = 104 + r() * 70; house(p, x, w, h, { y: y + 3, wall: WALL[i % 7], roof: ROOF[i % 3], kind: ["side", "gable", "side", "flat", "side", "gable"][i % 6], shop: i % 2 ? SHOP[(i >> 1) % 4] : null, shutter: i % 3 ? ["#a3ab98", "#a8a886", "#bd8a70"][i % 3] : null, flowers: i % 2 === 0, lit: 0.88 }); x += w + (r() < 0.25 ? 6 : 0); i++; }
  for (let q = t0 + 20; q < stop; q += 150) strung(p, q, y - 86, q + 150, y - 86, 16, { flags: true, n: 9 });
  crowdAlong(p, t0, stop, y);
}
export const post = (g, k, px, y0, h) => { g.fillStyle = k("#a87d50"); g.fillRect(px - 4, y0 - h, 8, h); g.fillStyle = k("#c79a66"); g.fillRect(px - 4, y0 - h, 3, h); for (let i = 0; i < 6; i++) { g.fillStyle = k(i % 2 ? "#dcc3a0" : "#c63a2c"); g.fillRect(px - 4.6, y0 - 12 - i * 13, 9.2, 7); } g.fillStyle = k("#d9b04c"); g.beginPath(); g.arc(px, y0 - h - 5, 7, 0, TAU); g.fill(); };

/* ---- the parts of the other lands ---- */
/* Quay, street, or yard before a row of fronts, and lamps and a rope along
   the last of the way. */
function yard(p, from, to, k, y = -ROAD - 12) { const c = p.c; p.f(k); poly(c, [[from - 60, 0], [from - 8, y + 2], [to, y + 2], [to, 0]]); c.fill(); p.f(shade(k, 1.1)); poly(c, [[from - 20, y + 9], [from - 8, y + 2], [to, y + 2], [to, y + 9]]); c.fill(); }
/* None stands by the line, where the pole of the flag passes too: one dark
   upright after another over the same spot is a flicker. */
const clearOf = (q, end) => Math.abs(q - end) > 250;
function lamps(p, from, to, end, gap = 236) { const y = -ROAD; for (let q = from; q < to; q += gap) if (clearOf(q, end)) lamp(p, q, y, 104); }
function rope(p, from, to) { const c = p.c, y = -ROAD - 6; p.s("#c9b088", 2.2); c.beginPath(); for (let q = from; q < to; q += 118) { c.moveTo(q, y - 12); c.quadraticCurveTo(q + 59, y - 3, q + 118, y - 12); } c.stroke(); for (let q = from; q < to; q += 118) { p.f("#c63a2c"); c.fillRect(q - 2, y - 17, 4, 24); } }
function flagsOver(p, from, to, y = -ROAD - 98) { for (let q = from; q < to; q += 150) strung(p, q, y, q + 150, y, 16, { flags: true, n: 9 }); }
const fence = (p, from, to, k, gap = 58) => { const c = p.c, y = -ROAD - 5; p.f(shade(k, 0.8)); for (let x = from; x < to; x += gap) c.fillRect(x, y - 24, 5, 28); p.f(k); c.fillRect(from, y - 21, to - from, 3.6); c.fillRect(from, y - 11, to - from, 3.6); };
/* A run of ground: its top as a function of x, in bands from light to dark. */
export function ground(p, wide, top, ks) { const c = p.c; ks.forEach((k, i) => { p.f(k); c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= wide + 10; x += 10) c.lineTo(x, top(x) + i * 26 + (i ? 9 * Math.sin(x / (47 + i * 9) + i) : 0)); c.lineTo(wide, 0); c.fill(); }); }
/* High mountains: each a lit face, a shaded face, a torn edge between them,
   and snow that runs down the gullies. */
export function peaks(p, wide, y0, amp, n, k, snow = "#fbf6ee", line = 0.42) {
  const c = p.c, r = p.rand, w = wide / n; p.f(shade(k, 0.9)); c.fillRect(0, -y0 + 14, wide, y0);
  for (let i = -1; i <= n; i++) {
    const x = (i + 0.5 + (r() - 0.5) * 0.5) * w, h = amp * (0.6 + r() * 0.45), l = x - w * (0.75 + r() * 0.3), q = x + w * (0.75 + r() * 0.3), y = -y0 - h, ridge = [[x, y]]; for (let j = 1; j <= 5; j++) ridge.push([x + (r() - 0.35) * w * 0.17 * j * 0.6, y + (h + 20) * (j / 5)]);
    p.f(k); poly(c, [[l, -y0 + 20], [x - (x - l) * 0.45, y + h * 0.52], [x, y], ...ridge.slice(1), [x, -y0 + 20]]); c.fill(); p.f(shade(k, 0.78)); poly(c, [[x, y], [x + (q - x) * 0.4, y + h * 0.44], [q, -y0 + 20], [ridge[5][0], -y0 + 20], ...ridge.slice(1, 5).reverse()]); c.fill();
    const e = line * (0.8 + r() * 0.4), at = (a, d) => [x + (a - x) * d, y + h * d]; p.f(snow); poly(c, [[x, y], at(l, e * 0.5), at(l, e * 0.86), [x - (x - l) * e * 0.5, y + h * e * 0.72], [x - (x - l) * e * 0.34, y + h * e * 1.15], [x - (x - l) * e * 0.16, y + h * e * 0.75], [ridge[1][0], y + h * e * 1.05]]); c.fill();
    p.f(shade(snow, 0.84)); poly(c, [[x, y], at(q, e * 0.62), [x + (q - x) * e * 0.42, y + h * e * 0.6], [x + (q - x) * e * 0.3, y + h * e * 0.98], [ridge[1][0], y + h * e * 1.05]]); c.fill();
  }
}
/* A mesa: a flat top, banded cliffs, and a skirt of fallen stone. */
export function mesa(p, x, y, w, h, k) { const c = p.c, r = p.rand, s = w * 0.2; p.f(shade(k, 0.9)); poly(c, [[x - w / 2 - s, y], [x - w / 2 - 4, y - h * 0.38], [x + w / 2 + 4, y - h * 0.38], [x + w / 2 + s, y]]); c.fill(); p.f(k); poly(c, [[x - w / 2, y - h * 0.34], [x - w / 2 + 3, y - h * 0.94], [x - w * 0.3, y - h], [x + w * 0.34, y - h * 0.98], [x + w / 2 - 2, y - h * 0.92], [x + w / 2, y - h * 0.34]]); c.fill(); for (let i = 0; i < w / 16; i++) { const xx = x - w / 2 + 6 + r() * (w - 14); p.f(shade(k, r() < 0.5 ? 0.8 : 1.12)); c.fillRect(xx, y - h * (0.8 + r() * 0.12), 3 + r() * 5, h * (0.3 + r() * 0.2)); } for (const [q, d] of [[0.88, 1.16], [0.66, 0.84], [0.5, 1.12]]) { p.f(shade(k, d)); c.fillRect(x - w / 2 + 1, y - h * q, w - 2, h * 0.045); } p.f(shade(k, 0.72)); poly(c, [[x + w * 0.24, y - h * 0.97], [x + w / 2 - 2, y - h * 0.92], [x + w / 2, y - h * 0.34], [x + w * 0.28, y - h * 0.34]]); c.globalAlpha = 0.5; c.fill(); c.globalAlpha = 1; }
/* A stone arch, open to the sky. */
export function stoneArch(p, x, y, s, k) { const c = p.c; for (const [q, dx] of [[0.74, 7], [1, 0]]) { p.f(shade(k, q)); c.beginPath(); c.moveTo(x - s * 0.72 + dx, y); c.bezierCurveTo(x - s * 0.8, y - s * 1.2, x + s * 0.7, y - s * 1.3, x + s * 0.74 + dx, y); c.lineTo(x + s * 0.42 + dx, y); c.bezierCurveTo(x + s * 0.44, y - s * 0.86, x - s * 0.4, y - s * 0.86, x - s * 0.34 + dx, y); c.closePath(); c.fill(); } p.s(shade(k, 1.2), 3); c.beginPath(); c.moveTo(x - s * 0.62, y - s * 0.3); c.bezierCurveTo(x - s * 0.6, y - s * 1.06, x + s * 0.4, y - s * 1.14, x + s * 0.6, y - s * 0.5); c.stroke(); }
export function saguaro(p, x, y, h) { const c = p.c; c.lineCap = c.lineJoin = "round"; for (const [k, w, dx] of [["#4a7350", 0.15, 0], ["#7ba06a", 0.045, -h * 0.035]]) { p.s(k, h * w); c.beginPath(); c.moveTo(x + dx, y); c.lineTo(x + dx, y - h); c.moveTo(x + dx, y - h * 0.4); c.lineTo(x + h * 0.24 + dx, y - h * 0.44); c.lineTo(x + h * 0.24 + dx, y - h * 0.76); c.moveTo(x + dx, y - h * 0.52); c.lineTo(x - h * 0.21 + dx, y - h * 0.55); c.lineTo(x - h * 0.21 + dx, y - h * 0.84); c.stroke(); } p.f("#f2a0b0"); for (const [a, b] of [[0, 1.06], [0.24, 0.83]]) { c.beginPath(); c.arc(x + a * h, y - b * h, h * 0.035, 0, TAU); c.fill(); } }
function adobe(p, x, y, w, h, k) { const c = p.c, r = p.rand; p.f(k); c.beginPath(); c.roundRect(x, y - h, w, h, [9, 12, 0, 0]); c.fill(); p.f(shade(k, 1.14)); c.beginPath(); c.roundRect(x, y - h, w, 8, 6); c.fill(); p.f(shade(k, 0.84)); c.beginPath(); c.roundRect(x + w * 0.8, y - h + 5, w * 0.2, h - 5, [0, 10, 0, 0]); c.fill(); p.f("#5b3a2a"); for (let i = 0; i < w / 18 - 1; i++) { c.beginPath(); c.arc(x + 12 + i * 18, y - h + 17, 2.7, 0, TAU); c.fill(); } const win = (a, b) => { p.f("#2f6f78"); c.fillRect(a - 2.5, b - 2.5, 21, 25); p.f("#2a3346"); c.fillRect(a, b, 16, 20); p.lamp((q) => { c.fillStyle = `rgba(255,204,120,${q})`; c.fillRect(a, b, 16, 20); p.glow(a + 8, b + 10, 32, 0.4); }); p.f("#2f6f78"); c.fillRect(a + 7, b, 2, 20); }; win(x + 12, y - h * 0.68); if (w > 82) win(x + w - 42, y - h * 0.68); if (h > 105) win(x + w * 0.42, y - h * 0.4); p.f("#7a4a34"); c.beginPath(); c.roundRect(x + w * 0.36, y - 34, 20, 34, [10, 10, 0, 0]); c.fill(); if (r() < 0.6) { p.s("#8a5a34", 2.4); c.beginPath(); c.moveTo(x + w * 0.8, y); c.lineTo(x + w * 0.7, y - h - 13); c.moveTo(x + w * 0.8 + 11, y); c.lineTo(x + w * 0.7 + 11, y - h - 13); for (let i = 1; i < 8; i++) { const e = i / 8; c.moveTo(x + w * (0.8 - 0.1 * e), y - (h + 13) * e); c.lineTo(x + w * (0.8 - 0.1 * e) + 11, y - (h + 13) * e); } c.stroke(); } }
/* A tall building, stepped, its windows lit by chance and in warm tones. */
function tower(p, x, y, w, h, k) { const c = p.c, r = p.rand; let ww = w, xx = x, yy = y; for (const q of h > 150 ? [0.66, 0.24, 0.1] : [1]) { const hh = h * q; p.f(k); c.fillRect(xx, yy - hh, ww, hh + 1); p.f(shade(k, 1.3)); c.fillRect(xx, yy - hh, ww * 0.09, hh); c.fillRect(xx - 1, yy - hh - 2, ww + 2, 3); p.f(shade(k, 0.75)); c.fillRect(xx + ww * 0.8, yy - hh, ww * 0.2, hh); const cols = Math.max(2, Math.floor(ww / 9)); for (let b = yy - hh + 7; b < yy - 8; b += 11) for (let i = 0; i < cols; i++) { const lit = r() < 0.5, warm = r(), a = xx + 3.4 + (i * (ww - 5)) / cols; if (lit) p.lamp((v) => { c.fillStyle = `rgba(255,${196 + warm * 46},${120 + warm * 70},${v * (0.5 + warm * 0.4)})`; c.fillRect(a, b, 4.4, 5.6); }); } yy -= hh; xx += ww * 0.18; ww *= 0.64; } if (h > 190) { p.s("#aeb6c8", 1.6); c.beginPath(); c.moveTo(x + w / 2, yy); c.lineTo(x + w / 2, yy - 28); c.stroke(); } }
function cow(p, x, y, s) { const c = p.c; p.f("#f1e8da"); c.beginPath(); c.ellipse(x, y - s * 0.62, s * 0.62, s * 0.3, 0, 0, TAU); c.fill(); p.f("#6b4632"); c.beginPath(); c.ellipse(x - s * 0.2, y - s * 0.7, s * 0.22, s * 0.17, 0.3, 0, TAU); c.ellipse(x + s * 0.3, y - s * 0.6, s * 0.15, s * 0.13, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + s * 0.72, y - s * 0.66, s * 0.17, s * 0.14, 0.5, 0, TAU); c.fill(); p.f("#4a3428"); for (const q of [-0.45, -0.3, 0.3, 0.45]) c.fillRect(x + q * s, y - s * 0.42, s * 0.08, s * 0.42); }
/* A wooden house of the mountains: stone below, boards above, a wide roof. */
export function chalet(p, x, y, w, h, { k = "#a86a3e", stone = "#c9bfae" } = {}) { const c = p.c; p.f(stone); c.fillRect(x, y - h * 0.34, w, h * 0.34); p.f(k); c.fillRect(x - 3, y - h, w + 6, h * 0.67); p.f(shade(k, 0.84)); for (let i = 1; i < 7; i++) c.fillRect(x - 3, y - h + i * h * 0.095, w + 6, 1.4); poly(c, [[x + w * 0.82, y - h], [x + w + 3, y - h], [x + w + 3, y - h * 0.33], [x + w * 0.82, y - h * 0.33]]); c.fill(); p.f(k); poly(c, [[x - 3, y - h + 1], [x + w / 2, y - h - w * 0.32], [x + w + 3, y - h + 1]]); c.fill(); const roof = [[x - 19, y - h + 11], [x + w / 2, y - h - w * 0.34], [x + w + 19, y - h + 11]]; p.s("#6b4030", 8); c.lineJoin = "miter"; c.beginPath(); roof.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.stroke(); if (p.L.snow) { p.s("#f7fafd", 8); c.beginPath(); roof.forEach(([a, b], i) => (i ? c.lineTo(a, b - 7) : c.moveTo(a, b - 7))); c.stroke(); } const win = (a, b) => { p.f("#f0e4cc"); c.fillRect(a - 2, b - 2, 18, 20); p.f("#2a3346"); c.fillRect(a, b, 14, 16); p.lamp((q) => { c.fillStyle = `rgba(255,208,126,${q})`; c.fillRect(a, b, 14, 16); p.glow(a + 7, b + 8, 32, 0.42); }); p.f("#f0e4cc"); c.fillRect(a + 6, b, 2, 16); p.f(p.L.snow ? "#f4f8fb" : "#d8433b"); c.fillRect(a - 4, b + 17, 22, 4); }; for (let i = 0; i < 3; i++) win(x + w * (0.14 + i * 0.3), y - h * 0.78); p.f("#8a5638"); c.fillRect(x - 9, y - h * 0.44, w + 18, 4); for (let i = 0; i < w / 9; i++) c.fillRect(x - 7 + i * 9.4, y - h * 0.55, 3, h * 0.11); c.fillRect(x - 9, y - h * 0.56, w + 18, 3); p.f("#5b3a2a"); c.fillRect(x + w * 0.42, y - h * 0.27, w * 0.18, h * 0.27); win(x + w * 0.12, y - h * 0.25); win(x + w * 0.74, y - h * 0.25); }
const POSTS = (p, X, y) => { for (const [e, n] of [[0.25, 1], [0.5, 2], [0.75, 3]]) milestone(p, X(e), y + 10, n); };

/* ---- the lands ---- */
export const LANDS = {
  coast: {
    name: "Coast", sea: true, hours: ["gold", "dusk"],
    far(p, e) { const c = p.c; c.save(); c.beginPath(); c.rect(0, -500, 9999, 500 - SEA + 0.5); c.clip(); mountains({ ...p, f: (q) => { c.fillStyle = css(p.L.paint(q, 0.62)); } }, e.wide); c.restore(); capes(p, e.wide, e.W); },
    mid(p, e) { backHills(p, e.wide, e.len, e.W); }, front(p, e) { town(p, e.wide, e.end, e.len); },
    near(p, e) { surface(p, e.wide, e.at, e.end); along(p, e.wide, e.at, e.X, e.end); }, nearest(p, e) { nearest(p, e.wide, e.W, e.len); }, dust: ["236,214,176", "196,190,168", "214,198,178"],
  },
  pass: {
    name: "Pass", hours: ["morning", "dusk"], dust: ["206,204,190"],
    far(p, e) { peaks(p, e.wide, 206, 224, Math.round(e.wide / 230), "#8794b4"); peaks(p, e.wide, 190, 128, Math.round(e.wide / 170), "#6f8296", "#eef0ee", 0.24); },
    mid(p, e) { const c = p.c, r = p.rand, top = (x) => -176 - 34 * Math.sin(x / 120 + 1) - 16 * Math.sin(x / 47); ground(p, e.wide, top, ["#86ad5e", "#74a052", "#65934a", "#5b8644"]); for (let i = 0; i < e.wide / 11; i++) { const x = r() * e.wide, d = r(), cl = Math.sin(x / 83) + Math.sin(x / 31); if (cl < 0.2) continue; pine(p, x, top(x) + 6 + d * 74, 30 + d * 34, d < 0.5 ? "#3f6f52" : "#376549"); } for (let i = 0; i < e.wide / 120; i++) { const x = r() * e.wide; cow(p, x, top(x) + 40 + r() * 34, 11 + r() * 5); } for (let i = 0; i < e.wide / 300; i++) { const x = (i + 0.3 + r() * 0.4) * 300, y = top(x) + 34; c.save(); c.translate(x, y); c.scale(0.34, 0.34); chalet(p, -45, 0, 90, 84); c.restore(); } },
    front(p, e) { const c = p.c, r = p.rand, y = -ROAD - 10, t0 = e.end - e.len * 0.23;
      for (let x = 0; x < t0; x += 150 + r() * 120) { const w = 90 + r() * 110, h = 60 + r() * 96; for (let i = 0; i < 9; i++) { const a = x + (i / 8) * w, q = h * (0.5 + 0.5 * Math.sin((i / 8) * Math.PI)) * (0.7 + r() * 0.4), k = ["#9a948c", "#87817b", "#aaa39a"][i % 3]; p.f(k); poly(c, [[a - 24, y + 9], [a - 19, y - q * 0.7], [a - 4, y - q], [a + 14, y - q * 0.8], [a + 25, y + 9]]); c.fill(); p.f(shade(k, 0.76)); poly(c, [[a - 4, y - q], [a + 14, y - q * 0.8], [a + 25, y + 9], [a + 6, y + 9]]); c.fill(); } pine(p, x + w + 34, y + 6, 96 + r() * 60, "#3a6a4e"); pine(p, x + w + 68, y + 8, 74 + r() * 40, "#437555"); }
      p.f("#7da257"); c.fillRect(0, y, e.wide, 70); yard(p, t0, e.wide, "#c2b59c"); let i = 0; for (let x = t0; x < e.wide; x += 138 + r() * 22) { chalet(p, x, y + 4, 92 + r() * 24, 92 + r() * 34, { k: ["#a86a3e", "#8f5836", "#b97c4a"][i++ % 3] }); if (r() < 0.6) pine(p, x + 128, y + 6, 104, "#3a6a4e"); } flagsOver(p, t0, e.wide); crowdAlong(p, t0, e.wide, y); },
    near(p, e) { const c = p.c, r = p.rand, y = -ROAD - 6; surface(p, e.wide, e.at, e.end, ROADS.pass); for (let x = 0; x < e.X(0.74); x += 6) { p.f(r() < 0.5 ? "#7c9c54" : "#8bab60"); c.beginPath(); c.ellipse(x, y + 4, 10, 6 + 4 * Math.sin(x / 40) + r() * 3, 0, Math.PI, 0); c.fill(); } p.f("#e8e4da"); for (let x = 20; x < e.X(0.74); x += 132) { c.fillRect(x, y - 24, 9, 30); p.f("#c63a2c"); c.fillRect(x, y - 19, 9, 6); p.f("#e8e4da"); } for (let i = 0; i < 26; i++) { const x = e.X(r() * 0.74); if (i % 3) flower(p, x, y + 4, 13, ["#6f86d8", "#f4e27a", "#f2f0ea"][i % 3]); else rock(p, x, y + 5, 11 + r() * 13, { k: "#9b958d", fx: x + 30 }); } for (let i = 0; i < 7; i++) pine(p, e.X(-0.03 + i * 0.105), y + 4, 150 + r() * 80, i % 2 ? "#2f5f48" : "#3a6d50"); POSTS(p, e.X, y); lamps(p, e.X(0.77), e.wide, e.end); rope(p, e.X(0.76), e.wide); finish(p, e.end); },
    nearest(p, e) { nearest(p, e.wide, e.W, e.len, { blade: ["#6d8f48", "#82a656", "#5a7c40"], bloom: "#f4e27a" }); },
  },
  desert: {
    name: "Desert", hours: ["gold", "dusk"], dust: ["232,176,122"],
    far(p, e) { const c = p.c, r = p.rand; p.f("#c98f74"); c.fillRect(0, -SEA + 4, e.wide, 300); for (let x = 30; x < e.wide; x += 130 + r() * 110) mesa(p, x, -SEA + 12, 60 + r() * 90, 48 + r() * 74, ["#c27a5c", "#b56e58", "#cc8a66"][Math.floor(r() * 3)]); },
    mid(p, e) { const c = p.c, r = p.rand, top = (x) => -196 - 20 * Math.sin(x / 150 + 2) - 9 * Math.sin(x / 58); for (let i = 0; i < e.wide / 330; i++) { const x = 180 + i * 330 + r() * 90; if (i % 3 === 1) stoneArch(p, x, top(x) + 16, 92, "#c4694a"); else mesa(p, x, top(x) + 14, 70 + r() * 60, 104 + r() * 70, i % 2 ? "#c26a4a" : "#b65f46"); } ground(p, e.wide, top, ["#e0a36c", "#d99a62", "#d08f58", "#c98850"]); p.s("#c0804e", 1.4); c.beginPath(); for (let i = 0; i < e.wide / 40; i++) { const x = r() * e.wide, y = top(x) + 18 + r() * 64; c.moveTo(x, y); c.quadraticCurveTo(x + 24, y - 5, x + 52, y + 1); } c.stroke(); for (let i = 0; i < e.wide / 36; i++) { const x = r() * e.wide, d = r(); if (i % 3) { p.f(i % 2 ? "#8f9a62" : "#a8a068"); c.beginPath(); c.ellipse(x, top(x) + 22 + d * 60, 7 + d * 6, 4 + d * 3, 0, Math.PI, 0); c.fill(); } else saguaro(p, x, top(x) + 20 + d * 56, 24 + d * 22); } },
    front(p, e) { const c = p.c, r = p.rand, y = -ROAD - 10, t0 = e.end - e.len * 0.23; p.f("#d79c66"); c.fillRect(0, y - 2, e.wide, 72); for (let x = 40; x < t0 - 40; x += 128 + r() * 130) { if (r() < 0.36) { mesa(p, x, y + 6, 58 + r() * 40, 74 + r() * 60, "#bf6547"); } else saguaro(p, x, y + 4, 66 + r() * 52); } yard(p, t0, e.wide, "#e0b98a"); let i = 0; for (let x = t0; x < e.wide; ) { const w = 76 + r() * 52; adobe(p, x, y + 4, w, 74 + r() * 58, ["#dda577", "#cf9166", "#e6bb90", "#c98362"][i++ % 4]); x += w + (r() < 0.35 ? 34 : 3); } flagsOver(p, t0, e.wide, -ROAD - 90); crowdAlong(p, t0, e.wide, y); },
    near(p, e) { const c = p.c, r = p.rand, y = -ROAD - 6; surface(p, e.wide, e.at, e.end, ROADS.desert); const pole = (x) => { p.f("#7a543c"); c.fillRect(x - 3, y - 196, 6, 204); c.fillRect(x - 24, y - 184, 48, 5); p.f("#dfe6ea"); for (const q of [-20, 18]) c.fillRect(x + q, y - 190, 4, 6); }; p.s("#5b4236", 1.1); c.beginPath(); for (let x = -140; x < e.wide; x += 280) for (const q of [-18, 20]) { c.moveTo(x + q, y - 189); c.quadraticCurveTo(x + 140 + q, y - 158, x + 280 + q, y - 189); } c.stroke(); for (let x = 140; x < e.wide; x += 280) pole(x); for (let i = 0; i < 9; i++) { const x = e.X(0.02 + i * 0.08); if (i % 2) saguaro(p, x, y + 5, 106 + r() * 44); else for (let j = 0; j < 3; j++) rock(p, x + j * 24, y + 6, 13 + r() * 15, { k: "#b9694c", fx: x + 60 }); } for (let i = 0; i < 16; i++) { const x = e.X(r() * 0.72); if (i % 2) agave(p, x, y + 5, 17 + r() * 8); else tuft(p, x, y + 6, 17, "#c3a35e"); } POSTS(p, e.X, y); rope(p, e.X(0.76), e.wide); lamps(p, e.X(0.77), e.wide, e.end); finish(p, e.end); },
    nearest(p, e) { nearest(p, e.wide, e.W, e.len, { blade: ["#b98f50", "#cba462", "#a07a48"], bloom: "#e0604a" }); },
  },
  city: {
    name: "City", hours: ["dusk", "night"], falls: "rain", soft: 0.84, dust: ["150,160,190"],
    far(p, e) { const r = p.rand; p.f("#4d5578"); p.c.fillRect(0, -200, e.wide, 220); for (let x = -10; x < e.wide; x += 24 + r() * 16) tower(p, x, -190, 24 + r() * 24, 56 + r() * 110, "#5d6892"); },
    mid(p, e) { const c = p.c, r = p.rand; p.f("#454c68"); c.fillRect(0, -168, e.wide, 180); for (let x = -10; x < e.wide; x += 46 + r() * 34) tower(p, x, -152, 42 + r() * 30, 90 + r() * 138, ["#5a5f80", "#665f7c", "#4f6480", "#6d6474"][Math.floor(r() * 4)]); },
    front(p, e) { const c = p.c, r = p.rand, y = -ROAD - 10, SHOP = [{ sign: "bread", awning: "#b8382f", wood: "#3d5a4c" }, { sign: "book", awning: "#2f5d73", wood: "#6b3b32" }, { sign: "cup", awning: "#4b7a4f", wood: "#5b3a2a" }, { sign: "key", awning: "#c98a2e", wood: "#33485e" }]; let x = 0, i = 0; while (x < e.wide) { const w = 78 + r() * 46; if (i % 7 === 5) { tree(p, x + 26, y + 3, 100); tree(p, x + 70, y + 3, 84); x += 98; i++; continue; } house(p, x, w, 100 + r() * 76, { y: y + 3, wall: ["#a5735c", "#8f7f78", "#b08a6a", "#7d7486"][i % 4], roof: "#4d5668", kind: ["flat", "mansard", "flat", "step"][i % 4], shop: SHOP[i % 4], brick: i % 2 === 0, lit: 0.62 }); x += w; i++; } yard(p, 60, e.wide, "#6a6d7e"); const t0 = e.end - e.len * 0.23; flagsOver(p, t0, e.wide); crowdAlong(p, t0, e.wide, y); for (let j = 0; j < t0 / 74; j++) person(c, p.k, j * 74 + r() * 50, y + 6, 40 + r() * 6, { coat: COATS[j % 9], hair: HAIR[j % 6], skin: SKIN[j % 5], hat: j % 2 ? "#2c3040" : null }); },
    near(p, e) { const c = p.c, r = p.rand; surface(p, e.wide, e.at, e.end, ROADS.city); p.f("#8a8d9c"); c.fillRect(0, -ROAD - 2, e.wide, 5); lamps(p, 90, e.wide, e.end, 262); /* their light, long in the wet road */ if (p.L.lamps) for (let x = 90; x < e.wide; x += 262) if (clearOf(x, e.end)) { const g = c.createLinearGradient(0, -ROAD, 0, -20); g.addColorStop(0, "rgba(255,206,130,.4)"); g.addColorStop(1, "rgba(255,190,110,0)"); c.fillStyle = g; for (const [q, w] of [[-16, 32], [-6, 12]]) c.fillRect(x + q, -ROAD + 3, w, 88); } for (let i = 0; i < e.wide / 90; i++) { c.fillStyle = "rgba(170,190,230,.16)"; c.beginPath(); c.ellipse(r() * e.wide, -ROAD + 12 + r() * 72, 26 + r() * 36, 2.4 + r() * 3, 0, 0, TAU); c.fill(); } POSTS(p, e.X, -ROAD - 6); rope(p, e.X(0.76), e.wide); finish(p, e.end); },
    nearest() {},
  },
  snow: {
    name: "Snow", hours: ["morning", "night"], season: "winter", soft: 0.8, falls: "snow", dust: ["240,246,252"],
    far(p, e) { peaks(p, e.wide, 200, 176, Math.round(e.wide / 210), "#9fb2cf", "#ffffff", 0.7); },
    mid(p, e) { const c = p.c, r = p.rand, top = (x) => -186 - 26 * Math.sin(x / 130) - 10 * Math.sin(x / 41); ground(p, e.wide, top, ["#f0f5fa", "#e2ebf4", "#d6e2ee", "#cddbe9"]); p.f("#a9c8dc"); for (let i = 0; i < e.wide / 420; i++) { c.beginPath(); c.ellipse(210 + i * 420, -132, 120, 15, 0, 0, TAU); c.fill(); } for (let i = 0; i < e.wide / 10; i++) { const x = r() * e.wide, d = r(); if (Math.sin(x / 71) < -0.1) continue; pine(p, x, top(x) + 5 + d * 44, 28 + d * 32, "#4a7466"); } for (let i = 0; i < e.wide / 250; i++) { const x = 120 + i * 250 + r() * 60; c.save(); c.translate(x, top(x) + 30); c.scale(0.36, 0.36); chalet(p, -45, 0, 90, 84); c.restore(); } },
    front(p, e) { const c = p.c, r = p.rand, y = -ROAD - 10, t0 = e.end - e.len * 0.23; p.f("#dfe9f3"); c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= e.wide + 12; x += 12) c.lineTo(x, y - 12 - 12 * Math.sin(x / 70) - 5 * Math.sin(x / 23)); c.lineTo(e.wide, 0); c.fill(); for (let x = 10; x < t0 - 30; x += 84 + r() * 90) { pine(p, x, y + 4, 90 + r() * 78, r() < 0.5 ? "#3f6d5e" : "#4a7a68"); if (r() < 0.3) chalet(p, x + 40, y + 5, 74, 78); } yard(p, t0, e.wide, "#e3ebf3"); let i = 0; for (let x = t0; x < e.wide; x += 134 + r() * 24) chalet(p, x, y + 4, 94 + r() * 20, 94 + r() * 30, { k: ["#8f5836", "#a5503f", "#6f6a4a"][i++ % 3] }); for (let q = t0; q < e.wide; q += 150) strung(p, q, -ROAD - 90, q + 150, -ROAD - 90, 16, { n: 9 }); crowdAlong(p, t0, e.wide, y); },
    near(p, e) { const c = p.c, r = p.rand, y = -ROAD - 6; surface(p, e.wide, e.at, e.end, ROADS.snow); fence(p, 0, e.X(0.72), "#8a6446", 88); for (let x = 0; x < e.wide; x += 19) { p.f(r() < 0.5 ? "#f4f8fc" : "#e6eef6"); c.beginPath(); c.ellipse(x, y + 7, 17, 9 + r() * 6, 0, Math.PI, 0); c.fill(); } for (let i = 0; i < 8; i++) pine(p, e.X(-0.04 + i * 0.1), y + 4, 146 + r() * 76, i % 2 ? "#7fa497" : "#88aa9d"); { const x = e.X(0.12); p.f("#f7fafd"); for (const [dy, q] of [[15, 19], [41, 13.5], [59, 9]]) { c.beginPath(); c.arc(x, y - dy + 6, q, 0, TAU); c.fill(); } p.f("#2b2630"); for (const [a, b] of [[-3, 62], [3, 62], [0, 42], [0, 34]]) { c.beginPath(); c.arc(x + a, y - b + 6, 1.5, 0, TAU); c.fill(); } p.f("#d8762c"); poly(c, [[x, y - 54], [x + 12, y - 51], [x, y - 50]]); c.fill(); p.f("#c63a2c"); c.fillRect(x - 9, y - 46, 19, 4.4); } POSTS(p, e.X, y); lamps(p, e.X(0.77), e.wide, e.end); rope(p, e.X(0.76), e.wide); finish(p, e.end); },
    nearest(p, e) { const c = p.c, r = p.rand; for (let x = 0; x < e.wide; x += 44) { p.f(r() < 0.5 ? "#f7fafd" : "#e8f0f7"); c.beginPath(); c.ellipse(x, 4, 38, 11 + r() * 8, 0, Math.PI, 0); c.fill(); } },
  },
};
/* What falls: one picture a little larger than the stage, which the browser
   slides over it again and again. */
export function falling(c, kind, w, h, r) { if (kind === "rain") { c.strokeStyle = "rgba(200,216,244,.3)"; c.lineWidth = 1.1; c.beginPath(); for (let i = 0; i < (w * h) / 2600; i++) { const x = r() * w, y = r() * h, l = 13 + r() * 9; for (const d of [0, -h]) { c.moveTo(x, y + d); c.lineTo(x - l * 0.2, y + d + l); } } c.stroke(); } else for (let i = 0; i < (w * h) / 3400; i++) { const x = r() * w, y = r() * h, q = 0.9 + r() ** 2 * 2.6; c.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.45})`; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); } }
