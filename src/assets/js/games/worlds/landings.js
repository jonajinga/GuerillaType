/* Where craft and people came down on it: a walk on the Moon, for World by
   World (moon-walk.js). Its story,
   and the ground under each line. A still: latitude, longitude, how many
   degrees across, where the Sun stands (0 north, 90 east), and how high; and
   a place to ring. art/moon/make.mjs paints them from this list. */
import { createWalk } from "../moon-walk.js";
import { tale } from "../constellations-rules.js";

export const story = tale("landings", `
  a In 1966 Luna 9 was the first craft to land on the Moon safely.
  b In July 1969 two people walked here, the first on another world.
  c Apollo 12 set down by a robot that had stood here since 1967.
  d In 1970 a robot dug soil here in the dark, and brought it home.
  e The first rover was meant to last three lunar days, and ran for 11.
  f Apollo 14's crew missed the rim they sought by a hundred feet.
  g Apollo 15's crew were the first to drive a car on the Moon.
  h Apollo 16 was the first crew to land in the rough highlands.
  i Apollo 17 landed in a valley deeper than the Grand Canyon.
  j In 2025 a craft in the Sea of Crises saw Earth cover the Sun.
`, "The landing places, of robots and of people.");
export const walk = {
  homes: [[8, 0]],
  stills: [
    [8, -64, 16, 85, 14, [8.0, -64.0]],
    [0.7, 23.4, 9, 90, 11, [0.6875, 23.4333]],
    [-3, -23.4, 9, 90, 11, [-3.04, -23.42]],
    [-0.5, 56.4, 14, 90, 14, [-0.5134, 56.3638]],
    [38.3, -35, 11, 95, 8, [38.333, -35.037]],
    [-3.65, -17.5, 9, 90, 11, [-3.65, -17.48]],
    [26.1, 3.7, 9, 90, 14, [26.08, 3.66]],
    [-9, 15.5, 11, 90, 16, [-8.97, 15.51]],
    [20.2, 30.8, 9, 92, 14, [20.16, 30.77]],
    [17, 59, 22, 80, 9],
  ],
};
export const sky = (box, how) => createWalk(box, "landings", walk, how);
