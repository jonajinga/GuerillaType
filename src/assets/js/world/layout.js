/* Where a person's things stand in their quarters (plans/world.md, "Phase 2 in detail"). The
   layout is kept in profile.preferences.quarters.layout:

     { v: 1, kind, step, things: [entry, ...] }
       { id, room, at: [i, j], r }      on the floor: from square (i, j) of the room, at facing r (0 to 3)
       { id, room, wall, k, z }         on a wall or a window: side N, E, S or W, k half-unit steps along it, its foot at z
       { id, desk: [i, j] }             on the desk's top: place (i, j) of its nx by ny, turned with the desk

   A thing a person owns is placed at most once. What they own and have not placed is the Cache. The room's own things (the
   desk, and what the house draws with it) are in every layout, can be moved, and are never sent to the Cache. Finishes, the
   desk's keyboard, the art centerpiece and the country flag are chosen, not placed, and are not here.

   A person with no layout gets the room they had: each place's thing where today's house puts it (the catalog's defaults,
   baked from house.js by scripts/lib/world-defaults.mjs). When the step changes, a thing keeps its spot where that is still
   free, and otherwise goes to its default or the nearest free spot. The kind changes no grid, so a new kind keeps the layout.

   Pure: no DOM, no storage. The catalog is the bake's catalog.json. Written fresh for the site. */

import { roomOf, standAt, hangAt, sizeAt, occupancy, reachable, isBlocked } from "./grid.js";

export const LAYOUT_V = 1;
const SIDES = ["N", "E", "S", "W"];
const E = 1e-6;
/* the kit's turn of a vector (quarters/iso/art/kit.js rotVec), here so this file needs nothing drawn */
const rotVec = (x, y, r) => [[x, y], [-y, x], [-x, -y], [y, -x]][r & 3];
const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

/* ---- the surfaces a thing may go on ---- */
/* where the catalog says it goes, and where today's house put it at any step (a lantern stands in the tent and hangs on a
   wall in the Hut) */
export function surfacesOf(cat, id) {
  const t = cat.things[id];
  if (!t) return new Set();
  const out = new Set([t.on]);
  for (const step of Object.keys(cat.defaults || {})) {
    const e = cat.defaults[step][id];
    if (e) out.add(kindOf(e, cat, id));
  }
  return out;
}
/* the kind of an entry: floor, wall, window or desk */
export function kindOf(e, cat = null, id = e.id) {
  if (e.desk) return "desk";
  if (e.wall) return cat && cat.things[id] && cat.things[id].on === "window" ? "window" : "wall";
  return "floor";
}
/* an entry turned a quarter: a floor thing on its squares, a wall thing to the next wall of its room; a desk thing turns only
   with the desk */
export function turnOf(e) {
  if (e.desk) return e;
  if (e.wall) return { ...e, wall: SIDES[(SIDES.indexOf(e.wall) + 1) % 4], k: 0 };
  return { ...e, r: ((e.r || 0) + 1) & 3 };
}
/* a room's own things at a step (the desk and what comes with it) */
export const roomThings = (cat, step) => (cat.room && cat.room[step]) || [];

/* ---- an entry made whole, or null when it is not one ---- */
export function cleanEntry(raw, cat, grid) {
  if (!raw || typeof raw !== "object" || typeof raw.id !== "string" || !cat.things[raw.id]) return null;
  if (Array.isArray(raw.desk)) {
    const [i, j] = raw.desk, d = cat.desk;
    return d && int(i, 0, d.nx - 1) && int(j, 0, d.ny - 1) ? { id: raw.id, desk: [i, j] } : null;
  }
  const rm = roomOf(grid, raw.room);
  if (!rm) return null;
  if (typeof raw.wall === "string") {
    const z = Math.round(Number(raw.z) * 10) / 10;
    return SIDES.includes(raw.wall) && int(raw.k, 0, 64) && z >= 0 && z <= 4 ? { id: raw.id, room: rm.id, wall: raw.wall, k: raw.k, z } : null;
  }
  if (!Array.isArray(raw.at)) return null;
  const [i, j] = raw.at;
  return int(i, 0, rm.nx - 1) && int(j, 0, rm.ny - 1) ? { id: raw.id, room: rm.id, at: [i, j], r: int(raw.r, 0, 3) ? raw.r : 0 } : null;
}

