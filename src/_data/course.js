/* The pass rule, for templates (src/lessons.njk). Read from
   engine/course.js so a page cannot state a rule the code does not
   apply. */
import { PASS_ACC, PASS_WPM } from "../assets/js/engine/course.js";

export default { passAcc: PASS_ACC, passWpm: PASS_WPM };
