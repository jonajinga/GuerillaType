/* The painter of the bout games (Boss Battle, Boss raid, Tug of War): a
   creature or a place is painted once, in parts, and each part is kept as a
   small picture of its own. A frame only lays the parts down, turned and
   moved. So a scale, a scratch, and a rivet cost nothing while a person
   types.

   litPainter gives the painter `p` that the scenery's kit asks for
   (scenery/kit.js), in the light of a place: call p.at(x, y) and the paint
   that follows is in the light that falls there, as in Keep the Fire. */
import { lightOf, css, rgb, mix } from "../../src/assets/js/games/scenery/light.js";
import { mulberry32 } from "../../src/assets/js/util/rng.js";

export { css, rgb, mix, mulberry32 };
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
/* Out past the mark and back, as a heavy thing settles. */
export const spring = (t, n = 2.2, d = 4) => (t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(n * TAU * t));
export const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
export const P = (d) => new Path2D(d);
export const poly = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
export const ell = (c, x, y, rx, ry = rx, a = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a, 0, TAU); c.fill(); };

export function litPainter({ hour = "night", season = "summer", lights = [], ambient = [0.2, 0.27, 0.44], gain = 0.8, seed = 1 } = {}) {
  const L = lightOf({ hour, season });
  let lit = ambient;
  const paintOf = (c) => { const own = rgb(c), n = L.paint(own, 0); return css([0, 1, 2].map((i) => n[i] + own[i] * lit[i] * gain)); };
  const p = {
    c: null, L, bare: true, topLight: 0.5, warm: 0, W: 0, half: 0, rand: mulberry32(seed), lights,
    f: (c) => { p.c.fillStyle = paintOf(c); }, s: (c, w) => { p.c.strokeStyle = paintOf(c); p.c.lineWidth = w; },
    of: paintOf, lamp: (f) => f(1), smoke: () => { p.rand(); p.rand(); }, see: () => true,
    glow(x, y, r, a, col = [255, 180, 96]) { const c = p.c; c.save(); c.globalCompositeOperation = "lighter"; const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, css(col, a)); q.addColorStop(0.4, css(col, a * 0.36)); q.addColorStop(1, css(col, 0)); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); },
    lightAt(x, y) { const o = [...ambient]; for (const v of lights) { const q = v.k * Math.max(0, 1 - Math.hypot((x - v.x) / v.r, (y - v.y) / (v.ry || v.r))) ** 1.4; for (let i = 0; i < 3; i++) o[i] += (v.c[i] / 255) * q; } return o; },
    at(x, y) { lit = p.lightAt(x, y); return p; },
    flat(v = ambient) { lit = v; return p; },
  };
  return p;
}

/* ---- a form in three tones ---- */
/* The rim of a shape on one side: what is inside it and outside the same
   shape moved by (dx, dy). It shades any shape along its own edge. */
export function rim(c, path, dx, dy, paint, alpha = 1) {
  c.save(); c.clip(path); const q = new Path2D(); q.rect(-4000, -4000, 8000, 8000); q.addPath(path, new DOMMatrix([1, 0, 0, 1, dx, dy]));
  c.globalAlpha *= alpha; c.fillStyle = paint; c.fill(q, "evenodd"); c.restore();
}
/* Asked for many times a frame, so each answer is kept. */
const tints = new Map();
export const tint = (h, k) => { const id = `${h}${k}`; let v = tints.get(id); if (!v) { if (tints.size > 4000) tints.clear(); tints.set(id, (v = css(rgb(h).map((n) => (k < 1 ? n * k : n + (255 - n) * (k - 1)))))); } return v; };
/* Base, a broad shade away from the light, a narrow deep one, and the light. */
export function form(c, path, col, { d = 8, dark = 0.62, deep = 0.42, light = 1.28, lx = 1, ly = 1, edge = null } = {}) {
  c.fillStyle = tint(col, 1); c.fill(path);
  rim(c, path, -d * 1.5 * lx, -d * 1.5 * ly, tint(col, dark), 0.75); rim(c, path, -d * 0.6 * lx, -d * 0.6 * ly, tint(col, deep), 0.7);
  rim(c, path, d * 0.5 * lx, d * 0.5 * ly, tint(col, light), 0.85);
  if (edge) { c.save(); c.strokeStyle = edge; c.lineWidth = 2; c.lineJoin = "round"; c.stroke(path); c.restore(); }
}
export const within = (c, path, draw) => { c.save(); c.clip(path); draw(c); c.restore(); };