/* ---- the room arranged: what stands where, and whether a thing can go somewhere ---- */
/* arrange(cat, grid, entries) holds the entries in an occupancy of the floor, the walls and the desk's top, and answers:
     whyNot(entry)   "" when the entry can stand there with everything else as it is, or why not
     put(entry)      put it there (it leaves where it was), or false and nothing changes
     take(id)        lift it out; returns its entry
     entries()       the entries as they stand */
export function arrange(cat, grid, list = []) {
  const occ = occupancy(grid), desk = new Map(), at = new Map();
  const deskSquares = (e) => {
    const t = cat.things[e.id], d = cat.desk, out = [];
    const cw = Math.max(1, Math.ceil(t.w / (d.w / d.nx) - 0.1)), cd = Math.max(1, Math.ceil(t.d / (d.d / d.ny) - 0.1));
    for (let a = 0; a < cw; a++) for (let b = 0; b < cd; b++) out.push([e.desk[0] + a, e.desk[1] + b]);
    return out;
  };
  const t0 = (id) => cat.things[id];
  /* a window thing dresses a window: its middle over a window's opening on that wall */
  const onWindow = (e) => {
    const wl = grid.walls.find((w) => w.room === e.room && w.side === e.wall), sp = hangAt(grid, t0(e.id), { room: e.room, side: e.wall, k: e.k, z: e.z });
    const mid = (sp.a0 + sp.a1) / 2;
    return !!wl && wl.holes.some((h) => h.kind === "win" && mid > h.a0 - E && mid < h.a1 + E);
  };
  /* would the way still lead, in at the front door, into every room it led into (past the door's own squares) and to a side
     of the desk, with this floor thing standing. A corner shut off is allowed: the tent is too small to keep every square. */
  const front = grid.doors.find((d) => d.sides.some((x) => x.room === null)), way = front && front.sides.find((x) => x.room);
  const doorSq = new Set(grid.doors.flatMap((d) => d.sides.flatMap((x) => x.squares.map(([i, j]) => `${x.room}:${i},${j}`))));
  const reach = (skip, extra) => {
    const free = (r, i, j) => !isBlocked(r, i, j) && !extra.has(`${r.id}:${i},${j}`) && (() => { const k = occ.standing(r.id, i, j); return !k || k === skip; })();
    const start = way && way.squares.find(([i, j]) => free(roomOf(grid, way.room), i, j));
    const sq = start ? reachable(grid, way.room, free, start).squares : new Set(), rooms = new Set();
    for (const k of sq) if (!doorSq.has(k)) rooms.add(k.slice(0, k.indexOf(":")));
    /* the desk is reached when a square beside it is */
    const de = at.get("hero-desk") || null;
    let desk = !de;
    if (de && !de.desk && !de.wall) {
      const { squares } = standAt(grid, t0("hero-desk"), de);
      desk = squares.some(([i, j]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => sq.has(`${de.room}:${i + u},${j + v}`)));
    }
    return { rooms, desk };
  };
  const keepsWay = (e) => {
    const t = t0(e.id);
    if (t.under || !way) return true;
    const mine = new Set(standAt(grid, t, e).squares.map(([i, j]) => `${e.room}:${i},${j}`));
    const before = reach(e.id, new Set()), after = reach(e.id, mine);
    for (const r of before.rooms) if (!after.rooms.has(r)) return false;
    return !before.desk || after.desk;
  };
  function whyNot(e) {
    const t = t0(e.id);
    if (!t) return "not in the catalog";
    const kind = kindOf(e, cat), may = surfacesOf(cat, e.id);
    if (!may.has(kind) && !(kind === "wall" && may.has("window"))) return `it does not go on the ${kind}`;
    if (kind === "desk") {
      const d = cat.desk;
      for (const [i, j] of deskSquares(e)) {
        if (i >= d.nx || j >= d.ny) return "off the desk";
        const o = desk.get(`${i},${j}`);
        if (o && o !== e.id) return "taken";
      }
      return "";
    }
    if (kind === "window") {
      if (!onWindow(e)) return "not on a window";
      /* one dressing to a window */
      const mine = hangAt(grid, t, { room: e.room, side: e.wall, k: e.k, z: e.z });
      for (const o of at.values()) {
        if (o.id === e.id || kindOf(o, cat) !== "window" || o.room !== e.room || o.wall !== e.wall) continue;
        const h = hangAt(grid, t0(o.id), { room: o.room, side: o.wall, k: o.k, z: o.z });
        if (h.a0 < mine.a1 - E && h.a1 > mine.a0 + E) return "taken";
      }
      return "";
    }
    if (kind === "wall") return occ.whyNotHung(t, { room: e.room, side: e.wall, k: e.k, z: e.z }, e.id);
    const why = occ.whyNot(t, e, e.id);
    if (why) return why;
    return keepsWay(e) ? "" : "in the way";
  }
  function take(id) {
    const e = at.get(id);
    if (!e) return null;
    at.delete(id);
    occ.remove(id);
    for (const [k, v] of [...desk]) if (v === id) desk.delete(k);
    return e;
  }
  function put(e) {
    const old = at.get(e.id);
    if (old) take(e.id);
    if (whyNot(e)) { if (old) put(old); return false; }
    const t = t0(e.id), kind = kindOf(e, cat);
    if (kind === "desk") for (const [i, j] of deskSquares(e)) desk.set(`${i},${j}`, e.id);
    else if (kind === "floor") occ.place(e.id, t, e);
    else if (kind === "wall") occ.hang(e.id, t, { room: e.room, side: e.wall, k: e.k, z: e.z });
    at.set(e.id, e);
    return true;
  }
  for (const e of list) put(e);
  return { whyNot, put, take, has: (id) => at.has(id), entry: (id) => at.get(id) || null, entries: () => [...at.values()], occ };
}

