/* The painter's kit for the Fireworks game's ground: houses, towers, trees,
   lamps, and people, drawn from a few numbers each, so that a place is a
   list of parts (places.js) and a new one is more of the same.

   Every part takes `p`, the painter: p.c the canvas, p.f(paint) to fill and
   p.s(paint, width) to stroke in the light of the moment, p.glow(x, y, r)
   for a lamp's halo, p.rand for chance, p.L the light. y is 0 at the ground
   of its plane and up is less than 0. A part is painted twice, in the hour's
   light and bare, so it draws nothing that only one of them would have
   except through p.lamp (a thing that shines by itself). */
const TAU = Math.PI * 2;
export const poly = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
export const box = (c, x, y, w, h) => { c.beginPath(); c.rect(x, y, w, h); };
const arch = (c, x, y, w, h) => { c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); };
const shade = (h, k) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) * k); return "#" + v.map((n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0")).join(""); };

/* A window: frame, panes, a sill; lit, somebody may stand in it. */
export function pane(p, x, y, w, h, { lit = p.rand() < 0.55, round = false, frame = "#efe3cc", shutter = null, who = lit && p.rand() < 0.3, box: flowers = false } = {}) {
  const c = p.c;
  if (shutter) { p.f(shutter); c.fillRect(x - w * 0.52, y, w * 0.42, h); c.fillRect(x + w * 1.1, y, w * 0.42, h); p.f(shade(shutter, 0.75)); for (let i = 1; i < 5; i++) { c.fillRect(x - w * 0.48, y + (h * i) / 5, w * 0.34, 1); c.fillRect(x + w * 1.14, y + (h * i) / 5, w * 0.34, 1); } }
  const shape = (q) => (round ? arch(c, x - q, y - q, w + q * 2, h + q * 2) : box(c, x - q, y - q, w + q * 2, h + q * 2));
  p.f(frame); shape(1.6); c.fill();
  shape(0); p.f("#2a3346"); c.fill();
  if (lit) p.lamp((k) => {
    c.save(); shape(0); c.clip();
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, `rgba(255,${206 + p.rand() * 26},130,${k})`); g.addColorStop(1, `rgba(247,164,74,${k})`);
    c.fillStyle = g; c.fillRect(x, y, w, h);
    if (who) { const px = x + w * (0.3 + p.rand() * 0.4); c.fillStyle = `rgba(52,30,30,${0.85 * k})`; c.beginPath(); c.arc(px, y + h * 0.56, w * 0.15, 0, TAU); c.fill(); c.beginPath(); c.ellipse(px, y + h * 1.04, w * 0.29, h * 0.36, 0, 0, TAU); c.fill(); }
    c.restore();
    p.glow(x + w / 2, y + h / 2, Math.max(w, h) * 1.7, 0.2);
  });
  p.f(frame); c.fillRect(x + w / 2 - 0.6, y, 1.2, h); c.fillRect(x, y + h * 0.42, w, 1.2);
  p.f(shade(frame, 0.8)); c.fillRect(x - 3, y + h + 1.4, w + 6, 2.4);
  if (p.L.snow) { p.f("#f4f8fb"); c.fillRect(x - 3, y + h - 0.6, w + 6, 2.2); }
  if (flowers) { for (let i = 0; i < 5; i++) { p.f(["#d8433b", "#f2b33d", "#e67aa0"][i % 3]); c.beginPath(); c.arc(x - 1 + (i * (w + 2)) / 4, y + h + 0.4, 2, 0, TAU); c.fill(); } p.f("#4b7a3f"); c.fillRect(x - 3, y + h + 1.6, w + 6, 3); }
}
const snowline = (p, pts, t = 4) => { if (!p.L.snow) return; const c = p.c; p.s("#f4f8fb", t); c.lineJoin = "round"; c.lineCap = "round"; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y - t * 0.3) : c.moveTo(x, y - t * 0.3))); c.stroke(); };

