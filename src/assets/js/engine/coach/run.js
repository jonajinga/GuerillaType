/* The advice in What to train, on the results card (plans/coach.md, section 4):
   two or three items from ONE finished run, each a short name, one
   figure, the sentence behind the figure (its tooltip) and one press.

   `run` is the record the session recorder saves; `runKeys` is what the
   card already works out for each key, [{ k, ms, n, missed }]. `words` is
   false for a run that typed no words (mental math, the number pad): every
   finding here answers with a test or a drill of words. No item
   for a failed run, a run that does not count (under 15 seconds or 10
   words, engine/run-counts.js), or a lesson's run, where the lesson's
   own advice stands. The findings read nothing of the profile's history:
   the run itself is the evidence. The one other item is the week's plan
   (plan.js), when this run is one of its steps; it comes last and is
   always kept, and it alone may stand on a lesson's card.

   Pure: no page, no storage. */

import { countsAsRun } from "../run-counts.js";
import { targetFor } from "./findings.js";
import { runQ4 } from "../error-kinds.js";
import { planCoaching } from "./plan.js";
import * as W from "./words.js";

/* A run's raw speed less its speed, as a reader sees them, at least this
   much (wpm) for the mistakes item. */
export const RUN_GAP = 3;
/* A key needs this many presses in the run to be named. */
export const RUN_KEY_PRESSES = 5;
/* The second half's rate against the first, and the mistakes in all. */
export const RUN_LATE_RATIO = 1.5;
export const RUN_LATE_MISTAKES = 4;
/* This run's last quarter under its first by this share. */
export const RUN_FADE = 0.1;
export const RUN_ITEMS = 3;
export const RUN_KEYS_NAMED = 3;

const at = (x) => `/practice/?${x}`;
const finite = (x) => x !== null && x !== "" && Number.isFinite(Number(x));

export function runCoaching(run, profile, { now, layout, unit = "wpm", runKeys = null, words = true } = {}) {
  if (!run || typeof run !== "object" || run.failed) return [];
  /* The week's plan, when this run is one of its steps (plan.js): last,
     and kept whatever else is shown. A lesson's run has no findings, only
     this. */
  const plan = Number.isFinite(now) && profile && typeof profile === "object" ? planCoaching(run, profile, { now }) : null;
  const items = [];
  if (run.mode === "lesson" || !words || !countsAsRun(run)) return plan ? [plan] : [];

  if (finite(run.raw) && finite(run.wpm)) {
    const gap = Number(W.gapFig(Number(run.raw), Number(run.wpm), "wpm"));
    if (gap >= RUN_GAP) {
      const w = W.runMistakes({ raw: Number(run.raw), wpm: Number(run.wpm), target: targetFor(Number(run.acc) || 0), unit });
      items.push({ id: "mistakes", name: w.name, strong: w.strong, rest: w.rest, tip: w.tip, go: { label: w.go, href: at("mode=time&duration=60&coach=mistakes") } });
    }
  }

  if (Array.isArray(runKeys)) {
    const rows = runKeys.filter((r) => r && typeof r.k === "string" && Array.from(r.k).length === 1 && Number(r.missed) >= 1 && Number(r.n) >= RUN_KEY_PRESSES)
      .sort((a, b) => Number(b.missed) - Number(a.missed) || (Number(b.ms) || 0) - (Number(a.ms) || 0) || (a.k < b.k ? -1 : 1));
    if (rows.length) {
      const top = rows[0];
      const w = W.runKey({ keys: rows.slice(0, RUN_KEYS_NAMED).map((r) => r.k), missed: Number(top.missed), presses: Number(top.n), k: top.k });
      items.push({ id: "key", name: w.name, strong: w.strong, rest: w.rest, tip: w.tip, go: { label: w.go, href: at(`drill=you-keys&keys=${encodeURIComponent(rows.slice(0, RUN_KEYS_NAMED).map((r) => r.k).join(""))}`) } });
    }
  }

  const eh = run.eh;
  if (Array.isArray(eh) && eh.length === 4 && eh.every((x) => Number.isInteger(x) && x >= 0)) {
    const [k1, w1, k2, w2] = eh;
    if (k1 > 0 && k2 > 0 && w1 + w2 >= RUN_LATE_MISTAKES && w2 / k2 >= RUN_LATE_RATIO * (w1 / k1)) {
      const w = W.runLate({ late: w2, total: w1 + w2 });
      items.push({ id: "late", name: w.name, strong: w.strong, rest: w.rest, tip: w.tip, go: { label: w.go, href: at("mode=time&duration=30&coach=late") } });
    }
  }
  /* The speed of each quarter, when this run holds it (release 498). */
  const q4 = runQ4(run);
  if (q4 && q4[0] > 0 && (q4[0] - q4[3]) / q4[0] >= RUN_FADE && Number(W.gapFig(q4[0], q4[3], unit)) >= 1) {
    const w = W.runFade({ first: q4[0], last: q4[3], unit });
    items.push({ id: "fade", name: w.name, strong: w.strong, rest: w.rest, tip: w.tip, go: { label: w.go, href: at("mode=time&duration=30&coach=fade") } });
  }
  return plan ? [...items.slice(0, RUN_ITEMS - 1), plan] : items.slice(0, RUN_ITEMS);
}
