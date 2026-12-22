/* The skylines of Fireworks (games/fireworks-sky.js): Town square,
   Harbor and Hill fair, each drawn from plain shapes and laid out to
   the stage's width, the same every time.

   placeArt(id, w, h, u) -> {
     fill      Path2D: what stands dark against the sky
     lines     Path2D: thin lines drawn over it (rigging, spokes, seams)
     lights    [[x, y, w, h, round]]: what a volley lights, in the order
               they light
     ground    y of the ground (or the water's edge) at the sides
     floorAt   x -> y of the ground there, where rockets start
     water     y the water starts at, or 0 }
   `u` is the stage's unit: its shorter measure, within bounds. */

import { mulberry32, shuffle } from "../util/rng.js";

const TAU = Math.PI * 2;
const poly = (p, pts) => { pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };

function house(p, lights, rand, x, base, w, tall, k) {
  const roof = (10 + rand() * 12) * k, top = base - tall;
  if (rand() < 0.65) poly(p, [[x, base], [x, top], [x - 3 * k, top], [x + w / 2, top - roof], [x + w + 3 * k, top], [x + w, top], [x + w, base]]);
  else {
    poly(p, [[x, base], [x, top], [x + w, top], [x + w, base]]);
    p.rect(x - 2 * k, top - 3 * k, w + 4 * k, 3 * k);
  }
  if (rand() < 0.4) p.rect(x + w * 0.7, top - roof * 1.05, 5 * k, roof);
  const cols = Math.max(2, Math.floor(w / (13 * k))), rows = tall > 32 * k ? 2 : 1;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (rand() < 0.8) lights.push([x + (w * (c + 0.5)) / cols - 2.5 * k, top + (6 + r * 14) * k, 5 * k, 7 * k, 0]);
  }
}
function tree(p, x, base, r) {
  p.rect(x - r * 0.12, base - r, r * 0.24, r);
  p.moveTo(x + r, base - r * 1.7);
  p.arc(x, base - r * 1.7, r, 0, TAU);
}

function square(w, h, u, rand) {
  const k = Math.max(0.7, Math.min(1.5, u / 420)), fill = new Path2D(), lines = new Path2D(), lights = [];
  const ground = h - Math.round(u * 0.05), tower = w * 0.68;
  let x = -8 * k, stood = false;
  while (x < w + 10) {
    if (!stood && x > tower) {
      stood = true;
      const tw = 24 * k, th = 92 * k, cx = x + tw / 2, cy = ground - th + 14 * k;
      poly(fill, [[x, ground], [x, ground - th], [x - 4 * k, ground - th], [cx, ground - th - 34 * k], [x + tw + 4 * k, ground - th], [x + tw, ground - th], [x + tw, ground]]);
      lights.push([cx - 5 * k, cy - 5 * k, 10 * k, 10 * k, 1], [cx - 3 * k, cy + 22 * k, 6 * k, 10 * k, 0]);
      x += tw + 3 * k;
      continue;
    }
    if (rand() < 0.22) { const r = (8 + rand() * 6) * k; tree(fill, x + r, ground, r); x += r * 2.1; continue; }
    const hw = (32 + rand() * 32) * k;
    house(fill, lights, rand, x, ground, hw, (18 + rand() * 26) * k, k);
    x += hw + rand() * 5 * k;
  }
  fill.rect(-5, ground - 1, w + 10, h - ground + 6);
  return { fill, lines, lights, ground, water: 0, floorAt: () => ground };
}

