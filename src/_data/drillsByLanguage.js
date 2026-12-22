/* The pairs, groups and common words of each language with a
   5,000-word list on the site (engine/catalog.js, languageDrills): one
   page each, /drills/<code>/ (src/drills-language.njk), so /drills/ stays
   a page of a few hundred rows. Made from each list, never written by
   hand. A default export only (see wordlistGroups.js for why). */
import fs from "node:fs";
import path from "node:path";
import wordlists from "./wordlists.js";
import languages from "./languages.js";
import { languageDrills } from "../assets/js/engine/catalog.js";

const nameOf = { en: "English", ...Object.fromEntries(languages.map((l) => [l.code, l.name])) };
function readList(id) {
  try { const j = JSON.parse(fs.readFileSync(path.resolve("src/data/words", `${id}.json`), "utf8")); return Array.isArray(j) ? j : j.words || []; } catch { return []; }
}
const fives = wordlists.filter((l) => !l.hidden && /^[a-z]{2}-5k$/.test(l.id));
export default fives
  .map((l) => {
    const code = l.id.slice(0, 2);
    const name = nameOf[code] || code;
    return { code, name, list: l.id, drills: languageDrills(code, name, l.words || readList(l.id)) };
  })
  .sort((a, b) => (a.code === "en" ? -1 : b.code === "en" ? 1 : a.name.localeCompare(b.name)));
