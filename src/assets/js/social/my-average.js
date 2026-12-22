/* This browser's own average speed, for a handicap duel (release 58;
   social/handicap.js): its last 30 runs in the open profile, the same
   runs Settings' Recent average reads (engine/pace-caret.js). The
   account service uses it only when it has too few of your runs it
   replayed itself, and the result then says so. Null with no runs. */

import { getActive } from "../profiles.js";
import { recentAverage } from "../engine/pace-caret.js";
import { AVG_RUNS } from "./handicap.js";

export function browserAverage() {
  try {
    const r = recentAverage(getActive(), null, AVG_RUNS);
    return r && r.wpm > 0 && r.wpm <= 400 ? Math.round(r.wpm * 100) / 100 : null;
  } catch {
    return null;
  }
}

export default { browserAverage };
