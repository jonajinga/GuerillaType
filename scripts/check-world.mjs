#!/usr/bin/env node
/* The world's grid, its walking, and its painting (plans/world.md, phase 1).

   The node half tests src/assets/js/world/grid.js and walker.js on a small made-up house and on the art's own steps: rooms
   and squares, blocked squares, doors and wall spans, footprints, placing, hanging and the reasons a thing cannot go
   somewhere, the rooms a walker can reach, and the walking itself (gliding, sliding along a wall, a door crossed, a square at
   a time, the keys).

   The browser half opens a test page that is not part of the site (scripts/fixtures/world/page.js): this gate serves it at
   /world-gate/, with the built site behind it, on its own port, only while it runs. The page opens Field headquarters
   with 60 things the gate places, in a browser whose CPU is slowed four times (as scripts/check-quarters-perf.mjs does), at
   390 and 1280 px:

     First full draw         every thing painted, at most LIMIT.full ms from openScene to the first frame
     Lazy first paint        the walker's room first, at most LIMIT.first ms, with fewer things than all; the rest follow
     Walking                 three seconds back and forth across the things, no frame more than LIMIT.frame ms after the last
                             (at this small size only; see "A window" below)
     A press                 finds the thing under it by its own pixels, and the walker
     The keys                an arrow key held walks; with reduced motion one press is one square
     Themes and time         the dark theme paints, and differently; night under a light theme paints again, differently
     A refit                 the quarters room, resized from 1440x900 to 390x844, draws again at the new size (the canvas's
                             backing size is its CSS box times the pixel ratio), and a press at a thing's middle finds it
     The stage fills the window   on /you/quarters/#inside, at 390 by 844, 844 by 390, 1440 by 900, 1920 by 1080 and 2560 by 1440:
                             the stage and the room's view are the viewport to the pixel, the page does not scroll, and the six
                             controls are inside the viewport
     A window                the same page with cover (the scene fills the whole window, plans/world-town.md, "Drawing speed"), at
                             SIZES: the canvas's backing store at most BACKING pixels, the scene's bytes at most 96 MB, the first
                             paint at most LIMIT.firstAt ms, a press at a thing's middle finds it, and the scene's own work in
                             each frame of three seconds of walking (the time inside draw()) has a median of at most LIMIT.workMedian
                             ms and a 95th percentile of at most LIMIT.workP95 ms
     The green               /town/ at 390 by 844 and 1440 by 900 (and at 1440, the Depot's door into its hall and Back out): the first paint at most LIMIT.first ms, at most 96 MB of pixels,
                             the scene's work in a frame of three seconds of walking as for a window, and a door from Places
     No console errors

   The browser half needs a built site with the bake (npm run build, or node scripts/world-bake.mjs after one) and says so
   when there is none.

   Usage: node scripts/check-world.mjs   (npm run world; PORT sets the test page's port, 8893 by default) */

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { registerArt } from "./lib/world-node.mjs";
import * as G from "../src/assets/js/world/grid.js";
import * as K from "../src/assets/js/world/walker.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site"), FIXTURE = join(ROOT, "scripts", "fixtures", "world");
const PORT = Number(process.env.PORT) || 8893;
/* the brief's figures (plans/world.md, phase 1) */
/* first: what a visitor sees first, the walker's room (the plan's 500 ms); full: every thing painted with no lazy draw, kept
   looser since it measured 420 to 490 ms at 1280 px on the slowed browser and would fail on noise at 500 */
const LIMIT = { first: 500, full: 650, frame: 50, workMedian: 8, workP95: 16 };
/* the window sizes: [width, height, device scale, first paint limit]. The first paint is at most 500 ms, and at 2560 by 1440 at most
   700 ms (the owner, December 9, 2026). */
