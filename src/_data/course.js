/* The pass rule, for templates (src/lessons.njk). Read from
   engine/course.js so a page cannot state a rule the code does not
   apply. */
import { PASS_ACC, PASS_WPM, HAND_GUIDE_RANGES } from "../assets/js/engine/course.js";

/* handRanges: the lessons where the hand guide shows by default, for
   the practice page's first paint (partials/practice/typing-shell.njk). */
export default { passAcc: PASS_ACC, passWpm: PASS_WPM, handRanges: HAND_GUIDE_RANGES };
