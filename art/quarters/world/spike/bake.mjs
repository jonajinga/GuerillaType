/* Bakes the paint lists of the canvas spike (plans/world.md: the geometry moves into the build). For every thing in the
   catalog, in each of the four views and four facings, it runs the thing's draw() and the kit's shading walk once, at
   S = 32, and writes what painting needs (baked.js says the format): one file for each thing (baked/things/<id>.json) and
   one file for each thing and view (baked/v<view>/<id>.json, what a page fetches), one bundle for each view with every
   thing in it (baked/bundle-v<view>.json). It bakes the shell of the fifth step in
   each view too (baked/shell-v<view>.json): the shell's paths, the walls that stand in front of some square, and the
   wallpaper's and flooring's patterns as their tiles' SVG and their matrices.

   Usage: node art/quarters/world/spike/bake.mjs   (writes art/quarters/world/spike/baked/, reports sizes raw and gzipped) */

import { register } from "node:module";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
register("./bake-hooks.mjs", import.meta.url);

const HERE = dirname(fileURLToPath(import.meta.url)), OUT = join(HERE, "baked");
const CK = await import("./canvas-kit.js");
const { encode } = await import("./baked.js");
const { WALKER } = await import("./walker.js");
const { P, rbb, sep, screenOverlap } = await import("/src/assets/js/quarters/iso/art/kit.js");
const { buildRoom, STEPS } = await import("/src/assets/js/quarters/iso/art/room.js");
const { finisher, finishScene } = await import("/src/assets/js/quarters/iso/art/finishes.js");
const { FLOOR_THINGS, resolve, RUG_CSS } = await import("/src/assets/js/quarters/iso/art/floor-things.js");
const { NEW_THINGS } = await import("/src/assets/js/quarters/iso/art/things-new.js");
const { GAP_THINGS } = await import("/src/assets/js/quarters/iso/art/things-gap.js");
const { MORE } = await import("/src/assets/js/quarters/iso/art/things-more.js");
const { DESK_THINGS, localVars } = await import("/src/assets/js/quarters/iso/art/desk-things.js");
const { WALL_THINGS, WINDOW_THINGS } = await import("/src/assets/js/quarters/iso/art/wall-things.js");
const { SWITCH_THINGS } = await import("/src/assets/js/quarters/iso/art/things-switch.js");
const { THINGS } = await import("/src/assets/js/quarters/iso/art/things.js");
const { HERO } = await import("/src/assets/js/quarters/iso/art/hero.js");
const { KIND_INSIDE, sinkVars, ROOM_TOKENS } = await import("/src/assets/js/quarters/iso/house.js");
const { roomsOf, originOf, houseFrame } = await import("/src/assets/js/quarters/iso/camera.js");

const S = 32, STEP = 5, { W, D } = originOf(STEP), SQ = 0.5;
const GLOWS = /^var\(--(?:vb-glow|q-lamp-pool|vb-shadow)\)$/;
const glowFix = (b) => { for (const e of b.out) if (e.kind === "f" && e.stroke === undefined && !e.op && GLOWS.test(e.fill)) e.stroke = "none"; return b; };

/* the catalog: house.js SPECS (desk, wall and window things, floor things, the gap things, the hero pieces, the switches),
   and the things the spike also places (the new things, the larger furniture, the kit's own) */
const by = (o) => Object.fromEntries(Object.entries(o).map(([k, s]) => [s.id || k, s]));
const HERO_BY = { "shelf-bamboo": HERO.shelfBamboo, "shelf-crate": HERO.shelfCrate, "shelf-brass": HERO.shelfBrass, "shelf-glass": HERO.shelfGlass, "lib-crate": HERO.library, "pet-dog": HERO.petDog, "pet-cat": HERO.petCat, "pet-parrot": HERO.petParrot, "pet-bowl": HERO.petBowl, "hero-desk": HERO.desk };
const CATALOG = { ...by(DESK_THINGS), ...by(WALL_THINGS), ...by(WINDOW_THINGS), ...FLOOR_THINGS, ...GAP_THINGS, ...HERO_BY, ...SWITCH_THINGS, ...NEW_THINGS, ...by(MORE), ...by(THINGS), __walker: WALKER };

