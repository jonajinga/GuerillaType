/* The grid of the world (plans/world.md, "The foundation: a grid"). Every room is a grid of squares half a world unit on a
   side; a thing has a footprint of squares and a facing, and stands wherever its squares are free. A wall thing takes a span
   of half-unit steps along a wall and a band of height.

   gridOf() makes a step's grid from what the art draws: its rooms (camera.js roomsOf), the doors and windows the walls are
   cut for (art/room.js OPENINGS), and what stands on the floor with no thing placed. The build runs it (scripts/world-bake.mjs)
   and writes the result into the world's catalog, so the page reads a grid and never draws one. The rest is the contract a
   page and a gate use: where a square is, a thing's footprint and where it stands, which squares are taken, and whether a
   thing can go somewhere.

   Pure: no DOM. Written fresh for the site. */

export const SQ = 0.5;
/* how far a wall reaches between two rooms: a door is a gap this deep */
export const WALL_T = 0.25;
const E = 1e-6;
const r3 = (v) => Math.round(v * 1000) / 1000;

/* the openings a step has, read as art/room.js reads them: from and to count the steps from 0 (the tent), a window is there
   from its from to its to, and a door from its from on */
export const openingsAt = (openings, step) => openings.filter((o) => (o.from ?? 0) <= step - 1 && (o.kind === "door" || step - 1 <= (o.to ?? Infinity)));

/* A step's grid. rooms: [{ id, name, x0, y0, x1, y1 }]; openings: art/room.js OPENINGS; blocks: the world boxes [x0, y0, z0,
   x1, y1, z1] of what stands with no thing placed; tent: the step is the tent, whose canvas walls take no wall things.
   Returns { step, rooms, doors, walls }, plain data:
     rooms  [{ id, name, x0, y0, x1, y1, nx, ny, blocked: [square index] }], a square's index being j * nx + i
     doors  [{ rect: [x0, y0, x1, y1], axis: 0 when it is crossed along x, 1 along y, sides: [{ room, squares: [[i, j]] }, ...] }];
            a side whose room is null leads outside
     walls  [{ room, side: "N" | "S" | "W" | "E", a0, a1, z0, z1, holes: [{ a0, a1, z0, z1, kind }] }]: the length of wall a
            room has on each side (along x for N and S, along y for W and E), and where it is cut */
export function gridOf({ step, rooms, openings = [], blocks = [], tent = false, wallH = 3 }) {
  const list = rooms.map((r) => {
    const nx = Math.round((r.x1 - r.x0) / SQ), ny = Math.round((r.y1 - r.y0) / SQ), blocked = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const sx0 = r.x0 + i * SQ, sy0 = r.y0 + j * SQ;
      /* blocked when something low enough to be in the way covers a quarter of the square or more */
      const hit = blocks.some((b) => b[2] < 1 && b[5] > 0.05 && Math.max(0, Math.min(b[3], sx0 + SQ) - Math.max(b[0], sx0)) * Math.max(0, Math.min(b[4], sy0 + SQ) - Math.max(b[1], sy0)) >= 0.25 * SQ * SQ - E);
      if (hit) blocked.push(j * nx + i);
    }
    return { id: r.id, name: r.name, x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1, nx, ny, blocked };
  });
  const open = openingsAt(openings, step);
  /* a door joins the room on each side of the wall it is cut in; a side with no room leads outside */
  const doors = [];
  for (const o of open.filter((q) => q.kind === "door")) {
    const axis = o.x1 - o.x0 <= o.y1 - o.y0 ? 0 : 1; // a thin cut in x is crossed along x
    const lo = axis === 0 ? o.y0 : o.x0, hi = axis === 0 ? o.y1 : o.x1;
    const side = (r, near) => {
      if (!r) return null;
      const squares = [];
      if (axis === 0) { const i = near === "hi" ? r.nx - 1 : 0; for (let j = 0; j < r.ny; j++) { const c = r.y0 + (j + 0.5) * SQ; if (c > lo && c < hi) squares.push([i, j]); } }
      else { const j = near === "hi" ? r.ny - 1 : 0; for (let i = 0; i < r.nx; i++) { const c = r.x0 + (i + 0.5) * SQ; if (c > lo && c < hi) squares.push([i, j]); } }
      return { room: r.id, squares };
    };
    const overlaps = (r) => (axis === 0 ? r.y0 < hi && r.y1 > lo : r.x0 < hi && r.x1 > lo);
    const before = list.find((r) => overlaps(r) && Math.abs((axis === 0 ? r.x1 : r.y1) - (axis === 0 ? o.x0 : o.y0)) < 0.01) || null;
    const after = list.find((r) => overlaps(r) && Math.abs((axis === 0 ? r.x0 : r.y0) - (axis === 0 ? o.x1 : o.y1)) < 0.01) || null;
    if (!before && !after) continue; // a door of a room this step does not have
    doors.push({ rect: [o.x0, o.y0, o.x1, o.y1], axis, sides: [before ? side(before, "hi") : { room: null, squares: [] }, after ? side(after, "lo") : { room: null, squares: [] }] });
  }
  /* the walls: each side of each room, less what is cut for a door or a window */
  const walls = [];
  if (!tent) for (const r of list) for (const side of ["N", "S", "W", "E"]) {
    const ns = side === "N" || side === "S", a0 = ns ? r.x0 : r.y0, a1 = ns ? r.x1 : r.y1;
    const on = (o) => (side === "N" ? Math.abs(o.y1 - r.y0) < 0.01 : side === "S" ? Math.abs(o.y0 - r.y1) < 0.01 : side === "W" ? Math.abs(o.x1 - r.x0) < 0.01 : Math.abs(o.x0 - r.x1) < 0.01);
    const holes = open.filter((o) => on(o) && (ns ? o.x0 < a1 && o.x1 > a0 : o.y0 < a1 && o.y1 > a0))
      .map((o) => ({ a0: r3(ns ? o.x0 : o.y0), a1: r3(ns ? o.x1 : o.y1), z0: o.z0, z1: o.z1, kind: o.kind }));
    walls.push({ room: r.id, side, a0, a1, z0: 0, z1: wallH, holes });
  }
  return { step, rooms: list, doors, walls };
}

