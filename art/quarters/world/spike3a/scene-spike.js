/* SPIKE 3a: a fork of src/assets/js/world/scene.js that can draw three ways (opts.drawing: "layers" is the shipped
   code, "direct" draws the shell as replayed paths and every picture each frame onto a viewport-sized canvas, "direct-bmp" draws
   the shell from a bitmap a little larger than the viewport). The backing store is capped at two device pixels. Never shipped.

   A room of the world on one canvas (plans/world.md, "Layers" and "The walker's room first"). The shell (floor, walls,
   windows, the kind's wallpaper and flooring) is painted once into a picture of its own; a wall that a square of a room lies
   behind is a picture of its own, drawn in depth with the things. Each thing is painted once for its facing, all of them on
   one sheet, and laid in the kit's topological order. The walker is drawn between two layers, what is behind it and what is
   in front, and only those layers are painted again when it passes something.

   Everything comes baked by the build (scripts/world-bake.mjs): the catalog, the shell of the kind's step, and one file for
   each thing, each with all four views in it. The page paints them (paint.js) and runs none of the art's geometry. The room the walker stands in
   is painted first; the rest follows while the page is idle.

   openScene(opts) returns the scene: ready (the first paint), done (every thing painted), hitAt (a press, front to back by
   each picture's own pixels), moveWalker, repaint (a new theme or time of day), and timings for the gates.

   Written fresh for the site. */

import { decode, paint, patternsOf, clearGradients, BAKE_S, STREAK_S } from "/src/assets/js/world/paint.js";
import { SQ, squareAt, roomOf } from "/src/assets/js/world/grid.js";
import { spotOf } from "/src/assets/js/world/layout.js";
import { order, rbb, sep, screenOverlap } from "/src/assets/js/quarters/iso/art/kit.js";
import { project, unproject, houseFrame, roomFrames, originOf } from "/src/assets/js/quarters/iso/camera.js";
import { skyAt, sunTimes } from "/src/assets/js/quarters/sky.js";
import { makeGorilla, createGait, stepGait, restGait, sitGait } from "/src/assets/js/world/gorilla.js";

