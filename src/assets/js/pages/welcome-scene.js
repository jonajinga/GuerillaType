/* The village on the welcome page, awake (src/welcome.njk; plans/home-page.md,
   W2). The page asks for this file once the words are painted and nothing
   else is waiting. It lays two canvases over the still picture and hands
   them to a worker (welcome-scene-worker.js), which does all the painting,
   so that no key waits on it. The page tells it what is typed through the
   function given back, which posts a message and does nothing else.

   A browser that cannot hand a canvas to a worker, or whose worker fails,
   keeps the still picture and paints nothing. */
import { motionAllowed, onMotionChange } from "../util/motion.js";

export function wake(box, button) {
  if (!window.Worker || !window.OffscreenCanvas || !HTMLCanvasElement.prototype.transferControlToOffscreen || !window.IntersectionObserver || !window.ResizeObserver) return null;
  const root = document.documentElement, waiting = [];
  let worker = null, ready = false, over = false, paused = false, near = false, covered = false, resting = 0, canvases = [];
  const post = (m) => { if (worker) worker.postMessage(m); else if (!over) waiting.push(m); };
  const shown = () => { button.hidden = !ready || covered || !motionAllowed(); };
  const seen = () => near && !covered && !document.hidden;
  const size = () => post(["size", box.clientWidth, box.clientHeight, window.devicePixelRatio || 1]);

  /* The still picture is under the canvases all the while. */
  function fail() {
    over = true; ready = false; waiting.length = 0;
    if (worker) worker.terminate();
    worker = null;
    canvases.forEach((c) => c.remove());
    box.removeAttribute("data-live");
    shown();
  }

  function start() {
    try {
      worker = new Worker(new URL("./welcome-scene-worker.js" + new URL(import.meta.url).search, import.meta.url), { type: "module" });
      worker.onerror = (e) => { e.preventDefault(); fail(); };
      worker.onmessage = ({ data }) => {
        if (data === "failed") return fail();
        ready = true;
        box.setAttribute("data-live", "");
        shown();
      };
      canvases = [0, 1].map(() => { const c = document.createElement("canvas"); c.className = "welcome-live"; c.setAttribute("aria-hidden", "true"); return c; });
      box.querySelector("picture:last-of-type").after(...canvases);
      const given = canvases.map((c) => c.transferControlToOffscreen());
      worker.postMessage(["init", ...given], given);
      post(["still", !motionAllowed()]);
      post(["dark", root.hasAttribute("data-dusk")]);
      size();
      waiting.splice(0).forEach(post);
    } catch { fail(); }
  }

  /* Nothing is asked of the worker until the scene is in view, and it rests
     whenever the scene is out of view, a room is over it, or the tab is
     hidden. */
  function look() {
    if (over) return;
    if (!worker) { if (seen()) start(); return; }
    post(["seen", seen()]);
  }
  new IntersectionObserver((list) => { near = list.at(-1).isIntersecting; look(); }).observe(box);
  document.addEventListener("visibilitychange", look);
  new ResizeObserver(() => { clearTimeout(resting); if (worker) resting = setTimeout(size, 200); }).observe(box);
  new MutationObserver(() => { if (worker) post(["dark", root.hasAttribute("data-dusk")]); }).observe(root, { attributes: true, attributeFilter: ["data-dusk"] });
  onMotionChange((ok) => { if (worker) post(["still", !ok]); shown(); });

  /* A press leaves the focus where it was, so the next letter is typed and
     a phone's keyboard stays up. */
  button.addEventListener("mousedown", (e) => e.preventDefault());
  button.addEventListener("click", () => {
    paused = !paused;
    post(["pause", paused]);
    button.toggleAttribute("data-paused", paused);
    button.setAttribute("aria-label", paused ? "Play" : "Pause");
  });
  return (m) => { if (m[0] === "cover") { covered = m[1]; look(); shown(); } else if (m[0] !== "rocket" || ready) post(m); };
}
