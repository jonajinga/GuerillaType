/* A place of the world, as the scene draws it (plans/world-town.md, section 1: "The scene must take a place descriptor"). The
   scene asks a place for its grid, where a point falls on the screen in a view, the frame the place is drawn in, the size of
   the plan its views turn about, and how many views it has. Your quarters is one place, made from its step (quartersPlace);
   every other place comes from its baked file (bakedPlace), drawn in one view.

   A place: { id, name, views, grid, origin: { W, D }, project(view, S), unproject(view, S), frame(view, S),
   roomFrames(view, S, aspect) (or null), spots, doors }. project(view, S) returns (x, y, z) => [sx, sy]; unproject(view, S)
   returns (sx, sy, z) => [x, y]; a frame is [x, y, w, h] in screen points.

   Pure: no DOM. Written fresh for the site. */

import { P, COS } from "../quarters/iso/art/kit.js";
import { project, unproject, houseFrame, roomFrames, originOf } from "../quarters/iso/camera.js";

/* the quarters at a step: today's camera, four views */
export function quartersPlace(cat, step) {
  return {
    id: "quarters", name: "Your quarters", views: 4, step,
    grid: cat.grids[step], origin: originOf(step),
    project: (view, S) => project(step, view, S),
    unproject: (view, S) => unproject(step, view, S),
    frame: (view, S) => houseFrame(step, view, S),
    roomFrames: (view, S, aspect) => roomFrames(step, view, S, aspect),
    spots: [], doors: [],
  };
}

/* screen to the world point at height z, for a plan W by D seen in view 0 (camera.js unproject, for any size) */
function unprojectFlat(S) {
  return (X, Y, z = 0) => {
    const A = X / (S * COS), B = (2 * (Y + z * S)) / S;
    return [(A + B) / 2, (B - A) / 2];
  };
}

/* A place from its baked file's view (scripts/world-bake.mjs, places/<id>.txt): one view. data holds { id, name, size: [W, D],
   frame (at S = bakeS), grid, spots, doors }. */
export function bakedPlace(data, bakeS = 32) {
  const [W, D] = data.size, origin = { W, D };
  const r1 = (v) => Math.round(v * 10) / 10;
  return {
    id: data.id, name: data.name, views: 1,
    grid: data.grid, origin,
    project: (view, S) => (x, y, z = 0) => P(x, y, z, 0, S, { W, D, ox: 0, oy: 0 }),
    unproject: (view, S) => unprojectFlat(S),
    frame: (view, S) => data.frame.map((v) => r1((v * S) / bakeS)),
    roomFrames: null,
    spots: data.spots || [], doors: data.doors || [],
  };
}
