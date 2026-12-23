/* You, Account: the computers on which this account is put away for a
   child's place, and Let it open, the way back for someone whose numbers
   are forgotten and whose mail does not come (workers/api/src/auth/
   place.ts). Nothing shows when there is none. */
import { endPlace, letIn, listPlaces } from "../net/place-api.js";
import { $ } from "../util/dom.js";

const DAY = { month: "long", day: "numeric", year: "numeric" };

export async function paintPlacesAway() {
  const box = $("#places-away"), list = $("#places-away-list"), note = $("#places-away-note");
  if (!box) return;
  let places = [];
  try { places = (await listPlaces()).places || []; } catch { return; }
  list.replaceChildren(...places.map((p) => {
    const li = document.createElement("li"), row = document.createElement("div"), label = document.createElement("span"), sub = document.createElement("span"), b = document.createElement("button");
    row.className = "glist__row";
    label.className = "glist__label";
    label.textContent = p.browser;
    sub.className = "glist__sub";
    sub.textContent = `Since ${new Date(p.since).toLocaleDateString("en-US", DAY)}`;
    label.append(sub);
    b.type = "button";
    b.className = "btn btn--small";
    b.textContent = "Let it open";
    b.setAttribute("aria-label", `Let ${p.browser} open your place`);
    b.addEventListener("click", async () => {
      b.disabled = true;
      try { await letIn(p.ref); note.textContent = `${p.browser} can open your place for fifteen minutes. Press your name there.`; }
      catch (e) { note.textContent = (e && e.message) || "That did not work. Try again."; b.disabled = false; }
    });
    const stop = document.createElement("button");
    stop.type = "button";
    stop.className = "btn btn--small";
    stop.textContent = "End it";
    stop.setAttribute("aria-label", `End your place on ${p.browser}`);
    stop.addEventListener("click", async () => {
      const { confirmModal } = await import("../util/modal.js");
      const ok = await confirmModal({ title: `End your place on ${p.browser}?`, message: "It stays closed there, and the six numbers no longer open it. To open it you will sign in on that computer with a passkey or a link by email.", confirmLabel: "End it", danger: true });
      if (!ok) return;
      try { await endPlace(p.ref); li.remove(); if (!list.children.length) box.hidden = true; }
      catch (e) { note.textContent = (e && e.message) || "That did not work. Try again."; }
    });
    row.append(label, b, stop);
    li.append(row);
    return li;
  }));
  box.hidden = !places.length;
}
