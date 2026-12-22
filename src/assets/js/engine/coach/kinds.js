/* The kinds of typist the Coach tells apart (plans/coach.md, section 3),
   and the one list of ids the Coach and its summary may name.

   A person can be several kinds at once; "new" is the exception and
   stands alone: with fewer than NEW_RUNS counted runs the Coach makes no
   claim. The thresholds are the plan's proposals, fixed by the sample
   histories of scripts/lib/coach/histories.mjs.

   Pure: no page, no storage. The summary (engine/coach/summary.js)
   gathers the facts; this file only reads them. */

/* Counted runs before the Coach says anything. */
export const NEW_RUNS = 10;
/* Usual speed (wpm) under which a typist is still learning the keys,
   and from which a typist is fast. */
export const LEARNER_WPM = 30;
export const FAST_WPM = 70;
/* A steady improver types on this many of the last 28 days. */
export const IMPROVER_DAYS = 6;
/* Returning: no run for this many days, with this many runs before the
   gap; until RETURN_RUNS new runs are in, the gap still counts. */
export const AWAY_DAYS = 21;
export const AWAY_RUNS = 10;
export const RETURN_RUNS = 5;
/* Another layout: the last LAYOUT_LAST runs are on a layout that holds
   under LAYOUT_SHARE of all runs. */
export const LAYOUT_LAST = 10;
export const LAYOUT_SHARE = 0.2;
/* A phone: this share of the last PHONE_LAST runs used a touch screen. */
export const PHONE_SHARE = 0.5;
export const PHONE_LAST = 20;
/* Short bursts: the median run is under BURST_SECONDS, or days with
   typing hold under BURST_DAY_MINUTES each (judged from BURST_DAYS days). */
export const BURST_SECONDS = 30;
export const BURST_DAY_MINUTES = 5;
export const BURST_DAYS = 6;

export const KIND_IDS = ["new", "learner", "improver", "fast", "returning", "layout", "phone", "bursts"];
export const AIM_IDS = ["auto", "keys", "speed", "accuracy", "steadiness"];
export const UNIT_IDS = ["wpm", "cpm", "wps", "cps", "wph"];
/* Each unit per wpm (util/speed-unit.js keeps the same table). */
export const PER_WPM = { wpm: 1, cpm: 5, wps: 1 / 60, cps: 5 / 60, wph: 60 };
/* The ids of the practice a plan's step, or an answer, may name. */
export const PRACTICE_IDS = ["drill-keys", "drill-pairs", "mix-ups", "slow-words", "letters", "adaptive", "test-60", "test-30", "test-accuracy", "sprints", "punctuation", "quote", "next-lesson", "review", "stamina"];
/* The measures a week's outcome reads (plan.js). */
export const MEASURE_IDS = ["keys-acc", "acc", "speed", "late", "mixups"];
export const FINDING_IDS = [
  "mistakes-cost", "weak-keys", "weak-pairs", "mix-ups", "kind-of-mistake", "late-mistakes", "notice-late", "fades", "hesitation", "unsteady",
  "plateau", "rising", "slipping", "short-runs", "few-days", "mode-gap", "fatigue", "review-due", "next-lesson",
  "welcome-back", "new-layout",
];

/* The kinds that hold, from the summary and the facts gathered with it
   (ctx, from gather()). Speeds in ctx are in wpm. */
export function kindsOf(summary, ctx) {
  if (!summary || !summary.runs || summary.runs.all < NEW_RUNS) return ["new"];
  const wpm = ctx.speedNow;
  const out = [];
  const learning = (ctx.lessons.passed >= 1 || ctx.lettersOpen > 0) && !ctx.lessons.done;
  if (learning && wpm != null && wpm < LEARNER_WPM) out.push("learner");
  if (wpm != null && wpm >= LEARNER_WPM && wpm < FAST_WPM && summary.days.d28 >= IMPROVER_DAYS) out.push("improver");
  if (wpm != null && wpm >= FAST_WPM) out.push("fast");
  if (ctx.away) out.push("returning");
  if (ctx.layoutInfo && ctx.layoutInfo.holds) out.push("layout");
  if (summary.touch != null && summary.touch >= PHONE_SHARE) out.push("phone");
  const median = summary.length && summary.length.median;
  const perDay = summary.days.d28 >= BURST_DAYS ? summary.minutes.d28 / summary.days.d28 : null;
  if ((median != null && median < BURST_SECONDS) || (perDay != null && perDay < BURST_DAY_MINUTES)) out.push("bursts");
  return out;
}
