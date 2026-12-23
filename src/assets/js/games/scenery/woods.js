/* Parts of a wood, made the way the Fireworks game's kit makes a part
   (kit.js, beside this file). A part is a
   function (p, x, y, ...) as in that engine's kit.js: y is 0 at the plane's
   foot and up is less than 0, p.f and p.s set the paint in the light of the
   moment, p.lamp is for what shines by itself, and p.rand is chance.

   THE FIRE IS THE LIGHT. Each plane is painted twice, once in the hour and
   once bare for a light to fall on. In the bare painting a part here paints
   the side that faces the fire brighter and the side turned from it nearly
   black, and it paints the underside of a bough bright, since a campfire
   lights from below. So when the engine pours the fire's glow over a plane,
   bark and canvas are lit from where the fire stands, not evenly.
   Both paintings must take the same chances in the same order. */
import { poly, shade, TAU } from "./kit.js";

/* The paint of a face: `fire` from -1 (turned away) to 1 (facing the fire),
   `top` for what the moon touches. */
export const tone = (p, k, { fire = 0, top = 0 } = {}) => p.f(shade(k, p.bare ? Math.max(0.12, 0.72 + fire * 0.62 + top * (p.topLight ?? 0.08)) : 1 + top * 0.3 - (fire < 0 ? 0.12 : 0)));
const line = (p, k, t, o) => { tone(p, k, o); p.c.strokeStyle = p.c.fillStyle; p.c.lineWidth = t; };

/* A trunk that goes up out of the picture, lit on the side toward fx. */
export function trunk(p, x, y, h, w, { k = "#5b4636", fx = 0, lean = 0, moss = 0.4, knot = true, birch = false } = {}) {
  const c = p.c, r = p.rand, d = x < fx ? 1 : -1, top = y - h, tx = x + lean * h, w1 = w * 0.7, at = (q) => x + (tx - x) * q;
  const shape = () => { c.beginPath(); c.moveTo(x - w * 0.95, y + 6); c.quadraticCurveTo(x - w * 0.52, y - w * 0.2, x - w * 0.5, y - w); c.lineTo(tx - w1 * 0.5, top); c.lineTo(tx + w1 * 0.5, top); c.lineTo(x + w * 0.5, y - w); c.quadraticCurveTo(x + w * 0.52, y - w * 0.2, x + w * 0.95, y + 6); c.closePath(); };
  tone(p, k); shape(); c.fill(); c.save(); shape(); c.clip();
  tone(p, k, { fire: -1 }); poly(c, [[x - d * w * 1.1, y + 8], [tx - d * w1 * 0.5, top], [tx - d * w1 * 0.12, top], [x - d * w * 0.1, y + 8]]); c.fill();
  tone(p, k, { fire: 1 }); poly(c, [[x + d * w * 1.1, y + 8], [tx + d * w1 * 0.5, top], [tx + d * w1 * 0.2, top], [x + d * w * 0.22, y + 8]]); c.fill();
  /* bark: broken furrows, or a birch's dark bands */
  c.lineCap = "round";
  for (let i = 0, n = Math.round(w / 3 + h / 26); i < n; i++) {
    const q = r(), u = (r() - 0.5) * 0.92, l = 10 + r() * (birch ? 8 : 44), bx = at(q) + u * w * (1 - q * 0.3), by = y - q * h, lit = u * d > 0.1;
    if (birch) { tone(p, "#2c2a2e", { fire: lit ? 0.4 : -0.6 }); c.fillRect(bx - l * 0.5, by, l, 1.6 + r() * 2.4); } else { line(p, shade(k, lit ? 1.34 : 0.62), 1 + r() * 1.6, { fire: lit ? 1 : -0.5 }); c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + (r() - 0.5) * 5, by - l * 0.5, bx + lean * l, by - l); c.stroke(); }
  }
  if (knot) { const q = 0.2 + r() * 0.3, kx = at(q) - d * w * 0.08, ky = y - q * h; tone(p, shade(k, 0.5), { fire: -0.3 }); c.beginPath(); c.ellipse(kx, ky, w * 0.13, w * 0.2, 0, 0, TAU); c.fill(); line(p, shade(k, 1.3), 1.4, { fire: 0.6 }); c.beginPath(); c.ellipse(kx, ky, w * 0.18, w * 0.26, 0, 0, TAU); c.stroke(); } else { r(); }
  /* moss creeping up from the roots */
  const m = r(); if (m < moss) { for (let i = 0; i < 7; i++) { tone(p, i % 2 ? "#5f8a48" : "#4a7340", { fire: 0.3 * d * (i - 3) }); c.beginPath(); c.arc(x + (i - 3) * w * 0.2, y - 2 - Math.abs(Math.sin(i * 2.4)) * w * 0.5, w * 0.2, 0, TAU); c.fill(); } }
  c.restore();
}

