/* The search index of the word lists, one file for each language
   (plans/word-lists.md, phase 2): /data/wordlists-index/<code>.json, for
   Find a list (pages/wordlist-find.js), which reads the chosen
   language's when it opens. English's holds the lists of no one language
   too: code, drills, collections and the themes' scientific names. An
   entry holds a list's id, its name, its family or group, its direction,
   its size and the words the search reads: the first 300 of a themed
   list, so "eagle" finds Birds of prey, and the first 40 of any other.
   A deep list says so (`top`), and Find a list offers its best known
   beside the whole. A
   default export only (see src/_data/wordlistGroups.js). */
import { SHOWN_LISTS } from "../../lib/wordlist-registry.js";
import LANGUAGES from "./languages.js";
import { themedList, isDeep, TOP } from "../assets/js/engine/themed-lists.js";

/* A language's own code ("no"), as its lists' ids have it. */
const codeOf = (l) => (/^[a-z]{2}-/.test(l.id) ? l.id.slice(0, 2) : "en");
const nameOf = Object.fromEntries([["en", "English"], ...LANGUAGES.map((l) => [l.code, l.name])]);
const by = new Map();
for (const l of SHOWN_LISTS) {
  if (l.runtime) continue;
  const code = codeOf(l);
  if (!by.has(code)) by.set(code, []);
  const t = themedList(l.id);
  by.get(code).push({
    id: l.id,
    /* The language is chosen above the list, so a theme's name stands alone. */
    name: t && t.code !== "sci" ? t.slug && (t.code === "en" || !t.code ? t.name : l.name.replace(/ in [A-Z][a-z]+$/, "")) : l.name,
    group: l.group,
    ...(l.theme ? { theme: true } : {}),
    ...(l.dir ? { dir: l.dir } : {}),
    count: l.count,
    ...(isDeep(l.id) ? { top: TOP } : {}),
    words: l.words.slice(0, l.theme ? 300 : 40),
  });
}
export default [...by].map(([code, lists]) => ({ code, name: nameOf[code], lists }))
  .sort((a, b) => (a.code === "en" ? -1 : b.code === "en" ? 1 : a.name.localeCompare(b.name, "en")));
