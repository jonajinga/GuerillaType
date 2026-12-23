import { DRAWINGS } from "./drawings.js";

/* The pictures that show themselves when a figure is whole, drawn by hand
   over the places of its stars, in the figure's own units (place.js).

   A line is points, x,y each, joined by one smooth curve; a point that ends
   in ! is a corner. `body` is filled and edged, `far` is a limb behind it,
   `marks` are lines inside, `fur` is short strokes laid along a line, each
   [line, length, lean]. */
const curve = (text, close) => {
  const P = text.trim().split(/\s+/).map((v) => { const hard = v.endsWith("!"), [x, y] = v.replace("!", "").split(",").map(Number); return { x, y, hard }; }), n = P.length, out = [[P[0].x, P[0].y]];
  const at = (i) => (close ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const b = at(i), c = at(i + 1), a = b.hard ? b : at(i - 1), d = c.hard ? c : at(i + 2);
    for (let k = 1; k <= 8; k++) { const t = k / 8, t2 = t * t, t3 = t2 * t, f = (p, q, r, s) => 0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t2 + (3 * q - p - 3 * r + s) * t3); out.push([f(a.x, b.x, c.x, d.x), f(a.y, b.y, c.y, d.y)]); }
  }
  return out;
};
const round = (x, y, rx, ry = rx, a = 0) => Array.from({ length: 25 }, (_, i) => { const t = (i / 24) * Math.PI * 2, u = Math.cos(t) * rx, v = Math.sin(t) * ry; return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]; });

export const PICTURES = Object.fromEntries(Object.entries(DRAWINGS).map(([con, r]) => {
  const pic = {
    far: (r.far || []).map((v) => curve(v, true)), body: r.body.map((v) => curve(v, true)), marks: [...(r.marks || []), ...(r.waves || [])].map((v) => curve(v, false)), dots: r.dots || [],
    fur: (r.fur || []).flatMap(([line, long, lean], q) => { const p = curve(line, false), out = []; for (let i = 1; i < p.length; i += 2) { const a = Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]) + Math.PI - lean, l = long * (0.7 + 0.5 * ((i * 0.618 + q * 0.31) % 1)); out.push([p[i], [p[i][0] - Math.cos(a) * l * 0.5 , p[i][1] + Math.sin(a) * l * -0.5], [p[i][0] - Math.cos(a - 0.25) * l, p[i][1] - Math.sin(a - 0.25) * l]]); } return out; }),
  };
  if (r.rays) { const [x, y, a, b] = r.rays; for (let i = 0; i < 24; i++) { const t = (i / 24) * Math.PI * 2 + 0.13; pic.marks.push([[x + Math.cos(t) * a, y + Math.sin(t) * a], [x + Math.cos(t) * (i % 2 ? b * 0.8 : b), y + Math.sin(t) * (i % 2 ? b * 0.8 : b)]]); } }
  const all = [...pic.far, ...pic.body, ...pic.marks].flat(), m = (k, s) => Math.max(...all.map((p) => p[k] * s));
  pic.room = [m(1, -1), m(0, 1), m(1, 1), m(0, -1)];
  return [con, pic];
}));

/* The picture into a canvas: x, y its middle, r its size, `k` how far it has
   come out of the dark, 0 to 1. `ink` is [fill, edge], colors as [r, g, b];
   `map` lays its points somewhere else, as the chart does. */
export function drawPicture(g, con, x, y, r, k, { fill = [120, 160, 235], edge = [196, 214, 255], thick = 1.3, much = 1, map = null } = {}) {
  const pic = PICTURES[con]; if (!pic || !(k > 0)) return;
  const css = (c, a) => `rgba(${c.join(",")},${a})`, to = map || ((p) => [x + p[0] * r, y + p[1] * r]), go = (p) => p.forEach((v, i) => (i ? g.lineTo(...to(v)) : g.moveTo(...to(v)))), line = (p, close) => { g.beginPath(); go(p); if (close) g.closePath(); };
  g.save(); g.lineJoin = "round"; g.lineCap = "round"; g.globalAlpha = Math.min(1, k);
  const lit = g.createLinearGradient(x, y - pic.room[0] * r, x, y + pic.room[2] * r); lit.addColorStop(0, css(fill, 0.3 * much)); lit.addColorStop(1, css(fill, 0.1 * much));
  for (const p of pic.far) { line(p, true); g.fillStyle = css(fill, 0.1 * much); g.fill(); g.strokeStyle = css(edge, 0.3 * much); g.lineWidth = thick * 0.8; g.stroke(); }
  g.fillStyle = lit; for (const p of pic.body) { line(p, true); g.fill(); }
  g.strokeStyle = css(edge, 0.62 * much); g.lineWidth = thick; for (const p of pic.body) { line(p, true); g.stroke(); }
  g.strokeStyle = css(edge, 0.36 * much); g.lineWidth = thick * 0.8; for (const p of pic.marks) { line(p, false); g.stroke(); }
  g.strokeStyle = css(edge, 0.3 * much); g.lineWidth = thick * 0.65; g.beginPath(); for (const p of pic.fur) go(p); g.stroke();
  g.fillStyle = css(edge, 0.9 * much); for (const [a, b, s] of pic.dots) { g.beginPath(); g.arc(...to([a, b]), Math.max(map ? 0.5 : 1.2, s * r), 0, Math.PI * 2); g.fill(); }
  g.restore();
}
