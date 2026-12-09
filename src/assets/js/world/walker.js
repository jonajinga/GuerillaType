/* Walking in the world (plans/world.md, "Moving about"). The walker goes freely over the floor's free squares, through a
   door into the next room, and around what stands in its way: arrow keys or WASD. Anyone who asks for reduced motion moves
   a square at a time, with no gliding.

   The walking itself is pure (free, move, stepSquare), for the node test; bindKeys() is the only part that touches the page.

   Written fresh for the site. */

import { SQ, WALL_T, squareAt, roomOf, centerOf, isBlocked, doorAt } from "./grid.js";

/* how far the walker's feet reach about its point, in world units: it keeps this far from what blocks it */
export const RADIUS = 0.14;
/* units a second */
export const SPEED = 2.2;

/* free(x, y): may the walker's point be here? On a square of some room's floor that is not blocked and has no standing thing
   (occ.standing), or in a door's gap; and so may every point its feet reach. */
export function walkable(grid, occ = null, r = RADIUS) {
  const one = (x, y) => {
    const s = squareAt(grid, x, y);
    if (s) { const rm = roomOf(grid, s.room); return !isBlocked(rm, s.i, s.j) && !(occ && occ.standing(s.room, s.i, s.j)); }
    return !!doorAt(grid, x, y);
  };
  return (x, y) => one(x, y) && one(x - r, y - r) && one(x + r, y - r) && one(x - r, y + r) && one(x + r, y + r);
}

export const createWalker = (x, y) => ({ x, y, facing: [1, 0] });

/* Move the walker along (dx, dy) for dt seconds. Where the way is shut it slides along the side that is open, so it goes
   around a corner instead of stopping. Long steps are taken in short ones, so it never passes through a thin wall. Returns
   whether it moved. */
export function move(w, free, dx, dy, dt, speed = SPEED) {
  const len = Math.hypot(dx, dy);
  if (!len || dt <= 0) return false;
  const ux = dx / len, uy = dy / len;
  w.facing = [Math.sign(Math.round(ux)) || 0, Math.sign(Math.round(uy)) || 0];
  let left = speed * Math.min(dt, 0.1), moved = false;
  while (left > 1e-6) {
    const s = Math.min(left, 0.05);
    left -= s;
    const nx = w.x + ux * s, ny = w.y + uy * s;
    if (free(nx, ny)) { w.x = nx; w.y = ny; moved = true; }
    else if (ux && free(nx, w.y)) { w.x = nx; moved = true; }
    else if (uy && free(w.x, ny)) { w.y = ny; moved = true; }
    else break;
  }
  return moved;
}

/* Reduced motion: one square along (dx, dy), from the middle of the square the walker is on to the middle of the next;
   through a door, to the square on its other side. Returns whether it moved. */
export function stepSquare(w, grid, free, dx, dy) {
  const s = squareAt(grid, w.x, w.y);
  const [cx, cy] = s ? centerOf(roomOf(grid, s.room), s.i, s.j) : [w.x, w.y];
  w.facing = [dx, dy];
  const go = (t) => { if (!t) return false; const [tx, ty] = centerOf(roomOf(grid, t.room), t.i, t.j); if (!free(tx, ty)) return false; w.x = tx; w.y = ty; return true; };
  /* the next square of the same room; a square of another room just past a wall is not a step */
  const t = squareAt(grid, cx + dx * SQ, cy + dy * SQ);
  if (t && (!s || t.room === s.room)) return go(t);
  /* the room ends here: a door's gap, then the square on its other side */
  if (!doorAt(grid, cx + dx * (SQ / 2 + WALL_T / 2), cy + dy * (SQ / 2 + WALL_T / 2))) return false;
  return go(squareAt(grid, cx + dx * (SQ + WALL_T), cy + dy * (SQ + WALL_T)));
}

/* the direction each key walks, in the plan. The view turns the plan on the screen, so the page passes the turn it shows:
   up on the screen is always up the screen. */
const KEYS = { ArrowUp: [0, -1], w: [0, -1], W: [0, -1], ArrowDown: [0, 1], s: [0, 1], S: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0], ArrowRight: [1, 0], d: [1, 0], D: [1, 0] };
export const dirOfKey = (key) => KEYS[key] || null;
/* W, A, S and D by the key's place (e.code), so they stay put on Dvorak and Colemak; the arrows by name. A key with no code
   (a made event) falls back to its letter. */
const CODES = { KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
export const dirOfEvent = (e) => (e.code ? CODES[e.code] || (/^Arrow/.test(e.key) ? KEYS[e.key] : null) || null : dirOfKey(e.key));
/* a screen direction to the plan's in view (camera.js rotVec turned the other way) */
export function planDir([dx, dy], view = 0) {
  switch (view & 3) { case 0: return [dx, dy]; case 1: return [dy, -dx]; case 2: return [-dx, -dy]; default: return [-dy, dx]; }
}

/* Keys on target: while one is held, dir() is where the keys point (in the plan for view()); with reduced motion each press
   calls onStep(dir) once (and again as the key repeats). Returns { dir, stop }. */
export function bindKeys(target, { view = () => 0, reduced = () => false, onStep = () => {}, onKey = () => {} } = {}) {
  const held = new Map();
  const down = (e) => {
    const d = dirOfEvent(e);
    if (!d || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    onKey(e);
    if (reduced()) { onStep(planDir(d, view())); return; }
    held.set(e.code || String(e.key).toLowerCase(), d);
  };
  const up = (e) => { held.delete(e.code || String(e.key).toLowerCase()); };
  const clear = () => held.clear();
  target.addEventListener("keydown", down);
  target.addEventListener("keyup", up);
  target.addEventListener("blur", clear);
  return {
    dir() {
      let x = 0, y = 0;
      for (const [a, b] of held.values()) { x += a; y += b; }
      return x || y ? planDir([Math.sign(x), Math.sign(y)], view()) : null;
    },
    stop() { target.removeEventListener("keydown", down); target.removeEventListener("keyup", up); target.removeEventListener("blur", clear); held.clear(); },
  };
}