/* ---- finding a spot ---- */
/* the free spot nearest to the entry wanted: the same kind of surface, the same room first, then the others */
export function nearestFree(room, cat, grid, want) {
  if (!room.whyNot(want)) return want;
  const kind = kindOf(want, cat), cands = [];
  if (kind === "desk") {
    for (let j = 0; j < cat.desk.ny; j++) for (let i = 0; i < cat.desk.nx; i++) cands.push({ id: want.id, desk: [i, j] });
  } else if (kind === "floor") {
    const rooms = [roomOf(grid, want.room), ...grid.rooms.filter((r) => r.id !== want.room)].filter(Boolean);
    for (const rm of rooms) for (const r of [want.r || 0, (want.r || 0) ^ 1]) for (let j = 0; j < rm.ny; j++) for (let i = 0; i < rm.nx; i++) {
      const d = rm.id === want.room ? Math.hypot(i - want.at[0], j - want.at[1]) : 1000 + i + j;
      cands.push({ e: { id: want.id, room: rm.id, at: [i, j], r }, d });
    }
    cands.sort((a, b) => a.d - b.d);
    for (const c of cands) if (!room.whyNot(c.e)) return c.e;
    return null;
  } else {
    const rooms = [want.room, ...grid.rooms.map((r) => r.id).filter((id) => id !== want.room)];
    /* along the wall it wants, the steps nearest its own first, at its own height before another */
    const ks = Array.from({ length: 24 }, (_, k) => k), k0 = Number.isFinite(want.k) ? want.k : 0;
    for (const rid of rooms) for (const side of [want.wall, ...SIDES.filter((s) => s !== want.wall)]) {
      const near = rid === want.room && side === want.wall ? [...ks].sort((a, b) => Math.abs(a - k0) - Math.abs(b - k0) || a - b) : ks;
      for (const z of [want.z, 1.2, 1.5, 0.8]) for (const k of near) cands.push({ id: want.id, room: rid, wall: side, k, z });
    }
  }
  for (const c of cands) if (!room.whyNot(c)) return c;
  return null;
}