/* a table of tokens for one file */
const table = () => { const list = [], at = new Map(); return { list, tok: (s) => { if (!at.has(s)) { at.set(s, list.length); list.push(s); } return at.get(s); } }; };
let WEIGHTS = null;

function bakeThing(spec, view, r) {
  let node = spec.draw(0, 0, r, { view, W, D });
  node = resolve(node, view, W, D);
  const flat = node.layer === "ground";
  const b = glowFix(CK.build({ W, D, floor: [], ground: flat ? [node] : [], solids: flat ? [] : [node] }, { view, S }));
  WEIGHTS = WEIGHTS || b.weights;
  return { b, flat, anchor: P(0, 0, 0, view, S, { W, D, ox: 0, oy: 0 }) };
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, "things"), { recursive: true });
for (const v of [0, 1, 2, 3]) mkdirSync(join(OUT, `v${v}`), { recursive: true });
const gz = (s) => gzipSync(s, { level: 9 }).length;
const failed = [], sizes = [], bundles = [0, 1, 2, 3].map(() => ({ ...table(), p: {} }));
const t0 = performance.now();
for (const [id, spec] of Object.entries(CATALOG)) {
  if (!spec || typeof spec.draw !== "function") { failed.push([id, "no draw()"]); continue; }
  const tb = table(), p = {};
  try {
    for (const view of [0, 1, 2, 3]) for (const r of [0, 1, 2, 3]) {
      const { b, flat, anchor } = bakeThing(spec, view, r);
      const pic = encode(b, anchor, tb.tok);
      if (flat) pic.f = 1;
      p[`${view}-${r}`] = pic;
      const bt = bundles[view], bp = encode(b, anchor, bt.tok);
      if (flat) bp.f = 1;
      (bt.p[id] = bt.p[id] || {})[r] = bp;
    }
  } catch (e) { failed.push([id, String(e.message || e).slice(0, 120)]); continue; }
  const json = JSON.stringify({ t: tb.list, p });
  writeFileSync(join(OUT, "things", `${id}.json`), json);
  /* and one file for each view, with its own table: what a page in that view fetches */
  let v0 = 0, v0gz = 0;
  for (const view of [0, 1, 2, 3]) {
    const tv = table(), pv = {};
    for (const r of [0, 1, 2, 3]) { const { b, flat, anchor } = bakeThing(spec, view, r); pv[r] = encode(b, anchor, tv.tok); if (flat) pv[r].f = 1; }
    const jv = JSON.stringify({ t: tv.list, p: pv });
    writeFileSync(join(OUT, `v${view}`, `${id}.json`), jv);
    if (view === 0) { v0 = jv.length; v0gz = gz(jv); }
  }
  sizes.push({ id, raw: json.length, gz: gz(json), view0: v0, view0gz: v0gz });
}
const tThings = performance.now() - t0;

