/* The other languages as the site offers them: those with at least one
   word list not held back (lib/wordlist-registry.js, `hidden`), each with
   only its shown lists. Every count or roll of languages a visitor sees
   (the guide, /about/, /license/) reads this, never languages.js, so a
   held-back list is counted nowhere. A default export only (see
   src/_data/wordlistGroups.js). */
import LANGUAGES from "./languages.js";

export default LANGUAGES
  .map((l) => ({ ...l, lists: (l.lists || []).filter((id) => !(l.hidden || []).includes(id)) }))
  .filter((l) => l.lists.length > 0);
