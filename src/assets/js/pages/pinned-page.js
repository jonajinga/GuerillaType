/* You, then Pinned (src/you-pinned.njk; release 43, plans/boards.md).

   Every pin in its order (engine/pins.js, pinsOf): its name opens it,
   and Move up, Move down and Unpin follow it, each a 44 px button that
   names the pin; a mouse can drag a row to its place too. Under the
   list, how many of the twelve. Then Recent: Show recent, a switch,
   and Clear recent (pins.js; Recent stays in this browser). A move or
   an unpin is said in the page's live line, and the focus stays on the
   button pressed, on the row's new place. An unpin and Clear recent
   each show a toast with Undo, which puts back what was there. */

import { htmlEscape, toast } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { PINS_CAP, pinsNow, movePin, movePinTo, removePin, restorePin, recentList, recentShown, setRecentShown, clearRecent, restoreRecent } from "../pins.js";
import { wirePinLinks } from "../pins-ui.js";

const list = document.getElementById("pinned-list");
const count = document.getElementById("pinned-count");
const live = document.getElementById("pinned-live");
const showBtn = document.getElementById("recent-show");
const clearBtn = document.getElementById("recent-clear");
const NOT_SAVED = "Not saved: this browser has no room left for it. Export a backup in Settings, then delete a profile you no longer need.";

const say = (s) => { live.textContent = ""; setTimeout(() => { live.textContent = s; }, 30); };

function render(focus) {
  const pins = pinsNow();
  list.removeAttribute("aria-busy");
  /* The room kept by the line in you-pinned.njk, no longer needed. */
  list.style.minHeight = "";
  if (!pins.length) {
    /* The empty state (apple.empty's part): one line, one action. */
    list.innerHTML = `<li class="ap-empty ap-empty--in pinned-empty"><p class="ap-empty__line">Nothing pinned yet. Pin, in a test's Options, keeps the test here as you set it up.</p><a class="btn btn--primary btn--big" data-start-key href="/practice/">Start typing</a></li>`;
  } else {
    list.innerHTML = pins.map((p, i) => {
      const name = htmlEscape(p.label);
      const id = htmlEscape(p.id);
      return `<li class="glist__row pinned-row" data-id="${id}" draggable="true">
        <a class="pinned-row__open" href="${htmlEscape(p.url)}" data-pin-id="${id}"><span class="glist__label">${name}</span></a>
        <button type="button" class="btn btn--icon" data-move="up" aria-label="Move ${name} up" data-tip="Move up"${i === 0 ? " disabled" : ""}>${icon("chevron-up")}</button>
        <button type="button" class="btn btn--icon" data-move="down" aria-label="Move ${name} down" data-tip="Move down"${i === pins.length - 1 ? " disabled" : ""}>${icon("chevron-down")}</button>
        <button type="button" class="btn btn--icon" data-unpin aria-label="Unpin ${name}" data-tip="Unpin">${icon("x")}</button>
      </li>`;
    }).join("");
  }
  count.hidden = !pins.length;
  count.textContent = `${pins.length} of ${PINS_CAP}`;
  showBtn.setAttribute("aria-checked", recentShown() ? "true" : "false");
  clearBtn.disabled = !recentList().length;
  if (focus) {
    const row = list.querySelector(`[data-id="${CSS.escape(focus.id)}"]`);
    const btn = row && (row.querySelector(`[data-move="${focus.move}"]:not([disabled])`) || row.querySelector("[data-move]:not([disabled])") || row.querySelector("a"));
    if (btn) btn.focus();
  }
}

const place = (id) => {
  const pins = pinsNow();
  const i = pins.findIndex((p) => p.id === id);
  return i < 0 ? "" : `${pins[i].label}, ${i + 1} of ${pins.length}.`;
};

list.addEventListener("click", (e) => {
  const row = e.target.closest(".pinned-row");
  if (!row) return;
  const id = row.dataset.id;
  const move = e.target.closest("[data-move]");
  if (move) {
    if (!movePin(id, move.dataset.move === "up" ? -1 : 1)) { toast(NOT_SAVED); return; }
    render({ id, move: move.dataset.move });
    say(place(id));
    return;
  }
  if (e.target.closest("[data-unpin]")) {
    const pins = pinsNow();
    const i = pins.findIndex((p) => p.id === id);
    const label = i >= 0 ? pins[i].label : "";
    const had = i >= 0 ? pins[i] : null;
    if (!removePin(id)) { toast(NOT_SAVED); return; }
    render();
    say(`Unpinned ${label}.`);
    /* Undo, in the toast (the board's B6): the pin back in its place. */
    if (had) toast("Removed from Pinned.", null, { action: { label: "Undo", run: () => {
      if (!restorePin(had)) { toast(NOT_SAVED); return; }
      render({ id: had.id, move: "up" });
      say(`${had.label} is pinned again.`);
    } } });
    /* The focus goes to the next row's name, or the one before. */
    const rows = list.querySelectorAll(".pinned-row a");
    const next = rows[Math.min(i, rows.length - 1)];
    if (next) { next.focus(); return; }
    const empty = list.querySelector("li");
    if (empty) { empty.tabIndex = -1; empty.focus(); }
  }
});
wirePinLinks(list);

/* Dragging, with a mouse: a row dropped on another takes its place. */
let dragId = null;
list.addEventListener("dragstart", (e) => {
  const row = e.target.closest(".pinned-row");
  if (!row) return;
  dragId = row.dataset.id;
  row.setAttribute("data-dragging", "");
  try { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", dragId); } catch {}
});
list.addEventListener("dragover", (e) => {
  const row = e.target.closest(".pinned-row");
  if (!dragId || !row) return;
  e.preventDefault();
  for (const r of list.querySelectorAll("[data-drop]")) if (r !== row) r.removeAttribute("data-drop");
  row.setAttribute("data-drop", "");
});
list.addEventListener("dragend", () => {
  dragId = null;
  for (const r of list.querySelectorAll("[data-dragging], [data-drop]")) { r.removeAttribute("data-dragging"); r.removeAttribute("data-drop"); }
});
list.addEventListener("drop", (e) => {
  const row = e.target.closest(".pinned-row");
  if (!dragId || !row) return;
  e.preventDefault();
  const id = dragId;
  const to = pinsNow().findIndex((p) => p.id === row.dataset.id);
  dragId = null;
  if (to >= 0 && row.dataset.id !== id) {
    if (!movePinTo(id, to)) { toast(NOT_SAVED); return; }
    render();
    say(place(id));
  }
});

showBtn.addEventListener("click", () => {
  const on = !recentShown();
  setRecentShown(on);
  render();
  say(on ? "Recent is shown after your pins." : "Recent is hidden.");
});
clearBtn.addEventListener("click", () => {
  const was = recentList();
  clearRecent();
  render();
  /* The toast says it, with Undo; the live line only when there is none. */
  if (!was.length) say("Recent is cleared.");
  else toast("Recent is cleared.", null, { action: { label: "Undo", run: () => { restoreRecent(was); render(); say("Recent is back."); } } });
});

window.addEventListener("gt:profiles-saved", () => { if (!list.contains(document.activeElement)) render(); });
window.addEventListener("storage", () => render());
render();