/* ---- the layout a person has ---- */
/* placeable(cat, id): a thing the world draws and a person can own and place */
export const placeable = (cat, id) => !!cat.things[id] && Object.keys(cat.defaults || {}).some((s) => cat.defaults[s][id]);

/* The layout made whole for a step: what is not in the catalog, not owned, placed twice or cannot stand where it says is set
   right; the room's own things are added where missing. owned: the ids of what the person owns (engine/quarters.js
   ownedThings); places: their old places map, used only when there is no layout. Returns { layout, room, cache }: the
   layout to keep, the arranged room, and the ids of what is owned and not placed. A raw layout whose v is newer than LAYOUT_V
   is not read: the result is the default room with newer: true, and a page must not save over what it came from. */
export function readLayout(raw, { cat, step, kind = "field", owned = [], places = {} }) {
  /* a layout saved by a newer version of the site is not read: the room is the default one, and the page must not save over it */
  const newer = !!raw && typeof raw === "object" && Number(raw.v) > LAYOUT_V;
  if (newer) raw = null;
  const grid = cat.grids[step], mine = new Set(owned.filter((id) => placeable(cat, id)));
  const own = roomThings(cat, step), ownIds = new Set(own.map((e) => e.id));
  const ok = raw && typeof raw === "object" && raw.v === LAYOUT_V && Array.isArray(raw.things);
  const sameStep = ok && raw.step === step;
  const want = [];
  if (ok) {
    const seen = new Set();
    for (const r of raw.things) {
      if (!r || typeof r.id !== "string" || seen.has(r.id) || !(mine.has(r.id) || ownIds.has(r.id))) continue;
      seen.add(r.id);
      want.push({ raw: r, e: cleanEntry(r, cat, grid) });
    }
  } else {
    /* no layout yet: each place's thing, where the house put it */
    for (const id of Object.values(places)) if (typeof id === "string" && mine.has(id)) want.push({ raw: null, e: null, id });
  }
  for (const e of own) if (!want.some((w) => (w.raw ? w.raw.id : w.id) === e.id)) want.push({ raw: null, e: null, id: e.id });
  const room = arrange(cat, grid, []);
  const def = (id) => (ownIds.has(id) ? own.find((e) => e.id === id) : cat.defaults[step][id]) || null;
  /* the room's own things first, so the desk is down before what stands on it and around it; its drawings of practice
     (tile-*) last, so they take the wall the person's things leave, as the house laid them */
  const rank = (w) => { const id = w.raw ? w.raw.id : w.id; return /^tile-/.test(id) ? 0 : ownIds.has(id) ? 2 : 1; };
  want.sort((a, b) => rank(b) - rank(a));
  for (const w of want) {
    const id = w.raw ? w.raw.id : w.id;
    /* a fixed thing (the art's frame) is always where the room has it */
    const first = w.e && !(cat.things[id] || {}).fixed && (sameStep || !room.whyNot(w.e)) ? w.e : null;
    const d = def(id), wantE = first || (d ? { id, ...d } : null);
    if (!wantE) continue;
    const e = nearestFree(room, cat, grid, wantE);
    if (e) room.put(e);
    else if (ownIds.has(id)) room.put(wantE); // the room's own things always stand; nothing else is there yet to stop them
  }
  const things = room.entries();
  const placed = new Set(things.map((e) => e.id));
  return { layout: { v: LAYOUT_V, kind, step, things }, room, cache: [...mine].filter((id) => !placed.has(id) && !ownIds.has(id)).sort(), ...(newer ? { newer: true } : {}) };
}

