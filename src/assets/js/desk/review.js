/* Runs to review, on the owner's desk (release 246; workers/api/src/lb/
   review.ts). A run faster than the boards show at once waits here: its
   codename, board, speed, accuracy and date, with Watch (its replay on
   /r/, as a board's Watch builds it), Clear (it goes on its boards and
   counts as any run) and Remove (it is deleted). The section shows only
   while a run waits; to anyone but the owner the service answers 404
   and nothing shows. Codenames are written with textContent only. */

import { wpmText } from "../util/speed-figure.js";
import { boardName, longDate, watchUrl } from "../lb/boards.js";

export async function mountReview(msgs, say = () => {}) {
  const box = document.getElementById("desk-review");
  const list = document.getElementById("desk-review-list");
  if (!box || !list) return;
  let runs = [];
  /* The list is asked for only when the desk's count says a run waits:
     an account service from before release 246 sends no such count,
     and then nothing is asked and nothing shows. */
  try {
    const c = await msgs.deskCount();
    if (!c || !(Number(c.review) > 0)) return;
    runs = ((await msgs.deskReview()) || {}).runs || [];
  } catch { return; }
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  function paint() {
    list.textContent = "";
    box.hidden = !runs.length;
    for (const r of runs) {
      const li = el("li");
      const row = el("div", "desk-row desk-review__row");
      li.dataset.review = r.id;
      li.append(row);
      row.append(el("span", "desk-row__dot"));
      const main = el("span", "desk-row__main");
      main.append(el("span", "desk-row__title", `${r.handle}, ${wpmText(r.wpm)}`));
      main.append(el("span", "desk-row__sub", `${boardName(r.board)}, ${Math.round(r.acc * 10) / 10}% accuracy, ${longDate(r.at)}`));
      row.append(main);
      const actions = el("span", "desk-row__end desk-review__actions");
      const button = (label, cls, act) => {
        const b = el("button", `btn btn--small${cls ? " " + cls : ""}`, label);
        b.type = "button";
        b.addEventListener("click", () => act(b));
        actions.append(b);
      };
      button("Watch", "", async (b) => {
        b.disabled = true;
        try { location.assign(await watchUrl(await msgs.deskReviewProof(r.id), location.origin)); } catch (e) { say(e && e.message); b.disabled = false; }
      });
      const decide = (clear) => async (b) => {
        b.disabled = true;
        try {
          await msgs.deskReviewDecide(r.id, clear);
          runs = runs.filter((x) => x.id !== r.id);
          say(clear ? `The run of ${r.handle} is on the board.` : `The run of ${r.handle} is removed.`);
          paint();
        } catch (e) { say(e && e.message); b.disabled = false; }
      };
      button("Clear", "btn--primary", decide(true));
      button("Remove", "", decide(false));
      row.append(actions);
      list.append(li);
    }
  }
  paint();
}