/* A roof over x, y (the eaves), w wide. Tiles are a few courses of short
   marks; the side toward the moon is lighter. */
const ROOFS = {
  gable(p, x, y, w, k, h = w * 0.62) { const c = p.c; p.f(p.wall); poly(c, [[x, y + 1], [x + w / 2, y - h], [x + w, y + 1]]); c.fill(); p.s(k, 6); c.lineJoin = "miter"; c.beginPath(); c.moveTo(x - 5, y + 3); c.lineTo(x + w / 2, y - h); c.lineTo(x + w + 5, y + 3); c.stroke(); p.s(shade(k, 1.35), 1.8); c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + w / 2, y - h - 3); c.stroke(); snowline(p, [[x - 5, y], [x + w / 2, y - h - 2], [x + w + 5, y]]); pane(p, x + w / 2 - w * 0.07, y - h * 0.52, w * 0.14, w * 0.18, { round: true }); return h; },
  side(p, x, y, w, k, h = Math.min(w * 0.42, 58)) { const c = p.c, i = h * 0.42; p.f(k); poly(c, [[x - 5, y], [x + i, y - h], [x + w - i, y - h], [x + w + 5, y]]); c.fill(); p.f(shade(k, 1.22)); poly(c, [[x - 5, y], [x + i, y - h], [x + w * 0.42, y - h], [x + w * 0.36, y]]); c.fill(); tiles(p, x + i, y - h, w - i * 2, h, k); p.f(shade(k, 0.62)); c.fillRect(x - 6, y - 1, w + 12, 3); p.f(shade(k, 1.4)); c.fillRect(x + i, y - h - 1.6, w - i * 2, 3); if (p.L.snow) { p.f("#f4f8fb"); poly(c, [[x + i * 0.45, y - h * 0.55], [x + i, y - h - 2], [x + w - i, y - h - 2], [x + w - i * 0.55, y - h * 0.62], [x + w * 0.6, y - h * 0.42], [x + w * 0.34, y - h * 0.6]]); c.fill(); } return h; },
  step(p, x, y, w, k) { const c = p.c, n = 5, h = w * 0.72; p.f(p.wall); const pts = [[x, y + 1]]; for (let i = 0; i < n; i++) { pts.push([x + (i * w) / (n * 2), y - (h * (i + 0.55)) / n]); pts.push([x + ((i + 1) * w) / (n * 2), y - (h * (i + 0.55)) / n]); } for (let i = n - 1; i >= 0; i--) { pts.push([x + w - ((i + 1) * w) / (n * 2), y - (h * (i + 0.55)) / n]); pts.push([x + w - (i * w) / (n * 2), y - (h * (i + 0.55)) / n]); } pts.push([x + w, y + 1]); poly(c, pts); c.fill(); p.f(shade(p.wall, 1.3)); for (let i = 0; i < n; i++) { const yy = y - (h * (i + 0.55)) / n; c.fillRect(x + (i * w) / (n * 2) - 1, yy - 2, w / (n * 2) + 2, 3); c.fillRect(x + w - ((i + 1) * w) / (n * 2) - 1, yy - 2, w / (n * 2) + 2, 3); if (p.L.snow) { const s = p.c.fillStyle; p.f("#f4f8fb"); c.fillRect(x + (i * w) / (n * 2) - 1, yy - 5, w / (n * 2) + 2, 3.4); c.fillRect(x + w - ((i + 1) * w) / (n * 2) - 1, yy - 5, w / (n * 2) + 2, 3.4); c.fillStyle = s; } } pane(p, x + w / 2 - w * 0.09, y - h * 0.5, w * 0.18, w * 0.24, { round: true }); return h * 0.92; },
  mansard(p, x, y, w, k) { const c = p.c, h = Math.min(66, w * 0.52), i = w * 0.09; p.f(k); poly(c, [[x - 4, y], [x + i, y - h], [x + w - i, y - h], [x + w + 4, y]]); c.fill(); tiles(p, x + i, y - h, w - i * 2, h, k); p.f(shade(k, 1.4)); c.fillRect(x + i - 2, y - h - 3, w - i * 2 + 4, 4); p.f("#d9cdb8"); c.fillRect(x - 6, y - 2, w + 12, 5); const n = Math.max(1, Math.round(w / 46)); for (let q = 0; q < n; q++) { const xx = x + (w * (q + 0.5)) / n - 7; p.f("#e6dac4"); poly(c, [[xx - 4, y - h * 0.62], [xx + 7, y - h * 0.9], [xx + 18, y - h * 0.62]]); c.fill(); pane(p, xx, y - h * 0.6, 14, h * 0.42); } if (p.L.snow) { p.f("#f4f8fb"); c.fillRect(x + i - 2, y - h - 6, w - i * 2 + 4, 5); } return h; },
  flat(p, x, y, w, k) { const c = p.c; p.f(shade(p.wall, 1.15)); c.fillRect(x - 4, y - 9, w + 8, 10); p.f(shade(p.wall, 0.7)); for (let i = x; i < x + w - 3; i += 8) c.fillRect(i, y - 1, 4, 4); snowline(p, [[x - 4, y - 9], [x + w + 4, y - 9]]); return 10; },
};
function tiles(p, x, y, w, h, k) { const c = p.c; p.s(shade(k, 0.74), 0.9); c.beginPath(); for (let r = 1; r < h / 8; r++) { const yy = y + r * 8, e = 2 + r * 1.2; for (let i = x - e + (r % 2) * 5; i < x + w + e; i += 11) { c.moveTo(i, yy); c.lineTo(i + 6.5, yy); } } c.stroke(); }
export function chimney(p, x, y, h = 26, w = 12, k = "#8c4a3a") { const c = p.c; p.f(k); c.fillRect(x, y - h, w, h); p.f(shade(k, 1.3)); c.fillRect(x, y - h, w * 0.3, h); p.f(shade(k, 0.7)); c.fillRect(x - 2, y - h - 3, w + 4, 4); p.f("#6d3527"); c.fillRect(x + 2, y - h - 8, 3.4, 6); c.fillRect(x + w - 5, y - h - 8, 3.4, 6); if (p.L.snow) { p.f("#f4f8fb"); c.fillRect(x - 2, y - h - 5.5, w + 4, 3); } p.smoke(x + w / 2, y - h - 9); }