function harbor(w, h, u, rand) {
  const k = Math.max(0.7, Math.min(1.5, u / 420)), fill = new Path2D(), lines = new Path2D(), lights = [];
  const sea = h - Math.round(u * 0.14), narrow = w < 600;
  /* The far shore, low, with its lighthouse. */
  const shore = w * (narrow ? 0.34 : 0.28);
  fill.moveTo(-10, sea + 1);
  fill.lineTo(-10, sea - 16 * k);
  fill.quadraticCurveTo(shore * 0.6, sea - 24 * k, shore, sea + 1);
  fill.closePath();
  const lx = shore * 0.55, ly = sea - 17 * k;
  poly(fill, [[lx - 8 * k, ly + 4 * k], [lx - 5 * k, ly - 58 * k], [lx + 5 * k, ly - 58 * k], [lx + 8 * k, ly + 4 * k]]);
  fill.rect(lx - 7 * k, ly - 61 * k, 14 * k, 3 * k);
  poly(fill, [[lx - 4 * k, ly - 61 * k], [lx - 4 * k, ly - 71 * k], [lx, ly - 79 * k], [lx + 4 * k, ly - 71 * k], [lx + 4 * k, ly - 61 * k]]);
  lights.push([lx - 3 * k, ly - 70 * k, 6 * k, 7 * k, 1]);
  for (let x = 2 * k; x < lx - 34 * k; x += 36 * k) house(fill, lights, rand, x, sea - 13 * k, 27 * k, (13 + rand() * 7) * k, k * 0.9);
  /* The pier, on posts, with a shed and lamps. */
  const px = w * (narrow ? 0.62 : 0.7), deck = sea - 17 * k;
  fill.rect(px, deck, w - px + 10, 5 * k);
  for (let x = px + 5 * k; x < w + 5; x += 22 * k) fill.rect(x, deck, 4 * k, 26 * k);
  const sx = w - 58 * k, sw = 44 * k;
  poly(fill, [[sx, deck], [sx, deck - 24 * k], [sx - 4 * k, deck - 24 * k], [sx + sw / 2, deck - 40 * k], [sx + sw + 4 * k, deck - 24 * k], [sx + sw, deck - 24 * k], [sx + sw, deck]]);
  lights.push([sx + 8 * k, deck - 18 * k, 8 * k, 8 * k, 0], [sx + 26 * k, deck - 18 * k, 8 * k, 8 * k, 0]);
  for (let x = px + 12 * k; x < sx - 10 * k; x += 34 * k) {
    lines.moveTo(x, deck); lines.lineTo(x, deck - 26 * k); lines.lineTo(x + 7 * k, deck - 26 * k);
    lights.push([x + 4 * k, deck - 25 * k, 6 * k, 6 * k, 1]);
  }
  /* Boats at rest between the two. */
  const boats = narrow ? 2 : 4, from = shore * 1.15, to = px - 14 * k;
  for (let i = 0; i < boats; i++) {
    const q = k * (narrow ? 0.8 : 0.95 + rand() * 0.35), x = from + ((to - from) * (i + 0.5)) / boats, y = sea + (6 + rand() * 6) * k;
    const way = rand() < 0.5 ? -1 : 1, mast = (72 + rand() * 30) * q;
    fill.moveTo(x - way * 30 * q, y - 13 * q);
    fill.lineTo(x + way * 36 * q, y - 16 * q);
    fill.quadraticCurveTo(x + way * 28 * q, y, x + way * 18 * q, y);
    fill.lineTo(x - way * 24 * q, y);
    fill.closePath();
    fill.rect(x - 14 * q, y - 23 * q, 24 * q, 11 * q);
    fill.rect(x + way * 4 * q - 1.2 * q, y - 13 * q - mast, 2.4 * q, mast);
    lines.moveTo(x + way * 4 * q, y - 13 * q - mast); lines.lineTo(x + way * 34 * q, y - 16 * q);
    lines.moveTo(x + way * 4 * q, y - 13 * q - mast); lines.lineTo(x - way * 29 * q, y - 13 * q);
    lights.push([x - 10 * q, y - 21 * q, 5 * q, 5 * q, 0], [x + 1 * q, y - 21 * q, 5 * q, 5 * q, 0], [x + way * 4 * q - 2.5 * q, y - 17 * q - mast, 5 * q, 5 * q, 1]);
  }
  return { fill, lines, lights, ground: sea, water: sea, floorAt: () => sea };
}