/* ---- pictures kept ---- */
/* A part painted once: box [x, y, w, h] in its own units, at `s` pixels a unit. */
export function sprite([x, y, w, h], s, draw) { const cv = canvas(w * s, h * s), c = cv.getContext("2d"); c.setTransform(s, 0, 0, s, -x * s, -y * s); c.lineCap = "round"; c.lineJoin = "round"; draw(c); return { cv, x, y, w, h }; }
export const lay = (g, s, a = 1) => { if (a <= 0) return; if (a < 1) { const w = g.globalAlpha; g.globalAlpha = w * a; g.drawImage(s.cv, s.x, s.y, s.w, s.h); g.globalAlpha = w; } else g.drawImage(s.cv, s.x, s.y, s.w, s.h); };
/* The same shape in one flat paint, for a rim of light behind it or a flush over it. */
export function flat(s, paint) { const cv = canvas(s.cv.width, s.cv.height), c = cv.getContext("2d"); c.drawImage(s.cv, 0, 0); c.globalCompositeOperation = "source-in"; c.fillStyle = paint; c.fillRect(0, 0, cv.width, cv.height); return { ...s, cv }; }

/* ---- keys, the armor and the shot of these games ---- */
export function keycap(c, w, h, { col = "#b4623a", legend = "", moss = null, rand = Math.random, wear = 1, ink = null } = {}) {
  const r = Math.min(w, h) * 0.17, skirt = new Path2D(), top = new Path2D(); skirt.roundRect(-w / 2, -h / 2, w, h, r); top.roundRect(-w * 0.38, -h * 0.42, w * 0.76, h * 0.72, r * 0.9);
  c.fillStyle = tint(col, 0.5); c.fill(skirt); rim(c, skirt, w * 0.1, h * 0.06, tint(col, 0.95), 0.8); rim(c, skirt, -w * 0.12, -h * 0.02, tint(col, 0.32), 0.8); rim(c, skirt, 0, -h * 0.16, tint(col, 0.38), 0.7);
  c.fillStyle = tint(col, 1); c.fill(top); rim(c, top, w * 0.03, h * 0.035, tint(col, 1.42)); rim(c, top, -w * 0.05, -h * 0.05, tint(col, 0.74), 0.8);
  within(c, top, () => { const g = c.createLinearGradient(-w * 0.4, -h * 0.4, w * 0.3, h * 0.3); g.addColorStop(0, "rgba(255,255,255,.2)"); g.addColorStop(0.5, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(-w, -h, w * 2, h * 2); });
  within(c, skirt, () => {
    for (let i = 0; i < 9 * wear; i++) { const x = (rand() - 0.5) * w, y = (rand() - 0.5) * h, l = 3 + rand() * w * 0.16; c.strokeStyle = tint(col, rand() < 0.5 ? 0.5 : 1.5); c.globalAlpha = 0.5; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y + l * (rand() - 0.6)); c.stroke(); }
    c.globalAlpha = 1; if (moss) for (let i = 0; i < 16; i++) { const a = rand() * TAU, q = 0.36 + rand() * 0.2; c.fillStyle = tint(moss, 0.7 + rand() * 0.5); c.globalAlpha = 0.75; ell(c, Math.cos(a) * w * q, Math.sin(a) * h * q, 1.5 + rand() * w * 0.06, 1 + rand() * h * 0.05, rand() * 3); }
  });
  if (legend) { c.fillStyle = ink || tint(col, 0.3); c.font = `700 ${Math.round(h * 0.42)}px "JetBrains Mono",ui-monospace,monospace`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(legend, 0, -h * 0.05); c.globalAlpha = 0.35; c.fillStyle = tint(col, 1.6); c.fillText(legend, 0.8, -h * 0.05 + 1.2); c.globalAlpha = 1; c.fillStyle = ink || tint(col, 0.3); c.fillText(legend, 0, -h * 0.05); }
}
/* Cracks from where it was struck, more of them and longer at each level. */
export function cracks(c, w, h, level, seed) {
  const r = mulberry32(seed), x0 = (r() - 0.5) * w * 0.3, y0 = (r() - 0.5) * h * 0.3, n = 2 + level * 2;
  for (const [wd, k, dx] of [[2.6, "rgba(12,6,10,.9)", 0], [1, "rgba(255,226,190,.5)", 1.1]]) { const q = mulberry32(seed + 5); c.strokeStyle = k; c.lineWidth = wd; c.beginPath(); for (let i = 0; i < n; i++) { let a = (i / n) * TAU + q() * 0.8, x = x0, y = y0; c.moveTo(x + dx, y + dx); for (let j = 0; j < 1 + level; j++) { const l = Math.min(w, h) * (0.13 + q() * 0.12); a += (q() - 0.5) * 1.3; x += Math.cos(a) * l; y += Math.sin(a) * l; c.lineTo(x + dx, y + dx); if (q() < 0.4) { c.lineTo(x + dx + Math.cos(a + 1) * l * 0.6, y + dx + Math.sin(a + 1) * l * 0.6); c.moveTo(x + dx, y + dx); } } } c.stroke(); }
}