const SIZES = [[390, 844, 3, 500], [844, 390, 3, 500], [1440, 900, 2, 500], [1920, 1080, 1, 500], [2560, 1440, 1, 700]];
const BACKING = 4200000, MB = 1048576, MAX_BYTES = 96 * MB;
const SLOW = 4;
/* WORLD_SHOTS=<folder> keeps a picture of each theme at each width, and of the gorilla mid-walk, for a person to look at */
const SHOTS = process.env.WORLD_SHOTS || "";

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 300) : ""}`); if (ok) pass++; else fail++; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const r1 = (v) => Math.round(v * 10) / 10;

/* ================= the node half ================= */
console.log("\nThe grid (a made-up house of two rooms)");
/* A is 2 by 2 units, B beside it past a wall a quarter unit thick; a door joins them, a window cuts A's north wall, and a
   box stands in A's south-west square */
const A = { id: "a", name: "A", x0: 0, y0: 0, x1: 2, y1: 2 }, B = { id: "b", name: "B", x0: 2.25, y0: 0, x1: 4.25, y1: 2 };
const OPEN = [
  { x0: 2, x1: 2.25, y0: 0.5, y1: 1.5, z0: 0, z1: 2, kind: "door", from: 0 },
  { x0: 0.5, x1: 1.5, y0: -0.25, y1: 0, z0: 1, z1: 2, kind: "window", from: 0, to: 9 },
  { x0: 2.75, x1: 3.75, y0: -0.25, y1: 0, z0: 1, z1: 2, kind: "window", from: 3, to: 9 },
];
const grid = G.gridOf({ step: 2, rooms: [A, B], openings: OPEN, blocks: [[0, 1.5, 0, 0.5, 2, 1]], wallH: 3 });
const ra = G.roomOf(grid, "a"), rbm = G.roomOf(grid, "b");
chk(ra.nx === 4 && ra.ny === 4 && rbm.nx === 4, "a room is its size in half-unit squares", `${ra.nx} by ${ra.ny}`);
chk(same(ra.blocked, [12]) && rbm.blocked.length === 0, "what stands with no thing placed blocks its square", JSON.stringify(ra.blocked));
chk(grid.doors.length === 1 && grid.doors[0].axis === 0, "the door is found, crossed along x");
chk(same(grid.doors[0].sides, [{ room: "a", squares: [[3, 1], [3, 2]] }, { room: "b", squares: [[0, 1], [0, 2]] }]), "the door joins the squares on each side", JSON.stringify(grid.doors[0].sides));
chk(G.openingsAt(OPEN, 2).length === 2 && G.openingsAt(OPEN, 5).length === 3, "a window is there only from its step on");
const wN = grid.walls.find((w) => w.room === "a" && w.side === "N"), wE = grid.walls.find((w) => w.room === "a" && w.side === "E");
chk(grid.walls.length === 8 && wN.holes.length === 1 && wN.holes[0].kind === "window" && wE.holes[0].kind === "door", "each room has four walls, cut where the openings are");
chk(G.gridOf({ step: 1, rooms: [A], tent: true }).walls.length === 0, "the tent's canvas takes no wall things");
chk(same(G.squareAt(grid, 0.6, 1.9), { room: "a", i: 1, j: 3 }) && G.squareAt(grid, 2.1, 1) === null && !!G.doorAt(grid, 2.1, 1), "a point finds its square, and a door's gap is no square");

console.log("\nFootprints");
const stool = { w: 0.55, d: 0.55, h: 0.3 }, bench = { w: 1.6, d: 0.62, h: 0.68 }, rug = { w: 1.5, d: 1, h: 0.02, under: true }, tiny = { w: 0.3, d: 0.2, h: 0.5 };
const clock = { w: 0.9, d: 0.12, h: 0.9, span: 2 };
chk(same(G.footprint(stool), [2, 2]) && same(G.footprint(tiny), [1, 1]), "a footprint is the size rounded up to whole squares");
chk(same(G.footprint(bench, 0), [4, 2]) && same(G.footprint(bench, 1), [2, 4]), "a quarter turn swaps width and depth");
const st = G.standAt(grid, stool, { room: "a", at: [1, 1] });
chk(near(st.x, 0.5 + 0.225) && near(st.y, 0.5 + 0.225) && st.squares.length === 4 && near(st.bb[5], 0.3), "a thing stands centered in its squares", `${st.x}, ${st.y}`);
const hg = G.hangAt(grid, clock, { room: "a", side: "W", k: 1, z: 1 });
chk(hg.r === 3 && near(hg.y, 0.5) && near(hg.a1, 1.5) && near(hg.bb[3], 0.12), "a wall thing hangs from the wall's face, facing into the room");

console.log("\nPlacing");
let occ = G.occupancy(grid);
chk(occ.place("s1", stool, { room: "a", at: [0, 0] }) && occ.standing("a", 1, 1) === "s1", "a thing goes on free squares");
chk(occ.whyNot(stool, { room: "a", at: [1, 1] }) === "taken", "a square that is taken refuses another");
chk(occ.whyNot(stool, { room: "a", at: [2, 3] }) === "off the floor", "a thing may not hang off the floor");
chk(occ.whyNot(stool, { room: "a", at: [0, 2] }) === "blocked", "a blocked square refuses a thing");
chk(occ.whyNot(stool, { room: "a", at: [2, 1] }) === "in a doorway", "the squares at a door stay open");
chk(occ.whyNot(stool, { room: "z", at: [0, 0] }) === "no such room", "a room the step does not have refuses");
chk(occ.canPlace(rug, { room: "a", at: [0, 0] }) && occ.canPlace(rug, { room: "a", at: [0, 2] }) === false, "a rug lies under standing things, but not on a blocked square");
chk(occ.place("s1", stool, { room: "b", at: [2, 2] }) && occ.standing("a", 0, 0) === null && occ.standing("b", 3, 3) === "s1", "a thing moved leaves its old squares");
chk(!occ.place("s1", stool, { room: "b", at: [3, 3] }) && occ.standing("b", 2, 2) === "s1", "a move that cannot be made leaves the thing where it was");
occ.remove("s1");
chk(!occ.has("s1") && occ.standing("b", 2, 2) === null, "a thing removed frees its squares");
chk(occ.whyNotHung(clock, { room: "a", side: "N", k: 1, z: 1 }) === "over an opening", "a wall thing may not hang over a window");
chk(occ.hang("c1", clock, { room: "a", side: "W", k: 0, z: 1 }), "a wall thing hangs on free wall");
chk(occ.whyNotHung(clock, { room: "a", side: "W", k: 1, z: 1.5 }) === "taken", "the wall it takes refuses another");
chk(occ.canHang(clock, { room: "a", side: "W", k: 0, z: 2 }) && occ.canHang(clock, { room: "a", side: "W", k: 2, z: 1 }), "a wall thing above it, or beside it, may hang");
chk(occ.whyNotHung(clock, { room: "a", side: "W", k: 3, z: 1 }) === "off the wall" && occ.whyNotHung(clock, { room: "a", side: "W", k: 0, z: 2.5 }) === "off the wall", "a wall thing may not hang off the wall's ends or top");
chk(occ.whyNotHung(clock, { room: "a", side: "Q", k: 0, z: 1 }) === "no wall there", "a side with no wall refuses");
chk(same([...G.reachable(grid, "a")].sort(), ["a", "b"]), "the door joins the two rooms");
const shut = new Set(grid.doors[0].sides[0].squares.map(([i, j]) => `${i},${j}`));
chk(same([...G.reachable(grid, "a", (r, i, j) => !G.isBlocked(r, i, j) && !(r.id === "a" && shut.has(`${i},${j}`)))], ["a"]), "with the door's squares taken, the next room cannot be reached");

console.log("\nWalking");
occ = G.occupancy(grid);
occ.place("s2", stool, { room: "a", at: [1, 0] });
const free = K.walkable(grid, occ);
chk(free(1.25, 1.25) && !free(0.5, 0.5) && !free(0.25, 1.75) && !free(2.1, 0.2) && free(2.12, 1), "the walker stands on free floor and in a door, not on a thing, a blocked square or a wall");
let w = K.createWalker(1.25, 1.25);
for (let n = 0; n < 20; n++) K.move(w, free, 1, 0, 0.1);
chk(G.squareAt(grid, w.x, w.y)?.room === "b" && near(w.x, 4.25 - K.RADIUS, 0.051), "walking east goes through the door to the far wall of the next room", `${w.x.toFixed(2)}, ${w.y.toFixed(2)}`);
w = K.createWalker(1.75, 0.25);
for (let n = 0; n < 10; n++) K.move(w, free, 1, 0, 0.1);
chk(w.x <= 2 - K.RADIUS + 1e-9 && near(w.y, 0.25), "beside the door, the wall between the rooms stops the walker", w.x.toFixed(3));
w = K.createWalker(3, 0.4);
for (let n = 0; n < 5; n++) K.move(w, free, 1, -1, 0.1);
chk(near(w.y, K.RADIUS, 0.051) && w.x > 3 + 0.3, "walking into a wall at a slant slides along it", `${w.x.toFixed(2)}, ${w.y.toFixed(2)}`);
w = K.createWalker(0.25, 1.1);
for (let n = 0; n < 5; n++) K.move(w, free, 0, 1, 0.1);
chk(w.y <= 1.5 - K.RADIUS + 1e-9 && w.y > 1.3, "a blocked square stops the walker at its edge", w.y.toFixed(3));
chk(!K.move(K.createWalker(1, 1), free, 0, 0, 0.1) && !K.move(K.createWalker(1, 1), free, 1, 0, 0), "no direction or no time moves nothing");
w = K.createWalker(1.75, 0.75);
chk(K.stepSquare(w, grid, free, 1, 0) && near(w.x, 2.5) && near(w.y, 0.75), "a square at a time: through a door, to the square on its other side", `${w.x}, ${w.y}`);
chk(K.stepSquare(w, grid, free, -1, 0) && near(w.x, 1.75), "and back");
chk(K.stepSquare(w, grid, free, 0, 1) && near(w.y, 1.25) && !K.stepSquare(K.createWalker(1.75, 0.25), grid, free, 1, 0), "a square at a time moves one square, and not through a wall");
w = K.createWalker(0.25, 1.25);
chk(!K.stepSquare(w, grid, free, 0, 1) && near(w.y, 1.25), "a square at a time refuses a blocked square");
chk(same(K.dirOfKey("ArrowUp"), [0, -1]) && same(K.dirOfKey("d"), [1, 0]) && same(K.dirOfKey("A"), [-1, 0]) && K.dirOfKey("q") === null, "arrow keys and WASD point the way");
const turns = [0, 1, 2, 3].map((v) => K.planDir([1, 0], v));
chk(same(turns, [[1, 0], [0, -1], [-1, 0], [0, 1]]), "each view turns the keys with the plan", JSON.stringify(turns));
{
  const target = new EventTarget(), key = (type, k, more = {}) => target.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { key: k }, more));
  let reduced = false, view = 0;
  const steps = [];
  const keys = K.bindKeys(target, { view: () => view, reduced: () => reduced, onStep: (d) => steps.push(d) });
  key("keydown", "ArrowRight"); key("keydown", "s");
  const both = keys.dir();
  key("keyup", "ArrowRight");
  const one = keys.dir();
  key("keyup", "s");
  key("keydown", "d", { ctrlKey: true });
  const none = keys.dir();
  view = 1; reduced = true; key("keydown", "ArrowRight");
  keys.stop(); key("keydown", "ArrowLeft");
  chk(same(both, [1, 1]) && same(one, [0, 1]) && none === null, "held keys walk, together and alone, and a key with ctrl does not", JSON.stringify([both, one, none]));
  chk(same(steps, [[0, -1]]) && keys.dir() === null, "with reduced motion a press is one step, in the view's plan; stopped, the keys do nothing", JSON.stringify(steps));
}

console.log("\nThe gorilla's gait");
{
  await registerArt();
  const Go = await import("../src/assets/js/world/gorilla.js");
  const faces = [[1, 0], [0, 1], [-1, 0], [0, -1]].map((d) => Go.facingOf(d, 0));
  chk(same(faces, ["front", "frontTurned", "backTurned", "back"]), "it faces the viewer going down the screen and turns its back going up, each way round", JSON.stringify(faces));
  chk(same([0, 1, 2, 3].map((v) => Go.facingOf([1, 0], v)), ["front", "frontTurned", "backTurned", "back"]), "the same step in the plan faces another way in each view");
  const g = Go.createGait(), poses = [];
  for (let n = 0; n < 8; n++) { Go.stepGait(g, 0.1, 0, 0); poses.push(g.pose); }
  chk(poses[0] === "walk1" && poses.includes("walk2") && poses.filter((p, i) => i && p !== poses[i - 1]).length === 2, "walking steps between its two poses every stride", poses.join(" "));
  chk(Go.restGait(g).pose === "idle" && Go.sitGait(g).pose === "type", "stopped it stands; at the desk it sits to type");
  Go.carryGait(g, true); Go.stepGait(g, 0.4, 0, 0); const carried = g.pose; Go.restGait(g); const still = g.pose; Go.carryGait(g, false);
  chk(carried === "carry" && still === "carry" && g.pose === "idle", "carrying a thing it stands with its arms out, walking or still, and goes back on all fours when it sets it down", `${carried} ${still} ${g.pose}`);
  /* its drawing: every pose in every heading, the G board toward the viewer, nothing outside the pose's box (art/avatars/iso-check.mjs) */
  const { isoChecks } = await import("../art/avatars/iso-check.mjs");
  const iso = isoChecks(), isoBad = iso.filter((r) => !r.ok);
  chk(!isoBad.length, "the gorilla is drawn in the room's view: five poses in four headings, the G board toward the viewer, each inside its box", isoBad.length ? isoBad.slice(0, 3).map((r) => `${r.what} ${r.detail}`).join("; ") : `${iso.length} checks`);
}

console.log("\nThe art's own steps");
const { roomsOf } = await import("../src/assets/js/quarters/iso/camera.js");
const { OPENINGS, STEPS } = await import("../src/assets/js/quarters/iso/art/room.js");
for (const step of [2, 3, 4, 5]) {
  const g = G.gridOf({ step, rooms: roomsOf(step), openings: OPENINGS });
  const all = g.rooms.map((r) => r.id), reach = G.reachable(g, all[0]);
  chk(all.every((id) => reach.has(id)) && g.doors.some((d) => d.sides.some((s) => s.room === null)), `${STEPS[step - 1].id}: every room is reached through its doors, and one door leads outside`, `${g.rooms.length} rooms, ${g.doors.length} doors`);
}

console.log("\nTwo devices' layouts (sync/merge.js mergeDeep)");
{
  const { mergeDeep } = await import("../src/assets/js/sync/merge.js");
  const la = { v: 1, kind: "field", step: 3, things: [{ id: "hero-desk", room: "main", at: [3, 0], r: 0 }] };
  const lb = { v: 1, kind: "field", step: 4, things: [{ id: "hero-desk", room: "main", at: [5, 4], r: 1 }, { id: "floor-stove", room: "main", at: [0, 0], r: 0 }] };
  const A = { layout: la, places: { desk: "desk-mug" } }, B = { layout: lb, places: { floor: "floor-stove" } };
  const tsA = { quarters: "2026-12-08T10:00:00Z", "quarters.layout": "2026-12-08T10:00:00Z", "quarters.places.desk": "2026-12-08T10:00:00Z" };
  const tsB = { quarters: "2026-12-08T11:00:00Z", "quarters.layout": "2026-12-08T09:00:00Z", "quarters.places.floor": "2026-12-08T11:00:00Z" };
  const ts = {}, m = mergeDeep("quarters", A, B, tsA, tsB, ts), back = mergeDeep("quarters", B, A, tsB, tsA, {});
  chk(same(m.layout, la) && same(back.layout, la) && m.places.desk === "desk-mug" && m.places.floor === "floor-stove" && !Object.keys(ts).some((k) => k.startsWith("quarters.layout.")),
    "the arrangement made last wins whole, in either order, and places still merge one by one", JSON.stringify(m.layout).slice(0, 80));
}

/* ================= the browser half ================= */
const CAT = join(SITE, "assets", "world", "baked", "catalog.json");
if (!existsSync(CAT) || !existsSync(join(SITE, "assets", "js", "world", "scene.js"))) {
  console.log("\n(world browser half skipped: no built site with the world's bake. Run npm run build first.)");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
const cat = JSON.parse(readFileSync(CAT, "utf8"));

console.log("\nThe layout (layout.js, with the bake's defaults)");
const L = await import("../src/assets/js/world/layout.js");
const { THINGS: OWNABLE } = await import("../src/assets/js/engine/quarters.js");
const PLACE_NAMES = ["desk", "wall", "window", "floor", "light", "shelf", "library", "pet"];
const lists = Object.fromEntries(PLACE_NAMES.map((p) => [p, OWNABLE.filter((t) => t.place === p).map((t) => t.id)]));
/* a person's places as the house had them: the n-th thing of every list at once */
const placesAt = (n) => Object.fromEntries(PLACE_NAMES.map((p) => [p, lists[p][n % lists[p].length]]));
const strip = ({ id, ...e }) => e;
{
  let alone = 0, bad = [];
  for (const step of [1, 2, 3, 4, 5]) for (const [id, d] of Object.entries(cat.defaults[step])) {
    alone++;
    const r = L.readLayout(null, { cat, step, owned: [id], places: { floor: id } }), e = r.layout.things.find((x) => x.id === id);
    if (!e || !same(strip(e), d)) bad.push(`${step} ${id}`);
  }
  chk(alone > 200 && !bad.length, "with no layout, each thing a person can own stands at its default, beside the room's own things", `${alone} defaults; ${bad.slice(0, 4).join(", ")}`);
  let sets = 0, moved = 0, lost = [];
  for (const step of [1, 2, 3, 4, 5]) for (let n = 0; n < 16; n++) {
    const places = placesAt(n), r = L.readLayout(null, { cat, step, owned: Object.values(places), places });
    sets++;
    const ids = new Set(r.layout.things.map((e) => e.id));
    for (const id of Object.values(places)) if (cat.defaults[step][id] && !ids.has(id)) lost.push(`${step} ${id}`);
    moved += r.layout.things.filter((e) => cat.defaults[step][e.id] && !same(strip(e), cat.defaults[step][e.id])).length;
    if (r.layout.things.length !== ids.size) lost.push(`${step}: one placed twice`);
  }
  /* from the Hut up every room keeps them all; the tent is too small for one of everything with each pet's bed at its true size */
  chk(lost.every((l) => /^1 /.test(l)) && lost.length <= 6, "a room of one thing in every place keeps them all, each placed once (a crowded tent may send a few to the Cache)", `${sets} rooms, ${moved} moved off their defaults to a free spot, lost: ${lost.join(", ") || "none"}`);
  const step = 5, places = placesAt(0), owned = [...Object.values(places), "floor-hammock", "desk-radio"];
  const a = L.readLayout(null, { cat, step, owned, places });
  chk(a.cache.includes("floor-hammock") && a.cache.includes("desk-radio") && !a.cache.includes(places.floor) && !a.cache.includes("hero-desk"), "what a person owns and has not placed is in the Cache; the room's own things never are", a.cache.join(" "));
  const again = L.readLayout(JSON.parse(JSON.stringify(a.layout)), { cat, step, owned, places: {} });
  chk(same(again.layout.things, a.layout.things), "a layout read again is the same layout");
  const messy = { v: 1, kind: "field", step, things: [...a.layout.things, a.layout.things[0], { id: "no-such-thing", room: "main", at: [0, 0], r: 0 }, { id: "floor-hammock", room: "main", at: [99, 0], r: 0 }, { id: "desk-radio", desk: [9, 9] }, { id: "pet-cat", room: "main", at: [0, 0], r: 0 }] };
  const m = L.readLayout(messy, { cat, step, owned, places: {} });
  const ids = m.layout.things.map((e) => e.id);
  chk(ids.length === new Set(ids).size && !ids.includes("no-such-thing") && !ids.includes("pet-cat") && ids.includes("floor-hammock") && ids.includes("desk-radio"), "a broken layout is set right: no thing twice, none unknown or not owned, a spot off the room moved to a free one", ids.length);
  const room = a.room, hall = cat.grids[step].rooms.find((r) => r.id !== "main") || cat.grids[step].rooms[0];
  const take = (e) => !room.whyNot(e);
  const desk = room.entry("hero-desk"), lamp = room.entry("desk-lamp");
  chk(desk && lamp && room.whyNot({ ...lamp, id: "desk-radio" }) === "taken" && take({ id: "desk-radio", desk: [2, 1] }), "two things cannot share a place on the desk", room.whyNot({ ...lamp, id: "desk-radio" }));
  chk(room.whyNot({ id: "desk-radio", room: "main", at: [0, 0], r: 0 }).startsWith("it does not go") && room.whyNot({ id: "floor-hammock", room: "main", wall: "N", k: 1, z: 1 }).startsWith("it does not go"), "a desk thing cannot go on the floor, nor a floor thing on a wall");
  const winId = Object.keys(cat.defaults[step]).find((id) => cat.things[id].on === "window"), win = winId && cat.defaults[step][winId];
  chk(win && take({ id: winId, ...win }) && room.whyNot({ id: winId, ...win, k: win.k + 12 }) === "not on a window", "a window thing dresses a window and nothing else", winId);
  /* the way through: a row of lockers across the room behind a door, short of one; the last would shut it */
  const g = cat.grids[step], door = g.doors.find((d) => d.sides.every((x) => x.room));
  const side = door.sides[0], rm = G.roomOf(g, side.room), [di, dj] = side.squares[0];
  /* a line of things one square each, across the room in the line next to the door */
  const wallRoom = L.arrange(cat, g, []), small = Object.keys(cat.things).find((id) => L.placeable(cat, id) && !cat.things[id].under && cat.things[id].on === "floor" && same(G.footprint(cat.things[id], 0), [1, 1]));
  const lockers = [], t = cat.things[small], ci = di + (di === 0 ? 1 : -1), cj = dj + (dj === 0 ? 1 : -1);
  for (let n = 0; n < (door.axis === 0 ? rm.ny : rm.nx); n++) {
    const at = door.axis === 0 ? [ci, n] : [n, cj];
    if (!G.isBlocked(rm, at[0], at[1])) lockers.push({ id: small, room: rm.id, at, r: 0 });
  }
  for (const [k, e] of lockers.slice(0, -1).entries()) wallRoom.occ.place(`l${k}`, t, e);
  const last = lockers[lockers.length - 1];
  chk(wallRoom.whyNot(last) === "in the way", "a thing that would shut the way to a room is refused", `${lockers.length} of ${small} across ${rm.id}: ${wallRoom.whyNot(last) || "allowed"}`);
  /* a step changes: what still fits keeps its spot */
  const four = L.readLayout(a.layout, { cat, step: 4, owned, places: {} });
  const kept = four.layout.things.filter((e) => { const o = a.layout.things.find((x) => x.id === e.id); return o && same(e, o); }).length;
  chk(four.layout.step === 4 && kept >= four.layout.things.length / 2, "at another step, what still fits keeps its spot", `${kept} of ${four.layout.things.length}`);
  /* a thing on the desk turns with it */
  const onDesk = { id: "desk-radio", desk: [0, 0] }, d0 = { ...desk, r: 0 }, d2 = { ...desk, r: 2 };
  const s0 = L.spotOf(cat, g, onDesk, d0), s2 = L.spotOf(cat, g, onDesk, d2), db = G.standAt(g, cat.things["hero-desk"], d0).bb;
  const mid = (s) => [(s.bb[0] + s.bb[3]) / 2, (s.bb[1] + s.bb[4]) / 2];
  const [ax, ay] = mid(s0), [bx, by] = mid(s2), cx = (db[0] + db[3]) / 2, cy = (db[1] + db[4]) / 2;
  chk(near(ax + bx, 2 * cx, 1e-6) && near(ay + by, 2 * cy, 1e-6) && near(s0.z, cat.desk.z) && s0.bb[0] >= db[0] - 1e-6 && s0.bb[3] <= db[3] + 1e-6, "a thing on the desk stands on its top, and turns with it", `${[ax, ay].map(r1)} and ${[bx, by].map(r1)} about ${[cx, cy].map(r1)}`);
}

/* ---- the layout: 60 things over the five rooms of Field headquarters, a lane across each room kept free for the walker ---- */
const KIND = "field", STEP = 5, VIEW = 0, COUNT = 60, HUNG = 8;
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
      /* on a wall the view draws standing, so every thing is drawn (layout.js shownIn: a wall between two rooms is low) */
      if (oc.canHang(t, s) && L.shownIn({ room: r.id, wall: side, k }, VIEW, g)) { const key = `${id}#${out.length}`; oc.hang(key, t, s); out.push({ key, id, room: r.id, wall: side, k, z: 1.1 }); m++; break; }
    }
  }
  const main = g.rooms[0], j = Math.floor(main.ny / 2);
  return { layout: out, walker: { x: main.x0 + 1.5 * G.SQ, y: main.y0 + (j + 0.5) * G.SQ }, occ: oc };
}
const { layout, walker } = layoutOf();
chk(layout.length === COUNT, `the gate's layout holds ${COUNT} things`, `${layout.length} (${layout.filter((e) => e.wall).length} on walls)`);

