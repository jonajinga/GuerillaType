/* The way to a square, for tap-to-walk on a place larger than a room (plans/world-town.md, section 1: "A street needs a search
   over squares in typed arrays"). Every square of every room has one index; which are free is one byte each, and the search
   keeps its costs and its way back in typed arrays, so a green of 2,240 squares is searched whole in about a millisecond, with
   no cap and no string keys.

   squaresOf(grid, free) lists the squares once (again when what stands changes); wayTo(map, from, to) is the way, as the
   middles of squares from the walker's to the goal's, with the corners it need not turn cut out, or null when there is none.
   A diagonal step is taken only where both squares beside it are free, so the way never cuts a corner of what stands.

   Pure: no DOM. Written fresh for the site. */

import { SQ, squareAt } from "./grid.js";

/* the squares of a grid: free (1) or not (0), each room's first index, and the doors' links between rooms */
export function squaresOf(grid, free) {
  const base = [], rooms = grid.rooms;
  let n = 0;
  for (const r of rooms) { base.push(n); n += r.nx * r.ny; }
  const ok = new Uint8Array(n), cx = new Float32Array(n), cy = new Float32Array(n);
  rooms.forEach((r, k) => {
    for (let j = 0; j < r.ny; j++) for (let i = 0; i < r.nx; i++) {
      const at = base[k] + j * r.nx + i, x = r.x0 + (i + 0.5) * SQ, y = r.y0 + (j + 0.5) * SQ;
      cx[at] = x; cy[at] = y; ok[at] = free(x, y) ? 1 : 0;
    }
  });
  /* a door joins the squares just inside it, on each side */
  const links = new Map(), idx = (room, i, j) => { const k = rooms.findIndex((r) => r.id === room); return k < 0 ? -1 : base[k] + j * rooms[k].nx + i; };
  for (const d of grid.doors || []) {
    const [p, q] = d.sides;
    if (!p.room || !q.room) continue;
    for (const [a, b] of [[p, q], [q, p]]) for (const [i, j] of a.squares) {
      const from = idx(a.room, i, j);
      links.set(from, (links.get(from) || []).concat(b.squares.map(([u, v]) => idx(b.room, u, v))));
    }
  }
  return { grid, base, n, ok, cx, cy, links, free };
}

const indexAt = (map, x, y) => {
  const s = squareAt(map.grid, x, y);
  if (!s) return -1;
  const k = map.grid.rooms.findIndex((r) => r.id === s.room);
  return map.base[k] + s.j * map.grid.rooms[k].nx + s.i;
};

/* the cheapest way over free squares (A*, a step 10 and a diagonal 14), then smoothed: a corner is left out where the walker
   can go straight past it. from and to are points [x, y]; returns [[x, y], ...] ending at the goal square's middle, or null. */
export function wayTo(map, from, to) {
  const start = indexAt(map, from[0], from[1]), goal = indexAt(map, to[0], to[1]);
  if (start < 0 || goal < 0 || !map.ok[goal]) return null;
  if (start === goal) return [[map.cx[goal], map.cy[goal]]];
  const { n, ok, cx, cy, grid, base, links } = map;
  const g = new Float32Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), shut = new Uint8Array(n);
  /* a binary heap of indexes by g + h */
  const heap = new Int32Array(n * 4 + 8), f = new Float32Array(n);
  let size = 0;
  const h = (a) => { const dx = Math.abs(cx[a] - cx[goal]) / SQ, dy = Math.abs(cy[a] - cy[goal]) / SQ; return 10 * Math.max(dx, dy) + 4 * Math.min(dx, dy); };
  const push = (a) => { let i = size++; heap[i] = a; while (i > 0) { const p = (i - 1) >> 1; if (f[heap[p]] <= f[heap[i]]) break; const t = heap[p]; heap[p] = heap[i]; heap[i] = t; i = p; } };
  const pop = () => { const top = heap[0]; heap[0] = heap[--size]; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < size && f[heap[l]] < f[heap[m]]) m = l; if (r < size && f[heap[r]] < f[heap[m]]) m = r; if (m === i) break; const t = heap[m]; heap[m] = heap[i]; heap[i] = t; i = m; } return top; };
  g[start] = 0; f[start] = h(start); push(start);
  const roomOfIndex = (a) => { let k = 0; while (k + 1 < base.length && base[k + 1] <= a) k++; return k; };
  while (size) {
    const a = pop();
    if (a === goal) break;
    if (shut[a]) continue;
    shut[a] = 1;
    const k = roomOfIndex(a), r = grid.rooms[k], local = a - base[k], i = local % r.nx, j = (local / r.nx) | 0;
    const at = (u, v) => (u < 0 || v < 0 || u >= r.nx || v >= r.ny ? -1 : base[k] + v * r.nx + u);
    const tryStep = (b, cost) => { if (b < 0 || !ok[b] || shut[b]) return; const ng = g[a] + cost; if (ng < g[b]) { g[b] = ng; prev[b] = a; f[b] = ng + h(b); if (size < heap.length) push(b); } };
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) tryStep(at(i + di, j + dj), 10);
    for (const [di, dj] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const b = at(i + di, j + dj), s1 = at(i + di, j), s2 = at(i, j + dj);
      if (b >= 0 && s1 >= 0 && s2 >= 0 && ok[s1] && ok[s2]) tryStep(b, 14);
    }
    for (const b of links.get(a) || []) tryStep(b, 10);
  }
  if (prev[goal] < 0) return null;
  const way = [];
  for (let a = goal; a >= 0; a = prev[a]) way.push(a);
  way.reverse();
  /* smoothed: from each point, the farthest later point the walker reaches in a straight line */
  const clear = (x0, y0, x1, y1) => { const len = Math.hypot(x1 - x0, y1 - y0), k = Math.max(1, Math.ceil(len / 0.1)); for (let t = 1; t <= k; t++) if (!map.free(x0 + ((x1 - x0) * t) / k, y0 + ((y1 - y0) * t) / k)) return false; return true; };
  const out = [];
  let px = from[0], py = from[1], at = 0;
  while (at < way.length - 1) {
    let next = at + 1;
    for (let b = way.length - 1; b > at + 1; b--) if (clear(px, py, cx[way[b]], cy[way[b]])) { next = b; break; }
    px = cx[way[next]]; py = cy[way[next]]; out.push([px, py]); at = next;
  }
  return out.length ? out : [[cx[goal], cy[goal]]];
}
