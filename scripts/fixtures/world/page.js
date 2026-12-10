/* The world's test page (scripts/check-world.mjs). Never part of the site: the gate serves it, with the built site behind it,
   on its own port while it runs. It opens a room of the world with the layout the gate wrote into the page, walks with the
   keys or by itself, answers a press, and keeps what it measured on window.__world for the gate to read. */

import { openScene } from "/assets/js/world/scene.js";
import { occupancy } from "/assets/js/world/grid.js";
import { walkable, move, stepSquare, bindKeys, createWalker } from "/assets/js/world/walker.js";

const cfg = JSON.parse(document.getElementById("world-config").textContent);
const q = new URLSearchParams(location.search);
const mode = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
const canvas = document.getElementById("world"), tokens = document.getElementById("world-tokens");
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/* ?cover=1: the scene fills the whole window (plans/world-town.md), as the full-screen page draws it; otherwise the box is the
   window less the body's margin, as before */
const cover = q.get("cover") === "1";
if (cover) document.body.style.margin = "0";
const BOX = () => (cover ? [innerWidth, innerHeight] : [innerWidth - 16, innerHeight - 16]);

/* a pet in the room is drawn by the page (pictures.js), loaded only when one is there */
const pictures = cfg.pet ? (await import("/assets/js/world/pictures.js")).makePictures({ tokens, step: cfg.step, petOf: cfg.pet }) : null;
performance.mark("world:start");
const scene = await openScene({
  canvas, tokens, base: "/assets/world/baked/", kind: cfg.kind, step: cfg.step, view: cfg.view, layout: cfg.layout,
  walker: cfg.walker, box: BOX(), mode, lazy: q.get("lazy") !== "0", ...(cover ? { cover: true } : {}),
  /* under 700 px the walker's room fills the screen and the camera follows (?camera= sets it) */
  camera: q.get("camera") || (innerWidth < 700 ? "room" : "house"), pictures,
});
performance.mark("world:painted");

/* what the walker may stand on: the floor's free squares, less the squares standing things take */
const occ = occupancy(scene.grid);
for (const e of cfg.layout) { const t = scene.catalog.things[e.id]; if (!e.wall && !e.desk) occ.place(e.key ?? e.id, t, e); }
const free = walkable(scene.grid, occ);
/* the walking is worked out here, and the scene is told where the gorilla went (moveWalker), so it can turn and step */
const w = createWalker(scene.walker.x, scene.walker.y);

const W = (window.__world = { t: scene.t, S: scene.S, things: scene.items.length, done: false, press: null, frames: null });
scene.done.then(() => { performance.mark("world:done"); W.done = true; W.t = scene.t; });
/* the other three views drawn ahead, as the quarters page does (world/room-page.js): each holds its pictures and no canvas; the
   pixels all four hold with the one shown, for the gate to report */
W.ahead = async () => {
  const box = BOX(), camera = q.get("camera") || (innerWidth < 700 ? "room" : "house");
  const views = [];
  for (const v of [1, 2, 3].map((d) => (cfg.view + d) % 4)) {
    const sc = await openScene({ canvas: null, tokens, base: "/assets/world/baked/", kind: cfg.kind, step: cfg.step, view: v, layout: cfg.layout, walker: { x: w.x, y: w.y }, box, mode, camera, pictures, ...(cover ? { cover: true } : {}) });
    await sc.done;
    views.push(sc);
  }
  return { bytes: [scene, ...views].reduce((n, sc) => n + sc.bytes, 0), things: scene.items.length };
};

/* the gorilla's picture in each view for one heading in the plan: a scene opened in that view, and a view drawn ahead shown
   with the gorilla set down heading that way (room-page.js showReady) */
W.headings = async (facing) => {
  const box = [innerWidth - 16, innerHeight - 16], out = [];
  for (const v of [0, 1, 2, 3]) {
    const sc = await openScene({ canvas: document.createElement("canvas"), tokens, base: "/assets/world/baked/", kind: cfg.kind, step: cfg.step, view: v, layout: cfg.layout, walker: { x: w.x, y: w.y, facing }, box, mode, pictures });
    const opened = sc.walker.gait.facing;
    sc.placeWalker(w.x, w.y, [-facing[0], -facing[1]]);
    out.push({ view: v, opened, placed: sc.walker.gait.facing });
  }
  return out;
};