/* ---- squares ---- */
export const roomOf = (grid, id) => grid.rooms.find((r) => r.id === id) || null;
/* the square at a point of the plan, or null off every room's floor */
export function squareAt(grid, x, y) {
  for (const r of grid.rooms) if (x >= r.x0 - E && x < r.x1 - E && y >= r.y0 - E && y < r.y1 - E) return { room: r.id, i: Math.floor((x - r.x0) / SQ + E), j: Math.floor((y - r.y0) / SQ + E) };
  return null;
}
export const centerOf = (r, i, j) => [r.x0 + (i + 0.5) * SQ, r.y0 + (j + 0.5) * SQ];
export const isBlocked = (r, i, j) => r.blocked.includes(j * r.nx + i);
/* the door whose gap holds a point, or null */
export const doorAt = (grid, x, y) => grid.doors.find((d) => x >= d.rect[0] - E && x <= d.rect[2] + E && y >= d.rect[1] - E && y <= d.rect[3] + E) || null;
/* the squares just inside a door, on every side, as "room:i,j": a thing may not stand there, so the door stays open */
export function doorSquares(grid) {
  const out = new Set();
  for (const d of grid.doors) for (const s of d.sides) for (const [i, j] of s.squares) out.add(`${s.room}:${i},${j}`);
  return out;
}

/* ---- footprints ---- */
/* a thing's width and depth in the plan at facing r (an odd facing turns it a quarter) */
export const sizeAt = (t, r) => (r & 1 ? [t.d, t.w] : [t.w, t.d]);
/* its footprint in squares at facing r: its width and depth rounded up */
export function footprint(t, r = 0) { const [w, d] = sizeAt(t, r); return [Math.max(1, Math.ceil(w / SQ - E)), Math.max(1, Math.ceil(d / SQ - E))]; }
/* Where a floor thing stands: its squares from at = [i, j] in room, and the point the art draws it from (its footprint's
   corner, the thing centered in its squares), and its world box for the order of drawing */
export function standAt(grid, t, { room, at, r = 0 }) {
  const rm = roomOf(grid, room), [cw, cd] = footprint(t, r), [w, d] = sizeAt(t, r);
  const x = rm.x0 + at[0] * SQ + (cw * SQ - w) / 2, y = rm.y0 + at[1] * SQ + (cd * SQ - d) / 2;
  const squares = [];
  for (let a = 0; a < cw; a++) for (let b = 0; b < cd; b++) squares.push([at[0] + a, at[1] + b]);
  return { x, y, z: 0, squares, bb: [x, y, 0, x + w, y + d, t.h || 1] };
}
/* Where a wall thing hangs: k half-unit steps from the start of a room's wall on side, its bottom at z. It is drawn facing
   into the room (N 0, E 1, S 2, W 3) from the wall's inner face. */
const FACE = { N: 0, E: 1, S: 2, W: 3 };
export function hangAt(grid, t, { room, side, k, z }) {
  const rm = roomOf(grid, room), a = (side === "N" || side === "S" ? rm.x0 : rm.y0) + k * SQ, w = t.w, d = t.d;
  const [x, y] = side === "N" ? [a, rm.y0] : side === "S" ? [a, rm.y1 - d] : side === "W" ? [rm.x0, a] : [rm.x1 - d, a];
  const bb = side === "N" || side === "S" ? [x, y, z, x + w, y + d, z + t.h] : [x, y, z, x + d, y + w, z + t.h];
  return { x, y, z, r: FACE[side], a0: a, a1: a + t.span * SQ, bb };
}

/* ---- occupancy ---- */
/* Which squares and which lengths of wall are taken, by whom. A thing that lies under others (a rug) has a layer of its own,
   so a chair can stand on a rug; the squares inside a door stay free of standing things. */