/* ---- where an entry is in the world, for the scene ---- */
/* { x, y, z, r, bb }: the corner the thing's picture is drawn from, its facing, and its world box. A desk thing turns with the
   desk and stands on its top. */
export function spotOf(cat, grid, e, deskEntry = null) {
  const t = cat.things[e.id];
  if (e.desk) {
    const dt = cat.things["hero-desk"], de = deskEntry || { room: grid.rooms[0].id, at: [0, 0], r: 0 }, ds = standAt(grid, dt, de), r = de.r || 0;
    const [fw, fd] = sizeAt(dt, r), px = cat.desk.w / cat.desk.nx, py = cat.desk.d / cat.desk.ny;
    const cu = (e.desk[0] + 0.5) * px, cv = (e.desk[1] + 0.5) * py;
    const [ox, oy] = rotVec(cu - dt.w / 2, cv - dt.d / 2, r), [tw, td] = sizeAt(t, r);
    const x = ds.x + fw / 2 + ox - tw / 2, y = ds.y + fd / 2 + oy - td / 2, z = cat.desk.z;
    return { x, y, z, r, bb: [x, y, z, x + tw, y + td, z + t.h] };
  }
  if (e.wall) { const s = hangAt(grid, t, { room: e.room, side: e.wall, k: e.k, z: e.z }); return { x: s.x, y: s.y, z: s.z, r: s.r, bb: s.bb }; }
  const s = standAt(grid, t, e);
  return { x: s.x, y: s.y, z: 0, r: e.r || 0, bb: s.bb };
}

/* ---- Arrange: where a thing carried goes, and what the walker stands beside ---- */
const clampI = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
/* the spot a thing would take, carried by the walker w ({ x, y, facing: [fx, fy] }): on the floor, the squares just ahead of
   it (or with w.here, over the square it is on); on a wall, the wall of its room it faces or stands nearest, at its middle; on the desk, the place nearest it when it
   stands beside the desk (null when it does not). deskE is the desk's entry. */
export function carriedSpot(cat, grid, e, w, deskE = null) {
  const t = cat.things[e.id], kind = kindOf(e, cat), s = squareOf(grid, w.x, w.y);
  if (!t || !s) return null;
  const rm = roomOf(grid, s.room), [fx, fy] = w.facing && (w.facing[0] || w.facing[1]) ? w.facing : [0, 1];
  if (kind === "floor") {
    const r = e.r || 0, [w0, d0] = sizeAt(t, r), cw = Math.max(1, Math.ceil(w0 / 0.5 - E)), cd = Math.max(1, Math.ceil(d0 / 0.5 - E));
    /* held from a square (w.here, a drag), the thing covers it; carried, it stands just ahead */
    const mid = (c) => Math.floor((c - 1) / 2), hx = w.here ? 0 : fx, hy = w.here ? 0 : fy;
    const i = hx > 0 ? s.i + 1 : hx < 0 ? s.i - cw : s.i - mid(cw), j = hy > 0 ? s.j + 1 : hy < 0 ? s.j - cd : s.j - mid(cd);
    return { id: e.id, room: rm.id, at: [i, j], r };
  }
  if (kind === "wall" || kind === "window") {
    const gap = { N: w.y - rm.y0, S: rm.y1 - w.y, W: w.x - rm.x0, E: rm.x1 - w.x };
    const ahead = fy < 0 ? "N" : fy > 0 ? "S" : fx < 0 ? "W" : "E";
    const side = gap[ahead] <= 1.5 ? ahead : Object.keys(gap).sort((a, b) => gap[a] - gap[b])[0];
    const along = side === "N" || side === "S" ? w.x - rm.x0 : w.y - rm.y0;
    return { id: e.id, room: rm.id, wall: side, k: Math.max(0, Math.round(along / 0.5 - t.span / 2)), z: e.wall ? e.z : 1.2 };
  }
  if (!deskE || deskE.desk || deskE.wall) return null;
  const dt = cat.things["hero-desk"], bb = standAt(grid, dt, deskE).bb, r = deskE.r || 0;
  if (Math.hypot(Math.max(bb[0] - w.x, 0, w.x - bb[3]), Math.max(bb[1] - w.y, 0, w.y - bb[4])) > 0.8) return null;
  /* the walker's point in the desk's own frame, from its middle */
  const [lx, ly] = rotVec(w.x - (bb[0] + bb[3]) / 2, w.y - (bb[1] + bb[4]) / 2, (4 - r) & 3), d = cat.desk;
  return { id: e.id, desk: [clampI(Math.floor((lx + dt.w / 2) / (d.w / d.nx)), 0, d.nx - 1), clampI(Math.floor((ly + dt.d / 2) / (d.d / d.ny)), 0, d.ny - 1)] };
}
function squareOf(grid, x, y) {
  for (const r of grid.rooms) if (x >= r.x0 - E && x < r.x1 + E && y >= r.y0 - E && y < r.y1 + E) return { room: r.id, i: clampI(Math.floor((x - r.x0) / 0.5), 0, r.nx - 1), j: clampI(Math.floor((y - r.y0) / 0.5), 0, r.ny - 1) };
  return null;
}
/* the things the walker stands beside, nearest the point just ahead of it first: within reach (0.75 units) of its box on
   the plan. A thing on the desk comes before the desk when both are as near. */
