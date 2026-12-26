/* The welcome's race (pages/welcome-rooms.js; plans/home-page.md, W4). It is
   Typing Race's own road, cars, and drivers, painted in a worker
   (welcome-race-worker.js), as the village is: a loop of frames on the
   page's own thread, even one that drew nothing, kept each key waiting 14 ms
   and more on the slowed phone. Here a key is one message.

   The page draws one thing for it, the person's own character
   (games/own-figure.js), since a worker cannot read a drawing. Until the
   road is up, and in a browser that cannot paint in a worker, the picture on
   the door stands in the room. */
import { ownFigure } from "../games/own-figure.js";
import { picture } from "../games/course/paint.js";
import { parsePicture } from "../og/picture.js";
import { shownPicture } from "../social/my-picture.js";
import { motionAllowed, onMotionChange } from "../util/motion.js";

export default async function race(stage) {
  if (!window.Worker || !window.OffscreenCanvas || !window.createImageBitmap || !HTMLCanvasElement.prototype.transferControlToOffscreen) return { reset() {}, progress() {}, finish() {}, leave() {} };
  const root = document.documentElement, figureOf = await ownFigure(), canvas = document.createElement("canvas");
  let who = "gorilla", worker = null;
  try { who = (parsePicture(shownPicture()) || {}).who || who; } catch { /* the plain gorilla will do */ }
  const post = (...m) => { if (worker) worker.postMessage(m); };
  function fail() { if (worker) worker.terminate(); worker = null; canvas.remove(); }

  /* A face of the driver's, as a picture the worker can lay down. */
  async function face(id, options) {
    try {
      const f = figureOf(options), i = await picture(f.svg), bitmap = await createImageBitmap(i, { resizeWidth: options.size, resizeHeight: options.size });
      worker.postMessage(["face", id, bitmap, f.box, f.points.head], [bitmap]);
    } catch { post("face", id); }
  }

  canvas.className = "welcome-road";
  canvas.setAttribute("aria-hidden", "true");
  stage.append(canvas);
  worker = new Worker(new URL("./welcome-race-worker.js" + new URL(import.meta.url).search, import.meta.url), { type: "module" });
  worker.onerror = (e) => { e.preventDefault(); fail(); };
  worker.onmessage = ({ data: [what, ...rest] }) => {
    if (what === "face") face(...rest);
    else if (what === "ready") canvas.setAttribute("data-up", "");
    else fail();
  };
  const given = canvas.transferControlToOffscreen();
  worker.postMessage(["init", given, who], [given]);

  const look = () => { if (stage.clientWidth) post("look", stage.clientWidth, stage.clientHeight, window.devicePixelRatio || 1, root.hasAttribute("data-dusk"), !motionAllowed()); };
  look();
  new ResizeObserver(look).observe(stage);
  new MutationObserver(look).observe(root, { attributes: true, attributeFilter: ["data-dusk"] });
  onMotionChange(look);

  return {
    reset(line) { post("reset", line); },
    progress(past, count, part, k, at, ms, right, clean) { post("progress", past, k, at, ms, right, clean); },
    finish(k, ms, w, right) { post("finish", ms, right); },
    leave() { post("leave"); },
  };
}
