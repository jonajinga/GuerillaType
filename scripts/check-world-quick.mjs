#!/usr/bin/env node
/* A place of the town against its drawing, quickly (plans/world-town.md, section 6). Node only, a few seconds, no browser
   and no build: it reads the place's baked file from the bake's cache (scripts/world-bake.mjs makes it when the art has
   changed) and the place's module itself (src/assets/js/world/places/<id>.js). quarters-quick stays the quarters' own check.

   For the place:
     Floor        every square of the grid lies on the place's ground, and the grid is the one the module makes now
     Doors        every door (a spot that goes to a place) stands on a free square that the walker reaches from the first
                  door, goes to a place the town has, and one leads out of this place
     Spots        every spot has a name, a free square to stand on, and a way to it from the first door (world/path.js, the
                  search tap-to-walk uses)
     Stock        (the Supply Depot) every group the Depot sells has a stand, so nothing sold is out of reach: each gear slot
                  with an item for sale, the keyboards, and each shelf of quarters things; each stand opens its own stock
     Showroom     (the Supply Depot) every mat lies on the floor and is blocked, and the square in front of it is free and
                  reached from the first door, so each thing the page stands there can be walked up to
     Central      (Guerilla Central) the mission board and the map room each have a spot that opens its sheet, and the
                  pennants' rail has a place for each of the seven days of the week's campaign
     Cache        (the Cache) each part the Cache shows (You, Keyboards, Quarters) has a spot that opens it, and every mat of
                  the storeroom floor lies on the floor, is blocked, and can be walked up to, as the Depot's showroom
     Trading Post (the Trading Post) the counter has a spot that opens the Trading Post's sheet
     Names        no two spots, and no two named fixtures, share a name: Look around says each once
     Footprints   no fixture's picture reaches past the box of its footprint by more than MARGIN and a tenth of its height
                  (its cast shadow); a tree or a bush, drawn by the outsides' own code, by its canopy's reach
     Ceilings     the place's paths at most PATHS, and its file at most FILE_KB compressed
     Houses       (the green) every kind's step with the new outside has its house baked alone (houses/<kind>-<step>.txt), which
                  fits the band kept for your lot; the lot it needs (world/lot.js, as the page blocks it) leaves its gate on a
                  free square of the lane, reached from the first door; each file is at most HOUSE_KB compressed

   Usage: node scripts/check-world-quick.mjs [--place=green] [--report]   (npm run world-quick -- --place=green)
          --report prints each measure's worst, to set the ceilings from. */

import { readFileSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import { registerArt } from "./lib/world-node.mjs";
import { ensureBaked, PLACE_IDS, HOUSE_KINDS, HOUSE_STEPS } from "./world-bake.mjs";

const arg = (name) => { const a = process.argv.find((x) => x.startsWith(`--${name}=`)); return a ? a.slice(name.length + 3) : null; };
const REPORT = process.argv.includes("--report");
/* how far a fixture's picture may reach past its footprint's box: an outline and a soft edge, and its cast shadow (a tenth of
   its height); a tree's or a bush's canopy reaches out about half its height, and its shadow with it */
const MARGIN = 0.25, CAST = 0.1, CANOPY = 0.62;
/* the most paths a place may have, its ground and fixtures by day and lit: the green measured 4,258 on December 9, 2026, and the
   Depot's hall 3,586, Guerilla Central 1,384, the Cache 1,036 and the Trading Post 993 on December 10, 2026, each and a fifth more */
const PATHS = { green: 5100, depot: 4300, central: 1700, cache: 1250, "trading-post": 1200 };
/* a place's file, compressed (plans/world-town.md, section 2) */
const FILE_KB = 200;
/* a house's file, compressed: the largest, the Mountain cabin's Lookout, measured 24 KB on December 11, 2026, and a half more */
const HOUSE_KB = 36;
/* the places a door may go to: the town's places, and the pages that stand for them until they are built */
const PLACES = new Set(["quarters", "green", "depot", "central", "cache", "trading-post"]);

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, REPORT ? 4000 : 400) : ""}`); if (ok) pass++; else fail++; };

const t0 = Date.now();
const ids = arg("place") ? [arg("place")] : PLACE_IDS;
for (const id of ids) if (!PLACE_IDS.includes(id)) { console.log(`world-quick: no place ${id}. Places: ${PLACE_IDS.join(", ")}`); process.exit(2); }
const { dir, how } = await ensureBaked();
await registerArt();
const G = await import("../src/assets/js/world/grid.js");
const { walkable } = await import("../src/assets/js/world/walker.js");
const { squaresOf, wayTo } = await import("../src/assets/js/world/path.js");
const { P } = await import("../src/assets/js/quarters/iso/art/kit.js");
console.log(`(the bake ${how}, in ${Date.now() - t0} ms)`);

/* the paths of a packed picture, counted from its stream (src/assets/js/world/paint.js says the format) */
function pathsOf(p) {
  const o = p.o;
  let i = 0, n = 0;
  const subs = () => { const c = o[i++]; n += c; for (let s = 0; s < c; s++) { const h = o[i++]; if (h >= 0) i += 2 * (h >> 1); } };
  while (i < o.length) {
    const op = o[i++];
    if (op <= 2) continue;
    if (op === 3) { i += 3; subs(); } else if (op === 4 || op === 6) { i += 1; subs(); } else if (op === 5) { i += 2; subs(); } else if (op === 7) { i += 4; const nd = o[i++]; i += nd; subs(); } else throw new Error(`unknown op ${op}`);
  }
  return n;
}

for (const id of ids) {
  console.log(`\n${id}`);
  const file = join(dir, "places", `${id}.txt`);
  if (!existsSync(file)) { chk(false, "the place is baked", file); continue; }
  const raw = readFileSync(file), data = JSON.parse(raw.toString("utf8"));
  const M = await import(new URL(`../src/assets/js/world/places/${id}.js`, import.meta.url).href);
  const grid = data.grid, [W, D] = data.size;

  /* ---- the floor ---- */
  const off = [];
  for (const r of grid.rooms) for (let j = 0; j < r.ny; j++) for (let i = 0; i < r.nx; i++) {
    const [x, y] = G.centerOf(r, i, j);
    if (x < 0 || y < 0 || x > W || y > D) off.push(`${r.id}:${i},${j}`);
  }
  chk(off.length === 0, "every square lies on the place's ground", off.length ? `${off.length} do not: ${off.slice(0, 6).join(" ")}` : `${grid.rooms.reduce((n, r) => n + r.nx * r.ny, 0)} squares in ${grid.rooms.length} room${grid.rooms.length === 1 ? "" : "s"}`);
  const day = M.build({ night: false });
  const blocks = day.fixtures.flatMap((f) => (f.block || []).map(([a, b, c, d]) => [a, b, 0, c, d, 0.9]));
  if (M.LOT) blocks.push([M.LOT.x0, M.LOT.y0, 0, M.LOT.x1, M.LOT.y1, 0.9]);
  for (const [a, b, c, d] of M.BLOCKS || []) blocks.push([a, b, 0, c, d, 0.9]);
  const now = G.gridOf({ step: 0, rooms: M.ROOMS, openings: [], blocks, tent: true });
  chk(JSON.stringify(now) === JSON.stringify(grid), "the baked grid is the grid the place's module makes now");

  /* ---- the doors and the spots ---- */
  const free = walkable(grid, null), map = squaresOf(grid, free), spots = data.spots || [];
  const doors = spots.filter((s) => s.action && s.action.go);
  const first = doors[0];
  const reach = (s) => !!(first && (s === first || wayTo(map, first.at, s.at)));
  const badDoors = doors.filter((d) => !free(d.at[0], d.at[1]) || !reach(d) || !PLACES.has(d.action.go)).map((d) => d.id);
  chk(doors.length > 0 && !badDoors.length && doors.some((d) => d.action.go !== id), "every door stands on a free square reached from the first, goes to a place of the town, and one leads out", badDoors.join(", ") || `${doors.length} doors: ${doors.map((d) => `${d.id} to ${d.action.go}`).join(", ")}`);
  const badSpots = spots.filter((s) => !s.name || !s.action || !s.square || s.square[0] == null || !free(s.at[0], s.at[1]) || !reach(s)).map((s) => s.id || "(no id)");
  chk(spots.length > 0 && !badSpots.length, "every spot has a name, an action, a free square to stand on, and a way from the first door", badSpots.join(", ") || `${spots.length} spots`);
  const names = [...spots.map((s) => s.name), ...new Set(data.walls.filter((w) => w.name).map((w) => `${w.name}|${w.only || ""}`))].map((n) => n.split("|")[0]);
  const spotNames = spots.map((s) => s.name.toLowerCase()), dupSpots = spotNames.filter((n, i) => spotNames.indexOf(n) !== i);
  /* a fixture shown in one variant at a time (the stall open or shut) may share its name with the other */
  const fixNames = data.walls.filter((w) => w.name).map((w) => [w.name.toLowerCase(), w.only || ""]);
  const dupFix = fixNames.filter(([n, v], i) => fixNames.findIndex(([m, u]) => m === n && (u === v || !u || !v)) !== i).map(([n]) => n);
  chk(!dupSpots.length && !dupFix.length, "names are unique within the place", [...dupSpots, ...dupFix].join(", ") || `${names.length} names`);

  /* the mats a place stands the page's things on (the Depot's showroom, the Cache's storeroom floor): on the floor, blocked, and
     each with a square in front of it reached from the first door */
  const mats = (least, what) => {
    const show = data.showroom || [], badShow = [];
    for (const m of show) {
      const [x0, y0, x1, y1] = m.mat;
      if (x0 < 0 || y0 < 0 || x1 > W || y1 > D) { badShow.push(`${m.id} off the floor`); continue; }
      const inside = [[x0 + 0.25, y0 + 0.25], [x1 - 0.25, y1 - 0.25]].some(([x, y]) => free(x, y));
      if (inside) badShow.push(`${m.id} not blocked`);
      if (!free(m.at[0], m.at[1]) || !reach({ at: m.at })) badShow.push(`${m.id} cannot be walked up to`);
    }
    chk(show.length >= least && !badShow.length, `${what} lies on the floor, is blocked, and has a square in front of it reached from the first door`, badShow.join(", ") || `${show.length} mats`);
  };

  /* ---- the Supply Depot: every group sold has a stand, and every showroom mat can be walked up to ---- */
  if (id === "depot") {
    const { STANDS } = await import("../src/assets/js/engine/depot-stands.js");
    const Dp = await import("../src/assets/js/engine/depot.js");
    const Q = await import("../src/assets/js/engine/quarters.js");
    const days = [0, 60, 120, 180, 240, 300].map((d) => new Date(2026, 0, 1 + d, 12));
    const soldSlots = new Set(Dp.ITEMS.filter((it) => days.some((d) => Dp.forSale(it, d))).map((it) => it.slot));
    const covered = new Set(STANDS.flatMap((s) => s.slots || (s.kb ? ["keyboard"] : [])));
    const lost = [...soldSlots].filter((sl) => !covered.has(sl));
    /* the quarters' shelves, by the places of things sold, and the kinds, styles and art frames */
    const shelfOfPlace = { shelf: "q-furniture", library: "q-furniture", desk: "q-furniture", wall: "q-furniture", window: "q-furniture", floor: "q-furniture", light: "q-furniture", wallpaper: "q-walls", flooring: "q-walls", door: "q-outside", roof: "q-outside", yard: "q-outside", pet: "q-pets", home: "q-pets" };
    const qNeeded = new Set([...Q.THINGS.filter((t) => !t.earn && t.grade !== "free").map((t) => shelfOfPlace[t.place] || `(no shelf for ${t.place})`), "q-kinds", "q-art"]);
    const qCovered = new Set(STANDS.filter((s) => s.q).map((s) => s.q));
    lost.push(...[...qNeeded].filter((q) => !qCovered.has(q)));
    const standSpots = new Set(spots.filter((s) => s.action && s.action.stand).map((s) => s.action.stand));
    const noSpot = STANDS.filter((s) => !standSpots.has(s.id)).map((s) => s.id);
    chk(!lost.length && !noSpot.length && standSpots.has("all"), "every group the Depot sells has a stand with a spot, and the counter searches them all", [...lost, ...noSpot].join(", ") || `${STANDS.length} stands, ${soldSlots.size} gear slots and ${qNeeded.size} quarters shelves`);
    mats(20, "every showroom mat");
  }

  /* ---- Guerilla Central: the mission board and the map room each have a spot that opens its sheet, and the rail holds a place
     for a pennant on each day of the week's campaign, Monday first, on the north wall within the room ---- */
  if (id === "central") {
    const sheets = ["missions", "map"].filter((k) => spots.some((s) => s.action && s.action.panel === k));
    chk(sheets.length === 2, "the mission board and the map room each have a spot that opens its sheet", sheets.join(", ") || "none");
    const pn = data.pennants || [], badPn = pn.filter((p, k) => p.day !== k || p.at[0] - p.w / 2 < 0 || p.at[0] + p.w / 2 > W || p.at[1] > 0.6 || p.at[2] - p.h / 2 < 0).map((p) => p.id);
    chk(pn.length === 7 && !badPn.length, "seven pennant places, one for each day of the week's campaign, on the north wall", badPn.join(", ") || `${pn.length} places`);
  }

  /* ---- the Cache: each part of the Cache (/town/cache/) has a spot that opens it, and the storeroom's mats can be walked up to ---- */
  if (id === "cache") {
    const parts = ["you", "keyboards", "quarters"].filter((k) => spots.some((s) => s.action && s.action.panel === "cache" && s.action.part === k));
    chk(parts.length === 3, "each part the Cache shows (You, Keyboards, Quarters) has a spot that opens it", parts.join(", ") || "none");
    mats(6, "every mat of the storeroom floor");
  }

  /* ---- the Trading Post: the counter opens its sheet ---- */
  if (id === "trading-post") {
    const counter = spots.find((s) => s.action && s.action.panel === "trading");
    chk(!!counter, "the counter has a spot that opens the Trading Post's sheet", counter ? counter.name : "none");
  }

  /* ---- footprints ---- */
  const S = 32, origin = { W, D, ox: 0, oy: 0 };
  const over = [];
  let worst = -Infinity, worstId = "";
  for (const w of data.walls) for (const p of [w.p, w.on].filter(Boolean)) {
    const [x0, y0, z0, x1, y1, z1] = w.bb, h = z1 - Math.min(0, z0);
    const drawn = day.fixtures.find((f) => f.id === w.id), tree = !!(drawn && drawn.sprite);
    const reachOut = tree ? CANOPY * h + MARGIN : MARGIN + CAST * h;
    const xs = [], ys = [];
    for (const x of [x0 - reachOut, x1 + reachOut]) for (const y of [y0 - reachOut, y1 + reachOut]) for (const z of [Math.min(0, z0), z1]) { const q = P(x, y, z, 0, S, origin); xs.push(q[0]); ys.push(q[1]); }
    const ax = p.a[0] / 10, ay = p.a[1] / 10, b = p.b.map((v) => v / 10);
    const pb = [b[0] + ax, b[1] + ay, b[2] + ax, b[3] + ay], box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    const most = Math.max(box[0] - pb[0], box[1] - pb[1], pb[2] - box[2], pb[3] - box[3]) / S;
    if (most > worst) { worst = most; worstId = w.id; }
    if (most > 0.02) over.push(`${w.id} by ${most.toFixed(2)}`);
  }
  chk(over.length === 0, "no fixture is drawn off its footprint", over.length ? `${over.length}: ${over.slice(0, REPORT ? 99 : 8).join("; ")}` : `${data.walls.length} fixtures, the nearest to its limit within ${(-worst).toFixed(2)} units (${worstId})`);

  /* ---- ceilings ---- */
  let paths = pathsOf(data.shell) + (data.shellOn ? pathsOf(data.shellOn) : 0);
  for (const w of data.walls) paths += pathsOf(w.p) + (w.on ? pathsOf(w.on) : 0);
  const ceiling = PATHS[id] ?? 3000;
  chk(paths <= ceiling, `the place has at most ${ceiling.toLocaleString("en-US")} paths`, `${paths.toLocaleString("en-US")} paths`);
  const kb = gzipSync(raw, { level: 9 }).length / 1024;
  chk(kb <= FILE_KB, `its file is at most ${FILE_KB} KB compressed`, `${kb.toFixed(1)} KB (${(raw.length / 1024).toFixed(0)} KB raw)`);

  /* ---- the houses on your lot (phase 6) ---- */
  if (id === "green") {
    const { lotFor, blockLot } = await import("../src/assets/js/world/lot.js");
    const B = data.band, missing = [], wide = [], shut = [], heavy = [];
    let most = 0, mostId = "";
    for (const kind of HOUSE_KINDS) for (const step of HOUSE_STEPS) {
      const f = join(dir, "houses", `${kind}-${step}.txt`), name = `${kind}-${step}`;
      if (!existsSync(f)) { missing.push(name); continue; }
      const raw2 = readFileSync(f), h = JSON.parse(raw2.toString("utf8"));
      if (!h.p || !h.fb || !h.door) { missing.push(`${name} (incomplete)`); continue; }
      const plan = lotFor(h, B), L = plan.L;
      if (L.x0 < B.x0 - 1e-6 || L.x1 > B.x1 + 1e-6 || L.y0 < B.y0 - 1e-6 || plan.oy + h.fb[3] > B.y1 + 1e-6) wide.push(`${name} ${(h.fb[2] - h.fb[0]).toFixed(1)} by ${(h.fb[3] - h.fb[1]).toFixed(1)}`);
      const g2 = blockLot(grid, L), free2 = walkable(g2, null), map2 = squaresOf(g2, free2), first2 = doors.find((d) => d.id !== "lot") || first;
      if (!free2(plan.gate[0], plan.gate[1]) || !wayTo(map2, first2.at, plan.gate)) shut.push(name);
      const kb2 = gzipSync(raw2, { level: 9 }).length / 1024;
      if (kb2 > most) { most = kb2; mostId = name; }
      if (kb2 > HOUSE_KB) heavy.push(`${name} ${kb2.toFixed(1)} KB`);
    }
    const n = HOUSE_KINDS.length * HOUSE_STEPS.length;
    chk(!missing.length, "every kind's step with the new outside has its house baked alone", missing.join(", ") || `${n} houses`);
    chk(!!B && !wide.length, "every house fits the band kept for your lot", wide.join(", ") || (B ? `band ${(B.x1 - B.x0).toFixed(1)} by ${(B.y1 - B.y0).toFixed(1)}` : "no band"));
    chk(!shut.length, "with each house's lot blocked, its gate is a free square of the lane, reached from the first door", shut.join(", ") || `${n} lots`);
    chk(!heavy.length, `each house's file is at most ${HOUSE_KB} KB compressed`, heavy.join(", ") || `the largest ${most.toFixed(1)} KB (${mostId})`);
    /* the fenced lot, for a kind with no new outside: its gate on the lane, reached with the lot blocked */
    const lotSpot = spots.find((s) => s.id === "lot"), g3 = blockLot(grid, data.lot), free3 = walkable(g3, null);
    chk(!!lotSpot && free3(lotSpot.at[0], lotSpot.at[1]) && !!wayTo(squaresOf(g3, free3), (doors.find((d) => d.id !== "lot") || first).at, lotSpot.at), "with the fenced lot blocked, its gate is a free square reached from the first door");
  }
}

console.log(`\n${pass} passed, ${fail} failed  (${Date.now() - t0} ms)`);
process.exit(fail ? 1 : 0);
