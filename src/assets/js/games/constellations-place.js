/* Where a star stands in the picture: the stereographic projection, with
   east to the left, as a person sees the sky from below it. */
const D = Math.PI / 180;
export function lens(ra0, de0) {
  const s0 = Math.sin(de0 * D), c0 = Math.cos(de0 * D);
  return (ra, dec) => { const a = (ra - ra0) * D, d = dec * D, sd = Math.sin(d), cd = Math.cos(d), ca = Math.cos(a), q = 1 + s0 * sd + c0 * cd * ca; if (q < 0.25) return null; const k = 2 / q; return [-k * cd * Math.sin(a), -k * (c0 * sd - s0 * cd * ca)]; };
}
/* A figure laid flat in a circle of radius 1 about its own middle, with
   what is needed to lay the rest of the sky round it. */
export function lay(f) {
  const at = lens(f.ra, f.dec), pts = f.stars.map((s) => at(s[0], s[1])), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, far = Math.max(...pts.map((p) => Math.hypot(p[0] - cx, p[1] - cy)), 0.02);
  return { cx, cy, far, stars: pts.map((p, i) => [(p[0] - cx) / far, (p[1] - cy) / far, f.stars[i][2], f.stars[i][3], f.stars[i][4]]) };
}
/* Back from the picture's plane to the sky: [right ascension, declination]. */
export function unlens(ra0, de0) {
  const s0 = Math.sin(de0 * D), c0 = Math.cos(de0 * D);
  return (x, y) => { const X = -x, Y = -y, p = Math.hypot(X, Y); if (p < 1e-9) return [ra0, de0]; const c = 2 * Math.atan(p / 2), sc = Math.sin(c), cc = Math.cos(c); return [ra0 + Math.atan2(X * sc, p * c0 * cc - Y * s0 * sc) / D, Math.asin(cc * s0 + (Y * sc * c0) / p) / D]; };
}
