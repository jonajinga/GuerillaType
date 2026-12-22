/* The panel of every mode (release 182; art/more-modes/plan.md,
   decision 5, board C): the test bar's first button names the mode the
   test is typing and opens this panel, each row one press to its mode
   in the typing test. The tests first, then the groups of More modes;
   the names come from the modes' own modules. Adaptive and letters are
   not here: they are practice, and live under Learn (release 192). A default export only
   (see src/_data/quotes.js). */
import { KINDS } from "../assets/js/puzzles/kinds.js";
import endless from "./endless.js";
import quizPages from "./quizPages.js";

/* Zen is practice: it sets no test best (the command line's index reads
   data-practice from its row, scripts/lib/command-index.mjs). */
const row = (id, name, href, practice = false) => ({ id, name, href, practice });
const kind = (id) => row(id, KINDS[id].name, `/practice/?mode=${id}`);
const runs = (group) => endless.modes.filter((m) => m.group === group).map((m) => row(m.id, m.name, m.href));
/* The quizzes and Word chain, in the typing test since release 183. */
const quiz = (q) => row(q.id, q.title, `/practice/?mode=${q.id}`);

export default {
  groups: [
    { id: "tests", title: "Tests", rows: [
      row("time", "Time", "/practice/?mode=time"), row("words", "Words", "/practice/?mode=words"),
      row("quote", "Quote", "/practice/?mode=quote"), row("dialogue", "Dialogue", "/practice/?mode=dialogue"),
      row("dictionary", "Dictionary", "/practice/?mode=dictionary"), row("zen", "Zen", "/practice/?mode=zen", true),
    ] },
    /* The 1911 encyclopedia (release 264): an article's opening
       paragraph, drawn at random (practice-boot.js), with the words and
       sayings, as More modes lists it (modeGroups.js). */
    { id: "sayings", title: "Words and sayings", rows: [...["proverb", "riddle", "blank", "morse", "correspondence", "myth"].map(kind), row("encyclopedia", "Encyclopedia", "/practice/?mode=encyclopedia")] },
    { id: "numbers", title: "Numbers", rows: ["numbers", "math", "numpad", "recipe"].map(kind) },
    { id: "quizzes", title: "Quizzes", rows: quizPages.map(quiz) },
    { id: "constants", title: "Endless runs", rows: runs("constants") },
    { id: "counting", title: "Counting", rows: runs("counting") },
    { id: "sprints", title: "Sprints", rows: runs("sprints") },
  ],
};
