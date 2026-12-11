/* Your lot on the green (plans/world-town.md, phase 6, "Decided while building the lot"): where a baked house stands in the
   band of the green kept for it (world/places/green.js BAND), the lot it needs, and the gate beside its way in. The page
   (pages/town-page.js) and world-quick share it, so the gate checks the very lot the page blocks.

   A house is its baked file (houses/<kind>-<step>.txt): fb, the box it stands in on the ground in its own units, and door, its
   way in. It stands against the lane on the east (the band's east edge) and at the band's north edge, a margin inside each, so
   the lot is the house and the margin around it: the lot grows to fit the house. The gate is on the lane, beside the house's way
   in, on a square's middle.

   Pure: no DOM. Written fresh for the site. */

export const MARGIN = 0.3;
/* the lane's middle, east of the band (places/green.js: the lane down the east side runs from 25.6 to 26.8) */
export const LANE_X = 26.25;
const SQ = 0.5;

export function lotFor(house, band) {
  const ox = Math.max(band.x0 + MARGIN - house.fb[0], band.x1 - MARGIN - house.fb[2]), oy = band.y0 + MARGIN - house.fb[1];
  const L = { x0: ox + house.fb[0] - MARGIN, y0: oy + house.fb[1] - MARGIN, x1: ox + house.fb[2] + MARGIN, y1: Math.min(band.y1, oy + house.fb[3] + MARGIN) };
  const mid = (v) => Math.floor(v / SQ) * SQ + SQ / 2;
  const gy = Math.min(L.y1 - SQ / 2, Math.max(L.y0 + SQ / 2, mid(oy + house.door[1])));
  return { ox, oy, L, gate: [LANE_X, gy] };
}

/* a grid with the lot's squares blocked: each square whose middle lies in the lot */
export function blockLot(grid, L) {
  const rooms = grid.rooms.map((r) => {
    const blocked = new Set(r.blocked);
    for (let j = 0; j < r.ny; j++) for (let i = 0; i < r.nx; i++) { const x = r.x0 + (i + 0.5) * SQ, y = r.y0 + (j + 0.5) * SQ; if (x > L.x0 && x < L.x1 && y > L.y0 && y < L.y1) blocked.add(j * r.nx + i); }
    return { ...r, blocked: [...blocked].sort((a, b) => a - b) };
  });
  return { ...grid, rooms };
}
