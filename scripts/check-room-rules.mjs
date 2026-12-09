#!/usr/bin/env node
/* The rules a room keeps (plans/world.md, phase 2), checked in node against the world's layout engine
   (src/assets/js/world/layout.js) and the baked catalog, for every step, every view and every kind's walls: the default layout,
   the room an old profile (places only, from before release 351) is given, and a few hundred random layouts made whole by the
   repair (readLayout), some saved at another step.

     Floor        a floor thing's squares are on the floor of its room, and its drawing stays inside the room's walls
     Stands       a floor thing stands on the floor: its drawing starts at the floor, not in the air, but for a hanging
                  light where the house hung it over the floor (the tent), which hangs from the ridge
     Wall         a thing the catalog hangs is on a wall, along it and clear of its doors and windows
     Overlap      no two things share a square, a length of wall or a place on the desk, unless one lies under (a rug)
     Pair         a thing that leans on another (the library ladder on the bookcase) stands against its front
     Depth        the order the scene draws in (world/depth.js) puts nothing behind a thing it stands in front of, judged by the squares: for
                  two things whose pictures meet, the one whose floor box lies wholly in front is drawn later
     Shown        a thing hung on a wall that a view cuts to a sill is not drawn in that view

   Usage: node scripts/check-room-rules.mjs [--random=N]   (npm run room-rules; N defaults to 300) */

import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { registerArt } from "./lib/world-node.mjs";
import { ensureBaked } from "./world-bake.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
await registerArt();
const L = await import(new URL("../src/assets/js/world/layout.js", import.meta.url).href);
const G = await import(new URL("../src/assets/js/world/grid.js", import.meta.url).href);
const K = await import(new URL("../src/assets/js/quarters/iso/art/kit.js", import.meta.url).href);
const C = await import(new URL("../src/assets/js/quarters/iso/camera.js", import.meta.url).href);
const DEP = await import(new URL("../src/assets/js/world/depth.js", import.meta.url).href);
const Q = await import(new URL("../src/assets/js/engine/quarters.js", import.meta.url).href);

const N_RANDOM = Number((process.argv.find((a) => a.startsWith("--random=")) || "").slice(9)) || 300;
const { dir } = await ensureBaked();
const cat = JSON.parse(readFileSync(join(dir, "catalog.json"), "utf8"));
const E = 1e-6, TOL = 0.05;

let pass = 0, fail = 0;
const fails = new Map();
const chk = (ok, rule, info) => { if (ok) { pass++; return; } fail++; const l = fails.get(rule) || []; if (l.length < (process.env.ROOM_RULES_ALL ? 1e9 : 6)) l.push(info); fails.set(rule, l); };

/* ---- a seeded random, so a failure can be found again ---- */
let seed = 20261209;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];

/* the shells' front walls, by kind, step and view: the boxes the scene draws in depth with the things */
const walls = new Map();
const wallsOf = (kind, step, view) => {
  const name = cat.shells[kind][step], key = `${name}|${view}`;
  if (!walls.has(key)) {
    const lines = readFileSync(join(dir, "shell", `${name}.txt`), "utf8").split("\n");
    for (let v = 0; v < 4; v++) walls.set(`${name}|${v}`, JSON.parse(lines[v]).walls.map((w, n) => ({ key: `wall:${w.id}:${n}`, bb: w.bb, wall: true })));
  }
  return walls.get(key);
};

/* a thing's drawn box in the plan at facing r, from its baked box at facing 0 (kit.js place: turned about the middle of its
   w by d, then set at its footprint's corner) */
function drawnBox(t, r, x, y) {
  const b = t.box || [0, 0, 0, t.w, t.d, t.h], [fw, fd] = G.sizeAt(t, r);
  const turn = ([px, py]) => { const [a, c] = K.rotVec(px - t.w / 2, py - t.d / 2, r); return [x + fw / 2 + a, y + fd / 2 + c]; };
  const p = [turn([b[0], b[1]]), turn([b[3], b[4]])];
  return [Math.min(p[0][0], p[1][0]), Math.min(p[0][1], p[1][1]), b[2], Math.max(p[0][0], p[1][0]), Math.max(p[0][1], p[1][1]), b[5]];
}

