/* The choices of mental math and Morse code in the test bar (release
   184; src/assets/js/puzzles/puzzle-bar.js, shell/test-bar.njk): the
   operations and their marks, the seconds, the sizes, the lengths in
   problems, and Morse code's three choices. The values are the modes'
   own (puzzles/math.js, puzzles/morse.js), so the bar and the address
   never disagree. A default export only (see src/_data/quotes.js). */
import { OPS, OP_NAMES, SIZES, SIZE_NAMES, LENGTHS } from "../assets/js/puzzles/math.js";
import { SPEEDS } from "../assets/js/puzzles/morse.js";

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
};
