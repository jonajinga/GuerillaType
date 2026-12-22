/* The bandana and its knot: today's band across the crown with its
   paper line, and the two tails flying back. Refinement 3 adds the knot
   the tails come from, a small round of cloth at their root with a paper
   crease, so the feature that names the mark at 16 px is a shape and not
   a gap.

   The mark's own bandana is the theme's ink with a paper line; a colored
   bandana keeps its color in both themes (CLAUDE.md). Flat, like the
   whole mark: two tones. */

import { path } from "./geom.mjs";
import { LAYERS } from "./mark-points.mjs";
import { FIXED, fixedTones } from "../tokens.mjs";

export const TAIL_UP = LAYERS["tail-upper"].subs[0];
export const TAIL_LO = LAYERS["tail-lower"].subs[0];
export const BAND = LAYERS.band.subs[0];
export const BAND_LINE = LAYERS["band-line"].subs[0];
export const KNOT = [[51.5, 15.3], [53.1, 13.85], [55.1, 14.35], [55.7, 16.3], [54.5, 17.95], [52.4, 18.05], [51.25, 16.75]];
/* The knot's crease: a paper sliver where the cloth folds over itself. */
export const KNOT_CREASE = [[52.9, 14.75, 0], [53.85, 15.95], [53.45, 17.45, 0], [53.25, 16.0]];

export function bandana(ctx, t, { refine = 2, tier = 3, band = null, ppu = 2, lineGrow = 0 } = {}) {
  const c = band && FIXED.bandana[band];
  const tn = c ? fixedTones(c) : [t.ink, t.ink, t.ink];
  const o = () => ({ tier: 0 });
  let s = "";
  s += ctx.form(path(TAIL_LO), tn, o());
  s += ctx.form(path(TAIL_UP), tn, o());
  s += ctx.form(path(BAND), tn, o());
  const lf = c ? tn[0] : t.paper;
  s += lineGrow > 0 ? `<path d="${path(BAND_LINE)}" fill="${lf}" stroke="${lf}" stroke-width="${lineGrow.toFixed(2)}" stroke-linejoin="round"/>` : `<path d="${path(BAND_LINE)}" fill="${lf}"${c ? ' fill-opacity=".75"' : ""}/>`;
  // the knot: a round of cloth at the tails' root, with its crease
  if (refine >= 3 && ppu >= 0.9) s += ctx.form(path(KNOT), tn, o()) + `<path d="${path(KNOT_CREASE)}" fill="${c ? tn[0] : t.paper}"/>`;
  return s;
}
