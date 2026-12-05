/* The cellar's plan: the facts the house (its hatch), the cellar's own drawing, the plan and the page all share.
   The cellar lies under the workshop: the same plan rectangle, its floor CZ below the house floor. A stair of seven treads
   runs down the east wall from the hatch, toward -y: its top edge is at STAIR.top (z = 0), its foot at STAIR.bot (z = -CZ + 0). */
export const CZ = 2.24;
export const CEL = { id: "cellar", name: "Cellar", x0: -7.5, y0: 3.25, x1: -3.5, y1: 7.25, floor: "flag", axis: "y" };
export const STAIR = { x0: -4.4, x1: -3.55, top: 5.6, n: 7, run: 0.28, rise: CZ / 8 };
STAIR.bot = +(STAIR.top - STAIR.n * STAIR.run).toFixed(3);                        // 3.64
/* the hatch in the workshop floor: the opening, a little longer than the stair so the top step is under its lip */
export const HATCH = { x0: STAIR.x0, x1: STAIR.x1, y0: STAIR.bot - 0.22, y1: STAIR.top + 0.1 };
/* where a walker stands to go down (in the house, on the lip) and to come up (the same place, in the cellar) */
export const TOP = [+((STAIR.x0 + STAIR.x1) / 2).toFixed(3), 5.62];
/* the top of tread i (0 is the highest) */
export const treadTop = (i) => -STAIR.rise * (i + 1);
/* the height of the ground at a point of the cellar's plan: { s: smooth (where the feet are drawn), b: stepped (the box the walker fills) }.
   The smooth ramp passes through the middle of every tread top, so it never strays more than half a rise from the stepped one. */
export function cellarGround(x, y) {
  const inBand = x >= STAIR.x0 - 0.02 && x <= STAIR.x1 + 0.02;
  if (!inBand || y < STAIR.bot - 0.0) return { s: -CZ, b: -CZ };
  if (y >= STAIR.top) return { s: 0, b: 0 };
  const k = Math.min(STAIR.n - 1, Math.floor((STAIR.top - y) / STAIR.run)), b = treadTop(k);
  // between the middle of tread k and the middle of the next one toward the foot, a straight line
  const c = (i) => STAIR.top - STAIR.run * (i + 0.5);
  let s;
  if (y >= c(0)) s = (treadTop(0) * (STAIR.top - y)) / (STAIR.run * 0.5);
  else if (y <= c(STAIR.n - 1)) s = treadTop(STAIR.n - 1) + (-CZ - treadTop(STAIR.n - 1)) * Math.min(1, (c(STAIR.n - 1) - y) / (c(STAIR.n - 1) - STAIR.bot));
  else { const j = Math.floor((STAIR.top - STAIR.run * 0.5 - y) / STAIR.run), t = (c(j) - y) / STAIR.run; s = treadTop(j) + (treadTop(j + 1) - treadTop(j)) * t; }
  return { s, b };
}
