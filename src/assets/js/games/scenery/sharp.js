/* How sharp a game's stage is drawn, and what it gives up when it must: one
   rule for every game (plans/games-art.md, "As sharp as the screen").

     const sharp = createSharp({ gives: ["ground", "near"], bears })
                      bears: the part of its frames that may be late before
                      something goes, 0.4; less where one large sheet is laid
                      whole in each frame
     sharp.of("near", w, h, { most, budget })
                      the pixels to a point for that sheet, w by h points: the
                      screen's own, up to `most` (3), in a budget of pixels;
                      with "" for a name, before anything is given up
     sharp.pace(dt)   once a frame, with the seconds since the last one; true
                      when something has changed, and then ask of() again
     sharp.level      0, all of it; 1, move things in fewer frames, and what is
                      far off in fewer still; above that, sheets have gone
     sharp.begin(n)   start at a level: 2 for a device slow to paint its place,
                      or one that is not quick()

   WHAT GOES, IN ORDER. Movement first. Then each sheet in `gives`, one at a
   step, to 2; what matters most (the player, what is aimed at) is named last.
   At the end all of them to 1.5, and never less.

   WHEN. It is judged by two seconds at a time, never by one slow moment, so
   the painting of a place or a slow countdown lowers nothing. A frame is slow
   when it takes half as long again as this screen's own quick ones, or over
   40 ms; a screen that shows 30 a second is not slow. It comes back a step at
   a time when two seconds are quick again, and waits longer where it came back
   too soon before. A stage that stands still in most of its frames looks quick
   on any device, so the large sheets, and every frame, come back only when a
   short sum, the same each time, is done as fast as a quick device does it.
   For counting flashes, window.__ttFullShow holds it full, and
   window.__ttSlowShow at that step, or at the last.

   WHAT A SHEET COSTS. As much as it has pixels, in every frame that changes
   any of it, even one small box. So put what is near on canvases of its own
   size, painted once and moved by the browser (word/cutouts.js), and let only
   what fills the stage share one large sheet, at LEAST. */
import { MOST } from "./light.js";

export { MOST };
export const LEAST = 1.5, BUDGET = 3.4e6;

/* That sum: the middle of three, in ms: 1.5 to 2.8 on the computer this was
   set on, and 6 to 11 there slowed four times. The best of three let a slow
   device pass now and then. */
const SUM = 4;
export const quick = () => sum() <= SUM;
function sum() { const took = []; for (let q = 0; q < 3; q++) { const from = performance.now(); let v = q; for (let i = 0; i < 1.2e5; i++) v = (v * 16807 + i) % 2147483647; took.push(performance.now() - from + (v === -1 ? 1 : 0)); } return took.sort((a, b) => a - b)[1]; }

export function createSharp({ gives = ["ground", "near"], bears = 0.4 } = {}) {
  const last = gives.length + 2, held = window.__ttSlowShow || 0; let level = Math.min(held, last), spans = [], since = 0, t = 0, wait = 0, good = 0, rose = -99, fell = false;
  const to = (n) => { level = n; return true; };
  return {
    last, get level() { return level; },
    of(name, w, h, { most = MOST, budget = BUDGET } = {}) {
      const at = gives.indexOf(name), held = !name ? most : level >= last ? LEAST : level > (at < 0 ? gives.length : at) + 1 ? 2 : most;
      return Math.min(window.devicePixelRatio || 1, most, held, Math.sqrt(budget / Math.max(1, w * h)));
    },
    begin(n) { if (!window.__ttFullShow && n > level) level = Math.min(n, last); },
    pace(dt) {
      if (window.__ttFullShow || held || !dt) return false; t += dt; since += dt; spans.push(dt); if (since < 2 || spans.length < 20) return false;
      const own = Math.max(0.012, spans.slice().sort((a, b) => a - b)[Math.floor(spans.length * 0.1)]), late = spans.filter((d) => d > Math.max(0.022, own * 1.5) || d > 0.04).length / spans.length; spans = []; since = 0;
      if (late > bears) { good = 0; if (level === last) return false;
        /* One slow spell goes down several steps, and counts once. */
        if (!fell) wait = t - rose < 12 ? Math.min(8, wait * 2 || 1) : 0; fell = true; return to(level + 1); }
      /* The large sheets, and every frame, come back only to a device that is
         quick indeed. */
      if (!level || late >= (level === 2 ? 0.06 : 0.15)) { good = 0; return false; }
      if (++good <= wait) return false; good = 0; if (level <= 2 && sum() > SUM) { wait = 8; return false; } rose = t; fell = false; return to(level - 1);
    },
  };
}
