/* The spike's page: Field headquarters at step 5 with 60 things (the gate's layout, scripts/check-world.mjs), the canvas filling
   the window, a walker that goes back and forth by itself with the camera following. window.__spike has what it measured. */
import { openScene } from "./scene-spike.js";
import * as G from "/src/assets/js/world/grid.js";
import { walkable, move, createWalker } from "/src/assets/js/world/walker.js";

const BASE = "/_site/assets/world/baked/", KIND = "field", STEP = 5, VIEW = 0, COUNT = 60, HUNG = 8;
const q = new URLSearchParams(location.search), drawing = q.get("drawing") || "layers";
const cat = await (await fetch(`${BASE}catalog.json`)).json();

function layoutOf() {
  const g = cat.grids[STEP], oc = G.occupancy(g), out = [];
  const ids = Object.keys(cat.things).filter((id) => !cat.things[id].standIn && !cat.things[id].page).sort();
  const floor = ids.filter((id) => cat.things[id].on === "floor"), wall = ids.filter((id) => cat.things[id].on === "wall");
  const lane = (r, j) => j === Math.floor(r.ny / 2);
  let n = 0, tries = 0;
  while (out.length < COUNT - HUNG && tries++ < 2000) {
    const id = floor[n++ % floor.length], t = cat.things[id], r = g.rooms[out.length % g.rooms.length], turn = out.length % 2;
    const [cw, cd] = G.footprint(t, turn);
    let spot = null;
    for (let j = 0; j + cd <= r.ny && !spot; j++) for (let i = 0; i + cw <= r.nx && !spot; i++) {
      if (Array.from({ length: cd }, (_, b) => j + b).some((jj) => lane(r, jj))) continue;
      const s = { room: r.id, at: [i, j], r: turn };
      if (oc.canPlace(t, s)) spot = s;
    }
    if (!spot) continue;
    const key = `${id}#${out.length}`;
    oc.place(key, t, spot);
    out.push({ key, id, ...spot });
  }
  for (let m = 0, tries2 = 0; out.length < COUNT && tries2 < 400; tries2++) {
    const id = wall[m % wall.length], t = cat.things[id], r = g.rooms[tries2 % g.rooms.length], side = ["N", "W"][tries2 % 2];
    for (let k = 0; k < 20; k++) {
      const s = { room: r.id, wall: side, side, k, z: 1.1 };
      if (oc.canHang(t, s)) { const key = `${id}#${out.length}`; oc.hang(key, t, s); out.push({ key, id, room: r.id, wall: side, k, z: 1.1 }); m++; break; }
    }
  }
  const main = g.rooms[0], j = Math.floor(main.ny / 2);
  return { layout: out, walker: { x: main.x0 + 1.5 * G.SQ, y: main.y0 + (j + 0.5) * G.SQ }, occ: oc };
}
const { layout, walker } = layoutOf();
const canvas = document.getElementById("world"), tokens = document.getElementById("world-tokens");
const box = [innerWidth, innerHeight];
const sceneOpts = { tokens, base: BASE, kind: KIND, step: STEP, view: VIEW, layout, walker, box, mode: "light", camera: "room", drawing, cover: true, smax: 160 / 32 * 32 };

const S0 = (window.__spike = { ready: false, drawing, things: layout.length });
try {
  const t0 = performance.now();
  const scene = await openScene({ ...sceneOpts, canvas });
  S0.openMs = performance.now() - t0;
  S0.t = { ...scene.t };
  S0.built = scene.t.built - scene.t.start;
  S0.fetched = scene.t.fetched - scene.t.start;
  const occ = G.occupancy(scene.grid);
  for (const e of layout) { const t = scene.catalog.things[e.id]; if (!e.wall && !e.desk) occ.place(e.key ?? e.id, t, e); }
  const free = walkable(scene.grid, occ);
  const w = createWalker(scene.walker.x, scene.walker.y);
  let auto = null, last = performance.now();
  const frame = (now) => {
    const w0 = performance.now(), dt = (now - last) / 1000; last = now;
    if (auto) {
      const moved = move(w, free, auto.dir[0], auto.dir[1], dt);
      if (moved) scene.moveWalker(w.x, w.y); else auto.dir = [-auto.dir[0], -auto.dir[1]];
      auto.dist += moved ? 1 : 0;
    } else scene.rest();
    scene.follow(dt, {});
    if (auto) { auto.frames.push(now); auto.work.push(performance.now() - w0); }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  S0.walk = (ms) => new Promise((ok) => {
    const rp0 = scene.t.layerPaints || 0, cr0 = (scene.t.cacheMs || []).length, from = scene.camera();
    auto = { dir: [1, 0], frames: [], work: [], dist: 0 };
    setTimeout(() => {
      const f = auto.frames, gaps = f.slice(1).map((v, i) => v - f[i]);
      ok({ gaps, work: auto.work, moved: auto.dist, layerPaints: (scene.t.layerPaints || 0) - rp0, cacheMs: (scene.t.cacheMs || []).slice(cr0), camFrom: from, camTo: scene.camera() });
      auto = null; scene.rest();
    }, ms);
  });
  S0.done = scene.done.then(() => { S0.allDrawn = scene.t.allDrawn - scene.t.start; });
  S0.info = () => ({ S: scene.S, frame: scene.frame, size: scene.size, cam: scene.camera(), follows: scene.follows, things: scene.items.length, firstThings: scene.t.firstThings, walls: scene.t.walls, bytes: scene.bytes, sheetBytes: scene.sheetBytes, dpr: Math.min(2, devicePixelRatio), shellOps: scene.t.shellOps, shellRim: scene.t.shellRim, w: canvas.width, h: canvas.height });
  /* a turn: a scene for the next view, opened on a canvas off the page (what a turn costs where the layers are kept) */
  S0.turn = async () => {
    const t1 = performance.now();
    const sc = await openScene({ ...sceneOpts, view: 1, walker: { x: w.x, y: w.y }, canvas: document.createElement("canvas"), lazy: false });
    const ms = performance.now() - t1;
    await sc.done;
    return { ms, built: sc.t.built - sc.t.start, bytes: sc.bytes };
  };
  S0.pixels = () => { const d = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data; let shown = 0, sum = 0; for (let i = 0; i < d.length; i += 16) { sum = (sum * 31 + d[i] + 7 * d[i + 1] + 13 * d[i + 2]) % 1000000007; if (d[i + 3]) shown++; } return { sum, shown }; };
  S0.ready = true;
} catch (e) { S0.error = String(e && e.stack || e); }
