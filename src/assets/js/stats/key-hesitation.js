/* Key hesitation (release 256; the owner's decision of November 30,
   2026): not only how long a key takes on average, but how often it
   holds you up. An average hides a key that is quick most of the time
   and now and then stops you dead.

   From release 256 each timed press of a key counts in one of six bands
   of time (engine/adaptive.js, HESITATION_EDGES): under 100 ms, 100 to
   150, 150 to 225, 225 to 350, 350 to 500, and 500 ms to 2 seconds
   (a longer pause is not timed at all). From the bands:

     median      the middle press time: half the key's presses are
                 quicker. Read inside its band as if the band's presses
                 were spread evenly through it, to the nearest 10 ms.
     hesitates   a press that takes at least twice the key's own median.
                 "1 in 8" is how many of its presses do, read from the
                 bands the same way.

   Both are close, not exact, since a band keeps a count and not each
   time. A key needs MIN_PRESSES timed presses in the bands before either
   is shown; presses typed before release 256 are in no band. */

import { HESITATION_EDGES } from "../engine/limits.js";

export const MIN_PRESSES = 30;
const LOWS = [0, ...HESITATION_EDGES];
const HIGHS = [...HESITATION_EDGES, 2000];

/* { presses, median, rate } from a key's six band counts, or null under
   the floor. `rate` is the share of presses at twice the median or more. */
export function hesitationOf(hist) {
  const h = Array.isArray(hist) && hist.length === 6 ? hist.map((x) => Math.max(0, Number(x) || 0)) : null;
  if (!h) return null;
  const presses = h.reduce((a, b) => a + b, 0);
  if (presses < MIN_PRESSES) return null;
  let seen = 0, median = null;
  for (let i = 0; i < 6; i++) {
    if (seen + h[i] >= presses / 2 && h[i] > 0) {
      median = LOWS[i] + ((presses / 2 - seen) / h[i]) * (HIGHS[i] - LOWS[i]);
      break;
    }
    seen += h[i];
  }
  if (median == null) return null;
  const at = 2 * median;
  let over = 0;
  for (let i = 0; i < 6; i++) {
    if (HIGHS[i] <= at) continue;
    over += LOWS[i] >= at ? h[i] : h[i] * ((HIGHS[i] - at) / (HIGHS[i] - LOWS[i]));
  }
  return { presses, median: Math.round(median / 10) * 10, rate: over / presses };
}

/* "median 160 ms, hesitates 1 in 8"; "rarely" under 1 in 50; "" under
   the floor. */
export function hesitationText(hist) {
  const x = hesitationOf(hist);
  if (!x) return "";
  const n = x.rate > 0 ? Math.round(1 / x.rate) : Infinity;
  return `median ${x.median.toLocaleString("en-US")} ms, ${n > 50 ? "rarely hesitates" : `hesitates 1 in ${n}`}`;
}