/* A mass of leaves: dark under, the leaf itself, moonlight on top; its
   underside takes the fire. */
export function leaves(p, x, y, r0, k = "#3f6a42", n = 9) {
  const c = p.c, r = p.rand, m = n * 2, puffs = Array.from({ length: m }, (_, i) => { const a = (i / m) * TAU + r(), q = i < 3 ? r() * 0.3 : 0.4 + r() * 0.62; return [x + Math.cos(a) * r0 * q * 1.25, y + Math.sin(a) * r0 * q * 0.66, r0 * (0.2 + r() * 0.22)]; });
  tone(p, shade(k, 0.7), { fire: 1 }); for (const [a, b, q] of puffs) { c.beginPath(); c.arc(a + q * 0.08, b + q * 0.26, q, 0, TAU); c.fill(); }
  tone(p, k, { fire: -0.2 }); for (const [a, b, q] of puffs) { c.beginPath(); c.arc(a, b, q * 0.95, 0, TAU); c.fill(); }
  tone(p, shade(k, 1.26), { fire: -0.7, top: 1 }); for (const [a, b, q] of puffs) { c.beginPath(); c.arc(a - q * 0.2, b - q * 0.3, q * 0.6, 0, TAU); c.fill(); }
  /* single leaves where the moon catches them, and where the fire does */
  for (let i = 0; i < m * 2; i++) { const [a, b, q] = puffs[i % m], an = r() * TAU, d = r() * q, low = Math.sin(an) > 0.2; tone(p, shade(k, low ? 0.9 : 1.5), { fire: low ? 1 : -0.8, top: low ? 0 : 1 }); c.beginPath(); c.ellipse(a + Math.cos(an) * d, b + Math.sin(an) * d, q * 0.16, q * 0.08, an * 0.5, 0, TAU); c.fill(); }
}

/* A pine with its trunk bare below, its boughs hanging, each lit from
   underneath. */
export function spruce(p, x, y, h, { k = "#2f5846", fx = 0, bare = 0.22, tiers = 7 } = {}) {
  const c = p.c, r = p.rand, w = h * 0.2, d = x < fx ? 1 : -1;
  tone(p, "#4d392c"); c.fillRect(x - h * 0.017, y - h * 0.5, h * 0.034, h * 0.5); tone(p, "#4d392c", { fire: 1 }); c.fillRect(x + (d > 0 ? 0.003 : -0.017) * h, y - h * 0.5, h * 0.014, h * 0.5);
  for (let i = tiers - 1; i >= 0; i--) {
    const q = i / (tiers - 1), top = y - h + q * h * (0.78 - bare), ww = w * (0.24 + 0.76 * q) * (0.9 + r() * 0.2), bot = top + h * (0.14 + 0.1 * q), droop = h * 0.035;
    const tier = (s, lift) => { c.beginPath(); c.moveTo(x, top); c.quadraticCurveTo(x + ww * 0.3 * s, top + (bot - top) * 0.7, x + ww * s, bot + droop - lift); c.quadraticCurveTo(x + ww * 0.5 * s, bot - droop * 0.6 - lift, x, bot - lift); c.closePath(); c.fill(); };
    tone(p, shade(k, 0.72), { fire: 1 }); tier(1, 0); tier(-1, 0);
    tone(p, k, { fire: -0.3 }); tier(1, h * 0.018); tier(-1, h * 0.018);
    tone(p, shade(k, 1.34), { fire: -0.8, top: 1 }); c.beginPath(); c.moveTo(x, top); c.quadraticCurveTo(x - ww * 0.3 * d, top + (bot - top) * 0.7, x - ww * d, bot + droop - h * 0.018); c.quadraticCurveTo(x - ww * 0.42 * d, bot - h * 0.05, x - ww * 0.12 * d, top + (bot - top) * 0.5); c.closePath(); c.fill();
  }
}

