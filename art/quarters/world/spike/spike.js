/* The canvas spike for the quarters world (plans/world.md, "Phase 1 in detail"). A prototype kept out of the build: it
   answers whether the house's own drawings, each made into a picture once and laid on one canvas, are quick enough.

   The shell (floor, walls, windows) is drawn by the house's art once, to one ImageBitmap. A wall that a thing could stand
   behind (in view 0 the low sills on the near side of each room) is kept out of the shell and drawn as a picture of its own,
   in depth order with the things. Each thing is drawn alone by its spec's draw() and the kit's render(), at the origin, so one
   picture serves every place it stands; the pictures are kept in a cache by thing, view, facing, zoom and theme. A stand-in
   for the gorilla walks the free squares with the arrow keys or WASD. A press finds its floor square with the camera's
   unproject and the thing under it by the pictures' alpha, front to back.

   Since the second round the things are painted straight onto canvas by default (draw=path, canvas-kit.js: the kit's
   render() ported), all onto one sheet that becomes one bitmap; a picture whose paints the canvas cannot read (a wall carrying
   the wallpaper's pattern) is drawn as SVG and counted. Depth is the kit's own topological order().

   Query: ?n=60 (things), seed=1, view=0, draw=path|svg, lazy=1, diff=1, check=1. window.__spike holds the timings for measure.mjs. */

const T0 = performance.now();
import { render, order as kitOrder, rbb, sep, screenOverlap, box, group } from "/src/assets/js/quarters/iso/art/kit.js";
import { buildRoom, STEPS } from "/src/assets/js/quarters/iso/art/room.js";
import { finisher, finishScene } from "/src/assets/js/quarters/iso/art/finishes.js";
import { FLOOR_THINGS, resolve, RUG_CSS } from "/src/assets/js/quarters/iso/art/floor-things.js";
import { NEW_THINGS } from "/src/assets/js/quarters/iso/art/things-new.js";
import { GAP_THINGS } from "/src/assets/js/quarters/iso/art/things-gap.js";
import { MORE } from "/src/assets/js/quarters/iso/art/things-more.js";
import { DESK_THINGS, localVars } from "/src/assets/js/quarters/iso/art/desk-things.js";
import { KIND_INSIDE, sinkVars, ROOM_TOKENS } from "/src/assets/js/quarters/iso/house.js";
import { project, unproject, houseFrame, roomsOf, originOf } from "/src/assets/js/quarters/iso/camera.js";
import { skyAt } from "/src/assets/js/quarters/sky.js";
import * as CK from "./canvas-kit.js";
const T_IMPORTED = performance.now();

const qs = new URLSearchParams(location.search);
const N = Math.max(0, +(qs.get("n") || 60)), SEED = +(qs.get("seed") || 1), VIEW = (+(qs.get("view") || 0)) & 3;
/* atlas=0 rasterizes each picture alone; the default lays them all in one SVG, rasterized once and cut up (see build) */
const ATLAS = qs.get("atlas") !== "0", NOFILTER = qs.get("nofilter") === "1";
/* draw=path (the default) paints the kit's polygons straight onto canvas (canvas-kit.js); draw=svg makes SVG and rasterizes it.
   lazy=1 draws the walker's room first and the rest while the page is idle. diff=1 draws both and compares them. */
const DRAW = qs.get("draw") === "svg" ? "svg" : "path", LAZY = qs.get("lazy") === "1", DIFF = qs.get("diff") === "1";
/* the outline ring: grown by twice its width in device pixels, in eight directions, matched to the SVG filter by the diffs */
const SHELL_SHEET = qs.get("shellsheet") === "1"; // measured slower than two images (one large decode waits on all of the work)
const SOFT = qs.get("soft") !== "0", SHEET = qs.get("sheet") !== "0"; // sheet=0: one canvas for each picture
const RING = { k: +(qs.get("ringk") ?? 2), dirs: +(qs.get("ringdirs") ?? 8), mode: qs.get("ring") === "layer" ? "layer" : "stroke" };
const STEP = 5, THEME = "light", SQ = 0.5, E = 1e-6;
const { W, D } = originOf(STEP);
const dpr = window.devicePixelRatio || 1;
const out = document.querySelector("[data-out]"), live = document.querySelector("[data-live]");
const S0 = 32, f0 = houseFrame(STEP, VIEW, S0);
const barH = document.querySelector(".bar").offsetHeight;
const fit = Math.min(innerWidth / f0[2], (innerHeight - barH) / f0[3]);
const S = Math.round(S0 * fit * 100) / 100;
const frame = houseFrame(STEP, VIEW, S); // [x, y, w, h] in screen units, which are CSS pixels at this S
const pj = project(STEP, VIEW, S), unpj = unproject(STEP, VIEW, S);
const t = { moduleStart: T0, imports: T_IMPORTED - T0 }; // imports are hoisted: T0 is when the module began to run, its imports done
const lap = (k, a) => { t[k] = (t[k] || 0) + performance.now() - a; };

/* ---- the page's tokens, resolved: a picture made from an SVG cannot read the page's CSS ---- */
const tokensEl = document.querySelector("[data-tokens]");
{ const st = document.createElement("style"); st.textContent = RUG_CSS; document.head.append(st); }
const sky = skyAt(new Date(2026, 5, 21, 12, 0));
/* the house's own vars (the sky in the panes, the night tones) and the desk things' local colors, as the page sets them */
tokensEl.setAttribute("style", [`--hs-sky-top:${sky.top};--hs-sky-bot:${sky.low}`, sinkVars(ROOM_TOKENS, "day", THEME), Object.entries(localVars(THEME)).map(([k, v]) => `--${k}:${v}`).join(";")].filter(Boolean).join(";"));
const cs = getComputedStyle(tokensEl), tokenCache = new Map(), missing = new Set();
const token = (name) => {
  let v = tokenCache.get(name);
  if (v === undefined) { v = cs.getPropertyValue("--" + name).trim(); tokenCache.set(name, v); if (!v) missing.add(name); }
  return v;
};
/* var(--a) and var(--a, fallback), innermost first, until none is left */
const VAR = /var\(--([a-zA-Z0-9_-]+)\s*(?:,\s*([^()]*))?\)/g;
function resolveVars(svg) {
  let s = svg, k = 0;
  while (s.includes("var(") && k++ < 6) s = s.replace(VAR, (m, n, fb) => token(n) || (fb != null ? fb.trim() : "transparent"));
  return s;
}

