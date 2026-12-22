/* Ciphers' dispatches (games/ciphers.js): the short sentences the game
   puts in cipher, as its page carries them.

   Two kinds. Proverbs, from Preston's dictionary of 1880
   (src/data/proverbs.json), which the site already has; and short lines
   written for this game, as an intercepted dispatch might read. Each is
   one line any keyboard types: letters, spaces, and plain commas,
   periods, semicolons, apostrophes, and question and exclamation marks,
   which are shown and passed over. Each has ten different letters or
   more, so there is something to decode, and no word longer than
   twelve letters, so a word fits on a phone's line. The owner asked for
   the word filter here (engine/wordfilter.js), so a line with a blocked
   word is left out, a proverb too.

   About a hundred and twenty proverbs, chosen the same way on every
   build (every n-th of those that qualify, in the file's order), and
   every line of the game's own. Daily picks from this list by the date
   (games/ciphers-rules.js, dailyDispatch).

   The rules that build the list are games/pools.js, which the account
   service shares, so a game board rebuilds the same rounds from a
   ticket's seed (plans/boards.md, "Game boards"). Each line passes the
   word filter there: cipherOk keeps a line only while
   blockedIn(t).length === 0. */

import fs from "node:fs";
import path from "node:path";
import { cipherPool } from "../assets/js/games/pools.js";

function proverbs() {
  try {
    return JSON.parse(fs.readFileSync(path.resolve("src/data/proverbs.json"), "utf8"));
  } catch {
    return { proverbs: [] };
  }
}

export default cipherPool(proverbs());