/* A bush, a fern, tufts of grass, a rock, a mushroom, a flower. */
export function bush(p, x, y, r0, k = "#3b6644") { leaves(p, x, y - r0 * 0.5, r0, k, 7); }
export function fern(p, x, y, s, { k = "#4f8650", n = 7, fx = 0 } = {}) {
  const c = p.c, r = p.rand; c.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (0.12 + (0.76 * (i + r() * 0.6)) / n), l = s * (0.7 + r() * 0.5), ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l * 0.9 + l * 0.22, mx = x + Math.cos(a) * l * 0.5, my = y + Math.sin(a) * l * 0.86, toward = (ex - x) * (fx - x) > 0 ? 0.8 : -0.4, kk = i % 2 ? k : shade(k, 0.8);
    line(p, kk, Math.max(1, s * 0.028), { fire: toward }); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
    tone(p, kk, { fire: toward });
    for (let j = 1; j < 9; j++) { const q = j / 9, bx = x + 2 * (1 - q) * q * (mx - x) + q * q * (ex - x), by = y + 2 * (1 - q) * q * (my - y) + q * q * (ey - y), nx = -(ey - y) / l, ny = (ex - x) / l, ll = s * 0.2 * Math.sin(q * Math.PI * 0.9 + 0.3); for (const sd of [-1, 1]) { poly(c, [[bx - (ex - x) / l * 2, by - (ey - y) / l * 2], [bx + nx * ll * sd + (ex - x) / l * 4, by + ny * ll * sd + ll * 0.3], [bx + (ex - x) / l * 3, by + (ey - y) / l * 3]]); c.fill(); } }
  }
}
export function tuft(p, x, y, s, k = "#5f9150") { const c = p.c, r = p.rand; for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.36 + (r() - 0.5) * 0.3, l = s * (0.6 + r() * 0.6); tone(p, i % 2 ? k : shade(k, 0.78), { fire: i % 2 ? 0.5 : -0.2 }); poly(c, [[x - s * 0.09 + i * s * 0.05, y], [x + Math.sin(a) * l, y - Math.cos(a) * l], [x + s * 0.09 + i * s * 0.05, y]]); c.fill(); } }
export function rock(p, x, y, r0, { k = "#7a7f8c", fx = 0 } = {}) { const c = p.c, d = x < fx ? 1 : -1, j = p.rand() * 0.3; tone(p, k); poly(c, [[x - r0, y + 2], [x - r0 * 0.82, y - r0 * (0.42 + j)], [x - r0 * 0.1, y - r0 * (0.82 + j)], [x + r0 * 0.78, y - r0 * 0.5], [x + r0, y + 2]]); c.fill(); tone(p, shade(k, 1.3), { fire: 1 }); poly(c, [[x + d * r0, y + 2], [x + d * r0 * 0.8, y - r0 * 0.46], [x + d * r0 * 0.1, y - r0 * (0.8 + j)], [x + d * r0 * 0.3, y + 2]]); c.fill(); tone(p, shade(k, 0.66), { fire: -1 }); poly(c, [[x - d * r0, y + 2], [x - d * r0 * 0.82, y - r0 * (0.42 + j)], [x - d * r0 * 0.5, y + 2]]); c.fill(); }
export function mushroom(p, x, y, s, k = "#c2513c") { const c = p.c; tone(p, "#eadfc8", { fire: 0.4 }); c.fillRect(x - s * 0.12, y - s * 0.6, s * 0.24, s * 0.6); tone(p, k, { fire: 0.5 }); c.beginPath(); c.ellipse(x, y - s * 0.6, s * 0.5, s * 0.36, 0, Math.PI, 0); c.fill(); tone(p, "#f4ead2", { fire: 0.6 }); for (const [a, b] of [[-0.2, 0.78], [0.16, 0.72], [0.02, 0.88]]) { c.beginPath(); c.arc(x + a * s, y - b * s, s * 0.06, 0, TAU); c.fill(); } }
export function flower(p, x, y, s, k = "#f1e6b0") { const c = p.c; line(p, "#5f9150", 1); c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * 0.1, y - s); c.stroke(); tone(p, k, { fire: 0.4 }); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + s * 0.1 + Math.cos(i * 1.26) * s * 0.2, y - s + Math.sin(i * 1.26) * s * 0.2, s * 0.14, 0, TAU); c.fill(); } tone(p, "#e2a53a", { fire: 0.4 }); c.beginPath(); c.arc(x + s * 0.1, y - s, s * 0.1, 0, TAU); c.fill(); }

