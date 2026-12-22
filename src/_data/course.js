/* The pass rule, for templates (src/lessons.njk, the guide). Read from
   engine/course.js so a page cannot state a rule the code does not
   apply. Since release 247 the speed rises stage by stage: passWpm is
   the first stage's, passWpmLast the highest any stage asks, and
   stageCount and lessonCount are counted, never written. */
import { PASS_ACC, PASS_WPM_FIRST, PASS_WPM_LAST, HAND_GUIDE_RANGES, COURSE_STAGES } from "../assets/js/engine/course.js";
import { LAYOUT_LIST, layoutRows } from "../assets/js/engine/layouts.js";
import { courseTypes } from "../assets/js/engine/letters.js";
import lessons from "./lessons.js";

/* The Latin layouts with a letter somewhere other than QWERTY has it:
   on these the course's keys and fingers are wrong in part or whole, and
   the lessons page says that Training suits them (src/lessons.njk). */
const letterPlaces = (id) => {
  const at = new Map();
  for (const row of layoutRows(id)) for (const k of row) {
    const c = String(k.ch || "").toLowerCase();
    if (/^[a-z]$/.test(c) && !at.has(c)) at.set(c, k.code);
  }
  return at;
};
const QWERTY = letterPlaces("qwerty");
const offQwerty = LAYOUT_LIST.map((l) => l.id).filter((id) => {
  if (!courseTypes(id)) return false;
  const at = letterPlaces(id);
  return [...QWERTY].some(([c, code]) => at.get(c) !== code);
});

/* handRanges: the lessons where the hand guide shows by default, for
   the practice page's first paint (partials/practice/typing-shell.njk). */
export default {
  passAcc: PASS_ACC,
  passWpm: PASS_WPM_FIRST,
  passWpmLast: PASS_WPM_LAST,
  handRanges: HAND_GUIDE_RANGES,
  stageCount: COURSE_STAGES.length,
  lessonCount: lessons.length,
  offQwerty,
};