/* A house. wall and roof are paints; floors of windows; `shop` a front with
   an awning; `beam` half timbered; `brick` courses. */
export function house(p, x, w, h, { y = 0, wall = "#c9a27a", roof = "#7a3b2e", kind = "side", floors = Math.max(1, Math.round((h - 34) / 36)), cols = Math.max(1, Math.round(w / 30)), shop = null, door = !shop, beam = false, brick = false, shutter = null, flowers = false, chim = true, lit = 0.55, round = false } = {}) {
  const c = p.c, top = y - h; p.wall = wall;
  if (chim && kind !== "flat") chimney(p, x + w * (p.rand() < 0.5 ? 0.16 : 0.72), top - w * 0.12, 30 + p.rand() * 10);
  p.f(wall); c.fillRect(x, top, w, h);
  /* The side away from the moon, and the shadow of the eaves. */
  p.f(shade(wall, 0.82)); c.fillRect(x + w * 0.8, top, w * 0.2, h); p.f(shade(wall, 0.72)); c.fillRect(x, top, w, 5);
  if (brick) { p.s(shade(wall, 0.8), 0.7); c.beginPath(); for (let r = 0; r < h / 5; r++) for (let i = (r % 2) * 5; i < w; i += 10) if (p.rand() < 0.5) { c.moveTo(x + i, top + r * 5); c.lineTo(Math.min(x + w, x + i + 7), top + r * 5); } c.stroke(); }
  if (beam) { p.s("#4a2f22", 3.4); c.beginPath(); const fh = (h - 34) / floors; for (let i = 0; i <= floors; i++) { c.moveTo(x, top + 3 + i * fh); c.lineTo(x + w, top + 3 + i * fh); } for (let i = 0; i <= cols; i++) { c.moveTo(x + (i * w) / cols, top); c.lineTo(x + (i * w) / cols, y - 34); } for (let i = 0; i < cols; i++) if (i % 2 === 0) { c.moveTo(x + (i * w) / cols, top + fh); c.lineTo(x + ((i + 0.24) * w) / cols, top + 3); } c.stroke(); }
  else { p.f(shade(wall, 1.16)); for (let i = 1; i < floors + 1; i++) c.fillRect(x, top + ((h - 34) * i) / floors, w, 2); }
  const fh = (h - 34) / floors, ww = Math.min(15, (w / cols) * 0.44), wh = Math.min(fh * 0.62, 23);
  for (let r = 0; r < floors; r++) for (let i = 0; i < cols; i++) pane(p, x + ((i + 0.5) * w) / cols - ww / 2, top + r * fh + (fh - wh) * 0.45, ww, wh, { shutter, round: round && r === 0, flowers: flowers && r === floors - 1, lit: p.rand() < lit });
  if (shop) front(p, x, y, w, shop);
  else if (door) { const dx = x + w * (cols % 2 ? 0.5 : 0.28) - 8; p.f("#efe3cc"); arch(c, dx - 2.5, y - 32, 21, 32); c.fill(); p.f(["#7d2f2a", "#2f5d52", "#2d4468", "#6b4a2b"][Math.floor(p.rand() * 4)]); arch(c, dx, y - 29.5, 16, 29.5); c.fill(); p.f("#d9b04c"); c.beginPath(); c.arc(dx + 12.6, y - 13, 1.1, 0, TAU); c.fill(); p.f("#a9a093"); c.fillRect(dx - 5, y - 2.5, 26, 3); if (cols > 1) pane(p, x + w * (cols % 2 ? 0.16 : 0.66), y - 27, 14, 17); }
  return h + ROOFS[kind](p, x, top, w, roof);
}
const SIGNS = { bread: (c) => { c.beginPath(); c.ellipse(0, 0, 6, 3.6, -0.3, 0, TAU); c.fill(); }, book: (c) => { poly(c, [[-6, -4], [0, -2], [6, -4], [6, 4], [0, 6], [-6, 4]]); c.fill(); }, key: (c) => { c.beginPath(); c.roundRect(-5.5, -5.5, 11, 11, 2.4); c.fill(); }, cup: (c) => { c.fillRect(-4.5, -3.5, 8, 7); c.beginPath(); c.arc(4, 0, 2.6, 0, TAU); c.fill(); }, boot: (c) => { poly(c, [[-3, -6], [2, -6], [2, 1], [6, 3], [6, 6], [-3, 6]]); c.fill(); } };
function front(p, x, y, w, { sign = "bread", awning = "#b8382f", wood = "#3d5a4c" }) {
  const c = p.c, h = 34;
  p.f(wood); c.fillRect(x, y - h, w, h); p.f(shade(wood, 1.3)); c.fillRect(x, y - h, w, 3); c.fillRect(x, y - 6, w, 1.6);
  const dw = 15, gx = x + 5, gw = w - dw - 15;
  p.f("#2a3346"); c.fillRect(gx, y - 25, gw, 19);
  p.lamp((k) => { const g = c.createLinearGradient(0, y - 25, 0, y - 6); g.addColorStop(0, `rgba(255,224,150,${k})`); g.addColorStop(1, `rgba(250,176,88,${k})`); c.fillStyle = g; c.fillRect(gx, y - 25, gw, 19); c.fillRect(x + w - dw - 4, y - 25, dw - 4, 14);
    c.fillStyle = `rgba(90,46,30,${0.8 * k})`; for (let i = 0; i < gw / 7 - 1; i++) { const q = 3 + ((i * 37) % 5); c.fillRect(gx + 3 + i * 7, y - 7 - q, 4.4, q); } p.glow(gx + gw / 2, y - 14, 46, 0.42); });
  p.f(shade(wood, 1.5)); for (let i = 1; i < gw / 22; i++) c.fillRect(gx + (i * gw) / Math.ceil(gw / 22), y - 25, 1.4, 19);
  p.f(shade(wood, 0.7)); c.fillRect(x + w - dw - 7, y - 27, 1.6, 27);
  const n = Math.max(4, Math.round(w / 11)), a = (w + 6) / n; for (let i = 0; i < n; i++) { p.f(i % 2 ? "#f3e8d2" : awning); poly(c, [[x - 1 + (i * (w + 2)) / n, y - h - 1], [x - 1 + ((i + 1) * (w + 2)) / n, y - h - 1], [x - 3 + (i + 1) * a, y - h + 9], [x - 3 + i * a, y - h + 9]]); c.fill(); c.beginPath(); c.arc(x - 3 + (i + 0.5) * a, y - h + 9, a / 2, 0, Math.PI); c.fill(); }
  c.save(); c.translate(x + w + 7, y - h - 10); p.s("#2b2b33", 1.5); c.beginPath(); c.moveTo(-8, -9); c.lineTo(5, -9); c.stroke(); p.f("#2f3b4a"); c.beginPath(); c.arc(0, 0, 9.5, 0, TAU); c.fill(); p.f("#e8c465"); SIGNS[sign](c); c.restore();
}

