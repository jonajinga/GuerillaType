/* The coast road of Typing Race: a day's drive in one text. It leaves a cape
   with a lighthouse, climbs through pines and over a stream, and comes down
   into a harbor town, where people stand at the rope. The land is as long as
   the text: each character is `STEP` units of road, so it slides past at the
   player's own speed and at no other.

   It knows nothing of the rules. The game tells it where both cars are and
   what happened (key, wrong, word), and it draws.

   PLANES, far to near: sky, mountains, sea with boats, capes, hills, and the
   road with all that stands along it. Each is painted once, when the text is
   known and before the count, and a frame only lays down the part in view.
   Drawn anew in each frame: the cars, dust, gulls, boats, people near the
   line, and what stands nearest the eye. */
import { house, pine, tree, lamp, strung, person, poly, shade } from "../../src/assets/js/games/scenery/kit.js";
import { faraway, lighthouse, church, windmill, BOATS, clockTower, bench, hands } from "../../src/assets/js/games/scenery/parts.js";
import { fern, tuft, rock, flower } from "../../src/assets/js/games/scenery/woods.js";
import { light, plane, sheet, skyOn, canvas, css, mix, mulberry32, TAU } from "./paint.js";
import { makeCar, RIVAL } from "./cars.js";
import { layRails, drawTrain } from "./train.js";

export const STEP = 25;
const TALL = 440, ROAD = 112, NEAR = 50, FAR = 91, SEA = 236;
const COATS = ["#8a3b34", "#2f5d73", "#6b4a7c", "#3f7050", "#b8863a", "#4a5168", "#a4553f", "#c9bfa8", "#77324a"], HAIR = ["#2a1f1c", "#4b3022", "#8a5a34", "#c39a5a", "#6e6a68", "#1c1a20"], SKIN = ["#e8bd98", "#c98f66", "#8d5a3c", "#5f3b28", "#d9a27c"];
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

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

function surface(p, wide, at, end) {
  const c = p.c, r = p.rand;
  /* the verge, the road in its light, its worn tracks and its line */
  const mixAt = (list, x) => { const e = at(x); let i = 0; while (i < list.length - 1 && e > list[i + 1][0]) i++; const a = list[i], b = list[Math.min(i + 1, list.length - 1)]; return mix(a[1], b[1], a === b ? 0 : smooth(a[0], b[0], e)); };
  const band = (list, y0, y1, step = 48) => { for (let x = 0; x < wide; x += step) { c.fillStyle = css(p.L.paint(mixAt(list, x))); c.fillRect(x, y0, step + 1, y1 - y0); } };
  band([[0, "#d6b98a"], [0.24, "#cbb184"], [0.34, "#7d8a52"], [0.64, "#7f8c55"], [0.72, "#b9a88e"], [1, "#b9a88e"]], -ROAD - 13, -ROAD + 2);
  band([[0, "#8f8580"], [0.28, "#8b827e"], [0.36, "#6f6e6c"], [0.62, "#737170"], [0.72, "#97867a"], [1, "#9c8a7c"]], -ROAD, -20);
  band([[0, "#c9ad7e"], [0.28, "#bfa87a"], [0.36, "#66794a"], [0.62, "#6b7d4c"], [0.72, "#a99a84"], [1, "#a99a84"]], -22, 4);
  for (const [y, h, a] of [[-104, 9, 0.12], [-84, 8, 0.12], [-61, 10, 0.12], [-37, 9, 0.12]]) { c.fillStyle = `rgba(255,240,214,${a})`; c.fillRect(0, y, wide, h); }
  c.fillStyle = "rgba(40,28,40,.2)"; c.fillRect(0, -ROAD, wide, 4); c.fillRect(0, -25, wide, 4);
  for (let i = 0; i < wide / 9; i++) { const x = r() * wide, y = -ROAD + 6 + r() * 84, q = 0.4 + ((y + ROAD) / 90) * 0.8; c.fillStyle = r() < 0.5 ? "rgba(255,244,224,.2)" : "rgba(38,28,38,.2)"; c.beginPath(); c.ellipse(x, y, (2 + r() * 7) * q, (0.6 + r()) * q, 0, 0, TAU); c.fill(); }
  c.strokeStyle = "rgba(40,30,40,.28)"; c.lineWidth = 1; for (let i = 0; i < wide / 260; i++) { let x = r() * wide, y = -ROAD + 8 + r() * 60; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 5; j++) { x += 8 + r() * 14; y += (r() - 0.4) * 9; c.lineTo(x, y); } c.stroke(); }
  /* cobbles in the town */
  for (let x = 0; x < wide; x += 15) { const e = at(x); if (e < 0.68) continue; const k = smooth(0.68, 0.74, e); for (let y = 0; y < 8; y++) { const yy = -ROAD + 7 + y * 11.4, w = 11 + y * 0.6; c.fillStyle = r() < 0.5 ? `rgba(255,238,210,${0.055 * k})` : `rgba(44,28,38,${0.06 * k})`; c.beginPath(); c.roundRect(x + (y % 2) * 7, yy, w, 8, 3); c.fill(); } }
  p.f("#f3e8cf"); for (let x = 20; x < wide; x += 92) if (Math.abs(x - end) > 80 && at(x) < 0.69) { poly(c, [[x, -73], [x + 44, -73], [x + 41, -69], [x - 3, -69]]); c.globalAlpha = 0.86; c.fill(); c.globalAlpha = 1; }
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
  const stop = end + 620; for (let q = X(0.72); q < stop; q += 236) { lamp(p, q, y + 6, 104); }
  p.s("#c9b088", 2.2); c.beginPath(); for (let q = X(0.73); q < stop; q += 118) { c.moveTo(q, y - 12); c.quadraticCurveTo(q + 59, y - 3, q + 118, y - 12); } c.stroke(); for (let q = X(0.73); q < stop; q += 118) { p.f("#c63a2c"); c.fillRect(q - 2, y - 17, 4, 24); }
  gateFar(c, p.k, end);
  /* the line, checked, across the road */
  for (let j = 0; j < 9; j++) for (let q = 0; q < 3; q++) { p.f((j + q) % 2 ? "#241f25" : "#f6eedd"); const y0 = -ROAD + 2 + j * 10, sk = (9 - j) * 1.4; poly(c, [[end + q * 11 + sk, y0], [end + q * 11 + 11 + sk, y0], [end + q * 11 + 9.6 + sk, y0 + 10], [end + q * 11 - 1.4 + sk, y0 + 10]]); c.fill(); }
}
/* The hour goes on as the road does: the land itself is darker the farther
   along it one is. */