/* ---- SVG string to ImageBitmap at the device's pixel ratio ---- */
let rasterBytes = 0;
async function raster(svg, w, h) {
  const pw = Math.max(1, Math.ceil(w * dpr)), ph = Math.max(1, Math.ceil(h * dpr));
  const sized = svg.replace(/^<svg([^>]*?) width="[^"]*" height="[^"]*"/, `<svg$1 width="${pw}" height="${ph}" preserveAspectRatio="none"`);
  const url = URL.createObjectURL(new Blob([sized], { type: "image/svg+xml" }));
  try {
    const img = new Image(); img.src = url; await img.decode();
    const bmp = await createImageBitmap(img);
    rasterBytes += bmp.width * bmp.height * 4;
    return bmp;
  } finally { URL.revokeObjectURL(url); }
}

/* ---- the rooms' squares ---- */
const ROOMS5 = roomsOf(STEP).map((r) => ({ ...r, nx: Math.round((r.x1 - r.x0) / SQ), ny: Math.round((r.y1 - r.y0) / SQ) }));
ROOMS5.forEach((r) => { r.occ = new Int16Array(r.nx * r.ny).fill(-1); });
const roomAt = (x, y) => ROOMS5.find((r) => x >= r.x0 - E && x < r.x1 - E && y >= r.y0 - E && y < r.y1 - E) || null;
const squareAt = (x, y) => { const r = roomAt(x, y); return r ? { room: r, i: Math.floor((x - r.x0) / SQ + E), j: Math.floor((y - r.y0) / SQ + E) } : null; };

/* ---- the shell: the house's own art with no things (as house.js draws it: the kind's wallpaper and flooring, the sky in the panes) ---- */
function buildShell() {
  const a = performance.now();
  const st = STEPS[STEP - 1], sc = buildRoom(st.id, { view: VIEW, mode: "inside", things: false });
  const inside = KIND_INSIDE.field, defs = [];
  defs.push(finishScene(sc, { view: VIEW, S, wall: inside.wall, pre: "hw" }));
  const fl = finisher({ view: VIEW, S, W, D, pre: "hf" });
  for (const s of sc.floor) {
    if (!s.polys || !s.polys.some((p) => p.n[2] === 1 && p.mat != null)) continue;
    const cx = (s.bb[0] + s.bb[3]) / 2, cy = (s.bb[1] + s.bb[4]) / 2;
    if (!ROOMS5.some((r) => cx > r.x0 && cx < r.x1 && cy > r.y0 && cy < r.y1)) continue;
    for (const p of s.polys) if (p.n[2] === 1 && p.mat != null) { const u = fl.fill(inside.floor, "f", false, [s.bb[0], s.bb[1]]); p.mat = [u, u, u]; delete p.lines; delete p.lineMat; }
  }
  defs.push(fl.defs());
  for (const s of [...sc.solids, ...sc.back]) for (const p of s.polys || []) if (Array.isArray(p.mat) && p.mat[1] === "var(--q-pane)" && !p.ao) p.mat = ["url(#hsky)", "url(#hsky)", "url(#hsky)"];
  defs.push(`<defs><linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--hs-sky-top)"/><stop offset="1" style="stop-color:var(--hs-sky-bot)"/></linearGradient></defs>`);
  /* a solid that some square of a room lies behind (on screen and in depth) cannot be in the shell: it is drawn in order with the things */
  const cells = [];
  for (const r of ROOMS5) for (let i = 0; i < r.nx; i++) for (let j = 0; j < r.ny; j++) cells.push(rbb({ bb: [r.x0 + i * SQ, r.y0 + j * SQ, 0, r.x0 + (i + 1) * SQ, r.y0 + (j + 1) * SQ, 2] }, VIEW, W, D));
  const front = [], keep = [];
  for (const s of sc.solids) {
    const b = rbb(s, VIEW, W, D);
    (cells.some((c) => screenOverlap(c, b) && sep(c, b) && !sep(b, c)) ? front : keep).push(s);
  }
  const allDefs = defs.join("");
  const rn = render({ W, D, floor: sc.floor, back: sc.back, ground: sc.ground, solids: keep }, { view: VIEW, S });
  const wrap = (rn.svg.match(/<g stroke="[^"]*" stroke-width="[^"]*" stroke-linejoin="round">/) || ['<g stroke="var(--vb-line)" stroke-linejoin="round">'])[0];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${frame.join(" ")}" width="${frame[2]}" height="${frame[3]}">${allDefs}${wrap}${rn.body}</g></svg>`;
  lap("shellSvg", a);
  return { svg, front, defs: allDefs, elements: rn.elements };
}

/* ---- the things ---- */
const by = (o) => Object.fromEntries(Object.values(o).map((s) => [s.id, s]));
const BIG = { ...FLOOR_THINGS, ...NEW_THINGS, ...GAP_THINGS, ...by(MORE) };
const BIG_IDS = Object.keys(BIG).filter((id) => { const s = BIG[id]; return s && s.draw && (!s.kind || ["floor", "yard"].includes(s.kind)) && !/rug|mat$|runner|blanket/.test(id); });
const SMALL = by(DESK_THINGS), SMALL_IDS = Object.keys(SMALL);
const SPEC = { ...BIG, ...SMALL };
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) >>> 0; s ^= s >>> 13; return (s >>> 0) / 4294967296; }; }

