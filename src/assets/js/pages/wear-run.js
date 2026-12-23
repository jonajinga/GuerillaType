/* A finished run's presses, onto the caps they were typed on (keyboards/wear.js).
   Loaded by the practice page when a run is over, so no key waits for it. */
import { getActive } from "../profiles.js";
import { writePreference } from "../util/pref-write.js";
import { keyCellFor } from "../engine/layouts.js";
import { wornFor } from "../keyboards/parts.js";
import { addWear, codesOf } from "../keyboards/wear.js";
import { withMonth } from "../stats/key-land.js";
import { keyNumbers, letterKeys } from "../stats/key-numbers.js";

/* Where each letter stood when the month began, for the land in Stats (stats/key-land.js). */
function noteMonth(p, prefs) {
  const d = new Date(), month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  if (prefs.keyMonths && prefs.keyMonths[month]) return;
  const next = withMonth(prefs.keyMonths, letterKeys(keyNumbers(p.perCharDetail, p.perKey)), month);
  if (next) writePreference("keyMonths", next, { quiet: true });
}
export function noteWearRun(presses, layout) {
  const p = getActive(), prefs = (p && p.preferences) || {};
  if (p) noteMonth(p, prefs);
  if (!p || prefs.capWearOff === true) return;
  writePreference("capWear", addWear(prefs, wornFor(p), codesOf(presses, (ch) => keyCellFor(ch, layout))), { quiet: true });
}