/* the shell of the fifth step, as the spike draws it (spike.js buildShell), and its patterns */
const ROOMS5 = roomsOf(STEP).map((r) => ({ ...r, nx: Math.round((r.x1 - r.x0) / SQ), ny: Math.round((r.y1 - r.y0) / SQ) }));
const PAT = /<pattern id="([^"]+)" width="([^"]+)" height="([^"]+)" patternUnits="userSpaceOnUse" patternTransform="matrix\(([^)]+)\)"><use href="#([^"]+)"\/>(<rect[^>]*\/>)?<\/pattern>/g;
const shellSizes = [];
for (const view of [0, 1, 2, 3]) {
  const st = STEPS[STEP - 1], sc = buildRoom(st.id, { view, mode: "inside", things: false });
  const inside = KIND_INSIDE.field, defs = [];
  defs.push(finishScene(sc, { view, S, wall: inside.wall, pre: "hw" }));
  const fl = finisher({ view, S, W, D, pre: "hf" });
  for (const s of sc.floor) {
    if (!s.polys || !s.polys.some((q) => q.n[2] === 1 && q.mat != null)) continue;
    const cx = (s.bb[0] + s.bb[3]) / 2, cy = (s.bb[1] + s.bb[4]) / 2;
    if (!ROOMS5.some((r) => cx > r.x0 && cx < r.x1 && cy > r.y0 && cy < r.y1)) continue;
    for (const q of s.polys) if (q.n[2] === 1 && q.mat != null) { const u = fl.fill(inside.floor, "f", false, [s.bb[0], s.bb[1]]); q.mat = [u, u, u]; delete q.lines; delete q.lineMat; }
  }
  defs.push(fl.defs());
  for (const s of [...sc.solids, ...sc.back]) for (const q of s.polys || []) if (Array.isArray(q.mat) && q.mat[1] === "var(--q-pane)" && !q.ao) q.mat = ["url(#hsky)", "url(#hsky)", "url(#hsky)"];
  const cells = [];
  for (const r of ROOMS5) for (let i = 0; i < r.nx; i++) for (let j = 0; j < r.ny; j++) cells.push(rbb({ bb: [r.x0 + i * SQ, r.y0 + j * SQ, 0, r.x0 + (i + 1) * SQ, r.y0 + (j + 1) * SQ, 2] }, view, W, D));
  const front = [], keep = [];
  for (const s of sc.solids) { const b = rbb(s, view, W, D); (cells.some((c) => screenOverlap(c, b) && sep(c, b) && !sep(b, c)) ? front : keep).push(s); }
  const tb = table();
  const shell = encode(glowFix(CK.build({ W, D, floor: sc.floor, back: sc.back, ground: sc.ground, solids: keep }, { view, S })), [0, 0], tb.tok);
  const walls = front.map((s) => ({ id: s.id, bb: s.bb, p: encode(glowFix(CK.build({ W, D, floor: [], ground: [], solids: [s] }, { view, S })), [0, 0], tb.tok) }));
  /* the patterns: each tile's drawing once (tiles: its paths, each a path, a paint and an opacity), and for each pattern its
     tile, size, matrix and the darker overlay of a shaded face (a paint and an opacity, or 0) */
  const patterns = {}, tiles = {};
  for (const dstr of defs) {
    const inner = dstr.replace(/^<defs>|<\/defs>$/g, "");
    for (const m of inner.matchAll(PAT)) {
      const ov = m[6] ? /fill="([^"]+)" fill-opacity="([^"]+)"/.exec(m[6]) : null;
      patterns[m[1]] = [m[5], +m[2], +m[3], m[4].split(/[\s,]+/).map(Number), ov ? [ov[1], +ov[2]] : 0];
    }
    const rest = inner.replace(PAT, "");
    for (const g of rest.matchAll(/<g id="([^"]+)">(.*?)<\/g>/g)) {
      tiles[g[1]] = [...g[2].matchAll(/<path d="([^"]*)" fill="([^"]+)"(?: fill-opacity="([^"]+)")?\/>/g)].filter((q) => q[1]).map((q) => [q[1], q[2], q[3] ? +q[3] : 1]);
      const left = g[2].replace(/<path d="[^"]*" fill="[^"]+"(?: fill-opacity="[^"]+")?\/>/g, "");
      if (left) throw new Error(`tile ${g[1]} has more than plain paths: ${left.slice(0, 80)}`);
    }
    const left = rest.replace(/<g id="[^"]+">.*?<\/g>/g, "");
    if (left) throw new Error(`defs with more than tiles: ${left.slice(0, 80)}`);
  }
  const json = JSON.stringify({ t: tb.list, frame: houseFrame(STEP, view, S), shell, walls, patterns, tiles, sky: ["var(--hs-sky-top)", "var(--hs-sky-bot)"] });
  writeFileSync(join(OUT, `shell-v${view}.json`), json);
  shellSizes.push({ view, raw: json.length, gz: gz(json), walls: walls.length, patterns: Object.keys(patterns).length });
}
for (const [v, bt] of bundles.entries()) {
  const json = JSON.stringify({ t: bt.list, p: bt.p });
  writeFileSync(join(OUT, `bundle-v${v}.json`), json);
  shellSizes.push({ bundle: v, raw: json.length, gz: gz(json) });
}
writeFileSync(join(OUT, "weights.json"), JSON.stringify(WEIGHTS));

/* the catalog a baked page needs in place of the drawing code: the ids the spike lays out (in the order spike.js picks them,
   so a seed lays out the same house), each thing's footprint and height, and the theme's own vars for each theme */
{
  const byV = (o) => Object.fromEntries(Object.values(o).map((s) => [s.id, s]));
  const BIG = { ...FLOOR_THINGS, ...NEW_THINGS, ...GAP_THINGS, ...byV(MORE) };
  const big = Object.keys(BIG).filter((id) => { const s = BIG[id]; return s && s.draw && (!s.kind || ["floor", "yard"].includes(s.kind)) && !/rug|mat$|runner|blanket/.test(id); });
  const SMALL = byV(DESK_THINGS), small = Object.keys(SMALL), all = { ...BIG, ...SMALL };
  for (const id of Object.keys(SWITCH_THINGS)) if (all[id]) all[id] = SWITCH_THINGS[id]; // as house.js and the spike have it
  const sizes = Object.fromEntries([...big, ...small].map((id) => [id, { w: all[id].w, d: all[id].d, h: all[id].h }]));
  const vars = Object.fromEntries(["light", "dark"].map((th) => [th, [sinkVars(ROOM_TOKENS, "day", th), Object.entries(localVars(th)).map(([k, v]) => `--${k}:${v}`).join(";")].filter(Boolean).join(";")]));
  const json = JSON.stringify({ big, small, sizes, vars, rugCss: RUG_CSS });
  writeFileSync(join(OUT, "catalog.json"), json);
  shellSizes.push({ catalog: true, raw: json.length, gz: gz(json) });
}

const kb = (n) => `${Math.round(n / 102.4) / 10} KB`;
const sum = (k) => sizes.reduce((a, s) => a + s[k], 0);
console.log(`Baked ${sizes.length} things (16 pictures each: 4 views by 4 facings) in ${Math.round(tThings)} ms`);
console.log(`  all things: ${kb(sum("raw"))} raw, ${kb(sum("gz"))} gzipped one file each; per thing on average ${kb(sum("raw") / sizes.length)} raw, ${kb(sum("gz") / sizes.length)} gzipped (one view of it ${kb(sum("view0") / sizes.length)} raw, ${kb(sum("view0gz") / sizes.length)} gzipped)`);
const big = [...sizes].sort((a, b) => b.gz - a.gz).slice(0, 5);
console.log(`  largest gzipped: ${big.map((s) => `${s.id} ${kb(s.gz)}`).join(", ")}`);
for (const s of shellSizes) console.log(s.catalog ? `  catalog (sizes, ids, the theme's vars): ${kb(s.raw)} raw, ${kb(s.gz)} gzipped` : s.bundle !== undefined ? `  bundle of every thing in view ${s.bundle}: ${kb(s.raw)} raw, ${kb(s.gz)} gzipped` : `  shell, view ${s.view}: ${kb(s.raw)} raw, ${kb(s.gz)} gzipped (${s.walls} walls in front, ${s.patterns} patterns)`);
console.log(failed.length ? `  failed (${failed.length}): ${failed.map(([id, e]) => `${id}: ${e}`).join("; ")}` : "  none failed");
