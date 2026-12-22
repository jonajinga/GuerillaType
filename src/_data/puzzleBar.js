/* The choices of mental math and Morse code in the test bar (release
   184; src/assets/js/puzzles/puzzle-bar.js, shell/test-bar.njk): the
   operations and their marks, the seconds, the sizes, the lengths in
   problems, Morse code's three choices, and Number pad's (release 217). The values are the modes'
   own (puzzles/math.js, puzzles/morse.js), so the bar and the address
   never disagree. A default export only (see src/_data/quotes.js). */
import { OPS, OP_NAMES, SIZES, SIZE_NAMES, LENGTHS } from "../assets/js/puzzles/math.js";
import { SPEEDS } from "../assets/js/puzzles/morse.js";
import { FIGURES, FIGURE_SHORT, FIGURE_NAMES, LENGTHS as PAD_LENGTHS, LENGTH_NAMES as PAD_NAMES } from "../assets/js/puzzles/numpad.js";

const MARKS = { add: "+", sub: "−", mul: "×", div: "÷", sq: "x²", root: "√", pct: "%" };

export default {
  ops: OPS.map((id) => ({ id, name: OP_NAMES[id], mark: MARKS[id] })),
  seconds: LENGTHS.filter((l) => l[0] === "t").map((id) => ({ id, label: id.slice(1) })),
  problems: LENGTHS.filter((l) => l[0] === "n").map((id) => ({ id, label: `${id.slice(1)} problems` })),
  sizes: SIZES.map((id) => ({ id, name: SIZE_NAMES[id] })),
  morse: {
    what: [{ id: "words", label: "Words" }, { id: "letters", label: "Letters" }],
    how: [{ id: "see", label: "Show" }, { id: "both", label: "Show and play" }, { id: "hear", label: "Play" }],
    speeds: SPEEDS.map((id) => ({ id, label: `${id} words a minute` })),
  },
  /* Number pad (release 217): the figures and the time in the bar, a
     length in figures under Options. */
  numpad: {
    figures: FIGURES.map((id) => ({ id, label: FIGURE_SHORT[id], name: FIGURE_NAMES[id] })),
    times: PAD_LENGTHS.filter((l) => l[0] === "t").map((id) => ({ id, label: `${Number(id.slice(1)) / 60} min`, name: PAD_NAMES[id] })),
    counts: PAD_LENGTHS.filter((l) => l[0] === "n").map((id) => ({ id, label: PAD_NAMES[id] })),
  },
};