function later(p, wide, lead, len) { const c = p.c, k = p.L.night ? "16,14,56" : "150,52,60", g = c.createLinearGradient(lead, 0, lead + len, 0); g.addColorStop(0, `rgba(${k},0)`); g.addColorStop(1, `rgba(${k},${p.L.night ? 0.16 : 0.13})`); c.globalCompositeOperation = "source-atop"; c.fillStyle = g; c.fillRect(0, -600, wide, 700); c.globalCompositeOperation = "source-over"; }
/* What stands nearest the eye, low, and quicker than the road. */
function nearest(p, wide, W, len) {
  const c = p.c, r = p.rand; for (let x = 10; x < wide; x += 70 + r() * 30) {
    const wild = (x / 1.35 - W * 0.3) / len, s = 14 + r() * 12; if (wild > 0.7) continue; const base = wild < 0.3 ? ["#8f9a56", "#a3a05c", "#768549"] : ["#47693f", "#577a46", "#3d5f3c"];
    for (let j = 0; j < 7; j++) { const a = (j - 3) * 4.4; p.f(base[j % 3]); c.beginPath(); c.moveTo(x + a - 2.6, 3); c.quadraticCurveTo(x + a * 1.3, -s * 0.6, x + a * 1.9, -s * (0.8 + ((j * 5) % 4) * 0.12)); c.quadraticCurveTo(x + a * 1.4 + 3, -s * 0.5, x + a + 2.6, 3); c.fill(); }
    if (r() < 0.36) { p.f(wild < 0.3 ? "#d8433b" : "#f1e6b0"); for (const [a, b] of [[-7, 1.1], [6, 1.25], [0, 0.95]]) { c.beginPath(); c.arc(x + a, -s * b, 3.2, 0, TAU); c.fill(); } }
  }
}
/* The town's fronts, across a wide quay from the road, with its people. The
   farther off they stand the slower they pass, and nothing in them flashes. */
function town(p, wide, end, len) {
  const c = p.c, r = p.rand, y = -ROAD - 12, stop = wide; let x = end - len * 0.24, i = 0; const t0 = x;
  p.f("#bfae94"); poly(c, [[t0 - 60, 0], [t0 - 8, y + 2], [wide, y + 2], [wide, 0]]); c.fill(); p.f("#d3c2a6"); poly(c, [[t0 - 20, y + 9], [t0 - 8, y + 2], [wide, y + 2], [wide, y + 9]]); c.fill();
  const WALL = ["#e6c79c", "#d9a081", "#e2cfa8", "#d3ae7c", "#dcb794", "#cb9078", "#cfc3a8"], ROOF = ["#b5533a", "#a94e3b", "#c06a42"], SHOP = [{ sign: "bread", awning: "#b8382f", wood: "#3d5a4c" }, { sign: "book", awning: "#2f5d73", wood: "#6b3b32" }, { sign: "cup", awning: "#4b7a4f", wood: "#5b3a2a" }, { sign: "key", awning: "#c98a2e", wood: "#33485e" }], gapAt = end + p.gap;
  while (x < stop) { const w = 74 + r() * 44; if (x + w > gapAt && x < gapAt + 190) { if (x < gapAt + 60) { clockTower(p, gapAt + 96, y + 2); hands(c, null, gapAt + 96, y + 2 - 180, 21); tree(p, gapAt + 18, y + 3, 116); tree(p, gapAt + 168, y + 3, 104); } x = gapAt + 196; continue; } const h = 104 + r() * 70; house(p, x, w, h, { y: y + 3, wall: WALL[i % 7], roof: ROOF[i % 3], kind: ["side", "gable", "side", "flat", "side", "gable"][i % 6], shop: i % 2 ? SHOP[(i >> 1) % 4] : null, shutter: i % 3 ? ["#a3ab98", "#a8a886", "#bd8a70"][i % 3] : null, flowers: i % 2 === 0, lit: 0.88 }); x += w + (r() < 0.25 ? 6 : 0); i++; }
  for (let q = t0 + 20; q < stop; q += 150) strung(p, q, y - 86, q + 150, y - 86, 16, { flags: true, n: 9 });
  const n = Math.round((stop - t0) / 21); for (let j = 0; j < n; j++) { const q = r(); person(c, p.k, t0 + 30 + ((j + r()) / n) * (stop - t0), y + 5 + q * 4, 42 + q * 7 - (q < 0.2 ? 14 : 0), { coat: COATS[Math.floor(r() * 9)], hair: HAIR[Math.floor(r() * 6)], skin: SKIN[Math.floor(r() * 5)], hat: r() < 0.24 ? ["#2c3040", "#a63a34", "#d9b04c", "#e9dcc0"][Math.floor(r() * 4)] : null, does: ["stands", "cheers", "points", "stands", "lifts"][Math.floor(r() * 5)], up: 0.4 + r() * 0.6, turn: -1, child: "#e0b040" }); }
}
/* The gate over the line: its far post stands in the plane, its near post
   and its cloth are drawn over the cars. */
