/* A picture story's drawing on the page (plans/stories-and-courses.md).

   The drawing is one piece of markup that holds every part, and its own
   style sheet shows and moves the parts by the names and values on its
   root (art/stories/<id>.mjs). So showing a state is setting attributes:
   nothing is drawn again while a person types.

     mountScene(host, scene, { box, day }) -> { show(set, { live }), el, unmount }

   show() waits for the next frame and keeps only the last state asked
   for, so it costs a keydown nothing. `live` lets the change be played,
   as a pebble falls; without it, or with motion reduced, the picture
   takes its new state at once. Going back a word is never played.

   `box` names one of the drawing's places; left out, the wide one is
   used where the frame is wide and the narrow one where it is not, and
   data-box says which, so that a diagram can leave its small words out
   of a narrow one. The land goes on past every place, so nothing is cut off by the frame. */

import { draw } from "./shape.js";
import { reducedMotion } from "../util/motion.js";

const WIDE_FROM = 1.35;      // the frame's width over its height
let mounted = 0;

export function mountScene(host, scene, { set = {}, box = "", day = false } = {}) {
  const uid = `s${++mounted}`;
  if (![...document.querySelectorAll("style[data-story]")].some((e) => e.textContent === scene.css)) {
    const style = document.createElement("style");
    style.dataset.story = "";
    style.textContent = scene.css;
    document.head.append(style);
  }
  host.innerHTML = draw(scene, set, { box: box || "wide", uid, day });
  const el = host.firstElementChild;

  let place = box || "wide", ro = null;
  const fit = () => {
    const r = host.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const now = r.width / r.height >= WIDE_FROM ? "wide" : "narrow";
    if (now !== place) { place = el.dataset.box = now; el.setAttribute("viewBox", scene.boxes[now]); }
  };
  if (!box) {
    fit();
    ro = new ResizeObserver(fit);
    ro.observe(host);
  }

  let due = 0, next = null;
  const paint = () => {
    due = 0;
    const { to, live } = next;
    el.classList.toggle("is-live", live && !reducedMotion());
    el.classList.toggle("is-still", !live || reducedMotion());
    for (const [k, v] of Object.entries(to)) if (el.dataset[k] !== String(v)) el.dataset[k] = v;
  };
  return {
    el,
    show(to, { live = false } = {}) {
      next = { to, live };
      if (!due) due = requestAnimationFrame(paint);
    },
    unmount() {
      if (due) cancelAnimationFrame(due);
      if (ro) ro.disconnect();
      host.replaceChildren();
    },
  };
}
