#!/usr/bin/env node
/* The world's baked drawings (plans/world.md, "Geometry in the build"). Every thing in the quarters' catalog, in each of the
   four views and four facings, is drawn once by its own draw() and walked once by the kit's render() (ported in
   scripts/lib/world-walk.mjs) at S = 32, and kept as a packed list the page paints (src/assets/js/world/paint.js says the
   format). So is the inside shell (floor, walls, windows, with the kind's wallpaper and flooring) of every kind at every
   step, in each view. The page paints from these and never runs the art's geometry.

   Written to _site/assets/world/baked/ during the build (eleventy.config.js runs it after the pages are written):
     gorilla.json                  the gorilla who walks: each pose as SVG from the side and from behind, its colors left to
                                   the page (src/assets/js/world/gorilla.js)
     catalog.json                  the things (sizes, footprints in half-unit squares, floor or wall, the box each draws
                                   in), the grid of each step (src/assets/js/world/grid.js), which shell file each kind's
                                   step uses, the line weights, and the theme's own values (light and dark) the page needs
     things/<id>.txt               one file for each thing, all four views in it, so the page turns the view with no fetch
                                   (a light has eight: its four views off, then its four views lit):
                                   four lines, line v the JSON of view v, { t: tokens, p: { <facing>: picture } }
     shell/<step>-<wall>-<floor>.txt   the shell of a kind's step, four lines in the same way, each { t, frame, shell, walls,
                                   patterns, tiles, sky }: its front walls, and its wallpaper's and flooring's tiles
   A view is a line of its own so the page parses only the view it shows, and the others only when it turns.

   Files are packed so for a reason: Cloudflare Pages takes at most 20,000 files in a deployment, and the site is near it
   (scripts/check-quarters-quick.mjs guards the count). A kind's five steps in one file would be about 80 KB compressed,
   so a shell file holds one step.

   The output depends only on the art and on this bake, so it is kept in .cache/world-bake/<hash of those sources>/ and a
   build with no change to them copies it and computes nothing. The bake is never committed.

   Usage: node scripts/world-bake.mjs [--out=DIR] [--force]   (DIR defaults to _site/assets/world/baked) */

import { mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, existsSync, cpSync, renameSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { registerArt } from "./lib/world-node.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name) => { const a = process.argv.find((x) => x.startsWith(`--${name}=`)); return a ? a.slice(name.length + 3) : null; };
const OUT = resolve(ROOT, arg("out") || "_site/assets/world/baked");
const FORCE = process.argv.includes("--force");
const CACHE = join(ROOT, ".cache", "world-bake");

/* ---- the sources the output depends on, hashed ---- */
const SOURCES = ["art/avatars/body.mjs", "src/assets/js/quarters", "src/assets/js/world/grid.js", "src/assets/js/world/layout.js", "scripts/world-bake.mjs", "scripts/lib/world-walk.mjs", "scripts/lib/world-node.mjs", "scripts/lib/world-defaults.mjs", "src/assets/js/engine/quarters.js", "src/assets/js/engine/quarters-catalog.js", "lib/og"];
function filesOf(p) {
  const abs = join(ROOT, p);
  if (!existsSync(abs)) return [];
  if (statSync(abs).isFile()) return [abs];
  return readdirSync(abs, { withFileTypes: true }).flatMap((e) => filesOf(join(p, e.name)));
}
export function sourceHash() {
  const h = createHash("sha256");
  for (const f of SOURCES.flatMap(filesOf).sort()) { h.update(relative(ROOT, f)); h.update(readFileSync(f)); }
  return h.digest("hex").slice(0, 16);
}

/* ---- the bake itself: writes everything into dir, returns a summary ---- */
export async function bake(dir) {
  await registerArt();
  const A = (p) => import(new URL(`../src/assets/js/quarters/${p}`, import.meta.url).href);
  const W = await import("./lib/world-walk.mjs");
  const { P, rbb, sep, screenOverlap, box, group } = await A("iso/art/kit.js");
  const { buildRoom, STEPS, OPENINGS, WALL_H } = await A("iso/art/room.js");
  const { finisher, finishScene } = await A("iso/art/finishes.js");
  const { FLOOR_THINGS, resolve: resolveFloor } = await A("iso/art/floor-things.js");
  const { NEW_THINGS } = await A("iso/art/things-new.js");
  const { GAP_THINGS } = await A("iso/art/things-gap.js");
  const { MORE } = await A("iso/art/things-more.js");
  const { DESK_THINGS, localVars } = await A("iso/art/desk-things.js");
  const { WALL_THINGS, WINDOW_THINGS } = await A("iso/art/wall-things.js");
  const { SWITCH_THINGS } = await A("iso/art/things-switch.js");
  const { THINGS } = await A("iso/art/things.js");
  const { HERO } = await A("iso/art/hero.js");
  const { KIND_INSIDE, KIND_IDS, ROOM_TOKENS } = await A("iso/house.js");
  const { roomsOf, originOf, houseFrame, TENT_ROOM } = await A("iso/camera.js");
  const { VARS } = await A("art/kit.js");
  const MOTION_OF = new Map((await A("art/items.js")).ITEMS.filter((x) => x.motion).map((x) => [x.id, x.motion]));
  const G = await import(new URL("../src/assets/js/world/grid.js", import.meta.url).href);

  const S = 32, SQ = G.SQ, t0 = Date.now();
  mkdirSync(join(dir, "shell"), { recursive: true });
  mkdirSync(join(dir, "things"), { recursive: true });
  const GLOWS = /^var\(--(?:vb-glow|q-lamp-pool|vb-shadow)\)$/;
  /* a glow, a lamp's pool or a soft shadow is painted with no outline, as the house's own SVG has them */
  const unlined = (b) => { for (const e of b.out) if (e.kind === "f" && e.stroke === undefined && !e.op && GLOWS.test(e.fill)) e.stroke = "none"; return b; };
  const table = () => { const list = [], at = new Map(); return { list, tok: (s) => { if (!at.has(s)) { at.set(s, list.length); list.push(s); } return at.get(s); } }; };
  let weights = null, paths = { things: 0, thingMax: 0, thingMaxId: "", shellMax: 0, shellMaxId: "" };

  /* ---- the catalog: the house's own (house.js SPECS, in its order, so a switchable thing is drawn by its switch), and the
     furniture the art has besides ---- */
  const by = (o) => Object.fromEntries(Object.entries(o).map(([k, s]) => [s.id || k, s]));
  const HERO_BY = { "shelf-bamboo": HERO.shelfBamboo, "shelf-crate": HERO.shelfCrate, "shelf-brass": HERO.shelfBrass, "shelf-glass": HERO.shelfGlass, "lib-crate": HERO.library, "pet-dog": HERO.petDog, "pet-cat": HERO.petCat, "pet-parrot": HERO.petParrot, "pet-bowl": HERO.petBowl, "hero-desk": HERO.desk };
  const SPECS = { ...by(NEW_THINGS), ...by(MORE), ...by(THINGS), ...by(DESK_THINGS), ...by(WALL_THINGS), ...by(WINDOW_THINGS), ...FLOOR_THINGS, ...GAP_THINGS, ...HERO_BY, ...SWITCH_THINGS };
  /* where a thing goes: on a window, on a wall, on the desk, or on the floor, by the art's own list that holds it */
  const ids = (o) => new Set(Object.keys(by(o)));
  const ON = [["window", ids(WINDOW_THINGS)], ["wall", ids(WALL_THINGS)], ["desk", ids(DESK_THINGS)]];
  const onOf = (id, s) => (ON.find(([, set]) => set.has(id)) || [s.hung ? "wall" : "floor"])[0];

  const HANG_Z = (await A("iso/house.js")).ANCHORS.light.find((a) => a.free).z;
  const STATEFUL = new Set(["shelf-bamboo", "shelf-crate", "shelf-brass", "shelf-glass", "bookcase", "desk-lamp", "hero-desk"]);
  /* what a thing is baked with: the desk bare, as the house draws it (its lamp, keyboard and thing are things of their own,
     or the page's), and a shelf with no trophies, which are the person's */
  const BAKE_OPTS = { "hero-desk": { lamp: false, keyboard: false, thing: false } };
  const things = {}, failed = [];
  const { W: W5, D: D5 } = originOf(5);
  /* the lights a person places: lit from dusk to dawn, as the house lights them (house.js: on, night). Each is baked twice,
     its four views off and then its four views on, in the one file; the page takes the second four at dusk and night. */
  const LIGHTS = new Set((await import(new URL("../src/assets/js/engine/quarters.js", import.meta.url).href)).THINGS.filter((t) => t.place === "light" && !STATEFUL.has(t.id)).map((t) => t.id));
  /* a switchable thing with a fire (the wood stove) is lit as a light is: its door shut by day, its fire burning from dusk */
  for (const [id, s] of Object.entries(SWITCH_THINGS)) if (s.lit && !STATEFUL.has(id) && MOTION_OF.get(id) === "flicker") LIGHTS.add(id);
  /* where a flame burns, in the thing's own frame at each facing: the middle of the parts drawn in a flame's colors, or the top
     of the thing when it has none. The page lays the flicker's glow there (scene.js), not at the top of the picture, which for
     the stove was the cap of its pipe. */
  const FLAME = /--vb-(?:lit|marigold|pumpkin|flame)\b/;
  const leavesOf = (n, out = []) => { if (n.items) for (const i of n.items) leavesOf(i, out); else out.push(n); return out; };
  const flameOf = (node) => {
    const pts = leavesOf(node).flatMap((l) => (l.polys || []).filter((q) => FLAME.test(JSON.stringify(q.mat))).flatMap((q) => q.pts));
    const b = node.bb, r3 = (v) => Math.round(v * 1000) / 1000;
    if (!pts.length) return [r3((b[0] + b[3]) / 2), r3((b[1] + b[4]) / 2), r3(b[5] * 0.9)];
    const m = (k) => pts.reduce((a, q) => a + q[k], 0) / pts.length;
    return [r3(m(0)), r3(m(1)), r3(m(2))];
  };
  for (const [id, spec] of Object.entries(SPECS)) {
    if (!spec || typeof spec.draw !== "function") { failed.push([id, "no draw()"]); continue; }
    try {
      let under = false, drawn = null, flame = null;
      const views = [];
      for (const lit of LIGHTS.has(id) ? [false, true] : [false]) for (const view of [0, 1, 2, 3]) {
        const tb = table(), p = {};
        for (const r of [0, 1, 2, 3]) {
          let node = spec.draw(0, 0, r, { view, W: W5, D: D5, ...(/^shelf-/.test(id) && STATEFUL.has(id) ? { set: [] } : {}), ...(BAKE_OPTS[id] || {}), ...(lit ? { on: true } : {}) });
          if (FLOOR_THINGS[spec.id] === spec || spec.id === "floor-stove") node = resolveFloor(node, view, W5, D5);
          const flat = node.layer === "ground";
          if (view === 0 && !lit) { under = under || flat; if (r === 0) drawn = node.bb.map((v) => Math.round(v * 1000) / 1000); }
          if (view === 0 && lit === LIGHTS.has(id)) (flame ||= [])[r] = flameOf(node);
          const b = unlined(W.build({ W: W5, D: D5, floor: [], ground: flat ? [node] : [], solids: flat ? [] : [node] }, { view, S }, { streaks: true }));
          weights = weights || b.weights;
          const n = W.countPaths(b); paths.things += n; if (n > paths.thingMax) { paths.thingMax = n; paths.thingMaxId = id; }
          p[r] = W.encode(b, P(0, 0, 0, view, S, { W: W5, D: D5, ox: 0, oy: 0 }), tb.tok);
        }
        views.push({ t: tb.list, p });
      }
      writeFileSync(join(dir, "things", `${id}.txt`), views.map((v) => JSON.stringify(v)).join("\n"));
      /* one facing: every view draws it the same at all four facings (a round rug, a jar), so a turn changes nothing */
      const oneFacing = views.slice(0, 4).every((v) => [1, 2, 3].every((r) => JSON.stringify(v.p[r].o) === JSON.stringify(v.p[0].o) && JSON.stringify(v.p[r].b) === JSON.stringify(v.p[0].b)));
      const on = onOf(id, spec), wd = [spec.w, spec.d].map((v) => Math.round(v * 1000) / 1000);
      const e = { name: spec.name || id, w: wd[0], d: wd[1], h: Math.round((spec.h || 1) * 1000) / 1000, on, size: G.footprint({ w: wd[0], d: wd[1] }, 0), box: drawn };
      if (under) e.under = true;
      if (oneFacing && on === "floor") e.turns = false;
      /* drawn again by the page from the person's own record when it shows one: the trophies on a shelf, the books in the
         bookcase, the desk lamp lit (world/pictures.js); the baked drawing stands until then */
      if (STATEFUL.has(id)) e.state = true;
      if (LIGHTS.has(id)) e.lit = true;
      /* how it moves on the canvas (scene.js): a flame flickers, a thing hung on a wall or a window sways; by the iso art's own
         motion, or else the shop's item, as the house's CSS moved them */
      const mo = spec.motion || (MOTION_OF.get(id) || "");
      if (mo === "flicker" || mo === "twinkle") { e.motion = "flicker"; e.flame = flame; }
      else if (mo === "sway" && (on === "wall" || on === "window")) e.motion = "sway";
      if (on === "wall" || on === "window") e.band = [spec.hang || 0, Math.round(((spec.hang || 0) + (spec.h || 1)) * 1000) / 1000];
      /* the steps of wall it takes when hung: every thing has it, since a light the house hangs on a wall at some step is a
         floor thing in this list (without it the wall's length and the things beside it never stopped one) */
      e.span = Math.ceil(wd[0] / SQ - 1e-6);
      /* a light drawn hanging (its drawing starts in the air: the hurricane lantern, the paper lantern, the string lights) hangs
         from the tent's ridge where the house hung it over the floor, its top at the light's anchor there (house.js ANCHORS);
         world/layout.js lets it on the floor only where that is its place. Drawn at the floor, it floated a little above it. */
      if (on === "floor" && drawn && drawn[2] > 0.1) e.aloft = Math.round((HANG_Z - drawn[5]) * 1000) / 1000;
      things[id] = e;
    } catch (err) { failed.push([id, String(err && err.message || err).slice(0, 160)]); }
  }

  /* ---- each step's grid, from the rooms and the openings the art draws ---- */
  /* the tent's way in: tentShell (art/quarters/iso/room.mjs) cuts it in the east panel, a unit wide about the middle */
  const TENT_DOOR = { x0: 4, x1: 4.25, y0: 1.5, y1: 2.5, z0: 0, z1: 2, kind: "door", from: 0 };
  const grids = {};
  for (const step of [1, 2, 3, 4, 5]) {
    const st = STEPS[step - 1], rooms = roomsOf(step);
    /* what stands on a room's floor with no thing placed (the trophy hall's cabinets): its squares are blocked. A view draws the
       walls toward the camera as low sills, so the four views together say what stands. */
    const blocks = [];
    for (const view of [0, 1, 2, 3]) for (const s of buildRoom(st.id, { view, mode: "inside", things: false }).solids) if (s.bb) blocks.push(s.bb.map((v) => Math.round(v * 1000) / 1000));
    grids[step] = G.gridOf({ step, rooms, openings: st.tent ? [TENT_DOOR] : OPENINGS, blocks, tent: !!st.tent, wallH: WALL_H });
    /* the walls each view draws standing, not cut to a sill, as the house finds them (house.js wallBoxes): a thing hangs in
       a view only where one stands (world/layout.js shownIn). A wall between two rooms is low in a view that cuts either
       room's side of it. */
    grids[step].standing = [0, 1, 2, 3].map((view) => buildRoom(st.id, { view, mode: "inside", things: false }).solids
      .filter((s) => s.polys && s.polys.length && s.bb[5] > 0.31 && Math.min(s.bb[3] - s.bb[0], s.bb[4] - s.bb[1]) >= 0.25 - 1e-6).map((s) => s.bb.map((v) => Math.round(v * 1000) / 1000)));
  }

  /* ---- the shells: each kind's wallpaper and flooring at each step, in each view ---- */
  const PAT = /<pattern id="([^"]+)" width="([^"]+)" height="([^"]+)" patternUnits="userSpaceOnUse" patternTransform="matrix\(([^)]+)\)"><use href="#([^"]+)"\/>(<rect[^>]*\/>)?<\/pattern>/g;
  const ATTR = (s, a) => { const m = new RegExp(`\\s${a}="([^"]*)"`).exec(s); return m ? m[1] : null; };
  /* a tile's drawing: its paths, each { d, fill, fo, stroke, sw, so, cap, dash }, as the page paints them */
  const tilePaths = (body, code) => {
    const out = [];
    for (const m of body.matchAll(/<(path|rect)([^>]*)\/>/g)) {
      const a = m[2], d = m[1] === "rect" ? `M0 0h${ATTR(a, "width")}v${ATTR(a, "height")}h-${ATTR(a, "width")}z` : ATTR(a, "d");
      if (!d) continue;
      const q = { d };
      const fill = ATTR(a, "fill"); if (fill && fill !== "none") q.f = fill;
      const fo = ATTR(a, "fill-opacity"); if (fo) q.fo = +fo;
      const st = ATTR(a, "stroke"); if (st && st !== "none") { q.s = st; q.sw = +(ATTR(a, "stroke-width") || 1); const so = ATTR(a, "stroke-opacity"); if (so) q.so = +so; const cap = ATTR(a, "stroke-linecap"); if (cap) q.cap = cap; const da = ATTR(a, "stroke-dasharray"); if (da) q.dash = da.split(/[\s,]+/).map(Number); }
      out.push(q);
    }
    const left = body.replace(/<(path|rect)[^>]*\/>/g, "");
    if (left.trim()) throw new Error(`tile ${code} draws more than paths and rectangles: ${left.slice(0, 80)}`);
    return out;
  };
  const shells = {}, shellFiles = new Set();
  for (const kind of KIND_IDS) {
    const inside = KIND_INSIDE[kind];
    shells[kind] = {};
    for (const step of [1, 2, 3, 4, 5]) {
      const st = STEPS[step - 1], name = `${step}-${st.tent ? "tent" : inside.wall}-${inside.floor}`;
      shells[kind][step] = name;
      if (shellFiles.has(name)) continue;
      shellFiles.add(name);
      const { W: Wd, D: Dd } = originOf(step), rooms = roomsOf(step), views = [];
      for (const view of [0, 1, 2, 3]) {
        const sc = buildRoom(st.id, { view, mode: "inside", things: false }), defs = [];
        if (inside.wall && !st.tent) defs.push(finishScene(sc, { view, S, wall: inside.wall, pre: "hw" }));
        if (inside.floor) {
          const fl = finisher({ view, S, W: Wd, D: Dd, pre: "hf" });
          for (const s of sc.floor) {
            if (!s.polys || !s.polys.some((q) => q.n[2] === 1 && q.mat != null)) continue;
            const cx = (s.bb[0] + s.bb[3]) / 2, cy = (s.bb[1] + s.bb[4]) / 2;
            if (!rooms.some((r) => cx > r.x0 && cx < r.x1 && cy > r.y0 && cy < r.y1)) continue;
            for (const q of s.polys) if (q.n[2] === 1 && q.mat != null) { const u = fl.fill(inside.floor, "f", false, [s.bb[0], s.bb[1]]); q.mat = [u, u, u]; delete q.lines; delete q.lineMat; }
          }
          defs.push(fl.defs());
        }
        for (const s of [...sc.solids, ...sc.back]) for (const q of s.polys || []) if (Array.isArray(q.mat) && q.mat[1] === "var(--q-pane)" && !q.ao) q.mat = ["url(#hsky)", "url(#hsky)", "url(#hsky)"];
        /* a wall that some square of a room lies behind, on the screen and in depth, is drawn in order with the things */
        const cells = [];
        for (const r of rooms) { const nx = Math.round((r.x1 - r.x0) / SQ), ny = Math.round((r.y1 - r.y0) / SQ); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) cells.push(rbb({ bb: [r.x0 + i * SQ, r.y0 + j * SQ, 0, r.x0 + (i + 1) * SQ, r.y0 + (j + 1) * SQ, 2] }, view, Wd, Dd)); }
        const front = [], keep = [];
        for (const s of sc.solids) { const b = rbb(s, view, Wd, Dd); (cells.some((c) => screenOverlap(c, b) && sep(c, b) && !sep(b, c)) ? front : keep).push(s); }
        const tb = table();
        const sb = unlined(W.build({ W: Wd, D: Dd, floor: sc.floor, back: sc.back, ground: sc.ground, solids: keep }, { view, S }, { streaks: true }));
        let n = W.countPaths(sb);
        const shell = W.encode(sb, [0, 0], tb.tok);
        const walls = front.map((s) => { const b = unlined(W.build({ W: Wd, D: Dd, floor: [], ground: [], solids: [s] }, { view, S }, { streaks: true })); n += W.countPaths(b); return { id: s.id, bb: s.bb.map((v) => Math.round(v * 1000) / 1000), p: W.encode(b, [0, 0], tb.tok) }; });
        if (n > paths.shellMax) { paths.shellMax = n; paths.shellMaxId = `${name} view ${view}`; }
        const patterns = {}, tiles = {};
        for (const dstr of defs) {
          const inner = dstr.replace(/^<defs>|<\/defs>$/g, "");
          for (const m of inner.matchAll(PAT)) patterns[m[1]] = [m[5], +m[2], +m[3], m[4].split(/[\s,]+/).map(Number), m[6] ? [ATTR(m[6], "fill"), +(ATTR(m[6], "fill-opacity") || 1)] : 0];
          for (const g of inner.replace(PAT, "").matchAll(/<g id="([^"]+)">(.*?)<\/g>/g)) tiles[g[1]] = tilePaths(g[2], g[1]);
        }
        const fr = houseFrame(step, view, S).map((v) => Math.round(v * 100) / 100);
        views.push({ t: tb.list, frame: fr, shell, walls, patterns, tiles, sky: ["var(--hs-sky-top)", "var(--hs-sky-bot)"] });
      }
      writeFileSync(join(dir, "shell", `${name}.txt`), views.map((v) => JSON.stringify(v)).join("\n"));
    }
  }

  /* ---- the gorilla who walks (art/avatars/body.mjs, design batch D2): each pose it walks in, seen from the side with its
     face (the facings toward the viewer) and from behind (the facings away), as SVG with its colors left to the page: ink and
     paper follow the theme, the bandana keeps the person's color. The page makes each a picture at its own scale and turns
     it about the ground point for the other two facings. One unit of the room is GORILLA_UNITS of the mark's grid, so the
     gorilla reads as the room's owner (the coordinator, December 8, 2026): on all fours its shoulders (182 of the grid above
     the ground) stand at 0.73, a little above the desk's top at 0.61, and it is 1.45 long (362 of the grid). ---- */
  const GORILLA_UNITS = 250;
  const B = await import(new URL("../art/avatars/body.mjs", import.meta.url).href);
  const GORILLA_POSES = { idle: B.POSES.idle, walk1: B.POSES.walk1, walk2: B.POSES.walk2, type: { ...B.POSES.type, prop: null } };
  const gorilla = { units: GORILLA_UNITS, ground: [270, 450], poses: {} };
  for (const [name, pose] of Object.entries(GORILLA_POSES)) {
    const view = B.fit(name), o = { pose, view, size: 100, ink: "__INK__", paper: "__PAPER__", band: "__BAND__" };
    gorilla.poses[name] = { view, front: B.svg(name, o), back: B.svg(name, { ...o, back: true }) };
  }
  writeFileSync(join(dir, "gorilla.json"), JSON.stringify(gorilla));

  /* ---- where each thing stands in a room nobody has arranged: today's anchors (scripts/lib/world-defaults.mjs) ---- */
  const H = await A("iso/house.js"), Q = await import(new URL("../src/assets/js/engine/quarters.js", import.meta.url).href);
  const { DESK_SURFACE } = await A("iso/art/kit.js");
  const { defaultsOf, settleDefaults } = await import("./lib/world-defaults.mjs");
  /* the pets: drawn by the page from the person's own looks (the art's pet and home, quarters/iso/pets.js), so the catalog
     holds only where one stands, a square unit of floor as the house gives it (house.js ghostFloor), and no baked file */
  /* Its floor is the animal's own first home, the one it has until the person chooses another (pets.js lookOf): with a
     square unit for every pet, the dog's cushion, 1.3 wide, lay over the squares beside it. pets.js draws a home centered on
     the floor (fit), so a larger home chosen overhangs evenly by a little. The home is drawn the same at every facing, so a
     pet does not turn (turns: false). */
  const { HOME_OF } = await A("iso/pets.js"), { PLACES: HOMES } = await A("iso/art/pets/homes.js");
  const { PET_ANIMALS } = await import(new URL("../src/assets/js/engine/pet-catalog.js", import.meta.url).href);
  for (const t of Q.THINGS.filter((x) => x.kind === "pet")) {
    const a = PET_ANIMALS.find((p) => `animal-${p.id}` === t.id), homes = (a ? a.homes : []).map((h) => HOMES[HOME_OF[h]]).filter(Boolean);
    const w = Math.max(1, homes.length ? homes[0].w : 1), d = Math.max(1, homes.length ? homes[0].d : 1), r3 = (v) => Math.round(v * 1000) / 1000;
    things[t.id] = { name: t.name, w: r3(w), d: r3(d), h: 0.6, on: "floor", size: G.footprint({ w, d }, 0), page: true, turns: false };
  }
  /* the drawings of a person's practice laid on a wall (house.js onWall2D): the picture, the month's calendar, the mission
     card and the bests. Each room has them as its own things; the page draws them from the record (world/pictures.js), so
     they have no baked file. w and h as the house lays them: the picture 42 by 46 units at 0.62 across, the calendar and the
     card 0.7 square, a best 0.5 square. */
  const TILES = { "tile-picture": ["picture", 0.62, 0.62 * 46 / 42], "tile-calendar": ["calendar", 0.7, 0.7], "tile-mission": ["mission card", 0.7, 0.7] };
  for (let i = 0; i < 8; i++) TILES[`tile-best-${i}`] = ["personal best", 0.5, 0.5];
  for (const [id, [name, w, h]] of Object.entries(TILES)) {
    const e = { name, w, d: 0.03, h: Math.round(h * 1000) / 1000, on: "wall", size: G.footprint({ w, d: 0.03 }, 0), page: true, span: Math.ceil(w / SQ - 1e-6), band: [1.5, Math.round((1.5 + h) * 1000) / 1000] };
    things[id] = e;
  }
  /* the art's centerpiece (house.js, the Art place, from the Hut): a frame on the main room's north wall over the desk, where
     the house claims its span before anything else. It stays where it is (fixed), and the page draws it with the piece the
     person's clock chooses (world/pictures.js). */
  const { CENTER, A0, centerSpec } = await A("iso/art/centerpiece.js");
  const cs = centerSpec();
  things["art-center"] = { name: "art", w: cs.w, d: Math.round(cs.d * 1000) / 1000, h: Math.round(cs.h * 1000) / 1000, on: "wall", size: G.footprint({ w: cs.w, d: cs.d }, 0), page: true, fixed: true, span: Math.ceil(cs.w / SQ - 1e-6), band: [CENTER.z, Math.round((CENTER.z + cs.h) * 1000) / 1000] };
  /* a pair: the library ladder leans on the bookcase, so it stands only against the bookcase's front and moves with it
     (world/layout.js pairSpots). The house set it at the library's spot for a thing, past the end of the bookcase. */
  if (things["lib-ladder"] && things.bookcase) things["lib-ladder"].pair = "bookcase";
  const laid = defaultsOf({ H, Q, grids, things, SQ, footprint: G.footprint, deskSurface: DESK_SURFACE });
  for (const step of [2, 3, 4, 5]) {
    const rm = grids[step].rooms.find((r) => r.id === "main");
    if (rm) laid.room[step].unshift({ id: "art-center", room: "main", wall: "N", k: Math.round((A0 - rm.x0) / SQ), z: CENTER.z });
  }
  settleDefaults({ grids, things, ...laid }, await import(new URL("../src/assets/js/world/layout.js", import.meta.url).href));

  /* ---- the theme's own values: the desk things' local colors, and the light and dark tones of every token, which the page
     mixes for dusk and night under a light theme, as the house does (house.js sinkVars) ---- */
  const differ = Object.keys(VARS.light).filter((n) => VARS.dark[n] != null && VARS.light[n] !== VARS.dark[n] && /^#[0-9a-f]{6}$/i.test(VARS.light[n]) && /^#[0-9a-f]{6}$/i.test(VARS.dark[n]));
  const catalog = {
    S, weights, sq: SQ, kinds: KIND_IDS, shells, grids, things, defaults: laid.defaults, room: laid.room, desk: laid.desk,
    vars: { light: localVars("light"), dark: localVars("dark") },
    tones: { light: Object.fromEntries(differ.map((n) => [n, VARS.light[n]])), dark: Object.fromEntries(differ.map((n) => [n, VARS.dark[n]])) },
    roomTokens: ROOM_TOKENS.filter((n) => differ.includes(n)),
  };
  writeFileSync(join(dir, "catalog.json"), JSON.stringify(catalog));
  if (failed.length) throw new Error(`world-bake: ${failed.length} things failed: ${failed.map(([id, e]) => `${id}: ${e}`).join("; ")}`);
  return { things: Object.keys(things).length, shells: shellFiles.size, ms: Date.now() - t0, paths };
}

