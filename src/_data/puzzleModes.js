/* The modes on /modes/ (src/assets/js/puzzles/kinds.js; release 114 on),
   for the pages: every mode, and those that hide their text, which the
   practice page's first paint needs (partials/practice/typing-shell.njk).
   The quiz modes (release quizzes) are typed in the test too
   (src/_data/quizPages.js); their counts are here for /modes/ too. */
import fs from "node:fs";
import { KINDS } from "../assets/js/puzzles/kinds.js";
import blanks from "./blanks.js";
import quizPages from "./quizPages.js";

const read = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };
const list = Object.values(KINDS);
const quiz = Object.fromEntries(quizPages.map((q) => [q.id, q]));
export default {
  list,
  /* What each mode holds, counted from its data. */
  counts: {
    proverb: ((read("src/data/proverbs.json") || {}).proverbs || []).length,
    riddle: ((read("src/data/riddles.json") || {}).riddles || []).length,
    /* The letters and the myths (release 262), every id in their files. */
    correspondence: ((read("src/data/correspondence/meta.json") || {}).ids || []).length,
    myth: ((read("src/data/myths/meta.json") || {}).ids || []).length,
    blank: blanks.length,
    recipe: (read("src/data/recipes/index.json") || {}).count || 0,
    capitals: quiz.capitals.count,
    elements: quiz.elements.count,
    chain: quiz.chain.count,
    ladder: quiz.ladder.count,
    spelling: Object.fromEntries(quiz.spelling.picks.map((p) => [p.id, p.count])),
  },
  hiding: list.filter((k) => k.hides).map((k) => k.id).concat(["-"]),
};
