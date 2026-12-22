/* The rules a rank stands on, for the ranks page (src/ranks.njk): read
   from engine/skill.js and engine/rank.js, so the page never writes a
   number by hand. Each rank's insignia comes from lib/og/rank-art.js,
   drawn in the theme's ink and paper (components/social.css). */
import { PARAMS } from "../assets/js/engine/skill.js";
import { RANKS, rankFloorWpm, KEPT_RUNS } from "../assets/js/engine/rank.js";
import { insigniaSvg } from "../../lib/og/rank-art.js";

export default {
  /* A level is a band of this many wpm. */
  step: PARAMS.LEVEL_STEP,
  /* The grace: a level is kept until the speed falls under its floor by
     more than `hold` wpm or `holdPercent` percent of the speed. */
  hold: PARAMS.LEVEL_HOLD,
  holdPercent: Math.round(PARAMS.LEVEL_HOLD_SHARE * 100),
  /* The runs at a rank's first level or above that earn it. The page says
     "ten": the number is written as a word where a sentence needs it. */
  keptRuns: KEPT_RUNS === 10 ? "ten" : String(KEPT_RUNS),
  /* The pace is a window of this many presses. */
  presses: PARAMS.PACE_CAP,
  /* Only runs this long set the speed. */
  paceSeconds: PARAMS.PACE_MIN_SECONDS,
  /* An example level and its band, for the line that says what a level is. */
  example: { level: 13, from: 12 * PARAMS.LEVEL_STEP, to: 13 * PARAMS.LEVEL_STEP },
  first: RANKS[0].name,
  last: RANKS[RANKS.length - 1].name,
  insignia: RANKS.map((r) => insigniaSvg(r.n, { size: 32 })),
  floors: RANKS.map((r) => rankFloorWpm(r)),
};
