/* A finished picture story, or the sentences of a unit, kept as a run
   like any other (engine/session-recorder.js): it counts in Stats, the
   day, the missions, and the achievements. It sets no best of a test
   and feeds no measured speed, since a picture is watched between the
   words; a story's own best is profile.storiesDone (pages/story-boot.js).
   It has no link, so it is not shared. Loaded once the typing begins. */

import { AdaptiveModel } from "../engine/adaptive.js";
import { noteModelLoaded } from "../engine/model-seen.js";
import { recordSession } from "../engine/session-recorder.js";
import { charStats, rawWpm } from "../engine/metrics.js";
import { errorKinds } from "../engine/error-kinds.js";
import { readLog } from "../engine/active-time.js";
import { FLAG_WPM } from "../engine/limits.js";
import { isMobileLike } from "../engine/typing-engine.js";
import { getActive, physicalKeyboardOn } from "../profiles.js";
import { reportService, reportTime } from "../service-report.js";

/* `result` is the engine's, `run` what last-run.js read of it, `presses`
   each press as the engine gave it, `mode` "story" or "subject". */
export function saveRun({ result, run, presses, mode, id }) {
  const profile = getActive() || {}, prefs = profile.preferences || {}, layout = prefs.layout || "qwerty";
  const model = new AdaptiveModel(profile, { layout });
  noteModelLoaded(model);
  for (const p of presses) model.record(...p);
  const act = readLog(result.keylog), suspect = !!result.suspect || run.wpm > FLAG_WPM;
  const res = {
    ...result, mode, storyId: id, layout, lang: null, duration: null, rule: "standard", suspect,
    wpm: run.wpm, raw: rawWpm(result.chars, run.ms), accuracy: run.acc, errors: run.slips, ms: run.ms, activeMs: act.ms,
    touch: isMobileLike() && !physicalKeyboardOn(),
  };
  try { res.charStats = charStats(result.keylog, result.target, { ms: result.ms, prefs }); } catch { /* the run is kept without them */ }
  try { res.errorKinds = errorKinds(result.keylog, result.target, { ms: result.ms, prefs, layout }); } catch { /* the same */ }
  const kept = recordSession(res, model.serializeForSave(), null, { modelOwner: profile.id, profileId: profile.id });
  if (!kept || kept.saved === false) return null;
  reportService({ activeMs: act.ms, acc: run.acc, keys: result.chars, suspect, even: act.even, run: true, profileId: profile.id, runId: kept.id });
  reportTime(act.ms, { suspect, even: act.even });
  return kept.id;
}
