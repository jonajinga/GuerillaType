/* The languages the games can draw words from (games/words.js): each
   one with a 1k list the site offers, by the list's prefix ("es" for
   es-1k), with its name, for the line on a game's start screen that
   says which language the words are in. English is the games' own
   default and is not listed. A default export only (see
   src/_data/wordlistGroups.js). */
import SHOWN from "./languagesShown.js";

export default Object.fromEntries(SHOWN.flatMap((l) => l.lists
  .filter((id) => /^[a-z]{2,3}-1k$/.test(id))
  .map((id) => [id.slice(0, -3), l.name])));
