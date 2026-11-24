/* Typing Golf's holes (games/golf.js, release 123): short public-domain
   texts already in the site's data, as the golf page carries them.

   The short course is proverbs, from Preston's dictionary of 1880
   (src/data/proverbs.json); the long course is quotes
   (src/data/quotes.json, as src/_data/quotes.js keeps them). A hole is
   one line a person can type on any keyboard: letters, digits, spaces
   and plain punctuation, with curly quotes and apostrophes, which the
   plain key types. Neither is word-filtered: literature never is
   (CLAUDE.md).

   About ninety of each, chosen the same way on every build (every n-th
   of those that qualify, in the files' order), so the page stays small
   and a round draws nine of them at random. */

import fs from "node:fs";
import path from "node:path";
import quotes from "./quotes.js";
import { every, golfOk, golfShortPool, GOLF_POOL, GOLF_LONG } from "../assets/js/games/pools.js";

/* The short course's rules are games/pools.js, which the account
   service shares, so a game board rebuilds the same course from a
   ticket's seed (plans/boards.md, "Game boards"). */
function proverbs() {
  try {
    return JSON.parse(fs.readFileSync(path.resolve("src/data/proverbs.json"), "utf8"));
  } catch {
    return { proverbs: [] };
  }
}

const long = quotes.filter((q) => q && golfOk(q.text, ...GOLF_LONG) && q.author).map((q) => ({ text: q.text, by: q.source ? `${q.author}, ${q.source}` : q.author }));

export default {
  short: golfShortPool(proverbs()),
  long: every(long, GOLF_POOL),
};
