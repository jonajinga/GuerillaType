/* What the gorilla does in the yard, worked out once (the yard is drawn from one view): the router over the yard's own
   obstacles (route.mjs, the same code the page runs), where the gorilla stands for each job in it and the reach poses that
   need a spot (the porch switch, the flag's rope, the feeder to look at). Everything is world coordinates; the poses are
   made at the room's scale (S) and the page scales them to the yard's drawing. */
import { makeRouter } from "./route.mjs";
import { BODY, proj, unproj, r2 } from "./hq-lib.mjs";
import { reachPoses } from "./figures-hq.mjs";

export function planYard(out, S) {
  const nav = out.nav, router = makeRouter({ rooms: nav.rooms, doors: [], obstacles: nav.obstacles }), RG = BODY.gorilla, pj = proj(0, S);
  const free = (x, y) => router.free(x, y, RG + 0.04);
  const ring = (pos, r0, r1, ok = () => true) => { for (let r = r0; r < r1; r += 0.05) for (let a = 0; a < 36; a++) { const x = pos[0] + Math.cos((a / 36) * 6.2832) * r, y = pos[1] + Math.sin((a / 36) * 6.2832) * r; if (free(x, y) && ok(x, y)) return [r2(x), r2(y)]; } return null; };
  const reach = (spot, pos, e = 195) => { const rp = reachPoses(0, S, spot, pos, "mid", e); return { spot, mir: rp.mir, svg: rp.svg, reach: Math.round(rp.reach), pos: pos.map(r2) }; };
  const plan = { door: nav.door, router: null };
  // the porch switch: on the wall north of the door, reached from the porch side
  const sw = out.porchSwitch;
  plan.porch = reach(ring([sw.x, sw.y, 1.3], 0.55, 1.4, (x) => x > sw.x + 0.4), [sw.x + 0.04, sw.y, sw.z]);
  // the flag's rope: on the pole at the height of the gorilla's chest, reached from the west
  const fp = out.pole;
  plan.flag = reach(ring([fp.x - 0.7, fp.y], 0, 0.9, (x) => x < fp.x - 0.4), [fp.x - 0.06, fp.y, 1.25]);
  // the garden: the gorilla stands left of the bed's middle (on the screen) with the can's rose over the soil
  const gb = out.garden.bb, land = [(gb[0] + gb[3]) / 2 - 0.1, (gb[1] + gb[4]) / 2], L = pj(land[0], land[1], 0.3);
  // stand in front of the bed (nearer the camera, so the can in the hand shows over the soil), a little to the screen-left of the bed's middle
  let spot = null, side = -1, bestD = 1e9;
  for (let x = 6.2; x <= 8.8; x += 0.1) for (let y = 5.2; y <= 5.9; y += 0.1) { if (!free(x, y)) continue; const p = pj(x, y, 0), d = Math.abs(p[0] - (L[0] - 26)); if (d < bestD) { bestD = d; spot = [r2(x), r2(y)]; } }
  plan.garden = { spot, mir: side > 0, land: land.map(r2) };
  // the feeder: stand west of it and watch
  const fd = out.feeder; plan.feeder = { spot: ring([fd.x - 0.9, fd.y + 0.3], 0, 0.8), at: [fd.x, fd.y, fd.z] };
  plan.arrive = ring([nav.door[0] + 0.9, nav.door[1] + 0.1], 0, 0.8) || [r2(nav.door[0] + 0.9), r2(nav.door[1])];
  plan.obstacles = nav.obstacles.map((o) => ({ id: o.id, x0: r2(o.x0), y0: r2(o.y0), x1: r2(o.x1), y1: r2(o.y1) }));
  plan.rooms = nav.rooms;
  plan.router = undefined; plan.__router = router;
  return plan;
}
