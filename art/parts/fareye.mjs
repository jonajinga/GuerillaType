/* The far eye (the owner, November 28, 2026: "I'd like to see your best
   shot at a second eye so it has two eyes"). The head turns very slightly
   toward us, so the far eye shows past the brow ridge and the bridge of
   the nose; the near eye stays where refinement 2 has it. Each version
   changes as little as it can:

     A  just visible: the far eye fits the ink between the brow's tip, the
        muzzle's corner and the front of the face. Nothing else moves.
     B  a little larger: the face's front edge comes forward a unit at the
        eye (the turn), the brow's tip draws back half a unit, and the far
        eye is a little larger.
     C  a slight three-quarter turn: the front edge comes forward two
        units, and a small second brow ridge sits over the far eye.

   The far eye is drawn like the near one (eye.mjs), foreshortened, in the
   theme's ink and paper, and built for dark the same way. Both eyes look
   the same way, ahead and to the right. */

export const FAR = {
  A: { name: "A: just visible", turn: 0,
    eye: { pts: [[79.72, 25.86, 0], [80.18, 25.1], [80.78, 24.82], [81.12, 24.92, 0], [80.92, 25.6], [80.3, 26.04]], iris: { cx: 80.68, cy: 25.42, r: 0.42 } },
    browTip: 0, browRidge: null },
  B: { name: "B: larger, the bridge narrowed", turn: 1.0,
    eye: { pts: [[79.6, 26.02, 0], [80.2, 25.0], [81.1, 24.62], [81.94, 24.78, 0], [81.62, 25.66], [80.52, 26.24]], iris: { cx: 81.16, cy: 25.42, r: 0.5 } },
    browTip: -0.5, browRidge: null },
  C: { name: "C: a slight three-quarter turn", turn: 2.0,
    eye: { pts: [[79.66, 26.16, 0], [80.36, 25.0], [81.5, 24.52], [82.78, 24.7, 0], [82.36, 25.74], [81.0, 26.36]], iris: { cx: 81.84, cy: 25.44, r: 0.56 } },
    browTip: -0.4, browRidge: [[79.8, 23.92, 0], [80.4, 22.8], [81.6, 22.2], [82.86, 22.64, 0], [82.6, 23.38], [81.4, 23.5], [80.5, 23.86]] },
};
export const FAR_IDS = ["A", "B", "C"];

/* The turn: the front of the face comes forward by `amount` units at the
   eye, easing to nothing a few units above and below, so the outline
   stays one smooth curve. */
export function turnOutline(pts, amount, { cy = 25.2, half = 6.5, minX = 76 } = {}) {
  if (!amount) return pts;
  return pts.map((p) => {
    if (p[0] < minX || Math.abs(p[1] - cy) >= half) return p;
    const w = Math.cos(((p[1] - cy) / half) * (Math.PI / 2)) ** 2;
    return [p[0] + amount * w, p[1], ...p.slice(2)];
  });
}
/* The brow with its tip drawn back (B and C): the points past x 78 move. */
export const browFor = (brow, v) => (v && v.browTip ? brow.map((p) => (p[0] > 78 ? [p[0] + v.browTip, p[1], ...p.slice(2)] : p)) : brow);
