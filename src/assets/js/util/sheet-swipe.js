/* Swipe down to close a sheet that rises from the bottom: the bottom
   bar's sheets (nav.js) and the contents sheet (contents.js).

   The sheet follows the finger and closes past `distance` px or on a
   quick flick; a shorter swipe settles it back. With reduced motion it
   closes at once, without sliding away. `inner` is the box that moves;
   `close` closes the dialog it sits in. A sheet whose list is scrolled
   down scrolls back up first: the swipe only starts from its top. */

const reduceMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
      if (reduceMotion()) { close(); return; }
      inner.style.transition = "transform var(--t-fast) var(--ease)";
      inner.style.transform = "translateY(100%)";
      setTimeout(close, 150);
    } else {
      inner.style.transition = reduceMotion() ? "none" : "transform var(--t-fast) var(--ease)";
      inner.style.transform = "";
    }
  };
  inner.addEventListener("touchend", release);
  inner.addEventListener("touchcancel", release);
}
