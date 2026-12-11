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

import { roomOf, standAt, hangAt, sizeAt, footprint, occupancy, isBlocked, SQ } from "./grid.js";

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

/* ---- a pair: a thing that stands only against another (the catalog's pair: the library ladder leans on the bookcase) ---- */
/* the front of a floor thing at facing r, in squares: r 0 faces +j (its back to the north), 1 -i, 2 -j, 3 +i (kit.js rotVec) */
const FRONT = [[0, 1], [-1, 0], [0, -1], [1, 0]];
/* the spots where id stands against its partner's front, entry p: facing as the partner does, its back on the partner's
   face, anywhere along it */
export function pairSpots(cat, id, p) {
  const t = cat.things[id], pt = p && cat.things[p.id];
  if (!t || !pt || !p.at) return [];
  const r = p.r || 0, [pw, pd] = footprint(pt, r), [tw, td] = footprint(t, r), [pi, pj] = p.at, out = [];
  if (r === 0 || r === 2) for (let i = pi; i <= pi + pw - tw; i++) out.push({ id, room: p.room, at: [i, r === 0 ? pj + pd : pj - td], r });
  else for (let j = pj; j <= pj + pd - td; j++) out.push({ id, room: p.room, at: [r === 3 ? pi + pw : pi - tw, j], r });
  return out;
}
const sameSpot = (a, b) => a.room === b.room && a.at[0] === b.at[0] && a.at[1] === b.at[1] && (a.r || 0) === (b.r || 0);
/* how far a thing against its partner is drawn back from its squares, so that it touches the partner's face: the gaps the two
   leave in their squares, as each stands centered in them */
