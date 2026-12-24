/* All Hands: the five places of the mail run, one for each leg, painted with the
   scenery kit (scenery/engine.js). A place is data for the kit: an hour of
   its own, a sky, and planes of far land from the sky's edge to the trees
   under the ship, each a list of parts.

   THE SHIP FLIES, so each plane repeats: what is painted over one stage's
   width joins up with itself, and the stage slides it past at its own
   speed. y is 0 at the stage's foot and up less than 0, in the kit's units;
   V is the stage's height in them. */
import { createScenery, scaleOf } from "./scenery/engine.js";
import { css, mix, lightOf } from "./scenery/light.js";
import { pine, person, poly, shade, TAU } from "./scenery/kit.js";
import { tent, rocks, cat } from "./scenery/parts.js";
import { mulberry32 } from "../util/rng.js";
import { createShip } from "./crew-ship.js";

/* Each place's light, in the form of the kit's hours. They are all given to
   the kit as its "day", so it paints once: nothing here is lit by bursts. */
export const PLACES = [
  { id: "valley", sun: [0.68, 0.47], from: -1, key: "255,214,160",
    hour: { sky: ["#5276b8", "#dcaebb", "#ffdca6"], haze: "#c3aec2", on: [0.96, 0.86, 0.82], lamps: 0.25, stars: 0 } },
  { id: "clouds", sun: [0.64, 0.6], from: 1, key: "255,208,150",
    hour: { sky: ["#3762ae", "#83ade0", "#ffd4a8"], haze: "#c9d2ec", on: [1, 0.93, 0.86], lamps: 0, stars: 0 } },
  { id: "geese", sun: [0.09, 0.17], from: -1, key: "255,244,205",
    hour: { sky: ["#2f7cbd", "#79bbe0", "#e3eed8"], haze: "#b4d2dc", on: [1, 0.99, 0.95], lamps: 0, stars: 0 } },
  { id: "storm", sun: [0.7, 0.2], from: 1, key: "170,190,235",
    hour: { sky: ["#10162a", "#283250", "#5b6580"], haze: "#414b68", on: [0.52, 0.57, 0.7], lamps: 1, stars: 0 } },
  { id: "night", sun: [0.685, 0.17], from: 1, key: "190,208,255",
    hour: { sky: ["#050a1b", "#111d48", "#33437c"], haze: "#24325f", on: [0.36, 0.42, 0.63], lamps: 1, stars: 1 } },
];

/* The light of a place, the same the kit paints it in. */
export const lightOfPlace = (leg) => lightOf({ hour: "day", own: { day: PLACES[leg].hour } });

const canvasOf = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

/* ---------------- parts the kit has not got, in its manner ---------------- */

