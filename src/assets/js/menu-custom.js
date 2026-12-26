/* Custom in a menu (release 409; the owner, December 11, 2026: "The
   custom buttons here should allow users to enter custom word and time
   counts"). A press on Custom, in Time or in Words, turns that row of
   quick choices into a number field and a Start button, in place: in
   the header's panel and on the section's page alike
   (partials/nav/menu-contents.njk).

   Enter or Start begins the test at that length. The typing page reads
   the length from the address and applies it as its own Custom field
   would, so it is kept as the person's own length
   (pages/practice-boot.js, readyCustomField). Escape or the close
   button puts the choices back, and focus returns to Custom. A field
   left empty, or a number outside the test's limits, says the limits
   in one short line and starts nothing. The limits and the reading of
   the field are the test's own (engine/custom-length.js).

   Since release 516 (the owner, December 13, 2026) a time takes hours
   and minutes as well as seconds ("1h30m", "90m", "45s", "2h"), 0 in
   either field opens zen, the site's endless practice, and a value
   that cannot be read says so in the same line. One short line under
   the field says what it takes until something is typed wrong.

   nav.js fetches this module at the first press, so no page pays for
   it that never opens one. With scripts off Custom is a plain link to
   the typing page with its length field ready, as release 407 left
   it. */

import { readCustomLength, customLine, hintLine, CUSTOM_MAX_CHARS } from "./engine/custom-length.js";
import { icon } from "./util/icons.js";

const WORDS = {
  /* A time takes letters (h, m and s), so its keyboard is the full
     one; a count asks for the number keypad. */
  duration: { name: "Custom length, in seconds, minutes, or hours", hint: "Seconds", mode: "time", keys: 'inputmode="text" autocapitalize="off" spellcheck="false"' },
  words: { name: "Custom number of words", hint: "Words", mode: "words", keys: 'inputmode="numeric" pattern="[0-9]*"' },
};
let made = 0;

export function openCustom(chip) {
  const kind = chip.dataset.custom;
  const row = chip.closest(".mc-choice");
  const chips = row && row.querySelector(".mc-choice__picks");
  const w = WORDS[kind];
  if (!w || !chips || row.querySelector(".mc-custom")) return;
  const id = `mc-custom-${++made}`;
  const form = document.createElement("form");
  form.className = "mc-custom";
  form.noValidate = true;
  form.setAttribute("data-custom-form", kind);
  form.innerHTML = `
    <label class="visually-hidden" for="${id}">${w.name}</label>
    <input class="mc-custom__field" id="${id}" type="text" ${w.keys} maxlength="${CUSTOM_MAX_CHARS}" autocomplete="off" enterkeyhint="go" placeholder="${w.hint}" aria-describedby="${id}-hint ${id}-limit">
    <button type="submit" class="mc-custom__start">Start</button>
    <button type="button" class="mc-custom__close" aria-label="Close">${icon("x")}</button>
    <p class="mc-custom__hint" id="${id}-hint">${hintLine(kind)}</p>
    <p class="mc-custom__limit" id="${id}-limit" role="status"></p>`;
  const field = form.querySelector("input");
  const hint = form.querySelector(".mc-custom__hint");
  const limit = form.querySelector(".mc-custom__limit");
  const close = () => {
    form.remove();
    chips.hidden = false;
    try { chip.focus({ preventScroll: true }); } catch {}
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const read = readCustomLength(kind, field.value);
    if (!read || !read.ok) {
      limit.textContent = customLine(kind, read);
      hint.hidden = true;
      field.setAttribute("aria-invalid", "true");
      field.focus({ preventScroll: true });
      field.select();
      return;
    }
    /* 0 is zen, as the mode list opens it. */
    location.assign(read.zen ? "/practice/?mode=zen" : `/practice/?mode=${w.mode}&custom=${kind}&length=${read.n}`);
  });
  /* After the press has finished: the header's panel closes on a press
     outside it (nav.js), and a button taken out of the page while its
     press is still being heard would read as outside. */
  form.querySelector(".mc-custom__close").addEventListener("click", () => { setTimeout(close, 0); });
  /* Inside the header's panel Escape would close the panel and the
     arrow keys would walk its links (nav.js): here Escape closes the
     field alone, and the arrows stay in it. */
  form.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "Home" || e.key === "End") e.stopPropagation();
  });
  field.addEventListener("input", () => { if (limit.textContent) { limit.textContent = ""; hint.hidden = false; field.removeAttribute("aria-invalid"); } });
  chips.hidden = true;
  chips.after(form);
  field.focus({ preventScroll: true });
}
