/* The one eye (E1; E2: the mark stays one-eyed). Today's eye is a thin
   paper sliver between the brow and the muzzle. Kept in its place and at
   its tilt, it opens a little into an almond so it reads as an eye at
   every size. The mark is two tones, so the eye is too: it is built from
   the theme's ink and paper alone.

     light   a paper almond, an ink iris, a paper catchlight at the upper
             left (the light's side)
     dark    built for dark (E1, option b), by its shapes: swapped, a
             sliver of an eye turns into a dark slit and the face looks
             blind. So the almond takes the dark paper, and a ring of the
             light ink sits in it as the iris, with a dark pupil and a light
             catchlight inside: two values, and the eye still looks out

   What the size carries (ppu: pixels per unit of the mark's 96 grid):
     under 1     the almond alone
     1 to 2      the almond and the iris (light: an ink dot; dark: a lit dot)
     2 and up    the iris, its pupil in dark, and the catchlight */

import { path, ell } from "./geom.mjs";
import { LAYERS } from "./mark-points.mjs";

export const EYE_TODAY = LAYERS.eye.subs[0];
/* The almond: the back corner, the fuller upper lid, the front corner a
   little higher, the flatter lower lid. */
export const EYE = [[75.85, 26.3, 0], [76.95, 25.05], [78.3, 24.62], [79.15, 24.86, 0], [78.45, 25.92], [77.1, 26.42]];
export const IRIS = { cx: 78.05, cy: 25.5, r: 0.62 };

/* white, iris, pupil, glint: the four fills of the eye in two tones. */
export const eyeTones = (t) => (t.dark
  ? { white: t.paper, iris: t.ink, pupil: t.paper, glint: t.ink }
  : { white: t.paper, iris: t.ink, pupil: t.ink, glint: t.paper });

/* shape: another almond and iris (the far eye, fareye.mjs); by default
   the near eye. */
export function eye(ctx, t, { refine = 2, ppu = 2, grow = 0, shape = null } = {}) {
  const T = eyeTones(t);
  const P = shape ? shape.pts : EYE, I = shape ? shape.iris : IRIS;
  // grown for a small size: drawn larger about its center, and in dark
  // kept as the light ring's dot so the swapped eye is never a blank hole
  if (grow > 0) {
    const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
    const c = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
    const h = Math.max(...ys) - Math.min(...ys), k = 1 + grow / h;
    const big = P.map(([x, y, ...r]) => [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k, ...r]);
    return `<path d="${path(big)}" fill="${T.white}"/>` + (t.dark ? `<path d="${ell(c[0] + (I.cx - c[0]) * k * 0.8, c[1], I.r * 0.72 * k, I.r * 0.72 * k)}" fill="${T.iris}"/>` : "");
  }
  if (refine < 2 && !shape) return `<path d="${path(EYE_TODAY)}" fill="${T.white}"/>`;
  const d = path(P);
  const { cx, cy, r } = I;
  if (ppu < 1) return `<path d="${d}" fill="${T.white}"/>`;
  let inner;
  if (ppu < 2) inner = `<path d="${ell(cx, cy, r * 0.85, r * 0.85)}" fill="${T.iris}"/>`;
  else {
    inner = `<path d="${ell(cx, cy, r, r)}" fill="${T.iris}"/>`;
    if (t.dark) inner += `<path d="${ell(cx + 0.05 * r / 0.62, cy + 0.03, r * 0.48, r * 0.48)}" fill="${T.pupil}"/>`;
    const g = Math.max(0.16 * r / 0.62, 0.45 / ppu);
    inner += `<path d="${ell(cx - 0.24 * r / 0.62, cy - 0.24 * r / 0.62, g, g)}" fill="${T.glint}"/>`;
  }
  return `<path d="${d}" fill="${T.white}"/>` + ctx.inside(d, inner);
}

/* The eye alone, large, on a patch of the face it sits in (the ink
   between the brow and the muzzle), for the parts sheet. */
export function eyeSheet(Ctx, t, size, { refine = 2 } = {}) {
  const ctx = new Ctx("eye");
  const ppu = size / 6.5;
  const body = `<rect x="74" y="22.5" width="6.5" height="5" fill="${t.ink}"/>` + eye(ctx, t, { refine, ppu });
  return ctx.svg(body, { vb: "74 22.5 6.5 5", w: size, h: (size * 5) / 6.5 });
}
