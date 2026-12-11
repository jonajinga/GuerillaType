/* A room of the world on one canvas (plans/world.md, "The walker's room first"; plans/world-town.md, "Drawing speed"). The shell
   (floor, walls, windows, the kind's wallpaper and flooring) is painted into a backdrop: one bitmap the size of the viewport and
   a quarter more on each side, painted again only when the camera leaves it or the theme, the time, the step or the view
   changes. A wall that a square of a room lies behind is a picture of its own, drawn in depth with the things. Each thing is
   painted once for its facing, all of them on one sheet, and laid in the kit's topological order. Each frame draws the backdrop
   at the camera, then what is on the screen, back to front, with the walker between what is behind it and what is in front.
   No layer is the size of the house, so a room fills a whole window in a few megabytes.

   Everything comes baked by the build (scripts/world-bake.mjs): the catalog, the shell of the kind's step, and one file for
   each thing, each with all four views in it. The page paints them (paint.js) and runs none of the art's geometry. The room the walker stands in
   is painted first; the rest follows while the page is idle.

   openScene(opts) returns the scene: ready (the first paint), done (every thing painted), hitAt (a press, front to back by
   each picture's own pixels), moveWalker, repaint (a new theme or time of day), resize (a new box), mount and unmount (a scene
   with no canvas holds only its pictures: a view drawn ahead), and timings for the gates.

   Written fresh for the site. */

import { decode, paint, patternsOf, clearGradients, BAKE_S, STREAK_S } from "./paint.js";
import { SQ, squareAt, roomOf } from "./grid.js";
import { spotOf, shownIn } from "./layout.js";
import { rbb, sep, screenOverlap } from "../quarters/iso/art/kit.js";
import { depthOrder } from "./depth.js";
import { quartersPlace } from "./place.js";
import { project, houseFrame, roomFrames } from "../quarters/iso/camera.js";
import { skyAt, sunTimes } from "../quarters/sky.js";
import { makeGorilla, createGait, stepGait, restGait, sitGait, carryGait, facingOf } from "./gorilla.js";

/* how strongly the gorilla shows through what stands in front of it */
const THROUGH = 0.35;
/* the camera on a room: the closest it comes (pixels a unit), and how fast it catches up with the gorilla (a second) */
const S_MAX = 72, FOLLOW = 5;
/* In a window a chosen room may be drawn this much larger than the cap on the whole house: on a wide screen the whole house
   already meets the cap, so without it a room would show the same picture as the house. */
const ROOM_ZOOM = 1.5;
/* in a window a place smaller than the cap is drawn to fill this much of the window's smaller side, at most S_COVER pixels a unit */
const COVER_FILL = 0.85, S_COVER = 200;
const now = () => performance.now();
const get = (url) => fetch(url).then((r) => { if (!r.ok) throw new Error(`world: ${url} answered ${r.status}`); return r; });
const getJson = (url) => get(url).then((r) => r.json());
/* a baked thing or shell: four lines, one for each view; only the view shown is parsed, when it is first needed */
export const getViews = (url) => get(url).then((r) => r.text()).then((text) => {
  const lines = text.split("\n"), parsed = [];
  return { view: (v) => parsed[v] || (parsed[v] = JSON.parse(lines[v])) };
});

/* The files of the baked drawings: a page lists them in <link rel="preload" as="fetch" crossorigin> so they are asked for
   at once (plans/world.md, decision 1). Each holds every view, so a turn fetches nothing. */
export const bakedUrls = (base, cat, { kind, step, ids = [] }) => ({
  catalog: `${base}catalog.json`,
  shell: cat ? `${base}shell/${cat.shells[kind][step]}.txt` : null,
  things: ids.map((id) => `${base}things/${id}.txt`),
});
/* The files a scene needs, asked for at once; a page that knows its room early can call this before its modules load are
   done, and pass the result to openScene as early. */
export function fetchBaked(base, { kind, step, ids = [], catalog = null }) {
  const cat = catalog || getJson(`${base}catalog.json`);
  const shell = Promise.resolve(cat).then((c) => getViews(bakedUrls(base, c, { kind, step }).shell));
  const things = new Map(ids.map((id) => [id, getViews(`${base}things/${id}.txt`)]));
  return { catalog: cat, shell, things, gorilla: getJson(`${base}gorilla.json`) };
}

/* the time of day as the house names it, and the date its sky is drawn for (house.js nameTime and dateOf) */
function dateOf(time) {
  if (time instanceof Date) return time;
  const d = new Date(2026, 5, 21, 12, 0);
  if (time === "dusk") { const { set } = sunTimes(d); d.setHours(0, Math.round(set) - 10, 0, 0); } else if (time === "night") d.setHours(23, 30, 0, 0);
  return d;
}
const timeName = (t) => (t instanceof Date ? ({ dawn: "day", day: "day", dusk: "dusk", night: "night" })[skyAt(t).phase] : t === "dusk" || t === "night" ? t : "day");
const hex6 = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : null);
const mixTone = (a, b, t) => { const x = hex6(a), y = hex6(b); return x && y ? `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}` : b; };

/* Open a scene. opts:
     canvas, tokens   the canvas, and an element with the class qart whose custom properties are the art's colors. With no canvas
                      the scene holds only its pictures (a view drawn ahead); mount(canvas) shows it
     base             where the baked files are ("/assets/world/baked/")
     kind, step, view the house and the turn shown
     layout           [{ key, id, room, at: [i, j], r }] for floor things, [{ key, id, room, wall: side, k, z }] for wall things,
                      [{ key, id, desk: [i, j] }] for things on the desk (layout.js has the shape)
     walker           { x, y, facing }: where the gorilla stands (world units), and the way it heads in the plan (walker.js)
     band             the color of the gorilla's bandana (the mark's red when none)
     box              [width, height] in CSS pixels the scene is fitted into
     mode, time       "light" or "dark" (the theme's), and "day", "dusk", "night" or a Date
     lazy             paint the walker's room first (true)
     camera           "house" (the whole house fits the box, the default), "room" (the walker's room fills it, and the
                      camera follows the walker: on a narrow screen), or a room's id (that room fills it)
     cover, maxS      the window's way (see framing): the canvas is the box, and the place fills it, never stretched past maxS
     early            what fetchBaked returned, when the page asked early
     pause            for a scene drawn ahead: () => a promise the scene waits for before its first painting and before
                      painting the rest, so a long painting never runs while a person walks; a rejection stops the scene
     sliced           the page holds a copy of the picture over the canvas (a reframe, a turn, a refit): the first painting
                      is done in slices, its backdrop a band at a time, so the copy's frames are drawn meanwhile
     pictures         for a thing the bake cannot hold (catalog things marked page: the pet, drawn from the person's own
                      looks): (item, { view, S, dpr, mode, grid, time }) => a promise of { svg, left, top }, or of
                      { canvas, left, top } (drawn at S and dpr already), or null: the picture at this scale, with its corner
                      in the projection's points
     place            the place shown (place.js): its grid, camera and views. Without one, the quarters at step
     placeFile        a place's baked file (getViews of places/<id>.txt), which the scene paints in place of a shell
     vars             (mode, time) => { token: value }: the colors of a place outdoors at that hour and season, set over the
                      theme's (the outsides' own, quarters/iso/art/outside/scene/lib.js tokens); the room's tones then do not sink
     only             a Set of the variants of a place's fixtures to show (a fixture marked only: "shut" shows when the set
                      has "shut"); a fixture with no mark always shows
     extras           items the page draws and the layout does not hold: [{ key, id, x, y, z, bb }] (an outside on its lot,
                      a sign's words), each drawn by pictures and laid in depth with the rest */

/* The backing store of a canvas is at most BACKING_PIXELS (plans/world-town.md, "Drawing speed": with the backdrop, up to two and a
   quarter times as many, and the sheets of pictures, a scene stays within 96 MB). A canvas is made smaller than that by
   WORKING_PIXELS: measured on December 9, 2026 in this container's browser, which has no graphics card, a frame whose backdrop
   and sheets together pass about 34 MB is rasterized inside the call that draws one picture of it, which costs the frame 20 to 30 ms
   (the slowed CPU), and 3,000,000 pixels at 1440 by 900 keeps the sum near 30 MB. */
export const BACKING_PIXELS = 4200000;
export const WORKING_PIXELS = 3000000;
/* how much more than the viewport the backdrop holds on each side, as a share of the viewport, where the camera can move */
const MARGIN = 0.25;
/* a place of the town keeps less beside the viewport: its fixtures are painted for the backdrop's region, so a smaller backdrop holds
   fewer pictures too (regionWalls) */
const PLACE_MARGIN = 0.1;
/* the device pixels in a CSS pixel for a canvas of this box: the screen's, at most two, lowered until the backing store fits
   WORKING_PIXELS (and so BACKING_PIXELS), never below one */