/* a cross of squares through the main room is kept free, so the walker has a way even when the rooms are full */
const MAIN = ROOMS5.find((r) => r.id === "main"), LANE_I = 5, LANE_J = 4;
for (let i = 0; i < MAIN.nx; i++) MAIN.occ[LANE_J * MAIN.nx + i] = -2;
for (let j = 0; j < MAIN.ny; j++) MAIN.occ[j * MAIN.nx + LANE_I] = -2;
function layOut(n, seed) {
  const rand = rng(seed), list = [];
  const pick = (a) => a[Math.floor(rand() * a.length)];
  const tryPlace = (id) => {
    const spec = SPEC[id], r = Math.floor(rand() * 4), [fw, fd] = r & 1 ? [spec.d, spec.w] : [spec.w, spec.d];
    const cw = Math.ceil(fw / SQ - E), cd = Math.ceil(fd / SQ - E);
    for (let k = 0; k < 40; k++) {
      const room = pick(ROOMS5), i = Math.floor(rand() * (room.nx - cw + 1)), j = Math.floor(rand() * (room.ny - cd + 1));
      if (i < 0 || j < 0) continue;
      let ok = true;
      for (let a = 0; a < cw && ok; a++) for (let b = 0; b < cd && ok; b++) if (room.occ[(j + b) * room.nx + i + a] !== -1) ok = false;
      if (!ok) continue;
      const idx = list.length;
      for (let a = 0; a < cw; a++) for (let b = 0; b < cd; b++) room.occ[(j + b) * room.nx + i + a] = idx;
      const x = room.x0 + i * SQ + (cw * SQ - fw) / 2, y = room.y0 + j * SQ + (cd * SQ - fd) / 2;
      list.push({ idx, id, spec, r, x, y, fw, fd, room: room.id, at: [i, j], size: [cw, cd], bb: [x, y, 0, x + fw, y + fd, spec.h || 1] });
      return true;
    }
    return false;
  };
  let guard = 0;
  while (list.length < n && guard++ < n * 30) {
    if (rand() < 0.55 && tryPlace(pick(BIG_IDS))) continue;
    tryPlace(pick(SMALL_IDS));
  }
  return list;
}