function pairGap(cat, id, r) {
  const t = cat.things[id], pt = cat.things[t.pair], dOf = (x) => sizeAt(x, r)[r & 1 ? 0 : 1], sq = (x) => footprint(x, r)[r & 1 ? 0 : 1] * SQ;
  return (sq(pt) - dOf(pt)) / 2 + (sq(t) - dOf(t)) / 2;
}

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
  /* a thing drawn the same at every facing (the catalog's turns: false) keeps facing 0 */
  const r = cat.things[raw.id].turns === false ? 0 : int(raw.r, 0, 3) ? raw.r : 0;
  return int(i, 0, rm.nx - 1) && int(j, 0, rm.ny - 1) ? { id: raw.id, room: rm.id, at: [i, j], r } : null;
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
  /* The walk is done once for each spot tried, so it runs on the squares numbered once (each room's squares in a run, from
     base), with arrays in place of text keys such as "room:3,4". With text keys, finding the free spots of a full house was most
     of the 110 ms the page took to read its layout in the gate's slowed browser (measured December 11, 2026). A door's squares
     lie inside its room (the bake makes them so); one that did not would be left out of the walk. */
  const base = new Map();
  let N = 0;
  for (const r of grid.rooms) { base.set(r.id, N); N += r.nx * r.ny; }
  const sqOf = (room, i, j) => { const r = roomOf(grid, room); return r && i >= 0 && j >= 0 && i < r.nx && j < r.ny ? base.get(r.id) + j * r.nx + i : -1; };
  const roomAt = new Array(N), shut = new Uint8Array(N), inDoor = new Uint8Array(N), links = new Map();
  for (const r of grid.rooms) for (let j = 0; j < r.ny; j++) for (let i = 0; i < r.nx; i++) { const s = base.get(r.id) + j * r.nx + i; roomAt[s] = r; shut[s] = isBlocked(r, i, j) ? 1 : 0; }
  for (const d of grid.doors) for (const x of d.sides) for (const [i, j] of x.squares) { const s = x.room ? sqOf(x.room, i, j) : -1; if (s >= 0) inDoor[s] = 1; }
  /* a door square leads to the door squares on its other side */
  for (const d of grid.doors) {
    const [p, q] = d.sides;
    if (!p.room || !q.room) continue;
    for (const [a, b] of [[p, q], [q, p]]) for (const [i, j] of a.squares) {
      const s = sqOf(a.room, i, j);
      if (s >= 0) links.set(s, (links.get(s) || []).concat(b.squares.map(([u, v]) => sqOf(b.room, u, v)).filter((x) => x >= 0)));
    }
  }
  const wayAt = way ? way.squares.map(([i, j]) => sqOf(way.room, i, j)).filter((s) => s >= 0) : [];
  /* who stands on a square, asked of the occupancy once for each change of the room (gen) */
  const standGen = new Int32Array(N).fill(-1), standBy = new Array(N);
  const standing = (s) => { if (standGen[s] !== gen) { const r = roomAt[s], k = s - base.get(r.id); standBy[s] = occ.standing(r.id, k % r.nx, Math.floor(k / r.nx)); standGen[s] = gen; } return standBy[s]; };
  let walks = 0;
  const seen = new Int32Array(N), taken = new Int32Array(N);
  /* extra: the squares a thing tried would cover, as numbers */
  const reach = (skip, extra) => {
    const w = ++walks;
    for (const s of extra) if (s >= 0) taken[s] = w;
    const free = (s) => !shut[s] && taken[s] !== w && (() => { const k = standing(s); return !k || k === skip; })();
    const rooms = new Set(), start = wayAt.find(free), todo = start === undefined ? [] : [start];
    while (todo.length) {
      const s = todo.pop();
      if (seen[s] === w) continue;
      seen[s] = w;
      const r = roomAt[s], b = base.get(r.id), i = (s - b) % r.nx, j = Math.floor((s - b) / r.nx);
      if (!inDoor[s]) rooms.add(r.id);
      if (i + 1 < r.nx && free(s + 1)) todo.push(s + 1);
      if (i > 0 && free(s - 1)) todo.push(s - 1);
      if (j + 1 < r.ny && free(s + r.nx)) todo.push(s + r.nx);
      if (j > 0 && free(s - r.nx)) todo.push(s - r.nx);
      for (const t of links.get(s) || []) if (free(t)) todo.push(t);
    }
    /* the desk is reached when a square beside it is */
    const de = at.get("hero-desk") || null;
    let desk = !de;
    if (de && !de.desk && !de.wall) {
      const { squares } = standAt(grid, t0("hero-desk"), de);
      desk = squares.some(([i, j]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => { const s = sqOf(de.room, i + u, j + v); return s >= 0 && seen[s] === w; }));
    }
    return { rooms, desk };
  };
  /* The way as the room stands, before a thing is tried, is the same for every spot tried until something is put or taken,
     so it is worked out once for each change (gen) and kept. The thing tried counts only when it already stands in the room,
     since its own squares are then walked as free. */
  let gen = 0, wayKey = "", wayBefore = null;
  const reachBefore = (id) => {
    const k = `${gen}|${occ.has(id) ? id : ""}`;
    if (k !== wayKey) { wayKey = k; wayBefore = reach(id, []); }
    return wayBefore;
  };
  const keepsWay = (e) => {
    const t = t0(e.id);
    if (t.under || !way) return true;
    const mine = standAt(grid, t, e).squares.map(([i, j]) => sqOf(e.room, i, j));
    const before = reachBefore(e.id), after = reach(e.id, mine);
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
    if (kind === "wall") {
      const why = occ.whyNotHung(t, { room: e.room, side: e.wall, k: e.k, z: e.z }, e.id);
      /* a wall no view draws standing (one between two rooms, low from both) holds nothing: hung there, it never showed */
      return why || ([0, 1, 2, 3].some((v) => shownIn(e, v, grid)) ? "" : "no wall there");
    }
    if (t.turns === false && (e.r || 0)) return "it does not turn";
    if (t.pair && !pairSpots(cat, e.id, at.get(t.pair)).some((q) => sameSpot(q, e))) return "not against its pair";
    /* a hanging light stands over the floor only where the house hung it so (the tent) */
    if (t.aloft && (!cat.defaults[grid.step] || kindOf(cat.defaults[grid.step][e.id] || { wall: "N" }) !== "floor")) return "it does not go on the floor";
    const why = occ.whyNot(t, e, e.id);
    if (why) return why;
    if (!keepsWay(e)) return "in the way";
    /* a partner moved: what leans on it must find room against it there too */
    const ds = depsOf(e.id);
    if (ds.length) {
      const ids = new Set(ds.map((d) => d.id)), trial = arrange(cat, grid, [...at.values()].filter((o) => o.id !== e.id && !ids.has(o.id)));
      if (!trial.put(e) || !ds.every((d) => pairSpots(cat, d.id, e).some((q) => trial.put(q)))) return "no room for what leans on it";
    }
    return "";
  }
  /* the things placed that stand against id */
  const depsOf = (id) => [...at.values()].filter((o) => o.id !== id && (t0(o.id) || {}).pair === id);
  function take(id) {
    const e = at.get(id);
    if (!e) return null;
    at.delete(id);
    occ.remove(id);
    gen++;
    for (const [k, v] of [...desk]) if (v === id) desk.delete(k);
    return e;
  }
  function put(e) {
    const deps = depsOf(e.id);
    if (deps.length) {
      /* the partner moves, and what leans on it moves with it: the same place along its face where it can, else the nearest */
      const old = at.get(e.id), off = deps.map((d) => (old ? (d.at[0] - old.at[0]) + (d.at[1] - old.at[1]) : 0));
      for (const d of deps) take(d.id);
      const back = () => { if (at.has(e.id)) take(e.id); if (old) put(old); for (const d of deps) put(d); return false; };
      if (!put1(e)) return back();
      for (let n = 0; n < deps.length; n++) {
        const spots = pairSpots(cat, deps[n].id, e), o0 = off[n];
        spots.sort((a, b) => Math.abs((a.at[0] - e.at[0]) + (a.at[1] - e.at[1]) - o0) - Math.abs((b.at[0] - e.at[0]) + (b.at[1] - e.at[1]) - o0));
        if (!spots.some((q) => put1(q))) return back();
      }
      return true;
    }
    return put1(e);
  }
  function put1(e) {
    const old = at.get(e.id);
    if (old) take(e.id);
    if (whyNot(e)) { if (old) put1(old); return false; }
    const t = t0(e.id), kind = kindOf(e, cat);
    if (kind === "desk") for (const [i, j] of deskSquares(e)) desk.set(`${i},${j}`, e.id);
    else if (kind === "floor") occ.place(e.id, t, e);
    else if (kind === "wall") occ.hang(e.id, t, { room: e.room, side: e.wall, k: e.k, z: e.z });
    at.set(e.id, e);
    gen++;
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
  } else if (kind === "floor" && cat.things[want.id].pair) {
    /* against its partner, nearest to where it was wanted */
    const spots = pairSpots(cat, want.id, room.entry(cat.things[want.id].pair));
    spots.sort((a, b) => Math.hypot(a.at[0] - want.at[0], a.at[1] - want.at[1]) - Math.hypot(b.at[0] - want.at[0], b.at[1] - want.at[1]));
    return spots.find((q) => !room.whyNot(q)) || null;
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
    /* where it was saved, or near it; failing that, where the house puts it (a lantern once set on the floor goes back on its
       wall); and only then the Cache */
    const e = nearestFree(room, cat, grid, wantE) || (first && d ? nearestFree(room, cat, grid, { id, ...d }) : null);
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
  /* a hanging light hangs from the ridge over its squares (the catalog's aloft) */
  if (t.aloft) return { x: s.x, y: s.y, z: t.aloft, r: e.r || 0, bb: [s.bb[0], s.bb[1], t.aloft + t.box[2], s.bb[3], s.bb[4], t.aloft + t.box[5]] };
  if (t.pair) {
    /* drawn back against its partner's face */
    const r = e.r || 0, g = pairGap(cat, e.id, r), dx = -FRONT[r][0] * g, dy = -FRONT[r][1] * g, b = s.bb;
    return { x: s.x + dx, y: s.y + dy, z: 0, r, bb: [b[0] + dx, b[1] + dy, b[2], b[3] + dx, b[4] + dy, b[5]] };
  }
  return { x: s.x, y: s.y, z: 0, r: e.r || 0, bb: s.bb };
}
/* a thing carried near the partner it leans on goes against it, at the nearest place along its face (within two squares);
   anywhere else it stays where it was carried, and setting it down there is refused */
