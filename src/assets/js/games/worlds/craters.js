/* Its craters: a walk on the Moon, for World by
   World (moon-walk.js). Its story,
   and the ground under each line. A still: latitude, longitude, how many
   degrees across, where the Sun stands (0 north, 90 east), and how high; and
   a place to ring. art/moon/make.mjs paints them from this list. */
import { createWalk } from "../moon-walk.js";
import { tale } from "../constellations-rules.js";

export const story = tale("craters", `
  a Tycho is young for the Moon: about a hundred million years old.
  b Rock that Tycho threw out may lie twelve hundred miles away.
  c The wall of Copernicus drops more than two miles to its floor.
  d Rock it threw out cut chains of small craters in the plain.
  e Kepler is twenty miles wide, and its rays run far beyond it.
  f Aristarchus is one of the youngest large craters on the Moon.
  g Lava filled Plato and left a smooth, dark floor.
  h Sunlit soil in the crater Clavius holds a little water.
  i Magma pushed up the floor of Alphonsus long ago.
  j Schiller is far longer than it is wide, and no one knows why.
`, "The great craters, the young and the old.");
export const walk = {
  homes: [[8, -6]],
  stills: [
    [-43.3, -11.4, 12, 80, 14],
    [-26, -4, 76, 300, 64],
    [9.6, -20.1, 11, 88, 13],
    [12.4, -15.6, 11, 88, 10],
    [8.1, -38, 18, 80, 34],
    [23.9, -48.2, 11, 95, 22],
    [51.6, -9.4, 12, 110, 9],
    [-58.6, -14.7, 17, 70, 10],
    [-13, -2.8, 11, 88, 9],
    [-51.8, -39.8, 14, 75, 10],
  ],
};
export const sky = (box, how) => createWalk(box, "craters", walk, how);