/* ---- the rules, for one layout made whole ---- */
function rules(where, step, entries, { depth = true, kinds = cat.kinds } = {}) {
  const grid = cat.grids[step], desk = entries.find((e) => e.id === "hero-desk" && !e.desk && !e.wall) || null;
  const kindOf = (e) => L.kindOf(e, cat);
  const floor = entries.filter((e) => kindOf(e) === "floor"), hung = entries.filter((e) => e.wall), onDesk = entries.filter((e) => e.desk);
  const occ = G.occupancy(grid);

  for (const e of floor) {
    const t = cat.things[e.id], rm = G.roomOf(grid, e.room), { squares } = G.standAt(grid, t, e);
    const off = squares.filter(([i, j]) => i < 0 || j < 0 || i >= rm.nx || j >= rm.ny || G.isBlocked(rm, i, j));
    chk(!off.length, "Floor", `${where}: ${e.id} at ${e.room} [${e.at}] has squares off the floor`);
    const s = L.spotOf(cat, grid, e), b = drawnBox(t, e.r || 0, s.x, s.y);
    chk(b[0] >= rm.x0 - TOL && b[1] >= rm.y0 - TOL && b[3] <= rm.x1 + TOL && b[4] <= rm.y1 + TOL, "Floor", `${where}: ${e.id} at ${e.room} [${e.at}] r${e.r || 0} is drawn over a wall (${b.slice(0, 2).concat(b.slice(3, 5)).map((v) => v.toFixed(2))} in ${[rm.x0, rm.y0, rm.x1, rm.y1]})`);
    /* a light drawn hanging hangs from the tent's ridge, where the house hung it over the floor, and nowhere else */
    const hangsOver = t.aloft && cat.defaults[step][e.id] && L.kindOf(cat.defaults[step][e.id]) === "floor";
    chk(!(t.box && t.box[2] > 0.1) || hangsOver, "Stands", `${where}: ${e.id} stands on the floor but is drawn from ${t.box && t.box[2]} up, in the air`);
    if (hangsOver) chk(Math.abs(s.z + t.box[5] - 2.2) < 0.01, "Stands", `${where}: ${e.id} hangs with its top at ${s.z + t.box[5]}, not at the ridge`);
    chk(t.on !== "wall" && t.on !== "window", "Wall", `${where}: ${e.id} hangs on a ${t.on} but stands on the floor`);
    chk(t.turns !== false || !(e.r || 0), "Floor", `${where}: ${e.id}, drawn the same at every facing, stands turned (r${e.r})`);
    for (const o of floor) {
      if (o === e || o.room !== e.room || entries.indexOf(o) < entries.indexOf(e)) continue;
      const u = cat.things[o.id];
      if (!!t.under !== !!u.under) continue;
      const mine = new Set(squares.map(([i, j]) => `${i},${j}`)), both = G.standAt(grid, u, o).squares.filter(([i, j]) => mine.has(`${i},${j}`));
      chk(!both.length, "Overlap", `${where}: ${e.id} and ${o.id} share squares in ${e.room}`);
    }
    if (t.pair) {
      const p = entries.find((x) => x.id === t.pair);
      chk(!!p && L.pairSpots(cat, e.id, p).some((q) => q.room === e.room && q.at[0] === e.at[0] && q.at[1] === e.at[1] && (q.r || 0) === (e.r || 0)), "Pair", `${where}: ${e.id} at ${e.room} [${e.at}] r${e.r || 0} is not against the ${t.pair}${p ? ` at ${p.room} [${p.at}] r${p.r || 0}` : ", which is not placed"}`);
    }
  }
  for (const e of hung) {
    const t = cat.things[e.id];
    chk(Number.isInteger(t.span) && t.span > 0, "Wall", `${where}: ${e.id} hangs on a wall with no span of wall in the catalog`);
    let why = "";
    if (t.on === "window") {
      /* a window thing dresses a window: its middle over a window's opening on that wall */
      const wl = grid.walls.find((w) => w.room === e.room && w.side === e.wall), sp = G.hangAt(grid, t, { room: e.room, side: e.wall, k: e.k, z: e.z }), mid = (sp.a0 + sp.a1) / 2;
      why = wl && wl.holes.some((h) => h.kind === "win" && mid > h.a0 - E && mid < h.a1 + E) ? "" : "not on a window";
      chk(!why, "Wall", `${where}: ${e.id} on ${e.room} ${e.wall} k${e.k}: ${why}`);
      continue;
    }
    why = occ.whyNotHung(t, { room: e.room, side: e.wall, k: e.k, z: e.z }) || ([0, 1, 2, 3].some((v) => L.shownIn(e, v, grid)) ? "" : "on a wall no view draws standing");
    chk(!why, "Wall", `${where}: ${e.id} on ${e.room} ${e.wall} k${e.k} z${e.z}: ${why}`);
    if (!why) occ.hang(e.id, t, { room: e.room, side: e.wall, k: e.k, z: e.z });
  }
  const deskTaken = new Map();
  for (const e of onDesk) {
    const t = cat.things[e.id], d = cat.desk;
    const cw = Math.max(1, Math.ceil(t.w / (d.w / d.nx) - 0.1)), cd = Math.max(1, Math.ceil(t.d / (d.d / d.ny) - 0.1));
    for (let a = 0; a < cw; a++) for (let b = 0; b < cd; b++) {
      const k = `${e.desk[0] + a},${e.desk[1] + b}`;
      chk(e.desk[0] + a < d.nx && e.desk[1] + b < d.ny, "Overlap", `${where}: ${e.id} on the desk at [${e.desk}] runs off the desk`);
      chk(!deskTaken.has(k), "Overlap", `${where}: ${e.id} and ${deskTaken.get(k)} share the desk's place ${k}`);
      deskTaken.set(k, e.id);
    }
  }
  if (!depth) return;

  /* the depth order, as scene.js orders it, in each view */
  const { W, D } = C.originOf(step);
  for (const view of [0, 1, 2, 3]) {
    const shown = entries.filter((e) => (!e.desk || desk) && L.shownIn(e, view, grid));
    /* a thing hung on its room's side the view cuts is never drawn; one on a standing side is drawn unless the wall is low there
       (a wall between two rooms, cut for the room behind it) */
    for (const e of hung) if (L.cutIn(e.wall, view)) chk(!shown.includes(e), "Shown", `${where} view ${view}: ${e.id} is drawn on the cut ${e.wall} wall`);
    for (const e of hung) if (!L.cutIn(e.wall, view) && !shown.includes(e)) {
      const rm = G.roomOf(grid, e.room), across = grid.rooms.some((o) => o !== rm && (e.wall === "N" ? Math.abs(o.y1 - (rm.y0 - G.WALL_T)) < 0.01 || Math.abs(o.y1 - rm.y0) < 0.01 : e.wall === "S" ? Math.abs(o.y0 - (rm.y1 + G.WALL_T)) < 0.01 || Math.abs(o.y0 - rm.y1) < 0.01 : e.wall === "W" ? Math.abs(o.x1 - (rm.x0 - G.WALL_T)) < 0.01 || Math.abs(o.x1 - rm.x0) < 0.01 : Math.abs(o.x0 - (rm.x1 + G.WALL_T)) < 0.01 || Math.abs(o.x0 - rm.x1) < 0.01));
      chk(across, "Shown", `${where} view ${view}: ${e.id} on ${e.room}'s standing ${e.wall} wall, an outside wall, is not drawn`);
    }
    const items = shown.filter((e) => !cat.things[e.id].under).map((e) => ({ key: e.id, bb: L.spotOf(cat, grid, e, desk).bb }));
    for (const kind of kinds) {
      const stand = items.concat(wallsOf(kind, step, view)), ord = DEP.depthOrder(stand, view, W, D).map((i) => stand[i]);
      const rb = ord.map((x) => K.rbb(x, view, W, D));
      /* behind in the plan: a plane of x or of y puts a wholly behind b. Two boxes that each lie behind the other by some plane
         (a lamp low on the desk, the art high on the wall behind it) cannot hide one another, so either order is right. */
      const behind = (a, b) => a[3] <= b[0] + E || a[4] <= b[1] + E;
      for (let a = 0; a < ord.length; a++) for (let b = a + 1; b < ord.length; b++) {
        if (ord[a].wall && ord[b].wall) continue;
        if (!K.screenOverlap(rb[a], rb[b])) continue;
        chk(!(behind(rb[b], rb[a]) && !K.sep(rb[a], rb[b])), "Depth", `${where} ${kind} view ${view}: ${ord[b].key} is drawn after ${ord[a].key}, which stands in front of it`);
      }
      if (kind !== kinds[0] && cat.shells[kind][step] === cat.shells[kinds[0]][step]) break;
    }
  }
}

