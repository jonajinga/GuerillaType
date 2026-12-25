/* The welcome's village, painted off the page's own thread
   (welcome-scene.js starts this). The scenery asks a document for its
   canvases, so it is given one that answers with a canvas that needs no
   page. It says "ready" once its first picture is up, and "failed" if it
   cannot paint. */
import { createPlace } from "./welcome-place.js";

const canvas = () => new OffscreenCanvas(1, 1);
self.document = { createElement: canvas };

let place = null;
self.onmessage = ({ data: [what, ...rest] }) => {
  try {
    if (what === "init") place = createPlace({ out: rest[0], fx: rest[1], canvas, ready: () => self.postMessage("ready") });
    else if (place) place[what](...rest);
  } catch { place = null; self.postMessage("failed"); }
};