/* A tree by the season: blossom, leaf, fire, or bare with snow. */
export function tree(p, x, y, h) {
  const c = p.c, r = p.rand; p.s("#4a3428", h * 0.05); c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + h * 0.02, y - h * 0.3, x, y - h * 0.55);
  for (const [a, b] of [[0.2, 0.68], [-0.22, 0.7], [0.1, 0.84], [-0.1, 0.9]]) { c.moveTo(x, y - h * (0.3 + Math.abs(a) * 0.6)); c.quadraticCurveTo(x + a * h * 0.5, y - h * 0.52, x + a * h, y - h * b); } c.stroke();
  if (!p.L.leaf) { p.s("#4a3428", h * 0.016); c.beginPath(); for (let i = 0; i < 22; i++) { const a = -Math.PI * (0.1 + 0.8 * r()), q = h * (0.14 + r() * 0.2), bx = x + (r() - 0.5) * h * 0.36, by = y - h * (0.6 + r() * 0.24); c.moveTo(bx, by); c.lineTo(bx + Math.cos(a) * q, by + Math.sin(a) * q); } c.stroke(); p.s("#f4f8fb", h * 0.018); c.beginPath(); for (const [a, b] of [[0.2, 0.68], [-0.22, 0.7]]) { c.moveTo(x + a * h * 0.4, y - h * 0.55); c.lineTo(x + a * h, y - h * b - 2); } c.stroke(); return; }
  const puffs = [[0, 0.8, 0.22], [-0.22, 0.68, 0.18], [0.22, 0.66, 0.19], [-0.07, 0.6, 0.19], [0.1, 0.88, 0.15], [-0.31, 0.56, 0.12], [0.32, 0.54, 0.12], [-0.13, 0.9, 0.12]];
  p.f(shade(p.L.leaf[0], 0.72)); for (const [a, b, q] of puffs) { c.beginPath(); c.arc(x + a * h + h * 0.02, y - b * h + h * 0.03, q * h, 0, TAU); c.fill(); }
  p.f(p.L.leaf[0]); for (const [a, b, q] of puffs) { c.beginPath(); c.arc(x + a * h, y - b * h, q * h * 0.96, 0, TAU); c.fill(); }
  p.f(p.L.leaf[1]); for (const [a, b, q] of puffs) for (let i = 0; i < 9; i++) { const t = r() * TAU, d = Math.sqrt(r()) * q * h * 0.8; c.beginPath(); c.arc(x + a * h - q * h * 0.22 + Math.cos(t) * d * 0.75, y - b * h - q * h * 0.26 + Math.sin(t) * d * 0.7, h * (0.014 + r() * 0.022), 0, TAU); c.fill(); }
}
export function pine(p, x, y, h, k = "#2f5c48") { const c = p.c, w = h * 0.24, n = 5; p.f("#4a3428"); c.fillRect(x - h * 0.02, y - h * 0.12, h * 0.04, h * 0.12); for (let i = 0; i < n; i++) { const top = y - h + (i * h * 0.8) / n, ww = w * (0.34 + (0.66 * (i + 1)) / n), bot = top + h * 0.29; p.f(k); c.beginPath(); c.moveTo(x, top); c.quadraticCurveTo(x + ww * 0.36, top + (bot - top) * 0.66, x + ww, bot); c.quadraticCurveTo(x, bot + h * 0.04, x - ww, bot); c.quadraticCurveTo(x - ww * 0.36, top + (bot - top) * 0.66, x, top); c.fill(); p.f(p.L.snow ? "#eef4f9" : shade(k, 1.4)); c.beginPath(); c.moveTo(x, top); c.quadraticCurveTo(x - ww * 0.36, top + (bot - top) * 0.66, x - ww, bot); c.quadraticCurveTo(x - ww * 0.5, bot + h * 0.012, x - ww * 0.34, bot - h * 0.02); c.quadraticCurveTo(x - ww * 0.12, top + (bot - top) * 0.5, x, top); c.fill(); } }

