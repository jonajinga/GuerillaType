/* Pull a sheet down to close it: every sheet that rises from the bottom of a
   phone, by one helper (plans/motion-2.md, M7). Until it there were three,
   each letting go in its own way, and most of the site's sheets had a grip
   that could not be pulled.

   The sheet follows the finger, and the page behind it brightens by the
   distance. Let go past a third of its height (120 px at most), or flicked,
   it carries on down and is gone; short of that it settles back on the
   spring. The page writes the sheet's place only while the finger is down:
   what follows is the one rule every dialog moves by (components/sheet.css,
   "Under the finger"), so nothing is left behind to stand over the next
   opening. With less motion it follows the finger still, and goes or
   settles at once.

   It closes as Escape does: a "cancel" event the sheet may keep, then its
   close. So a sheet needs nothing of its own. Close, Escape and a tap on the
   page stay the other ways. A sheet that is scrolled down scrolls back up
   first, a field keeps the finger to itself, and one marked
   data-page="mode" (the test's list of modes) is a page inside a sheet,
   whose way out is Back.

   main.js wires it once for the page. */

import { afterClose } from "./close-after-fade.js";

const START = 6;          // px before a touch is a pull
const FLICK = 0.5;        // px a ms
const FAR = 120;          // px, or a third of the sheet
const HANDS_OFF = "input, select, textarea, canvas, [contenteditable], [data-page='mode']";

const shift = (el) => { const t = getComputedStyle(el).transform; return t && t !== "none" ? new DOMMatrix(t).m42 : 0; };

/* The sheet a touch lands on, if it is one that may be pulled now. */
function sheetAt(target) {
  const d = target && target.closest ? target.closest("dialog:modal") : null;
  if (!d || (typeof matchMedia === "function" && !matchMedia("(max-width: 767.98px)").matches)) return null;
  if (target.closest(HANDS_OFF)) return null;
  const y = shift(d), r = d.getBoundingClientRect();
  /* From edge to edge, standing on the bottom one, with the page above it. */
  if (r.width < innerWidth - 1 || Math.abs(r.bottom - y - innerHeight) > 2 || r.top - y < 1) return null;
  for (let n = target; n && n !== d.parentNode; n = n.parentElement) if (n.scrollTop > 0) return null;
  return { d, y, h: r.height };
}

/* For a page opened before this release and still open: its script asks this
   file for the old helper, and must find it to run at all. The sheet it
   names is pulled by the listeners below. */
export function swipeToClose() {}

export function wireSheets() {
  let s = null;
  document.addEventListener("touchstart", (e) => {
    if (s && s.on) letGo(false);
    s = null;
    if (e.touches.length !== 1) return;
    const at = sheetAt(e.target);
    if (!at) return;
    const t = e.touches[0];
    s = { ...at, x0: t.clientX, y0: t.clientY, dy: 0, on: false, last: [] };
  }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    if (!s) return;
    const t = e.touches[0], dx = t.clientX - s.x0, dy = t.clientY - s.y0;
    if (!s.on) {
      if (Math.abs(dx) < START && Math.abs(dy) < START) return;
      if (dy < START || Math.abs(dx) > dy) { s = null; return; }
      s.on = true;
      s.d.dataset.pull = "";
      s.d.style.transition = "none";
    }
    s.dy = Math.max(0, dy);
    s.last.push([performance.now(), s.dy]);
    if (s.last.length > 6) s.last.shift();
    s.d.style.transform = `translateY(${s.y + s.dy}px)`;
    s.d.style.setProperty("--pull", Math.min(1, (s.y + s.dy) / s.h).toFixed(3));
  }, { passive: true });
  const letGo = (may) => {
    const { d, dy, h, last, on } = s;
    s = null;
    if (!on) return;
    /* How fast it was going in its last tenth of a second. */
    const now = performance.now(), from = last.find(([t]) => now - t < 100) || last[0];
    const speed = (dy - from[1]) / Math.max(1, now - from[0]);
    const close = may && (dy > Math.min(h / 3, FAR) || (dy > 24 && speed > FLICK));
    /* What the finger wrote goes first, so the closing starts from where
       the sheet is drawn and by the stylesheet's rule. */
    if (close) d.dataset.pulled = "";
    d.style.removeProperty("transition");
    d.style.removeProperty("transform");
    delete d.dataset.pull;
    if (close && d.dispatchEvent(new Event("cancel", { cancelable: true })) && d.open) d.close();
    if (!d.open) {
      afterClose(d, () => { delete d.dataset.pulled; d.style.removeProperty("--pull"); });
      return;
    }
    delete d.dataset.pulled;
    d.style.removeProperty("--pull");
    d.dataset.settling = "";
    setTimeout(() => { delete d.dataset.settling; }, 400);
  };
  document.addEventListener("touchend", () => { if (s) letGo(true); }, { passive: true });
  document.addEventListener("touchcancel", () => { if (s) letGo(false); }, { passive: true });
}
