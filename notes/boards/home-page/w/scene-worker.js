/* The village, painted off the page's own thread. The painter makes its
   canvases with document.createElement, so it is given one that answers
   with a canvas that needs no page. */
let place = null;
const waiting = [];
const make = () => new OffscreenCanvas(1, 1);
self.document = { createElement: make };
self.onmessage = (e) => {
  if (e.data[0] === "init") return init(e.data[1], e.data[2]);
  if (place) place[e.data[0]](...e.data.slice(1));
  else waiting.push(e.data);
};
async function init(out, fx) {
  try {
    const { createPlace } = await import("./place.js");
    place = createPlace({ out, fx, canvas: make, onStats: (s) => self.postMessage(["stats", s]) });
    for (const m of waiting.splice(0)) place[m[0]](...m.slice(1));
    self.postMessage(["ready"]);
  } catch (err) {
    self.postMessage(["failed", String((err && err.stack) || err)]);
  }
}