/* A line of peaks or hills that joins up with itself. */
function ridge(p, { base, amp, step, sharp = 1, seed = 1, k, snow = 0, faces = true }) {
  const n = Math.max(4, Math.round(p.W / step)), r = mulberry32(seed * 911), c = p.c;
  const hs = Array.from({ length: n }, (_, i) => ((i & 1) ? 0.04 + r() * 0.34 : 0.55 + r() * 0.45));
  const jog = Array.from({ length: n }, () => (r() - 0.5) * 0.5);
  const at = (i) => { const j = ((i % n) + n) % n; return [-p.W / 2 + (i + jog[j]) * (p.W / n), -base - amp * hs[j]]; };
  const from = -3, to = n + 3;
  const path = () => {
    c.beginPath(); c.moveTo(at(from)[0], 8); c.lineTo(...at(from));
    for (let i = from + 1; i <= to; i++) {
      const [x, y] = at(i), [ax, ay] = at(i - 1);
      if (sharp >= 1) { c.lineTo((ax + x) / 2 + (i & 1 ? 7 : -7), (ay + y) / 2 - 4); c.lineTo(x, y); }
      else c.bezierCurveTo(ax + (x - ax) * 0.5, ay, x - (x - ax) * 0.5, y, x, y);
    }
    c.lineTo(at(to)[0], 8); c.closePath();
  };
  p.f(k); path(); c.fill();
  if (!faces) return at;
  for (let i = from; i <= to; i++) {
    const j = ((i % n) + n) % n;
    if (j & 1) continue;
    const [x, y] = at(i), [ax, ay] = at(i - 1), [bx, by] = at(i + 1);
    /* The side away from the light, down the spine of the peak. */
    p.f(shade(k, 0.8));
    poly(c, [[x, y], [bx, by], [x + (bx - x) * 0.55, -base + 6], [x + (bx - x) * 0.1, (y - base) / 2], [x + (bx - x) * 0.18, y + (by - y) * 0.35]]); c.fill();
    if (!snow || hs[j] < 0.62) continue;
    const f = snow;
    const L = (t) => [x + (ax - x) * t, y + (ay - y) * t], R = (t) => [x + (bx - x) * t, y + (by - y) * t];
    p.f("#f4f7ff");
    poly(c, [[x, y - 0.5], L(f), [x + (ax - x) * f * 0.45, y + (ay - y) * f * 0.72], [x - 2, y + (by - y) * f * 1.05], [x + (bx - x) * f * 0.4, y + (by - y) * f * 0.62], R(f * 1.1)]); c.fill();
    p.f("#c2cdea");
    poly(c, [[x, y - 0.5], R(f * 1.1), [x + (bx - x) * f * 0.4, y + (by - y) * f * 0.62], [x + 3, y + (by - y) * f * 0.8]]); c.fill();
  }
  return at;
}
/* A stand of the kit's pines along a line of land. */
function woods(p, { at, n, size, k, seed, spread = 30 }) {
  const r = mulberry32(seed * 313), W = p.W, list = [];
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + ((i + r()) / n) * W;
    list.push([x, at(x) + r() * spread, size * (0.6 + r() * 0.7)]);
  }
  list.sort((a, b) => a[1] - b[1]);
  for (const [x, y, h] of list) for (const dx of [-W, 0, W]) if (Math.abs(x + dx) < p.half + 30) pine(p, x + dx, y, h, k);
}
/* Rolling land that joins up with itself. */
function land(p, base, amp, waves, seed, k) {
  const c = p.c, at = (x) => -base - amp * (Math.sin((x / p.W) * TAU * waves + seed) * 0.62 + Math.sin((x / p.W) * TAU * (waves * 2 + 1) + seed * 3) * 0.38);
  p.f(k); c.beginPath(); c.moveTo(-p.half - 8, 8);
  for (let x = -p.half - 8; x <= p.half + 16; x += 8) c.lineTo(x, at(x));
  c.lineTo(p.half + 16, 8); c.fill();
  return at;
}
/* One heap of cloud: a flat foot and heads, lit from above. */
export function cumulus(c, x, y, w, lit, mid, low, seed, alpha = 1) {
  const r = mulberry32(seed * 77 + 5), heads = 5 + Math.floor(r() * 3), h = w * 0.34;
  c.beginPath();
  for (let i = 0; i < heads; i++) {
    const t = (i + 0.5) / heads, a = w * (0.08 + 0.13 * Math.sin(t * Math.PI) * (0.75 + r() * 0.55)), cx = x + (t - 0.5) * w * 0.86, cy = y - a * 0.62;
    c.moveTo(cx + a, cy); c.arc(cx, cy, a, 0, TAU);
  }
  c.moveTo(x, y); c.roundRect(x - w / 2, y - h * 0.3, w, h * 0.42, h * 0.21);
  const g = c.createLinearGradient(0, y - h, 0, y + h * 0.12);
  g.addColorStop(0, css(lit, alpha)); g.addColorStop(0.55, css(mid, alpha)); g.addColorStop(1, css(low, alpha));
  c.fillStyle = g; c.fill();
}
/* A bank of them across the plane. These take the sky's colors, not paint. */
function bank(p, { y, w, n, lit, mid, low, seed, alpha = 1, fill = true }) {
  const c = p.c, r = mulberry32(seed * 131), W = p.W;
  if (fill) {
    const g = c.createLinearGradient(0, -y - 4, 0, 8);
    g.addColorStop(0, css(mid, alpha)); g.addColorStop(0.5, css(low, alpha)); g.addColorStop(1, css(low, alpha));
    c.fillStyle = g; c.fillRect(-p.half - 8, -y - 4, p.half * 2 + 16, y + 16);
  }
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + ((i + r() * 0.6) / n) * W, q = w * (0.7 + r() * 0.7), yy = -y + (r() - 0.5) * w * 0.12;
    for (const dx of [-W, 0, W]) if (Math.abs(x + dx) < p.half + q) cumulus(c, x + dx, yy, q, lit, mid, low, seed * 7 + i, alpha);
  }
}
/* Mist lying in a valley: soft long ovals. */
function mist(p, y, n, color, alpha, seed) {
  const c = p.c, r = mulberry32(seed * 53), W = p.W;
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + ((i + r()) / n) * W, w = W * (0.07 + r() * 0.1), h = 10 + r() * 16, yy = -y + (r() - 0.5) * 30;
    for (const dx of [-W, 0, W]) {
      if (Math.abs(x + dx) > p.half + w) continue;
      c.save(); c.translate(x + dx, yy); c.scale(w, h);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, css(color, alpha)); g.addColorStop(0.6, css(color, alpha * 0.6)); g.addColorStop(1, css(color, 0));
      c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
    }
  }
}
/* A far cabin or two with a lit window, for the valleys at night. */
function hamlet(p, at, n, seed) {
  const c = p.c, r = mulberry32(seed * 41);
  for (let i = 0; i < n; i++) {
    const x = -p.W / 2 + ((i + r()) / n) * p.W, y = at(x) + 10 + r() * 14;
    for (let j = 0; j < 3; j++) {
      const xx = x + j * 15, w = 11, h = 8 + r() * 5;
      p.f("#8a6a5a"); c.fillRect(xx, y - h, w, h);
      p.f("#5a3f4a"); poly(c, [[xx - 2, y - h], [xx + w / 2, y - h - 7], [xx + w + 2, y - h]]); c.fill();
      p.lamp((k) => { c.fillStyle = `rgba(255,208,126,${k})`; c.fillRect(xx + 4, y - h + 2.5, 3, 3.4); });
      p.glow(xx + 5, y - h + 4, 11, 0.45);
    }
  }
}
/* A pine seen from a little above its top: whorls of boughs, one under
   another, each a ragged skirt, the side toward the light paler. */
