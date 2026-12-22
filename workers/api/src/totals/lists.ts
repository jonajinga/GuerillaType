import ALL_WORDS from "../../../../src/assets/js/engine/ranked-words/all.js";
import { RANKED_WORDS } from "../../../../src/assets/js/engine/ranked-words.js";
import { isBlocked } from "../../../../src/assets/js/engine/wordfilter.js";
import { BLOCKED_BY_LANG } from "../../../../src/assets/js/engine/wordfilter-langs.js";
import { wordIndex } from "../../../../src/assets/js/engine/missed-words.js";

/* Words everyone misses (release 53; src/assets/js/engine/missed-words.js):
   the lists a missed word must belong to before it is counted. They are
   the site's own lists of the 1,000 commonest words of each language,
   as the ranked boards keep them (engine/ranked-words, English in
   engine/ranked-words.js), so a word from a book, a quote, Wikipedia or
   anyone's own text is never counted. Built once an isolate, on first
   use. */
let lists: Map<string, Map<string, string>> | null = null;
export function siteLists(): Map<string, Map<string, string>> {
  if (lists) return lists;
  const m = new Map<string, Map<string, string>>();
  m.set("en", wordIndex(RANKED_WORDS as unknown as string[]));
  for (const [lang, words] of Object.entries(ALL_WORDS as unknown as Record<string, string[]>)) m.set(lang, wordIndex(words));
  lists = m;
  return m;
}

/* The word filter (engine/wordfilter.js): English by its own list, any
   other language by its own and the short list checked everywhere. */
const NONE = new Set<string>();
const filter = isBlocked as (word: string, other?: Set<string> | null) => boolean;
export function blocked(word: string, lang: string): boolean {
  if (lang === "en") return filter(word);
  const own = (BLOCKED_BY_LANG as Record<string, Set<string>>)[lang] || NONE;
  return filter(word, own);
}
