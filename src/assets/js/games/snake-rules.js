/* Word Snake's rules (games/snake.js, release 122), kept apart from the
   drawing so the gate can check them in Node.

   A grid of cells. The snake moves a cell at a time. The letters of the
   word shown are placed on the grid, one to a cell; typing the next
   letter of the word sends the snake to that letter by the shortest
   free way, and it eats the letters in the order typed. Until a letter
   is typed it goes straight on. Eating a word's last letter grows the
   snake by one cell. Hitting itself, or a wall in Classic, costs a life.
   Calm has no walls (the snake comes back on the other side) and keeps
   one speed.

   No imports that touch the page. */

export const LIVES = 3;
export const START_LEN = 3;
/* After a hit the snake is cut back to its first cells. */
export const AFTER_HIT_LEN = 3;

/* The grid: cells of about 30 px across, from 10 to 24 columns and 8
   to 18 rows. Fixed for a round. */
export function gridFor(w, h) {
  const cols = Math.max(10, Math.min(24, Math.floor(w / 30)));
  const cell = Math.min(w / cols, 44);
  const rows = Math.max(8, Math.min(18, Math.floor(h / cell)));
  return { cols, rows };
}
export const cellFor = (w, h, cols, rows) => Math.max(10, Math.floor(Math.min(w / cols, h / rows, 44)));

/* Difficulty. Classic speeds up with each word eaten, to a floor; Calm
   keeps one speed. Words get longer every 5 words. */
export const stepMs = (mode, words) => (mode === "calm" ? 420 : Math.max(150, 380 - 12 * words));
export const LENGTHS = [[3, 4], [3, 5], [4, 6], [4, 7]];
export const lengths = (words) => LENGTHS[Math.min(LENGTHS.length - 1, Math.floor(words / 5))];

export function multiplier(combo) {
  if (combo >= 20) return 3;
  if (combo >= 10) return 2;
  if (combo >= 5) return 1.5;
  return 1;
}
export const points = (word, combo) => Math.round(10 * [...word].length * multiplier(combo));

export const DIRS = [{ dx: 1, dy: 0 }, { dx: 0, dy: 1 }, { dx: -1, dy: 0 }, { dx: 0, dy: -1 }];
const key = (x, y) => x + "," + y;

/* One step from (x, y) in direction d: null off the grid with walls,
   the other side without them. */
export function stepFrom(x, y, d, cols, rows, walls) {
  let nx = x + d.dx, ny = y + d.dy;
  if (walls) return nx < 0 || ny < 0 || nx >= cols || ny >= rows ? null : { x: nx, y: ny };
  nx = (nx + cols) % cols; ny = (ny + rows) % rows;
  return { x: nx, y: ny };
}

/* The first move of the shortest way from the head to (tx, ty) that
   crosses no part of the snake (its last cell moves on, so it is free),
   or null when there is none. Never straight back into its own neck. */
export function nextDir(body, target, cols, rows, walls) {
  const head = body[0];
  const blocked = new Set(body.slice(0, -1).map((c) => key(c.x, c.y)));
  const seen = new Map([[key(head.x, head.y), null]]);
  const queue = [];
  for (const d of DIRS) {
    const n = stepFrom(head.x, head.y, d, cols, rows, walls);
    if (!n || blocked.has(key(n.x, n.y)) || seen.has(key(n.x, n.y))) continue;
    seen.set(key(n.x, n.y), d);
    if (n.x === target.x && n.y === target.y) return d;
    queue.push([n, d]);
  }
  for (let i = 0; i < queue.length; i++) {
    const [c, first] = queue[i];
    for (const d of DIRS) {
      const n = stepFrom(c.x, c.y, d, cols, rows, walls);
      if (!n || blocked.has(key(n.x, n.y)) || seen.has(key(n.x, n.y))) continue;
      seen.set(key(n.x, n.y), first);
      if (n.x === target.x && n.y === target.y) return first;
      queue.push([n, first]);
    }
  }
  return null;
}

/* A free direction from the head, for after a hit: the one with the
   most room ahead. */
export function freeDir(body, cols, rows, walls, prefer = null) {
  const blocked = new Set(body.slice(0, -1).map((c) => key(c.x, c.y)));
  let best = null, room = -1;
  for (const d of prefer ? [prefer, ...DIRS] : DIRS) {
    let x = body[0].x, y = body[0].y, n = 0;
    for (let i = 0; i < Math.max(cols, rows); i++) {
      const s = stepFrom(x, y, d, cols, rows, walls);
      if (!s || blocked.has(key(s.x, s.y))) break;
      x = s.x; y = s.y; n++;
    }
    if (n > room) { room = n; best = d; }
  }
  return room > 0 ? best : null;
}

/* Cells for a word's letters: free of the snake and of each other, and
   at least `gap` steps from the head, so no letter is eaten at once. */
export function placeLetters(word, body, cols, rows, rand = Math.random, gap = 3) {
  const taken = new Set(body.map((c) => key(c.x, c.y)));
  const head = body[0];
  const out = [];
  for (const ch of [...word]) {
    let cell = null;
    for (let i = 0; i < 200 && !cell; i++) {
      const x = Math.floor(rand() * cols), y = Math.floor(rand() * rows);
      if (taken.has(key(x, y))) continue;
      if (Math.abs(x - head.x) + Math.abs(y - head.y) < gap) continue;
      cell = { x, y };
    }
    if (!cell) {
      for (let y = 0; y < rows && !cell; y++) for (let x = 0; x < cols && !cell; x++) if (!taken.has(key(x, y))) cell = { x, y };
    }
    if (!cell) return null;
    taken.add(key(cell.x, cell.y));
    out.push({ ch, ...cell, eaten: false });
  }
  return out;
}
