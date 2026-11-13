/* The languages with a daily board of their own (release 22;
   engine/ranked-words/langs.js), for the leaderboards page's menu. */
import { RANKED_LANGS, RANKED_LANG_NAMES } from "../assets/js/engine/ranked-words/langs.js";

export default [{ code: "en", name: "English" }, ...RANKED_LANGS.map((c) => ({ code: c, name: RANKED_LANG_NAMES[c] || c })).sort((a, b) => a.name.localeCompare(b.name))];
