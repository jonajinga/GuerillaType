/* Walking through the house: a search over the floors of the rooms and the doorways between them, around the
   footprints of the furniture. Plain JS with no imports, so build.mjs can paste it into the live page and
   check.mjs can import the very same code.

   makeRouter({ rooms, doors, obstacles }) returns { free, route }:
     free(x, y)            can the gorilla stand here (inside a room's floor, off the walls, clear of furniture)?
     route(from, to)       a list of points to walk through, or null if there is no way. An obstacle that holds the
                           start or the end (the stool it sits on, the bed it lies on) does not block that end. */
function makeRouter(cfg) {
  const R = 0.27, WALL = 0.3, H = 0.1;                // the gorilla's half width, the margin from a wall, the grid step
  const rooms = Object.values(cfg.rooms), doors = cfg.doors, rects = cfg.obstacles;
  const X0 = Math.min(...rooms.map((r) => r.x0)), X1 = Math.max(...rooms.map((r) => r.x1)), Y0 = Math.min(...rooms.map((r) => r.y0)), Y1 = Math.max(...rooms.map((r) => r.y1));
  const NU = Math.round((X1 - X0) / H) + 1, NV = Math.round((Y1 - Y0) / H) + 1;
  const inRoom = (x, y) => rooms.some((r) => x >= r.x0 + WALL && x <= r.x1 - WALL && y >= r.y0 + WALL && y <= r.y1 - WALL);
  const inDoor = (x, y) => doors.some((d) => {
    const vertical = d.x1 - d.x0 < d.y1 - d.y0;   // a wall that runs along y has a door that is thin in x
    return vertical ? x >= d.x0 - 0.4 && x <= d.x1 + 0.4 && y >= d.y0 + 0.22 && y <= d.y1 - 0.22 : y >= d.y0 - 0.4 && y <= d.y1 + 0.4 && x >= d.x0 + 0.22 && x <= d.x1 - 0.22;
  });
  const hits = (x, y, o, pad) => x > o.x0 - pad && x < o.x1 + pad && y > o.y0 - pad && y < o.y1 + pad;
  const holds = (o, p) => p && p[0] >= o.x0 && p[0] <= o.x1 && p[1] >= o.y0 && p[1] <= o.y1;
  function make(from, to) {
    const skip = rects.filter((o) => holds(o, from) || holds(o, to));
    const near = (x, y, p) => Math.hypot(x - p[0], y - p[1]) < 0.25;
    const freeAt = (x, y) => near(x, y, from) || near(x, y, to) || ((inRoom(x, y) || inDoor(x, y)) && !rects.some((o) => !skip.includes(o) && hits(x, y, o, R)));
    return freeAt;
  }
  const free = (x, y) => (inRoom(x, y) || inDoor(x, y)) && !rects.some((o) => hits(x, y, o, R));
  function route(from, to) {
    const freeAt = make(from, to);
    const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.04); for (let i = 0; i <= n; i++) if (!freeAt(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)) return false; return true; };
    if (clear(from, to)) return [to];
    const cell = (p) => [Math.max(0, Math.min(NU - 1, Math.round((p[0] - X0) / H))), Math.max(0, Math.min(NV - 1, Math.round((p[1] - Y0) / H)))];
    const pos = (i, k) => [X0 + i * H, Y0 + k * H], key = (i, k) => i * NV + k;
    // the start and the end may stand on a cell that is not free (a stool): look to the nearest free cell
    const snap = (p) => { const [i0, k0] = cell(p); if (freeAt(...pos(i0, k0))) return [i0, k0]; for (let r = 1; r < 8; r++) for (let di = -r; di <= r; di++) for (let dk = -r; dk <= r; dk++) { if (Math.max(Math.abs(di), Math.abs(dk)) !== r) continue; const i = i0 + di, k = k0 + dk; if (i < 0 || k < 0 || i >= NU || k >= NV) continue; if (freeAt(...pos(i, k))) return [i, k]; } return [i0, k0]; };
    const [si, sk] = snap(from), [gi, gk] = snap(to);
    const g = new Map([[key(si, sk), 0]]), prev = new Map(), open = [[0, si, sk]], done = new Set();
    let found = false;
    while (open.length) {
      let bi = 0; for (let q = 1; q < open.length; q++) if (open[q][0] < open[bi][0]) bi = q;
      const [, i, k] = open.splice(bi, 1)[0], kk = key(i, k);
      if (done.has(kk)) continue; done.add(kk);
      if (i === gi && k === gk) { found = true; break; }
      for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const a = i + di, b = k + dk; if (a < 0 || b < 0 || a >= NU || b >= NV) continue;
        const [pu, pv] = pos(a, b); if (!freeAt(pu, pv)) continue;
        if (di && dk && !(freeAt(...pos(i + di, k)) && freeAt(...pos(i, k + dk)))) continue;   // no cutting a corner
        const c = g.get(kk) + Math.hypot(di, dk); if (c >= (g.get(key(a, b)) ?? 1e9)) continue;
        g.set(key(a, b), c); prev.set(key(a, b), kk); open.push([c + Math.hypot(a - gi, b - gk), a, b]);
      }
    }
    if (!found) return null;
    const pts = []; for (let n = key(gi, gk); n !== undefined; n = prev.get(n)) pts.unshift(pos(Math.floor(n / NV), n % NV));
    pts[0] = from; pts[pts.length - 1] = to;
    const out = []; let a = 0;                          // pull the string straight: the farthest point still in sight
    while (a < pts.length - 1) { let b = pts.length - 1; while (b > a + 1 && !clear(pts[a], pts[b])) b--; out.push(pts[b]); a = b; }
    return out;
  }
  return { free, route, rooms, inRoom, inDoor };
}
export { makeRouter };