export function besideOf(cat, grid, entries, w) {
  const deskE = entries.find((e) => e.id === "hero-desk" && !e.desk && !e.wall) || null, [fx, fy] = w.facing || [0, 1];
  const px = w.x + fx * 0.35, py = w.y + fy * 0.35, out = [];
  for (const e of entries) {
    if (e.desk && !deskE) continue;
    const bb = spotOf(cat, grid, e, deskE).bb, d = Math.hypot(Math.max(bb[0] - px, 0, px - bb[3]), Math.max(bb[1] - py, 0, py - bb[4]));
    if (d <= 0.75) out.push({ id: e.id, d: d + (e.desk ? 0 : 0.01), area: (bb[3] - bb[0]) * (bb[4] - bb[1]) });
  }
  return out.sort((a, b) => a.d - b.d || a.area - b.area).map((x) => x.id);
}
/* the squares a spot shows under a thing carried, as world rectangles, and the height they are drawn at */
export function marksOf(cat, grid, e, deskE = null) {
  const t = cat.things[e.id];
  if (e.desk) { const s = spotOf(cat, grid, e, deskE); return { cells: [[s.bb[0], s.bb[1], s.bb[3], s.bb[4]]], z: cat.desk.z }; }
  if (e.wall) { const s = hangAt(grid, t, { room: e.room, side: e.wall, k: e.k, z: e.z }); return { cells: [[s.bb[0], s.bb[1], s.bb[3], s.bb[4]]], z: 0.01 }; }
  const rm = roomOf(grid, e.room), { squares } = standAt(grid, t, e);
  return { cells: squares.map(([i, j]) => [rm.x0 + i * 0.5, rm.y0 + j * 0.5, rm.x0 + (i + 1) * 0.5, rm.y0 + (j + 1) * 0.5]), z: 0.01 };
}
/* what a refusal says to a person (plans/world.md: "That would block the way") */
export function whyWords(why, name) {
  if (!why) return "";
  if (why === "in the way") return "That would block the way.";
  if (why === "taken") return "Something is already there.";
  if (why === "in a doorway") return "That is a doorway.";
  if (why === "not on a window") return `The ${name} goes on a window.`;
  if (why.startsWith("it does not go on the ")) return `The ${name} does not go on the ${why.slice(22)}.`;
  if (why === "off the floor" || why === "blocked") return "That is off the floor.";
  if (why === "off the wall") return "That is past the end of the wall.";
  if (why === "over an opening") return "A door or a window is there.";
  if (why === "off the desk") return "That is off the desk.";
  if (why === "no wall there") return "There is no wall there.";
  return "It does not fit there.";
}