export function crown(p, x, y, h, k, lit, from = -1) {
  const c = p.c, r = p.rand, n = 6;
  for (let i = n - 1; i >= 0; i--) {
    const t = (i + 1) / n, top = y - h + (i / n) * h * 0.74, w = h * (0.07 + 0.25 * t), bot = top + h * (0.15 + 0.08 * t), teeth = 7;
    const edge = [];
    for (let j = 0; j <= teeth; j++) {
      const a = Math.PI * (j / teeth), q = j % 2 ? 0.74 : 1;
      edge.push([x - Math.cos(a) * w * q * (0.92 + r() * 0.16), bot + Math.sin(a) * h * 0.05 * q - (j % 2 ? h * 0.018 : 0)]);
    }
    p.f(k); poly(c, [[x, top], ...edge]); c.fill();
    p.f(lit);
    const half = from < 0 ? edge.slice(0, 4) : edge.slice(-4);
    poly(c, [[x, top], ...half, [x + from * w * 0.12, bot - h * 0.04]]); c.fill();
  }
}

/* ---------------- the sky of a place ---------------- */
function heaven(place, leg) {
  return (g, { w, h, L }) => {
    const gr = g.createLinearGradient(0, 0, 0, h * 0.86);
    L.sky.forEach((c, i) => gr.addColorStop([0, 0.55, 1][i], css(c)));
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = mulberry32(400 + leg), S = Math.max(0.55, Math.min(1.2, h / 520));
    if (L.stars) {
      for (let i = 0, n = Math.min(260, (w * h) / 2400); i < n; i++) {
        const b = r() ** 4, x = r() * w, y = r() ** 1.3 * h * 0.66;
        g.globalAlpha = L.stars * (0.3 + 0.7 * r()) * (1 - (y / h) * 0.7);
        g.fillStyle = r() < 0.16 ? "#ffdcae" : r() < 0.3 ? "#b9d0ff" : "#fff8e6";
        g.beginPath(); g.arc(x, y, (0.55 + b * 1.5) * S, 0, TAU); g.fill();
      }
      g.globalAlpha = 1;
    }
    const [sx, sy] = place.sun, mx = w * sx, my = h * sy;
    const halo = (rad, color) => {
      const q = g.createRadialGradient(mx, my, 0, mx, my, rad);
      q.addColorStop(0, `rgba(${color})`); q.addColorStop(1, `rgba(${color.replace(/[\d.]+$/, "0")})`);
      g.fillStyle = q; g.fillRect(mx - rad, my - rad, rad * 2, rad * 2);
    };
    if (place.id === "night") {
      const m = 24 * S;
      halo(m * 9, "200,214,255,0.3");
      g.fillStyle = "#f4efdc"; g.beginPath(); g.arc(mx, my, m, 0, TAU); g.fill();
      g.fillStyle = "rgba(186,182,176,.55)";
      for (const [a, b, q] of [[-0.3, -0.2, 0.24], [0.28, 0.1, 0.18], [-0.05, 0.42, 0.2], [0.36, -0.42, 0.1]]) { g.beginPath(); g.arc(mx + a * m, my + b * m, q * m, 0, TAU); g.fill(); }
    } else if (place.id !== "storm") {
      halo(h * 0.75, `${place.key},0.55`);
      halo(70 * S, "255,246,214,0.9");
      g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(mx, my, 24 * S, 0, TAU); g.fill();
    }
    /* High streaks of cloud, thin and still. */
    const streak = (color, al, count, y0, y1) => {
      for (let i = 0; i < count; i++) {
        const x = ((i * 0.618 + 0.1) % 1) * w, y = h * (y0 + ((i * 0.377 + 0.2) % 1) * (y1 - y0)), len = (90 + r() * 170) * S;
        g.fillStyle = css(color, al);
        for (let j = 0; j < 3; j++) { g.beginPath(); g.ellipse(x + j * len * 0.3, y + j * 5 * S, len * (0.6 - j * 0.12), (3.2 - j * 0.6) * S, 0, 0, TAU); g.fill(); }
      }
    };
    if (place.id === "valley") streak([255, 190, 170], 0.55, 7, 0.14, 0.5);
    if (place.id === "clouds") streak([255, 232, 214], 0.45, 6, 0.05, 0.4);
    if (place.id === "geese") streak([255, 255, 255], 0.5, 10, 0.06, 0.45);
    if (place.id === "night") streak([86, 104, 160], 0.22, 5, 0.3, 0.55);
  };
}

