/* All Hands: paints a leg's place ahead, in a worker, so that no frame of the stage
   waits for it. The scenery kit asks a document for its canvases; here it
   is given offscreen ones. */
import { paintAll } from "./crew-places.js";

self.document = { createElement: () => new OffscreenCanvas(1, 1) };

self.onmessage = ({ data: { leg, size, measures } }) => {
  const painted = paintAll(leg, measures), given = [];
  const give = (canvas) => { const picture = canvas.transferToImageBitmap(); given.push(picture); return picture; };
  painted.sky = give(painted.sky);
  painted.camp = give(painted.camp);
  painted.tree.cv = give(painted.tree.cv);
  painted.cloth.hull = give(painted.cloth.hull);
  painted.cloth.basket = give(painted.cloth.basket);
  for (const layer of [...painted.layers, ...painted.banks]) layer.cv = give(layer.cv);
  self.postMessage({ leg, size, painted }, given);
};
