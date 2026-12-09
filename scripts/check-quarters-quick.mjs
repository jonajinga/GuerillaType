#!/usr/bin/env node
/* The world's grid against its drawing, quickly (plans/world.md, "Gates"). Node only, a few seconds, no browser and no build:
   it reads the world's bake from its cache (scripts/world-bake.mjs makes it when the art has changed) and the art itself.

   For each step (and each kind's shell):
     Floor        every square of the grid lies on a floor the drawing has, in a room
     Doors        every room is reached from the first through its doors, one door leads outside, and each door sits in a
                  wall the drawing has
     Grid         the catalog's grid is the grid the art makes now
   For each thing, in each view and facing:
     Footprint    its baked picture stays inside the box of its footprint squares, up to its height, give or take MARGIN
   Files:
     The bake     at most BAKED_MAX files
     The site     fewer than SITE_MAX files in the built site, when there is one: Cloudflare Pages takes at most 20,000 files
                  in a deployment, and every new building and kind needs room under that
   Shape counts:
     Paths        a thing's picture and a shell's have at most CEILING paths (the measured worst and a fifth more)

   Usage: node scripts/check-quarters-quick.mjs [--kind=field] [--step=5] [--report]   (npm run quarters-quick)
          --report prints each measure's worst, to set the ceilings from. */

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { registerArt } from "./lib/world-node.mjs";
import { ensureBaked } from "./world-bake.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name) => { const a = process.argv.find((x) => x.startsWith(`--${name}=`)); return a ? a.slice(name.length + 3) : null; };
const REPORT = process.argv.includes("--report");
/* how far, in world units, a picture may reach past its footprint's box: an outline's width and a soft edge, and the shadow a
   thing casts on the floor, which reaches further the taller it stands (a tenth of its height) */
const MARGIN = 0.25, CAST = 0.1;
/* the most paths a picture may have: the worst measured on December 8, 2026 (a thing 294, a shell 559) and a fifth more */
const CEILING = { thing: 353, shell: 671 };

/* the bake's files: one for each thing and each kind's step, the catalog, and one for each place of the town (December 9,
   2026: 182), with room for the outsides as buildings and the props they share (plans/world-town.md, section 2) */
