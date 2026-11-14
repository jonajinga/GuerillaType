/* A More button and its menu (.more-menu, components/test-bar.css), for
   a page that is not the typing test (the test wires its own in
   practice-boot.js, with the same keys).

     <div class="menu-anchor">
       <button id="x-more" aria-haspopup="menu" aria-expanded="false" aria-controls="x-menu" aria-label="More">…</button>
       <div class="more-menu" id="x-menu" role="menu" aria-labelledby="x-more" hidden>
         <button class="more-menu__item" role="menuitem" tabindex="-1">…</button>
       </div>
     </div>

   Enter, Space or Down opens it on the first item, Up on the last; the
   arrows, Home and End move; Escape closes it and returns to the
   button; Tab or a press outside closes it; choosing an item closes it,
   and focus goes back to the button unless the item's own handler sent
   it somewhere else. On a phone the menu rises from the bottom (its
   CSS). Items that are [hidden] are skipped. */

export function menuButton(btn, menu, { onOpen } = {}) {
  if (!btn || !menu) return null;
  const items = () => [...menu.querySelectorAll(".more-menu__item")]
    .filter((el) => !el.hidden && !el.closest("[hidden]:not(.more-menu)") && el.getAttribute("aria-disabled") !== "true");
  const open = (last) => {
    if (!menu.hidden) return;
    if (onOpen) onOpen();
    menu.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    const list = items();
    const target = last ? list[list.length - 1] : list[0];
    if (target) target.focus({ preventScroll: true });
  };
  const close = (returnFocus) => {
    if (menu.hidden) return;
    menu.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    if (returnFocus) btn.focus({ preventScroll: true });
  };
  btn.addEventListener("click", () => { if (menu.hidden) open(false); else close(false); });
  btn.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); open(e.key === "ArrowUp"); }
  });
  menu.addEventListener("keydown", (e) => {
    const list = items();
    const i = list.indexOf(document.activeElement);
    let j = null;
    if (e.key === "ArrowDown") j = (i + 1) % list.length;
    else if (e.key === "ArrowUp") j = (i - 1 + list.length) % list.length;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = list.length - 1;
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); return; }
    else if (e.key === "Tab") { close(false); return; }
    if (j == null || !list.length) return;
    e.preventDefault();
    list[j].focus({ preventScroll: true });
  });
  /* A choice closes the menu. This runs after the item's own handler,
     which may have moved focus on purpose; only focus left inside the
     closing menu comes back to the button. A link leaves the page, so
     it is left alone. */
  menu.addEventListener("click", (e) => {
    const item = e.target.closest(".more-menu__item");
    if (!item || item.tagName === "A") return;
    close(menu.contains(document.activeElement) || document.activeElement === document.body);
  });
  document.addEventListener("click", (e) => {
    if (menu.hidden || menu.contains(e.target) || btn.contains(e.target)) return;
    close(false);
  });
  return { open, close };
}
