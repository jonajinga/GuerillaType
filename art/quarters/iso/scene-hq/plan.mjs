/* What the gorilla and the dog do in each room, worked out for one view: where each stands, which pose, and the
   reach poses for the switches. Everything here is world coordinates, so the page and check.mjs read the same plan. */
import { makeRouter } from "./route.mjs";
import { ROOMS, DOORS, ROOM_IDS, roomAt, r2, BODY, rotVec } from "./hq-lib.mjs";
import { reachPoses, benchPoses } from "./figures-hq.mjs";
import { TABLE_TOP } from "../kit.mjs";

export function planView(h, S) {
  const router = makeRouter({ rooms: ROOMS, doors: DOORS, obstacles: h.nav.obstacles });
  const rect = (id) => h.nav.obstacles.find((o) => o.id === id);
  /* the nearest free spot to a point, inside the same room, by rings */
  const RG = BODY.gorilla, RD = BODY.dog;
  const snap = (x, y, room, minR = 0, rad = RG) => {
    for (let r = minR; r < 3; r += 0.05) for (let a = 0; a < 24; a++) {
      const px = x + Math.cos((a / 24) * 6.2832) * r, py = y + Math.sin((a / 24) * 6.2832) * r;
      if (router.free(px, py, rad + 0.04) && roomAt(px, py) === room) return [r2(px), r2(py)];
    }
    return [x, y];
  };
  /* where the dog rests in a room: on the floor, clear of every wall (0.5 from its face) and of every doorway (0.9 from the
     opening, and off the line between the room's doors, where the gorilla walks), not under a thing, as near `want` as that
     allows (`gaps` asks for more room round a named thing: the bed, so that it does not hide the dog lying behind it). Searched on a 0.05 grid, nearest first. */
  const rectDist = (x, y, o) => Math.hypot(Math.max(o.x0 - x, 0, x - o.x1), Math.max(o.y0 - y, 0, y - o.y1));
  const walls = h.nav.obstacles.filter((o) => /^wall/.test(o.id)), things = h.nav.obstacles.filter((o) => !/^(wall|leaf)/.test(o.id));
  const segDist = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
  const rest = (want, room, gaps = {}) => {
    const ds = DOORS.filter((d) => d.a === room || d.b === room), cs = ds.map((d) => d.c);
    let best = null, bd = 1e9;
    for (let x = ROOMS[room].x0; x <= ROOMS[room].x1; x += 0.05) for (let y = ROOMS[room].y0; y <= ROOMS[room].y1; y += 0.05) {
      if (roomAt(x, y) !== room || !router.free(x, y, RD + 0.1)) continue;
      if (walls.some((o) => rectDist(x, y, o) < 0.5) || ds.some((d) => rectDist(x, y, d) < 0.9) || things.some((o) => rectDist(x, y, o) < (gaps[o.id] || 0.25))) continue;
      if (cs.length > 1 && cs.some((c, i) => cs.slice(i + 1).some((e) => segDist(x, y, c, e) < 0.6))) continue;
      const d = Math.hypot(x - want[0], y - want[1]); if (d < bd) { bd = d; best = [r2(x), r2(y)]; }
    }
    return best || snap(want[0], want[1], room, 0, RD);
  };
  const seat = h.seat, tasks = {}, sw = {}; let plan_scope = null;
  const bed = h.extras.bed, chair = h.extras.chair, bench = rect("workbench");
  tasks.main = { kind: "type", hold: ["desk"], spot: [r2(seat.x), r2(seat.y)], mir: seat.mir, after: "stool", dog: h.extras.dogBed.map(r2), dogZ: 0.22, dogLie: true };
  tasks.bunk = { kind: "sleep", spot: [r2(bed.x0 + bed.w / 2), r2(bed.y0 + bed.d / 2)], mir: false, after: "bed", dog: rest([-1.95, 3.36], "bunk", { bed: 1.4 }), dogFloorLie: true };
  tasks.study = { kind: "read", spot: [r2(chair.x), r2(chair.y)], mir: false, after: "armchair", dog: snap(-5.5, 1.8, "study", 0, RD) };
  { const bx = (bench.x0 + bench.x1) / 2 + 0.5, spot = snap(bx, bench.y0 - 0.45, "workshop"), target = [spot[0], bench.y0 + 0.12, TABLE_TOP];
    const b = benchPoses(h.view, S, spot, target);
    tasks.workshop = { kind: "bench", spot, mir: b.mir, svg: b.svg, dog: snap(-5.0, 5.3, "workshop", 0.6, RD), reach: Math.round(b.reach) }; }
  { const spot = snap(1.0, 5.3, "hall"), cs = rect("case-a"), cx = (cs.x0 + cs.x1) / 2, cy = (cs.y0 + cs.y1) / 2;
    const gx = h.pj(spot[0], spot[1], 0)[0], tx = h.pj(cx, cy, 1)[0];
    tasks.hall = { kind: "look", spot, mir: gx > tx, dog: snap(2.4, 5.2, "hall", 0.5, RD) }; }
  /* the deck: sit in either chair, and look through the telescope */
  { const mk = (c, id, want) => ({ kind: "sit", spot: [r2(c.x), r2(c.y)], mir: false, z: 0.3, after: id, dog: rest(want, "deck") });
    tasks.deck = mk(h.extras.deckChair, "deck-chair-a", [-1.6, 4.85]); tasks.deckB = mk(h.extras.deckChairB, "deck-chair-b", [-1.6, 6.5]);
    const te = h.extras.telescope, spot = snap(te.x, te.y - 0.62, "deck"), rp = reachPoses(h.view, S, spot, [te.x, te.y, te.z], "mid", 195);
    plan_scope = { spot, mir: rp.mir, svg: rp.svg, reach: Math.round(rp.reach) }; }
  for (const id of ROOM_IDS) {
    const t = h.targets[id]; if (!t) continue;
    let best = null;
    for (let r = 0.45; r < 1.3 && !best; r += 0.05) { for (let a = 0; a < 24 && !best; a++) { const px = t.pos[0] + Math.cos((a / 24) * 6.2832) * r, py = t.pos[1] + Math.sin((a / 24) * 6.2832) * r; if (router.free(px, py, RG + 0.04) && roomAt(px, py) === id) best = [r2(px), r2(py)]; } }
    const spot = best || snap(t.pos[0], t.pos[1], id, 0.4), rp = reachPoses(h.view, S, spot, t.pos, t.kind, t.e);
    sw[id] = { spot, mir: rp.mir, svg: rp.svg, reach: Math.round(rp.reach) };
  }
  /* the front door: the gorilla stands in the doorway, on its center line, and looks out */
  { const d = DOORS.find((q) => q.id === "in"), c = [r2((d.x0 + d.x1) / 2), r2((d.y0 + d.y1) / 2)], out = [1, 0];
    tasks.door = { kind: "door", spot: c, mir: h.pj(c[0] + out[0], c[1] + out[1], 0)[0] < h.pj(c[0], c[1], 0)[0], dog: snap(4.3, 1.0, "main", 0, RD) }; }
  /* writing on the chalkboard: the gorilla stands on the face the camera sees and reaches to the slate's middle */
  { const c = h.extras.chalk, along = (c.a0 + c.a1) / 2, zz = (c.z0 + c.z1) / 2 + 0.05, vis = (sg) => { const nv = c.along === "x" ? [0, sg] : [sg, 0], r = rotVec(nv[0], nv[1], h.view); return r[0] + r[1] > 1e-6; };
    const sg = vis(1) ? 1 : -1, plane = sg > 0 ? c.p1 : c.p0, pos = c.along === "x" ? [along, plane, zz] : [plane, along, zz];
    let best = null;
    for (let r = 0.5; r < 1.4 && !best; r += 0.05) for (const da of [0, -0.3, 0.3, -0.6, 0.6]) { const px = c.along === "x" ? pos[0] + da : pos[0] + sg * r, py = c.along === "x" ? pos[1] + sg * r : pos[1] + da; if (router.free(px, py, RG + 0.04)) { best = [r2(px), r2(py)]; break; } }
    const rp = reachPoses(h.view, S, best, pos, "mid", 195);
    tasks.chalk = null; sw.chalk = { spot: best, mir: rp.mir, svg: rp.svg, reach: Math.round(rp.reach), pos: pos.map(r2) }; }
  /* taking a book: the gorilla stands at a bookcase's front and reaches to a shelf */
  const books = {};
  for (const [id, front] of [["bookcase", "S"], ["bookcase-a", "S"], ["bookcase-b", "N"]]) {
    const o = h.nodes.find((q) => q.id === id); if (!o) continue;
    const b = o.node.bb, cx = (b[0] + b[3]) / 2, pos = [cx, front === "S" ? b[4] : b[1], 0.9];
    let best = null;
    for (let r = 0.5; r < 1.0 && !best; r += 0.05) { const a0 = front === "S" ? 1 : -1; for (const da of [0, -0.4, 0.4, -0.8, 0.8]) { const px = pos[0] + da, py = pos[1] + a0 * r; if (router.free(px, py, RG + 0.04) && roomAt(px, py) === o.room) { best = [r2(px), r2(py)]; break; } } }
    if (!best) continue;
    const rp = reachPoses(h.view, S, best, pos, "mid", 195);
    if (rp.reach > 330) continue;
    books[id] = { spot: best, mir: rp.mir, svg: rp.svg, reach: Math.round(rp.reach), room: o.room };
  }
  return { tasks, sw, books, scope: plan_scope, obstacles: h.nav.obstacles.map((o) => ({ id: o.id, x0: r2(o.x0), y0: r2(o.y0), x1: r2(o.x1), y1: r2(o.y1) })) };
}