/* the size of a folder, raw, in bytes, and how many files */
export function sizeOf(dir) {
  let bytes = 0, files = 0;
  for (const f of filesOf(relative(ROOT, dir))) { bytes += statSync(f).size; files++; }
  return { bytes, files };
}

/* The bake for the sources as they are, kept in the cache: made when there is none (or force), else found. Returns its folder
   and what was done. The build and the gates (scripts/check-quarters-quick.mjs) share it. */
export async function ensureBaked({ force = false } = {}) {
  const hash = sourceHash(), kept = join(CACHE, hash);
  if (!force && existsSync(join(kept, "catalog.json"))) return { dir: kept, how: "copied from the cache" };
  const tmp = `${kept}.tmp-${process.pid}`;
  rmSync(tmp, { recursive: true, force: true });
  const s = await bake(tmp);
  if (existsSync(CACHE)) for (const d of readdirSync(CACHE)) if (d !== hash && !d.includes(".tmp-")) rmSync(join(CACHE, d), { recursive: true, force: true });
  rmSync(kept, { recursive: true, force: true });
  renameSync(tmp, kept);
  return { dir: kept, how: `baked ${s.things} things and ${s.shells} shells in ${s.ms} ms`, summary: s };
}

const main = fileURLToPath(import.meta.url) === resolve(process.argv[1] || "");
if (main) {
  const t0 = Date.now(), { dir, how } = await ensureBaked({ force: FORCE });
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(dirname(OUT), { recursive: true });
  cpSync(dir, OUT, { recursive: true });
  const { bytes, files } = sizeOf(OUT);
  console.log(`[world-bake] ${how}: ${files} files, ${(bytes / 1048576).toFixed(1)} MB, in ${Date.now() - t0} ms (${relative(ROOT, OUT)})`);
}
