/* A line drawn as a filled shape (art/STANDARD.md, section 2: shapes,
   not strokes): a center line through points and a width at each point;
   the ends are round. Mouths, creases, finger grooves and seams use it,
   so a line can swell and taper like a brush line and still be a fill. */

import { path, f } from "./geom.mjs";

export function taper(pts, widths, { k = 1 } = {}) {
  const n = pts.length;
  const W = (i) => (Array.isArray(widths) ? widths[i] : widths);
  const left = [], right = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const w = W(i) / 2;
    left.push([pts[i][0] - dy * w, pts[i][1] + dx * w]);
    right.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  // round ends: a point beyond each end, half the width out
  const end = (i, j) => { const p = pts[i], q = pts[j]; const dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy) || 1; const w = Math.max(0.3, W(i) / 2) * 0.9; return [p[0] + dx / l * w, p[1] + dy / l * w]; };
  const ring = [...left, end(n - 1, n - 2), ...right.reverse(), end(0, 1)];
  return path(ring, { k });
}
export { f };