/* one picture for each (id, view, facing, zoom, theme), drawn at the origin; a thing is laid at pj(x, y, 0) - pj(0, 0, 0) from it */
const cache = new Map();
const pj0 = pj(0, 0, 0);
function spriteSvgFor(spec, r) {
  const a = performance.now();
  let node = spec.draw(0, 0, r, { view: VIEW, W, D });
  node = resolve(node, VIEW, W, D);
  const flat = node.layer === "ground";
  const rn = render({ W, D, floor: [], ground: flat ? [node] : [], solids: flat ? [] : [node] }, { view: VIEW, S });
  const [vx, vy, w, h] = rn.svg.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number);
  let svg = resolveVars(rn.svg.replace(/(fill="var\(--(?:vb-glow|q-lamp-pool|vb-shadow)\)")\/>/g, '$1 stroke="none"/>'));
  if (NOFILTER) svg = svg.replace(/ filter="url\(#[^)]*\)"/g, "");
  lap("spriteSvg", a);
  return { svg, ox: vx - pj0[0], oy: vy - pj0[1], w, h, flat, elements: rn.elements };
}
/* the same picture painted straight onto canvas; null when some paint cannot be read there (it is then drawn as SVG) */
const colorCache = new Map();
const color = (c) => {
  let v = colorCache.get(c);
  if (v === undefined) { v = /url\(/.test(c) ? null : c.includes("var(") ? resolveVars(c) : c; if (v && v.includes("var(")) v = null; colorCache.set(c, v); }
  return v;
};
const GLOWS = /^var\(--(?:vb-glow|q-lamp-pool|vb-shadow)\)$/;
/* the paints a picture uses that the canvas cannot read: patterns (url(#...) not among its own gradients), unknown colors */
function unreadable(b) {
  let n = 0;
  const ok = (c) => c == null || c === "none" || (/^url\(#([^)]+)\)$/.test(c) ? b.grads.has(c.slice(5, -1)) : color(c) != null);
  for (const e of b.out) { if (e.kind === "open" || e.kind === "close") continue; if (!ok(e.fill) || !ok(e.stroke)) n++; }
  return n;
}
function pathGeometry(scene) {
  const a0 = performance.now();
  const b = CK.build(scene, { view: VIEW, S });
  for (const e of b.out) if (e.kind === "f" && e.stroke === undefined && !e.op && GLOWS.test(e.fill)) e.stroke = "none";
  lap("pathBuild", a0);
  return unreadable(b) ? null : b;
}
/* the pictures painted as paths, all onto one sheet, which becomes one bitmap: one flush of the canvas for them all */
function paintSheet(list) {
  if (!list.length) return;
  const a = performance.now(), PAD = 2 * dpr, MAXW = 2048;
  let x = 0, y = 0, rowH = 0, aw = 0;
  const sorted = [...list].sort((p, q) => q.b.h - p.b.h);
  for (const e of sorted) {
    const w = Math.ceil(e.b.w * dpr) + PAD, h = Math.ceil(e.b.h * dpr) + PAD;
    if (x + w > MAXW && x > 0) { x = 0; y += rowH; rowH = 0; }
    e.src = [x, y, w - PAD, h - PAD]; x += w; rowH = Math.max(rowH, h); aw = Math.max(aw, x);
  }
  const c = new OffscreenCanvas(aw, y + rowH), cx = c.getContext("2d");
  for (const e of sorted) CK.paint(e.b, { dpr, color, ring: RING, into: { canvas: c, x: cx, dx: e.src[0], dy: e.src[1] } });
  lap("pathPaint", a);
  const a2 = performance.now();
  const bmp = c.transferToImageBitmap();
  lap("pathTransfer", a2);
  rasterBytes += bmp.width * bmp.height * 4;
  for (const e of sorted) { e.bmp = bmp; e.ready = Promise.resolve(); delete e.b; }
  t.pathSheets = (t.pathSheets || []).concat([[bmp.width, bmp.height]]);
}
function pathPicture(scene) {
  const a0 = performance.now();
  const b = CK.build(scene, { view: VIEW, S });
  for (const e of b.out) if (e.kind === "f" && e.stroke === undefined && !e.op && GLOWS.test(e.fill)) e.stroke = "none"; // as the sprites' SVG has it
  lap("pathBuild", a0);
  const a1 = performance.now();
  const { canvas: c, unknown } = CK.paint(b, { dpr, color, ring: RING, soft: SOFT });
  lap("pathPaint", a1);
  if (unknown) return null;
  const a2 = performance.now();
  const bmp = c.transferToImageBitmap();
  lap("pathTransfer", a2);
  rasterBytes += bmp.width * bmp.height * 4;
  return { b, bmp };
}
const svgFallbacks = [];
function spritePathFor(spec, r) {
  const a = performance.now();
  let node = spec.draw(0, 0, r, { view: VIEW, W, D });
  node = resolve(node, VIEW, W, D);
  lap("specDraw", a);
  const flat = node.layer === "ground";
  const scene = { W, D, floor: [], ground: flat ? [node] : [], solids: flat ? [] : [node] };
  if (!SHEET) {
    const got = pathPicture(scene);
    lap("spritePath", a);
    if (!got) return null;
    const { b, bmp } = got;
    return { ox: b.vx - pj0[0], oy: b.vy - pj0[1], w: b.w, h: b.h, flat, elements: b.out.length, bmp, ready: Promise.resolve(), how: "path" };
  }
  const b = pathGeometry(scene);
  lap("spritePath", a);
  if (!b) return null;
  return { ox: b.vx - pj0[0], oy: b.vy - pj0[1], w: b.w, h: b.h, flat, elements: b.out.length, b, bmp: null, ready: null, how: "path" };
}
function sprite(id, r, defer = false) {
  const key = `${id}|${VIEW}|${r}|${S}|${THEME}`;
  let e = cache.get(key);
  if (!e) { e = { key, id, r, bmp: null, ready: null, todo: true }; cache.set(key, e); }
  if (e.todo && !defer) makeSprite(e);
  return e;
}
function makeSprite(e) {
  e.todo = false;
  const s = DRAW === "path" ? spritePathFor(SPEC[e.id], e.r) : null;
  if (s) { Object.assign(e, s); return e; }
  if (DRAW === "path") svgFallbacks.push(e.id);
  Object.assign(e, spriteSvgFor(SPEC[e.id], e.r), { how: "svg" });
  if (!ATLAS) e.ready = raster(e.svg, e.w, e.h).then((b) => { e.bmp = b; });
  return e;
}

/* ---- depth ---- */
const rb = (bb) => rbb({ bb }, VIEW, W, D);
/* the plan's rule: by the far corner of the footprint in the view */
const farKey = (it) => { const b = rb(it.bb); return b[0] + b[1]; };
/* pairs drawn in the wrong order: a pair that overlaps on screen where the later one is wholly behind the earlier */
function wrongPairs(list) {
  const bs = list.map((it) => rb(it.bb)), bad = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    if (!screenOverlap(bs[i], bs[j])) continue;
    if (sep(bs[j], bs[i]) && !sep(bs[i], bs[j])) bad.push([list[i].id, list[j].id]);
  }
  return bad;
}

/* ---- the canvas ---- */
const canvas = document.querySelector("[data-canvas]"), ctx = canvas.getContext("2d");
canvas.width = Math.round(frame[2] * dpr); canvas.height = Math.round(frame[3] * dpr);
canvas.style.width = `${frame[2]}px`; canvas.style.height = `${frame[3]}px`;
const layer = () => { const c = document.createElement("canvas"); c.width = canvas.width; c.height = canvas.height; return c; };
const backC = layer(), frontC = layer(), backX = backC.getContext("2d"), frontX = frontC.getContext("2d");
for (const x of [ctx, backX, frontX]) x.setTransform(dpr, 0, 0, dpr, 0, 0);
const at = (wx, wy) => { const p = pj(wx, wy, 0); return [p[0] - frame[0], p[1] - frame[1]]; };
/* a picture's bitmap may be a part of a sheet: src is its rectangle there, in device pixels */
const srcOf = (s) => s.src || [0, 0, s.bmp.width, s.bmp.height];
const drawSprite = (x, s, dx, dy) => { const r = srcOf(s); x.drawImage(s.bmp, r[0], r[1], r[2], r[3], dx, dy, r[2] / dpr, r[3] / dpr); };
const blit = (x, it) => { const s = it.sprite; if (!s.bmp) return; drawSprite(x, s, it.sx, it.sy); };

let shellBmp = null, items = [], grounds = [], ordered = [], walker = null, split = null;

function placeSprite(it) { const [px, py] = at(it.x, it.y); it.sx = px + it.sprite.ox; it.sy = py + it.sprite.oy; }

async function build() {
  const a0 = performance.now();
  const shell = buildShell();
  const a1 = performance.now();
  /* shellsheet=1 (the default with draw=path): the shell goes in the one SVG sheet with whatever still needs SVG, one decode for both */
  const shellEntry = { svg: resolveVars(shell.svg), w: frame[2], h: frame[3], bmp: null };
  const shellReady = SHELL_SHEET ? Promise.resolve() : raster(shellEntry.svg, frame[2], frame[3]).then((b) => { shellBmp = b; });
  lap("shellRasterStart", a1);
  /* the walls in front: each its own picture, at its place (its patterns are the shell's, so it carries the shell's defs) */
  const walls = shell.front.map((s, k) => {
    if (DRAW === "path") {
      const a = performance.now(), sc = { W, D, floor: [], ground: [], solids: [s] };
      if (SHEET) {
        const b = pathGeometry(sc);
        lap("wallPath", a);
        if (b) { const sp = { key: `wall${k}`, w: b.w, h: b.h, ox: 0, oy: 0, b, bmp: null, ready: null, how: "path" }; return { id: `wall:${s.id}`, wall: true, bb: s.bb, sprite: sp, sx: b.vx - frame[0], sy: b.vy - frame[1] }; }
      } else {
        const got = pathPicture(sc);
        lap("wallPath", a);
        if (got) { const sp = { key: `wall${k}`, w: got.b.w, h: got.b.h, ox: 0, oy: 0, bmp: got.bmp, ready: Promise.resolve(), how: "path" }; return { id: `wall:${s.id}`, wall: true, bb: s.bb, sprite: sp, sx: got.b.vx - frame[0], sy: got.b.vy - frame[1] }; }
      }
      svgFallbacks.push(`wall:${s.id}`);
    }
    const a = performance.now();
    const rn = render({ W, D, floor: [], ground: [], solids: [s] }, { view: VIEW, S });
    const [vx, vy, w, h] = rn.svg.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number);
    const svg = resolveVars(rn.svg.replace(/(<svg[^>]*>)/, `$1${/url\(#h/.test(rn.svg) ? shell.defs : ""}`));
    lap("wallSvg", a);
    const sp = { key: `wall${k}`, svg, w, h, ox: 0, oy: 0, bmp: null, how: "svg" };
    if (!ATLAS) sp.ready = raster(svg, w, h).then((b) => { sp.bmp = b; });
    return { id: `wall:${s.id}`, wall: true, bb: s.bb, sprite: sp, sx: vx - frame[0], sy: vy - frame[1] };
  });
  /* the walls that must stay SVG start their decode now, while the things are drawn */
  const wallSvgs = walls.map((w) => w.sprite).filter((e) => e.svg && !e.ready && !e.bmp);
  const wallSheet = ATLAS && wallSvgs.length && !SHELL_SHEET && DRAW === "path" ? atlas(wallSvgs, "wallSheet") : null;
  const a2 = performance.now();
  const laid = layOut(N, SEED);
  lap("layout", a2);
  /* lazy: the walker's room first, the rest while the page is idle */
  for (const it of laid) { it.sprite = sprite(it.id, it.r, LAZY && it.room !== MAIN.id); }
  sprite("__walker", 0);
  paintSheet([...cache.values(), ...walls.map((w) => w.sprite)].filter((e) => e.b));
  if (wallSheet) await wallSheet;
  const sheet = [...cache.values(), ...walls.map((w) => w.sprite)].filter((e) => !e.todo && !e.bmp && !e.ready && !(wallSheet && wallSvgs.includes(e)));
  if (SHELL_SHEET) sheet.push(shellEntry);
  if (ATLAS && sheet.length) await atlas(sheet);
  if (SHELL_SHEET) shellBmp = shellEntry.bmp;
  const a3 = performance.now();
  await Promise.all([shellReady, ...walls.map((w) => w.sprite.ready), ...[...cache.values()].filter((e) => !e.todo).map((e) => e.ready)]);
  t.rasterWait = performance.now() - a3;
  for (const it of laid) if (!it.sprite.todo) placeSprite(it);
  grounds = laid.filter((it) => it.sprite.flat);
  items = [...laid.filter((it) => !it.sprite.flat), ...walls];
  /* the order: the topological order of the kit, and the far-corner sort the plan names, checked against it */
  const a4 = performance.now();
  const things = items.filter((it) => !it.wall);
  const far = [...things].sort((p, q) => farKey(p) - farKey(q));
  t.farSort = performance.now() - a4;
  const a5 = performance.now();
  ordered = kitOrder(items, VIEW, W, D).map((i) => items[i]);
  t.kitOrder = performance.now() - a5;
  depthCheck.farWrong = wrongPairs(far);
  depthCheck.kitWrong = wrongPairs(ordered);
  depthCheck.farWithWallsWrong = wrongPairs([...items].sort((p, q) => farKey(p) - farKey(q)));
  /* the walker: a stand-in for the gorilla, where the free cross meets in the main room */
  const wsp = sprite("__walker", 0);
  await wsp.ready;
  walker = { x: MAIN.x0 + LANE_I * SQ, y: MAIN.y0 + LANE_J * SQ, sprite: wsp, id: "walker" };
  const a6 = performance.now();
  splitAround(true);
  draw();
  t.composite = performance.now() - a6;
  t.cacheEntries = cache.size + walls.length; t.bitmapBytes = rasterBytes; t.draw = DRAW; t.svgFallbacks = svgFallbacks.slice();
  t.deferred = [...cache.values()].filter((e) => e.todo).length; t.firstThings = LAZY ? laid.filter((it) => !it.sprite.todo).length : laid.length;
  t.things = laid.length; t.walls = walls.length; t.shellElements = shell.elements;
  t.spriteElements = [...cache.values()].reduce((s, e) => s + (e.elements || 0), 0);
  t.built = performance.now() - a0;
  return laid;
}
const depthCheck = {};

/* All the pictures in one SVG, each a nested svg in its own cell of a sheet, rasterized once and cut up into one bitmap each:
   one decode in place of one for each picture */
async function atlas(list, name = "atlas") {
  const a = performance.now(), PAD = 2, MAXW = 2048 / dpr;
  let x = 0, y = 0, rowH = 0, aw = 0;
  const sorted = [...list].sort((p, q) => q.h - p.h);
  for (const e of sorted) {
    const w = Math.ceil(e.w) + PAD, h = Math.ceil(e.h) + PAD;
    if (x + w > MAXW && x > 0) { x = 0; y += rowH; rowH = 0; }
    e.ax = x; e.ay = y; x += w; rowH = Math.max(rowH, h); aw = Math.max(aw, x);
  }
  const ah = y + rowH;
  const inner = sorted.map((e) => e.svg.replace(/^<svg[^>]*?viewBox="([^"]+)"[^>]*>/, (m, vb) => `<svg x="${e.ax}" y="${e.ay}" width="${e.w}" height="${e.h}" viewBox="${vb}" overflow="hidden">`)).join("");
  const sheet = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${aw} ${ah}" width="${aw}" height="${ah}">${inner}</svg>`;
  lap(name + "Svg", a);
  const b = performance.now();
  const bmp = await raster(sheet, aw, ah);
  lap(name + "Raster", b);
  const c = performance.now();
  await Promise.all(sorted.map(async (e) => { e.bmp = await createImageBitmap(bmp, Math.floor(e.ax * dpr), Math.floor(e.ay * dpr), Math.ceil(e.w * dpr), Math.ceil(e.h * dpr)); rasterBytes += e.bmp.width * e.bmp.height * 4; e.ready = Promise.resolve(); }));
  rasterBytes -= bmp.width * bmp.height * 4; bmp.close();
  lap(name + "Cut", c);
  t[name + "Size"] = [aw, ah];
}

/* the walker's own picture, registered like a thing */
SPEC.__walker = { id: "__walker", w: 0.5, d: 0.5, h: 1.3, draw: (x, y) => group([box(x + 0.07, y + 0.07, 0, 0.36, 0.36, 0.9, "leather"), box(x + 0.12, y + 0.12, 0.9, 0.26, 0.26, 0.32, "woodDark")], { id: "walker", shadow: true }) };

/* ---- the walker in depth: the things behind it go on one layer, those in front on another, and both are drawn again only when that changes ---- */
function walkerBb() { return [walker.x + 0.02, walker.y + 0.02, 0, walker.x + SQ - 0.02, walker.y + SQ - 0.02, 1.3]; }
let rebuilds = 0, fallbacks = 0;
function splitAround(force = false) {
  const wb = rb(walkerBb());
  let pos = 0, minFront = Infinity;
  for (let k = 0; k < ordered.length; k++) {
    const b = rb(ordered[k].bb);
    if (!screenOverlap(b, wb)) continue;
    const behind = sep(b, wb) && !sep(wb, b), ahead = sep(wb, b) && !sep(b, wb);
    if (behind) pos = Math.max(pos, k + 1);
    if (ahead) minFront = Math.min(minFront, k);
  }
  let back, front, sig;
  if (minFront < pos) { // the walker cannot go between: order everything again with it
    fallbacks++;
    const all = [...ordered, { id: "walker", bb: walkerBb() }];
    const o = kitOrder(all, VIEW, W, D).map((i) => all[i]);
    const w = o.findIndex((x) => x.id === "walker");
    back = o.slice(0, w); front = o.slice(w + 1); sig = "f" + back.map((x) => x.id).join();
  } else { back = ordered.slice(0, pos); front = ordered.slice(pos); sig = "p" + pos; }
  if (!force && split && split.sig === sig) return false;
  const a = performance.now();
  for (const x of [backX, frontX]) x.clearRect(0, 0, frame[2], frame[3]);
  backX.drawImage(shellBmp, 0, 0, frame[2], frame[3]);
  for (const it of grounds) blit(backX, it);
  for (const it of back) blit(backX, it);
  for (const it of front) blit(frontX, it);
  split = { sig, back, front, ms: performance.now() - a };
  rebuilds++;
  return true;
}
function draw() {
  ctx.clearRect(0, 0, frame[2], frame[3]);
  ctx.drawImage(backC, 0, 0, frame[2], frame[3]);
  const [px, py] = at(walker.x, walker.y), s = walker.sprite;
  drawSprite(ctx, s, px + s.ox, py + s.oy);
  ctx.drawImage(frontC, 0, 0, frame[2], frame[3]);
}

/* ---- walking ---- */
const free = (x, y) => {
  const x1 = x + SQ - 0.02, y1 = y + SQ - 0.02, x0 = x + 0.02, y0 = y + 0.02;
  const r = roomAt(x0, y0);
  if (!r || x1 > r.x1 + E || y1 > r.y1 + E) return false;
  for (const [cx, cy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { const q = squareAt(cx, cy); if (!q || q.room !== r || r.occ[q.j * r.nx + q.i] >= 0) return false; }
  return true;
};
const held = new Set(), KEYS = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };
canvas.addEventListener("keydown", (e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (KEYS[k]) { held.add(k); e.preventDefault(); } });
canvas.addEventListener("keyup", (e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; held.delete(k); });
const SPEED = 2.2; // units a second
let auto = null, lastT = 0, lastSquare = "";
const rec = { on: false, frames: [], work: [], rebuildMs: [], dist: 0 };
function nearby() {
  const b = walkerBb(), near = [];
  for (const it of items) if (!it.wall && it.bb[0] < b[3] + 0.3 && b[0] < it.bb[3] + 0.3 && it.bb[1] < b[4] + 0.3 && b[1] < it.bb[4] + 0.3) near.push(it.spec.name || it.id);
  return near;
}
function tick(now) {
  const dt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 0;
  if (rec.on && lastT) rec.frames.push(now - lastT);
  lastT = now;
  const a = performance.now();
  let dx = 0, dy = 0;
  if (auto) {
    if (now > auto.until) auto = null;
    else {
      /* roam: a new free direction now and then, and whenever the way is blocked */
      if (now > auto.turnAt) { const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter((d) => free(walker.x + d[0] * 0.1, walker.y + d[1] * 0.1)); if (dirs.length) auto.dir = dirs[Math.floor(Math.random() * dirs.length)]; auto.turnAt = now + 400 + Math.random() * 500; }
      dx = auto.dir[0]; dy = auto.dir[1];
    }
  }
  for (const k of held) { dx += KEYS[k][0]; dy += KEYS[k][1]; }
  let moved = false;
  if (dx || dy) {
    const step = SPEED * dt;
    let nx = walker.x + Math.sign(dx) * step, ny = walker.y + Math.sign(dy) * step;
    /* moving along one axis, the other slides toward its nearest square line, so a lane one square wide can be turned into */
    const snap = (v, r0) => { const g = r0 + Math.round((v - r0) / SQ) * SQ; return Math.abs(g - v) <= step ? g : v + Math.sign(g - v) * step; };
    const r = roomAt(walker.x + 0.25, walker.y + 0.25) || MAIN;
    if (dx && !dy) { const sy = snap(walker.y, r.y0); if (sy !== walker.y && free(walker.x, sy)) { walker.y = sy; moved = true; } }
    if (dy && !dx) { const sx = snap(walker.x, r.x0); if (sx !== walker.x && free(sx, walker.y)) { walker.x = sx; moved = true; } }
    if (dx && free(nx, walker.y)) { walker.x = nx; moved = true; }
    if (dy && free(walker.x, ny)) { walker.y = ny; moved = true; }
    if (!moved && auto) { const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter((d) => free(walker.x + d[0] * 0.1, walker.y + d[1] * 0.1)); if (dirs.length) auto.dir = dirs[Math.floor(Math.random() * dirs.length)]; }
  }
  if (moved) {
    if (rec.on) rec.dist += SPEED * dt;
    const rebuilt = splitAround();
    if (rebuilt && rec.on) rec.rebuildMs.push(split.ms);
    draw();
    const sq = `${Math.round(walker.x / SQ)},${Math.round(walker.y / SQ)}`;
    if (sq !== lastSquare) { lastSquare = sq; const n = nearby(); live.textContent = n.length ? `Beside the ${n.slice(0, 2).join(" and the ")}` : ""; }
  }
  if (rec.on) rec.work.push(performance.now() - a);
  requestAnimationFrame(tick);
}

/* ---- pressing ---- */
const masks = new WeakMap();
function alphaAt(sp, px, py) {
  let m = masks.get(sp);
  if (!m) {
    const r = srcOf(sp), c = new OffscreenCanvas(r[2], r[3]), x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(sp.bmp, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); m = x.getImageData(0, 0, c.width, c.height); masks.set(sp, m);
  }
  const ix = Math.floor(px * dpr), iy = Math.floor(py * dpr);
  if (ix < 0 || iy < 0 || ix >= m.width || iy >= m.height) return 0;
  return m.data[(iy * m.width + ix) * 4 + 3];
}
const hits = [];
canvas.addEventListener("pointerdown", (e) => {
  canvas.focus();
  const a = performance.now();
  const r = canvas.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
  const [wx, wy] = unpj(mx + frame[0], my + frame[1], 0), sq = squareAt(wx, wy);
  const [px, py] = at(walker.x, walker.y);
  const stack = [...split.front].reverse().concat([{ id: "walker", sprite: walker.sprite, sx: px + walker.sprite.ox, sy: py + walker.sprite.oy }], [...split.back].reverse(), [...grounds].reverse());
  let hit = null;
  for (const it of stack) {
    const s = it.sprite, w = srcOf(s)[2] / dpr, h = srcOf(s)[3] / dpr;
    if (mx < it.sx || my < it.sy || mx >= it.sx + w || my >= it.sy + h) continue;
    if (alphaAt(s, mx - it.sx, my - it.sy) > 120) { hit = it; break; }
  }
  const res = { floor: sq ? { room: sq.room.id, i: sq.i, j: sq.j, x: +wx.toFixed(2), y: +wy.toFixed(2) } : null, thing: hit ? hit.id : null, ms: +(performance.now() - a).toFixed(2) };
  hits.push(res);
  console.log("press", JSON.stringify(res));
  out.textContent = `${res.thing ? res.thing : "nothing"}${res.floor ? ` over ${res.floor.room} square ${res.floor.i}, ${res.floor.j}` : ""}`;
});

/* ---- go ---- */
window.__spike = { t, depthCheck, hits, rec, missing, get rebuilds() { return rebuilds; }, get fallbacks() { return fallbacks; }, S, frame, dpr,
  walk(ms) { auto = { until: performance.now() + ms, dir: [1, 0], turnAt: 0 }; },
  record(on) { rec.on = on; if (on) { rec.frames = []; rec.work = []; rec.rebuildMs = []; rec.dist = 0; } },
  pressAt(world) { const p = at(world[0], world[1]); return p; },
  items: () => items.map((it) => ({ id: it.id, bb: it.bb, sx: it.sx, sy: it.sy, w: it.sprite.w, h: it.sprite.h })),
};
/* the far-corner sort drawn and compared with the kit's order, pixel by pixel (after the first draw, not timed) */
function compareOrders() {
  const paint = (list) => {
    const c = new OffscreenCanvas(canvas.width, canvas.height), x = c.getContext("2d", { willReadFrequently: true });
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.drawImage(shellBmp, 0, 0, frame[2], frame[3]);
    for (const it of [...grounds, ...list]) blit(x, it);
    return x.getImageData(0, 0, c.width, c.height).data;
  };
  const a = paint(ordered), far = [...items].sort((p, q) => farKey(p) - farKey(q)), b = paint(far);
  const thingsOnly = ordered.filter((it) => !it.wall).sort((p, q) => farKey(p) - farKey(q));
  /* the things by the far corner, the walls kept where the kit puts them relative to the things around them: walls first is not right either, so this mixes: each wall right after the last thing the kit draws before it */
  const mixed = [];
  { const pos = new Map(ordered.map((it, k) => [it, k])); const walls = ordered.filter((it) => it.wall); let wi = 0;
    for (const it of thingsOnly) { while (wi < walls.length && pos.get(walls[wi]) < pos.get(it)) mixed.push(walls[wi++]); mixed.push(it); }
    while (wi < walls.length) mixed.push(walls[wi++]); }
  const c = paint(mixed);
  const diff = (p, q) => { let n = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 24) n++; return n; };
  depthCheck.pixelsFarAll = diff(a, b); depthCheck.pixelsFarThings = diff(a, c);
}

/* lazy: the pictures left out of the first draw are made while the page is idle, a few at a time, then everything is drawn again */
function finishLazy(laid) {
  return new Promise((done) => {
    const idle = (f) => (typeof requestIdleCallback === "function" ? requestIdleCallback(f, { timeout: 200 }) : setTimeout(() => f({ timeRemaining: () => 8 }), 0));
    const step = async (dl) => {
      const todo = [...cache.values()].filter((e) => e.todo);
      for (const e of todo) {
        if (dl.timeRemaining() < 2 && e !== todo[0]) break;
        makeSprite(e);
        if (!e.b && !e.bmp && !e.ready) e.ready = raster(e.svg, e.w, e.h).then((b) => { e.bmp = b; });
      }
      paintSheet([...cache.values()].filter((e) => e.b));
      if ([...cache.values()].some((e) => e.todo)) { idle(step); return; }
      await Promise.all([...cache.values()].map((e) => e.ready));
      for (const it of laid) placeSprite(it);
      grounds = laid.filter((it) => it.sprite.flat);
      const walls = items.filter((it) => it.wall);
      items = [...laid.filter((it) => !it.sprite.flat), ...walls];
      ordered = kitOrder(items, VIEW, W, D).map((i) => items[i]);
      splitAround(true); draw();
      requestAnimationFrame(() => setTimeout(() => { t.fullPainted = performance.now(); t.bitmapBytes = rasterBytes; t.svgFallbacks = svgFallbacks.slice(); done(); }, 0));
    };
    idle(step);
  });
}

/* diff: every thing's picture drawn both ways, compared pixel by pixel; the worst three kept side by side (SVG, path, the
   pixels that differ in red), three times as large */
async function diffPictures() {
  const list = [...cache.values()].filter((e) => e.how === "path");
  const svgs = list.map((e) => ({ e, ...spriteSvgFor(SPEC[e.id], e.r) }));
  await atlas(svgs);
  const px = (s) => { const r = srcOf(s), c = new OffscreenCanvas(r[2], r[3]), x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(s.bmp, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); return x.getImageData(0, 0, c.width, c.height); };
  const res = [];
  for (const v of svgs) {
    const a = px(v), b = px(v.e);
    if (a.width !== b.width || a.height !== b.height) { res.push({ id: v.e.id, r: v.e.r, size: [a.width, a.height, b.width, b.height], differ: -1 }); continue; }
    let n = 0, opaque = 0; const mask = new Uint8Array(a.width * a.height);
    for (let i = 0, k = 0; i < a.data.length; i += 4, k++) {
      if (a.data[i + 3] > 0 || b.data[i + 3] > 0) opaque++;
      const d = Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) + Math.abs(a.data[i + 3] - b.data[i + 3]);
      if (d > 48) { n++; mask[k] = 1; }
    }
    res.push({ id: v.e.id, r: v.e.r, size: [a.width, a.height], differ: n, of: opaque, share: +(n / Math.max(1, opaque)).toFixed(4), v, mask });
  }
  res.sort((p, q) => q.differ - p.differ);
  const crops = [];
  for (const d of res.slice(0, 3)) {
    if (d.differ < 0) continue;
    const [w, h] = d.size, K = 3, c = new OffscreenCanvas(w * 3 * K + 8 * K, h * K), x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = false;
    const cell = (s, dx) => { const r = srcOf(s); x.drawImage(s.bmp, r[0], r[1], r[2], r[3], dx, 0, w * K, h * K); };
    cell(d.v, 0); cell(d.v.e, w * K + 4 * K);
    const m = new ImageData(w, h); for (let k = 0; k < d.mask.length; k++) if (d.mask[k]) { m.data[k * 4] = 220; m.data[k * 4 + 3] = 255; }
    const mc = new OffscreenCanvas(w, h); mc.getContext("2d").putImageData(m, 0, 0);
    x.globalAlpha = 0.25; cell(d.v, 2 * w * K + 8 * K); x.globalAlpha = 1; x.drawImage(mc, 2 * w * K + 8 * K, 0, w * K, h * K);
    const blob = await c.convertToBlob({ type: "image/png" });
    crops.push({ id: d.id, url: await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(blob); }) });
  }
  return { worst: res.map(({ v, mask, ...rest }) => rest), crops };
}

build().then((laid) => {
  requestAnimationFrame(() => setTimeout(async () => {
    t.painted = performance.now(); // from the start of the navigation: with lazy=1, the shell and the walker's room only
    out.textContent = `${laid.length} things, first draw ${Math.round(t.painted)} ms`;
    if (LAZY) { await finishLazy(laid); out.textContent += `, all drawn ${Math.round(t.fullPainted)} ms`; }
    if (qs.get("check") === "1") compareOrders();
    if (DIFF) window.__spike.diff = await diffPictures();
    window.__spike.ready = true;
    requestAnimationFrame(tick);
  }, 0));
}).catch((e) => { out.textContent = `Failed: ${e.message}`; console.error(e); window.__spike.error = String(e && e.stack || e); });
