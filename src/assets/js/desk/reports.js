/* Reported runs, on the owner's desk (P3 of the rating plan; workers/api/
   src/lb/reported.ts). A board entry, a race run or a duel run people
   reported shows here with its codename, what it is (the board, or Race
   or Duel), speed, how many reports and their reasons, and the day, with
   Watch (a board entry's replay on /r/, when a proof is kept, or a race's
   own replay; a duel's replay is for its two people only, so a duel has
   none here), Clear (the run stays, and its reports leave this list until
   a new one comes) and Remove (a board entry comes off its board, and out
   of its typist's rating at the next Monday count; a race or duel run
   leaves that race's or duel's replay and results). The section
   shows only while a run waits; to anyone but the owner the service
   answers 404 and nothing shows.
   Codenames are written with textContent only. */

import { wpmText } from "../util/speed-figure.js";
import { boardName, longDate, watchUrl } from "../lb/boards.js";
import { getProof } from "../net/lb-api.js";
import { confirmModal } from "../util/modal.js";

const REASON_WORDS = [["bot", "a program typed it"], ["impossible", "no person types this fast"], ["other", "something else"]];

export function reasonsText(r) {
  const parts = REASON_WORDS.filter(([k]) => r.reasons && r.reasons[k] > 0).map(([k, words]) => `${r.reasons[k]}: ${words}`);
  return parts.join(", ");
}

export async function mountReports(msgs, say = () => {}) {
  const box = document.getElementById("desk-reports");
  const list = document.getElementById("desk-reports-list");
  if (!box || !list) return;
  let runs = [];
  /* Asked for only when the desk's count says a run waits: an account
     service from before this part sends no such count. */
  try {
    const c = await msgs.deskCount();
    if (!c || !(Number(c.reports) > 0)) return;
    runs = ((await msgs.deskReports()) || {}).runs || [];
  } catch { return; }
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const same = (a, b) => a.kind === b.kind && a.handle === b.handle
    && (a.kind !== "board" ? a.id === b.id : a.board === b.board && a.period === b.period);
  function paint() {
    list.textContent = "";
    box.hidden = !runs.length;
    for (const r of runs) {
      const li = el("li");
      const row = el("div", "desk-row desk-review__row");
      li.append(row);
      row.append(el("span", "desk-row__dot"));
      const main = el("span", "desk-row__main");
      main.append(el("span", "desk-row__title", r.kind === "page" ? r.handle : `${r.handle}, ${wpmText(r.wpm)}`));
      const what = r.kind === "race" ? "Race" : r.kind === "duel" ? "Duel" : r.kind === "open" ? "Open duel" : r.kind === "page" ? "Public page" : boardName(r.board.split("~")[0]);
      main.append(el("span", "desk-row__sub", `${what}, ${r.reports} ${r.reports === 1 ? "report" : "reports"} (${reasonsText(r)}), ${longDate(r.at)}`));
      row.append(main);
      const actions = el("span", "desk-row__end desk-review__actions");
      const button = (label, cls, act) => {
        const b = el("button", `btn btn--small${cls ? " " + cls : ""}`, label);
        b.type = "button";
        b.addEventListener("click", () => act(b));
        actions.append(b);
      };
      if (r.kind !== "board" && r.watch) {
        /* The race's own replay, at the address the service gave. */
        button(r.kind === "page" ? "Open" : "Watch", "", () => { window.open(r.watch, "_blank", "noopener"); });
      } else if (r.proof) {
        button("Watch", "", async (b) => {
          b.disabled = true;
          try {
            const [base, layout] = r.board.split("~");
            const proof = await getProof(base, r.handle, r.period, layout || undefined);
            window.open(await watchUrl(proof, location.origin), "_blank", "noopener");
          } catch (e) { say(e && e.message); }
          b.disabled = false;
        });
      }
      const decide = (action, done) => async (b) => {
        b.disabled = true;
        try {
          await msgs.deskReportsDecide(r, action);
          runs = runs.filter((x) => !same(x, r));
          say(done);
          paint();
        } catch (e) { say(e && e.message); b.disabled = false; }
      };
      const clear = decide("clear", `The ${r.kind === "page" ? "page" : "run"} of ${r.handle} stays.`);
      const remove = decide("remove", `The run of ${r.handle} is removed.`);
      button("Clear", "btn--primary", clear);
      /* A page has no run to remove; its figures come from its owner's browser. */
      if (r.kind !== "page") button("Remove", "", async (b) => {
        const ok = await confirmModal({
          title: "Remove this run?",
          message: r.kind !== "board"
            ? `It leaves the ${r.kind === "race" ? "race's" : "duel's"} replay and results now. ${r.handle}'s typing time stays. This cannot be undone.`
            : `It comes off its board now, and out of ${r.handle}'s rating at the next Monday count. This cannot be undone.`,
          confirmLabel: "Remove",
          danger: true,
          typed: "remove",
        });
        if (ok) remove(b);
      });
      row.append(actions);
      list.append(li);
    }
  }
  paint();
}