/* the cellar's plan for one view: the keg to sit on, the lantern's lever, the jar on the ledge, and where the dog lies down */
import { CEL, STAIR, TOP } from "./cellar-plan.mjs";
export const CELLAR_CLEAR = 0.1;
export function planCellar(c, S) {
  /* every route in the cellar keeps at least CLEAR beyond the body's radius from every wall and thing: the router sees each obstacle grown by it (the page and the check read these grown rectangles) */
  const grown = c.nav.obstacles.map((o) => ({ ...o, x0: o.x0 - CELLAR_CLEAR, y0: o.y0 - CELLAR_CLEAR, x1: o.x1 + CELLAR_CLEAR, y1: o.y1 + CELLAR_CLEAR }));
  const router = makeRouter({ rooms: { cellar: CEL }, doors: [], obstacles: grown });
  const RG = BODY.gorilla, RD = BODY.dog;
  const inCel = (x, y) => x > CEL.x0 && x < CEL.x1 && y > CEL.y0 && y < CEL.y1;
  const snap = (x, y, minR = 0, rad = RG) => {
    for (let r = minR; r < 3; r += 0.05) for (let a = 0; a < 24; a++) { const px = x + Math.cos((a / 24) * 6.2832) * r, py = y + Math.sin((a / 24) * 6.2832) * r; if (router.free(px, py, rad + 0.04) && inCel(px, py)) return [r2(px), r2(py)]; }
    return [x, y];
  };
  const walls = c.nav.obstacles.filter((o) => /^wall/.test(o.id)), things = c.nav.obstacles.filter((o) => !/^wall/.test(o.id));
  const rd = (x, y, o) => Math.hypot(Math.max(o.x0 - x, 0, x - o.x1), Math.max(o.y0 - y, 0, y - o.y1));
  const rest = (want) => {
    let best = null, bd = 1e9;
    for (let x = CEL.x0; x <= CEL.x1; x += 0.05) for (let y = CEL.y0; y <= CEL.y1; y += 0.05) {
      if (!router.free(x, y, RD + 0.1) || walls.some((o) => rd(x, y, o) < 0.5) || things.some((o) => rd(x, y, o) < 0.3) || x > STAIR.x0 - 0.5) continue;
      const d = Math.hypot(x - want[0], y - want[1]); if (d < bd) { bd = d; best = [r2(x), r2(y)]; }
    }
    return best || snap(want[0], want[1], 0, RD);
  };
  const k = c.extras.keg, tasks = {}, sw = {};
  tasks.cellar = { kind: "sit", spot: [k.x, k.y], mir: false, z: k.top, after: "keg", dog: rest([-5.9, 4.6]) };
  { const t = c.targets.cellar; let best = null;
    for (let r = 0.45; r < 1.4 && !best; r += 0.05) for (let a = 0; a < 24 && !best; a++) { const px = t.pos[0] + Math.cos((a / 24) * 6.2832) * r, py = t.pos[1] + Math.sin((a / 24) * 6.2832) * r; if (router.free(px, py, RG + 0.04) && inCel(px, py) && px < STAIR.x0 - 0.45) best = [r2(px), r2(py)]; }
    const spot = best || snap(t.pos[0], t.pos[1], 0.5), rp = reachPoses(c.view, S, spot, t.pos, t.kind, t.e);
    sw.cellar = { spot, mir: rp.mir, svg: rp.svg, reach: Math.round(rp.reach) }; }
  let jar; { const j = c.extras.jar.at, spot = snap(j[0] + 0.85, j[1] - 0.1, 0.0), rp = reachPoses(c.view, S, spot, j, "mid", 195); jar = { spot, mir: rp.mir, svg: rp.svg, reach: Math.round(rp.reach) }; }
  return { tasks, sw, jar, top: TOP, obstacles: grown.map((o) => ({ id: o.id, x0: r2(o.x0), y0: r2(o.y0), x1: r2(o.x1), y1: r2(o.y1) })) };
}
