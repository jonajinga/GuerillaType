/* The quiz modes (release quizzes; puzzles/quizzes.js and
   puzzles/chain.js), typed in the typing test since release 183: their
   choices for its bar, the old pages at /modes/<slug>/ that forward
   (src/modes-quiz.njk, through quizForwards.js), and their counts, from
   the data. Word ladder (release 263) was never on a page of its own,
   so it has no old address (`forward: false`). */
import fs from "node:fs";
import { QUIZZES, LENGTHS, spellingPool } from "../assets/js/puzzles/quizzes.js";

const read = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };
const countries = ((read("src/data/quiz/capitals.json") || {}).countries || []).length;
const elements = ((read("src/data/quiz/elements.json") || {}).elements || []).length;
const chainWords = (read("src/data/quiz/chain-words.json") || {}).count || 0;
const ladders = (read("src/data/quiz/ladders.json") || {}).count || 0;
const pool = (level, file) => spellingPool(level, read(`src/data/words/${file}.json`) || []).length;
const spelling = { common: pool("common", "en-1k"), harder: pool("harder", "en-10k"), hardest: pool("hardest", "en-advanced") };

const lengths = LENGTHS.map((l) => ({ id: l.id, label: l.label }));

export default [
  {
    id: "capitals", slug: "capitals", title: QUIZZES.capitals.name, guide: "capitals-mode",
    description: "A country is shown and you type its capital, or a capital and you type its country.",
    lede: "A country is shown, and you type its capital. Or the other way around.",
    pickLabel: "Ask", picks: QUIZZES.capitals.picks.map((p) => ({ id: p.id, label: p.label })), lengths,
    count: countries, countText: `${countries.toLocaleString("en-US")} countries, the members of the United Nations.`,
  },
  {
    id: "elements", slug: "elements", title: QUIZZES.elements.name, guide: "elements-mode",
    description: "An element’s symbol is shown and you type its name, or its name and you type the symbol.",
    lede: "Fe is shown, and you type iron. Or the other way around.",
    pickLabel: "Ask", picks: QUIZZES.elements.picks.map((p) => ({ id: p.id, label: p.label })), lengths,
    count: elements, countText: `All ${elements.toLocaleString("en-US")} elements, by their names in American spelling.`,
  },
  {
    id: "spelling", slug: "spelling-bee", title: QUIZZES.spelling.name, guide: "spelling-bee-mode",
    description: "Your device says a word aloud, and you type it.",
    lede: "Your device says a word, and you type it.",
    pickLabel: "Words", picks: QUIZZES.spelling.picks.map((p) => ({ id: p.id, label: p.label, count: spelling[p.id] })), lengths,
    voice: true, countText: `${spelling.common.toLocaleString("en-US")} common words, ${spelling.harder.toLocaleString("en-US")} harder and ${spelling.hardest.toLocaleString("en-US")} hardest.`,
  },
  {
    id: "chain", slug: "word-chain", title: QUIZZES.chain.name, guide: "word-chain-mode",
    description: "Each word starts with the last letter of the word before. How long can your chain grow?",
    lede: "Each word starts with the last letter of the word before.",
    picks: [], lengths: [], chain: true,
    count: chainWords, countText: `${chainWords.toLocaleString("en-US")} words from Webster’s dictionary of 1913 and the site’s English lists.`,
  },
  {
    id: "ladder", slug: "word-ladder", title: QUIZZES.ladder.name, guide: "word-ladder-mode", forward: false,
    description: "Change one word into another, one letter at a time, each step a real word.",
    lede: "Change one word into another, one letter at a time.",
    pickLabel: "Ladder", picks: QUIZZES.ladder.picks.map((p) => ({ id: p.id, label: p.label })), lengths: [],
    count: ladders, countText: `${ladders.toLocaleString("en-US")} ladders, each from one common word to another.`,
  },
];
