/* Say, in a game room: the room's own phrases (messages.js, SAYS), sent by
   number, as the live races' Say sends theirs (live/say.js, whose looks
   this shares). The room takes one from a person every three seconds, and
   the button rests as long after each. Nothing here has a place to write. */
import { SAYS } from "./messages.js";
import { menuButton } from "../util/menu-button.js";
import { icon } from "../util/icons.js";

const REST_MS = 3000;

export function saySomething({ id, onSay }) {
  const el = document.createElement("div");
  el.className = "pop-anchor live-say";
  el.innerHTML = `<button type="button" class="btn pop-btn live-say__btn" id="${id}" aria-haspopup="true" aria-expanded="false" aria-controls="${id}-menu" aria-label="Say a phrase"><span class="pop-btn__icon">${icon("message-square")}</span><span class="pop-btn__text">Say</span><span class="pop-btn__chev">${icon("chevron-down")}</span></button>
    <div class="more-menu pop-menu live-say__menu" id="${id}-menu" role="group" aria-label="Phrases" hidden>${SAYS.map((text, k) => `<button type="button" class="more-menu__item" id="${id}-k${k}" data-k="${k}"><span class="more-menu__label">${text}</span></button>`).join("")}</div>`;
  const [btn, menu] = el.children;
  let resting = false;
  /* Listened for before the menu's own press, so a resting button opens nothing. */
  btn.addEventListener("click", (e) => { if (resting) { e.stopImmediatePropagation(); e.preventDefault(); } });
  menuButton(btn, menu);
  menu.addEventListener("click", (e) => {
    const row = e.target.closest("[data-k]");
    if (!row || resting) return;
    resting = true;
    btn.setAttribute("aria-disabled", "true");
    setTimeout(() => { resting = false; btn.removeAttribute("aria-disabled"); }, REST_MS);
    onSay(Number(row.dataset.k));
  });
  return el;
}
