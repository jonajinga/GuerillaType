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

export const FIREWORKS_URL = "/assets/vendor/fireworks-2.10.8/fireworks.js";

let running = null;

function wanted(prefs) {
  try {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  } catch {}
  if (prefs && prefs.bestFireworks === false) return false;
  if (navigator.webdriver && !window.__ttFireworks) return false;
  return true;
}

export async function celebrateBest({ prefs = null, ms = 3200 } = {}) {
  if (!wanted(prefs)) return false;
  let mod = null;
  try { mod = await import(FIREWORKS_URL); } catch { return false; }
  if (!mod || !mod.Fireworks) return false;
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
    try { fw.waitStop(true).then(() => box.remove()); } catch { box.remove(); }
    if (running === fw) running = null;
  }, ms);
  return true;
}