/* ---- the camp ---- */
/* A log on its side: bark, a lit top, rings on its sawn end. */
export function log(p, x, y, l, r0, { k = "#6a4c36", fx = 0, end = 1, mossy = false } = {}) {
  const c = p.c, r = p.rand, d = x < fx ? 1 : -1; tone(p, k); c.beginPath(); c.roundRect(x - l / 2, y - r0 * 2, l, r0 * 2, r0 * 0.5); c.fill();
  tone(p, shade(k, 0.6), { fire: -0.6 }); c.fillRect(x - l / 2 + 3, y - r0 * 0.6, l - 6, r0 * 0.6); tone(p, shade(k, 1.3), { fire: 0.7, top: 1 }); c.fillRect(x - l / 2 + 4, y - r0 * 1.94, l - 8, r0 * 0.4);
  c.lineCap = "round"; for (let i = 0, n = Math.round(l / 9); i < n; i++) { line(p, shade(k, 0.62), 1.2); const bx = x - l / 2 + 6 + r() * (l - 12), by = y - r0 * (0.5 + r() * 1.1); c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + 5 + r() * 10, by + (r() - 0.5) * 2); c.stroke(); }
  if (mossy) for (let i = 0; i < 6; i++) { tone(p, i % 2 ? "#5f8a48" : "#4a7340", { top: 1 }); c.beginPath(); c.arc(x - l * 0.3 + i * l * 0.09, y - r0 * 1.92, r0 * (0.2 + 0.1 * (i % 3)), Math.PI, 0); c.fill(); }
  const ex = x + (end * l) / 2; tone(p, "#c9a06a", { fire: end * d > 0 ? 1 : -0.5 }); c.beginPath(); c.ellipse(ex, y - r0, r0 * 0.5, r0, 0, 0, TAU); c.fill(); line(p, "#8a6238", 1, { fire: end * d > 0 ? 1 : -0.5 }); for (const q of [0.3, 0.62]) { c.beginPath(); c.ellipse(ex, y - r0, r0 * 0.5 * q, r0 * q, 0, 0, TAU); c.stroke(); }
}
/* A stump, with the axe left in it. */
export function stump(p, x, y, s, { fx = 0, axe = true } = {}) {
  const c = p.c, d = x < fx ? 1 : -1, k = "#6a4c36"; tone(p, k); poly(c, [[x - s * 0.62, y + 3], [x - s * 0.44, y - s * 0.7], [x + s * 0.44, y - s * 0.7], [x + s * 0.62, y + 3]]); c.fill();
  tone(p, shade(k, 1.3), { fire: 1 }); poly(c, [[x + d * s * 0.62, y + 3], [x + d * s * 0.44, y - s * 0.7], [x + d * s * 0.14, y - s * 0.7], [x + d * s * 0.2, y + 3]]); c.fill(); tone(p, shade(k, 0.6), { fire: -1 }); poly(c, [[x - d * s * 0.62, y + 3], [x - d * s * 0.44, y - s * 0.7], [x - d * s * 0.2, y - s * 0.7], [x - d * s * 0.3, y + 3]]); c.fill();
  tone(p, "#d2ab74", { top: 1, fire: 0.2 }); c.beginPath(); c.ellipse(x, y - s * 0.7, s * 0.44, s * 0.13, 0, 0, TAU); c.fill(); line(p, "#9a7444", 1); for (const q of [0.35, 0.68]) { c.beginPath(); c.ellipse(x, y - s * 0.7, s * 0.44 * q, s * 0.13 * q, 0, 0, TAU); c.stroke(); }
  if (!axe) return; line(p, "#a8763f", s * 0.08, { fire: 0.5 }); c.lineCap = "round"; c.beginPath(); c.moveTo(x + s * 0.05, y - s * 0.78); c.lineTo(x + d * s * 0.74, y - s * 1.62); c.stroke();
  tone(p, "#8d97a6", { fire: 0.3 }); poly(c, [[x - s * 0.1, y - s * 0.7], [x - s * 0.08, y - s * 1.0], [x + s * 0.2, y - s * 0.96], [x + s * 0.14, y - s * 0.72]]); c.fill(); tone(p, "#dfe6ee", { fire: 1 }); poly(c, [[x - s * 0.1, y - s * 0.7], [x - s * 0.08, y - s * 1.0], [x - s * 0.02, y - s * 0.99], [x - s * 0.03, y - s * 0.7]]); c.fill();
}
/* Split wood, stacked between two stakes. */
export function woodpile(p, x, y, s, { fx = 0 } = {}) {
  const c = p.c, r = p.rand, d = x < fx ? 1 : -1, q = s * 0.13; line(p, "#4d392c", s * 0.06); c.beginPath(); c.moveTo(x - s * 0.62, y + 2); c.lineTo(x - s * 0.62, y - s * 0.86); c.moveTo(x + s * 0.62, y + 2); c.lineTo(x + s * 0.62, y - s * 0.86); c.stroke();
  for (let row = 0; row < 5; row++) for (let i = 0, n = 8 - (row > 3 ? 2 : 0); i < n; i++) { const cx = x - s * 0.5 + (i + (row % 2) * 0.5 + (row > 3 ? 1 : 0)) * q * 1.04, cy = y - q * 0.5 - row * q * 0.9, v = r(); tone(p, shade("#6a4c36", 0.8 + v * 0.3), { fire: -0.3 }); c.beginPath(); c.arc(cx, cy, q * 0.52, 0, TAU); c.fill(); tone(p, shade(v > 0.5 ? "#d2ab74" : "#c39a62", 0.9 + v * 0.2), { fire: 0.5 + 0.5 * d * ((i / n) * 2 - 1) }); if (v > 0.3) { c.beginPath(); c.arc(cx, cy, q * 0.4, 0, TAU); c.fill(); } else { poly(c, [[cx - q * 0.42, cy + q * 0.3], [cx, cy - q * 0.44], [cx + q * 0.42, cy + q * 0.3]]); c.fill(); } }
}
/* A canvas tent, a lantern lit inside it, its ropes pegged out. */
export function tent(p, x, y, s, { fx = 0 } = {}) {
  const c = p.c, d = x < fx ? 1 : -1, k = "#cdbb93", apex = [x, y - s], back = [x - d * s * 1.1, y - s * 0.86];
  tone(p, shade(k, 0.7), { fire: -0.7 }); poly(c, [[x - d * s * 0.66, y], apex, back, [x - d * s * 1.72, y - s * 0.06]]); c.fill();
  tone(p, k, { fire: 0.9 }); poly(c, [[x - s * 0.66, y], apex, [x + s * 0.66, y]]); c.fill();
  tone(p, "#1d1a22", { fire: -1 }); poly(c, [[x - s * 0.24, y], [x, y - s * 0.74], [x + s * 0.24, y]]); c.fill();
  p.lamp((v) => { const g = c.createLinearGradient(x, y - s * 0.74, x, y); g.addColorStop(0, `rgba(255,170,80,${0.35 * v})`); g.addColorStop(1, `rgba(255,214,140,${0.95 * v})`); c.fillStyle = g; poly(c, [[x - s * 0.24, y], [x, y - s * 0.74], [x + s * 0.24, y]]); c.fill(); p.glow(x, y - s * 0.2, s * 1.1, 0.42); });
  tone(p, shade(k, 1.16), { fire: 1 }); poly(c, [[x + s * 0.24, y], [x, y - s * 0.74], [x + s * 0.04, y - s * 0.76], [x + s * 0.4, y - s * 0.14], [x + s * 0.34, y]]); c.fill();
  tone(p, shade(k, 0.86), { fire: 0.4 }); poly(c, [[x - s * 0.24, y], [x, y - s * 0.74], [x - s * 0.04, y - s * 0.76], [x - s * 0.36, y - s * 0.1], [x - s * 0.32, y]]); c.fill();
  line(p, "#8a7a5c", 1.2, { fire: 0.4 }); c.beginPath(); c.moveTo(...apex); c.lineTo(x + d * s * 0.5, y + s * 0.2); c.moveTo(x + s * 0.66, y); c.lineTo(x + s * 0.92, y + s * 0.12); c.moveTo(x - s * 0.66, y); c.lineTo(x - s * 0.92, y + s * 0.12); c.moveTo(...back); c.lineTo(x - d * s * 2.0, y + s * 0.02); c.stroke();
  tone(p, "#6a4c36"); c.fillRect(x - 1.6, y - s * 1.08, 3.2, s * 0.1); tone(p, "#7b8a5a", { fire: 0.5 }); c.beginPath(); c.roundRect(x + s * 0.44, y - s * 0.14, s * 0.5, s * 0.16, s * 0.08); c.fill();
}
/* A blackened kettle on a flat stone, and a tin mug. */
export function kettle(p, x, y, s) { const c = p.c; tone(p, "#2c2f38", { fire: -0.2 }); c.beginPath(); c.ellipse(x, y - s * 0.4, s * 0.46, s * 0.4, 0, 0, TAU); c.fill(); tone(p, "#6b7180", { fire: 1 }); c.beginPath(); c.ellipse(x + s * 0.16, y - s * 0.46, s * 0.14, s * 0.24, 0.3, 0, TAU); c.fill(); line(p, "#2c2f38", s * 0.08); c.beginPath(); c.arc(x, y - s * 0.74, s * 0.3, Math.PI, 0); c.moveTo(x - s * 0.44, y - s * 0.5); c.lineTo(x - s * 0.76, y - s * 0.74); c.stroke(); tone(p, "#2c2f38"); c.fillRect(x - s * 0.14, y - s * 0.86, s * 0.28, s * 0.1); }
export function mug(p, x, y, s) { const c = p.c; tone(p, "#c9cfd8", { fire: 0.4 }); c.fillRect(x - s * 0.3, y - s * 0.7, s * 0.6, s * 0.7); tone(p, "#eef2f6", { fire: 1 }); c.fillRect(x + s * 0.08, y - s * 0.7, s * 0.14, s * 0.7); tone(p, "#3a5f8a"); c.fillRect(x - s * 0.3, y - s * 0.7, s * 0.6, s * 0.12); line(p, "#c9cfd8", s * 0.12); c.beginPath(); c.arc(x - s * 0.36, y - s * 0.36, s * 0.2, Math.PI * 0.5, Math.PI * 1.5); c.stroke(); }
/* Washing on a line between two trunks. */
export function washing(p, x0, y0, x1, y1, sag) {
  const c = p.c, at = (q) => [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q + Math.sin(q * Math.PI) * sag]; line(p, "#b9ad92", 1.1); c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1); c.stroke();
  [[0.2, "#b8473c", 22, 30, "shirt"], [0.42, "#e9dfcc", 26, 22, "cloth"], [0.62, "#3f6a8a", 12, 26, "sock"], [0.72, "#3f6a8a", 12, 24, "sock"], [0.86, "#d0a23e", 20, 20, "cloth"]].forEach(([q, k, w, h, kind]) => { const [x, y] = at(q); tone(p, k, { fire: 0.3 }); if (kind === "shirt") { poly(c, [[x - w * 0.5, y], [x + w * 0.5, y], [x + w * 0.9, y + h * 0.36], [x + w * 0.56, y + h * 0.46], [x + w * 0.5, y + h], [x - w * 0.5, y + h], [x - w * 0.56, y + h * 0.46], [x - w * 0.9, y + h * 0.36]]); c.fill(); } else if (kind === "sock") { poly(c, [[x - w * 0.3, y], [x + w * 0.3, y], [x + w * 0.3, y + h * 0.7], [x + w * 0.9, y + h], [x - w * 0.3, y + h]]); c.fill(); } else { poly(c, [[x - w * 0.5, y], [x + w * 0.5, y + 1], [x + w * 0.44, y + h], [x - w * 0.4, y + h * 0.9]]); c.fill(); } tone(p, shade(k, 0.74), { fire: -0.5 }); c.fillRect(x - w * 0.5, y + h * 0.4, w * 0.2, h * 0.5); });
}

