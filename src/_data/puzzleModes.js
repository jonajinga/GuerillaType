/* The modes on /modes/ (src/assets/js/puzzles/kinds.js; release 115 on),
   for the pages: every mode, and those that hide their text, which the
   practice page's first paint needs (partials/practice/typing-shell.njk). */
import fs from "node:fs";
import { KINDS } from "../assets/js/puzzles/kinds.js";
import blanks from "./blanks.js";

const read = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };
const list = Object.values(KINDS);
export default {
  list,
  /* What each mode holds, counted from its data. */
  counts: {
    proverb: ((read("src/data/proverbs.json") || {}).proverbs || []).length,
    riddle: ((read("src/data/riddles.json") || {}).riddles || []).length,
    blank: blanks.length,
  },
  hiding: list.filter((k) => k.hides).map((k) => k.id).concat(["-"]),
};
