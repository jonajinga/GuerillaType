/* The four mode pages' lists, with what their filters and sorts read
   (lib/mode-lists.js): /challenges/, /drills/, /lessons/, /wordlists/.
   A default export only (see wordlistGroups.js for why). */
import challenges from "./challenges.js";
import drills from "./drills.js";
import drillsByLanguage from "./drillsByLanguage.js";
import lessonStages from "./lessonStages.js";
import wordlists from "./wordlists.js";
import wordlistGroups from "./wordlistGroups.js";
import languages from "./languages.js";
import { keyMap } from "../assets/js/engine/layouts.js";
import { challengeList, drillList, lessonList, wordlistList } from "../assets/js/engine/mode-lists.js";
import { dailyPool, weeklyPool } from "../assets/js/engine/catalog.js";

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
  wordlists: wordlistList(wordlists, wordlistGroups, languages),
};
