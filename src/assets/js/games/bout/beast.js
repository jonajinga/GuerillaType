/* What every boss has in common, whatever its body: a set of springs that
   carry it from pose to pose, so that no pose is ever cut to; its armor,
   plate by plate, cracked and broken by the harm done; and its anger.

   The creature itself (backspace.js, shift.js) gives: where its armor sits,
   what each pose asks of the springs, and how to draw it. It knows nothing
   of the rules: it is told `pose`, `hp` (1 to 0), and `anger` (0 to 1), and
   that it was struck, how hard, and from where. */
import { mulberry32, clamp, ease, sprite, lay, keycap, cracks, TAU } from "./lit.js";

/* One number on a spring: `at` goes to `to`, `v` is how fast. */
export function springs(first) {
  const s = {}; for (const [k, [at, stiff = 60, damp = 9]] of Object.entries(first)) s[k] = { at, to: at, v: 0, stiff, damp };
  return {
    s, go(o) { for (const k in o) if (s[k]) s[k].to = o[k]; }, set(o) { for (const k in o) if (s[k]) { s[k].at = s[k].to = o[k]; s[k].v = 0; } }, kick(o) { for (const k in o) if (s[k]) s[k].v += o[k]; },
    step(dt, still) { for (const k in s) { const q = s[k]; if (still) { q.at = q.to; q.v = 0; continue; } for (let n = Math.ceil(dt / 0.012), h = dt / n; n > 0; n--) { q.v += ((q.to - q.at) * q.stiff - q.v * q.damp) * h; q.at += q.v * h; } } },
    get(k) { return s[k].at; },
  };
}

/* The armor. `list` is [{ w, h, col, legend, moss, face }], in the order they
   break. Health is shared out among them: a plate goes in four steps, whole,
   cracked, cracked through, and gone. */
export function armor(list, scale, seed) {
  const n = list.length;
  const plates = list.map((o, i) => ({ ...o, i, level: 0, gone: false, shove: 0, pics: [] }));
  const pic = (q, level) => (q.pics[level] ||= sprite([-q.w * 0.62, -q.h * 0.62, q.w * 1.24, q.h * 1.24], scale, (c) => { if (q.paint) q.paint(c, q); else keycap(c, q.w, q.h, { ...q, rand: mulberry32(seed + q.i * 7) }); if (level) cracks(c, q.w * (q.paint ? 0.5 : 0.72), q.h * (q.paint ? 0.6 : 0.72), level, seed + q.i * 31); }));
  for (const q of plates) pic(q, 0);
  return {
    plates, n,
    /* The plate now being broken: the one a shot is aimed at. */
    get next() { return plates.find((q) => !q.gone) || plates[n - 1]; },
    /* Returns the plates that broke, and whether one cracked further. */
    health(f) {
      const harm = clamp(1 - f) * n, broke = []; let cracked = null;
      for (const q of plates) { const h = harm - q.i, level = h >= 1 - 1e-6 ? 4 : h >= 0.66 ? 3 : h >= 0.33 ? 2 : h > 0.02 ? 1 : 0; if (q.gone || level <= q.level) continue; q.level = Math.min(3, level); if (level === 4) { q.gone = true; broke.push(q); } else cracked = q; }
      return { broke, cracked };
    },
    /* Paints one plate's next state ahead of need; false when all are done. */
    warm() { for (let level = 1; level < 4; level++) for (const q of plates) if (!q.pics[level]) { pic(q, level); return true; } return false; },
    whole() { for (const q of plates) { q.level = 0; q.gone = false; q.shove = 0; } },
    step(dt) { for (const q of plates) q.shove = Math.max(0, q.shove - dt * 6); },
    key: (on) => plates.reduce((k, q) => (q.on === on ? `${k}${q.gone ? 4 : q.level}` : k), ""),
    draw(g, q, x, y, a = 0, s = 1) { q.x = x; q.y = y; q.a = a; if (q.gone) return; g.save(); g.translate(x, y); g.rotate(a + q.shove * 0.08); g.scale(s * (1 - q.shove * 0.06), s * (1 - q.shove * 0.06)); lay(g, pic(q, q.level)); g.restore(); },
    pic,
  };
}

/* The pieces of a broken plate, and anything else that flies and falls. */
export function debris(max = 60) {
  const all = [];
  return {
    all,
    /* A plate in four pieces, from a point in the stage's own pixels. */
    shatter(cv, x, y, w, h, a, vx, vy, r = Math.random) { for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { if (all.length >= max) all.shift(); const c = Math.cos(a), s = Math.sin(a), ox = (u - 0.5) * w * 0.5, oy = (v - 0.5) * h * 0.5; all.push({ cv, u, v, w: w / 2, h: h / 2, x: x + ox * c - oy * s, y: y + ox * s + oy * c, a, vx: vx * (0.6 + r() * 0.8) + ox * 5, vy: vy * (0.7 + r() * 0.6) + oy * 4, va: (r() - 0.5) * 12, t: 0 }); } },
    step(dt, { fall = 1200, floor = 1e9, land = () => {} }) { for (let i = all.length - 1; i >= 0; i--) { const q = all[i]; q.t += dt; q.vy += fall * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; if (q.y > floor || q.t > 4) { all.splice(i, 1); if (q.y > floor) land(q); } } },
    draw(g) { for (const q of all) { g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.drawImage(q.cv, q.u * q.cv.width / 2, q.v * q.cv.height / 2, q.cv.width / 2, q.cv.height / 2, -q.w / 2, -q.h / 2, q.w, q.h); g.restore(); } },
  };
}
/* Parts that do not move against one another are kept as one picture, and
   made again only when `key` changes: a plate cracked, or the glow under the
   coat went up a step. A frame then lays down a handful of pictures. */
export function kept(box, scale, draw) { let was = null, pic = null; return (key, ...a) => { if (key === was) return pic; was = key; if (!pic) return (pic = sprite(box, scale, (c) => draw(c, ...a))); const c = pic.cv.getContext("2d"); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, pic.cv.width, pic.cv.height); c.restore(); draw(c, ...a); return pic; }; }
export { clamp, ease, TAU };
