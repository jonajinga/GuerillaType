/* The lessons page (src/lessons.njk): the list controls
   (util/list-controls.js), and each lesson's record from the active
   profile. Passed: lessonBests, the best passing run (engine/course.js
   has the rule). Last played: the newest run of the lesson in history. */
import { getActive } from "../profiles.js";
import { reviewDue } from "../engine/course.js";
import { speedUnit, speedText } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";
import { mountListControls, fromHistory, whenText } from "../util/list-controls.js";

const root = document.querySelector('[data-lc="lessons"]');
let wasOpen = null;
if (root) {
  mountListControls({
    root,
    results: document.querySelector("[data-lc-results]"),
    progress() {
      const p = getActive() || {};
      const unit = speedUnit(p);
      const bests = p.lessonBests || {};
      const runs = fromHistory(p.sessions, (s) => (s.link && s.link.lessonId != null ? String(s.link.lessonId) : null));
      const out = new Map();
      /* Due for review (release 247): not passed, and the newest result is
         a miss from an earlier day (engine/course.js, reviewDue). */
      const due = new Set(reviewDue(p.lessonResults, bests, Date.now()).map(String));
      for (const id of new Set([...Object.keys(bests), ...runs.keys()])) {
        if (id.startsWith("custom:")) continue;
        const b = bests[id], h = runs.get(id);
        const recent = Math.max(h ? h.recent || 0 : 0, b ? Date.parse(b.at) || 0 : 0) || null;
        const when = recent ? `, last played ${whenText(recent)}` : "";
        out.set(id, b
          ? { status: ["done"], best: b.wpm, recent, html: `<span class="lc-done" data-tip="Passed. Your best: ${speedText(b.wpm, unit)} at ${Math.round(b.acc)}%${when}">${icon("check")}<span><span class="visually-hidden">Passed, best </span>${speedText(b.wpm, unit)}</span></span>` }
          : due.has(id)
            ? { status: ["todo"], best: null, recent, html: `<span class="lc-tried lc-review" data-tip="Missed on an earlier day: try it again${when}">Review</span>` }
            : { status: ["todo"], best: null, recent, html: `<span class="lc-tried" data-tip="Not passed yet${when}">Tried</span>` });
      }
      /* The mark the stats and older gates read, beside the new one. */
      for (const card of root.ownerDocument.querySelectorAll("[data-lc-results] .lesson-row")) {
        if (bests[card.dataset.lesson]) card.dataset.mastered = "true"; else delete card.dataset.mastered;
      }
      return out;
    },
    /* The stages are folded (release 224). A search or a filter opens
       every stage, so what matches shows; clearing it closes again the
       stages that were closed before. */
    onRender() {
      const on = !!(root.querySelector("[data-lc-q]").value.trim()) || [...root.querySelectorAll("[data-lc-filter]")].some((el) => el.value);
      const folds = [...document.querySelectorAll("[data-stage-fold]")];
      if (on && !wasOpen) {
        wasOpen = new Set(folds.filter((d) => d.open));
        for (const d of folds) d.open = true;
      } else if (!on && wasOpen) {
        for (const d of folds) d.open = wasOpen.has(d);
        wasOpen = null;
      }
    },
    tally(matched) {
      const n = matched.filter((r) => r.prog && r.prog.status.includes("done")).length;
      return n ? ` · ${n} passed` : "";
    },
  });
}