/* ---------------- the planes of each place ---------------- */
function planesOf(leg, V) {
  const P = [];
  const plane = (speed, far, paint, more) => P.push({ speed, far, tall: V, deep: 8, paint, ...more });
  if (leg === 0) {
    /* Morning valley: peaks, wooded shoulders, the valley floor in mist and
       the river a long way down. */
    plane(3, 0.5, (p) => { ridge(p, { base: V * 0.27, amp: V * 0.27, step: 190, seed: 3, k: "#4a559a", snow: 0.36 }); });
    plane(7, 0.28, (p) => { ridge(p, { base: V * 0.21, amp: V * 0.15, step: 150, sharp: 0, seed: 9, k: "#2f6a62", faces: false }); woods(p, { at: (x) => -V * 0.24, n: Math.round(p.W / 14), size: V * 0.065, k: "#224e50", seed: 4, spread: V * 0.07 }); mist(p, V * 0.21, 9, [250, 228, 224], 0.6, 6); });
    plane(12, 0.12, (p) => {
      const at = land(p, V * 0.17, V * 0.035, 3, 1.4, "#6f9458");
      land(p, V * 0.09, V * 0.025, 4, 4, "#87a85c");
      /* The river, winding and widening along the floor. */
      const c = p.c, W = p.W, riv = (x) => -V * 0.12 + Math.sin((x / W) * TAU * 3) * V * 0.035 + Math.sin((x / W) * TAU * 8 + 2) * V * 0.012;
      const wide = (x) => V * (0.024 + 0.014 * Math.sin((x / W) * TAU * 5 + 1));
      const water = (grow, col) => {
        p.f(col); c.beginPath();
        for (let x = -p.half - 8; x <= p.half + 16; x += 8) c[x === -p.half - 8 ? "moveTo" : "lineTo"](x, riv(x) - wide(x) / 2 - grow);
        for (let x = p.half + 16; x >= -p.half - 8; x -= 8) c.lineTo(x, riv(x) + wide(x) / 2 + grow);
        c.closePath(); c.fill();
      };
      water(3, "#4f6a48"); water(0, "#4f86c0"); water(-V * 0.007, "#86bbe6");
      p.s("#ffe9d0", 1.4); c.lineCap = "round"; c.beginPath();
      for (let i = 0; i < W / 36; i++) { const x = -W / 2 + i * 36 + ((i * 37) % 19), y = riv(x) + ((i * 13) % 7) - 3; c.moveTo(x, y); c.lineTo(x + 5 + (i % 4) * 3, y); }
      c.stroke();
      hamlet(p, at, 3, 5);
      woods(p, { at: (x) => -V * 0.15, n: Math.round(p.W / 60), size: V * 0.045, k: "#3f6e4c", seed: 8, spread: V * 0.09 });
      mist(p, V * 0.16, 12, [255, 236, 226], 0.7, 12);
      mist(p, V * 0.07, 7, [255, 232, 222], 0.55, 14);
    });
    plane(26, 0.06, (p) => { const at = land(p, V * 0.035, V * 0.028, 5, 2.2, "#4c7a4e"); woods(p, { at, n: Math.round(p.W / 30), size: V * 0.085, k: "#2c5a45", seed: 21, spread: V * 0.05 }); });
  } else if (leg === 1) {
    /* The cloud bank: peaks standing out of a sea of cloud. */
    const lit = [255, 240, 224], mid = [226, 214, 232], low = [160, 168, 208];
    plane(2.5, 0.6, (p) => { ridge(p, { base: V * 0.14, amp: V * 0.34, step: 330, seed: 5, k: "#4d5d96", snow: 0.36 }); bank(p, { y: V * 0.2, w: V * 0.3, n: Math.round(p.W / (V * 0.2)), lit: [246, 222, 226], mid: [196, 190, 226], low: [150, 160, 208], seed: 2 }); });
    plane(9, 0.2, (p) => { bank(p, { y: V * 0.13, w: V * 0.34, n: Math.round(p.W / (V * 0.24)), lit, mid, low, seed: 3 }); });
    plane(20, 0.04, (p) => { bank(p, { y: V * 0.045, w: V * 0.42, n: Math.round(p.W / (V * 0.3)), lit: [255, 248, 236], mid: [236, 222, 236], low: [172, 176, 216], seed: 8 }); });
  } else if (leg === 2) {
    /* Goose weather: a windy lake, far hills, and a near shore of pines. */
    plane(3, 0.62, (p) => { ridge(p, { base: V * 0.3, amp: V * 0.17, step: 210, seed: 12, k: "#557aa8", snow: 0.3 }); });
    plane(8, 0.34, (p) => { const at = land(p, V * 0.29, V * 0.04, 5, 0.7, "#5d8a68"); woods(p, { at, n: Math.round(p.W / 24), size: V * 0.045, k: "#3b6a55", seed: 6, spread: V * 0.02 }); });
    plane(10, 0.1, (p) => {
      const c = p.c, top = V * 0.25, gr = c.createLinearGradient(0, -top, 0, 0);
      gr.addColorStop(0, "#a9d3e2"); gr.addColorStop(0.35, "#5a9fc8"); gr.addColorStop(1, "#2a618c");
      c.fillStyle = gr; c.fillRect(-p.half - 8, -top, p.half * 2 + 16, top + 8);
      const r = mulberry32(77), W = p.W;
      for (let i = 0; i < 150; i++) {
        const t = r() ** 1.4, x = -W / 2 + r() * W, y = -top + 4 + t * (top - 6), len = 5 + t * 34;
        for (const dx of [-W, 0, W]) { if (Math.abs(x + dx) > p.half + len) continue; p.s(r() < 0.35 ? "#f2fbff" : "#8ec4dd", 1 + t * 2.2); c.lineCap = "round"; c.beginPath(); c.moveTo(x + dx - len, y); c.quadraticCurveTo(x + dx, y - 2 - t * 3, x + dx + len, y); c.stroke(); }
      }
      /* Two small sails leaning in the wind. */
      for (const [fx, fy, s, k] of [[-0.3, 0.16, 1, "#f3e8d2"], [0.24, 0.2, 0.75, "#d8605a"]]) {
        const x = fx * W, y = -V * fy;
        p.f(k); poly(c, [[x, y - 34 * s], [x + 20 * s, y - 5 * s], [x + 1, y - 5 * s]]); c.fill(); p.f("#f3e8d2"); poly(c, [[x - 2, y - 27 * s], [x - 14 * s, y - 5 * s], [x - 2, y - 5 * s]]); c.fill();
        p.f("#5a3a2a"); poly(c, [[x - 18 * s, y - 4 * s], [x + 22 * s, y - 4 * s], [x + 13 * s, y + 2 * s], [x - 12 * s, y + 2 * s]]); c.fill();
      }
    });
    plane(28, 0.04, (p) => { const at = land(p, V * 0.02, V * 0.035, 3, 5, "#6e8c46"); rocks(p, -p.half, -p.W * 0.36, -V * 0.02, 12); woods(p, { at, n: Math.round(p.W / 38), size: V * 0.1, k: "#2f6048", seed: 31, spread: V * 0.04 }); });
  } else if (leg === 3) {
    /* The long storm: black heads of cloud over dark slopes. */
    plane(5, 0.3, (p) => { bank(p, { y: V * 0.74, w: V * 0.55, n: Math.round(p.W / (V * 0.36)), lit: [92, 102, 134], mid: [66, 74, 104], low: [44, 52, 80], seed: 4, fill: false }); }, { sky: true });
    plane(3, 0.55, (p) => { ridge(p, { base: V * 0.22, amp: V * 0.23, step: 200, seed: 17, k: "#3d4766" }); });
    plane(9, 0.34, (p) => { const at = ridge(p, { base: V * 0.13, amp: V * 0.17, step: 170, seed: 23, k: "#2f3e55", faces: true }); woods(p, { at: () => -V * 0.15, n: Math.round(p.W / 26), size: V * 0.06, k: "#24384a", seed: 9, spread: V * 0.05 }); mist(p, V * 0.15, 8, [120, 134, 170], 0.45, 9); });
    plane(27, 0.08, (p) => { const at = land(p, V * 0.04, V * 0.035, 4, 0.3, "#3a5148"); woods(p, { at, n: Math.round(p.W / 28), size: V * 0.1, k: "#2a4a48", seed: 44, spread: V * 0.05 }); });
  } else {
    /* Night landing: snow peaks under the moon, lit windows below. */
    plane(3, 0.5, (p) => { ridge(p, { base: V * 0.24, amp: V * 0.26, step: 200, seed: 29, k: "#6a78b0", snow: 0.4 }); });
    plane(7, 0.3, (p) => { const at = ridge(p, { base: V * 0.16, amp: V * 0.14, step: 160, sharp: 0, seed: 33, k: "#465a86", faces: false }); woods(p, { at: () => -V * 0.19, n: Math.round(p.W / 22), size: V * 0.05, k: "#34507a", seed: 14, spread: V * 0.04 }); });
    plane(12, 0.14, (p) => { const at = land(p, V * 0.11, V * 0.03, 3, 2, "#506a8a"); hamlet(p, at, 7, 11); woods(p, { at: () => -V * 0.09, n: Math.round(p.W / 46), size: V * 0.055, k: "#2e5468", seed: 18, spread: V * 0.07 }); mist(p, V * 0.07, 7, [126, 144, 200], 0.4, 3); });
    plane(27, 0.04, (p) => { const at = land(p, V * 0.03, V * 0.03, 5, 3.1, "#3d6660"); woods(p, { at, n: Math.round(p.W / 30), size: V * 0.09, k: "#2b5456", seed: 51, spread: V * 0.05 }); });
  }
  return P;
}