/* ---- the test page, served with the site behind it ---- */
/* a person's first room at a step: one thing in every place, where the house had them (?room=default&step=N) */
const defaultRoom = (step, pet = "") => {
  const places = { ...placesAt(0), ...(pet ? { pet: `animal-${pet}` } : {}) }, r = L.readLayout(null, { cat, step, owned: Object.values(places), places });
  const g = cat.grids[step], rm = g.rooms[0];
  let w = null;
  for (let j = rm.ny - 1; j >= 0 && !w; j--) for (let i = rm.nx - 1; i >= 0 && !w; i--) if (!G.isBlocked(rm, i, j) && !r.room.occ.standing(rm.id, i, j)) w = { x: rm.x0 + (i + 0.5) * G.SQ, y: rm.y0 + (j + 0.5) * G.SQ };
  return { step, layout: r.layout.things, walker: w, ...(pet ? { pet: { animal: pet, look: {}, asleep: false } } : {}) };
};
const pageOf = (theme, room = { step: STEP, layout, walker }) => {
  const ids = [...new Set(room.layout.map((e) => e.id))].filter((id) => !cat.things[id].page);
  const pre = [`/assets/world/baked/catalog.json`, `/assets/world/baked/gorilla.json`, `/assets/world/baked/shell/${cat.shells[KIND][room.step]}.txt`, ...ids.map((id) => `/assets/world/baked/things/${id}.txt`)];
  const mods = ["scene.js", "paint.js", "grid.js", "layout.js", "walker.js", "gorilla.js"].map((f) => `<link rel="modulepreload" href="/assets/js/world/${f}">`);
  const cfg = JSON.stringify({ kind: KIND, step: room.step, view: VIEW, layout: room.layout, walker: room.walker, pet: room.pet || null }).replace(/</g, "\\u003c");
  return `<!doctype html><html lang="en" data-theme="${theme}"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>World test page</title>
<link rel="stylesheet" href="/assets/css/global.css"><link rel="stylesheet" href="/assets/css/page-profile.css">
${pre.map((u) => `<link rel="preload" as="fetch" crossorigin href="${u}">`).join("\n")}
${mods.join("\n")}
<style>body{margin:8px}canvas{display:block}</style></head>
<body><div class="qart" id="world-tokens"></div><canvas id="world"></canvas>
<script type="application/json" id="world-config">${cfg}</script>
<script type="module" src="/world-gate/page.js"></script></body></html>`;
};
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".ico": "image/x-icon" };
const server = createServer(async (req, res) => {
  try {
    const u = new URL(req.url, "http://x"), p = decodeURIComponent(u.pathname);
    if (p === "/world-gate/" || p === "/world-gate/index.html") { res.writeHead(200, { "content-type": TYPES[".html"] }); return res.end(pageOf(u.searchParams.get("theme") === "dark" ? "dark" : "light", u.searchParams.get("room") === "default" ? { ...defaultRoom(Number(u.searchParams.get("step")) || 5, u.searchParams.get("pet") || ""), ...(u.searchParams.get("at") ? { walker: Object.fromEntries(u.searchParams.get("at").split(",").map(Number).map((v, i) => [["x", "y"][i], v])) } : {}) } : undefined)); }
    let file = p === "/world-gate/page.js" ? join(FIXTURE, "page.js") : join(SITE, normalize(p).replace(/^(\.\.[/\\])+/, ""));
    if ((await stat(file).catch(() => null))?.isDirectory()) file = join(file, "index.html");
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404, { "content-type": "text/plain" }); res.end("not found"); }
});
await new Promise((ok, no) => { server.on("error", no); server.listen(PORT, "127.0.0.1", ok); }).catch((e) => {
  console.log(`  FAIL  could not serve the test page on 127.0.0.1:${PORT}: ${e.code || e.message}`);
  process.exit(1);
});
const BASE = `http://127.0.0.1:${PORT}`;

