/* Walking through the house, for a body and not a point.

   Plain JS with no imports, so build.mjs can paste it into the live page and check.mjs can import the very same code.

   makeRouter({ rooms, doors, obstacles }) returns { free, route, clearance, ... }.
     obstacles   rectangles { id, x0, y0, x1, y1 } in the plan: the furniture footprints, the walls, the door frames and
                 the leaf of every door that stands open. Nothing is padded: a walker of radius r is kept off each one
                 by r itself (the circle never touches a rectangle), so the same list serves the gorilla (0.32) and the dog (0.2).
     doors       { id, x0, y0, x1, y1 } the opening in the wall. A walker crosses a doorway on its center line:
                 the approach point, the middle of the opening and the exit point lie on one straight line square to the wall.
     free(x, y, r, held)            can a walker of radius r stand here (inside a room or a doorway, clear of every obstacle)?
     route(from, to, r, held)       the points to walk through after `from`, or null. `held` lists the obstacles the start
                                    or the end sits on (the stool, the bed): they stop counting within HELD of that end.
     The search is on a grid of quarter squares; the path is pulled straight where the whole body fits, never cutting a corner. */
function makeRouter(cfg) {
  const CELL = 0.125, STEP = 0.02, MARGIN = 0.015, SEAT = 1.0, DESK = 0.5;
  const rooms = Object.values(cfg.rooms), doors = cfg.doors, rects = cfg.obstacles;
  const X0 = Math.min(...rooms.map((r) => r.x0)), X1 = Math.max(...rooms.map((r) => r.x1)), Y0 = Math.min(...rooms.map((r) => r.y0)), Y1 = Math.max(...rooms.map((r) => r.y1));
  const NU = Math.round((X1 - X0) / CELL) + 1, NV = Math.round((Y1 - Y0) / CELL) + 1;
  const inRoom = (x, y) => rooms.some((r) => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1);
  const inDoor = (x, y) => doors.some((d) => x >= d.x0 && x <= d.x1 && y >= d.y0 && y <= d.y1);
  const roomIdAt = (x, y) => { const r = rooms.find((q) => x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y1); return r ? r.id : null; };
  const gap = (x, y, o) => Math.hypot(Math.max(o.x0 - x, 0, x - o.x1), Math.max(o.y0 - y, 0, y - o.y1));
  /* how far a walker's center is from the nearest obstacle (the held ones count only away from their end) */
  const clearance = (x, y, held, ends) => {
    let m = 9;
    for (const o of rects) {
      const g = gap(x, y, o); if (g < m) m = g;
    }
    return m;
  };
  /* what a figure sits on or in at an end of its walk (the stool, the bed, the chair) stops counting within SEAT of that end;
     the extra ones a task names (the desk, whose edge the knees go under) within DESK */
  const heldMap = (from, to, extra = []) => {
    const m = new Map();
    for (const o of rects) {
      if (/^(wall|leaf)/.test(o.id) || o.x1 - o.x0 >= 3 || o.y1 - o.y0 >= 3) continue;
      if ([from, to].some((p) => p && p[0] >= o.x0 && p[0] <= o.x1 && p[1] >= o.y0 && p[1] <= o.y1)) m.set(o, SEAT);
      else if (extra.includes(o.id)) m.set(o, DESK);
    }
    return m;
  };
  /* is a body of radius r kept off every obstacle at this center? (stops at the first one that is too near) */
  const off = (x, y, r, held, ends) => {
    for (const o of rects) {
      if (x < o.x0 - r || x > o.x1 + r || y < o.y0 - r || y > o.y1 + r) continue;
      if (Math.hypot(Math.max(o.x0 - x, 0, x - o.x1), Math.max(o.y0 - y, 0, y - o.y1)) >= r) continue;
      const zr = held && held.get(o); if (zr && ends.some((e) => Math.hypot(x - e[0], y - e[1]) < zr)) continue;
      return false;
    }
    return true;
  };
  const free = (x, y, r, held = null, ends = []) => (inRoom(x, y) || inDoor(x, y)) && off(x, y, r, held, ends);
  const door = (d) => { const vertical = d.x1 - d.x0 < d.y1 - d.y0; return vertical ? { n: [1, 0], c: [(d.x0 + d.x1) / 2, (d.y0 + d.y1) / 2] } : { n: [0, 1], c: [(d.x0 + d.x1) / 2, (d.y0 + d.y1) / 2] }; };
  for (const d of doors) Object.assign(d, door(d));

  function leg(from, to, r, held, ends) {
    const ok = (x, y, m = 0) => free(x, y, r + m, held, ends);
    const clear = (a, b, step = STEP, mg = MARGIN) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let i = 0; i <= n; i++) if (!ok(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, i === 0 || i === n ? 0 : mg)) return false; return true; };
    if (clear(from, to)) return [to];
    const pos = (i, k) => [X0 + i * CELL, Y0 + k * CELL], key = (i, k) => i * NV + k;
    const cell = (p) => [Math.max(0, Math.min(NU - 1, Math.round((p[0] - X0) / CELL))), Math.max(0, Math.min(NV - 1, Math.round((p[1] - Y0) / CELL)))];
    const memo = new Map(), cellFree = (i, k) => { const q = key(i, k); if (!memo.has(q)) memo.set(q, ok(...pos(i, k), 0.03)); return memo.get(q); };
    /* the nearest free cell that the point can step to in a straight line */
    const snap = (p) => { const [i0, k0] = cell(p); for (let rr = 0; rr < 7; rr++) { const c = []; for (let di = -rr; di <= rr; di++) for (let dk = -rr; dk <= rr; dk++) if (Math.max(Math.abs(di), Math.abs(dk)) === rr) c.push([di, dk]); c.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); for (const [di, dk] of c) { const i = i0 + di, k = k0 + dk; if (i < 0 || k < 0 || i >= NU || k >= NV || !cellFree(i, k)) continue; if (clear(p, pos(i, k))) return [i, k]; } } return null; };
    const s = snap(from), g = snap(to);
    if (!s || !g) return null;
    const dist = new Map([[key(...s), 0]]), prev = new Map(), open = [[0, ...s]], done = new Set(), edgeOk = new Map();
    const edge = (a, b, c, d) => { const q = key(a, b) * NU * NV + key(c, d); if (!edgeOk.has(q)) edgeOk.set(q, clear(pos(a, b), pos(c, d), 0.05, 0.03)); return edgeOk.get(q); };
    let found = false;
    while (open.length) {
      let bi = 0; for (let q = 1; q < open.length; q++) if (open[q][0] < open[bi][0]) bi = q;
      const [, i, k] = open.splice(bi, 1)[0], kk = key(i, k);
      if (done.has(kk)) continue; done.add(kk);
      if (i === g[0] && k === g[1]) { found = true; break; }
      for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const a = i + di, b = k + dk; if (a < 0 || b < 0 || a >= NU || b >= NV || !cellFree(a, b)) continue;
        if (di && dk && !(cellFree(i + di, k) && cellFree(i, k + dk))) continue;       // no cutting a corner
        if (!edge(i, k, a, b)) continue;
        const c = dist.get(kk) + Math.hypot(di, dk); if (c >= (dist.get(key(a, b)) ?? 1e9)) continue;
        dist.set(key(a, b), c); prev.set(key(a, b), kk); open.push([c + Math.hypot(a - g[0], b - g[1]), a, b]);
      }
    }
    if (!found) return null;
    const pts = []; for (let n = key(...g); n !== undefined; n = prev.get(n)) pts.unshift(pos(Math.floor(n / NV), n % NV));
    pts.unshift(from); pts.push(to);
    const out = []; let a = 0;                              // pull the string straight: the farthest point the whole body can reach
    while (a < pts.length - 1) { let b = pts.length - 1; while (b > a + 1 && !clear(pts[a], pts[b])) b--; out.push(pts[b]); a = b; }
    return out;
  }

  /* rooms joined by doors: the doors to cross, from one room to another */
  function doorPath(a, b) {
    if (a === b) return [];
    const q = [[a, []]], seen = new Set([a]);
    while (q.length) { const [at, via] = q.shift(); for (const d of doors) { const other = d.a === at ? d.b : d.b === at ? d.a : null; if (!other || seen.has(other)) continue; const v = [...via, [d, at, other]]; if (other === b) return v; seen.add(other); q.push([other, v]); } }
    return null;
  }
  const side = (d, roomId) => { const r = rooms.find((q) => q.id === roomId), mid = [r.x0 + (r.x1 - r.x0) / 2, r.y0 + (r.y1 - r.y0) / 2]; return Math.sign((mid[0] - d.c[0]) * d.n[0] + (mid[1] - d.c[1]) * d.n[1]) || 1; };
  /* the way to a point: through each doorway on its center line */
  function core(from, to, r, h, ends) {
    const ra = roomIdAt(from[0], from[1]) || roomIdAt(from[0] + 0.01, from[1]), rb = roomIdAt(to[0], to[1]);
    const dp = ra && rb ? doorPath(ra, rb) : [];
    if (dp === null) return null;
    const out = []; let at = from;
    const step = (p, last) => { const w = leg(at, p, r, h, ends); if (!w) return false; out.push(...w); at = p; return true; };
    for (const [d, fromRoom, toRoom] of dp) {
      const sa = side(d, fromRoom), sb = side(d, toRoom);
      let dd = r + 0.3, ap = null;
      for (; dd < 1.6; dd += 0.1) { const p = [d.c[0] + d.n[0] * sa * dd, d.c[1] + d.n[1] * sa * dd]; if (free(...p, r, h, ends)) { ap = p; break; } }
      let ex = null;
      for (dd = r + 0.3; dd < 1.6; dd += 0.1) { const p = [d.c[0] + d.n[0] * sb * dd, d.c[1] + d.n[1] * sb * dd]; if (free(...p, r, h, ends)) { ex = p; break; } }
      if (!ap || !ex) return null;
      if (!step(ap)) return null;
      out.push([...d.c]); at = d.c;                                  // the middle of the opening, on the line
      out.push(ex); at = ex;
    }
    if (!step(to)) return null;
    // drop repeated points
    const res = []; for (const p of out) { const l = res[res.length - 1] || from; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 1e-6) res.push(p); }
    return res;
  }
  const doorAt = (p) => doors.find((d) => p[0] >= d.x0 && p[0] <= d.x1 && p[1] >= d.y0 && p[1] <= d.y1);
  const len = (w, p) => { let t = 0, a = p; for (const q of w) { t += Math.hypot(q[0] - a[0], q[1] - a[1]); a = q; } return t; };
  /* a start or an end in a doorway stands on the center line: it steps out to one room or the other first */
  function route(from, to, r = 0.32, held = null) {
    const fD = doorAt(from), tD = doorAt(to), h = heldMap(from, to, held || []);
    const stepOut = (d, room) => { const s = side(d, room); for (let dd = r + 0.3; dd < 1.6; dd += 0.1) { const p = [d.c[0] + d.n[0] * s * dd, d.c[1] + d.n[1] * s * dd]; if (free(...p, r, h, [from, to])) return p; } return null; };
    const fa = fD ? [fD.a, fD.b].filter(Boolean).map((rm) => ({ pt: stepOut(fD, rm) })).filter((x) => x.pt) : [{ pt: null }];
    const ta = tD ? [tD.a, tD.b].filter(Boolean).map((rm) => ({ pt: stepOut(tD, rm) })).filter((x) => x.pt) : [{ pt: null }];
    let best = null;
    for (const a of fa) for (const b of ta) {
      const w = core(a.pt || from, b.pt || to, r, h, [from, to]);
      if (!w) continue;
      const full = [...(a.pt ? [a.pt] : []), ...w, ...(b.pt ? [tD.c.slice(), to] : [])];
      const L = len(full, from); if (!best || L < best.L) best = { L, full };
    }
    return best ? best.full : null;
  }
  return { free, route, clearance, rooms, inRoom, inDoor, roomIdAt, heldMap, doors, rects };
}
export { makeRouter };