/* The trees right under the ship, seen from above their tops: two planes,
   painted so that their highest tips stand at y = 0 of each picture. */
function crownsOf(leg, V, tall) {
  const set = [["#24503e", "#5c9a62", "#17362e"], ["#35605c", "#5f8a78", "#27464c"], ["#2e6444", "#5a9a5c", "#1f4634"], ["#213c42", "#375a58", "#172b34"], ["#1f4650", "#33697a", "#152f3e"]][leg];
  const make = (speed, size, gapOf, k, lit, seed, stagger) => ({
    speed, far: 0, tall: V, deep: 8,
    paint: (p) => {
      const r = mulberry32(seed + leg * 7), W = p.W, n = Math.round(W / (size * gapOf)), c = p.c;
      /* Row on row down the band, so that it is forest however far it rises. */
      const list = [];
      for (let row = 0; row * size * 0.4 + stagger < tall; row++) for (let i = 0; i < n; i++) list.push([-W / 2 + ((i + (row % 3) * 0.33 + r() * 0.7) / n) * W, size * (0.72 + r() * 0.42), stagger + row * size * 0.4 + r() * size * 0.3, row]);
      list.sort((a, b) => a[2] - b[2]);
      p.f(k); c.fillRect(-p.half - 8, -tall + size * 0.66, p.half * 2 + 16, tall);
      /* Only the top row catches the light; lower ones sink into shade. */
      const deep = css(mix(k, lit, 0.3));
      const hex = (c) => "#" + c.match(/[\d.]+/g).slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
      for (const [x, h, drop, row] of list) for (const dx of [-W, 0, W]) if (Math.abs(x + dx) < p.half + h) crown(p, x + dx, -tall + drop + h, h, k, row ? hex(deep) : lit, PLACES[leg].from);
    },
  });
  return [make(62, tall * 0.92, 0.36, set[2], set[0], 5, 0), make(62, tall * 0.78, 0.46, set[0], set[1], 9, tall * 0.34)];
}

