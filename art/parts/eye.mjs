/* The one eye (E1; E2: the mark stays one-eyed). Today's eye is a thin
   paper sliver between the brow and the muzzle. Kept in its place and at
   its tilt, it opens a little into an almond so it reads as an eye at
   every size. The mark is two tones, so the eye is too: it is built from
   the theme's ink and paper alone.

     light   a paper almond, an ink iris, a paper catchlight at the upper
             left (the light's side)
     dark    built for dark (E1, option b): the almond takes the dark
             paper, the iris is lit (the light ink), a dark pupil sits in
             it, and the catchlight is light; the eye reads on a dark face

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

export function eye(ctx, t, { refine = 2, ppu = 2 } = {}) {
  const T = eyeTones(t);
  if (refine < 2) return `<path d="${path(EYE_TODAY)}" fill="${T.white}"/>`;
  const d = path(EYE);
  const { cx, cy, r } = IRIS;
  if (ppu < 1) return `<path d="${d}" fill="${T.white}"/>`;
  let inner;
  if (ppu < 2) inner = `<path d="${ell(cx, cy, r * 0.85, r * 0.85)}" fill="${T.iris}"/>`;
  else {
    inner = `<path d="${ell(cx, cy, r, r)}" fill="${T.iris}"/>`;
    if (t.dark) inner += `<path d="${ell(cx + 0.05, cy + 0.03, r * 0.48, r * 0.48)}" fill="${T.pupil}"/>`;
    inner += `<path d="${ell(cx - 0.24, cy - 0.24, Math.max(0.16, 0.45 / ppu), Math.max(0.16, 0.45 / ppu))}" fill="${T.glint}"/>`;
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
