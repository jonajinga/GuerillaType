/* Shared by body-check.mjs and apes-check.mjs: the checks every figure
   passes the same way, the gorilla or any ape, in any pose. */
import { layout, HANDS } from "./body.mjs";

export const SCALE = 2, MIN = 12 * SCALE * SCALE;

/* No stray islands: s is the figure's SVG, png its render (ink black,
   paper white, on a clear ground, SCALE px to the unit) in a page that
   already holds it. Returns the islands found. */
export async function findIslands(page, s, png) {
  return await page.evaluate(async ({ b64, MIN, SCALE, colors }) => {
    const im = new Image();
    await new Promise((r) => { im.onload = r; im.src = "data:image/png;base64," + b64; });
    const w = im.width, h = im.height, cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const g = cv.getContext("2d");
    g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, w, h).data;
    // a pixel belongs to one of the drawing's own colors when it is close
    // to it; the blend on an anti-aliased edge belongs to none
    // colors closer than a step apart (the bandana's red and the
    // mandrill's) are one color here: their meeting is an edge, not an island
    const raw = colors.map((c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);
    const same = raw.map((a, i) => raw.findIndex((b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 < 400));
    const pal = colors.map((c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);
    const key = new Int32Array(w * h).fill(-1);
    for (let i = 0; i < w * h; i++) {
      if (d[i * 4 + 3] < 128) continue;
      let best = 0, bd = Infinity;
      pal.forEach(([r, gg, b], n) => { const e = (d[i * 4] - r) ** 2 + (d[i * 4 + 1] - gg) ** 2 + (d[i * 4 + 2] - b) ** 2; if (e < bd) { bd = e; best = n; } });
      if (bd <= 1600) key[i] = same[best];
    }
    const palette = { has: () => true };
    const seen = new Uint8Array(w * h), big = new Uint8Array(w * h), small = [], out = [];
    const svgEl = document.querySelector("svg"), box = svgEl.getBoundingClientRect();
    for (let i = 0; i < w * h; i++) {
      if (seen[i] || key[i] < 0 || !palette.has(key[i])) continue;
      const k = key[i], stack = [i], px = [];
      seen[i] = 1;
      while (stack.length) {
        const j = stack.pop(); px.push(j);
        const x = j % w, y = (j / w) | 0;
        for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const n = ny * w + nx;
          if (!seen[n] && key[n] === k) { seen[n] = 1; stack.push(n); }
        }
      }
      if (px.length >= MIN) { for (const j of px) big[j] = 1; continue; }
      // under two square units is the tapered tip of a line breaking into
      // pixels (under a pixel at 192 px), not a shape
      if (px.length >= 2 * SCALE * SCALE) small.push([k, px]);
    }
    // a small piece cut off from its own shape only by an anti-aliased
    // edge (within 3 px of a large island of its color) is that shape
    for (const [k, px] of small) {
      let near = false;
      for (const j of px) {
        const x0 = j % w, y0 = (j / w) | 0;
        for (let dy = -3; dy <= 3 && !near; dy++) for (let dx = -3; dx <= 3 && !near; dx++) {
          const x = x0 + dx, y = y0 + dy;
          if (x >= 0 && y >= 0 && x < w && y < h && big[y * w + x] && key[y * w + x] === k) near = true;
        }
        if (near) break;
      }
      if (near) continue;
      // the shape painted at the island's middle pixel
      const m = px[px.length >> 1], x = (m % w) + 0.5, y = ((m / w) | 0) + 0.5;
      const el = document.elementFromPoint(box.left + x, box.top + y);
      // How much of that shape lies right around the island, shown or not.
      // A part drawn whole (a slit, a groove, a nostril) shows all of it
      // there; a sliver is the edge of a shape that goes on, hidden, under
      // its neighbor.
      let area = Infinity;
      if (el && el instanceof SVGGeometryElement) {
        const inv = el.getScreenCTM().inverse(), stroke = getComputedStyle(el).fill === "none";
        let x0 = w, y0 = h, x1 = 0, y1 = 0;
        for (const j of px) { const xx = j % w, yy = (j / w) | 0; x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); y0 = Math.min(y0, yy); y1 = Math.max(y1, yy); }
        area = 0;
        for (let yy = y0 - 8; yy <= y1 + 8; yy++) for (let xx = x0 - 8; xx <= x1 + 8; xx++) {
          const q = new DOMPoint(box.left + xx + 0.5, box.top + yy + 0.5).matrixTransform(inv);
          if (stroke ? el.isPointInStroke(q) : el.isPointInFill(q)) area++;
        }
      }
      const isEye = (e) => e && (e.closest(".eye") || e.closest('[clip-path^="url(#eye"]'));
      // the eyes are named parts: the iris parts the white of the eye, and
      // the rims of near and far eye may pinch off the skin between them
      let named = isEye(el);
      for (let n = 0; n < px.length && !named; n += Math.max(1, px.length >> 4)) {
        const qx = (px[n] % w) + 0.5, qy = ((px[n] / w) | 0) + 0.5;
        for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (isEye(document.elementFromPoint(box.left + qx + dx, box.top + qy + dy))) named = true;
      }
      if (!named && px.length < area * 0.6) out.push({ at: [Math.round(x / SCALE), Math.round(y / SCALE)], units: +(px.length / SCALE / SCALE).toFixed(1), near: +(area / SCALE / SCALE).toFixed(1), color: colors[k], part: el ? el.tagName + " " + (el.getAttribute("d") || "").slice(0, 24) : "none" });
    }
    return out;
  }, { b64: png.toString("base64"), MIN, SCALE, colors: [...new Set([...s.matchAll(/#[0-9a-fA-F]{6}\b/g)].map((m) => m[0].toLowerCase()))] });
}

/* The near arm and hand must never cross the face: the distance from the
   face's outline to each bone, less the bone's half width, stays above
   zero. And no key of the G board may lie under the arm or hand.
   L is layout(pose, options). */
const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const inPoly = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c; } return c; };
export function armClearance(L) {
  const samples = [];
  for (const [a, b, ra, rb] of L.arm) for (let t = 0; t <= 1.0001; t += 0.1) samples.push([[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], ra + (rb - ra) * t]);
  samples.push([L.hand[0], L.hand[1]]);
  let worst = Infinity;
  for (const [p, r] of samples) {
    const inside = inPoly(p, L.face);
    const d = Math.min(...L.face.map((q, i) => segDist(p, q, L.face[(i + 1) % L.face.length])));
    worst = Math.min(worst, inside ? -d - r : d - r);
  }
  const covered = L.keys.filter((k) => samples.some(([p, r]) => Math.hypot(k[0] - p[0], k[1] - p[1]) < r + 4)).length;
  return { worst, covered };
}

/* Digits a hand kind shows: five on an open hand; a hand seen from its
   thumb's far side (knuckle, rest, ball) shows four. */
const SHOWS = { knuckle: 4, ball: 4, rest: 4 };
export const wantDigits = (kind) => SHOWS[kind] ?? 5;
export function digitsOf(kind) {
  const h = HANDS[kind];
  return kind === "rest" ? h.slits.length + 1 : kind === "knuckle" ? h.slits.length + 1 + (h.parts.length - 2) : h.parts.length - 1;
}

/* Where a figure's drawn pixels reach, in the view's own units: [left,
   top, right, bottom], from the render's opaque pixels. A figure that
   touches the edge of its view is cut off. */
export async function inkBounds(page, png, view) {
  const b = await page.evaluate(async ({ b64 }) => {
    const im = new Image();
    await new Promise((r) => { im.onload = r; im.src = "data:image/png;base64," + b64; });
    const cv = document.createElement("canvas");
    cv.width = im.width; cv.height = im.height;
    const g = cv.getContext("2d");
    g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, im.width, im.height).data;
    let x0 = im.width, y0 = im.height, x1 = -1, y1 = -1;
    for (let y = 0; y < im.height; y++) for (let x = 0; x < im.width; x++) if (d[(y * im.width + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return [x0, y0, x1 + 1, y1 + 1, im.width, im.height];
  }, { b64: png.toString("base64") });
  const k = SCALE;
  return { box: [view[0] + b[0] / k, view[1] + b[1] / k, view[0] + b[2] / k, view[1] + b[3] / k], edges: { left: b[0] <= 1, top: b[1] <= 1, right: b[2] >= b[4] - 1, bottom: b[3] >= b[5] - 1 } };
}
