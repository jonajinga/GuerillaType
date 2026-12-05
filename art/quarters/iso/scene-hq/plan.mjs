/* What the gorilla and the dog do in each room, worked out for one view: where each stands, which pose, and the
   reach poses for the switches. Everything here is world coordinates, so the page and check.mjs read the same plan. */
import { makeRouter } from "./route.mjs";
import { ROOMS, DOORS, ROOM_IDS, roomAt, r2, BODY } from "./hq-lib.mjs";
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
  const seat = h.seat, tasks = {}, sw = {};
  const bed = h.extras.bed, chair = h.extras.chair, bench = rect("workbench");
  tasks.main = { kind: "type", hold: ["desk"], spot: [r2(seat.x), r2(seat.y)], mir: seat.mir, after: "stool", dog: h.extras.dogBed.map(r2), dogZ: 0.22, dogLie: true };
  tasks.bunk = { kind: "sleep", spot: [r2(bed.x0 + bed.w / 2), r2(bed.y0 + bed.d / 2)], mir: false, after: "bed", dog: snap(-2.2, 2.3, "bunk", 0, RD) };
  tasks.study = { kind: "read", spot: [r2(chair.x), r2(chair.y)], mir: false, after: "armchair", dog: snap(-5.5, 1.8, "study", 0, RD) };
  { const bx = (bench.x0 + bench.x1) / 2 + 0.5, spot = snap(bx, bench.y0 - 0.45, "workshop"), target = [spot[0], bench.y0 + 0.12, TABLE_TOP];
    const b = benchPoses(h.view, S, spot, target);
    tasks.workshop = { kind: "bench", spot, mir: b.mir, svg: b.svg, dog: snap(-5.0, 5.3, "workshop", 0.6, RD), reach: Math.round(b.reach) }; }
  { const spot = snap(1.0, 5.3, "hall"), cs = rect("case-a"), cx = (cs.x0 + cs.x1) / 2, cy = (cs.y0 + cs.y1) / 2;
    const gx = h.pj(spot[0], spot[1], 0)[0], tx = h.pj(cx, cy, 1)[0];
    tasks.hall = { kind: "look", spot, mir: gx > tx, dog: snap(2.4, 5.2, "hall", 0.5, RD) }; }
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
  return { tasks, sw, obstacles: h.nav.obstacles.map((o) => ({ id: o.id, x0: r2(o.x0), y0: r2(o.y0), x1: r2(o.x1), y1: r2(o.y1) })) };
}