function fair(w, h, u, rand) {
  const k = Math.max(0.7, Math.min(1.5, u / 420)), fill = new Path2D(), lines = new Path2D(), lights = [];
  const ground = h - Math.round(u * 0.05), narrow = w < 600, rise = u * 0.09;
  const floorAt = (x) => ground - rise * Math.sin(Math.max(0, Math.min(1, x / w)) * Math.PI);
  fill.moveTo(-10, h + 5);
  fill.lineTo(-10, ground);
  for (let i = 0; i <= 40; i++) fill.lineTo((w * i) / 40, floorAt((w * i) / 40));
  fill.lineTo(w + 10, ground);
  fill.lineTo(w + 10, h + 5);
  fill.closePath();
  /* The wheel, open so the sky shows through. */
  const wx = w * (narrow ? 0.76 : 0.7), r = (narrow ? 46 : 62) * k, wy = floorAt(wx) - r - 18 * k;
  for (const q of [r, r * 0.84]) { lines.moveTo(wx + q, wy); lines.arc(wx, wy, q, 0, TAU); }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    lines.moveTo(wx, wy); lines.lineTo(wx + Math.cos(a) * r, wy + Math.sin(a) * r);
    lights.push([wx + Math.cos(a) * r - 3.5 * k, wy + Math.sin(a) * r - 3.5 * k, 7 * k, 7 * k, 1]);
  }
  poly(fill, [[wx, wy - 4 * k], [wx + 21 * k, floorAt(wx) + 8], [wx + 15 * k, floorAt(wx) + 8], [wx, wy + 12 * k], [wx - 15 * k, floorAt(wx) + 8], [wx - 21 * k, floorAt(wx) + 8]]);
  /* Tents, each with a flag. */
  const tents = narrow ? [[0.12, 60, 48], [0.36, 78, 66], [0.55, 50, 40]] : [[0.06, 62, 48], [0.17, 90, 70], [0.29, 60, 48], [0.45, 108, 82], [0.58, 64, 50], [0.86, 84, 62], [0.96, 58, 46]];
  for (const [f, tw, th] of tents) {
    const x = w * f, a = tw * k, b = th * k, y = floorAt(x) + 6, eave = y - b * 0.42;
    fill.moveTo(x - a * 0.42, y);
    fill.lineTo(x - a * 0.5, eave);
    fill.quadraticCurveTo(x - a * 0.1, eave - b * 0.16, x, y - b);
    fill.quadraticCurveTo(x + a * 0.1, eave - b * 0.16, x + a * 0.5, eave);
    fill.lineTo(x + a * 0.42, y);
    fill.closePath();
    for (const s of [-0.25, 0, 0.25]) { lines.moveTo(x + s * a, eave); lines.lineTo(x + s * a * 0.84, y - 6); }
    lines.moveTo(x, y - b); lines.lineTo(x, y - b - 13 * k); lines.lineTo(x + 9 * k, y - b - 10 * k); lines.lineTo(x, y - b - 7 * k);
    lights.push([x - a * 0.06, eave + b * 0.12, a * 0.12, b * 0.24, 0]);
  }
  /* A string of lamps from pole to pole. */
  let last = null;
  for (const f of narrow ? [0.02, 0.24, 0.46, 0.64] : [0.01, 0.115, 0.235, 0.36, 0.52, 0.63]) {
    const x = w * f, y = floorAt(x), top = y - 56 * k;
    lines.moveTo(x, y); lines.lineTo(x, top);
    if (last) {
      const mx = (x + last[0]) / 2, my = Math.max(top, last[1]) + 20 * k;
      lines.moveTo(last[0], last[1]); lines.quadraticCurveTo(mx, my, x, top);
      for (const t of [0.25, 0.5, 0.75]) {
        const q = 1 - t;
        lights.push([q * q * last[0] + 2 * q * t * mx + t * t * x - 2.5 * k, q * q * last[1] + 2 * q * t * my + t * t * top, 5 * k, 5 * k, 1]);
      }
    }
    last = [x, top];
  }
  return { fill, lines, lights, ground, water: 0, floorAt };
}

const DRAW = { square, harbor, fair };
export function placeArt(id, w, h, u) {
  const rand = mulberry32(id === "harbor" ? 7207 : id === "fair" ? 5311 : 4099);
  const art = (DRAW[id] || square)(w, h, u, rand);
  return { ...art, lights: shuffle(art.lights.filter((l) => l[0] > 0 && l[0] + l[2] < w), rand) };
}