const post = (g, k, px, y0, h) => { g.fillStyle = k("#8a5a34"); g.fillRect(px - 5, y0 - h, 10, h); g.fillStyle = k("#c08a55"); g.fillRect(px - 5, y0 - h, 3.4, h); for (let i = 0; i < 6; i++) { g.fillStyle = k(i % 2 ? "#f3e8cf" : "#c63a2c"); g.fillRect(px - 5.6, y0 - 12 - i * 13, 11.2, 7); } g.fillStyle = k("#d9b04c"); g.beginPath(); g.arc(px, y0 - h - 5, 7, 0, TAU); g.fill(); };
const gateFar = (g, k, x) => post(g, k, x + 44, -ROAD - 1, 176);
function gate(g, k, x, t, reduced) {
  /* The cloth hangs from the near post's top to the far one's. */
  const a = [x - 30, -262], b = [x + 44, -ROAD - 172], sway = reduced ? 0 : Math.sin(t * 1.6) * 2.4;
  const at = (q, m) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q + 5 * Math.sin(q * Math.PI) + m * (44 - q * 13) + (m ? Math.sin(q * 5 + t * 2) * (reduced ? 0 : 1.2) + sway * 0.3 : 0)];
  g.strokeStyle = k("#5b3a2a"); g.lineWidth = 4; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { g.fillStyle = k((i + j) % 2 ? "#241f25" : "#f6eedd"); g.beginPath(); g.moveTo(...at(i / 8, j / 4)); g.lineTo(...at((i + 1) / 8 + 0.004, j / 4)); g.lineTo(...at((i + 1) / 8 + 0.004, (j + 1) / 4)); g.lineTo(...at(i / 8, (j + 1) / 4)); g.fill(); }
  post(g, k, x - 30, -14, 250);
}