export function snapToPair(room, cat, e) {
  const t = e && cat.things[e.id];
  if (!t || !t.pair || !e.at) return e;
  const near = pairSpots(cat, e.id, room.entry(t.pair)).map((q) => [q, Math.hypot(q.at[0] - e.at[0], q.at[1] - e.at[1])]).sort((a, b) => a[1] - b[1])[0];
  return near && near[1] <= 2.5 ? near[0] : e;
}

/* ---- what a view shows ---- */
/* A view cuts the walls on the two sides toward the camera down to a sill (camera.js exposed, STANDING_SIDES), and a wall
   between two rooms with them where either room's side of it is cut. A thing hung on a wall cut in a view is not drawn in
   it, as the house left it out: drawn, it stood in the middle of the room (the art's frame and its picture light, a shelf, a
   drawing of practice). The bake keeps the walls each view draws standing (grid.standing); the side alone is the rule for
   a grid without them. */
export const cutIn = (side, view) => { const [a, b] = rotVec(...{ N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] }[side], view); return a + b > E; };
export function shownIn(e, view, grid = null) {
  if (!e.wall) return true;
  const boxes = grid && grid.standing && grid.standing[view], rm = boxes && roomOf(grid, e.room);
  if (!rm) return !cutIn(e.wall, view);
  /* the first square of its span, on the room's face of the wall, low down where a standing wall is whole even under a window */
  const ns = e.wall === "N" || e.wall === "S", m = (ns ? rm.x0 : rm.y0) + e.k * SQ + SQ / 2, [x, y] = ns ? [m, e.wall === "N" ? rm.y0 : rm.y1] : [e.wall === "W" ? rm.x0 : rm.x1, m];
  return boxes.some((b) => x >= b[0] - 0.02 && x <= b[3] + 0.02 && y >= b[1] - 0.02 && y <= b[4] + 0.02 && 0.2 >= b[2] - E && 0.2 <= b[5] + E);
}