const geometry = (w, h, dpr) => ({ S: scaleOf(h), res: Math.min(dpr, 2), V: h / scaleOf(h) });

/* Everything of one place for one size of stage. */
export function buildPlace(leg, w, h, dpr, crownTall) {
  const place = PLACES[leg], { S, res, V } = geometry(w, h, dpr);
  const def = {
    seed: 11 + leg, hours: { day: place.hour }, heaven: heaven(place, leg),
    planes: [...planesOf(leg, V), ...crownsOf(leg, V, crownTall / S)],
  };
  const sc = createScenery(def, { w, h, dpr: res, hour: "day", reduced: true });
  const sky = canvasOf(w * res, h * res), g = sky.getContext("2d");
  g.scale(res, res); sc.sky(g);
  /* Each plane cut to what is painted on it: a frame only lays these down. */
  /* The two planes of treetops move as one, so they are one picture. */
  const planes = sc.planes.slice(0, -1);
  planes[planes.length - 1].base.cv.getContext("2d").setTransform(1, 0, 0, 1, 0, 0);
  planes[planes.length - 1].base.cv.getContext("2d").drawImage(sc.planes[sc.planes.length - 1].base.cv, 0, 0);
  const layers = planes.map((pl, i) => {
    const { cv, pad } = pl.base, sx = Math.round(pad * S * res), sw = Math.round(w * res);
    let top = 0;
    const probe = canvasOf(64, Math.ceil(cv.height / 4)), pc = probe.getContext("2d", { willReadFrequently: true });
    pc.drawImage(cv, sx, 0, sw, cv.height, 0, 0, probe.width, probe.height);
    const data = pc.getImageData(0, 0, probe.width, probe.height).data;
    for (let y = 0; y < probe.height; y++) { let any = false; for (let x = 0; x < probe.width; x++) if (data[(y * probe.width + x) * 4 + 3]) { any = true; break; } if (any) { top = Math.max(0, (y - 2) * 4); break; } }
    const out = canvasOf(sw, cv.height - top);
    out.getContext("2d").drawImage(cv, sx, top, sw, out.height, 0, 0, sw, out.height);
    cv.width = cv.height = 1;
    const front = i === planes.length - 1;
    return { cv: out, y: top / res, w, h: out.height / res, speed: def.planes[i].speed, front };
  });
  return { sky, layers };
}

/* ---------------- the camp at the end of a leg ---------------- */
/* A rock standing out of the trees, with tents, a fire, a flag, a mail
   post, and people who wave. size: the camp's width in px. */