/* ---- the layouts ---- */
const placeable = (step) => Object.keys(cat.defaults[step]).filter((id) => L.placeable(cat, id));
const steps = [1, 2, 3, 4, 5];
let made = 0;

for (const step of steps) {
  const all = placeable(step);
  /* the default: everything a person could own, where the house put it */
  const def = L.readLayout({ v: 1, kind: "field", step, things: all.map((id) => ({ id, ...cat.defaults[step][id] })) }, { cat, step, owned: all });
  rules(`step ${step} default`, step, def.layout.things); made++;
  for (const id of all) chk(def.layout.things.some((e) => e.id === id) || def.cache.includes(id), "Floor", `step ${step} default: ${id} is neither placed nor in the Cache`);

  /* an old profile: a places map only, one thing in each place, as profiles had before release 351 */
  const byPlace = {};
  for (const t of Q.THINGS) if (all.includes(t.id)) (byPlace[t.place] ||= []).push(t.id);
  const turns = Math.max(...Object.values(byPlace).map((l) => l.length));
  for (let n = 0; n < turns; n++) {
    const places = Object.fromEntries(Object.entries(byPlace).map(([pl, l]) => [pl, l[n % l.length]]));
    const r = L.readLayout(null, { cat, step, owned: all, places });
    rules(`step ${step} places #${n}`, step, r.layout.things); made++;
  }
}

