/* Fill in the blank (release 118): the sentences, chosen from the
   site's quotes (src/data/quotes.json), each with one word to blank, for
   /data/blanks.json (src/blanks-data.njk). Chosen at build time, the
   same way every time (puzzles/blank.js, blankOf), so a link to one
   opens the same sentence and the same blank. */
import fs from "node:fs";
import { blankRows } from "../assets/js/puzzles/blank.js";

const read = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return []; } };
export default blankRows(read("src/data/quotes.json"));
