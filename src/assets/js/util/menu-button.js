/* A More button and what it opens (.more-menu, components/test-bar.css),
   for a page that is not the typing test: a disclosure, not a menu,
   because it may hold a rating, a group of radios with keys of its own
   (the reader's More is built the same way, reader/reader.js).

     <div class="menu-anchor">
       <button id="x-more" aria-expanded="false" aria-controls="x-menu" aria-label="More">…</button>
       <div class="more-menu" id="x-menu" role="group" aria-label="More" hidden>
         <button class="more-menu__item">…</button>
       </div>
     </div>

   A press on the button opens it, with focus on its first row, and
   closes it. Escape closes it and returns to the button; Tab moves
   through its rows, and leaving it, or a press outside, closes it. Up
   and Down move between the rows. A button row chosen closes it first,
   before the row does its work, so what the row opens (the share sheet) finds
   focus on the button and gives it back there; a row marked
   data-keep-open (Favorite), and the stars, leave it open. A link row
   closes it just after the press. On a phone
   it rises from the bottom (its CSS). */

export function menuButton(btn, menu, { onOpen } = {}) {
  if (!btn || !menu) return null;
  const wrap = btn.parentElement;
  const rows = () => [...menu.querySelectorAll(".more-menu__item")]
    .filter((el) => !el.hidden && !el.disabled && el.getClientRects().length);
  const open = () => {
    if (!menu.hidden) return;
    if (onOpen) onOpen();
    menu.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    const first = rows()[0];
    if (first) first.focus({ preventScroll: true });
  };
  const close = ({ focus = true } = {}) => {
    if (menu.hidden) return;
    const had = menu.contains(document.activeElement);
    menu.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    if (focus && had) btn.focus({ preventScroll: true });
  };
  btn.addEventListener("click", () => { if (menu.hidden) open(); else close(); });
  menu.addEventListener("click", (e) => {
    const row = e.target.closest && e.target.closest("button.more-menu__item, a.more-menu__item");
    if (!row || row.disabled || row.hasAttribute("data-keep-open")) return;
    /* A link closes the menu only once the press has done its work
       (December 15, 2026, the owner on a phone: after the tour, What is
       GuerillaType? sometimes did nothing). Hidden at once, the link
       could lose the press in Safari on a phone before it opened the
       page; a link leaves the page, so nothing needs the focus back
       first. */
    if (row.tagName === "A") setTimeout(() => close({ focus: false }), 0);
    else close();
  }, true);
  /* Back to a page kept in the browser's memory: its menu starts closed. */
  window.addEventListener("pageshow", (e) => { if (e.persisted) close({ focus: false }); });
  wrap.addEventListener("keydown", (e) => {
    if (menu.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); btn.focus({ preventScroll: true }); return; }
    if ((e.key !== "ArrowDown" && e.key !== "ArrowUp") || !menu.contains(e.target) || e.target.closest("[role='radiogroup']")) return;
    const list = rows();
    const i = list.indexOf(document.activeElement);
    const j = e.key === "ArrowDown" ? (i + 1) % list.length : (i - 1 + list.length) % list.length;
    e.preventDefault();
    list[j].focus({ preventScroll: true });
  });
  document.addEventListener("pointerdown", (e) => { if (!menu.hidden && !wrap.contains(e.target)) close({ focus: false }); }, true);
  wrap.addEventListener("focusout", (e) => { if (e.relatedTarget && !wrap.contains(e.relatedTarget)) close({ focus: false }); });
  return { open, close };
}
