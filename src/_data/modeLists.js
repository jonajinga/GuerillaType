/* The four mode pages' lists, with what their filters and sorts read
   (lib/mode-lists.js): /challenges/, /drills/, /lessons/, /wordlists/.
   A default export only (see wordlistGroups.js for why). */
import challenges from "./challenges.js";
import drills from "./drills.js";
import lessonStages from "./lessonStages.js";
import wordlists from "./wordlists.js";
import wordlistGroups from "./wordlistGroups.js";
import languages from "./languages.js";
import { keyMap } from "../assets/js/engine/layouts.js";
import { challengeList, drillList, lessonList, wordlistList } from "../assets/js/engine/mode-lists.js";

export default {
  challenges: challengeList(challenges),
  drills: drillList(drills, keyMap),
  lessons: lessonList(lessonStages),
  wordlists: wordlistList(wordlists, wordlistGroups, languages),
};
