/* Swipe down to close a sheet that rises from the bottom: the bottom
   bar's sheets (nav.js) and the contents sheet (contents.js).

   The sheet follows the finger and closes past `distance` px or on a
   quick flick; a shorter swipe settles it back. With reduced motion it
   closes at once, without sliding away. `inner` is the box that moves;
   `close` closes the dialog it sits in. A sheet whose list is scrolled
   down scrolls back up first: the swipe only starts from its top.

   The helper puts the box back itself (plans/motion-2.md, fault 1). It
   writes the box's place inline while the finger is down, and what it
   wrote must not outlive the sheet: left behind, the next opening plays
   over it and then drops the sheet to where the finger left it, off the
   screen, with the page dimmed and locked behind. So the place is cleared
   once the sheet has closed and its fade (--t-exit) is over; clearing it
   sooner would show the sheet jump back up while it fades. A caller has
   nothing to clear. */

import { reducedMotion } from "./motion.js";

const reduceMotion = () => reducedMotion();

/* Longer than --t-exit (130 ms), shorter than --t-enter (350 ms): the
   closing fade is over, and an opening that began at once is still
   playing over the inline place when it goes. */
const SETTLE_MS = 200;

export function swipeToClose(inner, close, { distance = 64 } = {}) {
  let startY = null, startT = 0, dy = 0;
  inner.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1 || inner.scrollTop > 0) { startY = null; return; }
    startY = e.touches[0].clientY; startT = performance.now(); dy = 0;
    inner.style.transition = "none";
  }, { passive: true });
  inner.addEventListener("touchmove", (e) => {
    if (startY == null) return;
    dy = Math.max(0, e.touches[0].clientY - startY);
    inner.style.transform = dy ? `translateY(${dy}px)` : "";
  }, { passive: true });
  const release = () => {
    if (startY == null) return;
    const fast = dy > 24 && dy / Math.max(1, performance.now() - startT) > 0.5;
    startY = null;
    if (dy > distance || fast) {
      const settle = () => { inner.style.transform = ""; inner.style.transition = ""; };
      if (reduceMotion()) { close(); settle(); return; }
      inner.style.transition = "transform var(--t-fast) var(--ease)";
      inner.style.transform = "translateY(100%)";
      setTimeout(() => { close(); setTimeout(settle, SETTLE_MS); }, 150);
    } else {
      inner.style.transition = reduceMotion() ? "none" : "transform var(--t-fast) var(--ease)";
      inner.style.transform = "";
    }
  };
  inner.addEventListener("touchend", release);
  inner.addEventListener("touchcancel", release);
}
