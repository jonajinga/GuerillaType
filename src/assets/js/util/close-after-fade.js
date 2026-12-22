/* A closing sheet or dialog fades for a moment after its "close" event,
   so what empties or removes it waits for the fade, or the fade is cut
   at its start (plans/motion-2.md, fault 11). */

import { reducedMotion } from "./motion.js";

/* Calls then() once, when the dialog's closing motion is over: at once
   when nothing moves (plans/motion-2.md, fault 11). */
export function afterClose(dialog, then) {
  /* Asking for the animations also starts the closing transition, so
     this is safe just after close() (plans/motion-2.md, fault 11). */
  const running = !reducedMotion() && dialog.getAnimations ? dialog.getAnimations() : [];
  if (!running.length) { then(); return; }
  let done = false;
  let timer = 0;
  const once = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    then();
  };
  /* A background tab may never finish an animation, so the wait has an
     end (plans/motion-2.md, fault 11). */
  timer = setTimeout(once, 400);
  Promise.allSettled(running.map((a) => a.finished)).then(once);
}