const BAKED_MAX = 300;
/* the built site's files: under Cloudflare Pages' 20,000 a deployment, with a margin */
const SITE_MAX = 19000;

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, REPORT ? 4000 : 400) : ""}`); if (ok) pass++; else fail++; };

const t0 = Date.now();
const { dir, how } = await ensureBaked();
await registerArt();
const G = await import("../src/assets/js/world/grid.js");
const { buildRoom, STEPS, OPENINGS, WALL_H } = await import("../src/assets/js/quarters/iso/art/room.js");
const { roomsOf } = await import("../src/assets/js/quarters/iso/camera.js");
const { P } = await import("../src/assets/js/quarters/iso/art/kit.js");
const L = await import("../src/assets/js/world/layout.js");
const cat = JSON.parse(readFileSync(join(dir, "catalog.json"), "utf8"));
const kinds = arg("kind") ? [arg("kind")] : cat.kinds, steps = arg("step") ? [Number(arg("step"))] : [1, 2, 3, 4, 5];
for (const k of kinds) if (!cat.kinds.includes(k)) { console.log(`quarters-quick: no kind ${k}. Kinds: ${cat.kinds.join(", ")}`); process.exit(2); }
console.log(`(the bake ${how}, in ${Date.now() - t0} ms)`);

/* the paths of a packed picture, counted from its stream (src/assets/js/world/paint.js says the format) */
function pathsOf(p) {
  const o = p.o;
  let i = 0, n = 0;
  const subs = () => { const c = o[i++]; n += c; for (let s = 0; s < c; s++) { const h = o[i++]; if (h >= 0) i += 2 * (h >> 1); } };
  while (i < o.length) {
    const op = o[i++];
    if (op <= 2) continue;
    if (op === 3) { i += 3; subs(); } else if (op === 4 || op === 6) { i += 1; subs(); } else if (op === 5) { i += 2; subs(); } else throw new Error(`unknown op ${op}`);
  }
  return n;
}

/* ---- the grid and the drawing, each step ---- */
const near = (v, w) => Math.abs(v - w) < 0.01;
const inBox = (b, x, y) => x >= b[0] - 0.01 && x <= b[3] + 0.01 && y >= b[1] - 0.01 && y <= b[4] + 0.01;
for (const step of steps) {
  const st = STEPS[step - 1], grid = cat.grids[step];
  console.log(`\n${st.id} (step ${step})`);
  const scenes = [0, 1, 2, 3].map((view) => buildRoom(st.id, { view, mode: "inside", things: false }));
  const floors = scenes.flatMap((sc) => sc.floor).filter((s) => s.bb && near(s.bb[5], 0)).map((s) => s.bb);
  const walls = scenes.flatMap((sc) => [...sc.solids, ...(sc.back || [])]).filter((s) => s.bb && s.bb[5] > 0.05).map((s) => s.bb);
  const off = [];
  for (const r of grid.rooms) for (let j = 0; j < r.ny; j++) for (let i = 0; i < r.nx; i++) {
    const [x, y] = G.centerOf(r, i, j);
    if (!floors.some((b) => inBox(b, x, y))) off.push(`${r.id}:${i},${j}`);
  }
  chk(off.length === 0, "every square lies on the drawing's floor", off.length ? `${off.length} do not: ${off.slice(0, 6).join(" ")}` : `${grid.rooms.reduce((n, r) => n + r.nx * r.ny, 0)} squares in ${grid.rooms.length} rooms`);
  const reach = G.reachable(grid, grid.rooms[0].id);
  chk(grid.rooms.every((r) => reach.has(r.id)) && grid.doors.some((d) => d.sides.some((s) => s.room === null)), "the doors join every room, and one leads outside", `${grid.doors.length} doors`);
  /* a door sits in a wall when the drawing has wall just past each of its ends, on its face toward the first room (the
     tent's canvas has no thickness: its door's gap is just outside it) */
  const loose = grid.doors.filter((d) => {
    const [x0, y0, x1, y1] = d.rect;
    const ends = d.axis === 0 ? [[x0, y0 - 0.1], [x0, y1 + 0.1]] : [[x0 - 0.1, y0], [x1 + 0.1, y0]];
    return !ends.every(([x, y]) => walls.some((b) => inBox(b, x, y)));
  });
  chk(loose.length === 0, "each door sits in a wall the drawing has", loose.map((d) => d.rect.join(",")).join(" "));
  /* the catalog's grid is the one the art makes now (the blocks only from the catalog, as the bake found them) */
  const now = G.gridOf({ step, rooms: roomsOf(step), openings: st.tent ? [] : OPENINGS, tent: !!st.tent, wallH: WALL_H });
  const strip = (g) => JSON.stringify({ rooms: g.rooms.map(({ blocked, ...r }) => r), walls: g.walls });
  chk(strip(now) === strip(grid), "the catalog's grid is the grid the art makes now");
  /* a person's first room: the room's own things, and each default where it can stand beside them (layout.js) */
  /* the practice tiles (tile-*) yield to every thing a person places (readLayout ranks them last), so each default is
     checked against the room's own things alone, and the tiles then fit among those */
  const tile = (e) => /^tile-/.test(e.id);
  const own = L.arrange(cat, grid, []), ownBad = cat.room[step].filter((e) => !tile(e) && !own.put(e)).map((e) => e.id);
  const defBad = Object.entries(cat.defaults[step]).filter(([id, d]) => own.whyNot({ id, ...d })).map(([id, d]) => `${id}: ${own.whyNot({ id, ...d })}`);
  ownBad.push(...cat.room[step].filter((e) => tile(e) && !own.put(e)).map((e) => e.id));
  chk(cat.room[step].some((e) => e.id === "hero-desk") && !ownBad.length && !defBad.length, "the room's own things and every default stand where the bake put them", [...ownBad, ...defBad].slice(0, 4).join(", ") || `${cat.room[step].length} the room's, ${Object.keys(cat.defaults[step]).length} defaults`);
}

/* ---- a layout saved by a newer version of the site is not read, and the page must not save over it (room-page.js) ---- */
console.log("\nA newer layout");
{
  const own = { cat, step: 5, kind: "field", owned: [], places: {} };
  const plain = L.readLayout(null, own), current = L.readLayout(JSON.parse(JSON.stringify(plain.layout)), own);
  const newer = L.readLayout({ v: L.LAYOUT_V + 1, kind: "field", step: 5, things: [{ id: "no-such-thing", room: "main", at: [0, 0], r: 0 }] }, own);
  chk(newer.newer === true && JSON.stringify(newer.layout) === JSON.stringify(plain.layout) && newer.layout.v === L.LAYOUT_V, "a layout with a newer v is answered with newer: true and the default layout", `v ${newer.layout.v}, ${newer.layout.things.length} things`);
  chk(!plain.newer && !current.newer && !L.readLayout({ v: 0, things: [] }, own).newer && !L.readLayout("x", own).newer, "no layout, the current one, an older one and a broken one are not newer");
}

