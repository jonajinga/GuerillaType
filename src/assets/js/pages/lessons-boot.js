/* The lessons page (src/lessons.njk): the list controls
   (util/list-controls.js), and each lesson's record from the active
   profile. Passed: lessonBests, the best passing run (engine/course.js
   has the rule). Last played: the newest run of the lesson in history. */
import { getActive } from "../profiles.js";
import { reviewDue } from "../engine/course.js";
import { speedUnit, speedText } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";
import { mountListControls, fromHistory, whenText, foldsFollowFilters } from "../util/list-controls.js";
import { wholeAccuracy } from "../util/number-look.js";

const root = document.querySelector('[data-lc="lessons"]');
if (root) {
  /* A picture story stands after its lesson while the course is whole and
     in its own order. A search, a filter or another sort lists lessons
     alone. The page's own script hid it on a layout whose home row
     differs (src/lessons.njk), and there it stays hidden. */
  const results = document.querySelector("[data-lc-results]");
  const stories = [...results.querySelectorAll("[data-story-row]")].filter((el) => !el.hidden);
  const lessons = results.querySelectorAll(".lesson-row").length;
  const folds = foldsFollowFilters(root, results);
  const placeStories = (matched) => {
    for (const el of stories) {
      const row = results.querySelector(`.lesson-row[data-lesson="${el.dataset.storyRow}"]`);
      el.hidden = matched.length < lessons;
      if (row && row.closest("[data-lc-group]") && row.nextElementSibling !== el) row.after(el);
    }
  };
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
          ? { status: ["done"], best: b.wpm, recent, html: `<span class="lc-done" data-tip="Passed. Your best: ${speedText(b.wpm, unit)} at ${wholeAccuracy(b.acc)}%${when}">${icon("check")}<span><span class="visually-hidden">Passed, best </span>${speedText(b.wpm, unit)}</span></span>` }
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
    /* The stages are folded (release 224): a search or a filter opens
       every stage (util/list-controls.js, foldsFollowFilters). */
    onRender(matched) { folds(); placeStories(matched); },
    tally(matched) {
      const n = matched.filter((r) => r.prog && r.prog.status.includes("done")).length;
      return n ? ` · ${n} passed` : "";
    },
  });
}
