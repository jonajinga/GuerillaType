/* The four mode pages' lists, with what their filters and sorts read
   (lib/mode-lists.js): /challenges/, /drills/, /lessons/, /wordlists/.
   A default export only (see wordlistGroups.js for why). */
import challenges from "./challenges.js";
import drills from "./drills.js";
import drillsByLanguage from "./drillsByLanguage.js";
import lessonStages from "./lessonStages.js";
import wordlistPages from "./wordlistPages.js";
import wordlistGroups from "./wordlistGroups.js";
import languages from "./languages.js";
import { keyMap } from "../assets/js/engine/layouts.js";
import { challengeList, drillList, lessonList, wordlistList } from "../assets/js/engine/mode-lists.js";
import { dailyPool, weeklyPool } from "../assets/js/engine/catalog.js";
import { DEFAULTS } from "../assets/js/util/settings-meta.js";

/* The word lists, with the list a new profile types (DEFAULTS,
   set-language): on /wordlists/ every group starts closed, and the
   group of the profile's own list opens when it is not this one
   (release 225). */
const wordlistsList = wordlistList(wordlistPages, wordlistGroups, languages);

export default {
  challenges: challengeList(challenges),
  /* The challenges the daily and the weekly are picked from, by date
     (engine/catalog.js), for /challenges/ to pick the same in the
     browser. */
  challengePools: { day: dailyPool(challenges).map((c) => c.id), week: weeklyPool(challenges).map((c) => c.id) },
  drills: drillList(drills, keyMap),
  /* A page a language (src/drills-language.njk): its pairs, groups and
     words by rank. */
  drillLanguages: drillsByLanguage.map((l) => ({ code: l.code, name: l.name, list: drillList(l.drills, keyMap, `drills-${l.code}`) })),
  lessons: lessonList(lessonStages),
  wordlists: { ...wordlistsList, defaultList: DEFAULTS["set-language"] },
};
