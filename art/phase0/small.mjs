/* The small sizes (the owner, November 28, 2026: "A small size is NOT a
   new drawing"). Below 1 px a unit the mark is the same drawing, the
   same head, face mask, eye, grin, body and keyboard, reduced:

   - detail is taken away in the owner's order: the nostrils and the lip
     first, then the crease (head.mjs, face);
   - the paper of the brow and the muzzle is pulled in from its edge so
     the ink between two pieces stays near a pixel; the eye, the grin and
     the band's line are drawn thicker so each is at least a pixel
     (reduction(), below);
   - the holes between the legs, under a pixel wide, close;
   - the keys keep today's layout, four rows at 24 and 32 px and three at
     16 (the row that runs into the notch joins it, as it does today),
     each key moved to whole pixels so a key and the gap beside it are
     each a pixel at least.

   Vector throughout: nothing here imitates pixels. */

/* How much each feature grows, in pixels, at ppu pixels a unit: enough
   that it is a pixel at least, and nothing at 1 px a unit and up. */
export function reduction(ppu) {
  if (ppu >= 1) return null;
  const need = (px, natural) => Math.max(0, px - natural * ppu);
  return { erode: 0.5, grin: need(1.15, 1.2), eye: need(1.3, 1.8), band: need(1.05, 0.9) };
}

/* Today's keys moved to whole pixels: [x, y, w, h] in pixels, by size. */
export const SNAPPED_KEYS = {
  16: [[5, 6, 1, 1], [7, 6, 1, 1], [9, 6, 1, 1], [5, 8, 2, 1], [5, 10, 1, 1], [7, 10, 4, 1]],
  24: [[8, 10, 1, 1], [10, 10, 1, 1], [12, 10, 1, 1], [14, 10, 1, 1], [8, 12, 2, 1], [11, 12, 1, 1], [8, 14, 3, 1], [12, 14, 1, 1], [8, 16, 1, 1], [10, 16, 6, 1]],
  32: [[10, 13, 2, 2], [13, 13, 2, 2], [16, 13, 2, 2], [19, 13, 2, 2], [10, 16, 3, 2], [14, 16, 2, 2], [10, 19, 4, 2], [15, 19, 2, 2], [10, 22, 2, 2], [13, 22, 9, 2]],
};
export const snappedKeys = (px) => (SNAPPED_KEYS[px] ? SNAPPED_KEYS[px].map(([x, y, w, h]) => [x * 96 / px, y * 96 / px, w * 96 / px, h * 96 / px]) : null);
