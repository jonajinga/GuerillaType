/* Its far side: a walk on the Moon, for World by
   World (moon-walk.js). Its story,
   and the ground under each line. A still: latitude, longitude, how many
   degrees across, where the Sun stands (0 north, 90 east), and how high; and
   a place to ring. art/moon/make.mjs paints them from this list. */
import { createWalk } from "../moon-walk.js";
import { tale } from "../constellations-rules.js";

export const story = tale("farside", `
  a The first pictures of the far side came in October 1959.
  b The seas are almost missing here.
  c In the crater Tsiolkovskiy a peak rises two miles from its floor.
  d The Sea of Moscow is one of the few large seas on this side.
  e Orientale is the youngest of the great basins, and the best kept.
  f The largest crater known reaches nearly a quarter of the way round.
  g In 2019 a craft made the first landing on the far side, here.
  h Jackson was made in minutes, in the time of the dinosaurs.
  i Giordano Bruno may be less than ten million years old.
  j In 2024 a craft brought home the first soil from the far side.
`, "The far side, which never turns toward Earth.");
export const walk = {
  homes: [[-5, 180]],
  stills: [
    [0, 180, 180, 290, 58],
    [20, 175, 74, 300, 50],
    [-20.4, 129, 13, 88, 12],
    [26.5, 148.5, 24, 90, 14],
    [-19.5, -94, 46, 80, 16],
    [-50, -172, 100, 60, 26],
    [-44.8, 176, 13, 80, 10, [-45.46, 177.6]],
    [22, -163.3, 10, 88, 15],
    [35.9, 102.8, 9, 90, 20],
    [-39, -152.5, 26, 85, 12, [-42.0, -154.0]],
  ],
};
export const sky = (box, how) => createWalk(box, "farside", walk, how);