/* random layouts: a random set of things, at random spots and facings, some saved at another step, made whole by the repair */
const rooms = (step) => cat.grids[step].rooms;
for (let n = 0; n < N_RANDOM; n++) {
  const step = pick(steps), saved = rnd() < 0.3 ? pick(steps) : step, all = placeable(step), grid = cat.grids[saved];
  const owned = all.filter(() => rnd() < 0.6), things = [];
  for (const id of owned) {
    const t = cat.things[id], rm = pick(rooms(saved)), u = rnd();
    if (u < 0.15 && cat.desk) things.push({ id, desk: [Math.floor(rnd() * cat.desk.nx), Math.floor(rnd() * cat.desk.ny)] });
    else if (u < 0.45 || t.on === "wall" || t.on === "window") things.push({ id, room: rm.id, wall: pick(["N", "E", "S", "W"]), k: Math.floor(rnd() * 12), z: pick([0.8, 1.2, 1.5, 1.6, 2]) });
    else things.push({ id, room: rm.id, at: [Math.floor(rnd() * rm.nx), Math.floor(rnd() * rm.ny)], r: Math.floor(rnd() * 4) });
  }
  /* the room's own things moved about too, now and then: the desk and the bookcase */
  for (const e of cat.room[saved] || []) if (!e.wall && !e.desk && rnd() < 0.3) { const rm = pick(rooms(saved)); things.push({ id: e.id, room: rm.id, at: [Math.floor(rnd() * rm.nx), Math.floor(rnd() * rm.ny)], r: Math.floor(rnd() * 4) }); }
  const r = L.readLayout({ v: 1, kind: "field", step: saved, things }, { cat, step, owned });
  rules(`random #${n} (step ${step}${saved !== step ? `, saved at ${saved}` : ""})`, step, r.layout.things, { kinds: [pick(cat.kinds)] }); made++;
  /* and Arrange: the bookcase moved, with what leans on it */
  const room = r.room, bc = room.entry("bookcase");
  if (bc && bc.at) {
    const rm = pick(rooms(step)), to = { ...bc, room: rm.id, at: [Math.floor(rnd() * rm.nx), Math.floor(rnd() * rm.ny)], r: Math.floor(rnd() * 4) };
    if (!room.whyNot(to)) { chk(room.put(to), "Pair", `random #${n}: the bookcase could go to ${to.room} [${to.at}] but was not set down`); rules(`random #${n} after the bookcase moved`, step, room.entries(), { depth: false }); }
  }
}

console.log(`room-rules: ${made} layouts, ${N_RANDOM} of them random, in every view`);
for (const [rule, list] of fails) { console.log(`  FAIL  ${rule}`); for (const l of list) console.log(`        ${l}`); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