/* ---- Arrange: where a thing carried goes, and what the walker stands beside ---- */
const clampI = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
/* the spot a thing would take, carried by the walker w ({ x, y, facing: [fx, fy] }): on the floor, the squares just ahead of
   it (or with w.here, over the square it is on); on a wall, the wall of its room it faces or stands nearest, at its middle; on the desk, the place nearest it when it
   stands beside the desk (null when it does not). deskE is the desk's entry. */
export function carriedSpot(cat, grid, e, w, deskE = null, view = null) {
  const t = cat.things[e.id], kind = kindOf(e, cat), s = squareOf(grid, w.x, w.y);
  if (!t || !s) return null;
  const rm = roomOf(grid, s.room), [fx, fy] = w.facing && (w.facing[0] || w.facing[1]) ? w.facing : [0, 1];
  if (kind === "floor") {
    const r = e.r || 0, [w0, d0] = sizeAt(t, r), cw = Math.max(1, Math.ceil(w0 / 0.5 - E)), cd = Math.max(1, Math.ceil(d0 / 0.5 - E));
    /* held from a point (w.here: a drag, or the pointer), the thing covers the squares whose middle is nearest it, inside the room
       where the room is large enough (release 399: the point moves smoothly, and a square's middle gives the squares it gave
       before); carried, it stands just ahead */
    if (w.here) {
      const near = (v, n, c) => { const k = Math.round(v / 0.5 - c / 2); return n >= c ? clampI(k, 0, n - c) : k; };
      return { id: e.id, room: rm.id, at: [near(w.x - rm.x0, rm.nx, cw), near(w.y - rm.y0, rm.ny, cd)], r };
    }
    const mid = (c) => Math.floor((c - 1) / 2);
    const i = fx > 0 ? s.i + 1 : fx < 0 ? s.i - cw : s.i - mid(cw), j = fy > 0 ? s.j + 1 : fy < 0 ? s.j - cd : s.j - mid(cd);
    return { id: e.id, room: rm.id, at: [i, j], r };
  }
  if (kind === "wall" || kind === "window") {
    const gap = { N: w.y - rm.y0, S: rm.y1 - w.y, W: w.x - rm.x0, E: rm.x1 - w.x };
    const ahead = fy < 0 ? "N" : fy > 0 ? "S" : fx < 0 ? "W" : "E";
    const at = (side) => { const along = side === "N" || side === "S" ? w.x - rm.x0 : w.y - rm.y0; return { id: e.id, room: rm.id, wall: side, k: Math.max(0, Math.round(along / 0.5 - t.span / 2)), z: e.wall ? e.z : 1.2 }; };
    const sides = [...(gap[ahead] <= 1.5 ? [ahead] : []), ...Object.keys(gap).sort((a, b) => gap[a] - gap[b])];
    /* in a view, on a wall it shows standing: carried to a wall drawn low, it was left out of the picture and vanished */
    return at((view != null && sides.find((sd) => shownIn(at(sd), view, grid))) || sides[0]);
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
  if (why === "not against its pair") return `The ${name} leans on the bookcase.`;
  if (why === "it does not turn") return `The ${name} does not turn.`;
  if (why === "no room for what leans on it") return "The ladder has no room there.";
  if (why.startsWith("it does not go on the ")) return `The ${name} does not go on the ${why.slice(22)}.`;
  if (why === "off the floor" || why === "blocked") return "That is off the floor.";
  if (why === "off the wall") return "That is past the end of the wall.";
  if (why === "over an opening") return "A door or a window is there.";
  if (why === "off the desk") return "That is off the desk.";
  if (why === "no wall there") return "There is no wall there.";
  return "It does not fit there.";
}
