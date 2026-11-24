/* The panel of every mode (release 182; art/more-modes/plan.md,
   decision 5, board C): the test bar's first button names the mode the
   test is typing and opens this panel, each row one press to its mode
   in the typing test. The tests first, then the groups of More modes;
   the names come from the modes' own modules. A default export only
   (see src/_data/quotes.js). */
import { KINDS } from "../assets/js/puzzles/kinds.js";
import endless from "./endless.js";
import quizPages from "./quizPages.js";

const row = (id, name, href) => ({ id, name, href });
const kind = (id) => row(id, KINDS[id].name, `/practice/?mode=${id}`);
const runs = (group) => endless.modes.filter((m) => m.group === group).map((m) => row(m.id, m.name, m.href));
/* The quizzes and Word chain, in the typing test since release 183. */
const quiz = (q) => row(q.id, q.title, `/practice/?mode=${q.id}`);

export default {
  groups: [
    { id: "tests", title: "Tests", rows: [
      row("time", "Time", "/practice/?mode=time"), row("words", "Words", "/practice/?mode=words"),
      row("quote", "Quote", "/practice/?mode=quote"), row("dialogue", "Dialogue", "/practice/?mode=dialogue"),
      row("dictionary", "Dictionary", "/practice/?mode=dictionary"), row("zen", "Zen", "/practice/?mode=zen"),
      row("adaptive", "Adaptive", "/practice/?mode=adaptive"), row("letters", "Letters", "/practice/?mode=letters"),
    ] },
    { id: "sayings", title: "Words and sayings", rows: ["proverb", "riddle", "blank", "morse"].map(kind) },
    { id: "numbers", title: "Numbers", rows: ["numbers", "math"].map(kind) },
    { id: "quizzes", title: "Quizzes", rows: quizPages.map(quiz) },
    { id: "constants", title: "Endless runs", rows: runs("constants") },
    { id: "counting", title: "Counting", rows: runs("counting") },
    { id: "sprints", title: "Sprints", rows: runs("sprints") },
  ],
};