/* ---- the things: each picture inside its footprint's box ---- */
console.log("\nThings");
const ORIGIN = { W: 5, D: 4, ox: 0, oy: 0 };
let worstOver = 0, worstOverId = "", worstPast = -Infinity, worstThing = 0, worstThingId = "", pics = 0;
const over = [];
/* a baked file: a line of JSON for each view */
const views = (f) => readFileSync(f, "utf8").split("\n").map((l) => JSON.parse(l));
const thingFiles = readdirSync(join(dir, "things")).map((f) => [f.replace(/\.txt$/, ""), { v: views(join(dir, "things", f)) }]);
for (const view of [0, 1, 2, 3]) {
  const anchor = P(0, 0, 0, view, cat.S, ORIGIN);
  for (const [id, all] of thingFiles) {
    const t = cat.things[id], file = all.v[view];
    for (const [r, p] of Object.entries(file.p)) {
      pics++;
      const n = pathsOf(p);
      if (n > worstThing) { worstThing = n; worstThingId = `${id} view ${view} facing ${r}`; }
      /* the footprint's box about the thing's corner, as standAt centers it in its squares */
      const [w, d] = G.sizeAt(t, +r), [cw, cd] = G.footprint(t, +r), top = Math.max(t.h, t.box ? t.box[5] : 0);
      /* a window thing dresses the window it is hung on, and may reach past it as it draws (shutters open beside it) */
      const ex = t.on === "window" && t.box ? Math.max(0, -t.box[0], t.box[3] - t.w, -t.box[1], t.box[4] - t.d) : 0;
      const px = (cw * G.SQ - w) / 2 + ex, py = (cd * G.SQ - d) / 2 + ex;
      const xs = [], ys = [];
      for (const x of [-px, w + px]) for (const y of [-py, d + py]) for (const z of [0, top]) { const q = P(x, y, z, view, cat.S, ORIGIN); xs.push(q[0] - anchor[0]); ys.push(q[1] - anchor[1]); }
      const b = p.b.map((v) => v / 10), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
      const most = Math.max(box[0] - b[0], box[1] - b[1], b[2] - box[2], b[3] - box[3]) / cat.S;
      if (most > worstOver) { worstOver = most; worstOverId = `${id} view ${view} facing ${r}`; }
      const allow = MARGIN + CAST * top;
      if (most - allow > worstPast) worstPast = most - allow;
      if (most > allow) over.push(`${id} v${view} r${r} by ${most.toFixed(2)}`);
    }
  }
}
chk(over.length === 0, `no thing draws past its footprint's box by more than ${MARGIN} units and a tenth of its height`, over.length ? `${over.length} of ${pics}: ${over.slice(0, REPORT ? 99 : 8).join("; ")}` : `${pics} pictures, the most ${worstOver.toFixed(2)} units (${worstOverId}), the nearest to its limit within ${(-worstPast).toFixed(2)}`);
chk(worstThing <= CEILING.thing, `a thing's picture has at most ${CEILING.thing} paths`, `the most ${worstThing} (${worstThingId})`);

/* ---- the shells ---- */
console.log("\nShells");
let worstShell = 0, worstShellId = "", shells = 0;
const names = new Set();
for (const k of kinds) for (const step of steps) names.add(cat.shells[k][step]);
for (const name of names) for (const view of [0, 1, 2, 3]) {
  const sh = views(join(dir, "shell", `${name}.txt`))[view];
  const n = pathsOf(sh.shell) + sh.walls.reduce((m, w) => m + pathsOf(w.p), 0);
  shells++;
  if (n > worstShell) { worstShell = n; worstShellId = `${name} view ${view}`; }
}
chk(worstShell <= CEILING.shell, `a shell has at most ${CEILING.shell} paths`, `${shells} shells, the most ${worstShell} (${worstShellId})`);
/* ---- the bake's files, and the built site's ---- */
console.log("\nFiles");
const filesIn = (d) => readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? filesIn(join(d, e.name)) : 1), 0);
const baked = filesIn(dir);
chk(baked <= BAKED_MAX, `the bake is at most ${BAKED_MAX} files`, `${baked} files`);
/* Cloudflare Pages takes at most 20,000 files in one deployment (scripts/check-standard-ebooks.mjs, FILE_LIMIT). The site is
   held to SITE_MAX, so every new building and kind has room under it. */
const SITE = join(ROOT, "_site");
if (existsSync(join(SITE, "index.html"))) {
  const n = filesIn(SITE);
  chk(n < SITE_MAX, `the built site has fewer than ${SITE_MAX.toLocaleString("en-US")} files (Cloudflare Pages takes 20,000 in a deployment)`, `${n.toLocaleString("en-US")} files`);
} else console.log("  (the built site's file count skipped: there is no _site. Run npm run build to check it.)");

if (REPORT) console.log(`\nworst: footprint ${worstOver.toFixed(3)} (${worstOverId}), thing paths ${worstThing} (${worstThingId}), shell paths ${worstShell} (${worstShellId})`);
console.log(`\n${pass} passed, ${fail} failed  (${Date.now() - t0} ms)`);
process.exit(fail ? 1 : 0);