export function backingRatio(box, dpr = (typeof window !== "undefined" && window.devicePixelRatio) || 1) {
  const area = (r) => Math.round(box[0] * r) * Math.round(box[1] * r);
  let r = Math.max(1, Math.min(2, dpr));
  if (area(r) <= WORKING_PIXELS) return r;
  r = Math.max(1, Math.floor(Math.sqrt(WORKING_PIXELS / (box[0] * box[1])) * 100) / 100);
  while (r > 1 && area(r) > WORKING_PIXELS) r = Math.round((r - 0.01) * 100) / 100;
  return r;
}
/* the part of the house shown and where the camera may stand: the whole frame when it fits; with cover the canvas is the box, and
   a frame smaller than the box on one side sits in the middle of it there (the camera stands outside the frame, half the gap) */
function geometry(frame, box, { cover, rf0 }) {
  const vw = cover ? box[0] : rf0 ? Math.min(box[0], frame[2]) : frame[2], vh = cover ? box[1] : rf0 ? Math.min(box[1], frame[3]) : frame[3];
  const camMin = [0, 0], camMax = [Math.max(0, frame[2] - vw), Math.max(0, frame[3] - vh)];
  if (cover) { if (frame[2] <= vw) camMin[0] = camMax[0] = (frame[2] - vw) / 2; if (frame[3] <= vh) camMin[1] = camMax[1] = (frame[3] - vh) / 2; }
  return { vw, vh, camMin, camMax };
}
/* The camera, worked out without painting: the whole house fitted, or one room filling the box with the rest of the house past
   its edges. S is the drawing's scale, frame the house's frame at S, vw and vh the part shown, cam that part's corner in the frame,
   and at(x, y, z) a world point on the canvas. Used by openScene, and by a reframe to move the old picture toward the new one.
   Options: cover (plans/world-town.md: a window) makes the place fill the box, at the scale where its shorter side meets the box,
   at most maxS (pixels a unit; S_MAX when not given); a place smaller than the box is centered in it, never stretched, and the
   canvas is the box. The camera follows the walker wherever the place is larger than the box, at any width. scale fixes S (for
   a resize). dpr is the canvas's device pixels in a CSS pixel; by default backingRatio of the canvas. */
export function framing({ grid, step, view, box, camera, walker, dpr = null, cover = false, maxS = S_MAX, scale = null, place = null }) {
  /* the place's camera: its frame and its rooms' frames, and where a point falls; the quarters' by its step when none is given */
  const pl = place || { frame: (v, s) => houseFrame(step, v, s), roomFrames: (v, s, a) => roomFrames(step, v, s, a), project: (v, s) => project(step, v, s) };
  const wpos = walker || { x: (grid.rooms[0].x0 + grid.rooms[0].x1) / 2, y: (grid.rooms[0].y0 + grid.rooms[0].y1) / 2 };
  const camRoom = !camera || camera === "house" || !pl.roomFrames ? null : camera === "room" ? (squareAt(grid, wpos.x, wpos.y) || { room: grid.rooms[0].id }).room : camera;
  const f0 = pl.frame(view, BAKE_S);
  let fit = Math.min(box[0] / f0[2], box[1] / f0[3]);
  const rf0 = camRoom && pl.roomFrames(view, BAKE_S, box[0] / box[1])[camRoom];
  if (cover) {
    /* a place that meets the old cap is shown as before (its shorter side meets the box, the camera follows); a smaller one is
       drawn larger, up to S_COVER, so that it fills about 85 percent of the window (all of the width on a phone) */
    const tg = rf0 || f0, tw = box[0] / tg[2], th = box[1] / tg[3];
    const cap = (maxS || S_MAX) * (rf0 ? ROOM_ZOOM : 1) / BAKE_S, fill = Math.min(tw, th) * (box[0] < 600 ? 1 : COVER_FILL);
    fit = Math.min(Math.max(tw, th), Math.max(cap, Math.min(fill, S_COVER / BAKE_S)));
  } else if (rf0) fit = Math.max(fit, Math.min(box[0] / rf0[2], box[1] / rf0[3], S_MAX / BAKE_S));
  const S = scale || Math.round(BAKE_S * fit * 100) / 100, frame = pl.frame(view, S);
  const { vw, vh, camMin, camMax } = geometry(frame, box, { cover, rf0 });
  const ratio = dpr == null ? backingRatio([vw, vh]) : dpr;
  const cam = [camMin[0], camMin[1]];
  const clampCam = (x, y) => [Math.max(camMin[0], Math.min(camMax[0], Math.round(x * ratio) / ratio)), Math.max(camMin[1], Math.min(camMax[1], Math.round(y * ratio) / ratio))];
  const pj = pl.project(view, S);
  if (rf0) { const rf = pl.roomFrames(view, S, box[0] / box[1])[camRoom]; [cam[0], cam[1]] = clampCam(rf[0] - frame[0] + (rf[2] - vw) / 2, rf[1] - frame[1] + (rf[3] - vh) / 2); }
  else if (cover) { const p = pj(wpos.x, wpos.y, 0.6); [cam[0], cam[1]] = clampCam(p[0] - frame[0] - vw / 2, p[1] - frame[1] - vh / 2); }
  const follows = cover ? camMax[0] > camMin[0] || camMax[1] > camMin[1] : !!rf0;
  return { rf0, S, frame, vw, vh, cam, camMin, camMax, dpr: ratio, follows, cover, at: (x, y, z = 0) => { const p = pj(x, y, z); return [p[0] - frame[0] - cam[0], p[1] - frame[1] - cam[1]]; } };
}

