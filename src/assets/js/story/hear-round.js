/* "Hear the round", on the last page of a unit whose tune ends as one
   (src/course-unit.njk; plans/music.md). Typed, the round goes at the speed
   of the typing, and here it goes in even time, with the picture following.
   The button stands only where sounds are on. */

import { stateAt } from "./shape.js";

export function mountHear({ button, story, scene, whole, tune, sounds }) {
  const row = button.parentElement;
  let stop = null;
  const show = () => { row.hidden = !(sounds.on && tune()); button.textContent = stop ? "Stop" : "Hear the round"; };
  button.addEventListener("click", () => {
    if (stop) { stop(); return; }
    sounds.key();                            // a check taken alone has had no key in the text
    stop = tune().even(
      (i) => scene.show({ ...whole, ...stateAt(story, i + 1).set }),
      () => { stop = null; scene.show(whole); show(); },
    );
    show();
  });
  const still = () => { if (stop) stop(); };
  /* Whatever else is pressed on this page takes the picture, or leaves it. */
  button.closest(".story__end").addEventListener("click", (e) => { if (!button.contains(e.target)) still(); }, true);
  document.addEventListener("visibilitychange", () => { if (document.hidden) still(); });
  addEventListener("pagehide", still);
  show();
  return show;
}