/* A street lamp: iron, three globes or a lantern. */
export function lamp(p, x, y, h = 96, { three = false } = {}) {
  const c = p.c; p.f("#23262f"); c.fillRect(x - 1.7, y - h, 3.4, h); c.fillRect(x - 5, y - 6, 10, 6); c.fillRect(x - 3.4, y - 22, 6.8, 5); p.f("#4b5160"); c.fillRect(x - 1.7, y - h, 1.1, h);
  const globes = three ? [[0, -h - 7, 6], [-13, -h + 5, 5], [13, -h + 5, 5]] : [[0, -h - 7, 7]];
  if (three) { p.s("#23262f", 2); c.beginPath(); c.moveTo(x - 13, y - h + 10); c.quadraticCurveTo(x - 12, y - h + 18, x, y - h + 18); c.quadraticCurveTo(x + 12, y - h + 18, x + 13, y - h + 10); c.stroke(); }
  for (const [dx, dy, r] of globes) { p.f("#e9e4d2"); c.beginPath(); c.arc(x + dx, y + dy, r, 0, TAU); c.fill(); p.lamp((k) => { c.fillStyle = `rgba(255,236,178,${k})`; c.beginPath(); c.arc(x + dx, y + dy, r, 0, TAU); c.fill(); p.glow(x + dx, y + dy, r * 9, 0.5); }); p.f("#23262f"); c.fillRect(x + dx - 3, y + dy - r - 2, 6, 3); }
}
/* A string of small lamps or flags between two points, hanging. */
export function strung(p, x0, y0, x1, y1, sag, { flags = false, n = Math.round(Math.abs(x1 - x0) / (flags ? 13 : 17)) } = {}) {
  const c = p.c, at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)]; p.s("#2b2b33", 1); c.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = at(i / 20); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  for (let i = 0; i < n; i++) { const [x, y] = at((i + 0.5) / n), k = ["#d8433b", "#f2b33d", "#3f8f86", "#f3e8d2", "#4c6fb5"][i % 5]; if (flags) { p.f(k); poly(c, [[x - 4.4, y], [x + 4.4, y], [x, y + 10]]); c.fill(); } else { p.f("#f3e8d2"); c.beginPath(); c.arc(x, y + 3, 2.4, 0, TAU); c.fill(); p.lamp((q) => { c.fillStyle = `rgba(255,${[214, 170, 236][i % 3]},${[130, 96, 190][i % 3]},${q})`; c.beginPath(); c.arc(x, y + 3, 2.4, 0, TAU); c.fill(); p.glow(x, y + 3, 15, 0.34); }); } }
}