/* how strongly the gorilla shows through what stands in front of it */
const THROUGH = 0.35;
/* the camera on a room: the closest it comes (pixels a unit), and how fast it catches up with the gorilla (a second) */
let S_MAX = 72; const FOLLOW = 5;
const now = () => performance.now();
const get = (url) => fetch(url).then((r) => { if (!r.ok) throw new Error(`world: ${url} answered ${r.status}`); return r; });
const getJson = (url) => get(url).then((r) => r.json());
/* a baked thing or shell: four lines, one for each view; only the view shown is parsed, when it is first needed */
const getViews = (url) => get(url).then((r) => r.text()).then((text) => {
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
     canvas, tokens   the canvas, and an element with the class qart whose custom properties are the art's colors
     base             where the baked files are ("/assets/world/baked/")
     kind, step, view the house and the turn shown
     layout           [{ key, id, room, at: [i, j], r }] for floor things, [{ key, id, room, wall: side, k, z }] for wall things,
                      [{ key, id, desk: [i, j] }] for things on the desk (layout.js has the shape)
     walker           { x, y }: where the gorilla stands (world units)
     band             the color of the gorilla's bandana (the mark's red when none)
     box              [width, height] in CSS pixels the scene is fitted into
     mode, time       "light" or "dark" (the theme's), and "day", "dusk", "night" or a Date
     lazy             paint the walker's room first (true)
     camera           "house" (the whole house fits the box, the default), "room" (the walker's room fills it, and the
                      camera follows the walker: on a narrow screen), or a room's id (that room fills it)
     early            what fetchBaked returned, when the page asked early
     pictures         for a thing the bake cannot hold (catalog things marked page: the pet, drawn from the person's own
                      looks): (item, { view, S, mode, grid }) => a promise of { svg, left, top } or null, the picture as
                      standalone SVG at this scale, with its corner in the projection's points */
/* The camera, worked out without painting: the whole house fitted, or one room filling the box with the rest of the house past
   its edges. S is the drawing's scale, frame the house's frame at S, vw and vh the part shown, cam that part's corner in the frame,
   and at(x, y, z) a world point on the canvas. Used by openScene, and by a reframe to move the old picture toward the new one. */
export function framing({ grid, step, view, box, camera, walker, dpr = Math.min(2, window.devicePixelRatio || 1), cover = false }) {
  const wpos = walker || { x: (grid.rooms[0].x0 + grid.rooms[0].x1) / 2, y: (grid.rooms[0].y0 + grid.rooms[0].y1) / 2 };
  const camRoom = !camera || camera === "house" ? null : camera === "room" ? (squareAt(grid, wpos.x, wpos.y) || { room: grid.rooms[0].id }).room : camera;
  const f0 = houseFrame(step, view, BAKE_S);
  let fit = Math.min(box[0] / f0[2], box[1] / f0[3]);
  const rf0 = camRoom && roomFrames(step, view, BAKE_S, box[0] / box[1])[camRoom];
  if (rf0) fit = Math.max(fit, Math.min(box[0] / rf0[2], box[1] / rf0[3], S_MAX / BAKE_S));
  if (cover) fit = Math.max(fit, box[0] / f0[2], box[1] / f0[3]);
  const S = Math.round(BAKE_S * fit * 100) / 100, frame = houseFrame(step, view, S);
  const vw = rf0 ? Math.min(box[0], frame[2]) : frame[2], vh = rf0 ? Math.min(box[1], frame[3]) : frame[3];
  const cam = [0, 0], camMax = [Math.max(0, frame[2] - vw), Math.max(0, frame[3] - vh)];
  const clampCam = (x, y) => [Math.round(Math.max(0, Math.min(camMax[0], x)) * dpr) / dpr, Math.round(Math.max(0, Math.min(camMax[1], y)) * dpr) / dpr];
  if (rf0) { const rf = roomFrames(step, view, S, box[0] / box[1])[camRoom]; [cam[0], cam[1]] = clampCam(rf[0] - frame[0] + (rf[2] - vw) / 2, rf[1] - frame[1] + (rf[3] - vh) / 2); }
  const pj = project(step, view, S);
  return { rf0, S, frame, vw, vh, cam, camMax, at: (x, y, z = 0) => { const p = pj(x, y, z); return [p[0] - frame[0] - cam[0], p[1] - frame[1] - cam[1]]; } };
}

export async function openScene(o) {
  const t = { start: now() };
  const { canvas, tokens, base = "/assets/world/baked/", kind = "field", step = 5, view = 0, layout = [], box, lazy = true } = o;
  let mode = o.mode === "dark" ? "dark" : "light", time = o.time || "day";
  const dpr = Math.min(2, window.devicePixelRatio || 1), drawing = o.drawing || "layers", direct = drawing !== "layers";
  if (o.smax) S_MAX = o.smax;
  const early0 = o.early;
  const cat = await (early0 ? early0.catalog : (o.catalog || getJson(`${base}catalog.json`)));
  const baked = (id) => cat.things[id] && !cat.things[id].page;
  const ids = [...new Set(layout.map((e) => e.id))].filter(baked);
  const early = early0 || fetchBaked(base, { kind, step, ids, catalog: cat });
  t.catalog = now() - t.start;
  const grid = cat.grids[step], { W, D } = originOf(step);
  const wpos = o.walker || { x: (grid.rooms[0].x0 + grid.rooms[0].x1) / 2, y: (grid.rooms[0].y0 + grid.rooms[0].y1) / 2 };
  const fr = framing({ grid, step, view, box, camera: o.camera, walker: wpos, dpr, cover: !!o.cover });
  const { rf0, S, frame, vw, vh, camMax } = fr, k = S / BAKE_S, cam = fr.cam.slice();
  const pj = project(step, view, S), unpj = unproject(step, view, S);
  const at = (x, y, z = 0) => { const p = pj(x, y, z); return [p[0] - frame[0], p[1] - frame[1]]; };
  const streaks = S >= STREAK_S;
  const clampCam = (x, y) => [Math.round(Math.max(0, Math.min(camMax[0], x)) * dpr) / dpr, Math.round(Math.max(0, Math.min(camMax[1], y)) * dpr) / dpr];
  canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
  canvas.style.width = `${vw}px`; canvas.style.height = `${vh}px`;
  const ctx = canvas.getContext("2d");
  const layer = () => { const c = new OffscreenCanvas(Math.round(frame[2] * dpr), Math.round(frame[3] * dpr)); return { c, x: c.getContext("2d") }; };
  const backL = direct ? null : layer(), frontL = direct ? null : layer();
  for (const x of direct ? [ctx] : [ctx, backL.x, frontL.x]) x.setTransform(dpr, 0, 0, dpr, 0, 0);

  /* ---- the colors: the art's tokens as the page has them, the sky, and the night tones a light theme wears after dusk ---- */
  let cs = null, colorCache = new Map(), sinkT = 0;
  function setTokens() {
    const tn = timeName(time), sky = skyAt(dateOf(time));
    sinkT = mode === "dark" ? 0 : tn === "night" ? 1 : tn === "dusk" ? 0.5 : 0;
    const sink = sinkT ? cat.roomTokens.map((n) => `--${n}:${mixTone(cat.tones.light[n], cat.tones.dark[n], sinkT)}`).join(";") : "";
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
      if (!th || (e.desk && !deskE)) continue;
      const spot = spotOf(cat, grid, e, deskE), room = e.desk ? deskE.room : e.room;
      out.push({ key: e.key ?? e.id, id: e.id, r: spot.r, room, x: spot.x, y: spot.y, z: spot.z, bb: spot.bb, under: !!th.under, page: !!th.page, state: !!th.state && !!o.pictures, sprite: null });
    }
    return out;
  };
  let items = itemsOf(layout);
  const walker = { key: "walker", id: "gorilla", r: 0, x: wpos.x, y: wpos.y, z: 0, sprite: null, gait: createGait() };
  /* the gorilla's pictures, in the theme's ink and paper (made again for a new theme) */
  let gorilla = null;
  const gorillaData = early.gorilla || getJson(`${base}gorilla.json`);
  /* the standing pose first, for the first paint; the others when the page is idle (until then the gorilla stands) */
  const makeG = async (poses = null) => {
    const root = getComputedStyle(tokens), ink = root.getPropertyValue("--fg-0").trim() || "#111", paper = root.getPropertyValue("--bg-0").trim() || "#fff";
    const out = poses ? gorilla || {} : {};
    await makeGorilla(await gorillaData, { S, dpr, ink, paper, band: o.band, poses, out });
    gorilla = out;
  };
  const gorillaReady = makeG(["idle"]);
  const dress = () => { walker.sprite = gorilla ? (gorilla[walker.gait.pose] || gorilla.idle)[walker.gait.facing] : null; };
  const walkerRoom = () => { const s = squareAt(grid, walker.x, walker.y); return s ? s.room : null; };
  const firstRoom = walkerRoom();
  const first = (it) => !lazy || it.room === firstRoom;

  /* ---- the pictures: one for each thing and facing, painted onto sheets ---- */
  const pics = new Map(), loaded = new Map();
  let shell = null, walls = [], shellBmp = null, patterns = null, boxes = null;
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
  /* paint a list of pictures onto one sheet, made one bitmap: one flush for them all */
  function paintSheet(list) {
    if (!list.length) return;
    const PAD = 2 * dpr, MAXW = 2048;
    let x = 0, y = 0, rowH = 0, aw = 0;
    const sorted = [...list].sort((p, q) => q.b.h - p.b.h);
    for (const e of sorted) {
      const w = Math.ceil(e.b.w * dpr) + PAD, h = Math.ceil(e.b.h * dpr) + PAD;
      if (x + w > MAXW && x > 0) { x = 0; y += rowH; rowH = 0; }
      e.src = [x, y, w - PAD, h - PAD]; x += w; rowH = Math.max(rowH, h); aw = Math.max(aw, x);
    }
    const c = new OffscreenCanvas(Math.max(1, aw), Math.max(1, y + rowH)), cx = c.getContext("2d");
    for (const e of sorted) paint(e.b, { ...optsOf(), into: { canvas: c, x: cx, dx: e.src[0], dy: e.src[1] } });
    const bmp = c.transferToImageBitmap();
    for (const e of sorted) { if (e.bmp && e.bmp !== bmp) e.old = e.bmp; e.bmp = bmp; }
  }
  /* the recording of the shell's painting (direct drawing): every call paint() makes on its context, replayed each frame at the camera */
  let shellLog = null, shellCache = null;
  function recorder() {
    const scratch = new OffscreenCanvas(1, 1).getContext("2d"), log = [];
    const make = new Set(["createLinearGradient", "createRadialGradient", "createPattern"]);
    const x = new Proxy(scratch, {
      get(t, p) { if (make.has(p)) return (...a) => t[p](...a); return (...a) => { log.push([p, a]); }; },
      set(t, p, v) { log.push(["=", [p, v]]); return true; },
    });
    return { x, log };
  }
  function replay(log, x, ox, oy) {
    x.save();
    for (const [p, a] of log) {
      if (p === "=") x[a[0]] = a[1];
      else if (p === "setTransform") x.setTransform(a[0], a[1], a[2], a[3], a[4] - ox, a[5] - oy);
      else x[p](...a);
    }
    x.restore();
  }
  function paintShell() {
    patterns = patternsOf(shell, { color: tileColor, k, dpr });
    boxes = new Map([["hsky", shell.sky.map((v) => color(v) || "#cfe6ee")]]);
    const b = shell.b;
    if (direct) {
      const r = recorder();
      t.shellRim = b.out.some((e) => e.kind === "open" && e.rim);
      paint(b, { ...optsOf(), into: { canvas: null, x: r.x, dx: (b.vx - frame[0]) * dpr, dy: (b.vy - frame[1]) * dpr } });
      shellLog = r.log; t.shellOps = r.log.length; shellCache = null;
      return;
    }
    const c = new OffscreenCanvas(backL.c.width, backL.c.height);
    paint(b, { ...optsOf(), into: { canvas: c, x: c.getContext("2d"), dx: (b.vx - frame[0]) * dpr, dy: (b.vy - frame[1]) * dpr } });
    if (shellBmp) shellBmp.close();
    shellBmp = c.transferToImageBitmap();
  }
  /* a thing's picture is drawn from its corner; the gorilla's from its ground point, under its middle */
  const place = (it) => { const s = it.sprite, [px, py] = at(it.x, it.y, it.z); it.sx = px + s.ox; it.sy = py + s.oy; };

  /* ---- the order of drawing, and the two layers about the walker ---- */
  let ordered = [], grounds = [], split = null;
  const rb = (bb) => rbb({ bb }, view, W, D);
  function reorder() {
    const shown = items.filter((it) => it.sprite && it.sprite.bmp);
    grounds = shown.filter((it) => it.under || it.sprite.flat);
    const stand = shown.filter((it) => !(it.under || it.sprite.flat)).concat(walls);
    ordered = order(stand, view, W, D).map((i) => stand[i]);
  }
  /* the gorilla's box for the order of drawing: its square, and up to its shoulders' height and a little more (gorilla.json
     sizes it so its shoulders stand at about 0.73) */
  const walkerBb = () => [walker.x - 0.25, walker.y - 0.25, 0, walker.x + 0.25, walker.y + 0.25, 1.2];
  const srcOf = (s) => s.src || [0, 0, s.bmp.width, s.bmp.height];
  const blit = (x, it) => { const s = it.sprite, r = srcOf(s); x.drawImage(s.bmp, r[0], r[1], r[2], r[3], it.sx, it.sy, r[2] / dpr, r[3] / dpr); };
  /* ---- what moves (plans/world.md, part 3): a flame flickers, a thing hung on a wall or a window sways. Such a thing is kept
     out of the two layers and painted each frame in its place in the order, before the walker or after it; with reduced
     motion it is painted still, in the layers, like any other. ---- */
  const stillOnly = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const moves = (it) => !stillOnly && !!(it.sprite && it.sprite.bmp && cat.things[it.id] && cat.things[it.id].motion);
  let animT = 0;
  function blitMoving(x, it) {
    const s = it.sprite, r = srcOf(s), w = r[2] / dpr, h = r[3] / dpr, ph = (it.key.length * 1.7 + it.x * 3.1) % 6.28;
    if (cat.things[it.id].motion === "sway") {
      const ox = it.sx + w / 2, oy = it.sy, a = 0.035 * Math.sin(animT * 2.6 + ph);
      x.save(); x.translate(ox, oy); x.rotate(a); x.translate(-ox, -oy); blit(x, it); x.restore();
      return;
    }
    blit(x, it);
    /* the flame's light: a warm glow over the top of the thing, brighter and dimmer by turns */
    const f = 0.5 + 0.25 * Math.sin(animT * 9.1 + ph) + 0.15 * Math.sin(animT * 23.7 + ph * 2), cx = it.sx + w / 2, cy = it.sy + h * 0.12, rr = Math.max(6, w * 0.42);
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
      const all = [...ordered, { key: "walker", bb: walkerBb() }], ord = order(all, view, W, D).map((i) => all[i]), w = ord.findIndex((x) => x.key === "walker");
      back = ord.slice(0, w); front = ord.slice(w + 1); sig = "f" + back.map((x) => x.key).join();
    } else { back = ordered.slice(0, pos); front = ordered.slice(pos); sig = "p" + pos; }
    if (!force && split && split.sig === sig) return false;
    if (!direct) {
      for (const x of [backL.x, frontL.x]) x.clearRect(0, 0, frame[2], frame[3]);
      backL.x.drawImage(shellBmp, 0, 0, frame[2], frame[3]);
      for (const it of grounds) blit(backL.x, it);
      for (const it of back) if (!moves(it)) blit(backL.x, it);
      for (const it of front) if (!moves(it)) blit(frontL.x, it);
    }
    split = { sig, back, front, backMoving: back.filter(moves), frontMoving: front.filter(moves) };
    t.layerPaints = (t.layerPaints || 0) + 1;
    return true;
  }
  /* the squares under a thing carried, free or taken, drawn over the room (setMarks) */
  let marks = null;
  function drawMarks() {
    if (!marks) return;
    for (const m of marks.cells) {
      const c = [[m[0], m[1]], [m[2], m[1]], [m[2], m[3]], [m[0], m[3]]].map(([x, y]) => at(x, y, marks.z));
      ctx.beginPath(); ctx.moveTo(c[0][0], c[0][1]); for (const q of c.slice(1)) ctx.lineTo(q[0], q[1]); ctx.closePath();
      ctx.fillStyle = marks.ok ? "rgba(46, 160, 90, 0.35)" : "rgba(200, 55, 45, 0.35)"; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = marks.ok ? "rgba(30, 110, 60, 0.9)" : "rgba(150, 35, 30, 0.9)"; ctx.stroke();
    }
  }
  /* direct drawing: the shell, then what is in view, back to front, the gorilla between */
  const inView = (it) => { const q = srcOf(it.sprite), w = q[2] / dpr, h = q[3] / dpr; return it.sx < cam[0] + vw && it.sx + w > cam[0] && it.sy < cam[1] + vh && it.sy + h > cam[1]; };
  const CM = 0.25; let cacheAt = null;
  function drawShell() {
    if (drawing === "direct") { ctx.setTransform(1, 0, 0, 1, 0, 0); replay(shellLog, ctx, cam[0] * dpr, cam[1] * dpr); ctx.setTransform(dpr, 0, 0, dpr, -cam[0] * dpr, -cam[1] * dpr); return; }
    /* a bitmap of the viewport and a quarter more on each side, painted again when the view leaves it */
    const cw = Math.min(frame[2], vw * (1 + 2 * CM)), ch = Math.min(frame[3], vh * (1 + 2 * CM));
    if (!shellCache) { shellCache = { c: new OffscreenCanvas(Math.round(cw * dpr), Math.round(ch * dpr)), x0: -1e9, y0: -1e9, cw, ch }; shellCache.x = shellCache.c.getContext("2d"); }
    const sc = shellCache;
    if (cam[0] < sc.x0 || cam[1] < sc.y0 || cam[0] + vw > sc.x0 + sc.cw || cam[1] + vh > sc.y0 + sc.ch) {
      const t0 = now();
      sc.x0 = Math.max(0, Math.min(frame[2] - sc.cw, cam[0] - (sc.cw - vw) / 2)); sc.y0 = Math.max(0, Math.min(frame[3] - sc.ch, cam[1] - (sc.ch - vh) / 2));
      sc.x0 = Math.round(sc.x0 * dpr) / dpr; sc.y0 = Math.round(sc.y0 * dpr) / dpr;
      sc.x.setTransform(1, 0, 0, 1, 0, 0); sc.x.clearRect(0, 0, sc.c.width, sc.c.height);
      replay(shellLog, sc.x, sc.x0 * dpr, sc.y0 * dpr);
      t.cacheRepaints = (t.cacheRepaints || 0) + 1; (t.cacheMs ||= []).push(now() - t0);
    }
    ctx.drawImage(sc.c, 0, 0, sc.c.width, sc.c.height, sc.x0, sc.y0, sc.cw, sc.ch);
  }
  function drawDirect() {
    ctx.setTransform(dpr, 0, 0, dpr, -cam[0] * dpr, -cam[1] * dpr);
    ctx.clearRect(cam[0], cam[1], vw, vh);
    drawShell();
    const one = (it) => { if (!inView(it)) return; if (moves(it)) blitMoving(ctx, it); else blit(ctx, it); };
    for (const it of grounds) if (inView(it)) blit(ctx, it);
    for (const it of split.back) one(it);
    dress();
    if (walker.sprite) {
      place(walker); blit(ctx, walker);
      for (const it of split.front) one(it);
      drawMarks();
      const r = srcOf(walker.sprite), wx0 = walker.sx, wy0 = walker.sy, wx1 = wx0 + r[2] / dpr, wy1 = wy0 + r[3] / dpr;
      const hidden = split.front.some((it) => { const s = it.sprite, q = s && s.bmp ? srcOf(s) : null; return q && it.sx < wx1 && it.sx + q[2] / dpr > wx0 && it.sy < wy1 && it.sy + q[3] / dpr > wy0; });
      if (hidden) { ctx.globalAlpha = THROUGH; blit(ctx, walker); ctx.globalAlpha = 1; }
    } else for (const it of split.front) one(it);
  }
  function draw() {
    if (direct) return drawDirect();
    ctx.setTransform(dpr, 0, 0, dpr, -cam[0] * dpr, -cam[1] * dpr);
    ctx.clearRect(cam[0], cam[1], vw, vh);
    const shown = (l) => ctx.drawImage(l.c, cam[0] * dpr, cam[1] * dpr, vw * dpr, vh * dpr, cam[0], cam[1], vw, vh);
    shown(backL);
    for (const it of split.backMoving) blitMoving(ctx, it);
    dress();
    if (!walker.sprite) { for (const it of split.frontMoving) blitMoving(ctx, it); shown(frontL); return; }
    place(walker); blit(ctx, walker);
    for (const it of split.frontMoving) blitMoving(ctx, it);
    shown(frontL);
    /* what stands in front of the gorilla lets it show through, faintly, so it is never lost behind a wall or a wardrobe */
    const r = srcOf(walker.sprite), wx0 = walker.sx, wy0 = walker.sy, wx1 = wx0 + r[2] / dpr, wy1 = wy0 + r[3] / dpr;
    drawMarks();
    const hidden = split.front.some((it) => { const s = it.sprite, q = s && s.bmp ? srcOf(s) : null; return q && it.sx < wx1 && it.sx + q[2] / dpr > wx0 && it.sy < wy1 && it.sy + q[3] / dpr > wy0; });
    if (hidden) { ctx.globalAlpha = THROUGH; blit(ctx, walker); ctx.globalAlpha = 1; }
  }

  /* ---- the first paint: the shell, its front walls, the walker's room ---- */
  const firstIds = [...new Set(items.filter(first).map((it) => it.id))];
  const [shAll] = await Promise.all([early.shell, gorillaReady, ...firstIds.map(async (id) => loaded.set(id, await files.get(id)))]);
  const sh = shAll.view(view);
  t.fetched = now() - t.start;
  shell = { ...sh, b: decode(sh.shell, sh.t, { k, weights: cat.weights, ns: "s:" }) };
  paintShell();
  walls = sh.walls.map((wl, n) => {
    const b = decode(wl.p, sh.t, { k, weights: cat.weights, ns: "s:" });
    return { key: `wall:${wl.id}:${n}`, id: `wall:${wl.id}`, wall: true, bb: wl.bb, sprite: { b, ox: 0, oy: 0, bmp: null }, sx: b.vx - frame[0], sy: b.vy - frame[1] };
  });
  const attach = (list) => { for (const it of list) if (!it.sprite && !it.page) it.sprite = picOf(it.id, it.r); };
  /* the pictures the page draws: made into bitmaps, kept by thing, facing and spot; null when there is none */
  const drawnPics = new Map();
  const pageKey = (it) => `${it.id}|${it.r}|${it.x},${it.y},${it.z}`;
  async function drawPage(list) {
    /* a thing drawn from the person's record (catalog state) is drawn here too, and keeps its baked picture when the page has
       none for it */
    const want = list.filter((it) => (it.page || it.state) && !it.drawn && o.pictures);
    await Promise.all(want.map(async (it) => {
      const key = pageKey(it);
      let sp = drawnPics.get(key);
      if (sp === undefined) {
        sp = null;
        try {
          const pic = await o.pictures(it, { view, S, mode, grid, time });
          if (pic) {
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
    }));
  }
  attach(items.filter(first));
  paintSheet([...new Set([...items.filter((it) => it.sprite).map((it) => it.sprite), ...walls.map((w) => w.sprite)])].filter(Boolean));
  for (const it of items) if (it.sprite) place(it);
  reorder(); splitAround(true); draw();
  t.firstThings = items.filter((it) => it.sprite).length; t.things = items.length; t.walls = walls.length; t.S = S;
  t.built = now() - t.start;

  /* ---- the rest, while the page is idle ---- */
  const idle = (f) => (typeof requestIdleCallback === "function" ? requestIdleCallback(f, { timeout: 200 }) : setTimeout(f, 0));
  const drawnAll = items.every((it) => (it.sprite || (it.page && !o.pictures)) && !(o.pictures && (it.page || it.state))) ? Promise.resolve() : new Promise((ok, fail) => idle(async () => {
    try {
      const rest = [...new Set(items.filter((it) => !it.sprite).map((it) => it.id))];
      await Promise.all(rest.map(async (id) => loaded.set(id, await files.get(id))));
      const before = new Set(pics.values());
      attach(items);
      paintSheet([...pics.values()].filter((e) => !before.has(e)));
      await drawPage(items);
      for (const it of items) if (it.sprite) place(it);
      reorder(); splitAround(true); draw();
      t.allDrawn = now() - t.start;
      ok();
    } catch (e) { fail(e); }
  }));
  /* then the gorilla's other poses */
  const done = drawnAll.then(() => new Promise((ok) => idle(ok))).then(() => makeG(["walk1", "walk2", "type"]));

  /* ---- a press: the floor square under it, and the thing whose own pixels are there, front to back ---- */
  const masks = new WeakMap();
  function alphaAt(s, px, py) {
    let m = masks.get(s);
    if (!m) {
      const r = srcOf(s), c = new OffscreenCanvas(r[2], r[3]), x = c.getContext("2d", { willReadFrequently: true });
      x.drawImage(s.bmp, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); m = x.getImageData(0, 0, c.width, c.height); masks.set(s, m);
    }
    const ix = Math.floor(px * dpr), iy = Math.floor(py * dpr);
    return ix < 0 || iy < 0 || ix >= m.width || iy >= m.height ? 0 : m.data[(iy * m.width + ix) * 4 + 3];
  }
  function hitAt(vx, vy) {
    const mx = vx + cam[0], my = vy + cam[1];
    const [wx, wy] = unpj(mx + frame[0], my + frame[1], 0), sq = squareAt(grid, wx, wy);
    const stack = [...split.front].reverse().concat([walker], [...split.back].reverse(), [...grounds].reverse());
    let hit = null;
    for (const it of stack) {
      const s = it.sprite;
      if (!s || !s.bmp) continue;
      const r = srcOf(s), w = r[2] / dpr, h = r[3] / dpr;
      if (mx < it.sx || my < it.sy || mx >= it.sx + w || my >= it.sy + h) continue;
      if (alphaAt(s, mx - it.sx, my - it.sy) > 120) { hit = it; break; }
    }
    return { square: sq, thing: hit && !hit.wall && hit !== walker ? { key: hit.key, id: hit.id, room: hit.room } : null, walker: hit === walker, wall: !!(hit && hit.wall) };
  }

  return {
    t, S, frame, grid, size: [vw, vh], catalog: cat, walker, done, view,
    /* the walker moved: the layers are painted again only when what is in front of it changed */
    moveWalker(x, y) { stepGait(walker.gait, x - walker.x, y - walker.y, view); walker.x = x; walker.y = y; const changed = splitAround(); draw(); return changed; },
    /* the gorilla set where it stands now, with no step taken (a view drawn ahead, shown by a turn) */
    placeWalker(x, y) { walker.x = x; walker.y = y; splitAround(true); draw(); },
    /* about how many bytes of pixels the scene holds: its canvas, its two layers and the shell's bitmap (the pictures' sheets aside) */
    get bytes() {
      if (!direct) return (canvas.width * canvas.height + 3 * backL.c.width * backL.c.height) * 4;
      return (canvas.width * canvas.height + (shellCache ? shellCache.c.width * shellCache.c.height : 0)) * 4;
    },
    /* the pictures' sheets (not counted by bytes, as the shipped scene does not count them) */
    get sheetBytes() { const seen = new Set(); let n = 0; for (const e of pics.values()) if (e.bmp && !seen.has(e.bmp)) { seen.add(e.bmp); n += e.bmp.width * e.bmp.height * 4; } return n; },
    /* the gorilla stopped: it stands; or it sits to type at the desk */
    rest() { if (walker.gait.pose === "idle") return; restGait(walker.gait); draw(); },
    sit() { sitGait(walker.gait); draw(); },
    /* the screen point (CSS pixels on the canvas) of a world point */
    screenOf: (x, y, z = 0) => { const p = at(x, y, z); return [p[0] - cam[0], p[1] - cam[1]]; },
    /* the camera: whether it moves at all (a room fills the box), and a step toward the gorilla, dt seconds after the last.
       It glides, or with reduced motion jumps once the gorilla nears the box's edge. Returns whether it moved. */
    follows: !!rf0,
    /* whether anything in the room moves, and a frame of it at t seconds (drawn only when there is) */
    get moving() { return !!split && (split.backMoving.length + split.frontMoving.length) > 0; },
    animate(tSec) { if (!split || !(split.backMoving.length + split.frontMoving.length)) return false; animT = tSec; draw(); return true; },
    follow(dt, { reduced = false } = {}) {
      if (!rf0) return false;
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
      draw();
      return true;
    },
    camera: () => cam.slice(),
    /* the layout changed (a thing picked up, carried, turned or set down): the items again, each picture painted once */
    async relayout(next) {
      const list = itemsOf(next), need = [...new Set(list.filter((it) => !it.page && !loaded.has(it.id)).map((it) => it.id))];
      await Promise.all(need.map(async (id) => loaded.set(id, await fileOf(id))));
      const before = new Set(pics.values());
      attach(list);
      paintSheet([...pics.values()].filter((e) => !before.has(e)));
      await drawPage(list);
      items = list;
      for (const it of items) if (it.sprite) place(it);
      reorder(); splitAround(true); draw();
    },
    /* the squares to show under a thing carried: { cells: [[x0, y0, x1, y1]], z, ok }, or null for none */
    setMarks(m) { marks = m; draw(); },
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
      paintShell();
      const list = [...new Set([...pics.values(), ...walls.map((w) => w.sprite)])];
      paintSheet(list);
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
