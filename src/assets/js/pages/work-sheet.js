/* The Set work sheet (partials/you/work-sheet.njk), shared by a class
   (release 75, pages/classes-page.js) and a family (release 70,
   pages/families-page.js): one piece of work at a time, from
   social/classes.js, which both the site and the account service read.

   wireWorkSheet({ opener, current, set, clear }): `opener` opens the
   sheet, showing `current()`, the work set now ({ kind, ... } or null);
   Set the work calls `set(work)`, and Take the work away `clear()`. */

import { $ } from "../util/dom.js";
import { COURSE_STAGES } from "../engine/course.js";
import { PIECES, pieceName } from "../social/class-pieces.js";
import { TEST_SETUPS, workText } from "../social/classes.js";

export function wireWorkSheet({ opener, current, set, clear }) {
  const sheet = $("#work-sheet");
  const kind = $("#work-kind");
  const piece = $("#work-piece");
  const stage = $("#work-stage");
  const test = $("#work-test");
  if (!sheet || !kind || !opener) return;
  piece.replaceChildren(...PIECES.map((p, i) => new Option(pieceName(p), String(i + 1))));
  /* In teaching order; the value is the stage's permanent place
     (engine/course.js), which the class keeps. */
  stage.replaceChildren(...COURSE_STAGES.map((s) => new Option(s.label, String(s.index + 1))));
  const tests = [];
  for (const mode of ["time", "words"]) for (const n of TEST_SETUPS[mode]) tests.push({ kind: "test", mode, n });
  test.replaceChildren(...tests.map((t, i) => new Option(workText(t), String(i))));
  const showKind = () => {
    $("#work-piece-row").hidden = kind.value !== "piece";
    $("#work-stage-row").hidden = kind.value !== "stage";
    $("#work-test-row").hidden = kind.value !== "test";
  };
  kind.addEventListener("change", showKind);
  const chosen = () => (kind.value === "piece" ? { kind: "piece", piece: Number(piece.value) }
    : kind.value === "stage" ? { kind: "stage", stage: Number(stage.value) }
    : kind.value === "test" ? tests[Number(test.value)] : { kind: kind.value });

  opener.addEventListener("click", () => {
    const w = current();
    if (w) {
      kind.value = w.kind;
      if (w.kind === "piece") piece.value = String(w.piece);
      if (w.kind === "stage") stage.value = String(w.stage);
      if (w.kind === "test") test.value = String(tests.findIndex((t) => t.mode === w.mode && t.n === w.n));
    }
    showKind();
    $("#work-clear").hidden = !w;
    sheet.showModal();
  });
  $("#work-set").addEventListener("click", () => {
    sheet.close();
    set(chosen());
  });
  $("#work-clear").addEventListener("click", () => {
    sheet.close();
    clear();
  });
}
