/* More modes as one grouped list (release 185; art/more-modes/plan.md,
   decisions 2, 3, 4, 14 and 20, approved by the owner on 24 November
   2026, board A): seven groups, each row an icon, the mode's
   name, one line, and at the right a count from the data or, on this
   device, your best (pages/modes-list.js). Every row opens its mode in
   the typing test at /practice/?mode=<id>, with no form between: a
   mode's choices live beside the test. From memory and backward are
   choices in the test bar, so pi has one row, not two.

   The addresses are the plan's (decision 14, board K): a mode's id is
   its endless run's id (src/assets/js/sequences/sequences.js) or its
   puzzle's (puzzles/kinds.js, puzzles/quizzes.js), but the periodic
   table is `periodic`, so `elements` stays the Element symbols quiz.
   `seq` names the run whose best a row shows. Every count is worked
   out from the data. A default export only (see src/_data/quotes.js). */
import { withPlaceIcons } from "../../lib/icon-family.js";
import endless from "./endless.js";
import puzzleModes from "./puzzleModes.js";
import { roman } from "../assets/js/sequences/sequences.js";
import eb1911 from "./eb1911.js";

const num = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
const href = (id) => `/practice/?mode=${id}`;
const row = (id, name, line, icon, more = {}) => ({ id, name, line, icon, href: href(id), ...more });
const c = puzzleModes.counts;

/* Each link takes the icon of its own address (lib/icon-family.js). */
export default withPlaceIcons([
  {
    id: "words-and-sayings",
    title: "Words and sayings",
    rows: [
      row("proverb", "Proverbs", "Type an old proverb.", "proverbs", { count: c.proverb, unit: "proverbs" }),
      row("riddle", "Riddles", "Read a riddle and type its answer.", "circle-help", { count: c.riddle, unit: "riddles" }),
      row("blank", "Fill in the blank", "A quote with one word missing.", "text-cursor-input", { count: c.blank, unit: "sentences" }),
      row("morse", "Morse code", "Read or hear the code, and type the letters.", "radio"),
      /* Release 262 (plans/modes.md, items 3 and 6). */
      row("correspondence", "Correspondence", "A famous letter, whole, as it was printed.", "feather", { count: c.correspondence, unit: "letters" }),
      row("myth", "Myths", "A myth as Thomas Bulfinch told it.", "castle", { count: c.myth, unit: "myths" }),
      /* The 1911 encyclopedia (release 264): an article drawn at random. */
      row("encyclopedia", "Encyclopedia", "The opening paragraph of an article of 1911.", "book-open-text", { count: eb1911.total, unit: "articles" }),
    ],
  },
  {
    id: "numbers",
    title: "Numbers",
    rows: [
      row("numbers", "Numbers and dates", "See figures, and type them in words.", "hash"),
      row("math", "Mental math", "Type the answer, and the next problem follows.", "calculator"),
      row("numpad", "Number pad", "Figures and Enter, in keystrokes per hour.", "grid-3x3"),
      row("recipe", "Recipes", "An old recipe, its fractions and measures.", "chef-hat", { count: c.recipe, unit: "recipes" }),
    ],
  },
  {
    id: "quizzes",
    title: "Quizzes",
    rows: [
      row("capitals", "Capitals", "A country, and you type its capital.", "landmark", { count: c.capitals, unit: "countries" }),
      row("elements", "Element symbols", "A symbol, and you type the element.", "flask-conical", { count: c.elements, unit: "elements" }),
    ],
  },
  {
    id: "endless-runs",
    title: "Endless runs",
    footnote: `${num(endless.digits)} digits of each. Type them shown or from memory.`,
    rows: [
      row("pi", "Pi", "As many digits as you can keep right.", "pi", { seq: "pi" }),
      row("e", "e", "The base of natural logarithms.", "sigma", { seq: "e" }),
      row("phi", "The golden ratio", "One point six one eight, and on.", "ratio", { seq: "phi" }),
      row("sqrt2", "The square root of 2", "One point four one four, and on.", "square-radical", { seq: "sqrt2" }),
    ],
  },
  {
    id: "counting",
    title: "Counting",
    rows: [
      row("count", "Count up", "One, two, three, as far as you go.", "list-ordered", { seq: "count" }),
      row("primes", "Primes", "2, 3, 5, 7, 11, and on.", "diamond", { seq: "primes" }),
      row("powers", "Powers of two", "1, 2, 4, 8, 16, and on.", "chevrons-up", { seq: "powers" }),
      row("fibonacci", "Fibonacci numbers", "Each the sum of the two before.", "shell", { seq: "fibonacci" }),
      row("roman", "Roman numerals", `I to ${roman(endless.romanEnd)}.`, "milestone", { seq: "roman" }),
      row("binary", "Count in binary", "0, 1, 10, 11, 100, and on.", "binary", { seq: "binary" }),
      row("hex", "Count in hexadecimal", "0 to F, then 10, and on.", "hexagon", { seq: "hex" }),
    ],
  },
  {
    id: "sprints",
    title: "Sprints",
    footnote: "Each has a finish, and the fastest finish is the best.",
    rows: [
      row("alphabet", "The alphabet", "a to z, as fast as you can.", "case-lower", { seq: "alphabet" }),
      row("phonetic", "The phonetic alphabet", "Alfa, Bravo, Charlie, to Zulu.", "mic", { seq: "phonetic" }),
      row("rows", "The keyboard's rows", "Each row of your keyboard.", "keyboard", { seq: "rows" }),
      row("pangram", "The pangram", "The quick brown fox.", "type", { seq: "pangram" }),
      row("periodic", "The periodic table", `All ${num(endless.elements)} elements, in order.`, "atom", { seq: "elements" }),
      row("countries", "Countries A to Z", `All ${num(endless.countries)}, from A to Z.`, "globe", { seq: "countries" }),
    ],
  },
  {
    id: "games-of-words",
    title: "Games of words",
    rows: [
      row("spelling", "Spelling bee", "Hear a word, and type it.", "ear"),
      row("chain", "Word chain", "Each word starts with the last letter of the one before.", "link"),
      row("ladder", "Word ladder", "One word to another, a letter at a time.", "git-commit-vertical", { count: c.ladder, unit: "ladders" }),
    ],
  },
]);
