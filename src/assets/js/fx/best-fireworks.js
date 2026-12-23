/* Fireworks on a new personal best (the owner, 22 November 2026: "I'd
   like the fireworks.js applied to all personal bests on the site").

   One burst of a few seconds over the page, from fireworks-js (MIT,
   served from the site itself, src/assets/vendor/). Called once a best
   is known: the test's results card (every mode, endurance and the
   puzzles among them) and the end of a game. Never while a run goes,
   never when the device asks for less motion, never when the person
   has turned it off (Settings, After a run, Fireworks on a new best),
   and never in the way of a click, a key or a screen reader: the layer
   is fixed, takes no pointer events and is hidden from assistive
   technology. The library loads only when a best is set. */

import { reducedMotion, motionToken } from "../util/motion.js";
import { COUNT_MS } from "./count-up.js";

export const FIREWORKS_URL = "/assets/vendor/fireworks-2.10.8/fireworks.js";

let running = null;
/* Counts the calls to stopFireworks(), so a burst asked for before the
   library arrived does not begin after the person has moved on. */
let stops = 0;

/* Ends the burst at once and takes its layer away. A new run calls it
   first (plans/motion-2.md, fault 13): "never while a run goes" was the
   rule above, but nothing stopped a burst when Next test was pressed, so
   it played on over the words being typed. */
export function stopFireworks() {
  stops++;
  if (running) { try { running.stop(true); } catch {} running = null; }
  document.querySelectorAll(".tt-fireworks").forEach((e) => e.remove());
}

function wanted(prefs) {
  try {
    if (reducedMotion()) return false;
  } catch {}
  if (prefs && prefs.bestFireworks === false) return false;
  if (navigator.webdriver && !window.__ttFireworks) return false;
  return true;
}

/* `delay`: after the card's numbers have counted (fx/count-up.js), so
   nothing bursts over a figure still being read. The whole of it, the last
   sparks included, is over 2.5 s after the best is known (plans/motion-2.md,
   M4): shells rise for `ms`, what is in the air has FALL_MS more, and the
   layer fades with the sparks still in it. */
const FALL_MS = 350;
const FADE_MS = 350;
export async function celebrateBest({ prefs = null, delay = COUNT_MS, ms = 1200 } = {}) {
  if (!wanted(prefs)) return false;
  const since = performance.now();
  let mod = null;
  const asked = stops;
  try { mod = await import(FIREWORKS_URL); } catch { return false; }
  if (!mod || !mod.Fireworks) return false;
  const wait = delay - (performance.now() - since);
  if (wait > 0) await new Promise((go) => setTimeout(go, wait));
  if (asked !== stops) return false;
  if (running) { try { running.stop(true); } catch {} running = null; }
  document.querySelectorAll(".tt-fireworks").forEach((e) => e.remove());
  const box = document.createElement("div");
  box.className = "tt-fireworks";
  box.setAttribute("aria-hidden", "true");
  box.style.cssText = "position:fixed;inset:0;z-index:60;pointer-events:none";
  document.body.appendChild(box);
  const fw = new mod.Fireworks(box, {
    autoresize: true, opacity: 0.5, acceleration: 1.03, friction: 0.97, gravity: 1.5,
    particles: 60, traceLength: 3, explosion: 5, intensity: 24, flickering: 30,
    lineWidth: { explosion: { min: 1, max: 3 }, trace: { min: 1, max: 2 } },
    sound: { enabled: false },
  });
  running = fw;
  fw.start();
  setTimeout(() => {
    try { fw.waitStop(true).then(() => box.remove(), () => {}); } catch {}
    setTimeout(() => {
      box.style.transition = `opacity ${FADE_MS}ms ${motionToken("--ease-exit")}`;
      box.style.opacity = "0";
      setTimeout(() => { try { fw.stop(true); } catch {} box.remove(); if (running === fw) running = null; }, FADE_MS);
    }, FALL_MS);
  }, ms);
  return true;
}