export function occupancy(grid) {
  const cells = new Map(), owners = new Map(), hung = [], doorway = doorSquares(grid);
  const key = (room, i, j, layer) => `${room}:${i},${j}:${layer}`;
  const layerOf = (t) => (t.under ? "under" : "stand");
  /* why a floor thing cannot stand there, or "" when it can */
  function whyNot(t, spot, self = null) {
    const rm = roomOf(grid, spot.room);
    if (!rm) return "no such room";
    const { squares } = standAt(grid, t, spot), layer = layerOf(t);
    for (const [i, j] of squares) {
      if (i < 0 || j < 0 || i >= rm.nx || j >= rm.ny) return "off the floor";
      if (isBlocked(rm, i, j)) return "blocked";
      if (layer === "stand" && doorway.has(`${rm.id}:${i},${j}`)) return "in a doorway";
      const o = cells.get(key(rm.id, i, j, layer));
      if (o && o !== self) return "taken";
    }
    return "";
  }
  /* why a wall thing cannot hang there, or "" when it can */
  function whyNotHung(t, spot, self = null) {
    const wl = grid.walls.find((w) => w.room === spot.room && w.side === spot.side);
    if (!wl) return "no wall there";
    const { a0, a1 } = hangAt(grid, t, spot), z0 = spot.z, z1 = spot.z + t.h;
    if (a0 < wl.a0 - E || a1 > wl.a1 + E || z0 < wl.z0 - E || z1 > wl.z1 + E) return "off the wall";
    if (wl.holes.some((h) => h.a0 < a1 - E && h.a1 > a0 + E && h.z0 < z1 - E && h.z1 > z0 + E)) return "over an opening";
    if (hung.some((h) => h.key !== self && h.room === spot.room && h.side === spot.side && h.a0 < a1 - E && h.a1 > a0 + E && h.z0 < z1 - E && h.z1 > z0 + E)) return "taken";
    return "";
  }
  return {
    whyNot, whyNotHung,
    canPlace: (t, spot) => !whyNot(t, spot),
    canHang: (t, spot) => !whyNotHung(t, spot),
    /* put a thing down under key (true), or leave it where it was when it cannot go there (false) */
    place(k, t, spot) {
      if (whyNot(t, spot, k)) return false;
      this.remove(k);
      const { squares } = standAt(grid, t, spot), layer = layerOf(t);
      for (const [i, j] of squares) cells.set(key(spot.room, i, j, layer), k);
      owners.set(k, { spot, squares: squares.map(([i, j]) => key(spot.room, i, j, layer)) });
      return true;
    },
    hang(k, t, spot) {
      if (whyNotHung(t, spot, k)) return false;
      this.remove(k);
      const { a0, a1 } = hangAt(grid, t, spot);
      hung.push({ key: k, room: spot.room, side: spot.side, a0, a1, z0: spot.z, z1: spot.z + t.h });
      owners.set(k, { spot, squares: [] });
      return true;
    },
    remove(k) {
      const o = owners.get(k);
      if (!o) return;
      for (const c of o.squares) if (cells.get(c) === k) cells.delete(c);
      const h = hung.findIndex((q) => q.key === k);
      if (h >= 0) hung.splice(h, 1);
      owners.delete(k);
    },
    /* the key of the standing thing on a square, or null */
    standing: (room, i, j) => cells.get(key(room, i, j, "stand")) || null,
    has: (k) => owners.has(k),
  };
}

/* ---- the rooms joined ---- */
/* the rooms a walker can reach from room, through doors and free squares inside each room. free(room, i, j) says whether a
   square can be walked on (gridOf's blocked squares are never free). at = [i, j] starts from that square of the room rather
   than its first free one. The set's squares holds every square reached, as "room:i,j". */
export function reachable(grid, from, free = (r, i, j) => !isBlocked(r, i, j), at = null) {
  const seen = new Set(), rooms = new Set(), todo = [];
  const start = roomOf(grid, from);
  if (!start) return rooms;
  rooms.squares = seen;
  if (at) { if (free(start, at[0], at[1])) todo.push([start, at[0], at[1]]); }
  else for (let j = 0; j < start.ny; j++) for (let i = 0; i < start.nx; i++) if (free(start, i, j)) { todo.push([start, i, j]); break; }
  if (todo.length) todo.length = 1;
  const links = new Map(); // a door square leads to the door squares on its other side
  for (const d of grid.doors) {
    const [p, q] = d.sides;
    if (!p.room || !q.room) continue;
    for (const [a, b] of [[p, q], [q, p]]) for (const [i, j] of a.squares) { const k = `${a.room}:${i},${j}`; links.set(k, (links.get(k) || []).concat(b.squares.map(([u, v]) => [b.room, u, v]))); }
  }
  while (todo.length) {
    const [r, i, j] = todo.pop(), k = `${r.id}:${i},${j}`;
    if (seen.has(k)) continue;
    seen.add(k); rooms.add(r.id);
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + di, v = j + dj; if (u >= 0 && v >= 0 && u < r.nx && v < r.ny && free(r, u, v)) todo.push([r, u, v]); }
    for (const [rid, u, v] of links.get(k) || []) { const rr = roomOf(grid, rid); if (free(rr, u, v)) todo.push([rr, u, v]); }
  }
  return rooms;
}
