/* The challenges, made from the catalog's families and the site's word
   lists (engine/catalog.js, challengeCatalog; plans/challenges-drills.md).
   Nothing here is written by hand: about 540 challenges in 145 ladders,
   counted from the data wherever the site says how many.

   "Symbols" types the tokens of the code lists that hold no letter or
   digit, gathered here from those lists. A challenge turns the assists
   off for its run, and a run that is flagged or typed with modifiers
   clears nothing (engine/challenge-runner.js). Old ids open their
   recipes through CHALLENGE_ALIASES. */
import fs from "node:fs";
import path from "node:path";
import wordlists from "./wordlists.js";
import { CODE_LISTS } from "../assets/js/engine/ranked-words/code-langs.js";
import { challengeCatalog } from "../assets/js/engine/catalog.js";

/* The code lists with a ladder: the ones with a board. The forty of
   December 23, 2026 have none, or the page would hold 120 rungs more. */
const hasLadder = (id) => CODE_LISTS.includes(id.slice(5));

const WORDS = path.resolve("src/data/words");
const SYMBOLS = (() => {
  const out = new Set();
  for (const f of fs.readdirSync(WORDS).filter((n) => /^code-.+\.json$/.test(n) && hasLadder(n.slice(0, -5))).sort()) {
    for (const t of JSON.parse(fs.readFileSync(path.join(WORDS, f), "utf8"))) if (typeof t === "string" && /^[^\p{L}\p{N}\s]+$/u.test(t)) out.add(t);
  }
  return [...out];
})();

const shown = wordlists.filter((l) => !l.hidden);
export default challengeCatalog({
  /* Not the themed lists (plans/word-lists.md, phase 1): a theme is a set
     of names, not a language's words, and its challenges wait for the
     families of phase 2. */
  language: shown.filter((l) => (l.group === "English" || l.group === "Other languages") && !l.theme).map((l) => ({ id: l.id, name: l.name })),
  code: shown.filter((l) => l.group === "Code" && hasLadder(l.id)).map((l) => ({ id: l.id, name: l.name })),
  symbols: SYMBOLS,
});
