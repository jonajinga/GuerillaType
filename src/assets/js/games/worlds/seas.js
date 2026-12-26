/* The Moon's dark seas: a walk on the Moon, for World by
   World (moon-walk.js). Its story,
   and the ground under each line. A still: latitude, longitude, how many
   degrees across, where the Sun stands (0 north, 90 east), and how high; and
   a place to ring. art/moon/make.mjs paints them from this list. */
import { createWalk } from "../moon-walk.js";
import { tale } from "../constellations-rules.js";

export const story = tale("seas", `
  a The dark seas of the Moon are old lava in the scars of great blows.
  b The Ocean of Storms is the largest of them.
  c An asteroid dug the Sea of Rains, and lava slowly filled it.
  d Part of a crater's wall still rings the Bay of Rainbows.
  e The Sea of Cold is paler than most of the others.
  f Several basins meet at the ragged edge of the Sea of Tranquility.
  g The Sea of Crises lies more than a mile below the Moon's mean level.
  h Two long craters in the Sea of Fertility were cut by one low blow.
  i The Sea of Nectar gave its name to an age of the Moon.
  j Lava may lie nearly two miles deep in the Sea of Moisture.
`, "The dark seas, which are plains of old lava.");
export const walk = {
  homes: [[8, 0]],
  stills: [
    [8, 0, 180, 290, 60],
    [14, -48, 66, 60, 38],
    [35, -16, 52, 85, 14],
    [45, -32, 17, 100, 11],
    [56, 1, 46, 120, 24],
    [9, 31, 42, 90, 20],
    [17, 59, 28, 85, 12],
    [-1.9, 47.2, 9, 90, 16],
    [-16, 34, 34, 88, 16],
    [-24, -39, 26, 88, 11],
  ],
};
export const sky = (box, how) => createWalk(box, "seas", walk, how);
