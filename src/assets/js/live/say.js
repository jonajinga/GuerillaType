/* Say, in a live race's lobby and at its finish (release 480, L3;
   plans/duels-and-live-races.md, B3, B10, B11, B12).

   The phrases are the site's own list (social/phrases.js, the one the
   inbox and a friend's sheet use), sent by number: no word a person
   writes ever travels. `sayButton` is a pop-up button: it opens that list
   with the arrow keys, Escape closes it and gives the focus back to the
   button. The room allows one phrase every 3 seconds from a person
   (workers/api/src/live/limits.ts, PHRASE_GAP_MS); the button shows it by
   being unavailable for the same 3 seconds after a press (aria-disabled,
   so the focus stays where it was).

   Nothing here touches the network: the page gives `onSay` and hears the
   number chosen. */

import { PHRASES } from "../social/phrases.js";
import { menuButton } from "../util/menu-button.js";
import { icon } from "../util/icons.js";

/* The room's own gap. */
export const SAY_GAP_MS = 3_000;
/* How long a phrase stays beside a seat's row. */
export const SAID_MS = 6_000;

/* `phrases` is another list, for a room that has its own (together/). */
export function sayButton({ id, onSay, phrases = PHRASES }) {
  const wrap = document.createElement("div");
  wrap.className = "pop-anchor live-say";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn pop-btn live-say__btn";
  btn.id = id;
  btn.setAttribute("aria-haspopup", "menu");
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", `${id}-menu`);
  btn.setAttribute("aria-label", "Say a phrase");
  btn.innerHTML = `<span class="pop-btn__icon">${icon("message-square")}</span><span class="pop-btn__text">Say</span><span class="pop-btn__chev">${icon("chevron-down")}</span>`;
  const menu = document.createElement("div");
  menu.className = "more-menu pop-menu live-say__menu";
  menu.id = `${id}-menu`;
  menu.setAttribute("role", "menu");
  menu.setAttribute("aria-label", "Phrases");
  menu.hidden = true;
  phrases.forEach((text, k) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "more-menu__item";
    row.setAttribute("role", "menuitem");
    row.dataset.k = String(k);
    row.id = `${id}-k${k}`;
    const label = document.createElement("span");
    label.className = "more-menu__label";
    label.textContent = text;
    row.append(label);
    row.addEventListener("click", () => {
      if (busy) return;
      rest();
      onSay(k);
    });
    menu.append(row);
  });
  wrap.append(btn, menu);

  let busy = false;
  let timer = 0;
  /* Listed before the menu's own click, so a press while resting opens
     nothing. */
  btn.addEventListener("click", (e) => { if (busy) { e.stopImmediatePropagation(); e.preventDefault(); } });
  const ctl = menuButton(btn, menu);
  function rest() {
    busy = true;
    btn.setAttribute("aria-disabled", "true");
    btn.dataset.busy = "";
    clearTimeout(timer);
    timer = setTimeout(() => { busy = false; btn.removeAttribute("aria-disabled"); delete btn.dataset.busy; }, SAY_GAP_MS);
  }
  return {
    el: wrap,
    button: btn,
    menu,
    get busy() { return busy; },
    get open() { return !menu.hidden; },
    close: () => ctl && ctl.close({ focus: false }),
  };
}

export default { sayButton, SAY_GAP_MS, SAID_MS };