export async function openScene(o) {
  const t = { start: now(), drawMs: 0, draws: 0 };
  const { tokens, base = "/assets/world/baked/", kind = "field", step = 5, view = 0, layout = [], box, lazy = true } = o;
  let canvas = null, ctx = null, bd = null; // the canvas and its context, once mounted; the backdrop: { W, H, bands, x0, y0, cw, ch } in frame coordinates
  let mode = o.mode === "dark" ? "dark" : "light", time = o.time || "day";
  const early0 = o.early;
  const cat = await (early0 ? early0.catalog : (o.catalog || getJson(`${base}catalog.json`)));
  const baked = (id) => cat.things[id] && !cat.things[id].page;
  const ids = [...new Set(layout.map((e) => e.id))].filter(baked);
  const early = early0 || (o.placeFile ? { catalog: cat, shell: Promise.resolve(o.placeFile), things: new Map(ids.map((id) => [id, getViews(`${base}things/${id}.txt`)])), gorilla: getJson(`${base}gorilla.json`) } : fetchBaked(base, { kind, step, ids, catalog: cat }));
  t.catalog = now() - t.start;
  /* a place of the town, drawn from its own file: its fixtures are painted by region (regionWalls) */
  const regional = !!o.placeFile;
  const where = o.place || quartersPlace(cat, step), grid = where.grid, { W, D } = where.origin;
  const wpos = o.walker || { x: (grid.rooms[0].x0 + grid.rooms[0].x1) / 2, y: (grid.rooms[0].y0 + grid.rooms[0].y1) / 2 };
  const cover = !!o.cover, maxS = o.maxS || S_MAX, cameraOpt = o.camera;
  const fr = framing({ grid, step, view, box, camera: cameraOpt, walker: wpos, dpr: o.dpr ?? null, cover, maxS, scale: o.scale || null, place: where });
  const { rf0, S, frame } = fr, k = S / BAKE_S, cam = fr.cam.slice();
  /* the part shown, which resize() changes; dpr is the pictures' device pixels in a CSS pixel and cr the canvas's (the same until a resize) */
  let vw = fr.vw, vh = fr.vh, camMin = fr.camMin, camMax = fr.camMax, follows = fr.follows, cr = fr.dpr;
  const dpr = fr.dpr;
  const pj = where.project(view, S), unpj = where.unproject(view, S);
  const at = (x, y, z = 0) => { const p = pj(x, y, z); return [p[0] - frame[0], p[1] - frame[1]]; };
  const streaks = S >= STREAK_S;
  const clampCam = (x, y) => [Math.max(camMin[0], Math.min(camMax[0], Math.round(x * cr) / cr)), Math.max(camMin[1], Math.min(camMax[1], Math.round(y * cr) / cr))];
  /* the canvas is sized, and its context made, when it is shown; a scene with no canvas draws nothing and holds no backdrop */
  function mount(cv) {
    canvas = cv || null; bd = null;
    if (!canvas) { ctx = null; return; }
    canvas.width = Math.round(vw * cr); canvas.height = Math.round(vh * cr);
    canvas.style.width = `${vw}px`; canvas.style.height = `${vh}px`;
    ctx = canvas.getContext("2d");
  }
  mount(o.canvas);

  /* ---- the colors: the art's tokens as the page has them, the sky, and the night tones a light theme wears after dusk ---- */
  let cs = null, colorCache = new Map(), sinkT = 0;
  function setTokens() {
    const tn = timeName(time), sky = skyAt(dateOf(time));
    sinkT = o.vars || mode === "dark" ? 0 : tn === "night" ? 1 : tn === "dusk" ? 0.5 : 0;
    const sink = o.vars ? Object.entries(o.vars(mode, tn) || {}).map(([n, v]) => `--${n}:${v}`).join(";") : sinkT ? cat.roomTokens.map((n) => `--${n}:${mixTone(cat.tones.light[n], cat.tones.dark[n], sinkT)}`).join(";") : "";
    const local = Object.entries(cat.vars[mode] || {}).map(([n, v]) => `--${n}:${v}`).join(";");
    tokens.setAttribute("style", [`--hs-sky-top:${sky.top};--hs-sky-bot:${sky.low}`, sink, local].filter(Boolean).join(";"));
    cs = getComputedStyle(tokens); colorCache = new Map(); clearGradients();
  }
  const VAR = /var\(--([a-zA-Z0-9_-]+)\s*(?:,\s*([^()]*))?\)/g;
  const color = (c) => {
    if (c == null) return null;
    let v = colorCache.get(c);
    if (v !== undefined) return v;
    v = c;
    for (let n = 0; n < 6 && v.includes("var("); n++) v = v.replace(VAR, (m, name, fb) => cs.getPropertyValue(`--${name}`).trim() || (fb != null ? fb.trim() : ""));
    if (!v || v.includes("var(")) v = null;
    colorCache.set(c, v);
    return v;
  };
  /* the wallpaper's and flooring's own colors sink with the room's at dusk and night (house.js sunk) */
  const tileColor = (c) => { const m = /^var\(--([a-zA-Z0-9_-]+)\)$/.exec(c || ""); return sinkT && m && cat.tones.light[m[1]] ? mixTone(cat.tones.light[m[1]], cat.tones.dark[m[1]], sinkT) : color(c); };
  setTokens();

  /* ---- where each thing stands, and its picture's file ---- */
  const files = new Map();
  for (const [id, p] of early.things || []) files.set(id, p);
  const fileOf = (id) => { if (!files.has(id)) files.set(id, getViews(`${base}things/${id}.txt`)); return files.get(id); };
  for (const id of ids) fileOf(id);
  /* the items: one for each entry of the layout, where it stands. A thing on the desk stands on its top and turns with it
     (layout.js spotOf). */
  const itemsOf = (list) => {
    const out = [], deskE = list.find((e) => e.id === "hero-desk" && !e.desk && !e.wall) || null;
    for (const e of list) {
      const th = cat.things[e.id];
      if (!th || (e.desk && !deskE) || !shownIn(e, view, grid)) continue;
      const spot = spotOf(cat, grid, e, deskE), room = e.desk ? deskE.room : e.room;
      out.push({ key: e.key ?? e.id, id: e.id, r: spot.r, room, x: spot.x, y: spot.y, z: spot.z, bb: spot.bb, under: !!th.under, page: !!th.page, state: !!th.state && !!o.pictures, sprite: null });
    }
    for (const x of o.extras || []) out.push({ key: x.key, id: x.id, r: 0, room: (squareAt(grid, x.x, x.y) || {}).room || null, x: x.x, y: x.y, z: x.z || 0, bb: x.bb, under: !!x.under, page: true, state: false, extra: true, sprite: null });
    return out;
  };
  let items = itemsOf(layout), relayoutGen = 0;
  const walker = { key: "walker", id: "gorilla", r: 0, x: wpos.x, y: wpos.y, z: 0, sprite: null, gait: createGait() };
  /* the way the gorilla heads in the plan (walker.js facing), shown as this view sees it, so a turn keeps where it looks */
  const head = (f) => { if (f && (f[0] || f[1])) walker.gait.facing = facingOf(f, view, walker.gait.facing); };
  head(wpos.facing);
  /* the gorilla's pictures, in the theme's ink and paper (made again for a new theme) */
  let gorilla = null;
  const gorillaData = early.gorilla || getJson(`${base}gorilla.json`);
  /* the standing pose first, for the first paint; the others when the page is idle (until then the gorilla stands) */
  const makeG = async (poses = null, facings = null) => {
    const root = getComputedStyle(tokens), ink = root.getPropertyValue("--fg-0").trim() || "#111", paper = root.getPropertyValue("--bg-0").trim() || "#fff";
    const out = poses ? gorilla || {} : {};
    await makeGorilla(await gorillaData, { S, dpr, ink, paper, band: o.band, poses, facings, out });
    gorilla = out;
  };
  /* the one picture shown first: standing, in the heading it starts in */
  const gorillaReady = makeG(["idle"], [walker.gait.facing]);
  /* it is awaited only before the first draw (below); a failure meanwhile is not reported as unhandled, and still stops the scene there */
  gorillaReady.catch(() => {});
  /* until every picture is made, the standing one it has stands in */
  const dress = () => { const g = walker.gait, p = gorilla && (gorilla[g.pose] || gorilla.idle); walker.sprite = p ? p[g.facing] || gorilla.idle[g.facing] || Object.values(gorilla.idle)[0] : null; };
  const walkerRoom = () => { const s = squareAt(grid, walker.x, walker.y); return s ? s.room : null; };
  const firstRoom = walkerRoom();
  const first = (it) => !lazy || it.room === firstRoom;

  /* ---- the pictures: one for each thing and facing, painted onto sheets ---- */
  const pics = new Map(), loaded = new Map();
  let shell = null, walls = [], shellLog = null, patterns = null, boxes = null;
  /* a light is lit from dusk to dawn (catalog lit: its file's second four views) */
  const litNow = (id) => !!(cat.things[id] && cat.things[id].lit) && timeName(time) !== "day";
  const picOf = (id, r) => {
    const on = litNow(id), key = `${id}|${r}${on ? "|on" : ""}`;
    let e = pics.get(key);
    if (!e) {
      const f = loaded.get(id) && loaded.get(id).view(view + (on ? 4 : 0)), p = f && f.p[r];
      if (!p) return null;
      const b = decode(p, f.t, { k, weights: cat.weights, ns: "t:" });
      e = { key, b, ox: b.vx, oy: b.vy, flat: !!p.f, bmp: null, src: null };
      pics.set(key, e);
    }
    return e;
  };
  const optsOf = () => ({ color, dpr, streaks, patterns, boxes });
  /* Paint a list of pictures onto sheets, each made one bitmap: one flush for each. A sheet holds at most SHEET_PIXELS, as the
     backdrop's bands do: in a software canvas a bitmap much larger than that is copied whole inside each call that draws from it,
     so one sheet of a large place's fixtures (the green's buildings and trees) cost a frame 25 ms; sheets of 8 MB do not. And a
     frame that draws from more than about 36 MB of bitmaps in all (each counted whole, however little of it is drawn) is
     painted at once inside the frame, 26 ms on the gate's slowed browser (measured December 11, 2026), so a place's sheets
     hold a quarter of a million pixels, and a frame draws from little more than what it shows. The quarters keep one sheet, as
     measured for them. */
  const SHEET_PIXELS = 250000;
  /* the painting of a list of pictures, a picture at a step: paintSheet runs it whole; paintSliced stops whenever SLICE_MS of it
     have run (breathe): a scene drawn ahead waits at its pause, and the scene shown only lets the page draw its frames. Painted
     whole, a view's other pictures took one task of 130 to 320 ms at 1280 by 900 on the gate's slowed browser, and a walk begun
     then waited for it (measured December 11, 2026). */
  const SLICE_MS = 8, slicedSheets = !!(o.pause || o.sliced);
  function paintSheet(list) { for (const step of sheetSteps(list)) void step; }
  /* wait (a scene drawn ahead: its pause), or let the page draw a frame between slices (the scene shown): the next slice runs after
     the next frame, since a timer alone let several slices run before the browser drew one */
  const breathe = () => (o.pause ? o.pause() : new Promise((go) => requestAnimationFrame(() => setTimeout(go, 0))));
  async function paintSliced(list) {
    let t0 = now();
    for (const step of sheetSteps(list)) { void step; if (now() - t0 > SLICE_MS) { await breathe(); t0 = now(); } }
  }
  function* sheetSteps(list) {
    if (!list.length) return;
    const PAD = Math.ceil(2 * dpr), MAXW = 2048; // whole pixels: a picture cut from a fractional place is drawn the slow way
    const sorted = [...list].sort((p, q) => q.b.h - p.b.h), sheets = [];
    let x = 0, y = 0, rowH = 0, aw = 0, cur = [];
    const close = () => { if (cur.length) sheets.push({ list: cur, w: Math.max(1, aw), h: Math.max(1, y + rowH) }); cur = []; x = 0; y = 0; rowH = 0; aw = 0; };
    for (const e of sorted) {
      const w = Math.ceil(e.b.w * dpr) + PAD, h = Math.ceil(e.b.h * dpr) + PAD;
      if (x + w > MAXW && x > 0) { x = 0; y += rowH; rowH = 0; }
      /* a tile of a larger picture keeps a sheet of its own, so a frame never draws from a sheet it shares */
      if (regional && cur.length && (e.crop || cur[cur.length - 1].crop || Math.max(aw, x + w) * (y + Math.max(rowH, h)) > SHEET_PIXELS)) close();
      /* a scene painted in slices keeps its sheets to the same size: the browser draws a sheet's whole painting when the sheet is
         made, and one sheet of a room's walls and things took one task of 110 to 210 ms at 1280 by 900 (measured December 11, 2026) */
      else if (slicedSheets && cur.length && Math.max(aw, x + w) * (y + Math.max(rowH, h)) > SHEET_PIXELS) close();
      e.src = [x, y, w - PAD, h - PAD]; x += w; rowH = Math.max(rowH, h); aw = Math.max(aw, x);
      cur.push(e);
    }
    close();
    for (const sh of sheets) {
      const c = new OffscreenCanvas(sh.w, sh.h), cx = c.getContext("2d");
      for (const e of sh.list) {
        /* a tile of a larger picture is cut from the whole, painted once */
        if (e.cut) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(e.cut(), Math.round(e.crop[0] * dpr), Math.round(e.crop[1] * dpr), e.src[2], e.src[3], e.src[0], e.src[1], e.src[2], e.src[3]); }
        else paint(e.b, { ...optsOf(), into: { canvas: c, x: cx, dx: e.src[0], dy: e.src[1] } });
        yield;
      }
      const bmp = c.transferToImageBitmap();
      for (const e of sh.list) { if (e.bmp && e.bmp !== bmp) e.old = e.bmp; e.bmp = bmp; }
      yield;
    }
    for (const e of list) if (e.uncut) e.uncut();
  }
  /* The shell's painting is recorded once, as the calls paint() makes on its context, and replayed onto the backdrop each time
     the backdrop is made again: the recording holds no pixels. A shell with a rim (paint.js: it paints on layers of its own,
     which a recording cannot hold) is painted afresh each time instead; none of the bake's has one. */
  function recorder() {
    const scratch = new OffscreenCanvas(1, 1).getContext("2d"), log = [], make = new Set(["createLinearGradient", "createRadialGradient", "createPattern"]);
    const x = new Proxy(scratch, {
      get(tg, p) { if (make.has(p)) return (...a) => tg[p](...a); return (...a) => { log.push([p, a]); }; },
      set(tg, p, v) { log.push(["=", [p, v]]); return true; },
    });
    return { x, log };
  }
  /* the recording on a context, as if the page's corner were at (ox, oy) device pixels, and a device pixel were share s of a recorded one */
  function replay(log, x, ox, oy, s = 1) {
    x.save();
    for (const [p, a] of log) {
      if (p === "=") x[a[0]] = a[1];
      else if (p === "setTransform") x.setTransform(a[0] * s, a[1] * s, a[2] * s, a[3] * s, (a[4] - ox) * s, (a[5] - oy) * s);
      else x[p](...a);
    }
    x.restore();
  }
  const shellDx = () => (shell.b.vx - frame[0]) * dpr, shellDy = () => (shell.b.vy - frame[1]) * dpr;
  function paintShell() {
    patterns = patternsOf(shell, { color: tileColor, k, dpr });
    boxes = new Map([["hsky", shell.sky.map((v) => color(v) || "#cfe6ee")]]);
    const b = shell.b;
    t.shellRim = b.out.some((e) => e.kind === "open" && e.rim);
    if (t.shellRim) shellLog = null;
    else { const r = recorder(); paint(b, { ...optsOf(), into: { canvas: null, x: r.x, dx: shellDx(), dy: shellDy() } }); shellLog = r.log; t.shellOps = r.log.length; }
    bd = null;
  }
  /* a thing's picture is drawn from its corner; the gorilla's from its ground point, under its middle */
  const place = (it) => { const s = it.sprite, [px, py] = at(it.x, it.y, it.z); it.sx = px + s.ox; it.sy = py + s.oy; };

  /* ---- the order of drawing, and the two layers about the walker ---- */
  let ordered = [], grounds = [], split = null;
  const rb = (bb) => rbb({ bb }, view, W, D);
  function reorder() {
    const shown = items.filter((it) => it.sprite && it.sprite.bmp);
    grounds = shown.filter((it) => it.under || it.sprite.flat);
    const stand = shown.filter((it) => !(it.under || it.sprite.flat)).concat(regional ? walls.filter((w) => w.sprite.bmp) : walls);
    ordered = depthOrder(stand, view, W, D).map((i) => stand[i]);
  }
  /* the gorilla's box for the order of drawing: its square, and up to its shoulders' height and a little more (gorilla.json
     sizes it so its shoulders stand at about 0.7) */
  const walkerBb = () => [walker.x - 0.25, walker.y - 0.25, 0, walker.x + 0.25, walker.y + 0.25, 1.2];
  const srcOf = (s) => s.src || [0, 0, s.bmp.width, s.bmp.height];
  /* Pictures are drawn in device pixels, whole ones, never scaled but by a resize: a picture at a fractional place or size takes
     the canvas's slow path (bilinear), and a ratio such as 1.8 makes every size a fraction. */
  const dsize = (n) => (cr === dpr ? n : Math.round((n * cr) / dpr));
  const dx = (it) => Math.round((it.sx - cam[0]) * cr), dy = (it) => Math.round((it.sy - cam[1]) * cr);
  const blit = (x, it) => { const s = it.sprite, r = srcOf(s); x.drawImage(s.bmp, r[0], r[1], r[2], r[3], dx(it), dy(it), dsize(r[2]), dsize(r[3])); };
  /* ---- what moves (plans/world.md, part 3): a flame flickers, a thing hung on a wall or a window sways. Such a thing is kept
     out of the two layers and painted each frame in its place in the order, before the walker or after it; with reduced
     motion it is painted still, in the layers, like any other. ---- */
  const stillOnly = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* a flame flickers only while it burns: a light or the stove from dusk to dawn */
  const moves = (it) => { const th = cat.things[it.id]; return !stillOnly && !!(it.sprite && it.sprite.bmp && th && th.motion) && !(th.motion === "flicker" && th.lit && !litNow(it.id)); };
  let animT = 0;
  function blitMoving(x, it) {
    const s = it.sprite, r = srcOf(s), w = dsize(r[2]), h = dsize(r[3]), ph = (it.key.length * 1.7 + it.x * 3.1) % 6.28;
    if (cat.things[it.id].motion === "sway") {
      const ox = dx(it) + w / 2, oy = dy(it), a = 0.035 * Math.sin(animT * 2.6 + ph);
      x.save(); x.translate(ox, oy); x.rotate(a); x.translate(-ox, -oy); blit(x, it); x.restore();
      return;
    }
    blit(x, it);
    /* the flame's light: a warm glow where the flame burns (the catalog's flame, by facing), brighter and dimmer by turns */
    const fl = (cat.things[it.id].flame || [])[it.r], fp = fl ? at(it.x + fl[0], it.y + fl[1], it.z + fl[2]) : null;
    const f = 0.5 + 0.25 * Math.sin(animT * 9.1 + ph) + 0.15 * Math.sin(animT * 23.7 + ph * 2), rr = Math.max(6 * cr, w * 0.42);
    const cx = fp ? Math.round((fp[0] - cam[0]) * cr) : dx(it) + w / 2, cy = fp ? Math.round((fp[1] - cam[1]) * cr) : dy(it) + h * 0.12;
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr);
    g.addColorStop(0, `rgba(255, 196, 90, ${(0.45 * f).toFixed(3)})`); g.addColorStop(1, "rgba(255, 196, 90, 0)");
    x.fillStyle = g; x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
  }
  function splitAround(force = false) {
    const wb = rb(walkerBb());
    let pos = 0, minFront = Infinity;
    for (let n = 0; n < ordered.length; n++) {
      const b = rb(ordered[n].bb);
      if (!screenOverlap(b, wb)) continue;
      if (sep(b, wb) && !sep(wb, b)) pos = Math.max(pos, n + 1);
      if (sep(wb, b) && !sep(b, wb)) minFront = Math.min(minFront, n);
    }
    let back, front, sig;
    if (minFront < pos) { // the walker cannot go between two neighbors in this order: order everything again with it
      const all = [...ordered, { key: "walker", bb: walkerBb() }], ord = depthOrder(all, view, W, D).map((i) => all[i]), w = ord.findIndex((x) => x.key === "walker");
      back = ord.slice(0, w); front = ord.slice(w + 1); sig = "f" + back.map((x) => x.key).join();
    } else { back = ordered.slice(0, pos); front = ordered.slice(pos); sig = "p" + pos; }
    if (!force && split && split.sig === sig) return false;
    split = { sig, back, front, backMoving: back.filter(moves), frontMoving: front.filter(moves) };
    t.splits = (t.splits || 0) + 1;
    return true;
  }
  /* the squares under a thing carried, free or taken, drawn over the room (setMarks) */
  let marks = null;
  /* While a thing is held under the pointer (release 399), the marks are drawn on a layer of their own over the canvas, the page's
     (marksOn): a new square repaints that layer alone, and the room under it is not drawn again. */
  let mlayer = null, mcam = null;
  function drawMarks(x = ctx) {
    if (!marks) return;
    x.save(); x.setTransform(cr, 0, 0, cr, -cam[0] * cr, -cam[1] * cr);
    for (const m of marks.cells) {
      const c = [[m[0], m[1]], [m[2], m[1]], [m[2], m[3]], [m[0], m[3]]].map(([px, py]) => at(px, py, marks.z));
      x.beginPath(); x.moveTo(c[0][0], c[0][1]); for (const q of c.slice(1)) x.lineTo(q[0], q[1]); x.closePath();
      x.fillStyle = marks.ok ? "rgba(46, 160, 90, 0.35)" : "rgba(200, 55, 45, 0.35)"; x.fill();
      x.lineWidth = 1.5; x.strokeStyle = marks.ok ? "rgba(30, 110, 60, 0.9)" : "rgba(150, 35, 30, 0.9)"; x.stroke();
    }
    x.restore();
  }
  /* the part of the layer the marks were last drawn in (device pixels), so a new square clears that much and no more */
  let mbox = null;
  const marksBox = () => {
    if (!marks || !marks.cells.length) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const m of marks.cells) for (const [px, py] of [[m[0], m[1]], [m[2], m[1]], [m[2], m[3]], [m[0], m[3]]]) {
      const q = at(px, py, marks.z); x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const pad = 3;
    return [Math.floor((x0 - cam[0]) * cr) - pad, Math.floor((y0 - cam[1]) * cr) - pad, Math.ceil((x1 - x0) * cr) + 2 * pad + 1, Math.ceil((y1 - y0) * cr) + 2 * pad + 1];
  };
  function paintLayer() {
    if (!mlayer) return;
    const t0 = now(), w = canvas ? canvas.width : 0, h = canvas ? canvas.height : 0;
    const x = mlayer.getContext("2d");
    x.setTransform(1, 0, 0, 1, 0, 0);
    if (mlayer.width !== w || mlayer.height !== h) { mlayer.width = w; mlayer.height = h; }
    else if (!mcam || mcam[0] !== cam[0] || mcam[1] !== cam[1] || !mbox) x.clearRect(0, 0, w, h);
    else x.clearRect(...mbox);
    drawMarks(x);
    mbox = marksBox();
    mcam = cam.slice();
    t.marksMs = (t.marksMs || 0) + now() - t0; t.marksPaints = (t.marksPaints || 0) + 1;
  }
  /* ---- the backdrop: the shell, in a bitmap of the viewport and a quarter more on each side where the camera can move (all of it
     where it cannot), made again only when the camera leaves it or the shell is painted again ---- */
  const inView = (it) => { const q = srcOf(it.sprite), w = q[2] / dpr, h = q[3] / dpr; return it.sx < cam[0] + vw && it.sx + w > cam[0] && it.sy < cam[1] + vh && it.sy + h > cam[1]; };
  function backdropFor() {
    const wide = [0, 1].map((a) => camMax[a] > camMin[a]), size = [vw, vh], fs = [frame[2], frame[3]];
    const cw = [0, 1].map((a) => (wide[a] ? Math.min(fs[a], Math.round(size[a] * (1 + 2 * (regional ? PLACE_MARGIN : MARGIN)) * cr) / cr) : size[a]));
    const x0 = [0, 1].map((a) => (wide[a] ? Math.round(Math.max(0, Math.min(fs[a] - cw[a], cam[a] - (cw[a] - size[a]) / 2)) * cr) / cr : cam[a]));
    return { cw: cw[0], ch: cw[1], x0: x0[0], y0: x0[1] };
  }
  /* The backdrop is kept in bands, each of at most BAND_PIXELS: in a software canvas (this container's browser has no graphics
     card) a bitmap of more than about 16 MB drawn from is copied whole inside the call that draws it, so one frame's backdrop
     would cost the frame as much as drawing it again. Bands of 8 MB do not. */
  const BAND_PIXELS = 2000000;
  /* bands for a scene painted in slices (o.sliced): each band's first drawing is a slice of its own. Measured December 11, 2026
     at 1280 by 977: one band took 76 to 80 ms to draw first, five bands 14 to 54 ms each and 61 to 97 ms in all. */
  const bandPixels = o.sliced ? 300000 : BAND_PIXELS;
  function paintBackdrop() {
    const t0 = now(), g = backdropFor(), W = Math.max(1, Math.round(g.cw * cr)), H = Math.max(1, Math.round(g.ch * cr));
    if (!bd || bd.W !== W || bd.H !== H) {
      const rows = Math.max(64, Math.floor(bandPixels / W)), bands = [];
      for (let y = 0; y < H; y += rows) { const c = new OffscreenCanvas(W, Math.min(rows, H - y)); bands.push({ c, x: c.getContext("2d"), y }); }
      bd = { W, H, bands };
    }
    Object.assign(bd, g);
    for (const bn of bd.bands) {
      const x = bn.x;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, bn.c.width, bn.c.height);
      if (shellLog) replay(shellLog, x, bd.x0 * dpr, bd.y0 * dpr + (bn.y * dpr) / cr, cr / dpr);
      else paint(shell.b, { ...optsOf(), dpr: cr, into: { canvas: bn.c, x, dx: (shell.b.vx - frame[0] - bd.x0) * cr, dy: (shell.b.vy - frame[1] - bd.y0) * cr - bn.y } });
    }
    t.backdropPaints = (t.backdropPaints || 0) + 1; (t.backdropMs ||= []).push(now() - t0);
  }
  /* A place's fixtures are painted for the region the backdrop covers, and a sheet whose pictures all lie a viewport or more
     beyond it is let go (plans/world-town.md, "Drawing speed": only pictures on the screen are drawn, and no layer is the size of
     the place). Measured on December 9, 2026: the green's 46 fixtures painted whole held 72 MB at 1440 by 900, past the size at
     which this container's software canvas rasterizes every bitmap inside the call that draws from it, and a frame cost 17 ms.
     Returns whether the pictures shown changed. */
  function regionWalls(view0 = false) {
    if (!bd) return false;
    /* the first paint: what stands about the gorilla, the middle half of the screen, as the quarters paint the walker's room
       first; the rest of the region follows while the page is idle */
    const r = view0 ? [cam[0] + vw / 4, cam[1] + vh / 4, cam[0] + (3 * vw) / 4, cam[1] + (3 * vh) / 4] : [bd.x0, bd.y0, bd.x0 + bd.cw, bd.y0 + bd.ch], keep = [r[0] - vw, r[1] - vh, r[2] + vw, r[3] + vh];
    const hit = (w, q) => w.sx < q[2] && w.sx + w.sprite.m.w > q[0] && w.sy < q[3] && w.sy + w.sprite.m.h > q[1];
    const bySheet = new Map();
    for (const w of walls) if (w.sprite.bmp) { if (!bySheet.has(w.sprite.bmp)) bySheet.set(w.sprite.bmp, []); bySheet.get(w.sprite.bmp).push(w); }
    let changed = false;
    /* your house's tiles are painted together, once, and kept: cutting a tile means painting the whole house first */
    for (const [bmp, list] of bySheet) if (list.every((w) => !hit(w, keep) && !w.sprite.cut)) { bmp.close(); for (const w of list) { w.sprite.bmp = null; masks.delete(w.sprite); } changed = true; }
    /* a fixture the page adds in tiles (your house) is painted after the first paint, with the rest, so the first paint stays
       as quick as the place's own */
    const cutNeeded = !view0 && walls.some((w) => w.sprite.cut && !w.sprite.bmp && hit(w, r));
    const need = walls.filter((w) => !w.sprite.bmp && (w.sprite.cut ? cutNeeded : hit(w, r))).map((w) => w.sprite);
    if (need.length) { paintSheet(need); changed = true; t.regionPaints = (t.regionPaints || 0) + 1; }
    return changed;
  }
  /* within a device pixel: the camera at the place's far edge can lie a fraction of a pixel past a backdrop rounded to whole
     pixels, which painted the backdrop again on every check (seven times before the green's first paint, from your lot's gate) */
  const stale = () => !bd || cam[0] < bd.x0 - 1 / cr || cam[1] < bd.y0 - 1 / cr || cam[0] + vw > bd.x0 + bd.cw + 1 / cr || cam[1] + vh > bd.y0 + bd.ch + 1 / cr;
  function drawBackdrop() {
    if (regional && stale()) { paintBackdrop(); if (regionWalls()) { reorder(); splitAround(true); } }
    if (stale()) paintBackdrop();
    const w = canvas.width, h = canvas.height;
    const sx = Math.max(0, Math.min(bd.W - w, Math.round((cam[0] - bd.x0) * cr))), sy = Math.max(0, Math.min(bd.H - h, Math.round((cam[1] - bd.y0) * cr)));
    /* each band whole, at an offset the canvas clips: a part of a bitmap is copied out before it is drawn (software canvas) */
    for (const bn of bd.bands) if (bn.y < sy + h && bn.y + bn.c.height > sy) ctx.drawImage(bn.c, -sx, bn.y - sy);
  }
  /* a frame: the backdrop at the camera, then what is on the screen, back to front, the gorilla between what is behind it and what
     is in front; what moves is drawn in the same pass */
  /* A frame is drawn once, however many things changed it: the page's frame moves the walker and then the camera, and each asks for a
     frame; the drawing is done when that turn of the page's code ends (a microtask), before the screen is next painted. */
  /* the alpha of each picture, made when first asked (alphaAt): for a press, and for whether the gorilla is covered */
  const masks = new WeakMap();
  /* The gorilla seen through what stands in front of it, drawn from a faint copy of its sheet made once at THROUGH: a draw at a lower globalAlpha makes this software canvas paint the whole frame at once, 29 ms on the gate's slowed
     browser beside your lot, where the lane runs by the fence (measured December 11, 2026). */
  const faint = new WeakMap();
  function blitFaint(x, it) {
    const s = it.sprite, r = srcOf(s);
    /* one faint copy of the gorilla's whole sheet of poses, so a walk draws from one bitmap that does not change */
    let f = faint.get(s.bmp);
    if (!f) { const c = new OffscreenCanvas(s.bmp.width, s.bmp.height), cx = c.getContext("2d"); cx.globalAlpha = THROUGH; cx.drawImage(s.bmp, 0, 0); f = c.transferToImageBitmap(); faint.set(s.bmp, f); }
    x.drawImage(f, r[0], r[1], r[2], r[3], dx(it), dy(it), dsize(r[2]), dsize(r[3]));
  }
  let dirty = false;
  /* the thing held under the pointer (hold): drawn by the page over the canvas, so the room leaves it out */
  let heldId = null;
  const redraw = () => { if (dirty || !ctx) return; dirty = true; queueMicrotask(() => { if (dirty) draw(); }); };
  function draw() {
    dirty = false;
    if (!ctx || !split) return;
    const t0 = now();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    /* with cover the canvas is transparent beyond the place: the page's own ground (its sky, as outside) shows there */
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBackdrop();
    const one = (it) => { if (it.id === heldId || !inView(it)) return; if (moves(it)) blitMoving(ctx, it); else blit(ctx, it); };
    for (const it of grounds) if (it.id !== heldId && inView(it)) blit(ctx, it);
    for (const it of split.back) one(it);
    dress();
    if (walker.sprite) {
      place(walker); blit(ctx, walker);
      for (const it of split.front) one(it);
      /* what stands in front of the gorilla lets it show through, faintly, so it is never lost behind a wall or a wardrobe */
      const r = srcOf(walker.sprite), wx0 = walker.sx, wy0 = walker.sy, wx1 = wx0 + r[2] / dpr, wy1 = wy0 + r[3] / dpr;
      if (!mlayer) drawMarks();
      /* In a place of the town a picture's box can be far larger than what it draws (your house on its lot spans much of the
         green, sky and all), and the gorilla drawn faintly costs a software canvas a frame of 30 ms or more, so there it counts
         as hidden only where a picture's own pixels cover one of nine points across the gorilla. */
      const covers = (it, q) => {
        if (!regional) return true;
        for (const u of [0.25, 0.5, 0.75]) for (const v of [0.2, 0.5, 0.8]) { const px = wx0 + (wx1 - wx0) * u, py = wy0 + (wy1 - wy0) * v; if (px >= it.sx && py >= it.sy && px < it.sx + q[2] / dpr && py < it.sy + q[3] / dpr && alphaAt(it.sprite, px - it.sx, py - it.sy) > 120) return true; }
        return false;
      };
      const hidden = split.front.some((it) => { const s = it.sprite, q = s && s.bmp ? srcOf(s) : null; return q && it.sx < wx1 && it.sx + q[2] / dpr > wx0 && it.sy < wy1 && it.sy + q[3] / dpr > wy0 && covers(it, q); });
      if (hidden) blitFaint(ctx, walker);
    } else for (const it of split.front) one(it);
    /* the camera moved under the layer of marks: it moves with it */
    if (mlayer && (!mcam || mcam[0] !== cam[0] || mcam[1] !== cam[1])) paintLayer();
    t.drawMs += now() - t0; t.draws++;
  }

  /* ---- the first paint: the shell, its front walls, the walker's room ---- */
  const firstIds = [...new Set(items.filter(first).map((it) => it.id))];
  /* the gorilla's first picture is waited for only before the first draw: the shell and the sheets are painted while it loads.
     Waited for with the files, as it was, it left the page idle for 60 to 80 ms of the first paint at 1280 by 900 on the gate's
     slowed browser (measured December 11, 2026) */
  const [shAll] = await Promise.all([early.shell, ...firstIds.map(async (id) => loaded.set(id, await files.get(id)))]);
  if (o.pause) await o.pause();
  const sh = shAll.view(view);
  t.fetched = now() - t.start;
  /* a place's ground lit from dusk (the lamps' pools), where it has one */
  const shellOf = () => ({ ...sh, b: decode(sh.shellOn && timeName(time) !== "day" ? sh.shellOn : sh.shell, sh.t, { k, weights: cat.weights, ns: "s:" }) });
  shell = shellOf();
  paintShell();
  /* a wall, or a place's fixture; a fixture with a lit drawing (on) shows it from dusk to dawn */
  /* A fixture's list is decoded when it is first painted; its place and size come from its bounds alone (decode's own sums), so a
     place's fixtures off the screen cost nothing before the first frame. */
  /* A fixture the page adds (addWalls: your house on its lot, from houses/<kind>-<step>.txt) carries its own colors (t) and is
     moved by at, a point of the place its own origin stands on: its picture shifts by that point's place on the screen. */
  /* A fixture the page adds is cut into tiles of at most TILE points a side once painted, each its own picture with the
     fixture's box, so a frame draws from the tiles it shows and not the whole (the sheets' limit above): the Treetop village
     whole at 1440 by 900 was about 4 million pixels and cost a frame 22 ms. The tiles overlap by two points so no seam shows
     at a fractional ratio. */
  const TILE = 320;
  const wallsOf = () => [...sh.walls, ...(o.addWalls || [])].filter((wl) => !wl.only || (o.only && o.only.has(wl.only))).flatMap((wl, n) => {
    const p = wl.on && timeName(time) !== "day" ? wl.on : wl.p, [x0, y0, x1, y1] = p.b.map((v) => v / 10), pad = 3, r1 = (v) => Math.round(v * 10) / 10;
    const [mx, my] = wl.at ? pj(wl.at[0], wl.at[1], 0).map((v) => v / k) : [0, 0];
    const vx = r1((x0 + mx) * k - pad), vy = r1((y0 + my) * k - pad), tk = wl.t || sh.t;
    const W0 = Math.ceil((x1 - x0) * k + 2 * pad), H0 = Math.ceil((y1 - y0) * k + 2 * pad);
    let whole = null, raster = null;
    const full = () => whole || (whole = decode(p, tk, { k, weights: cat.weights, ns: wl.t ? `h:${wl.id}:` : "s:" }));
    /* the whole picture painted once, for its tiles to be cut from; let go once they are (paintSheet) */
    const cut = () => {
      if (!raster) { const b = full(), c = new OffscreenCanvas(Math.max(1, Math.ceil(b.w * dpr)), Math.max(1, Math.ceil(b.h * dpr))); paint(b, { ...optsOf(), into: { canvas: c, x: c.getContext("2d"), dx: 0, dy: 0 } }); raster = c; }
      return raster;
    };
    const uncut = () => { raster = null; };
    const nx = wl.at ? Math.ceil(W0 / TILE) : 1, ny = wl.at ? Math.ceil(H0 / TILE) : 1, tiled = nx * ny > 1, out = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const cx = tiled ? i * TILE : 0, cy = tiled ? j * TILE : 0, cw = tiled ? Math.min(TILE + 2, W0 - cx) : W0, ch = tiled ? Math.min(TILE + 2, H0 - cy) : H0;
      const sprite = { ox: 0, oy: 0, bmp: null, m: { w: cw, h: ch }, crop: tiled ? [cx, cy] : null, cut: tiled ? cut : null, uncut, _b: null, get b() { if (this._b) return this._b; const b = full(); return (this._b = tiled ? { ...b, vx: b.vx + cx, vy: b.vy + cy, w: cw, h: ch } : b); } };
      out.push({ key: `wall:${wl.id}:${n}${tiled ? `:${i},${j}` : ""}`, id: `wall:${wl.id}`, wall: true, bb: wl.bb, sprite, sx: vx + cx - frame[0], sy: vy + cy - frame[1] });
    }
    return out;
  });
  walls = wallsOf();
  const attach = (list) => { for (const it of list) if (!it.sprite && !it.page) it.sprite = picOf(it.id, it.r); };
  /* the pictures the page draws: made into bitmaps, kept by thing, facing and spot; null when there is none */
  const drawnPics = new Map();
  const pageKey = (it) => `${it.id}|${it.r}|${it.x},${it.y},${it.z}`;
  async function drawPage(list) {
    /* a thing drawn from the person's record (catalog state) is drawn here too, and keeps its baked picture when the page has
       none for it */
    const want = list.filter((it) => (it.page || it.state) && !it.drawn && o.pictures);
    /* a scene drawn ahead (o.pause) draws them one at a time, pausing after each */
    const one = async (it) => {
      const key = pageKey(it);
      let sp = drawnPics.get(key);
      if (sp === undefined) {
        sp = null;
        try {
          const pic = await o.pictures(it, { view, S, dpr, mode, grid, time });
          if (pic && pic.canvas) {
            const [px, py] = pj(it.x, it.y, it.z), bmp = pic.canvas.transferToImageBitmap ? pic.canvas.transferToImageBitmap() : await createImageBitmap(pic.canvas);
            sp = { bmp, src: [0, 0, bmp.width, bmp.height], ox: pic.left - px, oy: pic.top - py };
          } else if (pic) {
            const img = new Image();
            img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(pic.svg.replace(/ width="[\d.]+" height="[\d.]+"/, (m) => m.replace(/[\d.]+/g, (v) => String(Math.round(Number(v) * dpr * 10) / 10))))}`;
            await img.decode();
            const c = new OffscreenCanvas(Math.max(1, img.width), Math.max(1, img.height));
            c.getContext("2d").drawImage(img, 0, 0);
            const [px, py] = pj(it.x, it.y, it.z), bmp = c.transferToImageBitmap();
            sp = { bmp, src: [0, 0, bmp.width, bmp.height], ox: pic.left - px, oy: pic.top - py };
          }
        } catch { sp = null; }
        drawnPics.set(key, sp);
      }
      it.drawn = true;
      if (sp) it.sprite = sp;
    };
    if (o.pause) for (const it of want) { await one(it); await o.pause(); }
    else await Promise.all(want.map(one));
  }
  attach(items.filter(first));
  if (regional) { paintSheet([...new Set(items.filter((it) => it.sprite).map((it) => it.sprite))]); paintBackdrop(); regionWalls(true); }
  else { const all = [...new Set([...items.filter((it) => it.sprite).map((it) => it.sprite), ...walls.map((w) => w.sprite)])].filter(Boolean); if (o.pause || o.sliced) await paintSliced(all); else paintSheet(all); }
  for (const it of items) if (it.sprite) place(it);
  await gorillaReady;
  /* a scene painted in slices draws each band of its backdrop once, a band at a time, before its first frame: a canvas off the
     page draws a band's painting only when it is first drawn from */
  if (o.sliced && canvas && !regional) {
    paintBackdrop();
    const warm = new OffscreenCanvas(1, 1).getContext("2d");
    for (const bn of bd.bands) { await breathe(); warm.drawImage(bn.c, 0, 0, 1, 1, 0, 0, 1, 1); }
    await breathe();
  }
  reorder(); splitAround(true); draw();
  t.firstThings = items.filter((it) => it.sprite).length; t.things = items.length; t.walls = walls.length; t.S = S;
  t.built = now() - t.start;

  /* ---- the rest, while the page is idle ---- */
  const idle = (f) => (typeof requestIdleCallback === "function" ? requestIdleCallback(f, { timeout: 200 }) : setTimeout(f, 0));
  const drawnAll = items.every((it) => (it.sprite || (it.page && !o.pictures)) && !(o.pictures && (it.page || it.state))) ? Promise.resolve() : new Promise((ok, fail) => idle(async () => {
    try {
      await breathe();
      const rest = [...new Set(items.filter((it) => !it.sprite).map((it) => it.id))];
      await Promise.all(rest.map(async (id) => loaded.set(id, await files.get(id))));
      const before = new Set(pics.values());
      attach(items);
      /* painted in slices by every scene: the scene shown painted these whole after a reframe, one task of 130 to 320 ms that
         stalled the frames around it (measured December 11, 2026); none is drawn until all are, as before */
      await paintSliced([...pics.values()].filter((e) => !before.has(e)));
      /* the region painted whole, in one batch: the first paint's few sheets and the rest's, kept apart, cost each frame six times
         as much on the gate's browser (measured December 9, 2026) */
      if (regional) { for (const w of walls) if (w.sprite.bmp) { w.sprite.bmp.close(); w.sprite.bmp = null; masks.delete(w.sprite); } regionWalls(); }
      await drawPage(items);
      for (const it of items) if (it.sprite) place(it);
      reorder(); splitAround(true); draw();
      t.allDrawn = now() - t.start;
      ok();
    } catch (e) { fail(e); }
  }));
  /* then the gorilla's other poses */
  const done = drawnAll.then(() => new Promise((ok) => idle(ok))).then(() => makeG(["idle", "walk1", "walk2", "type", "carry"]));

  /* ---- a press: the floor square under it, and the thing whose own pixels are there, front to back ---- */
  function alphaAt(s, px, py) {
    let m = masks.get(s);
    if (!m) {
      /* only the alpha is kept, a quarter of the picture's bytes */
      const r = srcOf(s), c = new OffscreenCanvas(r[2], r[3]), x = c.getContext("2d", { willReadFrequently: true });
      x.drawImage(s.bmp, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
      const d = x.getImageData(0, 0, c.width, c.height).data, a = new Uint8Array(c.width * c.height);
      for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
      m = { width: c.width, height: c.height, a }; masks.set(s, m);
    }
    const ix = Math.floor(px * dpr), iy = Math.floor(py * dpr);
    return ix < 0 || iy < 0 || ix >= m.width || iy >= m.height ? 0 : m.a[iy * m.width + ix];
  }
  function hitAt(vx, vy) {
    const mx = vx + cam[0], my = vy + cam[1];
    const [wx, wy] = unpj(mx + frame[0], my + frame[1], 0), sq = squareAt(grid, wx, wy);
    const stack = [...split.front].reverse().concat([walker], [...split.back].reverse(), [...grounds].reverse());
    let hit = null;
    for (const it of stack) {
      const s = it.sprite;
      if (!s || !s.bmp || (heldId && it.id === heldId)) continue;
      const r = srcOf(s), w = r[2] / dpr, h = r[3] / dpr;
      if (mx < it.sx || my < it.sy || mx >= it.sx + w || my >= it.sy + h) continue;
      if (alphaAt(s, mx - it.sx, my - it.sy) > 120) { hit = it; break; }
    }
    return { square: sq, thing: hit && !hit.wall && hit !== walker ? { key: hit.key, id: hit.id, room: hit.room } : null, walker: hit === walker, wall: !!(hit && hit.wall), fixture: hit && hit.wall ? hit.id.slice(5) : null };
  }

  /* the bytes of the sheets held: each bitmap once (pictures, the walls', those the page drew, the gorilla's) */
  function sheetBytes() {
    const seen = new Set();
    const add = (b) => { if (b && b.width) seen.add(b); };
    for (const e of pics.values()) { add(e.bmp); add(e.old); }
    for (const w of walls) add(w.sprite.bmp);
    for (const sp of drawnPics.values()) if (sp) add(sp.bmp);
    for (const pose of Object.values(gorilla || {})) for (const sp of Object.values(pose)) add(sp.bmp);
    let n = 0;
    for (const b of seen) n += b.width * b.height * 4;
    return n;
  }

  return {
    t, S, frame, grid, catalog: cat, walker, done, view,
    /* the part shown, in CSS pixels (the canvas's size) */
    get size() { return [vw, vh]; },
    /* the walker moved: what is behind it and in front of it is sorted again only when that changed */
    moveWalker(x, y) { stepGait(walker.gait, x - walker.x, y - walker.y, view); walker.x = x; walker.y = y; const changed = splitAround(); redraw(); return changed; },
    /* the gorilla set where it stands now, with no step taken (a view drawn ahead, shown by a turn) */
    placeWalker(x, y, facing = null) { walker.x = x; walker.y = y; head(facing); splitAround(true); redraw(); },
    /* about how many bytes of pixels the scene holds: its canvas, its backdrop, and the sheets of pictures */
    get bytes() { return (canvas ? canvas.width * canvas.height * 4 : 0) + (bd ? bd.W * bd.H * 4 : 0) + sheetBytes(); },
    /* the sheets of pictures alone (a view drawn ahead holds only these) */
    get sheetBytes() { return sheetBytes(); },
    /* show the scene on a canvas (the room's own, the same one a view turned away from was on), or on none: the scene then holds
       its pictures and nothing else; with a canvas it is drawn at once */
    mount(cv, show = true) { mount(cv); if (show && cv && split) draw(); },
    unmount() { mount(null); },
    /* the box changed (a window resized): the part shown moves to the new size, the pictures kept, the backdrop made again where
       the camera now needs it. Only while the scale holds: when the box would call for a scale more than a seventh away (or any
       other with no cover), or a much finer pixel ratio is wanted, it does nothing and answers false, and the page opens the scene
       again behind the picture it holds, as a refit does. */
    resize(nb) {
      const ideal = framing({ grid, step, view, box: nb, camera: cameraOpt, walker: { x: walker.x, y: walker.y }, cover, maxS, place: where, scale: regional ? o.scale || null : null });
      if (!cover || Math.abs(ideal.S - S) > S / 7 || ideal.dpr - dpr > 0.25) return false;
      const g = geometry(frame, nb, { cover, rf0: ideal.rf0 }), cx = cam[0] + vw / 2, cy = cam[1] + vh / 2;
      vw = g.vw; vh = g.vh; camMin = g.camMin; camMax = g.camMax; follows = camMax[0] > camMin[0] || camMax[1] > camMin[1];
      cr = ideal.dpr;
      [cam[0], cam[1]] = clampCam(cx - vw / 2, cy - vh / 2);
      if (canvas) { const cv = canvas; mount(cv); }
      bd = null;
      if (ctx && split) draw();
      return true;
    },
    /* the gorilla stopped: it stands; or it sits to type at the desk */
    /* only when the pose changes: a gorilla standing with a thing held is already at rest, and the room is not drawn again for it
       on every frame (it was while anything in the room moved, release 399) */
    rest() { if (walker.gait.pose === (walker.gait.carrying ? "carry" : "idle")) return; restGait(walker.gait); redraw(); },
    sit() { sitGait(walker.gait); redraw(); },
    /* it carries a thing in Arrange, standing with its arms held out, or sets it down */
    carry(on) { if (walker.gait.carrying === !!on) return; carryGait(walker.gait, on); redraw(); },
    /* the screen point (CSS pixels on the canvas) of a world point */
    screenOf: (x, y, z = 0) => { const p = at(x, y, z); return [p[0] - cam[0], p[1] - cam[1]]; },
    /* the camera: whether it moves at all (a room fills the box), and a step toward the gorilla, dt seconds after the last.
       It glides, or with reduced motion jumps once the gorilla nears the box's edge. Returns whether it moved. */
    get follows() { return follows; },
    /* whether anything in the room moves, and a frame of it at t seconds (drawn only when there is) */
    get moving() { return !!split && (split.backMoving.length + split.frontMoving.length) > 0; },
    animate(tSec) { if (!split || !(split.backMoving.length + split.frontMoving.length)) return false; animT = tSec; redraw(); return true; },
    follow(dt, { reduced = false } = {}) {
      if (!follows) return false;
      const [px, py] = at(walker.x, walker.y, 0.6), want = clampCam(px - vw / 2, py - vh / 2);
      let next;
      if (reduced) {
        const ex = px - cam[0], ey = py - cam[1], mx = vw * 0.2, my = vh * 0.2;
        next = ex < mx || ex > vw - mx || ey < my || ey > vh - my ? want : cam;
      } else {
        const a = 1 - Math.exp(-dt * FOLLOW);
        next = clampCam(cam[0] + (want[0] - cam[0]) * a, cam[1] + (want[1] - cam[1]) * a);
      }
      if (next[0] === cam[0] && next[1] === cam[1]) return false;
      cam[0] = next[0]; cam[1] = next[1];
      redraw();
      return true;
    },
    camera: () => cam.slice(),
    /* the layout changed (a thing picked up, carried, turned or set down): the items again, each picture painted once */
    async relayout(next) {
      /* a newer layout (a drag moves it every frame) wins: one that finishes after it is dropped, not shown */
      const gen = ++relayoutGen;
      const list = itemsOf(next), need = [...new Set(list.filter((it) => !it.page && !loaded.has(it.id)).map((it) => it.id))];
      await Promise.all(need.map(async (id) => loaded.set(id, await fileOf(id))));
      const before = new Set(pics.values());
      attach(list);
      paintSheet([...pics.values()].filter((e) => !before.has(e)));
      await drawPage(list);
      if (gen !== relayoutGen) return;
      /* a picture the page draws that is not ready at this spot yet keeps the one it had, so the thing never blinks out */
      for (const it of list) if (!it.sprite) { const was = items.find((o) => o.key === it.key && o.sprite); if (was) { it.sprite = was.sprite; } }
      items = list;
      for (const it of items) if (it.sprite) place(it);
      reorder(); splitAround(true); draw();
    },
    /* the squares to show under a thing carried: { cells: [[x0, y0, x1, y1]], z, ok }, or null for none */
    setMarks(m) { marks = m; if (mlayer) paintLayer(); else redraw(); },
    /* a canvas over this one for the marks alone, or null: they are drawn in the room again (release 399) */
    marksOn(cv) { if (mlayer === (cv || null)) return; if (mlayer) { mlayer.getContext("2d").clearRect(0, 0, mlayer.width, mlayer.height); } mlayer = cv || null; mcam = null; mbox = null; if (mlayer) paintLayer(); redraw(); },
    /* Hold a thing out of the room's drawing (the page draws it at the pointer), or null to draw it in its place again. */
    hold(id) { if (heldId === (id || null)) return; heldId = id || null; redraw(); },
    get held() { return heldId; },
    /* the picture of the thing id as the room draws it: its bitmap and the part of it, the canvas's device pixels in a CSS pixel
       for it, and its box on the canvas in CSS pixels; null while it has none */
    pictureOf(id) {
      const it = items.find((q) => q.id === id && q.sprite && q.sprite.bmp);
      if (!it) return null;
      if (it.sx == null) place(it);
      const r = srcOf(it.sprite);
      return { bmp: it.sprite.bmp, src: r, w: dsize(r[2]), h: dsize(r[3]), box: [it.sx - cam[0], it.sy - cam[1], dsize(r[2]) / cr, dsize(r[3]) / cr] };
    },
    /* the world point at height z under a point of the canvas (CSS pixels) */
    worldAt(vx, vy, z = 0) { return unpj(vx + cam[0] + frame[0], vy + cam[1] + frame[1], z); },
    /* what the last frame drew, read from the layers as they stand (for the gates): each item with a picture, its key and id,
       its box on the canvas, and whether that box lies on the canvas; and the marks shown, free or taken */
    drawnNow() {
      if (!split) return { items: [], marks: null };
      const list = [...grounds, ...split.back, ...split.front].filter((it) => !it.wall && it.sprite && it.sprite.bmp && it.id !== heldId);
      return {
        items: list.map((it) => { const r = srcOf(it.sprite), x = it.sx - cam[0], y = it.sy - cam[1], w = r[2] / dpr, h = r[3] / dpr; return { key: it.key, id: it.id, box: [x, y, w, h], on: x < vw && y < vh && x + w > 0 && y + h > 0 }; }),
        marks: marks ? { ok: !!marks.ok, cells: marks.cells.length } : null,
      };
    },
    get items() { return items; },
    hitAt,
    /* the theme or the time of day changed: every picture is painted again in the new colors */
    async repaint(next = {}) {
      if (next.mode) mode = next.mode === "dark" ? "dark" : "light";
      if (next.time) time = next.time;
      setTokens();
      /* a light turned on or off by the clock takes its other picture */
      for (const it of items) if (!it.page && !it.state && cat.things[it.id] && cat.things[it.id].lit) { const e = picOf(it.id, it.r); if (e) { it.sprite = e; place(it); } }
      if (next.mode) await makeG();
      if (sh.shellOn) shell = shellOf();
      paintShell();
      /* a place's fixtures with a lit drawing take the one for the hour */
      if ([...sh.walls, ...(o.addWalls || [])].some((wl) => wl.on)) { for (const w of walls) if (w.sprite.bmp) w.sprite.bmp.close(); walls = wallsOf(); }
      const list = [...new Set([...pics.values(), ...(regional ? [] : walls.map((w) => w.sprite))])];
      paintSheet(list);
      if (regional) { for (const w of walls) if (w.sprite.bmp) { w.sprite.bmp.close(); w.sprite.bmp = null; masks.delete(w.sprite); } paintBackdrop(); regionWalls(); reorder(); }
      for (const e of list) if (e.old) { e.old.close(); delete e.old; }
      for (const e of list) masks.delete(e);
      if (o.pictures) { for (const sp of drawnPics.values()) if (sp) sp.bmp.close(); drawnPics.clear(); for (const it of items) if (it.page || it.state) { it.drawn = false; if (it.page) it.sprite = null; else it.sprite = picOf(it.id, it.r); } await drawPage(items); for (const it of items) if (it.sprite) place(it); reorder(); }
      splitAround(true); draw();
    },
    /* the room the walker is in now */
    walkerRoom,
    roomName: (id) => (roomOf(grid, id) || {}).name || "",
  };
}
