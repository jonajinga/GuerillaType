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
import { eye, EYE, IRIS } from "./eye.mjs";
import { bandana } from "./bandana.mjs";
import { FAR, turnOutline, browFor } from "./fareye.mjs";

const L = (id) => LAYERS[id].subs[0];
export const BODY = LAYERS.body.subs;            // the whole mark's fur: the outline and the two holes between the legs
/* The head alone (the 32 px head and the lockup): the body's outline
   from the back of the neck over the crown, down the face to the chin,
   closed by a new curve round the jaw and the nape. */
const HEAD_CLOSE = [[64.4, 47.4], [57.6, 46.6], [51.4, 43.2], [46.8, 37.8], [44.8, 32.4], [45.6, 27.6]];
export const HEAD = [...BODY[0].slice(2, 20), ...HEAD_CLOSE];
/* The outlines for a far eye version (fareye.mjs): the front of the face
   turned toward us by the version's amount; the same outlines without. */
export function outlines(far) {
  const v = typeof far === "string" ? FAR[far] : far;
  const turn = v ? v.turn : 0;
  const body0 = turnOutline(BODY[0], turn);
  return { body: [body0, ...BODY.slice(1)], head: [...body0.slice(2, 20), ...HEAD_CLOSE] };
}

/* The grin, evened (refine 2): today's mouth line, its two ends kept,
   the stroke swelling smoothly to its widest under the nose and tapering
   to both corners, with the hook at the back of the cheek. */
export const GRIN = [[67, 32.67, 0], [67.82, 31.14], [69.18, 30.02, 0], [69.92, 30.46, 0], [69.24, 31.96], [71.2, 33.36], [73.8, 34.3], [77.2, 34.3], [81.25, 33.12, 0], [81.66, 34.24, 0], [77.6, 35.42], [73.6, 35.6], [70.3, 34.42], [68.7, 32.86]];

/* How the face is reduced for a small size (the owner, November 28,
   2026): the same face, with detail taken away in this order only, the
   nostrils and the lip first, then the crease; the face mask, the eye
   and the grin's curve are never taken away, only made thicker so they
   live at the size. red, in pixels as shown:
     erode  how far the paper of the brow and the muzzle is pulled in
            from its edge, so the ink between two pieces stays a pixel
     grin   how much thicker the grin is drawn
     eye    how much larger the eye is drawn
     band   how much thicker the band's paper line is drawn */
export const NO_REDUCTION = { erode: 0, grin: 0, eye: 0, band: 0 };

const thick = (d, fill, w) => (w > 0 ? `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="${(w).toFixed(2)}" stroke-linejoin="round"/>` : `<path d="${d}" fill="${fill}"/>`);

export function face(ctx, t, { refine = 2, ppu = 2, band = null, red = NO_REDUCTION, far = null, farSmall = true, outline = null, outlineId = null } = {}) {
  const fv = typeof far === "string" ? FAR[far] : far;
  // pixels as shown, in units, never more than cap: on the smallest
  // whole mark a pixel is six units, more than the brow is tall
  const u = (px, cap = 1.2) => Math.min(px / ppu, cap);
  let s = "";
  // the ear
  s += `<path d="${path(L("ear"))}" fill="${t.paper}"/>`;
  s += bandana(ctx, t, { refine, band, ppu, lineGrow: u(red.band, 1.0) });
  // the face mask: the brow, the cheek and the muzzle, paper on the fur
  const brow = path(browFor(L("brow"))), muz = path(L("muzzle")), cheek = path(L("cheek"));
  const paper = (d) => `<path d="${d}" fill="${t.paper}"/>` + (red.erode ? ctx.inside(d, `<path d="${d}" fill="none" stroke="${t.ink}" stroke-width="${(u(red.erode, 0.8) * 2).toFixed(2)}"/>`) : "");
  s += `<path d="${cheek}" fill="${t.paper}"/>` + paper(muz) + paper(brow);
  // the nose; the nostrils and the lip go first as the size falls, then the crease
  s += `<path d="${path(L("nose"))}" fill="${t.ink}"/>`;
  if (ppu >= 0.9) s += `<path d="${path(L("nostril-left"))}" fill="${t.ink}"/><path d="${path(L("nostril-right"))}" fill="${t.ink}"/>`;
  if (ppu >= 1.2) s += `<path d="${path(L("crease"))}" fill="${t.ink}"/>`;
  s += thick(path(refine >= 2 ? GRIN : L("smile")), t.ink, u(red.grin, 1.4));
  if (ppu >= 0.9) s += `<path d="${path(L("lip"))}" fill="${t.ink}"/>`;
  // the near eye (version C moves it back a unit)
  const near = fv && fv.nearShift ? { pts: EYE.map(([x, y, ...r]) => [x + fv.nearShift, y, ...r]), iris: { ...IRIS, cx: IRIS.cx + fv.nearShift } } : null;
  s += eye(ctx, t, { refine, ppu, grow: u(red.eye, 1.4), shape: near });
  // the far eye, across the bridge of the nose (fareye.mjs): the eye, the
  // bridge over its back corner, the far end of the brow over it. Left out where it would be under a pixel and
  // a fifth, or at the small sizes when farSmall is false; kept inside the
  // fur, with an ink rim near it, so it never meets the ground.
  const xs = fv ? fv.eye.pts.map((p) => p[0]) : [0];
  const farW = (Math.max(...xs) - Math.min(...xs)) * ppu + (red.eye ? red.eye : 0);
  if (fv && (!red.eye || farSmall) && farW >= 1.2) {
    const line = Math.min(0.6, Math.max(0.3, 0.8 / ppu));
    let g = eye(ctx, t, { refine: 2, ppu, grow: u(red.eye, 0.9), shape: fv.eye });
    // the bridge is the face's own ink, like the skin round the near eye;
    // its edge is where it hides the far eye's back corner
    g += `<path d="${path(fv.bridge)}" fill="${t.ink}"/>`;
    g += `<path d="${path(fv.farBrow)}" fill="${t.paper}" stroke="${t.ink}" stroke-width="${(line * 0.8).toFixed(2)}" stroke-linejoin="round"/>`;
    if (outline) {
      const oid = outlineId || ctx.def(outline);
      const rim = Math.min(1.2, Math.max(0.5, 1 / ppu)) * 2;
      // the rim only near the far eye, so nothing else in the face changes
      s += ctx.inside(outline, g + ctx.inside("M77,18 H90 V31 H77 Z", `<use href="#${oid}" fill="none" stroke="${t.ink}" stroke-width="${rim.toFixed(2)}"/>`), oid);
    } else s += g;
  }
  return s;
}
