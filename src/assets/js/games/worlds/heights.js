/* Its mountains and valleys: a walk on the Moon, for World by
   World (moon-walk.js). Its story,
   and the ground under each line. A still: latitude, longitude, how many
   degrees across, where the Sun stands (0 north, 90 east), and how high; and
   a place to ring. art/moon/make.mjs paints them from this list. */
import { createWalk } from "../moon-walk.js";
import { tale } from "../constellations-rules.js";

export const story = tale("heights", `
  a The Apennines of the Moon are part of the rim of a great basin.
  b Their peaks rise more than three miles.
  c The Alps of the Moon were made in an instant.
  d A straight valley runs through them for a hundred miles.
  e Flowing lava cut the valley called Hadley Rille.
  f The Straight Wall looks like a cliff, but its slope is gentle.
  g Mount Piton is one peak of a ring of mountains that lava drowned.
  h The Moon's largest lava-cut valley begins at Cobra Head.
  i In the Ocean of Storms, twenty or more low volcanoes overlap.
  j A hole in the Marius Hills may open into a cave that lava left.
`, "The mountains and the valleys, some of them cut by lava.");
export const walk = {
  homes: [[20, -10]],
  stills: [
    [20, -2, 28, 85, 11],
    [20.5, 3, 11, 85, 10],
    [47.5, 0, 18, 105, 9],
    [48.9, 3.2, 9, 150, 10],
    [25.8, 3.3, 9, 90, 14],
    [-21.8, -7.8, 9, 92, 7],
    [40.8, -1, 9, 95, 6],
    [25.4, -50.2, 9, 95, 13],
    [40.8, -58.1, 9, 100, 5],
    [13.7, -56, 11, 90, 5],
  ],
};
export const sky = (box, how) => createWalk(box, "heights", walk, how);
