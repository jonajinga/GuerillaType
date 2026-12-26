/* Its poles: a walk on the Moon, for World by
   World (moon-walk.js). Its story,
   and the ground under each line. A still: latitude, longitude, how many
   degrees across, where the Sun stands (0 north, 90 east), and how high; and
   a place to ring. art/moon/make.mjs paints them from this list. */
import { createWalk } from "../moon-walk.js";
import { tale } from "../constellations-rules.js";

export const story = tale("poles", `
  a At the south pole the Sun skims the horizon all year.
  b The Moon leans only 1.5 degrees, where Earth leans 23.5.
  c Peaks on Shackleton's rim are nearly always in sun, its floor never.
  d Malapert Mountain stands three miles above its base.
  e In 2009 a rocket was crashed into Cabeus, and ice flew up.
  f Shadows like these can keep ice for billions of years.
  g In 2023 a craft from India was the first to land near this pole.
  h Near Peary, by the north pole, some ground is lit even in winter.
  i In 2009 the coldest place yet measured was in the crater Hermite.
  j Plaskett has been suggested as a place to practice for Mars.
`, "The poles, where the light lies low.");
export const walk = {
  homes: [[-60, 0], [60, 0]],
  stills: [
    [-89.9, 0, 22, 40, 3],
    [-80, 0, 60, 60, 14],
    [-89.4, 0, 9, 50, 5],
    [-86, -2.9, 9, 70, 6],
    [-84.9, -35.5, 11, 60, 7],
    [-87.6, 70, 9, 60, 6],
    [-69.4, 32.3, 14, 75, 11],
    [88.6, 30, 11, 60, 6],
    [86, -90, 12, 60, 6],
    [82.1, 174.3, 12, 60, 7],
  ],
};
export const sky = (box, how) => createWalk(box, "poles", walk, how);
