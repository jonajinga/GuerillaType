/* The gorilla's head in profile: today's head, redrawn (E6, as the owner
   corrected it on November 28, 2026). The dome and crest are the fur's
   outline (the whole mark's body, or HEAD below for the head alone); on
   it: the ear, the bandana (bandana.mjs), the brow ridge with its hair
   edge, the cheek, the muzzle, the nose and nostrils, the crease, the
   grin and the lower lip, and the one eye (eye.mjs). Every outline is a
   point list from mark-points.mjs, today's shape rebuilt.

   The mark is two tones, the theme's ink and paper, with no shading
   (the owner, November 28, 2026). refine: 1 the redraw alone (today's
   drawing in our paths); 2 the clearer eye and the evened grin; 3 as 2,
   with the knot. ppu: pixels per unit as shown, which decides the
   smallest features (the nostrils, the crease, the lip, the eye's
   inside). */

import { path } from "./geom.mjs";
import { LAYERS } from "./mark-points.mjs";
import { eye } from "./eye.mjs";
import { bandana } from "./bandana.mjs";

const L = (id) => LAYERS[id].subs[0];
export const BODY = LAYERS.body.subs;            // the whole mark's fur: the outline and the two holes between the legs
/* The head alone (the 32 px head and the lockup): the body's outline
   from the back of the neck over the crown, down the face to the chin,
   closed by a new curve round the jaw and the nape. */
export const HEAD = [...BODY[0].slice(2, 20), [64.4, 47.4], [57.6, 46.6], [51.4, 43.2], [46.8, 37.8], [44.8, 32.4], [45.6, 27.6]];

/* The grin, evened (refine 2): today's mouth line, its two ends kept,
   the stroke swelling smoothly to its widest under the nose and tapering
   to both corners, with the hook at the back of the cheek. */
export const GRIN = [[67, 32.67, 0], [67.82, 31.14], [69.18, 30.02, 0], [69.92, 30.46, 0], [69.24, 31.96], [71.2, 33.36], [73.8, 34.3], [77.2, 34.3], [81.25, 33.12, 0], [81.66, 34.24, 0], [77.6, 35.42], [73.6, 35.6], [70.3, 34.42], [68.7, 32.86]];

export function face(ctx, t, { refine = 2, tier = 3, ppu = 2, band = null } = {}) {
  // the mark is two tones: the theme's ink and paper, nothing between
  const ft = 0, edge = null, F = [t.paper, t.paper, t.paper];
  let s = "";
  // the ear
  s += ctx.form(path(L("ear")), F, { tier: ft, lo: [0.3, 0.3] });
  s += bandana(ctx, t, { refine, tier, band, ppu });
  // the brow, the cheek and the muzzle, paper on the fur
  const brow = path(L("brow")), muz = path(L("muzzle")), cheek = path(L("cheek"));
  s += ctx.form(cheek, F, { tier: ft, lo: [0.2, 0.4] });
  s += ctx.form(muz, F, { tier: ft, lo: [0.9, 0.9], hi: [0.4, 0.4], edge });
  s += ctx.form(brow, F, { tier: ft, lo: [0.15, 0.6], hi: [0.3, 0.3], edge });
  // the nose and the nostrils, the crease, the grin, the lip
  const feat = t.ink;
  s += `<path d="${path(L("nose"))}" fill="${feat}"/>`;
  if (ppu >= 0.7) s += `<path d="${path(L("nostril-left"))}" fill="${feat}"/><path d="${path(L("nostril-right"))}" fill="${feat}"/>`;
  if (ppu >= 1.2) s += `<path d="${path(L("crease"))}" fill="${feat}"/>`;
  s += `<path d="${path(refine >= 2 ? GRIN : L("smile"))}" fill="${feat}"/>`;
  if (ppu >= 0.8) s += `<path d="${path(L("lip"))}" fill="${feat}"/>`;
  s += eye(ctx, t, { refine, ppu });
  return s;
}
