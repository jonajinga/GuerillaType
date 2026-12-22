/* A finished run's presses, onto the caps they were typed on (keyboards/wear.js).
   Loaded by the practice page when a run is over, so no key waits for it. */
import { getActive } from "../profiles.js";
import { writePreference } from "../util/pref-write.js";
import { keyCellFor } from "../engine/layouts.js";
import { wornFor } from "../keyboards/parts.js";
import { addWear, codesOf } from "../keyboards/wear.js";

export function noteWearRun(presses, layout) {
  const p = getActive(), prefs = (p && p.preferences) || {};
  if (!p || prefs.capWearOff === true) return;
  writePreference("capWear", addWear(prefs, wornFor(p), codesOf(presses, (ch) => keyCellFor(ch, layout))), { quiet: true });
}
