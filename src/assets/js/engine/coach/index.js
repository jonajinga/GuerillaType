/* The Coach on the device (plans/coach.md, section 4): reads a profile
   and says what matters, from rules over the person's own numbers. It
   makes no request, needs no account, and is the same in both builds.

     coach(profile, { now, layout, aim, unit })
       -> { summary, kinds, findings, enough, runsToGo }

   `findings` are strongest first; the page shows the first three.
   `enough` is false for a person with fewer than NEW_RUNS counted runs,
   who gets no finding, only the number of runs to go. */

import { gather, buildSummary, checkSummary } from "./summary.js";
import { kindsOf, NEW_RUNS } from "./kinds.js";
import { runFindings } from "./findings.js";

export function coach(profile, { now = Date.now(), layout = (profile && profile.settings && profile.settings.layout) || "qwerty", aim = "auto", unit = "wpm" } = {}) {
  const g = gather(profile, { now, layout, aim, unit });
  const summary = buildSummary(g);
  const kinds = kindsOf(summary, g);
  const enough = !kinds.includes("new");
  const findings = enough ? runFindings(summary, profile || {}, { ...g, kinds }) : [];
  summary.kind = kinds;
  summary.findings = findings.map((f) => f.id);
  return {
    summary: checkSummary(summary),
    kinds,
    findings,
    enough,
    runsToGo: Math.max(0, NEW_RUNS - g.runs.all),
  };
}

export { summarize, checkSummary, SUMMARY_FIELDS } from "./summary.js";
export { runCoaching } from "./run.js";
export { kindsOf, NEW_RUNS } from "./kinds.js";
export { LOG_WEEKS, PRACTICE_IDS, coachState, weekOf, makePlan, matches, progress, outcome, advance, remake, lastWeek, planCoaching, aimLine } from "./plan.js";
export { AIM_LABELS, PAGE, lastWeekWords, altWords } from "./words.js";
