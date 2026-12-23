/* The board's script: the new clearing, and beside it the town square of the
   Fireworks game, both on the one scenery engine. Built into ../scene.js by
   build.mjs, which is told where that engine is. */
import { startClearing } from "./stage.js";
import { startNight } from "./night.js";
import { drawFigure } from "./creatures.js";
import { createScenery } from "scenery/engine.js";
import { PLACES } from "scenery/places.js";

function startSquare(box) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches, sky = document.createElement("canvas"), land = document.createElement("canvas"); for (const c of [sky, land]) { c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block"; box.append(c); }
  let sc = null, t = 3, seen = true, busy = false; const costs = [];
  const size = () => { const w = box.clientWidth, h = box.clientHeight, res = Math.min(window.devicePixelRatio || 1, 2); if (!w || !h) return; for (const c of [sky, land]) { c.width = Math.round(w * res); c.height = Math.round(h * res); } sc = createScenery(PLACES.square, { w, h, dpr: res, hour: "night", reduced }); const g = sky.getContext("2d"); g.setTransform(res, 0, 0, res, 0, 0); sc.sky(g); sc.draw(land.getContext("2d"), t, 0.03, { under: [sky, sky] }); };
  const go = () => { if (busy || reduced || !seen) return; busy = true; let last = performance.now(); const f = (n) => { if (!seen || document.hidden) { busy = false; return; } const dt = Math.min(0.05, (n - last) / 1000); last = n; t += dt; if (sc) { const t0 = performance.now(); sc.draw(land.getContext("2d"), t, dt, { under: [sky, sky] }); costs.push(performance.now() - t0); if (costs.length > 240) costs.shift(); } requestAnimationFrame(f); }; requestAnimationFrame(f); };
  new ResizeObserver(size).observe(box); new IntersectionObserver((v) => { seen = v[0].isIntersecting; go(); }).observe(box); size(); go(); return { costs };
}
window.KTF3 = { startClearing, startSquare, startNight, drawFigure };