/* the keys: held, the walker glides each frame; with reduced motion, a press is one square */
let auto = null, last = performance.now();
const keys = bindKeys(window, {
  view: () => cfg.view, reduced,
  onStep: (d) => { if (stepSquare(w, scene.grid, free, d[0], d[1])) scene.moveWalker(w.x, w.y); },
});
function frame(now) {
  const dt = (now - last) / 1000;
  last = now;
  const d = auto ? auto.dir : keys.dir();
  /* the scene's own work in the frame before: the time it spent inside draw() since this frame began the last (the scene draws once a frame,
     when the page's code for it ends) */
  if (auto && auto.drawn != null && scene.t.drawMs > auto.drawn) auto.work.push(scene.t.drawMs - auto.drawn);
  if (auto) auto.drawn = scene.t.drawMs;
  if (d) {
    const moved = move(w, free, d[0], d[1], dt);
    if (moved) scene.moveWalker(w.x, w.y);
    else if (auto) auto.dir = [-auto.dir[0], -auto.dir[1]];
    else scene.rest();
    if (auto) { auto.frames.push(now); auto.dist += moved ? 1 : 0; auto.seen.add(scene.walker.gait.pose); auto.seen.add(scene.walker.gait.facing); }
  }
  else scene.rest();
  if (scene.follow(dt, { reduced: reduced() })) W.camMoves = (W.camMoves || 0) + 1;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* the walker walks by itself for ms, back and forth; the time between frames is measured */
W.walk = (ms, dir = [1, 0]) => new Promise((ok) => {
  const paints = scene.t.splits || 0, from = [w.x, w.y];
  auto = { dir, frames: [], work: [], dist: 0, seen: new Set() };
  setTimeout(() => {
    const f = auto.frames, gaps = f.slice(1).map((v, i) => v - f[i]);
    ok({ frames: f.length, worst: Math.max(0, ...gaps), over50: gaps.filter((g) => g > 50).length, splits: (scene.t.splits || 0) - paints, work: auto.work, from, to: [w.x, w.y], movedFrames: auto.dist, seen: [...auto.seen].sort() });
    auto = null;
    scene.rest(); // at once, not on the next frame, so the gate reads the gorilla standing
  }, ms);
});
W.where = () => [w.x, w.y];
/* the walker put down somewhere at once, as a tap on a far square will */
W.jumpTo = (x, y) => { w.x = x; w.y = y; scene.moveWalker(x, y); };
W.camera = () => ({ follows: scene.follows, at: scene.camera(), size: scene.size, frame: scene.frame.slice(), S: scene.S });
/* what the canvas holds, and what the scene says it holds, for the gate */
W.memory = () => ({ backing: canvas.width * canvas.height, width: canvas.width, height: canvas.height, bytes: scene.bytes, sheets: scene.sheetBytes, draws: scene.t.draws, backdropPaints: scene.t.backdropPaints || 0, dpr: canvas.width / parseFloat(canvas.style.width) });
W.gait = () => ({ ...scene.walker.gait });
/* the gorilla shown in a pose and a heading where it stands, for a picture of each (once every pose is made: W.done) */
W.show = (pose, facing) => { Object.assign(scene.walker.gait, { pose, facing }); scene.placeWalker(w.x, w.y); };
W.walkerRoom = () => scene.walkerRoom();

/* a press on the canvas: what is under it */
canvas.addEventListener("pointerdown", (e) => {
  const r = canvas.getBoundingClientRect();
  W.press = scene.hitAt(e.clientX - r.left, e.clientY - r.top);
});
/* the page point of each thing's middle, and what a press there finds, for every thing */
W.middles = () => {
  const r = canvas.getBoundingClientRect();
  return scene.items.map((it) => {
    const [x, y] = scene.screenOf((it.bb[0] + it.bb[3]) / 2, (it.bb[1] + it.bb[4]) / 2, (it.bb[2] + it.bb[5]) / 2);
    const h = scene.hitAt(x, y);
    return { key: it.key, id: it.id, x: x + r.left, y: y + r.top, on: x >= 0 && y >= 0 && x < r.width && y < r.height, found: !!(h.thing && h.thing.key === it.key) };
  });
};
W.squarePoint = (room, i, j) => { const r = canvas.getBoundingClientRect(), rm = scene.grid.rooms.find((x) => x.id === room), [x, y] = scene.screenOf(rm.x0 + (i + 0.5) * 0.5, rm.y0 + (j + 0.5) * 0.5, 0); return { x: x + r.left, y: y + r.top }; };
W.walkerPoint = () => { const r = canvas.getBoundingClientRect(), [x, y] = scene.screenOf(w.x, w.y, 0.6); return { x: x + r.left, y: y + r.top }; };

/* a sum of the canvas's pixels, to tell two paintings apart */
W.pixels = () => {
  const x = canvas.getContext("2d"), d = x.getImageData(0, 0, canvas.width, canvas.height).data;
  let sum = 0, shown = 0;
  for (let i = 0; i < d.length; i += 16) { sum = (sum * 31 + d[i] + 7 * d[i + 1] + 13 * d[i + 2]) % 1000000007; if (d[i + 3]) shown++; }
  return { sum, shown };
};
W.repaint = async (next) => { const t0 = performance.now(); await scene.repaint(next); return performance.now() - t0; };
W.ready = true;
