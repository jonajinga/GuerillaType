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
import { shownAccuracy } from "../util/number-look.js";
import { getActive, getProfiles, physicalKeyboardOn } from "../profiles.js";
import { reportService, reportTime } from "../service-report.js";

/* `result` is the engine's, `run` what last-run.js read of it, `presses`
   each press as the engine gave it, `mode` "story" or "subject".

   `test`, for a run that is a test in all but its page (a line of the
   welcome, pages/welcome-keep.js): its accuracy is kept as the card shows
   it, rounded down. It feeds no measured speed either. It holds what the
   recorder is told of such a run (`context`, `practiceKind`, `tags`), the
   settings it was typed under (`prefs`), and `opts`, the recorder's own:
   the run's `id` and `at`, the `profileId` it was typed in, and `offer`. */
export function saveRun({ result, run, presses, mode, id, test = null }) {
  const opts = (test && test.opts) || {};
  const profile = (opts.profileId && getProfiles().find((p) => p.id === opts.profileId)) || getActive() || {};
  const own = profile.preferences || {}, prefs = (test && test.prefs) || own, layout = (test ? (profile.settings || {}).layout : own.layout) || "qwerty";
  const model = new AdaptiveModel(profile, { layout });
  noteModelLoaded(model);
  for (const p of presses) model.record(...p);
  const act = readLog(result.keylog), suspect = !!result.suspect || run.wpm > FLAG_WPM;
  const res = {
    ...result, mode, storyId: id, layout, lang: null, duration: null, rule: "standard", suspect,
    wpm: run.wpm, raw: rawWpm(result.chars, run.ms), accuracy: run.acc, errors: run.slips, ms: run.ms, activeMs: act.ms,
    touch: isMobileLike() && !physicalKeyboardOn(),
  };
  if (test) Object.assign(res, { accuracy: Number(shownAccuracy(run.acc, true)), context: test.context, practiceKind: test.practiceKind, tags: test.tags });
  try { res.charStats = charStats(result.keylog, result.target, { ms: result.ms, prefs }); } catch { /* the run is kept without them */ }
  try { res.errorKinds = errorKinds(result.keylog, result.target, { ms: result.ms, prefs, layout }); } catch { /* the same */ }
  const kept = recordSession(res, model.serializeForSave(), null, { ...opts, modelOwner: profile.id, profileId: profile.id });
  if (!kept || kept.saved === false) return null;
  reportService({ activeMs: act.ms, acc: run.acc, keys: result.chars, suspect, even: act.even, run: true, profileId: profile.id, runId: kept.id, ...(opts.at ? { at: opts.at } : {}) });
  reportTime(act.ms, { suspect, even: act.even });
  return kept.id;
}
