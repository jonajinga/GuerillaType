/* One racer's sheet at a race's finish (release 564; the owner's approval
   of the duels and race board, December 19, 2026). What sat along that
   person's row (Race, Send my run, Add friend and the mute button) opens
   from the row instead, so a finish of eight racers is eight quiet rows.

   openRacerSheet({ id, handle, rankNo, pic, actions, mute, href, opener })
     actions  buttons already made by the page, each kept with its own id
              and handler (#tt-lr-race-<n>, #tt-lr-send-<n>, the Add friend
              button), shown as rows of the site's grouped list
     mute     { id, on, onChange(on) } or null: the row Show their phrases,
              a switch that is on while the person is not muted
     href     their public page, or "" for a guest or a recording

   Built with the site's dialog (a sheet under 640 px) and grouped list,
   and closed by its Close button, Escape or a press on the page behind;
   focus goes back to the row's button. */

import { setCodename, PROVEN } from "./rank-tag.js";
import { discNode } from "./person.js";
import { icon } from "../util/icons.js";
import { afterClose } from "../util/close-after-fade.js";

export function openRacerSheet({ id, handle, rankNo, pic, actions = [], mute = null, href = "", opener = document.activeElement }) {
  const old = document.getElementById(id);
  if (old) old.remove();
  const d = document.createElement("dialog");
  d.className = "dialog racer-sheet";
  d.id = id;
  d.setAttribute("aria-labelledby", `${id}-title`);
  d.innerHTML = `
    <div class="dialog__head">
      <h2 class="dialog__title person racer-sheet__title" id="${id}-title"><span class="racer-sheet__name"></span></h2>
      <button type="button" class="dialog__close" aria-label="Close" data-closes>${icon("x")}</button>
    </div>
    <div class="dialog__body"></div>`;
  const title = d.querySelector(".racer-sheet__title");
  title.prepend(discNode(handle, "racer-sheet__disc", pic, rankNo, { patch: true, proven: true }));
  setCodename(d.querySelector(".racer-sheet__name"), handle, rankNo, PROVEN);
  const body = d.querySelector(".dialog__body");

  const rows = [];
  for (const b of actions) {
    if (!b) continue;
    b.classList.remove("btn", "btn--primary", "live-race-one", "live-send-one");
    b.classList.add("glist__row", "racer-sheet__act");
    if (!b.querySelector(".glist__label")) { const l = document.createElement("span"); l.className = "glist__label"; l.append(...b.childNodes); b.append(l); }
    rows.push(b);
  }
  if (href) {
    const a = document.createElement("a");
    a.className = "glist__row";
    a.href = href;
    a.id = `${id}-page`;
    a.innerHTML = `<span class="glist__label">Their page</span><span class="glist__chevron">${icon("chevron-right")}</span>`;
    rows.push(a);
  }
  if (rows.length) {
    const g = document.createElement("div");
    g.className = "glist glist--inset";
    const list = document.createElement("div");
    list.className = "glist__rows";
    list.append(...rows);
    g.append(list);
    body.append(g);
  }
  if (mute) {
    const g = document.createElement("div");
    g.className = "glist glist--inset";
    g.innerHTML = `<div class="glist__rows"><label class="glist__row"><span class="glist__label">Show their phrases</span><span class="switch"><input type="checkbox" id="${mute.id}"><span class="switch__track"></span></span></label></div>`;
    const box = g.querySelector("input");
    box.checked = !mute.on;
    box.addEventListener("change", () => mute.onChange(!box.checked));
    body.append(g);
  }

  d.querySelector("[data-closes]").addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", () => {
    afterClose(d, () => d.remove());
    /* The row may have been drawn again while the sheet was open (Show
       their phrases redraws the list): the button of the same id. */
    const back = opener && (opener.isConnected ? opener : opener.id && document.getElementById(opener.id));
    try { if (back && back.focus) back.focus({ preventScroll: true }); } catch { /* the page keeps its place */ }
  });
  document.body.append(d);
  d.showModal();
  return d;
}
