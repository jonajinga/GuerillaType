/* Your record with one person (release 413; plans/duels-and-live-races.md,
   D6): the count, written "3 to 1" with yours first, and the speeds and
   dates of the last ten duels with them. Opened from a row of Your record
   on Duels (pages/open-duel-page.js) and from the row "Your duels with
   <codename>" on a person's public page (pages/u-boot.js). Only the two of
   them have it: GET /duels/record/:handle answers anyone else 404. Built
   in script, with the site's dialog and grouped list, and closed by its
   Close button, Escape or a press on the page behind. */

import { setCodename } from "./rank-tag.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";

const api = () => import("../net/inbox-api.js");
const speed = (w) => speedText(Number(w) || 0, speedUnit());
/* "December 9". */
export const dateText = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric" });
/* "3 to 1", yours first. */
export const scoreText = (mine, theirs) => `${Number(mine) || 0} to ${Number(theirs) || 0}`;

/* The record with `handle`, or null when there is none to show. */
export async function recordWith(handle) {
  try {
    const r = await (await api()).getDuelRecordWith(handle);
    return r && typeof r.mine === "number" ? r : null;
  } catch { return null; }
}

/* `r` is the answer of GET /duels/record/:handle. */
export function openRecordSheet(r, { rankNo, opener = document.activeElement } = {}) {
  const d = document.createElement("dialog");
  d.className = "dialog";
  d.id = "od-record-sheet";
  d.setAttribute("aria-labelledby", "od-record-sheet-title");
  d.innerHTML = `
    <div class="dialog__head">
      <h2 class="dialog__title person" id="od-record-sheet-title"></h2>
      <button type="button" class="dialog__close" aria-label="Close" data-closes>${icon("x")}</button>
    </div>
    <div class="dialog__body">
      <div class="glist glist--inset">
        <div class="glist__rows">
          <div class="glist__row"><span class="glist__label">Your record</span><span class="glist__value" id="od-record-sheet-score"></span></div>
          <div class="glist__row" id="od-record-sheet-ties-row" hidden><span class="glist__label">Ties</span><span class="glist__value" id="od-record-sheet-ties"></span></div>
        </div>
      </div>
      <div class="glist glist--inset">
        <div class="glist__group">
          <h3 class="glist__title" id="od-record-sheet-h">Last duels</h3>
          <ul class="glist__rows" id="od-record-sheet-list" aria-labelledby="od-record-sheet-h"></ul>
        </div>
      </div>
    </div>`;
  setCodename(d.querySelector("#od-record-sheet-title"), r.handle, rankNo);
  d.querySelector("#od-record-sheet-score").textContent = scoreText(r.mine, r.theirs);
  const ties = Number(r.ties) || 0;
  d.querySelector("#od-record-sheet-ties").textContent = String(ties);
  d.querySelector("#od-record-sheet-ties-row").hidden = !ties;
  d.querySelector("#od-record-sheet-list").replaceChildren(...(r.results || []).map((x) => {
    const li = document.createElement("li");
    li.className = "glist__row";
    const l = document.createElement("span");
    l.className = "glist__label";
    l.textContent = `${speed(x.mine)} to ${speed(x.theirs)}`;
    const v = document.createElement("span");
    v.className = "glist__value";
    v.textContent = dateText(x.at);
    li.append(l, v);
    return li;
  }));
  d.querySelector("[data-closes]").addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", () => {
    d.remove();
    try { if (opener && opener.focus) opener.focus({ preventScroll: true }); } catch { /* the page keeps its place */ }
  });
  document.body.append(d);
  d.showModal();
  return d;
}