/* A person from behind or the side, watching. s is how tall in units;
   `does`: stands, points, cheers, lifts (a child on the shoulders). They
   are drawn every frame, so each is a few shapes. k(paint) colors them. */
export function person(c, k, x, y, s, { coat = "#8a3b34", hair = "#3a2a22", skin = "#d9a27c", hat = null, does = "stands", up = 0, turn = 0, child = "#e0b040" } = {}) {
  const w = s * 0.17, head = s * 0.105, sh = y - s * 0.79, hy = y - s * 0.9;
  c.fillStyle = k("#2c3040"); c.fillRect(x - w * 0.55, y - s * 0.38, w * 0.46, s * 0.38); c.fillRect(x + w * 0.09, y - s * 0.38, w * 0.46, s * 0.38);
  c.fillStyle = k(coat); c.beginPath(); c.moveTo(x - w * 0.82, y - s * 0.3); c.lineTo(x - w * 0.9, sh + s * 0.1); c.quadraticCurveTo(x - w * 0.86, sh, x, sh); c.quadraticCurveTo(x + w * 0.86, sh, x + w * 0.9, sh + s * 0.1); c.lineTo(x + w * 0.82, y - s * 0.3); c.closePath(); c.fill();
  c.strokeStyle = k(coat); c.lineWidth = s * 0.07; c.lineCap = "round"; c.beginPath();
  const arm = (side, tx, ty) => { c.moveTo(x + side * w * 0.8, sh + s * 0.07); c.lineTo(tx, ty); };
  if (does === "points" && up > 0.02) { const d = turn || 1; arm(d, x + d * s * (0.12 + 0.24 * up), sh + s * (0.3 - 0.5 * up)); arm(-d, x - d * w * 0.95, y - s * 0.44); } else if (does === "cheers" && up > 0.02) { arm(1, x + s * (0.13 + 0.09 * up), sh + s * (0.3 - 0.52 * up)); arm(-1, x - s * (0.13 + 0.09 * up), sh + s * (0.3 - 0.52 * up)); } else if (does === "lifts") { arm(1, x + w * 0.55, sh - s * 0.02); arm(-1, x - w * 0.55, sh - s * 0.02); } else { arm(1, x + w * 0.98, y - s * 0.44); arm(-1, x - w * 0.98, y - s * 0.44); }
  c.stroke();
  const tip = up * turn * s * 0.02; c.fillStyle = k(skin); c.beginPath(); c.arc(x + tip, hy, head, 0, TAU); c.fill();
  c.fillStyle = k(hair); c.beginPath(); c.arc(x + tip - turn * head * 0.34, hy - head * 0.18, head * 1.02, 0, TAU); c.fill();
  if (hat) { c.fillStyle = k(hat); c.beginPath(); c.ellipse(x + tip, hy - head * 0.5, head * 1.5, head * 0.32, 0, 0, TAU); c.fill(); c.fillRect(x + tip - head * 0.8, hy - head * 1.4, head * 1.6, head); }
  if (does === "lifts") { const cy = sh - s * 0.02; c.fillStyle = k(child); c.beginPath(); c.ellipse(x, cy - s * 0.24, s * 0.075, s * 0.12, 0, 0, TAU); c.fill(); c.strokeStyle = k(child); c.lineWidth = s * 0.045; c.beginPath(); c.moveTo(x + s * 0.06, cy - s * 0.28); c.lineTo(x + s * (0.1 + 0.05 * up), cy - s * (0.22 + 0.24 * up)); c.moveTo(x - s * 0.06, cy - s * 0.28); c.lineTo(x - s * (0.1 + 0.05 * up), cy - s * (0.22 + 0.24 * up)); c.stroke(); c.fillStyle = k(hair); c.beginPath(); c.arc(x, cy - s * 0.42, head * 0.86, 0, TAU); c.fill(); }
}
/* The same person in a suit, for where there is no air to breathe. */
export function suited(c, k, x, y, s, { coat = "#8a3b34", does = "stands", up = 0, turn = 0 } = {}) {
  const w = s * 0.21, sh = y - s * 0.74, hy = y - s * 0.86, white = "#eceef2";
  c.fillStyle = k("#b9bfcb"); c.beginPath(); c.roundRect(x - w * 0.8, y - s * 0.74, w * 1.6, s * 0.36, s * 0.04); c.fill();
  c.fillStyle = k(white); for (const q of [-1, 1]) { c.beginPath(); c.roundRect(x + (q < 0 ? -w * 0.72 : w * 0.06), y - s * 0.4, w * 0.66, s * 0.38, s * 0.05); c.fill(); } c.fillStyle = k("#8d93a2"); c.fillRect(x - w * 0.8, y - s * 0.05, w * 0.76, s * 0.05); c.fillRect(x + w * 0.04, y - s * 0.05, w * 0.76, s * 0.05);
  c.fillStyle = k(white); c.beginPath(); c.roundRect(x - w * 0.72, sh, w * 1.44, s * 0.38, s * 0.07); c.fill();
  c.strokeStyle = k(white); c.lineWidth = s * 0.1; c.lineCap = "round"; c.beginPath(); const arm = (d, tx, ty) => { c.moveTo(x + d * w * 0.7, sh + s * 0.08); c.lineTo(tx, ty); };
  if (does === "points" && up > 0.02) { const d = turn || 1; arm(d, x + d * s * (0.18 + 0.2 * up), sh + s * (0.3 - 0.48 * up)); arm(-d, x - d * w * 1.05, y - s * 0.4); } else if (does !== "stands" && up > 0.02) { arm(1, x + s * (0.2 + 0.06 * up), sh + s * (0.3 - 0.5 * up)); arm(-1, x - s * (0.2 + 0.06 * up), sh + s * (0.3 - 0.5 * up)); } else { arm(1, x + w * 1.08, y - s * 0.4); arm(-1, x - w * 1.08, y - s * 0.4); } c.stroke();
  c.fillStyle = k(coat); c.fillRect(x - w * 0.72, sh + s * 0.2, w * 1.44, s * 0.035);
  c.fillStyle = k(white); c.beginPath(); c.arc(x, hy, s * 0.145, 0, TAU); c.fill(); const d = turn * up * s * 0.03; c.fillStyle = k("#c08a34"); c.beginPath(); c.ellipse(x + d, hy - up * s * 0.02, s * 0.1, s * 0.085, 0, 0, TAU); c.fill(); c.fillStyle = "rgba(255,246,220,.75)"; c.beginPath(); c.ellipse(x + d - s * 0.035, hy - s * 0.035 - up * s * 0.02, s * 0.028, s * 0.018, -0.5, 0, TAU); c.fill();
}
/* Many faint washes of light, one over another, as for a cloud of stars. A
   browser roughens each wash a little to hide its steps, and a hundred of them
   add up to a grain like a screen's. So they are laid on a sheet apart, half the size,
   which is shrunk to an eighth by halves and laid on again whole, and the grain is gone.
   `draw(c)` has the sheet, black, to add light to. Once for each size of the
   stage, never in a frame. */
export function glowing(g, w, h, draw) { const sheet = (cw, ch) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(cw)); c.height = Math.max(1, Math.ceil(ch)); return c; }; let a = sheet(w / 2, h / 2), c = a.getContext("2d"); c.scale(0.5, 0.5); c.fillStyle = "#000"; c.fillRect(0, 0, w + 2, h + 2); c.globalCompositeOperation = "lighter"; draw(c); for (let i = 2; i < 4; i++) { const b = sheet(w / 2 ** i, h / 2 ** i); b.getContext("2d").drawImage(a, 0, 0, b.width, b.height); a = b; } g.save(); g.globalCompositeOperation = "lighter"; g.imageSmoothingQuality = "high"; g.drawImage(a, 0, 0, w, h); g.restore(); }
export { shade, arch, snowline, TAU };