/* ---- trees for this view: a crown with form, in several kinds ---- */
/* Each heap of leaves is a round body: dark below, its own green, the moon
   on its upper left, the fire along the edge that faces it, and leaves cut
   into its rim. Heaps higher on the crown are lighter. */
export function crown(p, x, y, rx, ry, k, n, d) {
  const c = p.c, r = p.rand, lobes = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + r() * 0.6, q = i < 2 ? r() * 0.25 : 0.5 + r() * 0.42; lobes.push([x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q, rx * (0.3 + r() * 0.14)]); } lobes.sort((a, b) => a[1] - b[1]);
  tone(p, shade(k, 0.5), { fire: 0.6 }); for (const [a, b, q] of lobes) { c.beginPath(); c.arc(a, b + q * 0.16, q * 1.02, 0, TAU); c.fill(); for (let j = 0; j < 9; j++) { const an = (j / 9) * TAU + a; c.beginPath(); c.arc(a + Math.cos(an) * q, b + q * 0.14 + Math.sin(an) * q, q * 0.2, 0, TAU); c.fill(); } }
  for (const [a, b, q] of lobes) { const hi = 1 - (b - (y - ry)) / (2 * ry);
    tone(p, shade(k, 0.84 + 0.3 * hi), { fire: 0 }); c.beginPath(); c.arc(a, b, q, 0, TAU); c.fill(); for (let j = 0; j < 8; j++) { const an = (j / 8) * TAU + b; c.beginPath(); c.arc(a + Math.cos(an) * q * 0.96, b + Math.sin(an) * q * 0.96, q * 0.17, 0, TAU); c.fill(); }
    tone(p, shade(k, 0.98 + 0.3 * hi), { top: 0.3 }); c.beginPath(); c.arc(a - q * 0.12, b - q * 0.16, q * 0.84, 0, TAU); c.fill(); tone(p, shade(k, 1.16 + 0.3 * hi), { top: 0.6 }); for (const [u, v, w] of [[-0.34, -0.42, 0.3], [-0.02, -0.56, 0.22], [-0.52, -0.1, 0.2]]) { c.beginPath(); c.ellipse(a + u * q, b + v * q, w * q, w * q * 0.62, -0.5, 0, TAU); c.fill(); }
    /* the fire on the edge that faces it, from below */
    if (p.warm > 0.08) { tone(p, shade(k, 1.5), { fire: 1 }); c.beginPath(); c.arc(a, b, q, 0, TAU); c.arc(a - d * q * 0.2, b - q * 0.2, q * 0.99, 0, TAU, true); c.fill("evenodd"); }
    /* leaves cut in shadow */
    p.s(shade(k, 0.72), Math.max(1, q * 0.04)); c.lineCap = "round"; for (let j = 0; j < 5; j++) { const u = (r() - 0.4) * q * 1.1, v = (r() - 0.2) * q * 0.9; c.beginPath(); c.arc(a + u, b + v, q * 0.16, 0.3, 2.4); c.stroke(); } }
}
export function trunkOf(p, x, y, w, h, d, k = "#5a4638") { const c = p.c; c.lineCap = "round"; for (const a of [-1.2, -0.5, 0.5, 1.2]) { p.s(k, w * 0.3); c.beginPath(); c.moveTo(x + a * w * 0.3, y - w * 0.4); c.quadraticCurveTo(x + a * w * 0.7, y - 2, x + a * w * 1.15, y + Math.abs(a) * 3); c.stroke(); } tone(p, k); poly(c, [[x - w * 0.6, y], [x - w * 0.42, y - h], [x + w * 0.42, y - h], [x + w * 0.6, y]]); c.fill(); tone(p, k, { fire: 1 }); poly(c, [[x + d * w * 0.6, y], [x + d * w * 0.42, y - h], [x + d * w * 0.12, y - h], [x + d * w * 0.2, y]]); c.fill(); tone(p, k, { fire: -1 }); poly(c, [[x - d * w * 0.6, y], [x - d * w * 0.42, y - h], [x - d * w * 0.14, y - h], [x - d * w * 0.24, y]]); c.fill(); }
export const TREES = {
  /* a broad old tree: a wide crown in three storeys */
  oak(p, x, y, s, d, k = "#4a7f58") { trunkOf(p, x, y, s * 0.2, s * 0.5, d); tone(p, "#5a4638", { fire: 0.4 }); const c = p.c; p.s("#5a4638", s * 0.05); c.beginPath(); c.moveTo(x, y - s * 0.4); c.lineTo(x - s * 0.34, y - s * 0.62); c.moveTo(x, y - s * 0.44); c.lineTo(x + s * 0.36, y - s * 0.66); c.stroke(); crown(p, x, y - s * 0.72, s * 0.66, s * 0.34, shade(k, 0.9), 9, d); crown(p, x - d * s * 0.06, y - s * 1.02, s * 0.5, s * 0.26, k, 8, d); crown(p, x + d * s * 0.04, y - s * 1.26, s * 0.32, s * 0.18, shade(k, 1.1), 6, d); },
  /* a birch: a pale stem, a light and airy head */
  birch(p, x, y, s, d) { const c = p.c, w = s * 0.085; trunkOf(p, x, y, w, s * 0.86, d, "#d9d6cc"); for (let i = 0; i < 9; i++) { tone(p, "#2c2a2e", { fire: -0.2 }); c.fillRect(x - w * 0.4 + (i % 2) * w * 0.3, y - s * (0.08 + i * 0.085), w * 0.5, 2); } for (const [a, b, q] of [[-0.2, 0.78, 0.2], [0.22, 0.86, 0.2], [0, 1.02, 0.24], [-0.14, 1.2, 0.17], [0.14, 1.22, 0.15]]) crown(p, x + a * s, y - b * s, s * q, s * q * 0.62, "#7fb068", 5, d); },
  /* a fir, seen from above its skirts: rings of boughs, each with a lit rim */
  fir(p, x, y, s, d, k = "#2f6a52") { const c = p.c, n = 6; tone(p, "#4d392c"); c.fillRect(x - s * 0.03, y - s * 0.2, s * 0.06, s * 0.2); for (let i = 0; i < n; i++) { const q = 1 - i / n, cy = y - s * (0.2 + i * 0.19), rx = s * 0.36 * (0.2 + 0.8 * q), ry = rx * 0.5, pts = (rr, ry2, dy) => { const a = []; for (let j = 0; j < 22; j++) { const an = (j / 22) * TAU, m = j % 2 ? 1 : 0.74; a.push([x + Math.cos(an) * rr * m, cy + dy + Math.sin(an) * ry2 * m]); } return a; };
      tone(p, shade(k, 0.5), { fire: 0.8 }); poly(c, pts(rx * 1.04, ry * 1.04, ry * 0.36)); c.fill(); tone(p, shade(k, 0.8 + i * 0.05), { fire: -0.2 }); poly(c, pts(rx, ry, 0)); c.fill();
      tone(p, shade(k, 1.3 + i * 0.06), { fire: -0.6, top: 1 }); c.beginPath(); c.ellipse(x - rx * 0.24, cy - ry * 0.3, rx * 0.56, ry * 0.5, 0, 0, TAU); c.fill(); tone(p, shade(k, 1.5), { fire: 1 }); c.beginPath(); c.ellipse(x + d * rx * 0.5, cy + ry * 0.36, rx * 0.34, ry * 0.3, 0, 0, TAU); c.fill(); } tone(p, shade(k, 1.5), { top: 1 }); poly(c, [[x - s * 0.04, y - s * 1.3], [x, y - s * 1.46], [x + s * 0.04, y - s * 1.3]]); c.fill(); },
  /* a willow by the water: its boughs hang */
  willow(p, x, y, s, d) { const c = p.c, k = "#6a9a6a"; trunkOf(p, x, y, s * 0.16, s * 0.6, d); crown(p, x, y - s * 0.86, s * 0.56, s * 0.26, shade(k, 0.9), 8, d); c.lineCap = "round"; for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, bx = x + Math.cos(a) * s * 0.52, by = y - s * 0.84 + Math.sin(a) * s * 0.2, l = s * (0.34 + 0.22 * Math.abs(Math.sin(i * 2.3))); if (Math.sin(a) < -0.5) continue; p.s(shade(k, Math.cos(a) * d > 0 ? 1.3 : 0.8), s * 0.022); tone(p, shade(k, Math.cos(a) * d > 0 ? 1.3 : 0.8), { fire: Math.cos(a) * d > 0 ? 0.9 : -0.4 }); c.strokeStyle = c.fillStyle; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + Math.cos(a) * s * 0.1, by + l * 0.5, bx + Math.cos(a) * s * 0.04, by + l); c.stroke(); } crown(p, x - d * s * 0.04, y - s * 1.04, s * 0.38, s * 0.18, k, 6, d); },
};

