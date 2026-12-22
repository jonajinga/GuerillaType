/* Pre-grouped lesson stages. Computed at build time so the template
   doesn't have to deal with Nunjucks for-loop scoping (set-inside-for
   doesn't propagate, breaking range-match flags).
   The stages themselves (label, description, chip, id ranges) live in
   src/assets/js/engine/course.js, which the browser reads too; this
   file fills each stage with its lessons in course order. */

import lessons from "./lessons.js";
import { COURSE_STAGES, courseOrder, stageOf } from "../assets/js/engine/course.js";

const byId = new Map(lessons.map((l) => [l.id, l]));
const order = courseOrder(lessons.map((l) => l.id));
const claimed = new Set();
const out = COURSE_STAGES.map((stage) => {
  // displayNum is the lesson's number in the course (l.n, set in
  // lessons.js from engine/course.js), shown on the card so the course
  // reads from 1 in teaching order. The id stays unchanged because
  // URLs and saved lesson bests reference it.
  const items = order
    .filter((id) => !claimed.has(id) && stageOf(id) === stage)
    .map((id) => { claimed.add(id); const l = byId.get(id); return { ...l, displayNum: l.n }; });
  return { ...stage, lessons: items };
});

// Anything not picked up by an explicit stage falls into a final
// "Other" bucket so a typo in the stage map doesn't silently lose a
// lesson card. In practice this should be empty, and the course gate
// (scripts/check-course.mjs) fails if it is not.
const orphans = order.filter((id) => !claimed.has(id)).map((id) => ({ ...byId.get(id), displayNum: byId.get(id).n }));
if (orphans.length) {
  out.push({
    label: "Other",
    chip: "misc",
    desc: "Lessons not yet assigned to a stage.",
    ranges: [],
    lessons: orphans,
  });
}

export default out;