const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
async function open(ctx, url, slow = true) {
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") errors.push(`${url}: ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`${url}: ${e.message}`));
  page.on("response", (r) => { if (r.status() >= 400) errors.push(`${url}: ${r.status()} for ${r.url()}`); });
  if (slow) { const cdp = await ctx.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: SLOW }); }
  await page.goto(BASE + url);
  await page.waitForFunction(() => window.__world && window.__world.ready, null, { timeout: 30000 });
  return page;
}
/* A time to first paint is the middle of three openings of the page: one opening slowed by other work on the machine (another
   session's build, say) is set aside, and the limits stay what a visitor is promised. Six runs on a quiet machine on December 10,
   2026 measured first paint 190 to 380 ms and a full draw 345 to 580 ms; single openings beside other work reached 640 and 830. The
   last page opened is kept for the checks that follow. */
async function steady(ctx, url) {
  const ts = [];
  let page;
  for (let i = 0; i < 3; i++) {
    if (page) await page.close();
    page = await open(ctx, url);
    ts.push(await page.evaluate(() => window.__world.t));
  }
  const mid = [...ts].sort((a, b) => a.built - b.built)[1];
  return { page, t: mid, all: ts.map((x) => r1(x.built)).join(", ") };
}
const sums = {};
try {
  for (const [vw, vh] of [[1280, 800], [390, 844]]) {
    console.log(`\nThe world at ${vw} px, the CPU slowed ${SLOW} times`);
    const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: 1, serviceWorkers: "block" });
    /* every thing at once */
    let { page, t, all } = await steady(ctx, "/world-gate/?lazy=0");
    chk(t.firstThings === COUNT && t.built <= LIMIT.full, `first full draw of ${COUNT} things at most ${LIMIT.full} ms (the middle of three)`, `${r1(t.built)} ms of ${all} (files in ${r1(t.fetched)} ms, S ${t.S}, ${t.walls} front walls)`);
    await page.close();
    /* the walker's room first */
    ({ page, t, all } = await steady(ctx, "/world-gate/"));
    chk(t.firstThings < t.things && t.built <= LIMIT.first, `lazy first paint: the walker's room first, at most ${LIMIT.first} ms (the middle of three)`, `${r1(t.built)} ms of ${all} with ${t.firstThings} of ${t.things} things`);
    await page.waitForFunction(() => window.__world.done, null, { timeout: 30000 });
    t = await page.evaluate(() => window.__world.t);
    chk(t.allDrawn > t.built, "the rest are painted after, while the page is idle", `every thing by ${r1(t.allDrawn)} ms`);
    /* three seconds of walking */
    const walk = await page.evaluate(() => window.__world.walk(3000));
    /* the four views a quarters page keeps drawn ahead for its turns (world/room-page.js), with the 60 things */
    const ahead = await page.evaluate(() => window.__world.ahead());
    console.log(`  ${vw} px: the four views hold ${(ahead.bytes / 1048576).toFixed(1)} MB of pixels with ${ahead.things} things`);
    chk(ahead.bytes > 0 && ahead.bytes <= (vw < 700 ? 64 : 96) * MB, `${vw} px: the four views, drawn ahead, hold at most ${vw < 700 ? 64 : 96} MB of pixels`, `${(ahead.bytes / 1048576).toFixed(1)} MB`);
    if (SHOTS) { await page.evaluate(() => window.__world.walk(700, [0, 1])); await page.screenshot({ path: join(SHOTS, `world-${vw}-walking.png`) }); }
    chk(["walk1", "walk2", "front", "backTurned"].every((x) => walk.seen.includes(x)) && (await page.evaluate(() => window.__world.gait().pose)) === "idle", "the gorilla steps, turns with the way it goes, and stands when it stops", walk.seen.join(" "));
    if (vw >= 700) {
      /* a turn keeps where the gorilla heads: its picture is the one the new view sees for that heading */
      const hd = await page.evaluate(() => window.__world.headings([1, 0])), Go = await import("../src/assets/js/world/gorilla.js");
      chk(hd.every((h) => h.opened === Go.facingOf([1, 0], h.view) && h.placed === Go.facingOf([-1, 0], h.view)), "in each view the gorilla shows the picture its heading in the plan calls for, opened or set down after a turn", hd.map((h) => `${h.view}: ${h.opened}, ${h.placed}`).join("; "));
    }
    if (vw < 700) {
      /* a narrow screen: the walker's room fills it, and the camera keeps the gorilla in sight */
      const cam = await page.evaluate(() => window.__world.camera()), wp = await page.evaluate(() => window.__world.walkerPoint());
      const cv = await page.evaluate(() => { const r = document.getElementById("world").getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
      const house = await open(ctx, "/world-gate/?lazy=0&camera=house", false), hs = await house.evaluate(() => window.__world.S);
      await house.close();
      const moves = await page.evaluate(() => window.__world.camMoves || 0);
      chk(cam.follows && cam.S >= 1.8 * hs && moves > 5 && wp.x > cv[0] && wp.x < cv[0] + cv[2] && wp.y > cv[1] && wp.y < cv[1] + cv[3], "under 700 px the walker's room fills the screen, and the camera follows the gorilla as it walks", `S ${cam.S} against ${hs} for the whole house; it moved on ${moves} frames; the canvas ${cam.size.map(Math.round).join(" by ")}`);
    }
    /* the old small size only: at a window's size the time between frames measures this machine's software drawing (it has no
       graphics card), not the site, so the windows below are held to the scene's own work in a frame instead */
    chk(walk.frames > 60 && walk.worst <= LIMIT.frame && walk.movedFrames > 30, `walking 3 s: no frame more than ${LIMIT.frame} ms after the last`, `${walk.frames} frames, worst ${r1(walk.worst)} ms, what is behind the gorilla sorted again ${walk.splits} times`);
    /* a press */
    const mids = await page.evaluate(() => window.__world.middles());
    const found = mids.filter((m) => m.found);
    chk(found.length >= 0.6 * mids.length, "a press at a thing's middle finds that thing, unless another stands in front", `${found.length} of ${mids.length}`);
    const seen = found.filter((m) => m.on), pick = seen[Math.floor(seen.length / 2)];
    await page.mouse.click(pick.x, pick.y);
    let press = await page.evaluate(() => window.__world.press);
    chk(press && press.thing && press.thing.key === pick.key, "a real press on the canvas finds the thing under it", press && press.thing ? press.thing.id : "nothing");
    /* a square of the hall, or with the camera on one room, a square of the walker's room two from the walker's */
    const cam0 = await page.evaluate(() => window.__world.camera());
    const hall = cam0.follows ? cat.grids[STEP].rooms.find((r) => r.id === "main") : cat.grids[STEP].rooms[4], sp = await page.evaluate(([room, i, j]) => window.__world.squarePoint(room, i, j), [hall.id, 2, Math.floor(hall.ny / 2)]);
    await page.mouse.click(sp.x, sp.y);
    press = await page.evaluate(() => window.__world.press);
    chk(press && press.square && press.square.room === hall.id && press.square.i === 2 && press.square.j === Math.floor(hall.ny / 2), "a press on the floor finds the square under it", JSON.stringify(press && press.square));
    const wp = await page.evaluate(() => window.__world.walkerPoint());
    await page.mouse.click(wp.x, wp.y);
    press = await page.evaluate(() => window.__world.press);
    chk(press && press.walker && !press.thing, "a press on the walker finds the walker");
    /* the keys */
    const before = await page.evaluate(() => window.__world.where());
    await page.keyboard.down("ArrowUp"); await page.waitForTimeout(400); await page.keyboard.up("ArrowUp");
    await page.keyboard.down("d"); await page.waitForTimeout(400); await page.keyboard.up("d");
    const after = await page.evaluate(() => window.__world.where());
    chk(after[0] !== before[0] || after[1] !== before[1], "the arrow keys and WASD walk", `${before.map(r1)} to ${after.map(r1)}`);
    /* night under the light theme */
    const day = await page.evaluate(() => window.__world.pixels());
    const ms = await page.evaluate(() => window.__world.repaint({ time: "night" }));
    const night = await page.evaluate(() => window.__world.pixels());
    chk(night.sum !== day.sum && night.shown > 0, "night paints every picture again, in the sunk colors", `in ${r1(ms)} ms`);
    await page.close();
    /* the themes, each from a fresh page with every thing */
    for (const theme of ["light", "dark"]) {
      page = await open(ctx, `/world-gate/?lazy=0&theme=${theme}`, false);
      sums[`${vw}-${theme}`] = await page.evaluate(() => window.__world.pixels());
      if (SHOTS) await page.screenshot({ path: join(SHOTS, `world-${vw}-${theme}.png`) });
      /* the gorilla in each of its four headings, standing, mid-step and carrying */
      if (SHOTS) {
        await page.waitForFunction(() => window.__world.done, null, { timeout: 30000 });
        for (const facing of ["front", "frontTurned", "back", "backTurned"]) for (const pose of ["idle", "walk1", "carry"]) {
          await page.evaluate(([p, f]) => window.__world.show(p, f), [pose, facing]);
          await page.screenshot({ path: join(SHOTS, `world-${vw}-${theme}-${facing}-${pose}.png`) });
        }
      }
      await page.close();
    }
    const l = sums[`${vw}-light`], d = sums[`${vw}-dark`];
    chk(l.shown > 1000 && d.shown > 1000 && l.sum !== d.sum, "the light and dark themes both paint, each in its own colors");
    await ctx.close();
  }
  /* ---- a window: the scene fills the whole browser window ---- */
  const pct = (a, q) => { const v = [...a].sort((x, y) => x - y); return v.length ? v[Math.min(v.length - 1, Math.floor(q * v.length))] : NaN; };
  const WIN = [];
  for (const [vw, vh, dsf, firstMax] of SIZES) {
    console.log(`\nA window of ${vw} by ${vh} at device scale ${dsf}, the CPU slowed ${SLOW} times`);
    const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: dsf, serviceWorkers: "block" });
    const { page, t, all } = await steady(ctx, "/world-gate/?cover=1");
    chk(t.firstThings < t.things && t.built <= firstMax, `${vw}x${vh}: first paint at most ${firstMax} ms (the middle of three)`, `${r1(t.built)} ms of ${all} with ${t.firstThings} of ${t.things} things (files in ${r1(t.fetched)} ms, S ${t.S})`);
    await page.waitForFunction(() => window.__world.done, null, { timeout: 60000 });
    /* three seconds of walking */
    const walk = await page.evaluate(() => window.__world.walk(3000));
    const mem = await page.evaluate(() => window.__world.memory());
    chk(mem.backing <= BACKING, `${vw}x${vh}: the canvas's backing store is at most ${BACKING} pixels`, `${mem.width}x${mem.height} = ${mem.backing}, ratio ${r1(mem.dpr)}`);
    chk(mem.bytes > 0 && mem.bytes <= MAX_BYTES, `${vw}x${vh}: the scene holds at most 96 MB (the canvas, the backdrop and the sheets)`, `${(mem.bytes / MB).toFixed(1)} MB, of it sheets ${(mem.sheets / MB).toFixed(1)} MB`);
    const med = pct(walk.work, 0.5), p95 = pct(walk.work, 0.95);
    /* the time between frames here is this machine's software drawing, not the site's, so what is held to a limit is the time the
       scene spent inside draw() in each frame it drew (the median and the 95th percentile of 3 s of walking, the CPU slowed) */
    chk(walk.work.length >= 20 && med <= LIMIT.workMedian && p95 <= LIMIT.workP95, `${vw}x${vh}: walking 3 s, the scene's work in a frame has a median of at most ${LIMIT.workMedian} ms and a 95th percentile of at most ${LIMIT.workP95} ms`, `median ${r1(med)}, p95 ${r1(p95)} over ${walk.work.length} frames; the gap between frames (this machine's drawing) worst ${r1(walk.worst)} ms; backdrop painted ${mem.backdropPaints} times`);
    const mids = await page.evaluate(() => window.__world.middles());
    const seen = mids.filter((m) => m.found && m.on), pick = seen[Math.floor(seen.length / 2)];
    chk(!!pick && mids.filter((m) => m.found).length >= 0.5 * mids.length, `${vw}x${vh}: a press at a thing's middle finds that thing`, `${mids.filter((m) => m.found).length} found, ${seen.length} of them on the screen, of ${mids.length}`);
    if (pick) {
      await page.mouse.click(pick.x, pick.y);
      const press = await page.evaluate(() => window.__world.press);
      chk(press && press.thing && press.thing.key === pick.key, `${vw}x${vh}: a real press on the canvas finds it`, press && press.thing ? press.thing.id : "nothing");
    }
    const ahead = await page.evaluate(() => window.__world.ahead());
    console.log(`  ${vw}x${vh}: the four views hold ${(ahead.bytes / MB).toFixed(1)} MB`);
    WIN.push({ vw, vh, dsf, first: t.built, med, p95, bytes: mem.bytes, backing: mem.backing });
    await page.close();
    await ctx.close();
  }
  console.log("\nA window, in all:");
  for (const w of WIN) console.log(`  ${w.vw}x${w.vh}@${w.dsf}: first paint ${r1(w.first)} ms, work per frame median ${r1(w.med)} / p95 ${r1(w.p95)} ms, ${(w.bytes / MB).toFixed(1)} MB, ${w.backing} backing pixels`);
  console.log("\nA person's first room, at each step");
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, serviceWorkers: "block" });
    const counts = [];
    for (const step of [1, 2, 3, 4, 5]) {
      const page = await open(ctx, `/world-gate/?lazy=0&room=default&step=${step}`, false);
      const n = await page.evaluate(() => window.__world.things);
      /* what the view shows: a thing hung on a wall the view draws low is left out (layout.js shownIn) */
      counts.push(`${n}/${defaultRoom(step).layout.filter((e) => L.shownIn(e, VIEW, cat.grids[step])).length}`);
      if (SHOTS) await page.screenshot({ path: join(SHOTS, `world-default-step${step}.png`) });
      await page.close();
    }
    chk(counts.every((c) => c.split("/")[0] === c.split("/")[1]), "each step's first room draws every thing in it the view shows, the desk's own included", counts.join(" "));
    /* a pet, drawn by the page from its looks, in its spot */
    {
      /* the gorilla on the free square farthest from the pet, so it never stands over the bed the press looks for */
      const dr = defaultRoom(3, "dog"), pe = dr.layout.find((e) => e.id === "animal-dog"), pm = pe ? L.spotOf(cat, cat.grids[3], pe).bb : [0, 0, 0, 0, 0, 0];
      const occ = L.readLayout({ v: 1, kind: KIND, step: 3, things: dr.layout }, { cat, step: 3, owned: dr.layout.map((e) => e.id) }).room.occ;
      let far = null, fd = -1;
      for (const rm of cat.grids[3].rooms) for (let j = 0; j < rm.ny; j++) for (let i = 0; i < rm.nx; i++) {
        if (G.isBlocked(rm, i, j) || occ.standing(rm.id, i, j)) continue;
        const x = rm.x0 + (i + 0.5) * G.SQ, y = rm.y0 + (j + 0.5) * G.SQ, d = Math.hypot(x - (pm[0] + pm[3]) / 2, y - (pm[1] + pm[4]) / 2);
        if (d > fd) { fd = d; far = [x, y]; }
      }
      const page = await open(ctx, `/world-gate/?lazy=0&room=default&step=3&pet=dog${far ? `&at=${far.join(",")}` : ""}`, false);
      await page.waitForFunction(() => window.__world.done, null, { timeout: 30000 });
      const pet = await page.evaluate(() => { const m = window.__world.middles().find((x) => x.id === "animal-dog"); return m || null; });
      if (SHOTS) await page.screenshot({ path: join(SHOTS, "world-pet.png") });
      chk(pet && pet.found, "a pet is drawn by the page from its looks, and a press finds it", JSON.stringify(pet));
      await page.close();
    }
    /* the gorilla beside the desk, in front of it, before the study's bookcase, and behind a front wall, to see its size against the room's */
    if (SHOTS) for (const [name, at] of [["beside", "1.25,0.75"], ["front", "2.75,1.75"], ["bookcase", "-6.5,1.0"], ["wall", "2.5,3.75"]]) {
      const page = await open(ctx, `/world-gate/?lazy=0&room=default&step=5&at=${at}`, false);
      await page.screenshot({ path: join(SHOTS, `world-gorilla-${name}.png`) });
      await page.close();
    }
    await ctx.close();
  }
  console.log("\nReduced motion");
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: "reduce" });
    const page = await open(ctx, "/world-gate/?lazy=0", false);
    const a = await page.evaluate(() => window.__world.where());
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(300);
    const b = await page.evaluate(() => window.__world.where());
    chk(near(b[0] - a[0], 0.5, 1e-6) && near(b[1], a[1]), "with reduced motion, a press moves the walker one square", `${a.map(r1)} to ${b.map(r1)}`);
    await ctx.close();
    /* on a narrow screen the camera jumps, never glides: still while the gorilla is well inside, then at once to center it */
    const nctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: "reduce" });
    const np = await open(nctx, "/world-gate/?lazy=0", false), c0 = await np.evaluate(() => window.__world.camera().at);
    const hops = [];
    for (let n = 0; n < 8; n++) { await np.keyboard.press("ArrowRight"); await np.waitForTimeout(120); hops.push(await np.evaluate(() => window.__world.camMoves || 0)); }
    const far = cat.grids[STEP].rooms.find((r) => r.id === "hall"), before = hops[hops.length - 1];
    await np.evaluate(([x, y]) => window.__world.jumpTo(x, y), [(far.x0 + far.x1) / 2, (far.y0 + far.y1) / 2]);
    await np.waitForTimeout(300);
    const c1 = await np.evaluate(() => window.__world.camera().at), wp = await np.evaluate(() => window.__world.walkerPoint()), after = await np.evaluate(() => window.__world.camMoves || 0);
    const box = await np.evaluate(() => window.__world.camera().size);
    chk(before <= 2 && after - before === 1 && Math.abs(wp.x - 8 - box[0] / 2) < box[0] * 0.2, "with reduced motion the camera jumps, never glides: one move to the gorilla when it leaves the middle", `${c0.map(r1)} to ${c1.map(r1)}: ${before} moves walking, ${after - before} for the hall`);
    await nctx.close();
  }
  console.log("\nA refit: the quarters room, resized");
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, serviceWorkers: "block" });
    const page = await ctx.newPage(), perr = [];
    page.on("pageerror", (e) => perr.push(String(e)));
    await page.goto(`${BASE}/privacy/`);
    await page.evaluate(async () => {
      const m = await import("/assets/js/profiles.js"), ids = ["q:step-1", "q:step-2", "q:step-3", "q:floor-stove", "q:light-lantern", "q:desk-mug", "q:shelf-bamboo", "q:animal-dog"];
      m.updateActive((x) => {
        const at = new Date(Date.now() - 864e5).toISOString();
        x.depot = { bought: Object.fromEntries(ids.map((id) => [id, { at, price: 50 }])), banked: {}, drops: {} };
        x.preferences = { ...(x.preferences || {}), quarters: { places: { floor: "floor-stove", light: "light-lantern", desk: "desk-mug", shelf: "shelf-bamboo", pet: "animal-dog" } } };
        return x;
      });
    });
    await page.goto(`${BASE}/you/quarters/#inside`);
    const up = await page.waitForSelector(".qworld canvas", { timeout: 30000 }).then(() => true, () => false);
    if (!up) chk(false, "the room opens on the canvas");
    else {
      const drawn = () => page.waitForFunction(() => { const q = document.querySelector(".qworld"); return q && q.dataset.worldDrawn; }, null, { timeout: 30000 });
      await drawn();
      const w0 = await page.evaluate(() => document.querySelector(".qworld canvas").width);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForFunction((w) => { const c = document.querySelector(".qworld canvas"); return c && c.width !== w; }, w0, { timeout: 15000 }).catch(() => {});
      await drawn(); await page.waitForTimeout(500);
      const m = await page.evaluate(() => { const c = document.querySelector(".qworld canvas"), r = c.getBoundingClientRect(), d = window.devicePixelRatio; return { bw: c.width, bh: c.height, cw: r.width * d, ch: r.height * d, w0: 0 }; });
      chk(Math.abs(m.bw - m.cw) <= 2 && Math.abs(m.bh - m.ch) <= 2 && m.bw !== w0, "after a resize from 1440x900 to 390x844, the canvas's backing size is its CSS box times the pixel ratio", `${m.bw}x${m.bh} against ${m.cw.toFixed(1)}x${m.ch.toFixed(1)}, was ${w0} wide`);
      const mids = await page.evaluate(() => document.querySelector(".qworld").worldMiddles());
      const pick = mids.find((x) => x.on && x.found);
      let said = "";
      if (pick) { await page.mouse.click(pick.x, pick.y); await page.waitForTimeout(300); said = await page.evaluate(() => { const l = document.querySelector(".qworld").parentElement.querySelector("[aria-live]"); return l ? l.textContent : ""; }); }
      chk(!!pick && /^The /.test(said), "a press at a thing's middle still finds that thing", pick ? `${pick.id}: ${said}` : `no thing found among ${mids.length}`);
    }
    chk(perr.length === 0, "the refit raises no errors", perr.slice(0, 3).join(" | "));
    await ctx.close();
  }
  /* The stage is the window (plans/world-town.md, section 5; the owner, December 9, 2026: the quarters "window" did not use the full
     screen): on /you/quarters/#inside it fills the viewport to the pixel at each size below, the page does not scroll, and the six
     controls (Leave, the coins, the step's name, Step outside, More, and the room itself) are inside the viewport. */
  console.log("\nThe stage fills the window");
  for (const [w, h] of [[390, 844], [844, 390], [1440, 900], [1920, 1080], [2560, 1440]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, serviceWorkers: "block" });
    const page = await ctx.newPage(), perr = [];
    page.on("pageerror", (e) => perr.push(String(e)));
    await page.goto(`${BASE}/privacy/`);
    await page.evaluate(async () => {
      const m = await import("/assets/js/profiles.js"), ids = ["q:step-1", "q:step-2", "q:step-3", "q:floor-stove", "q:light-lantern", "q:desk-mug", "q:shelf-bamboo", "q:animal-dog"];
      m.updateActive((x) => {
        const at = new Date(Date.now() - 864e5).toISOString();
        x.depot = { bought: Object.fromEntries(ids.map((id) => [id, { at, price: 50 }])), banked: {}, drops: {} };
        x.preferences = { ...(x.preferences || {}), quarters: { places: { floor: "floor-stove", light: "light-lantern", desk: "desk-mug", shelf: "shelf-bamboo", pet: "animal-dog" } } };
        return x;
      });
    });
    await page.goto(`${BASE}/you/quarters/#inside`);
    const up = await page.waitForSelector(".qworld canvas", { timeout: 30000 }).then(() => true, () => false);
    if (!up) { chk(false, `${w} by ${h}: the room opens on the canvas`); await ctx.close(); continue; }
    await page.waitForFunction(() => { const q = document.querySelector(".qworld"); return q && q.dataset.worldDrawn; }, null, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(600);
    await page.evaluate(() => window.scrollTo(0, 400));
    const m = await page.evaluate(() => {
      const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom }; };
      const stage = document.querySelector(".qscene__stage"), view = document.querySelector("[data-quarters-room]"), root = document.documentElement;
      const six = { Leave: "[data-quarters-leave]", "Step outside": "[data-quarters-out]", More: "#quarters-more", room: ".qworld" };
      const out = {};
      for (const [k, sel] of Object.entries(six)) { const el = document.querySelector(sel); const b = el && !el.hidden && el.offsetParent !== null ? box(el) : null; out[k] = !!b && b.w > 0 && b.h > 0 && b.x >= -0.5 && b.y >= -0.5 && b.r <= innerWidth + 0.5 && b.b <= innerHeight + 0.5; }
      return { vw: innerWidth, vh: innerHeight, stage: box(stage), view: box(view), sx: window.scrollX, sy: window.scrollY, ow: root.scrollWidth, oh: root.scrollHeight, bodyOw: document.body.scrollWidth, bodyOh: document.body.scrollHeight, six: out, headers: document.querySelectorAll("header, footer, .site-header, .tab-bar, nav.breadcrumbs").length };
    });
    const fills = (b) => Math.abs(b.x) <= 0.5 && Math.abs(b.y) <= 0.5 && Math.abs(b.w - m.vw) <= 0.5 && Math.abs(b.h - m.vh) <= 0.5;
    chk(fills(m.stage) && fills(m.view), `${w} by ${h}: the stage and the room's view fill the viewport to the pixel`, JSON.stringify([m.stage, m.view]));
    chk(m.sx === 0 && m.sy === 0 && m.ow <= m.vw && m.oh <= m.vh && m.bodyOw <= m.vw && m.bodyOh <= m.vh, `${w} by ${h}: the page does not scroll`, JSON.stringify([m.sx, m.sy, m.ow, m.oh, m.bodyOw, m.bodyOh]));
    chk(Object.values(m.six).every(Boolean), `${w} by ${h}: Leave, Step outside, More and the room are inside the viewport`, JSON.stringify(m.six));
    chk(m.headers === 0, `${w} by ${h}: no header, tab bar, breadcrumbs or footer`, m.headers);
    await page.click("#quarters-more");
    await page.waitForTimeout(600);
    const menu = await page.evaluate(() => { const r = document.getElementById("quarters-more-menu").getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom, w: innerWidth, h: innerHeight }; });
    chk(menu.x >= -0.5 && menu.y >= -0.5 && menu.r <= menu.w + 0.5 && menu.b <= menu.h + 0.5, `${w} by ${h}: the More menu is inside the viewport, scrolling within itself when it is tall`, JSON.stringify(menu));
    chk(perr.length === 0, `${w} by ${h}: no errors`, perr.slice(0, 3).join(" | "));
    await ctx.close();
  }
  /* The green (plans/world-town.md, phase 3b): the first place outside the quarters, at /town/, held to the same window: the first
     paint, the pixels a scene holds, the scene's own work in a frame of three seconds of walking, the CPU slowed, and a door
     that opens its page. */
  console.log("\nThe green");
  for (const [vw, vh, dsf] of [[390, 844, 3], [1440, 900, 2]]) {
    const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: dsf, serviceWorkers: "block" });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => errors.push(`/town/: ${e.message}`));
    page.on("console", (m) => { if (m.type() === "error") errors.push(`/town/: ${m.text()}`); });
    const cdp = await ctx.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: SLOW });
    await page.goto(`${BASE}/town/`);
    const up = await page.waitForSelector(".qworld[data-world-drawn]", { timeout: 60000 }).then(() => true, () => false);
    if (!up) { chk(false, `${vw}x${vh}: the green is drawn`); await ctx.close(); continue; }
    const first = await page.evaluate(() => document.querySelector(".qworld").worldFirst());
    chk(first > 0 && first <= LIMIT.first, `${vw}x${vh}: the green's first paint at most ${LIMIT.first} ms`, `${r1(first)} ms`);
    await page.focus(".qworld");
    const w0 = await page.evaluate(() => document.querySelector(".qworld").worldWork());
    const work = [];
    for (const key of ["ArrowUp", "ArrowRight", "ArrowDown"]) {
      await page.keyboard.down(key);
      const part = await page.evaluate(() => new Promise((ok) => { const q = document.querySelector(".qworld"), out = []; let last = q.worldWork(); const t0 = performance.now(); const tick = () => { const n = q.worldWork(); if (n > last) out.push(n - last); last = n; if (performance.now() - t0 < 1000) requestAnimationFrame(tick); else ok(out); }; requestAnimationFrame(tick); }));
      await page.keyboard.up(key);
      work.push(...part);
    }
    const med = pct(work, 0.5), p95 = pct(work, 0.95);
    chk(work.length >= 20 && med <= LIMIT.workMedian && p95 <= LIMIT.workP95, `${vw}x${vh}: walking the green 3 s, the scene's work in a frame has a median of at most ${LIMIT.workMedian} ms and a 95th percentile of at most ${LIMIT.workP95} ms`, `median ${r1(med)}, p95 ${r1(p95)} over ${work.length} frames (all the work ${r1((await page.evaluate(() => document.querySelector(".qworld").worldWork())) - w0)} ms)`);
    const mem = await page.evaluate(() => ({ bytes: document.querySelector(".qworld").worldBytes(), backing: document.querySelector(".qworld").worldBacking() }));
    chk(mem.bytes > 0 && mem.bytes <= MAX_BYTES && mem.backing <= BACKING, `${vw}x${vh}: the green holds at most 96 MB of pixels, its canvas at most ${BACKING} backing pixels`, `${(mem.bytes / MB).toFixed(1)} MB, ${mem.backing} backing pixels`);
    WIN.push({ vw, vh, dsf, first, med, p95, bytes: mem.bytes, backing: mem.backing, green: true });
    /* the quiet bar (release 397): no name, coins or caption over the green; Leave, Places and More are icons alone, 44 px,
       each named, with a tooltip of its name; the place's name stays in the page's heading and title */
    {
      const q = await page.evaluate(() => {
        const bad = ["[data-town] .qbar__info", "[data-town-caption]", "[data-town-balance]"].filter((x) => document.querySelector(x));
        const icons = ["[data-town-leave]", "#town-places-btn", "#town-more"].map((x) => { const b = document.querySelector(x), r = b.getBoundingClientRect(), n = b.getAttribute("aria-label"); return !!b.querySelector("svg") && !b.textContent.trim() && n && b.dataset.tip === n && r.width >= 44 && r.height >= 44 ? "" : `${x}: "${b.textContent.trim()}" ${n} ${Math.round(r.width)}x${Math.round(r.height)}`; }).filter(Boolean);
        const h1 = document.getElementById("town-title");
        return { bad, icons, named: !!h1 && h1.textContent.trim() === "The green" && h1.classList.contains("visually-hidden") };
      });
      chk(!q.bad.length && !q.icons.length && q.named, `${vw}x${vh}: the green shows no name, coins or caption; Leave, Places and More are named icons alone, 44 px; the heading names the place`, JSON.stringify(q));
    }
    if (vw > 1000) {
      /* a door: Places, then the Supply Depot, enters its hall on the same page (history.pushState, phase 4); the browser's Back
         returns to the green at that door, and a reload of the green opens there too */
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      await page.click("#town-places-btn"); await page.keyboard.press("s");
      const row = await page.evaluate(() => document.activeElement.textContent.trim());
      await page.evaluate(() => { window.__samePage = 1; });
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => document.documentElement.dataset.townPlace === "depot" && document.querySelector(".qworld[data-world-drawn]"), null, { timeout: 30000 }).catch(() => {});
      const inHall = await page.evaluate(() => ({ same: window.__samePage === 1, title: document.title, label: document.querySelector(".qworld") && document.querySelector(".qworld").getAttribute("aria-label"), focus: !!(document.activeElement && document.activeElement.classList.contains("qworld")) }));
      chk(row === "Supply Depot" && /\/town\/depot\/$/.test(page.url()) && inHall.same && /^Supply Depot \|/.test(inHall.title) && inHall.label === "Supply Depot" && inHall.focus, "the green: S in Places moves to the Supply Depot, and choosing it enters the hall on the same page, its address, title and stage named, the focus on the stage", `${row}, ${page.url()}, ${JSON.stringify(inHall)}`);
      const hallMem = await page.evaluate(() => ({ bytes: document.querySelector(".qworld").worldBytes(), first: document.querySelector(".qworld").worldFirst() }));
      chk(hallMem.bytes > 0 && hallMem.bytes <= MAX_BYTES, "the hall holds at most 96 MB of pixels", `${(hallMem.bytes / MB).toFixed(1)} MB, first paint ${r1(hallMem.first)} ms`);
      await page.goBack();
      await page.waitForFunction(() => document.documentElement.dataset.townPlace === "green" && document.querySelector(".qworld[data-world-drawn]"), null, { timeout: 30000 }).catch(() => {});
      const back = await page.evaluate(() => ({ same: window.__samePage === 1, said: document.getElementById("town-status").textContent, path: location.pathname }));
      chk(back.same && back.path === "/town/" && /Supply Depot/.test(back.said), "Back from the hall returns to the green on the same page, at the Depot's door, and says so", JSON.stringify(back));
      await page.goto(`${BASE}/town/`);
      await page.waitForSelector(".qworld[data-world-drawn]", { timeout: 30000 });
      const said = await page.evaluate(() => document.getElementById("town-status").textContent);
      chk(/Supply Depot/.test(said), "the green opens again at the door last used, and says so", said);
    }
    await ctx.close();
  }
  for (const w of WIN.filter((x) => x.green)) console.log(`  the green ${w.vw}x${w.vh}@${w.dsf}: first paint ${r1(w.first)} ms, work per frame median ${r1(w.med)} / p95 ${r1(w.p95)} ms, ${(w.bytes / MB).toFixed(1)} MB`);
  chk(errors.length === 0, "no console errors", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
  server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