export function createRoad(host, { mode = "easy", chars = 160, hour = "gold", own, reduced = false, onEvent = () => {}, pair = null }) {
  const L = light(hour), k = (q) => css(L.paint(q)), len = chars * STEP;
  let w = 0, h = 0, res = 1, S = 1, W = 1, planes = null, sky = null, you, rival, boats = [], g = null, live, water, way, seaAt = -9, wayAt = -9;
  const r = mulberry32(chars * 7 + 3), at0 = 0.33;
  /* With `pair`, { paints, other }, two people drive: `own` and `other`, each
     in a car of their own paint, and a train on the shore keeps an even pace.
     Neither is the one the sight follows; it holds both. */
  const fresh = () => ({ u: 0, v: 0, tilt: 0, hop: 0, hopV: 0, slip: 0, key: 0, finger: 0, glad: 0, roll: 0, home: 0 });
  const two = pair ? [fresh(), fresh()] : null, smoke = []; let train = 0, trainV = 0, rail = null, puffAt = 0;
  /* where each car is, in units along the road */
  const st = { t: 0, you: 0, want: 0, v: 0, rv: 0, rival: 0, tilt: 0, hop: 0, hopV: 0, slip: 0, key: 0, finger: 0, clean: 0, glad: 0, sad: 0, over: 0, cam: 0, ahead: 0, roll: 0, rroll: 0 };
  const dust = [], bits = [], gulls = [];

  function resize(width, height, dpr = 1) {
    if (planes && width === w && height === h) return;
    w = width; h = height; res = Math.min(dpr, w < 600 ? 2 : 1.6); S = Math.max(0.6, h / TALL); W = w / S;
    const lead = W * at0, end = lead + len, wide = len + W + 460, X = (e) => lead + e * len, at = (x) => (x - lead) / len, opt = { u: S, res, L };
    host.replaceChildren(); sky = sheet(host, w, h, 1, false); const sg = sky.g; skyOn(sg, L, w, h, { sun: [w * 0.2, h - (SEA + 34) * S, 15 * Math.max(0.8, S)], horizon: h - SEA * S, clouds: 6 });
    const farWide = (f) => W + (len + 460) * f + 40;
    planes = {
      capes: plane({ ...opt, wide: farWide(0.1), tall: 440, far: 0.36, seed: 8, paint: (p) => { p.c.save(); p.c.beginPath(); p.c.rect(0, -500, 9999, 500 - SEA + 0.5); p.c.clip(); mountains({ ...p, f: (q) => { p.c.fillStyle = css(L.paint(q, 0.62)); } }, farWide(0.1)); p.c.restore(); capes(p, farWide(0.1), W); } }),
      hills: plane({ ...opt, wide: farWide(0.22), tall: 480, far: 0.2, seed: 11, blur: 16, paint: (p) => { const wideT = farWide(0.22); backHills(p, wideT, len * 0.22, W); later(p, wideT, lead, len * 0.22); } }),
      /* Evening comes to the town first: its windows are lit. */
      town: plane({ ...opt, L: { ...L, lamps: Math.max(0.85, L.lamps) }, wide: farWide(0.55), tall: 440, far: 0.16, seed: 31, blur: 30, paint: (p) => { p.gap = W * 0.02 - 160; town(p, farWide(0.55), lead + len * 0.55, len * 0.55); later(p, farWide(0.55), lead, len * 0.55); } }),
      near: plane({ ...opt, wide, tall: 440, seed: 21, blur: 40, paint: (p) => { surface(p, wide, at, end); along(p, wide, at, X, end); later(p, wide, lead, len); } }),
    };
    const grass = farWide(1.35); planes.grass = plane({ ...opt, wide: grass, tall: 40, seed: 41, paint: (p) => nearest(p, grass, W, len) });
    if (pair) planes.rails = plane({ ...opt, wide, tall: 176, far: 0.06, seed: 51, blur: 40, paint: (p) => { layRails(p, wide, at); later(p, wide, lead, len); } });
    water = sheet(host, w, (SEA + 2) * S, Math.min(res, 1.25)); for (const q of ["capes", "hills", "town"]) host.append(planes[q].el);
    if (pair) { host.append(planes.rails.el); rail = sheet(host, w, 262 * S, Math.min(res, 1.5)); } for (const q of ["near", "grass"]) host.append(planes[q].el);
    live = sheet(host, w, Math.min(h, 198 * S), res); live.low = true; g = live.g; host.insertBefore(planes.grass.el, null); way = sheet(host, w, h, 1); way.cv.style.height = 56 * S + "px"; way.cv.style.bottom = "auto"; way.cv.style.top = 0; way.cv.height = Math.round(56 * S * res); way.cv.width = Math.round(w * res); seaAt = wayAt = -9;
    boats = [{ x: W * 0.36, y: -SEA + 46, s: 0.42, go: 5, kind: "sail" }, { x: W * 0.9, y: -SEA + 20, s: 0.24, go: -3, kind: "trawler" }, { x: W * 1.25, y: -SEA + 58, s: 0.5, go: 4, kind: "sail" }, { x: W * 0.1, y: -SEA + 14, s: 0.18, go: 3, kind: "sail" }];
    you = makeCar("own", { L, k: S * res * 1.05, own, paint: pair && pair.paints[0] }); rival = pair ? makeCar("own", { L, k: S * res, own: pair.other, paint: pair.paints[1] }) : makeCar(RIVAL[mode] || "toad", { L, k: S * res });
    folk = Array.from({ length: 16 }, (_, i) => ({ x: len - 190 + i * 30 + r() * 16, o: { coat: COATS[Math.floor(r() * 9)], hair: HAIR[Math.floor(r() * 6)], skin: SKIN[Math.floor(r() * 5)], hat: r() < 0.3 ? "#d9b04c" : null, does: r() < 0.75 ? "cheers" : "lifts", turn: -1 }, s: 50 + r() * 9, at: r() * 6, up: 0 }));
    draw();
  }
  let folk = [];

  const puff = (x, y, n, col, v = 1) => { if (reduced) return; for (let i = 0; i < n && dust.length < 70; i++) dust.push({ x: x + (Math.random() - 0.5) * 14, y: y + (Math.random() - 0.5) * 4, vx: -(24 + Math.random() * 50) * v + st.v * 0.3, vy: -(6 + Math.random() * 22), r: 3 + Math.random() * 5, t: 0, l: 0.5 + Math.random() * 0.5, c: col }); };
  const ground = () => { const e = st.you / len; return e < 0.3 ? "236,214,176" : e < 0.68 ? "196,190,168" : "214,198,178"; };

  const ev = {
    key(i) { st.key = 0.09; st.finger = i % 5; if (i % 2 === 0) puff(st.you - 56, -NEAR - 2, 1, ground()); },
    word(clean) { st.hopV = Math.max(st.hopV, 46); puff(st.you - 60, -NEAR - 14, 2, L.night ? "150,146,170" : "222,218,214", 0.7); st.clean = clean ? st.clean + 1 : 0; if (st.clean && st.clean % 4 === 0 && gulls.length < 4) gulls.push({ x: -150, y: -290 - Math.random() * 30, i: gulls.length, at: Math.random() * 6, off: 0 }); },
    wrong() { st.slip = 1; st.clean = 0; puff(st.you - 44, -NEAR, 7, ground(), 1.5); for (const b of gulls) b.off = 1; },
    win() { st.over = 1; st.glad = 1; st.wonAt = st.t; if (!reduced) for (let i = 0; i < 90; i++) bits.push({ x: len + (Math.random() - 0.5) * 420, y: -250 - Math.random() * 90, vx: (Math.random() - 0.5) * 60, vy: 20 + Math.random() * 60, a: Math.random() * 6, k: ["#d8433b", "#f2b33d", "#3f8f86", "#f3e8d2", "#4c6fb5"][i % 5], t: -Math.random() * 0.5 }); },
    lose() { st.over = 2; st.sad = 1; },
  };

  /* Two drivers. Each says what happened to its own car, 0 or 1. */
  const both = !pair ? null : {
    key(i, n) { const o = two[i]; o.key = 0.09; o.finger = n % 5; puff(o.u - 56, i ? -FAR : -NEAR - 2, 1, ground()); },
    word(i) { const o = two[i]; o.hopV = Math.max(o.hopV, 46); puff(o.u - 60, (i ? -FAR : -NEAR) - 14, 2, "222,218,214", 0.7); },
    wrong(i) { two[i].slip = 1; puff(two[i].u - 44, i ? -FAR : -NEAR, 7, ground(), 1.5); },
    home(i, place) { const o = two[i]; o.home = place; o.glad = 1; if (!reduced) for (let j = 0; j < (place === 1 ? 90 : 50); j++) bits.push({ x: len + (Math.random() - 0.5) * 420, y: -250 - Math.random() * 90, vx: (Math.random() - 0.5) * 60, vy: 20 + Math.random() * 60, a: Math.random() * 6, k: ["#d8433b", "#f2b33d", "#3f8f86", "#f3e8d2", "#4c6fb5"][j % 5], t: -Math.random() * 0.5 }); },
    close() { st.over = 1; },
    reset() { two.forEach((o, i) => { two[i] = Object.assign(o, fresh()); }); train = trainV = 0; dust.length = bits.length = smoke.length = 0; Object.assign(st, { over: 0, cam: 0, you: 0, rival: 0, near: 0 }); },
  };
  function stepPair(dt, { cars, train: tr }) {
    st.t += dt;
    two.forEach((o, i) => {
      /* Home, the first car stops farther on, so that both can be seen. */
      const want = o.home ? len + (o.home === 1 ? 196 : 70) : cars[i] * len, was = o.u; o.u += (want - o.u) * (1 - Math.exp(-dt * (o.home ? 2.4 : 3.4)));
      const v = dt > 0 ? (o.u - was) / dt : 0, dv = v - o.v; o.v += dv * Math.min(1, dt * 9); o.roll += o.u - was + (o.slip > 0.4 ? dt * 260 : 0); o.key -= dt; o.slip = Math.max(0, o.slip - dt * 3.2);
      o.hop += o.hopV * dt; o.hopV -= 520 * dt; if (o.hop < 0) { o.hop = 0; o.hopV = 0; }
      o.tilt += (Math.max(-1, Math.min(1, dv / 420)) * -0.05 + (reduced ? 0 : Math.sin(st.t * 34 + i) * 0.03 * o.slip) - o.tilt) * Math.min(1, dt * 16);
    });
    const was = train; train = tr * len; trainV += ((dt > 0 ? (train - was) / dt : 0) - trainV) * Math.min(1, dt * 6);
    if (trainV > 6 && !reduced && st.t > puffAt) { puffAt = st.t + 0.16; smoke.push({ x: train - 18, y: -210, t: 0, a: Math.random() * 6 }); } for (const s of smoke) { s.t += dt; s.y -= dt * 20; s.x += dt * 26; } while (smoke.length && smoke[0].t > 2.2) smoke.shift();
    st.you = Math.max(two[0].u, two[1].u); st.rival = Math.min(two[0].u, two[1].u); st.v = Math.max(two[0].v, two[1].v);
    const gap = st.you - st.rival, aim = st.over ? len + 130 - W * 0.17 : st.you - Math.min(gap, W * 0.4); st.cam += (Math.max(0, aim) - st.cam) * Math.min(1, dt * (st.over ? 2.4 : 5));
    if (reduced && !st.over) { const span = W * 0.4; st.cam = Math.max(0, Math.floor(Math.min(st.you, len) / span) * span - W * 0.1); }
    fly(dt); st.near = Math.max(0, 1 - Math.abs(len - st.you) / 700); for (const f of folk) f.up += ((st.near > 0.12 ? 1 : 0.1) - f.up) * Math.min(1, dt * 4);
  }
  const railway = (c, from) => drawTrain(c, k, W * at0 - from + train, { v: trainV, roll: train, t: st.t, night: L.night, W, smoke: smoke.map((s) => ({ ...s, x: s.x + W * at0 - from })) });
  function fly(dt) {
    for (const p of dust) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy *= 1 - dt * 2; p.r += dt * 13; } while (dust.length && dust[0].t > dust[0].l) dust.shift();
    for (const p of bits) { p.t += dt; if (p.t < 0) continue; p.x += (p.vx + Math.sin(st.t * 3 + p.a) * 26) * dt; p.y = Math.min(-24, p.y + p.vy * dt); p.a += dt * 4; }
  }

  /* They wait on the grid one ahead of the other, so that both are seen, and
     the start takes the difference away within the first eighth of the road. */
  const grid = (u) => 1 - smooth(0, 0.125, u / len);

  function step(dt, now) {
    if (pair) return stepPair(dt, now); const { you: n, rival: m } = now;
    st.t += dt; const wide = 1 - Math.exp(-dt * 7);
    let want = n * STEP; if (st.over) want = st.over === 1 ? len + 118 : Math.min(len - 90, n * STEP + 40);
    const was = st.you; st.you += (want - st.you) * (st.over ? 1 - Math.exp(-dt * 2.6) : wide); const v = dt > 0 ? (st.you - was) / dt : 0; st.v += (v - st.v) * Math.min(1, dt * 9);
    const gone = m * STEP + (st.over === 2 || m >= chars ? 104 : 0), wasR = st.rival; st.rival += (gone - st.rival) * (m >= chars ? 1 - Math.exp(-dt * 3) : 1 - Math.exp(-dt * 12)); st.rv += ((dt > 0 ? (st.rival - wasR) / dt : 0) - st.rv) * Math.min(1, dt * 9);
    st.roll += st.you - was + (st.slip > 0.4 ? dt * 260 : 0); st.rroll += st.rival - wasR; st.key -= dt; st.slip = Math.max(0, st.slip - dt * 3.2);
    st.hop += st.hopV * dt; st.hopV -= 520 * dt; if (st.hop < 0) { st.hop = 0; st.hopV = 0; }
    st.tilt += ((Math.max(-1, Math.min(1, (v - st.v) / 420)) * -0.035 + (reduced ? 0 : Math.sin(st.t * 34) * 0.03 * st.slip)) - st.tilt) * Math.min(1, dt * 16);
    /* The sight runs a little ahead of a fast car, and rests on the line. */
    const lead = st.over ? 0 : Math.min(60, st.v * 0.12); st.ahead += (lead - st.ahead) * Math.min(1, dt * 2); const aim = st.over ? len + (st.over === 1 ? 80 : 60) - W * 0.17 : st.you - st.ahead * 0.4; st.cam += (aim - st.cam) * (st.over ? Math.min(1, dt * 2.4) : 1);
    /* With less motion the land stands still: the car drives across a view,
       and at its edge the next view takes its place. */
    if (reduced) { const span = W * 0.56, page = Math.floor(Math.min(st.you, len) / span); st.cam = page * span + W * (at0 - 0.14); }
    fly(dt);
    for (let i = gulls.length - 1; i >= 0; i--) { const b = gulls[i]; if (b.off) { b.off += dt * 2.4; b.y -= dt * 150; b.x -= dt * 80; if (b.off > 3.5) gulls.splice(i, 1); } else { b.x += (-24 + b.i * 44 - b.x) * Math.min(1, dt * 1.4); b.y += (-236 - (b.i % 2) * 26 - b.y) * Math.min(1, dt * 1.6); } }
    const near = Math.max(0, 1 - Math.abs(len - Math.max(st.you, st.rival)) / 700); for (const f of folk) f.up += ((near > 0.12 ? 1 : 0.1) - f.up) * Math.min(1, dt * 4);
    if (!st.over) { const d = Math.sign(st.you - st.rival); if (Math.abs(st.you - st.rival) > 24 && d !== st.side) { if (st.side) onEvent(d > 0 ? "pass" : "passed"); st.side = d; } }
    st.near = near;
    /* From about 55 wpm the land begins to blur, and by 75 it has. */
    st.haste = reduced ? 0 : smooth(108, 152, st.v); if (planes) for (const q of ["near", "town", "hills"]) planes[q].soft(st.haste);
  }

  function sea(g, from) {
    const top = -SEA, gr = g.createLinearGradient(0, top, 0, -ROAD); gr.addColorStop(0, css(mix(L.sky[2], L.paint("#5b9db0"), 0.42))); gr.addColorStop(0.4, k("#3f8da0")); gr.addColorStop(1, k("#2a6d86")); g.fillStyle = gr; g.fillRect(0, top, W, SEA - ROAD + 4);
    const t = reduced ? 0 : st.t, sx = W * 0.2; g.lineCap = "round"; g.strokeStyle = L.night ? "rgba(255,190,150,.75)" : "rgba(255,244,206,.9)";
    for (let i = 0; i < 24; i++) { const e = i / 24, l = (2 + e * 22) * (0.35 + 0.65 * Math.abs(Math.sin(t * 1.1 + i * 2.3))); g.globalAlpha = 0.8 * (1 - e * 0.75); g.lineWidth = 0.8 + e * 1.5; const y = top + 2 + e * 100, x = sx + Math.sin(i * 5.1) * (4 + e * 26); g.beginPath(); g.moveTo(x - l, y); g.lineTo(x + l, y); g.stroke(); }
    g.globalAlpha = 1; g.strokeStyle = "rgba(255,255,255,.26)"; g.lineWidth = 1.1; g.beginPath(); for (let i = 0; i < 34; i++) { const e = ((i * 0.618) % 1) ** 1.4, y = top + 5 + e * 112, x = ((((i * 0.377) % 1) * W * 1.2 - from * (0.03 + e * 0.12)) % (W * 1.2) + W * 1.2) % (W * 1.2) - W * 0.1 + Math.sin(t * 0.6 + i) * 6, l = 4 + e * 22; g.moveTo(x - l, y); g.quadraticCurveTo(x, y - 1.6, x + l, y); } g.stroke();
    for (const b of boats) { const x = b.x + t * b.go - from * 0.09 * (0.6 + b.s), y = b.y + Math.sin(t * 0.9 + b.x) * 1.2; if (x < -40 || x > W + 40) continue; g.save(); g.translate(x, y); g.rotate(Math.sin(t * 0.8 + b.x) * 0.025); g.scale(b.go < 0 ? -b.s : b.s, b.s); g.fillStyle = "rgba(6,30,44,.3)"; g.beginPath(); g.ellipse(0, 8, 46, 4, 0, 0, TAU); g.fill(); BOATS[b.kind](g, k, b, L.lamps > 0.4); g.restore(); }
  }
  function gull(x, y, s, f) { g.strokeStyle = L.night ? "#d9d3e2" : "#ffffff"; g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 3.4 * s; g.beginPath(); g.moveTo(x - 17 * s, y - f * 9 * s); g.quadraticCurveTo(x - 8 * s, y - 7 * s + f * 2, x, y); g.quadraticCurveTo(x + 8 * s, y - 7 * s + f * 2, x + 17 * s, y - f * 9 * s); g.stroke(); g.fillStyle = g.strokeStyle; g.beginPath(); g.ellipse(x + 2 * s, y + s, 8 * s, 3.2 * s, 0.1, 0, TAU); g.fill(); g.strokeStyle = "#4b4a55"; g.lineWidth = 2.4 * s; g.beginPath(); g.moveTo(x - 17 * s, y - f * 9 * s); g.lineTo(x - 13 * s, y - f * 8 * s - 2 * s); g.moveTo(x + 17 * s, y - f * 9 * s); g.lineTo(x + 13 * s, y - f * 8 * s - 2 * s); g.stroke(); g.fillStyle = "#f2b33d"; g.fillRect(x + 9 * s, y, 4 * s, 1.8 * s); }

  const units = (q) => { q.g.setTransform(1, 0, 0, 1, 0, 0); q.g.clearRect(0, 0, q.cv.width, q.cv.height); q.g.setTransform(S * q.res, 0, 0, S * q.res, 0, q.cv.height); return q.g; };
  const FACTORS = { capes: 0.1, hills: 0.22, town: 0.55, near: 1, grass: 1.35 };
  function draw() {
    if (!planes) return; const from = st.cam;
    for (const q in FACTORS) planes[q].place(Math.max(0, from * FACTORS[q]), W); if (pair) { planes.rails.place(from, W); railway(units(rail), from); }
    if (Math.abs(st.t - seaAt) > 0.08) { seaAt = st.t; if (from < len * 0.6) sea(units(water), from); }
    /* The cars need the foot of the stage alone; the gulls, the gate, and the
       paper that falls at the end need more of it. */
    const low = !gulls.length && !st.over && !(two && (two[0].home || two[1].home)) && from < len - W * 1.1; if (low !== live.low) { live.low = low; const up = Math.min(h, (low ? 198 : 300) * S); live.cv.height = Math.round(up * res); live.cv.style.height = up + "px"; }
    cars(units(live), from); if (Math.abs(st.t - wayAt) > 0.1) { wayAt = st.t; way.cv.style.display = st.over ? "none" : ""; if (!st.over) strip(); }
  }
  /* All of it on one canvas: for the photograph, and for the checks. */
  function whole(from = st.cam, k0 = 1) {
    const out = canvas(w * k0, h * k0), c = out.getContext("2d"); c.drawImage(sky.cv, 0, 0, out.width, out.height); c.setTransform(S * k0, 0, 0, S * k0, 0, h * k0); const lay = (q) => (st.skip || "").includes(q) || planes[q].draw(c, from * FACTORS[q], W);
    sea(c, from); lay("capes"); lay("hills"); lay("town"); if (pair) { planes.rails.draw(c, from, W); railway(c, from); } lay("near"); cars(c, from); lay("grass"); return out;
  }
  function cars(to, from) {
    g = to; const X0 = W * at0 - from, endX = X0 + len;   // a car at u stands at X0 + u
    if (endX < W + 260 && endX > -300) for (const f of folk) { const x = X0 + f.x, hop = reduced ? 0 : Math.abs(Math.sin(st.t * 5 + f.at)) * 5 * f.up * (st.near || 0); if (x > -30 && x < W + 30) person(g, k, x, -ROAD + 1 - hop, f.s, { ...f.o, up: f.up * (reduced ? 0.8 : 0.75 + 0.25 * Math.sin(st.t * 6 + f.at)) }); }
    if (!reduced && !live.low) for (let i = 0; i < 3; i++) { const x = ((i * 297 + st.t * (13 + i * 3) - from * 0.2) % (W + 200) + W + 200) % (W + 200) - 100; gull(x, -272 - (i * 37) % 24, 0.34, Math.sin(st.t * 5 + i * 2)); }
    if (pair) {
      const act = (i, y, s) => { const o = two[i], p = i ? rival : you, slide = o.slip * 4; p.draw(g, X0 + o.u + (i ? 1 : -1) * 38 * grid(o.u), y + slide, s, { t: st.t + i * 3, v: o.v, roll: o.roll, hop: o.hop + (reduced ? 0 : Math.abs(Math.sin(st.t * (15 - i * 2))) * 0.8 * Math.min(1, o.v / 90)), tilt: o.tilt, lean: 0, glad: o.glad, struck: o.slip, key: o.key, finger: o.finger }); };
      act(1, -FAR, 0.94); dusty(X0); act(0, -NEAR, 1.06); if (endX < W + 260) gate(g, k, endX, st.t, reduced); paper(X0); return;
    }
    /* the rival on the far side, then dust, then the player */
    const rx = X0 + st.rival, gap = st.rival - st.you; if (rx > -140 && rx < W + 260) rival.draw(g, rx, -FAR, 0.94, { t: st.t + 3, v: st.rv, roll: st.rroll, hop: reduced ? 0 : Math.abs(Math.sin(st.t * 13)) * 0.7 * Math.min(1, st.rv / 90), tilt: 0, lean: 0, glad: st.over === 2 ? 1 : 0, look: Math.abs(gap) < 170 && gap > 0 ? -0.6 : 0 });
    dusty(X0);
    you.draw(g, X0 + st.you, -NEAR + st.slip * 4, 1.06, { t: st.t, v: st.v, roll: st.roll, hop: st.hop + (reduced ? 0 : Math.abs(Math.sin(st.t * 15)) * 0.8 * Math.min(1, st.v / 90)), tilt: st.tilt, lean: st.sad * 0.12, glad: st.glad, struck: st.slip, key: st.key, finger: st.finger });
    for (const b of gulls) gull(X0 + st.you + b.x, b.y + (reduced ? 0 : Math.sin(st.t * 2 + b.at) * 5), 0.95, reduced ? 0.3 : Math.sin(st.t * 9 + b.at));
    if (endX < W + 260) gate(g, k, endX, st.t, reduced);
    paper(X0);
  }
  function dusty(X0) { for (const p of dust) { const a = 1 - p.t / p.l; g.fillStyle = `rgba(${p.c},${0.42 * a * (L.night ? 0.5 : 1)})`; g.beginPath(); g.ellipse(X0 + p.x, p.y, p.r * 1.3, p.r * 0.8, 0, 0, TAU); g.fill(); } }
  function paper(X0) { for (const p of bits) if (p.t > 0) { g.save(); g.translate(X0 + p.x, p.y); g.rotate(p.a); g.fillStyle = k(p.k); g.fillRect(-4, -2.6 * Math.abs(Math.cos(p.a * 1.7)) - 0.5, 8, 5.2 * Math.abs(Math.cos(p.a * 1.7)) + 1); g.restore(); } }
  /* The whole way, small, with both cars on it. */
  function strip() {
    const g = units({ ...way, res }), m = 14, top = -46, x0 = m + 34, x1 = W - m - 34, y = top + 25; g.fillStyle = "rgba(250,242,226,.93)"; g.beginPath(); g.roundRect(m, top, W - m * 2, 42, 21); g.fill();
    g.strokeStyle = "#2a2430"; g.lineWidth = 2; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); for (const q of [0.25, 0.5, 0.75]) { g.moveTo(x0 + (x1 - x0) * q, y - 4); g.lineTo(x0 + (x1 - x0) * q, y + 4); } g.stroke();
    for (let i = 0; i < 2; i++) for (let j = 0; j < 5; j++) { g.fillStyle = (i + j) % 2 ? "#f6eedd" : "#141218"; g.fillRect(x1 + i * 4, y - 10 + j * 4, 4, 4); }
    const put = (car, q, yy, z, o) => car.draw(way.g, x0 + (x1 - x0) * Math.min(1, q / len), yy, z, { t: 0, v: 200, roll: 0, plain: true, ...o }); if (pair) { way.g.save(); way.g.translate(x0 + (x1 - x0) * Math.min(1, train / len), y + 6); way.g.scale(0.2, 0.2); drawTrain(way.g, k, 0, { v: 0, roll: 0, t: 0, W: 0, small: true }); way.g.restore(); put(rival, two[1].u, y + 13, 0.23, {}); put(you, two[0].u, y - 1, 0.23, {}); return; }
    put(rival, st.rival, y + 13, 0.23, {}); put(you, st.you, y - 1, 0.23, {});
  }
  return {
    resize, step, draw, ...(both || ev), state: st, two, whole, get size() { return { w, h, S, W, res }; }, L,
    /* The photograph: the line, as it is at this moment. */
    photo() { for (const q of ["near", "town", "hills"]) planes[q].soft(0); const all = whole(len + 30 - W * (0.52 - at0), Math.max(1, 640 / w)), sw = Math.min(all.width, all.height * 1.3), sh = (sw * 500) / 760, out = canvas(760, 500); out.getContext("2d").drawImage(all, (all.width - sw) / 2, all.height * 0.98 - sh, sw, sh, 0, 0, 760, 500); g = live.g; return out; },
  };
}
