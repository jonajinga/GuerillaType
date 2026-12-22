/* The search index of the word lists, for Find a list in the typing
   test's word list menu (plans/word-lists.md, phase 2; pages/
   wordlist-find.js). One entry a list the site offers: its id, name,
   group, language, direction, size, and the words the search reads: every
   word of a themed list, so "eagle" finds Birds of prey, and the first 40
   of any other, so the search can tell a language by its words. Written
   to /data/wordlists-index.json (src/wordlists-index-data.njk) and
   fetched only when Find a list is opened. A default export only (see
   src/_data/wordlistGroups.js). */
import { SHOWN_LISTS } from "../../lib/wordlist-registry.js";

export default SHOWN_LISTS.filter((l) => !l.runtime).map((l) => ({
  id: l.id,
  name: l.name,
  group: l.group,
  ...(l.theme ? { theme: true } : {}),
  ...(l.lang ? { lang: l.lang } : {}),
  ...(l.dir ? { dir: l.dir } : {}),
  count: l.count,
  words: l.theme ? l.words : l.words.slice(0, 40),
}));
