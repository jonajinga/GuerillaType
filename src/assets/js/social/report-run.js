/* Report a race run, a duel run or a public page (P3 of the rating plan; plans/rating-
   and-competition.md; workers/api/src/lb/routes.ts, POST /lb/report).

   openReportRun({ kind, id, handle, say, opener })
     kind    "race", "duel", "open" (an open duel) or "page" (/u/<codename>)
     id      the race's id or its room's code, or the duel's id; none for a page
     handle  the codename of the person whose run or page it is
     say     (text) -> the page's polite region
     opener  the control focus goes back to

   Three fixed reasons and no box to type in: nothing anybody types is
   ever stored or shown. It is the same three the leaderboards page's
   Report sheet gives, said in the same words as the desk reads them. The
   sheet is built here, since the leaderboards page's sits in its own
   page's markup. A person's own run and a run of a guest are never
   offered it; the page that opens this checks that before it does. */

import { icon } from "../util/icons.js";
import { afterClose } from "../util/close-after-fade.js";
import { errorText } from "../lb/boards.js";

const REASONS = [
  ["bot", "A program typed it"],
  ["impossible", "No person types this fast"],
  ["other", "Something else"],
];

/* What went wrong, in words, and what to do next. */
function reasonText(err, page) {
  const code = err && err.code;
  if (page && code === "not_found") return "That page is no longer there, so there is nothing to report.";
  if (code === "not_found") return "That run is no longer there, so there is nothing to report.";
  if (code === "self") return "That is your own run.";
  if (code === "rate_limited") return "That is enough reports for today. Try again tomorrow.";
  return `${errorText(err)}`;
}

export const THANKS = "Thank you. Only the owner reads reports.";

export function openReportRun({ kind, id, handle, say = () => {}, opener = document.activeElement }) {
  const page = kind === "page";
  const old = document.getElementById("tt-report-run");
  if (old) old.remove();
  const d = document.createElement("dialog");
  d.className = "dialog report-run";
  d.id = "tt-report-run";
  d.setAttribute("aria-labelledby", "tt-report-run-title");
  d.innerHTML = `
    <div class="dialog__head">
      <h2 class="dialog__title" id="tt-report-run-title">Report this ${page ? "page" : "run"}</h2>
      <button type="button" class="dialog__close" aria-label="Close" data-closes>${icon("x")}</button>
    </div>
    <form class="dialog__body" method="dialog">
      <p class="info-modal__message" data-who></p>
      <div class="glist glist--inset"><div class="glist__rows" role="radiogroup" aria-label="Reason">
        ${REASONS.map(([v, words], k) => `<label class="glist__row"><span class="glist__label">${words}</span><input type="radio" name="reason" value="${v}"${k === 0 ? " checked" : ""}></label>`).join("")}
      </div></div>
      <p class="info-modal__hint">Only the site's owner sees it, marked as yours. The ${page ? "page" : "run"} stays up until it has been looked at.</p>
      <p class="info-modal__hint" role="status" data-note hidden></p>
      <div class="info-modal__actions">
        <button type="button" class="btn" data-cancel>Cancel</button>
        <button type="submit" class="btn btn--primary" data-send>Send report</button>
      </div>
    </form>`;
  d.querySelector("[data-who]").textContent = `${handle}'s ${page ? "public page" : kind === "race" ? "race run" : "duel run"}.`;
  const note = d.querySelector("[data-note]");
  const send = d.querySelector("[data-send]");
  const form = d.querySelector("form");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    send.disabled = true;
    note.hidden = true;
    const reason = (form.querySelector("input[name=reason]:checked") || {}).value || "other";
    try {
      const { reportRun } = await import("../net/lb-api.js");
      await reportRun({ kind, id, handle, reason });
      d.close();
      say(THANKS);
    } catch (err) {
      /* Kept open, so the person can send it again. */
      send.disabled = false;
      note.textContent = `${reasonText(err, page)} Your report was not sent.`;
      note.hidden = false;
    }
  });
  d.querySelector("[data-cancel]").addEventListener("click", () => d.close());
  d.querySelector("[data-closes]").addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", () => {
    afterClose(d, () => d.remove());
    try { if (opener && opener.isConnected && opener.focus) opener.focus({ preventScroll: true }); } catch { /* the page keeps its place */ }
  });
  document.body.append(d);
  d.showModal();
  return d;
}
