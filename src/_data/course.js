/* The pass rule, for templates (src/lessons.njk, the guide). Read from
   engine/course.js so a page cannot state a rule the code does not
   apply. Since release 247 the speed rises stage by stage: passWpm is
   the first stage's, passWpmLast the highest any stage asks, and
   stageCount and lessonCount are counted, never written. */
import { PASS_ACC, PASS_WPM_FIRST, PASS_WPM_LAST, HAND_GUIDE_RANGES, COURSE_STAGES } from "../assets/js/engine/course.js";
import lessons from "./lessons.js";

/* handRanges: the lessons where the hand guide shows by default, for
   the practice page's first paint (partials/practice/typing-shell.njk). */
export default {
  passAcc: PASS_ACC,
  passWpm: PASS_WPM_FIRST,
  passWpmLast: PASS_WPM_LAST,
  handRanges: HAND_GUIDE_RANGES,
  stageCount: COURSE_STAGES.length,
  lessonCount: lessons.length,
};