export function buildCamp(leg, size, deep, dpr, ready = null) {
  const place = PLACES[leg], res = Math.min(dpr, 2);
  const u = size / 320, w = Math.ceil(size * 1.5), up = 150 * u, h = Math.ceil(up + deep);
  /* ready: the still part, painted ahead. */
  const c = ready || canvasOf(w * res, h * res), ctx = ready ? canvasOf(1, 1).getContext("2d") : c.getContext("2d");
  const L = lightOfPlace(leg), rand = mulberry32(901 + leg);
  const painter = (g) => ({
    c: g, L, rand, half: 400, W: 800, far: 0,
    f: (k) => { g.fillStyle = css(L.paint(k, 0.04)); }, s: (k, t) => { g.strokeStyle = css(L.paint(k, 0.04)); g.lineWidth = t; },
    lamp: (draw) => { if (!L.lamps) return; g.save(); draw(L.lamps); g.restore(); },
    glow: (x, y, r, a) => { if (!L.lamps) return; g.save(); g.globalCompositeOperation = "lighter"; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,190,96,${a * L.lamps})`); q.addColorStop(1, "rgba(255,170,80,0)"); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); },
    smoke: () => {},
  });
  ctx.scale(res * u, res * u);
  ctx.translate(w / 2 / u, up / u);
  const p = painter(ctx), g = ctx, D = deep / u;
  /* The rock: a flat top and broken sides going down out of sight. */
  const face = (pts, k) => { p.f(k); poly(g, pts); g.fill(); };
  face([[-168, 0], [172, 0], [190, 34], [176, 52], [214, 110], [206, D], [-222, D], [-206, 92], [-222, 70], [-184, 36], [-190, 16]], "#7d7890");
  face([[52, 4], [172, 0], [190, 34], [176, 52], [214, 110], [206, D], [96, D], [104, 96], [70, 58]], "#575370");
  face([[-190, 16], [-112, 14], [-126, 56], [-96, 96], [-118, D], [-222, D], [-206, 92], [-222, 70], [-184, 36]], "#9c95a8");
  face([[-60, 16], [14, 20], [-6, 74], [26, 126], [-22, D], [-48, 110], [-30, 66]], "#66617c");
  face([[-176, -3], [174, -3], [186, 14], [148, 9], [132, 22], [96, 11], [52, 19], [14, 9], [-36, 21], [-76, 10], [-122, 20], [-150, 9], [-188, 17]], leg === 0 || leg === 2 ? "#7fa85a" : "#eef3fb");
  for (const [x, hh] of [[-150, 62], [-128, 44], [154, 70], [136, 46]]) pine(p, x, 2, hh, "#2f5c48");
  tent(p, -76, 0, 76, 62, "#c8503c", "#f3e8d2");
  tent(p, 6, -1, 62, 50, "#3f8f86", "#f3e8d2");
  /* The mail post: a box on a stake, a letter on its door, a small roof. */
  p.f("#6b4a32"); g.fillRect(80, -38, 7, 40);
  p.f("#b8382f"); g.beginPath(); g.roundRect(67, -64, 34, 28, 4); g.fill();
  p.f("#7a2a26"); poly(g, [[62, -61], [84, -76], [106, -61]]); g.fill();
  p.f("#f7f0dc"); g.fillRect(73, -56, 22, 14);
  p.s("#8a3b34", 1.8); g.beginPath(); g.moveTo(73, -56); g.lineTo(84, -48); g.lineTo(95, -56); g.stroke();
  /* The fire's stones and logs, and the flag's pole. */
  p.s("#4a3428", 6); g.lineCap = "round"; g.beginPath(); g.moveTo(34, -2); g.lineTo(60, -7); g.moveTo(34, -7); g.lineTo(60, -2); g.stroke();
  p.f("#5b5f6e"); for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(32 + i * 5, 1, 4.4, 3, 0, 0, TAU); g.fill(); }
  p.s("#e9e4d2", 3.2); g.beginPath(); g.moveTo(122, 0); g.lineTo(122, -126); g.stroke();
  p.f("#d9b04c"); g.beginPath(); g.arc(122, -128, 4, 0, TAU); g.fill();
  p.glow(47, -12, 90, 0.4);
  const paint = (k) => css(L.paint(k, 0.02));
  const glow = canvasOf(128, 128), gg = glow.getContext("2d"), q = gg.createRadialGradient(64, 64, 0, 64, 64, 64);
  q.addColorStop(0, "rgba(255,180,80,.42)"); q.addColorStop(1, "rgba(255,160,70,0)"); gg.fillStyle = q; gg.fillRect(0, 0, 128, 128);
  const FOLK = [{ x: -122, coat: "#2f5d73", hair: "#2a1f1c", skin: "#c98f66", turn: -1 }, { x: -34, coat: "#d9a441", hair: "#4b3022", skin: "#e8bd98", turn: 1, does: "points" }, { x: 26, coat: "#8a3b34", hair: "#1c1a20", skin: "#8d5a3c", turn: -1 }, { x: 143, coat: "#6b4a7c", hair: "#8a5a34", skin: "#d9a27c", turn: -1 }];
  /* One frame, with the ground of the camp at (x, y). flag: 0 to 1. */
  function draw(out, x, y, t, flag, still) {
    out.drawImage(c, x - w / 2, y - up, w, h);
    out.save(); out.translate(x, y); out.scale(u, u);
    const fy = -62 - flag * 58, wave = still ? 0 : Math.sin(t * 4) * 4;
    out.fillStyle = paint("#d8433b"); out.beginPath(); out.moveTo(121, fy - 4); out.quadraticCurveTo(100, fy - 8 + wave, 80, fy + 6 + wave * 0.6); out.quadraticCurveTo(100, fy + 10 + wave, 121, fy + 18); out.fill();
    FOLK.forEach((f, i) => {
      const beat = still ? 0.7 : 0.6 + 0.4 * Math.sin(t * 5 + i * 1.7);
      person(out, paint, f.x, 0, 46, { coat: f.coat, hair: f.hair, skin: f.skin, does: f.does || "cheers", up: beat, turn: f.turn, hat: i % 3 === 0 ? "#2c3040" : null });
    });
    cat(out, { k: () => paint, t, reduced: still }, -48, 1);
    out.globalCompositeOperation = "lighter"; out.drawImage(glow, -13, -74, 120, 120); out.globalCompositeOperation = "source-over";
    for (const [dx, hh, col, ph] of [[-6, 24, "#f3924e", 0], [6, 20, "#f3924e", 2], [0, 34, "#ff9a3c", 1], [0, 20, "#ffd45c", 4], [0, 10, "#fff1c0", 3]]) {
      const hgt = hh * (still ? 1 : 0.9 + 0.12 * Math.sin(t * 9 + ph)), sw = still ? 0 : Math.sin(t * 6 + ph) * 2.4, wd = hh * 0.3;
      out.fillStyle = col; out.beginPath(); out.moveTo(47 + dx - wd, -4); out.quadraticCurveTo(47 + dx - wd, -hgt * 0.5, 47 + dx + sw, -hgt - 4); out.quadraticCurveTo(47 + dx + wd, -hgt * 0.5, 47 + dx + wd, -4); out.fill();
    }
    out.restore();
  }
  return { draw, w, u, still: c };
}

/* ---------------- all that a leg needs painted ---------------- */
/* Run in a worker ahead of the leg (crew-paint.js), or here at once if
   none was painted in time. size: the stage and its measures. */
export function paintAll(leg, { w, h, dpr, crownTall, campSize, campDeep, ship }) {
  const { sky, layers } = buildPlace(leg, w, h, dpr, crownTall);
  const L = lightOfPlace(leg), r = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  /* Banks of fog: two pictures that slide, one behind the ship, one over it.
     Only the band that has cloud in it is kept. */
  const pale = mix(L.sky[1], "#ffffff", leg >= 3 ? 0.34 : 0.72), shadow = mix(L.sky[1], L.haze, 0.5);
  const banks = [[[0.34, 7, 0.26], [0.72, 6, 0.34]], [[0.84, 2, 0.15], [1.0, 5, 0.26], [1.12, 6, 0.34]]].map((rows, i) => {
    const top = Math.max(0, Math.min(...rows.map(([y, , size]) => y - size * 1.6 - 0.05))) * h;
    const c = canvasOf(w * dpr, (h - top) * dpr), g = c.getContext("2d");
    g.scale(dpr, dpr); g.translate(0, -top);
    rows.forEach(([y, n, size], row) => {
      for (let k = 0; k < n; k++) {
        const x = ((k + r(k + row * 9 + i) * 0.7) / n) * w, wd = Math.max(160, h * size * 2.6) * (0.7 + r(k * 3 + row) * 0.6);
        for (const dx of [-w, 0, w]) cumulus(g, x + dx, y * h + (r(k + 40) - 0.5) * h * 0.07, wd, pale, mix(pale, shadow, 0.4), shadow, k + row * 11 + i * 29, i ? 0.46 : 0.78);
      }
    });
    return { cv: c, y: top, h: c.height / dpr };
  });
  /* One great pine top, to pass close by when all hands must duck. */
  const tall = h * 0.62, tree = canvasOf(tall * 0.8 * dpr, tall * dpr), tg = tree.getContext("2d");
  tg.scale(dpr, dpr);
  const on = L.on.map((v) => Math.min(1, v * 1.05));
  const painter = { c: tg, rand: mulberry32(3), f: (k) => { tg.fillStyle = css(mix(k, "#000000", 0).map((v, i) => v * on[i])); } };
  for (const [y, q] of [[tall, 0.66], [tall * 0.7, 0.56], [tall * 0.46, 0.46]]) crown(painter, tall * 0.4, y, tall * q, "#1f4436", "#38705a", PLACES[leg].from);
  const camp = buildCamp(leg, campSize, campDeep, dpr).still;
  const cloth = createShip(L, PLACES[leg].from, PLACES[leg].key).prepaint(ship);
  return { leg, cloth, sky, layers, banks, tree: { cv: tree, w: tall * 0.8, h: tall }, camp };
}
