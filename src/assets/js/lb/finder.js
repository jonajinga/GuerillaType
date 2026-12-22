/* Change board (release 275; the owner's design of December 1, 2026,
   "Boards, Redesigned"): the button beside the board's name opens every
   board in one sheet (src/leaderboards.njk, #lb-find), so the page
   itself shows one board at a time. A native dialog, opened modal: focus
   moves to its title, Escape closes it, a press on the dimmed page or
   on Close closes it, and focus goes back to Change board.

   Used by pages/leaderboards-boot.js and leaderboards-time-skill.js. */

import { swipeToClose } from "../util/sheet-swipe.js";

const $ = (id) => document.getElementById(id);

export function mountFinder({ onOpen } = {}) {
  const head = $("lb-boardhead"), button = $("lb-change"), sheet = $("lb-find");
  if (!head || !button || !sheet) return { show() {}, close() {} };
  const close = () => { if (sheet.open) sheet.close(); };
  const open = () => {
    if (onOpen) onOpen();
    try { sheet.showModal(); } catch { sheet.setAttribute("open", ""); }
    try { $("lb-find-title").focus({ preventScroll: true }); } catch {}
  };
  button.addEventListener("click", open);
  sheet.addEventListener("click", (ev) => {
    if (ev.target === sheet || (ev.target.closest && ev.target.closest("[data-lb-find-close]"))) close();
  });
  sheet.addEventListener("close", () => { try { button.focus({ preventScroll: true }); } catch {} });
  swipeToClose(sheet, close);
  return {
    /* The board's name and Change board, once the script has drawn them. */
    show() { head.hidden = false; },
    close,
  };
}
