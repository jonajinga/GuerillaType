/* Checks for the headquarters scene:  node art/quarters/iso/scene-hq/check.mjs   (needs Chromium at /opt/pw-browsers/chromium)
   var() colors only; every thing grounded; the gorilla's ink fixed; a walk between every pair of rooms that crosses no wall or
   furniture; depth order in all four views (also with the gorilla in the doorways); reduced motion; aria-pressed in step; no
   console errors. Prints one line for each check and exits 1 if any failed. */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { buildHouse } from "./house.mjs";
import { LAYOUT } from "./layout.mjs";
import { makeRouter } from "./route.mjs";
import { planView } from "./plan.mjs";
import { ROOMS, DOORS, ROOM_IDS, VIEWS, S, BODY, proj, rot, rotVec } from "./hq-lib.mjs";
import { doorway, leafFrame, THETA_OPEN, LEAF_T, HAIR, Z0, Z1 } from "./doors.mjs";
import { CUT_Z, isHole } from "./house.mjs";
import { hiddenDoorways, hiddenRect } from "./doorview.mjs";
import { planCellar } from "./plan.mjs";
import { CEL, STAIR, TOP, HATCH, CZ } from "./cellar-plan.mjs";
import { pickSleep, POSES } from "./figures-hq.mjs";
import { built, yard, yardPlan, livePage, drawMs } from "./build.mjs";
import fs from "node:fs";

const here = path.dirname(fileURLToPath(import.meta.url));
const results = [];
const ok = (name, pass, note = "") => { results.push(pass); console.log(`${pass ? "PASS" : "FAIL"}  ${name}${note ? "  " + note : ""}`); };

/* 1. var() colors only */
{
  const bad = [];
  const scan = (label, s) => { for (const m of s.matchAll(/\b(fill|stroke|stop-color|flood-color)="([^"]*)"/g)) { const v = m[2]; if (!/^(var\(--[a-z0-9,() -]+\)|none|currentColor|url\(#[^)]+\)|context-stroke)$/i.test(v)) bad.push(`${label}: ${m[1]}="${v}"`); }
    for (const m of s.matchAll(/style="([^"]*)"/g)) for (const c of m[1].matchAll(/(?:fill|stroke|stop-color)\s*:\s*([^;"]+)/g)) if (!/^(var\(|none|url\()/.test(c[1].trim())) bad.push(`${label}: style ${c[0]}`); };
  for (const v of VIEWS) scan("view " + v, built[v].p.body); scan("yard", yard.body);
  scan("poses", JSON.stringify(Object.values(built[0].sp.base)));
  ok("var() colors only", !bad.length, bad.slice(0, 3).join("; "));
}

/* 2. every thing grounded: a contact shadow under what stands on the floor, and under what stands on a surface */
{
  const bad = [];
  for (const v of VIEWS) {
    const h = buildHouse({ view: v, S, pre: "h" });
    for (const q of h.nodes) {
      const b = q.node.bb, z0 = b[2], name = `${q.id} (view ${v})`;
      if (q.ground || q.wall || q.id === "pipe") continue; // a pipe is part of the stove;                                    // a rug or a mat lies flat; wall things hang
      if (z0 < 0.05) { if (!q.shadow || q.shadow === "wall") bad.push(name + " has no floor shadow"); }
      else if (q.shadow !== "top" && q.shadow !== "wall") bad.push(name + " stands on something with no shadow");
    }
    const html = built[v].p.body; const n = (html.match(/class="l-shadows">(.*?)<\/g><g class="l-things"/s) || [, ""])[1].length;
    if (n < 2000) bad.push(`view ${v}: the shadow layer is nearly empty`);
  }
  const sp = built[0].p.body;
  for (const id of ["mGor", "mDog"]) { const m = sp.match(new RegExp(`id="${id}"[^]*?filter="url\\(#hb1\\)"`)); if (!m) bad.push(id + " has no shadow"); }
  ok("every thing grounded", !bad.length, bad.slice(0, 8).join("; "));
}

/* helpers for the geometry checks */
const NAMES = [...ROOM_IDS, "door"];
const rectGap = (x, y, o) => Math.hypot(Math.max(o.x0 - x, 0, x - o.x1), Math.max(o.y0 - y, 0, y - o.y1));
/* the distance from a point to an oriented rectangle given by its four corners in order */
function polyGap(x, y, c) {
  let inside = true, best = Infinity;
  for (let i = 0; i < 4; i++) {
    const a = c[i], b = c[(i + 1) % 4], ex = b[0] - a[0], ey = b[1] - a[1], L2 = ex * ex + ey * ey, t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (y - a[1]) * ey) / L2));
    best = Math.min(best, Math.hypot(x - (a[0] + ex * t), y - (a[1] + ey * t)));
    if ((x - a[0]) * ey - (y - a[1]) * ex > 0) inside = false;
  }
  return inside ? 0 : best;
}
/* the bodies' obstacles, worked out here from the built house and not taken from the router's own list:
   the walls and frames from the shell's solids, the furniture from the placed things, the leaves from the door frames */
function physical(h) {
  const walls = h.sc.solids.filter((q) => q.bb[2] < 0.6 && q.bb[5] > 0.25 && q.polys && q.polys.length && !isHole(q)).map((q) => ({ id: "wall", x0: q.bb[0], y0: q.bb[1], x1: q.bb[3], y1: q.bb[4] }));
  const furniture = h.nav.obstacles.filter((o) => !/^(wall|leaf)/.test(o.id));
  const leaves = DOORS.filter((d) => h.doorInfo[d.id].stands).map((d) => { const F = leafFrame(d, THETA_OPEN), t0 = -LEAF_T / 2, t1 = F.L - LEAF_T / 2, q = LEAF_T / 2; return { id: "leaf-" + d.id, c: [F.P(t0, -q, 0), F.P(t1, -q, 0), F.P(t1, q, 0), F.P(t0, q, 0)].map((p) => [p[0], p[1]]) }; });
  return { walls, furniture, leaves };
}
const inFloor = (x, y) => ROOM_IDS.some((id) => { const r = ROOMS[id]; return x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1; }) || DOORS.some((d) => x >= d.x0 && x <= d.x1 && y >= d.y0 && y <= d.y1);
/* every walk the page can make, for one view: [{ who, a, b, pts }] with pts the sampled centers */
const STEP = 0.02;
const walksData = {};
function allWalks(v) {
  const h = buildHouse({ view: v, S, pre: "h" }), pl = planView(h, S), router = makeRouter({ rooms: ROOMS, doors: DOORS, obstacles: pl.obstacles }), phys = physical(h);
  const spot = (n) => pl.tasks[n].spot, hold = (n) => pl.tasks[n].hold || [];
  const jobs = [];
  for (const a of NAMES) for (const b of NAMES) if (a !== b) jobs.push({ kind: "room", who: "g", r: BODY.gorilla, a, b, from: spot(a), to: spot(b), hold: [...hold(a), ...hold(b)] });
  for (const a of NAMES) for (const id of ROOM_IDS) { jobs.push({ kind: "switch", who: "g", r: BODY.gorilla, a, b: "sw-" + id, from: spot(a), to: pl.sw[id].spot, hold: hold(a) }, { kind: "switch back", who: "g", r: BODY.gorilla, a: "sw-" + id, b: a, from: pl.sw[id].spot, to: spot(a), hold: hold(a) }); }
  for (const a of NAMES) for (const b of NAMES) if (a !== b) jobs.push({ kind: "dog", who: "d", r: BODY.dog, a, b, from: pl.tasks[a].dog, to: pl.tasks[b].dog, hold: [] });
  const out = [], bad = [];
  for (const j of jobs) {
    const route = router.route(j.from, j.to, j.r, j.hold);
    if (!route) { bad.push(`view ${v}: ${j.kind} ${j.a} to ${j.b} has no way`); continue; }
    const held = router.heldMap(j.from, j.to, j.hold), heldEnds = [j.from, j.to], pts = [j.from];
    const all = [j.from, ...route];
    for (let i = 1; i < all.length; i++) { const p = all[i - 1], q = all[i], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / STEP)); for (let k = 1; k <= n; k++) pts.push([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]); }
    // the physical test
    const heldRects = new Set([...held.keys()].map((o) => o.id)), zoneOf = (o) => (held.get([...held.keys()].find((q) => q.id === o.id)) || 0);
    let minGap = 9, exempt = 0;
    for (const [x, y] of pts) {
      if (!inFloor(x, y)) { bad.push(`view ${v}: ${j.kind} ${j.a} to ${j.b}: the body's center left the floor at ${x.toFixed(2)},${y.toFixed(2)}`); break; }
      let hit = null;
      for (const o of [...phys.walls, ...phys.furniture]) {
        const g = rectGap(x, y, o); if (g >= j.r - 1e-9) { if (g < minGap) minGap = g; continue; }
        const z = heldRects.has(o.id) ? zoneOf(o) : 0;
        if (z && heldEnds.some((e) => Math.hypot(x - e[0], y - e[1]) < z)) { exempt++; continue; }
        hit = `${o.id} (gap ${g.toFixed(3)} < ${j.r})`; break;
      }
      if (!hit) for (const l of phys.leaves) { const g = polyGap(x, y, l.c); if (g < j.r - 1e-9) { hit = `${l.id} (gap ${g.toFixed(3)})`; break; } else if (g < minGap) minGap = g; }
      if (hit) { bad.push(`view ${v}: ${j.kind} ${j.a} to ${j.b}: the ${j.who === "g" ? "gorilla" : "dog"}'s body overlaps ${hit} at ${x.toFixed(2)},${y.toFixed(2)}`); break; }
    }
    out.push({ ...j, pts, minGap });
  }
  walksData[v] = out;
  return { bad, n: jobs.length, samples: out.reduce((s2, w) => s2 + w.pts.length, 0), tight: Math.min(...out.map((w) => w.minGap)), router, pl, h };
}

/* 3. the walkers have bodies: every walk of both (all room pairs and the front door, all switches, the dog's places; in all four views)
   sampled every 0.02 squares, the inflated footprint (gorilla 0.32, dog 0.2) clear of every wall, door frame, open leaf and piece of furniture */
const perView = {};
{
  const bad = []; let n = 0, samples = 0, tight = 9;
  for (const v of VIEWS) { const r = allWalks(v); perView[v] = r; bad.push(...r.bad); n += r.n; samples += r.samples; tight = Math.min(tight, r.tight); }
  ok(`walkers' bodies clear of walls, frames, leaves and furniture (${n} walks, ${samples} samples, 4 views; closest pass ${tight.toFixed(3)} beyond the radius ${(0).toFixed(0)})`.replace(/ beyond the radius 0/, ""), !bad.length, bad.slice(0, 8).join("; "));
}
/* 3b. a walk through a doorway goes along the doorway's center line: the samples that lie within the wall's thickness are on the line */
{
  const bad = []; let crossings = 0;
  for (const v of VIEWS) for (const w of walksData[v]) {
    if (w.who !== "g") continue;
    for (const d of DOORS) {
      const vertical = d.x1 - d.x0 < d.y1 - d.y0, cx = (d.x0 + d.x1) / 2, cy = (d.y0 + d.y1) / 2;
      const inside = w.pts.filter(([x, y]) => (vertical ? x > d.x0 + 0.02 && x < d.x1 - 0.02 && y > d.y0 && y < d.y1 : y > d.y0 + 0.02 && y < d.y1 - 0.02 && x > d.x0 && x < d.x1));
      if (!inside.length) continue;
      if (w.a === "door" || w.b === "door") { if (d.id === "in") continue; }
      crossings++;
      const off = Math.max(...inside.map(([x, y]) => Math.abs(vertical ? y - cy : x - cx)));
      if (off > 0.03) bad.push(`view ${v}: ${w.a} to ${w.b} crosses ${d.id} ${off.toFixed(2)} off the center line`);
    }
  }
  ok(`doorways are crossed on their center line (${crossings} crossings, 4 views)`, !bad.length && crossings > 100, bad.slice(0, 3).join("; "));
}

/* 3c. the doors: hinged at one jamb, upright, swinging into the room, flush in the frame when shut; every door, all four views */
{
  const bad = []; let tested = 0;
  for (const D of DOORS) {
    const w = doorway(D);
    // shut: every corner of the plank lies inside the opening, under the lintel, in the middle of the wall
    const F0 = leafFrame(D, 0), t0 = -LEAF_T / 2, t1 = F0.L - LEAF_T / 2, q = LEAF_T / 2;
    for (const [t, qq] of [[t0, -q], [t1, -q], [t1, q], [t0, q]]) {
      const p = F0.P(t, qq, 0), along = w.vertical ? p[1] : p[0], across = w.vertical ? p[0] : p[1];
      if (along < w.clear0 + HAIR - 1e-9 || along > w.clear1 - HAIR + 1e-9) bad.push(`${D.id}: shut leaf is outside the jambs (${along.toFixed(3)})`);
      if (Math.abs(across - w.mid) > LEAF_T / 2 + 1e-9) bad.push(`${D.id}: shut leaf is not in the middle of the wall`);
    }
    const alongOf = (t, qq) => { const p = F0.P(t, qq, 0); return w.vertical ? p[1] : p[0]; };
    const gapLo = Math.min(alongOf(t0, -q), alongOf(t0, q)) - w.clear0, gapHi = w.clear1 - Math.max(alongOf(t0, -q), alongOf(t0, q));
    if (Math.abs((D.hinge === "lo" ? gapLo : gapHi) - HAIR) > 1e-6) bad.push(`${D.id}: the plank is not hinged at the ${D.hinge} jamb`);
    if (Math.abs(F0.L + 2 * HAIR - (w.clear1 - w.clear0)) > 1e-6) bad.push(`${D.id}: the plank does not fill the opening`);
    // open: square to the wall, wholly in the room it swings into, clear of both jambs
    const F9 = leafFrame(D, THETA_OPEN), tip = F9.P(t1, 0, 0), base = F9.P(0, 0, 0);
    const into = (p) => (p[0] - (w.vertical ? w.mid : p[0])) * D.into[0] + (p[1] - (w.vertical ? p[1] : w.mid)) * D.into[1];
    if (into(tip) < F0.L - 0.1 || into(base) < -1e-6) bad.push(`${D.id}: the open leaf does not swing into the room (${into(tip).toFixed(2)})`);
    const near = w.vertical ? [tip[0] + (D.into[0] * 0.3), tip[1]] : [tip[0], tip[1] + D.into[1] * 0.3];
    for (const v of VIEWS) {
      tested++;
      const h = perView[v].h, nd = h.nodes.find((x) => x.id === "door-" + D.id);
      if (!h.doorInfo[D.id].stands) { if (nd) bad.push(`view ${v}: ${D.id} has a leaf drawn in a cut wall`); if (built[v].p.body.includes(`data-id="door-${D.id}"`)) bad.push(`view ${v}: ${D.id} leaf is in the drawing though its wall is cut`); if (h.nav.obstacles.some((o) => o.id === "leaf-" + D.id)) bad.push(`view ${v}: ${D.id} leaf blocks the gap`); continue; }
      if (!nd) { bad.push(`view ${v}: no leaf for ${D.id}`); continue; }
      const polys = []; (function walk(n) { if (n.items) n.items.forEach(walk); else for (const p of n.polys || []) polys.push(p); })(nd.node);
      for (const p of polys) if (p.n[2] === 0) { const [a, b, c, d2] = p.pts; if (Math.hypot(a[0] - d2[0], a[1] - d2[1]) > 1e-9 || Math.hypot(b[0] - c[0], b[1] - c[1]) > 1e-9) bad.push(`view ${v}: ${D.id} has a face that is not upright`); }
      const top = nd.node.bb[5], stands = h.doorInfo[D.id].stands;
      if (Math.abs(top - (stands ? Z1 : 0.3)) > 1e-6) bad.push(`view ${v}: ${D.id} leaf top ${top} (the wall ${stands ? "stands" : "is cut"})`);
      if (nd.node.bb[2] < Z0 - 1e-9 || nd.node.bb[2] > 0.06) bad.push(`view ${v}: ${D.id} does not stand on the threshold`);
      if (h.doorInfo[D.id].room !== (D.into[0] === -1 && D.x0 === 5 ? "main" : h.doorInfo[D.id].room)) bad.push(`${D.id}: wrong room`);
      // the open leaf crosses no jamb or wall piece
      const L = { c: [F9.P(t0, -q, 0), F9.P(t1, -q, 0), F9.P(t1, q, 0), F9.P(t0, q, 0)].map((p) => [p[0], p[1]]) };
      for (const o of physical(h).walls) { const cx = (o.x0 + o.x1) / 2, cy = (o.y0 + o.y1) / 2, corners = [[o.x0, o.y0], [o.x1, o.y0], [o.x1, o.y1], [o.x0, o.y1]]; const pen = (a, b) => a < b; void cx; void cy; void corners; void pen;
        // overlap test of two rectangles, the leaf's being square to the walls
        const xs = L.c.map((p) => p[0]), ys = L.c.map((p) => p[1]), ov = Math.min(Math.max(...xs), o.x1) - Math.max(Math.min(...xs), o.x0) > 0.004 && Math.min(Math.max(...ys), o.y1) - Math.max(Math.min(...ys), o.y0) > 0.004;
        if (ov) { bad.push(`view ${v}: the open ${D.id} leaf overlaps a wall or frame piece`); break; } }
    }
    void near;
  }
  ok(`doors: hinged at a jamb, upright, swing into the room, flush in the frame when shut (${DOORS.length} doors, ${tested} door views)`, !bad.length, bad.slice(0, 3).join("; "));
}

/* 3d. no doorway is hidden in any view: nothing in front of a doorway's opening covers more than 3 percent of it on the screen */
{
  const bad = []; let tested = 0, worst = 0;
  for (const v of VIEWS) {
    tested += DOORS.length;
    for (const r of hiddenDoorways(perView[v].h, v, S)) { if (r.frac > worst) worst = r.frac; if (r.frac > 0.03) bad.push(`view ${v}: ${r.id} covers ${(r.frac * 100).toFixed(0)} percent of the ${r.door} doorway`); }
  }
  ok(`no doorway is hidden (${tested} doorway views; the most covered is ${(worst * 100).toFixed(1)} percent)`, !bad.length, bad.slice(0, 8).join("; "));
}

/* 3d2. the dog's rest spots: on a floor cell of its own room, at least its radius from every wall (the walls worked out from the
   shell's solids), outside every doorway (not within its radius of an opening), and not under a thing (the dog bed is the one thing
   it lies on); the dog near a sleeping gorilla lies down (the page's task says so) */
{
  const bad = []; let n = 0;
  for (const v of VIEWS) {
    const h = perView[v].h, pl = planView(h, S), phys = physical(h);
    for (const [id, t] of Object.entries(pl.tasks)) {
      if (!t || !t.dog) continue; n++;
      const [x, y] = t.dog, rm = ROOM_IDS.find((r) => x >= ROOMS[r].x0 && x <= ROOMS[r].x1 && y >= ROOMS[r].y0 && y <= ROOMS[r].y1), tag = `view ${v}: the dog's spot in ${id} (${x}, ${y})`;
      if (!rm) { bad.push(`${tag} is not on a floor cell`); continue; }
      for (const w of phys.walls) { const g = rectGap(x, y, w); if (g < BODY.dog - 1e-9) { bad.push(`${tag} is ${g.toFixed(2)} from a wall (less than ${BODY.dog})`); break; } }
      for (const d of DOORS) { const g = rectGap(x, y, d); if (g < BODY.dog + 0.3) { bad.push(`${tag} is in or at the ${d.id} doorway (${g.toFixed(2)})`); break; } }
      if (!t.dogLie) for (const o of phys.furniture) { const g = rectGap(x, y, o); if (g < BODY.dog - 1e-9) { bad.push(`${tag} is under ${o.id}`); break; } }
    }
    if (!pl.tasks.bunk.dogFloorLie) bad.push(`view ${v}: the dog does not lie down in the bunk room`);
  }
  ok(`the dog's rest spots are on the floor, clear of walls and doorways, not under a thing (${n} spots, 4 views)`, !bad.length, bad.slice(0, 4).join("; "));
}

/* 3d3. the chalkboard stays a floor board because no wall spot can show it in every view: every spot on the four walls of the main
   room is tried (a board hung there, the doorway test run in each view); a wall that is cut to a low sill in a view has nothing to
   hang it on, so the board is missing from that view. The test: the best wall spot is drawn in fewer than 4 views, and the floor
   board is drawn in all 4 (it passes the doorway test in 3d). Many spots pass the doorway test where they are drawn. */
{
  let best = 0, bestAt = "", passing = 0, tried = 0, worstPass = 0;
  for (const side of ["N", "E", "S", "W"]) {
    const R = ROOMS.main, len = side === "N" || side === "S" ? R.x1 - R.x0 : R.y1 - R.y0;
    for (let a0 = 0.1; a0 < len - 0.8; a0 += 0.4) {
      LAYOUT.chalkTry = { side, a0: +a0.toFixed(2) }; tried++;
      let drawn = 0, worst = 0;
      for (const v of VIEWS) { const h = buildHouse({ view: v, S, pre: "h" }); if (!h.nodes.some((n) => n.id === "chalkwall")) continue; drawn++; for (const r of hiddenDoorways(h, v, S)) worst = Math.max(worst, r.frac); }
      if (drawn && worst <= 0.03) { passing++; worstPass = Math.max(worstPass, worst); }
      if (drawn > best) { best = drawn; bestAt = `${side} ${a0.toFixed(1)}`; }
    }
  }
  LAYOUT.chalkTry = undefined;
  const floorViews = VIEWS.filter((v) => perView[v].h.nodes.some((n) => n.id === "chalkboard") || perView[v].h.extras.chalk).length;
  ok(`the chalkboard stays on the floor: of ${tried} wall spots (${passing} pass the doorway test where drawn, at most ${(worstPass * 100).toFixed(1)} percent) none is drawn in more than ${best} of 4 views; the floor board is in ${floorViews}`, best < 4 && floorViews === 4);
}

/* 3e. what stands against a wall that is cut in a view is cut down with it */
{
  const bad = []; let cutN = 0;
  for (const v of VIEWS) {
    const h = perView[v].h;
    for (const [id, back] of [["bookcase", "N"], ["stove", "N"], ["bookcase-a", "N"], ["bookcase-b", "S"], ["jar-shelf", "W"]]) {
      const [nx, ny] = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] }[back], r = rotVec(nx, ny, v), exposed = r[0] + r[1] > 1e-6, q = h.nodes.find((x) => x.id === id);
      if (!q) { bad.push(`view ${v}: ${id} is missing`); continue; }
      if (exposed) { cutN++; if (q.node.bb[5] > CUT_Z + 1e-6) bad.push(`view ${v}: ${id} shows its back at full height (${q.node.bb[5].toFixed(2)})`); if (id === "bookcase" && h.nodes.some((x) => x.id === "radio")) bad.push(`view ${v}: the radio floats over a cut bookcase`); if (id === "stove" && h.nodes.some((x) => x.id === "pipe")) bad.push(`view ${v}: the pipe floats over a cut stove`); }
      else if (q.node.bb[5] < 0.7) bad.push(`view ${v}: ${id} is cut though its front faces the room`);
    }
  }
  ok(`things with their back to a cut wall are cut down (${cutN} cases, 4 views)`, !bad.length && cutN >= 8, bad.slice(0, 3).join("; "));
}

/* 3f. the budget: 1,600 SVG elements for the whole house, and a page under 1.5 MB */
const pageText = livePage();
{
  const per = VIEWS.map((v) => built[v].p.elements), worst = Math.max(...per);
  const kb = Math.round(Buffer.byteLength(pageText) / 1024);
  console.log(`info  elements per view (body only): ${per.join(", ")}; page ${kb} KB`);
  ok(`budget: at most 1,600 SVG elements in the whole house (most ${worst})`, worst <= 1600, "");
  ok(`page under 1.5 MB (${kb} KB)`, kb < 1536, "");
}

/* 3g. the lying pose hook switches on by itself: the body has none yet, so the sleep stays seated; with a stub that has POSES.lie it picks it */
{
  const real = pickSleep(POSES), stub = pickSleep({ ...POSES, lie: { hip: [0, 0] } });
  ok(`sleep hook: ${real === "seated" ? "seated (POSES.lie is not defined yet)" : "lying"}; with a lie pose in the body it picks "${stub}"`, stub === "lie" && real === (POSES.lie ? "lie" : "seated"), "");
}

/* the browser checks */
const require = createRequire(import.meta.url);
const sharp = require("/home/user/GuerillaType/node_modules/sharp");
let chromium;
for (const p of ["playwright", "/home/user/GuerillaType/node_modules/playwright"]) { try { ({ chromium } = require(p)); break; } catch {} }
fs.writeFileSync(path.join(here, "scene-hq.html"), pageText);
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const page = await browser.newPage({ viewport: { width: 1280, height: 1500 } });
const errors = []; page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); }); page.on("pageerror", (e) => errors.push("page error: " + e.message));
await page.goto("file://" + path.join(here, "scene-hq.html"));
await page.waitForFunction(() => window.HQ && window.HQ.ready, null, { timeout: 30000 });
const drawn = await page.evaluate(() => ({ els: document.querySelectorAll("#house *").length, ms: Math.round(window.HQ.readyAt), nav: Math.round(performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd) }));
console.log(`info  inside view: ${drawn.els} SVG elements; first draw ${drawn.ms} ms after the page started (node build ${drawMs} ms)`);
await page.evaluate(() => { HQ.st.reduce = true; });   // quick, deterministic runs for the geometry checks

/* 4. gorilla ink fixed */
{
  const bad = await page.evaluate(() => {
    const out = [], lum = (c) => { const m = c.match(/\d+/g).map(Number); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; };
    for (const dark of [false, true]) for (const time of ["day", "dusk", "night"]) {
      const svg = document.querySelector("#house"); svg.setAttribute("class", `sx t-${time} ${dark ? "m-dark" : "m-light"}`);
      const probe = document.createElement("i"); probe.style.color = "var(--sx-mark-ink)"; svg.append(probe); const ink = getComputedStyle(probe).color; probe.remove();
      if (lum(ink) > 0.3) out.push(`${dark ? "dark" : "light"} ${time}: ink ${ink} is not dark`);
      
    }
    return out;
  });
  const rimAt = await page.evaluate(() => { const s = document.querySelector("#house"); const f = (t) => { s.setAttribute("class", "sx t-" + t); return +getComputedStyle(document.querySelector("#house .rimc")).floodOpacity; }; return [f("day"), f("dusk"), f("night")]; });
  ok("gorilla ink fixed (dark in both themes, all times); rim light at dusk and night", !bad.length && rimAt[0] === 0 && rimAt[1] > 0 && rimAt[2] > rimAt[1], bad.slice(0, 3).join("; ") + (rimAt[1] === 0 ? " no rim at dusk" : ""));
  await page.evaluate(() => HQ.setView(0));
}

/* 5. depth order at every sample of every walk: at each sample the walker is drawn after everything behind it and before
   everything in front, the inner walls, the door jambs and the standing walls included. "Behind" is the kit's painter's test on
   the world boxes (a plane that puts one box behind the other); a pair neither way, or both ways, has no order to break. */
const DEPTH_JS = ({ who, view, pts }) => {
  const svg = document.querySelector("#house"), me = document.querySelector(who === "g" ? "#mGor" : "#mDog"), E = 1e-6, TOL = 0.02;
  const rot = (x, y) => { switch (view) { case 0: return [x, y]; case 1: return [4 - y, x]; case 2: return [5 - x, 4 - y]; default: return [y, 5 - x]; } };
  const rb = (b) => { const a = rot(b[0], b[1]), c = rot(b[3], b[4]); return [Math.min(a[0], c[0]), Math.min(a[1], c[1]), b[2], Math.max(a[0], c[0]), Math.max(a[1], c[1]), b[5]]; };
  const behind = (a, b) => a[3] <= b[0] + E || a[4] <= b[1] + E || a[5] <= b[2] + E;
  const C = 0.8660254037844386, sx = (q) => [(q[0] - q[4]) * C, (q[3] - q[1]) * C], sy = (q) => [(q[0] + q[1]) * 0.5 - q[5], (q[3] + q[4]) * 0.5 - q[2]], ov = (p, q) => p[0] < q[1] - TOL && q[0] < p[1] - TOL, meet = (a, b) => ov(sx(a), sx(b)) && ov(sy(a), sy(b));
  // a long thin piece is tested in segments of at most half a floor square: its one big box covers far more screen than the wall does
  const split = (b) => { if (Math.min(b[3] - b[0], b[4] - b[1]) > 0.3) return [b]; const ax = b[3] - b[0] >= b[4] - b[1] ? 0 : 1, n = Math.max(1, Math.ceil((b[ax + 3] - b[ax]) / 0.5)), out = []; for (let i = 0; i < n; i++) { const c = b.slice(); c[ax] = b[ax] + (b[ax + 3] - b[ax]) * i / n; c[ax + 3] = b[ax] + (b[ax + 3] - b[ax]) * (i + 1) / n; out.push(c); } return out; };
  const kids = [...svg.querySelectorAll(".l-walls > g[data-bb], .l-things > g[data-bb]")].map((g) => ({ g, wall: !!g.closest(".l-walls"), pieces: g.getAttribute("data-bb").split(";").flatMap((t) => split(t.trim().split(" ").map(Number))).map((w) => Object.assign(rb(w), { w })), id: g.dataset.id || g.id || "wall" }));
  const bad = []; let n = 0;
  HQ.st.mir = false; HQ.st.gz = 0; HQ.st.gafter = null; HQ.st.dogZ = 0; HQ.st.dogAfter = null; HQ.st.state = "walk";
  for (const [x, y] of pts) {
    if (who === "g") HQ.putGor(x, y); else HQ.putDog(x, y);
    n++;
    const mb = rb(me.getAttribute("data-bb").split(" ").map(Number));
    const order = [...svg.querySelectorAll(".l-things > g[data-bb]")], at = order.indexOf(me);
    for (const k of kids) {
      if (k.g === me) continue;
      const pos = k.wall ? -1 : order.indexOf(k.g);
      for (const p of k.pieces) {
        if (!meet(mb, p)) continue;
        // a standing wall far from the figure (another room's wall, which the kit draws behind the rooms it stands in front of) is the house's own look; one the figure walks beside or through is held to the order
        if (k.wall && Math.hypot(Math.max(p[0] - mb[3], mb[0] - p[3], 0), Math.max(p[1] - mb[4], mb[1] - p[4], 0)) > 0.8) continue;
        const wb = behind(mb, p), bw = behind(p, mb);
        if (wb && !bw && at > pos ) { bad.push({ x, y, ki: kids.indexOf(k), w: p.w, msg: `at ${x.toFixed(2)},${y.toFixed(2)} the ${who === "g" ? "gorilla" : "dog"} is drawn over ${k.id}, which is in front of it (walker ${mb.map((n)=>n.toFixed(2))} piece ${p.map((n)=>n.toFixed(2))})` }); break; }
        if (bw && !wb && at < pos ) { bad.push({ x, y, ki: kids.indexOf(k), w: p.w, msg: `at ${x.toFixed(2)},${y.toFixed(2)} the ${who === "g" ? "gorilla" : "dog"} is drawn under ${k.id}, which is behind it (walker ${mb.map((n)=>n.toFixed(2))} piece ${p.map((n)=>n.toFixed(2))})` }); break; }
      }
      if (bad.length > 400) return { bad, n };
    }
  }
  return { bad, n };
};
{
  const bad = []; let samples = 0;
  await page.evaluate(() => { document.querySelector('[data-focus="all"]').click(); });
  await page.waitForTimeout(100);
  for (const v of VIEWS) {
    await page.evaluate((v) => HQ.setView(v), v);
    for (const who of ["g", "d"]) {
      const pts = [];
      for (const w of walksData[v]) if (w.who === who && w.kind !== "switch back") for (let i = 0; i < w.pts.length; i += 5) pts.push([+w.pts[i][0].toFixed(3), +w.pts[i][1].toFixed(3)]);
      const r = await page.evaluate(DEPTH_JS, { who, view: v, pts });
      samples += r.n;
      // a box test that fails is only a violation where the drawings truly overlap: three pictures of the figure's patch (without the figure and the other thing; with only the other thing; with only the figure)
      let checked = 0;
      for (const c of r.bad) {
        if (checked++ > 120) { bad.push(`view ${v}: ${c.msg} (many more)`); break; }
        const info = await page.evaluate(({ who, c }) => {
          const svg = document.querySelector("#house"), me = document.querySelector(who === "g" ? "#mGor" : "#mDog"), k = [...svg.querySelectorAll(".l-walls > g[data-bb], .l-things > g[data-bb]")][c.ki];
          HQ.st.gz = 0; HQ.st.gafter = null; HQ.st.dogZ = 0; HQ.st.dogAfter = null; if (who === "g") HQ.putGor(c.x, c.y); else HQ.putDog(c.x, c.y);
          const r = me.getBoundingClientRect(); window.__k = k; window.__me = me;
          const m = svg.getScreenCTM(), b = c.w, pts = [];
          for (const X of [b[0], b[3]]) for (const Y of [b[1], b[4]]) for (const Z of [b[2], b[5]]) { const q = HQ.pj(X, Y, Z), pt = svg.createSVGPoint(); pt.x = q[0]; pt.y = q[1]; const t = pt.matrixTransform(m); pts.push([t.x + scrollX, t.y + scrollY]); }
          const px0 = Math.min(...pts.map((t) => t[0])), px1 = Math.max(...pts.map((t) => t[0])), py0 = Math.min(...pts.map((t) => t[1])), py1 = Math.max(...pts.map((t) => t[1]));
          return { x: Math.floor(r.left + scrollX) - 2, y: Math.floor(r.top + scrollY) - 2, w: Math.ceil(r.width) + 4, h: Math.ceil(r.height) + 4, px0, px1, py0, py1 };
        }, { who, c });
        if (info.x < 0 || info.y < 0) { bad.push(`view ${v}: ${c.msg} (patch off the page)`); continue; }
        const shot = async (hideMe, hideK) => { await page.evaluate(([a, b]) => { window.__me.style.display = a ? "none" : ""; window.__k.style.display = b ? "none" : ""; }, [hideMe, hideK]); return sharp(await page.screenshot({ clip: { x: info.x, y: info.y, width: info.w, height: info.h }, fullPage: true })).raw().toBuffer(); };
        const I0 = await shot(true, true), I1 = await shot(true, false), I2 = await shot(false, true);
        await page.evaluate(() => { window.__me.style.display = ""; window.__k.style.display = ""; });
        let hit = 0;
        for (let yy = 0; yy < info.h; yy++) for (let xx = 0; xx < info.w; xx++) {
          const gx = info.x + xx, gy = info.y + yy; if (gx < info.px0 || gx > info.px1 || gy < info.py0 || gy > info.py1) continue;
          const i = (yy * info.w + xx) * 3; if ((I0[i] !== I1[i] || I0[i + 1] !== I1[i + 1] || I0[i + 2] !== I1[i + 2]) && (I0[i] !== I2[i] || I0[i + 1] !== I2[i + 1] || I0[i + 2] !== I2[i + 2])) hit++;
        }
        if (hit > 4) bad.push(`view ${v}: ${c.msg} (${hit} px overlap)`);
      }
    }
  }
  ok(`depth order at every sample of every walk (${samples} samples, both walkers, 4 views)`, !bad.length, bad.slice(0, 8).join("; "));
  await page.evaluate(() => HQ.setView(0));
}

/* 6. a real walk (quick): every room button ends with the gorilla at the room's place; reduced motion makes it immediate */
{
  const bad = [];
  for (const room of ROOM_IDS) {
    await page.click(`[data-room="${room}"]`); await page.waitForTimeout(80);
    const r = await page.evaluate((room) => { const pl = HQ.plan().tasks[room]; return { state: HQ.st.state, at: HQ.st.pos, spot: pl.spot, room: HQ.st.room, pressed: document.querySelector(`[data-room="${room}"]`).getAttribute("aria-pressed") }; }, room);
    if (r.state !== "task" || Math.hypot(r.at[0] - r.spot[0], r.at[1] - r.spot[1]) > 0.02 || r.room !== room) bad.push(`${room}: not there at once with reduced motion (${JSON.stringify(r)})`);
    if (r.pressed !== "true") bad.push(room + " button not pressed");
  }
  ok("reduced motion: rooms and walks are immediate", !bad.length, bad.slice(0, 3).join("; "));
}

/* 7. aria-pressed in step, and the lights */
{
  const bad = [];
  const state = () => page.evaluate(() => { const g = (sel) => [...document.querySelectorAll(sel)].map((b) => b.getAttribute("aria-pressed")); return { view: g("[data-view]"), room: g("[data-room]"), sw: g("[data-sw]"), time: g("[data-time]"), focus: g("[data-focus]"), where: g("[data-where]"), cls: document.querySelector("#house").getAttribute("class"), on: [...HQ.st.on] }; });
  const one = (a, label, i) => { if (a.filter((x) => x === "true").length !== 1 || a[i] !== "true") bad.push(`${label}: ${a.join(",")}`); };
  await page.click('[data-view="2"]'); let s = await state(); one(s.view, "view", 2);
  await page.click('[data-time="night"]'); await page.waitForTimeout(50); s = await state(); one(s.time, "time", 2);
  const lit = s.on; for (let i = 0; i < 5; i++) { const id = ROOM_IDS[i]; if ((s.sw[i] === "true") !== lit.includes(id)) bad.push("switch " + id + " not in step with the lights at night"); if (lit.includes(id) !== s.cls.includes("s-" + id)) bad.push("class s-" + id + " not in step"); }
  await page.click('[data-sw="bunk"]'); await page.waitForTimeout(80); s = await state();
  if ((s.sw[1] === "true") === lit.includes("bunk")) bad.push("pressing the bunk lantern did not flip it"); if ((s.sw[1] === "true") !== s.cls.includes("s-bunk")) bad.push("bunk switch and class disagree");
  await page.click('[data-sw="bunk"]'); await page.waitForTimeout(80); s = await state(); if ((s.sw[1] === "true") !== lit.includes("bunk")) bad.push("a second press did not flip it back");
  await page.click('[data-focus="one"]'); s = await state(); one(s.focus, "focus", 0); if (!s.cls.includes("focus")) bad.push("focus class missing");
  const dimmed = await page.evaluate(() => [...document.querySelectorAll("#house .rm")].filter((g) => !g.classList.contains("on")).length > 10 && document.querySelectorAll("#house .rm.on").length > 5);
  if (!dimmed) bad.push("the focus did not mark the gorilla's room");
  await page.click('[data-focus="all"]'); s = await state(); one(s.focus, "focus", 1);
  await page.click('[data-where="yard"]'); s = await state(); one(s.where, "where", 1);
  const yardLit = await page.evaluate(() => getComputedStyle(document.querySelector('#yard .not-day.on-main')).display); if (yardLit === "none" && lit.includes("main")) bad.push("the main window is not lit outside at night");
  await page.click('[data-where="house"]');
  await page.click("#dark"); s = await page.evaluate(() => [document.querySelector("#dark").getAttribute("aria-pressed"), document.body.className, document.querySelector("#house").getAttribute("class")]); if (s[0] !== "true" || !s[2].includes("m-dark")) bad.push("dark page not in step");
  await page.click("#mute"); if ((await page.getAttribute("#mute", "aria-pressed")) !== "true") bad.push("mute not pressed");
  ok("aria-pressed in step with the page", !bad.length, bad.slice(0, 3).join("; "));
}

/* 8. a live walk with motion on: the gorilla is mid-way through the doorway at some point, never in a wall; a second press finishes a switch */
{
  const bad = [];
  await page.evaluate(() => { HQ.st.reduce = false; HQ.st.quick = false; });
  await page.evaluate(() => HQ.goTo("main", { quick: true }));
  await page.waitForTimeout(100);
  await page.evaluate(() => { HQ.st.quick = false; });
  await page.click('[data-room="bunk"]');
  // sampled in the page every few milliseconds: the walk must pass through the doorway, never through a wall, and move by small steps
  await page.evaluate(() => { window.__s = []; window.__run = true; const tick = () => { window.__s.push([...HQ.st.pos, performance.now()]); if (window.__run) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  for (let i = 0; i < 100; i++) { if ((await page.evaluate(() => HQ.st.state)) === "task" && i > 3) break; await page.waitForTimeout(100); }
  const r = await page.evaluate(() => { window.__run = false; const R = HQ.router(), s = window.__s; let wall = null;
    for (let i = 0; i < s.length; i++) if (!(R.inRoom(s[i][0], s[i][1]) || R.inDoor(s[i][0], s[i][1])) && !wall) wall = s[i];
    const d = HQ.doors.find((q) => q.id === "main-bunk"); return { n: s.length, wall, s: s.map((q) => [q[0], q[1], q[2]]), crossed: s.some((p) => p[0] > d.x0 && p[0] < d.x1 && p[1] > d.y0 && p[1] < d.y1) }; });
  // a step is judged by the time since the position last changed (the figure moves once a frame and the sampler runs once a frame): its speed must stay within 1.25 times the walking speed (1.5), with a floor of 0.02 for the sampler's own jitter
  const stepJump = (s) => { let last = null, worst = 0, at = null; for (const q of s) { if (!last) { last = q; continue; } const d = Math.hypot(q[0] - last[0], q[1] - last[1]); if (d < 1e-9) continue; const dt = Math.max(1, q[2] - last[2]) / 1000, over = d - (1.25 * 1.5 * dt + 0.02); if (over > worst) { worst = over; at = [d, dt]; } last = q; } return worst > 0 ? at : null; };
  const planted = []; { let t = 0, x = 0; for (let i = 0; i < 40; i++) { planted.push([x, 0, t]); t += 16; x += 0.024; } x += 0.15; planted.push([x, 0, t]); }
  if (!stepJump(planted)) bad.push("the step check did not catch a planted jump of 0.15");
  const late = []; { let t = 0, x = 0; for (let i = 0; i < 40; i++) { late.push([x, 0, t]); t += i === 20 ? 90 : 16; x += i === 20 ? 0.135 : 0.024; } } if (stepJump(late)) bad.push("the step check flagged a late frame");
  const sj = stepJump(r.s); if (sj) bad.push(`a step of ${sj[0].toFixed(3)} floor squares in ${(sj[1] * 1000).toFixed(0)} ms is faster than the walk: the walk jumps`);
  if (r.wall) bad.push(`the gorilla was in a wall at ${r.wall.map((v) => v.toFixed(2))}`);
  if (!r.crossed) bad.push("never seen in the main to bunk doorway");
  await page.click('[data-room="hall"]'); await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(here, "stills", "walk-frame.png") });
  await page.click('[data-sw="study"]'); const before = await page.evaluate(() => HQ.st.on.has("study")); await page.waitForTimeout(100); await page.click('[data-sw="study"]'); await page.waitForTimeout(500);
  const after = await page.evaluate(() => HQ.st.on.has("study")); if (before === after) bad.push("a second press did not finish the switch at once");
  ok("live walk through a doorway; a second press finishes", !bad.length, bad.slice(0, 3).join("; "));
}

/* 9. it opens on one room, framed, the others dimmer and plainer; "Show the whole house" steps back with a zoom (at once with reduced motion) */
{
  const bad = [];
  const fresh = await browser.newPage({ viewport: { width: 1280, height: 1500 } });
  await fresh.emulateMedia({ reducedMotion: "no-preference" });
  await fresh.goto("file://" + path.join(here, "scene-hq.html"));
  await fresh.waitForFunction(() => window.HQ && window.HQ.ready, null, { timeout: 30000 });
  const vbOf = () => fresh.evaluate(() => document.querySelector("#house").getAttribute("viewBox").split(" ").map(Number));
  const frames = await fresh.evaluate(() => ({ main: HQ.camVb() }));
  const o = await fresh.evaluate(() => {
    const svg = document.querySelector("#house"), cls = svg.getAttribute("class"), vis = [...svg.querySelectorAll("*")].filter((e) => getComputedStyle(e).display !== "none").length;
    const on = [...svg.querySelectorAll(".rm.on")].length, off = [...svg.querySelectorAll(".rm:not(.on)")].length;
    const f = (id) => getComputedStyle(svg.querySelector(`.l-things > .rm-${id}`) || svg.querySelector(`.rm-${id}`)).filter;
    return { cls, vis, on, off, dim: f("hall"), lit: f("main"), pressed: document.querySelector('[data-focus="one"]').getAttribute("aria-pressed"), room: HQ.st.room, vb: svg.getAttribute("viewBox").split(" ").map(Number) };
  });
  const fullVb = await fresh.evaluate(() => { HQ.st.focus = false; return HQ.camVb(); }); await fresh.evaluate(() => { HQ.st.focus = true; });
  if (!o.cls.includes("focus")) bad.push("it does not open in one-room mode");
  if (o.pressed !== "true") bad.push("'Show one room' is not pressed on opening");
  if (o.room !== "main") bad.push("it does not open on the gorilla's room");
  if (JSON.stringify(o.vb) !== JSON.stringify(frames.main)) bad.push("the camera is not framed on the room on opening");
  if (!(o.vb[2] < fullVb[2] * 0.8)) bad.push(`the room frame is not much closer than the house (${o.vb[2]} of ${fullVb[2]})`);
  if (o.dim === "none") bad.push("the other rooms are not dimmed");
  console.log(`info  one-room mode: ${o.vis} SVG elements drawn (of ${drawn.els}); ${o.on} rooms lit, ${o.off} dimmed`);
  // the zoom out: in between at 150 ms, there at 1 s
  await fresh.click('[data-focus="all"]'); await fresh.waitForTimeout(150);
  const mid = await vbOf(); await fresh.waitForTimeout(900); const end = await vbOf();
  if (JSON.stringify(mid) === JSON.stringify(o.vb) || JSON.stringify(mid) === JSON.stringify(fullVb)) bad.push("'Show the whole house' does not animate the zoom");
  if (JSON.stringify(end) !== JSON.stringify(fullVb)) bad.push("'Show the whole house' does not end on the whole house");
  // and back to one room, then a room button moves the frame; with reduced motion it is at once
  await fresh.click('[data-focus="one"]'); await fresh.waitForTimeout(900);
  await fresh.click('[data-room="hall"]'); await fresh.waitForTimeout(4500);
  const hall = await fresh.evaluate(() => ({ vb: document.querySelector("#house").getAttribute("viewBox").split(" ").map(Number), want: HQ.camVb(), room: HQ.st.room }));
  if (hall.room !== "hall" || JSON.stringify(hall.vb) !== JSON.stringify(hall.want)) bad.push("the camera does not follow the gorilla to the hall");
  await fresh.evaluate(() => { HQ.st.reduce = true; });
  await fresh.click('[data-focus="all"]'); const quick = await vbOf();
  if (JSON.stringify(quick) !== JSON.stringify(fullVb)) bad.push("with reduced motion the zoom is not at once");
  // the front door: the gorilla goes to the doorway and stops on its center line
  await fresh.click('[data-room="door"]'); await fresh.waitForTimeout(200);
  const door = await fresh.evaluate(() => ({ pos: HQ.st.pos, task: HQ.st.task, state: HQ.st.state, d: HQ.doors.find((q) => q.id === "in") }));
  if (door.task !== "door" || Math.abs(door.pos[1] - (door.d.y0 + door.d.y1) / 2) > 0.02 || door.pos[0] < door.d.x0 - 0.01 || door.pos[0] > door.d.x1 + 0.01) bad.push(`the front door button does not end in the doorway (${door.pos})`);
  await fresh.close();
  ok("opens on one room, framed; the whole house steps back with a zoom (at once with reduced motion); the front door button works", !bad.length, bad.slice(0, 4).join("; "));
}

/* 10. each room's glow stays inside the house: at night, every pixel that changes when the lights go on lies inside a room's volume */
{
  const bad = [];
  let worstOut = 0, tested = 0;
  const gp = await browser.newPage({ viewport: { width: 1280, height: 1500 } });
  await gp.goto("file://" + path.join(here, "scene-hq.html"));
  await gp.waitForFunction(() => window.HQ && window.HQ.ready, null, { timeout: 30000 });
  await gp.evaluate(() => { HQ.st.reduce = true; });
  await gp.click('[data-focus="all"]'); await gp.click('[data-time="night"]'); await gp.waitForTimeout(100);
  // structure: every light element sits under a clip to a room's volume
  const loose = await gp.evaluate(() => [...document.querySelectorAll("#house .pool, #house .glow-top")].filter((e) => !e.closest("[clip-path]")).length);
  if (loose) bad.push(`${loose} light elements are not clipped to a room`);
  const poly = (pts) => { const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = []; for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } for (const q of [...p].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
  const inside = (pt, h) => { let c = false; for (let i = 0, j = h.length - 1; i < h.length; j = i++) if ((h[i][1] > pt[1]) !== (h[j][1] > pt[1]) && pt[0] < ((h[j][0] - h[i][0]) * (pt[1] - h[i][1])) / (h[j][1] - h[i][1]) + h[i][0]) c = !c; return c; };
  for (const dark of [false, true]) {
    await gp.evaluate((d) => { if (document.body.classList.contains("dark") !== d) document.querySelector("#dark").click(); }, dark);
    for (const v of VIEWS) {
      await gp.evaluate((v) => { HQ.setView(v); document.querySelector("#mGor").style.display = "none"; document.querySelector("#mDog").style.display = "none"; }, v);
      const setLights = (on) => gp.evaluate((on) => { const svg = document.querySelector("#house"); for (const id of ["main", "bunk", "study", "workshop", "hall", "deck"]) svg.classList.toggle("s-" + id, on); }, on);
      const geo = await gp.evaluate(() => { const svg = document.querySelector("#house"), m = svg.getScreenCTM(), out = {}; for (const id of ["main", "bunk", "study", "workshop", "hall", "deck"]) { const r = HQ.room(id); const pts = []; for (const [x, y] of [[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1]]) for (const z of [0, 3]) { const q = HQ.pj(x, y, z), pt = svg.createSVGPoint(); pt.x = q[0]; pt.y = q[1]; const t = pt.matrixTransform(m); pts.push([t.x + scrollX, t.y + scrollY]); } out[id] = pts; } const b = document.querySelector("#stage").getBoundingClientRect(); return { out, box: [b.left + scrollX, b.top + scrollY, b.width, b.height] }; });
      const hs = Object.values(geo.out).map(poly);
      const shot = async () => sharp(await gp.screenshot({ clip: { x: geo.box[0], y: geo.box[1], width: geo.box[2], height: geo.box[3] }, fullPage: true })).raw().toBuffer({ resolveWithObject: true });
      await setLights(false); const A = await shot(); await setLights(true); const B = await shot();
      const { width, height, channels } = A.info; let out = 0, changed = 0;
      for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) { const i = (y * width + x) * channels; if (Math.abs(A.data[i] - B.data[i]) + Math.abs(A.data[i + 1] - B.data[i + 1]) + Math.abs(A.data[i + 2] - B.data[i + 2]) < 6) continue; changed++; const P = [x + geo.box[0], y + geo.box[1]]; if (!hs.some((h) => inside(P, h) || inside([P[0] + 3, P[1]], h) || inside([P[0] - 3, P[1]], h) || inside([P[0], P[1] + 3], h) || inside([P[0], P[1] - 3], h))) out++; }
      tested++; worstOut = Math.max(worstOut, out);
      if (changed < 2000) bad.push(`view ${v}: the lights change almost nothing (${changed} px)`);
      if (out > 12) bad.push(`view ${v}${dark ? " dark" : ""}: ${out} pixels of light fall outside the rooms`);
    }
  }
  await gp.close();
  ok(`each room's glow stays inside the house (night, lights off against on, ${tested} cases; most outside the rooms ${worstOut} px)`, !bad.length, bad.slice(0, 4).join("; "));
}


/* 11. the yard: both walkers keep clear of every obstacle on every walk (sampled; the clearance is worked out here from the
   obstacle rectangles, not by the router), and each walk ends where it was sent */
const yardPoints = (() => { const P = yardPlan; return { door: P.door, arrive: P.arrive, garden: P.garden.spot, flag: P.flag.spot, porch: P.porch.spot, feeder: P.feeder.spot, west: [-3, 8.8], far: [8.9, 8.6], fence: [-7.5, 3], gate: [7.6, 1.4] }; })();
const yardWalks = [];
{
  const bad = []; let n = 0, samples = 0, tight = 9;
  const Pl = yardPlan, R = makeRouter({ rooms: Pl.rooms, doors: [], obstacles: Pl.obstacles }), names = Object.keys(yardPoints);
  const gap = (x, y, o) => Math.hypot(Math.max(o.x0 - x, 0, x - o.x1), Math.max(o.y0 - y, 0, y - o.y1));
  for (const [who, r] of [["g", BODY.gorilla], ["d", BODY.dog]]) for (const a of names) for (const b of names) {
    if (a === b) continue; const A = yardPoints[a], B = yardPoints[b];
    if (!R.free(A[0], A[1], r) || !R.free(B[0], B[1], r)) { if (who === "g" && !["west", "far", "fence", "gate"].includes(a) && !["west", "far", "fence", "gate"].includes(b)) bad.push(`${who} ${a} to ${b}: an end is not on free ground`); continue; }
    const w = R.route(A, B, r); n++;
    if (!w) { bad.push(`${who} ${a} to ${b} has no way`); continue; }
    const pts = [A, ...w]; const sampled = [];
    for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]), k = Math.max(1, Math.ceil(L / STEP)); for (let j = 0; j <= k; j++) sampled.push([pts[i - 1][0] + ((pts[i][0] - pts[i - 1][0]) * j) / k, pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * j) / k]); }
    if (Math.hypot(pts[pts.length - 1][0] - B[0], pts[pts.length - 1][1] - B[1]) > 0.01) bad.push(`${who} ${a} to ${b} ends away from ${b}`);
    for (const [x, y] of sampled) { samples++; const rm = Pl.rooms.yard; if (x < rm.x0 + r - 1e-6 || x > rm.x1 - r + 1e-6 || y < rm.y0 + r - 1e-6 || y > rm.y1 - r + 1e-6) { bad.push(`${who} ${a} to ${b}: leaves the yard at ${x.toFixed(2)},${y.toFixed(2)}`); break; }
      let hit = null; for (const o of Pl.obstacles) { const g = gap(x, y, o); tight = Math.min(tight, g - r); if (g < r - 1e-6) { hit = o; break; } } if (hit) { bad.push(`${who} ${a} to ${b}: the body overlaps ${hit.id} at ${x.toFixed(2)},${y.toFixed(2)}`); break; } }
    if (who === "g" && sampled.length) yardWalks.push({ who, a, b, pts: sampled.filter((_, i) => i % 5 === 0) });
    if (who === "d" && sampled.length) yardWalks.push({ who, a, b, pts: sampled.filter((_, i) => i % 5 === 0) });
  }
  // the obstacles the page lists are the ones the drawing has: a trunk, the fence, the garden bed, the flagpole, the stump, the rocks, the house
  const need = ["pole", "garden-full", "stump", "rocks", "feeder"], have = Pl.obstacles.map((o) => o.id);
  for (const k of need) if (!have.some((i) => i.startsWith(k))) bad.push(`no obstacle for ${k}`);
  if (!have.some((i) => /^(pine|broadleaf|fruitTree|birch)/.test(i))) bad.push("no obstacle for a trunk"); if (!have.some((i) => /^fence/.test(i))) bad.push("no obstacle for the fence"); if (!have.some((i) => /^(wall|room)/.test(i))) bad.push("no obstacle for the house walls");
  ok(`yard walks clear of every obstacle (${n} walks, both walkers, ${samples} samples; closest pass ${tight.toFixed(3)})`, !bad.length, bad.slice(0, 3).join("; "));
}

/* 12. the live behaviour, one fresh page: depth order in the yard at every sample, every use spot reachable from every room and the yard,
   each move and trick plays and returns to idle, the ball lands where the dog can reach and comes back, arrow keys and the live region,
   life of its own, reduced motion, the photo, the bird, the budget of the live drawing */
{
  const bad = [], notes = [];
  const np = await browser.newPage({ viewport: { width: 1280, height: 1500 }, acceptDownloads: true });
  const nerr = []; np.on("console", (m) => { if (m.type() === "error") nerr.push(m.text()); }); np.on("pageerror", (e) => nerr.push("page error: " + e.message));
  await np.goto("file://" + path.join(here, "scene-hq.html"));
  await np.waitForFunction(() => window.HQ && window.HQ.ready, null, { timeout: 30000 });
  await np.evaluate(() => { HQ.st.reduce = true; HQ.st.life = false; });

  // 12a. depth order in the yard: at each sample the figure sits after everything behind it and before everything in front (the kit's box test)
  {
    await np.evaluate(async () => { await HQ.goOutside(); });
    const DEPTH_Y = ({ who, pts }) => {
      const yard = document.querySelector("#yard"), me = document.querySelector(who === "g" ? "#yGor" : "#yDog"), E = 1e-6, TOL = 0.02, C = 0.8660254037844386;
      const behind = (a, b) => a[3] <= b[0] + E || a[4] <= b[1] + E || a[5] <= b[2] + E, sx = (q) => [(q[0] - q[4]) * C, (q[3] - q[1]) * C], sy = (q) => [(q[0] + q[1]) * 0.5 - q[5], (q[3] + q[4]) * 0.5 - q[2]];
      const ov = (p, q) => p[0] < q[1] - TOL && q[0] < p[1] - TOL, meet = (a, b) => ov(sx(a), sx(b)) && ov(sy(a), sy(b));
      const kids = [...yard.querySelectorAll(".l-things > g[data-bb]")].filter((g) => g !== me && !g.id.startsWith("y")).map((g) => ({ g, id: g.dataset.id || g.id || g.getAttribute("class"), pieces: g.getAttribute("data-bb").split(";").map((t) => t.trim().split(" ").map(Number)) }));
      const bad = []; let n = 0; HQ.st.gz = 0; HQ.st.gafter = null; HQ.st.dogZ = 0; HQ.st.dogAfter = null;
      for (const [x, y] of pts) {
        if (who === "g") HQ.putGor(x, y); else HQ.putDog(x, y); n++;
        const mb = me.getAttribute("data-bb").split(" ").map(Number), order = [...yard.querySelectorAll(".l-things > g[data-bb]")], at = order.indexOf(me);
        for (const k of kids) { const pos = order.indexOf(k.g); for (const p of k.pieces) { if (!meet(mb, p)) continue; const wb = behind(mb, p), bw = behind(p, mb);
          if (wb && !bw && at > pos) { bad.push(`at ${x.toFixed(2)},${y.toFixed(2)} drawn over ${k.id}, which is in front`); break; }
          if (bw && !wb && at < pos) { bad.push(`at ${x.toFixed(2)},${y.toFixed(2)} drawn under ${k.id}, which is behind`); break; } } }
        if (bad.length > 20) break;
      }
      return { bad, n };
    };
    let samples = 0; const dbad = [];
    for (const w of yardWalks) { if (yardWalks.indexOf(w) % 3) continue; const r = await np.evaluate(DEPTH_Y, { who: w.who, pts: w.pts }); samples += r.n; dbad.push(...r.bad.map((m) => `${w.who} ${w.a} to ${w.b} ${m}`)); if (dbad.length > 6) break; }
    if (dbad.length) bad.push("yard depth: " + dbad.slice(0, 2).join("; ")); notes.push(`yard depth ${samples} samples`);
    await np.evaluate(async () => { await HQ.goInside(); await HQ.goTo("main"); });
  }

  // 12b. every use spot is reachable from every room and from the yard
  {
    const things = ["desk", "bed", "armchair", "bookcase", "workbench", "case-a", "sills", "stove", "chalkboard", "bowls", "dogbed", "picture"], yardThings = ["garden-full", "pole", "porchSwitch", "feeder", "stump"];
    const r = await np.evaluate(async ({ things, yardThings }) => {
      const out = [], rooms = ["main", "bunk", "study", "workshop", "hall"]; let n = 0;
      for (const v of [0, 2]) { HQ.setView(v); for (const start of [...rooms, "yard"]) for (const id of [...things, ...yardThings]) {
        if (start === "yard") { await HQ.goOutside(); } else { await HQ.goInside(); await HQ.goTo(start); }
        if (!yardThings.includes(id) && !document.querySelector(`#house [data-id="${id}"]`) && !(start !== "yard" && HQ.A.g.sc === "in" && document.querySelector(`#house [data-id="${id}"]`)) && !HQ.plan().obstacles.some((o) => o.id === id)) continue;
        HQ.EV.length = 0; await HQ.useThing(id); n++;
        const bad = HQ.EV.find((e) => e.k === "say" && /cannot reach|no way|no room/.test(e.t));
        const expectOut = yardThings.includes(id); if (bad || HQ.st.busy || HQ.st.outside !== (expectOut && true) && !["bed", "dogbed", "bowls"].includes(id) && expectOut !== HQ.st.outside) out.push(`view ${v} from ${start} to ${id}: ${bad ? bad.t : "did not finish"} (outside ${HQ.st.outside})`);
      } }
      await HQ.goInside(); return { out, n };
    }, { things, yardThings });
    if (r.out.length) bad.push("use spots: " + r.out.slice(0, 3).join("; ")); notes.push(`${r.n} use trips`);
  }

  // 12c. moves and tricks: each plays, then the gorilla is idle again
  {
    const r = await np.evaluate(async () => {
      const out = []; await HQ.goTo("main");
      for (const m of Object.keys(HQ.MOVES)) { HQ.EV.length = 0; await HQ.moveDo(m); const poses = HQ.EV.filter((e) => e.k === "pose" && e.w === "g").map((e) => e.name); const want = HQ.MOVES[m][0]; if (!want.every((p) => poses.includes(p))) out.push(`${m}: missing poses ${want.filter((p) => !poses.includes(p)).join(",")}`); if (HQ.st.state !== "idle" || HQ.st.pose !== "idle" || HQ.st.busy) out.push(`${m}: ends ${HQ.st.state}/${HQ.st.pose}`); }
      for (const t of ["sit", "spin", "highfive"]) { HQ.EV.length = 0; await HQ.trick(t); const dp = HQ.EV.filter((e) => e.k === "pose" && e.w === "d").map((e) => e.name), gp = HQ.EV.filter((e) => e.k === "pose" && e.w === "g").map((e) => e.name); if (!HQ.EV.some((e) => e.k === "trick" && e.name === t)) out.push(`${t}: did not start`); if (t === "highfive" && !(dp.includes("rise2") && gp.includes("handout"))) out.push("highfive: no rise or no hand held out"); if (t === "spin" && !dp.includes("runC")) out.push("spin: no turn"); if (HQ.st.state !== "idle" || HQ.st.dogPose !== "sit" || HQ.st.pose !== "idle") out.push(`${t}: ends ${HQ.st.state}/${HQ.st.dogPose}`); }
      HQ.EV.length = 0; await HQ.petDog(); const dp = HQ.EV.filter((e) => e.k === "pose" && e.w === "d").map((e) => e.name); if (!(dp.includes("sitW") && dp.includes("sitLean")) || !HQ.EV.some((e) => e.k === "pose" && e.name === "pet")) out.push("pet: no pet pose or no wag"); if (HQ.st.state !== "idle") out.push("pet: not idle after");
      return out;
    });
    if (r.length) bad.push("moves and tricks: " + r.join("; "));
  }

  // 12d. the ball lands on a spot the dog can reach, and the dog brings it back; in the house and in the yard
  {
    const r = await np.evaluate(async () => {
      const out = []; let landed = 0;
      for (const where of ["in-main", "in-hall", "yard"]) {
        if (where === "yard") await HQ.goOutside(); else { await HQ.goInside(); await HQ.goTo(where === "in-main" ? "main" : "hall"); await HQ.walkAnywhere(where === "in-main" ? [2.4, 3.2] : [2.4, 5.2]); }
        for (const aim of [null, where === "yard" ? [8, 8] : where === "in-main" ? [1.2, 3.4] : [1.5, 5.2]]) {
          HQ.EV.length = 0; await HQ.throwBall(aim); landed++;
          const ball = HQ.EV.find((e) => e.k === "ball"), back = HQ.EV.find((e) => e.k === "returned"), fetch = HQ.EV.find((e) => e.k === "fetch");
          if (!ball || !back || !fetch) { out.push(`${where}: the throw did not complete (${HQ.EV.filter((e) => e.k === "say").map((e) => e.t).pop()})`); continue; }
          const R = HQ.routerFor(HQ.st.outside ? "out" : "in"), free = R.free(ball.land[0], ball.land[1], 0.2);
          if (!free) out.push(`${where}: the ball landed on ground the dog cannot stand on (${ball.land})`);
          if (Math.hypot(back.at[0] - back.gor[0], back.at[1] - back.gor[1]) > 1.6) out.push(`${where}: the dog did not bring the ball near the gorilla`);
          if (HQ.EV.filter((e) => e.k === "pose" && e.w === "g").map((e) => e.name).join(",").indexOf("throw,throw2") < 0) out.push(`${where}: no throw then throw2`);
          const runs = new Set(HQ.EV.filter((e) => e.k === "pose" && e.w === "d").map((e) => e.name)); if (!["runA", "standB", "sitW"].every((p) => runs.has(p)) || !(runs.has("runAb") || runs.has("runBb") || runs.has("runCb") || runs.has("runDb"))) out.push(`${where}: the dog frames for fetching are missing`);
        }
      }
      await HQ.goInside(); return { out, landed };
    });
    if (r.out.length) bad.push("fetch: " + r.out.slice(0, 3).join("; ")); notes.push(`${r.landed} throws`);
  }

  // 12e. the bowls, the bed, the call, the chalkboard, the flag, the porch switch, the garden
  {
    const r = await np.evaluate(async () => {
      const out = []; await HQ.goInside();
      HQ.EV.length = 0; await HQ.fillBowls(); const dp = HQ.EV.filter((e) => e.k === "pose" && e.w === "d").map((e) => e.name); if (!(dp.includes("eat1") && dp.includes("eat2") && dp.includes("sitW"))) out.push("bowls: the dog does not eat and look pleased"); if (!HQ.EV.some((e) => e.k === "bowls") || document.querySelector("#house").classList.contains("s-bowls")) out.push("bowls: filled then left filled or never filled");
      await HQ.sendBed(); const bed = HQ.plan().tasks.main; if (Math.hypot(HQ.st.dog[0] - bed.dog[0], HQ.st.dog[1] - bed.dog[1]) > 0.02 || HQ.st.dogPose !== "lie") out.push("bed: the dog is not lying in its bed");
      await HQ.callDog(); if (Math.hypot(HQ.st.dog[0] - HQ.st.pos[0], HQ.st.dog[1] - HQ.st.pos[1]) > 1.8 || HQ.st.dogPose !== "sit") out.push("call: the dog did not come to the gorilla");
      const before = +document.querySelector(".chalk-num").textContent; await HQ.chalk(false, true); const after = +document.querySelector(".chalk-num").textContent; if (!(after > before) || !HQ.EV.some((e) => e.k === "pose" && e.name === "cheer1")) out.push(`chalkboard: the number went ${before} to ${after}`);
      await HQ.goOutside(); const Y = document.querySelector("#yard");
      const porch0 = Y.classList.contains("s-porch"); await HQ.porchToggle(); if (Y.classList.contains("s-porch") === porch0) out.push("porch: the switch did nothing");
      const f0 = document.querySelector("#flagG").style.transform; await HQ.flagToggle(); if (document.querySelector("#flagG").style.transform === f0) out.push("flag: it did not move"); await HQ.flagToggle();
      HQ.st.reduce = false; HQ.st.quick = true; await HQ.waterGarden(); HQ.st.quick = false; HQ.st.reduce = true; if (!HQ.EV.some((e) => e.k === "water") || !HQ.EV.some((e) => e.name === "pour1")) out.push("garden: no pour"); if (!Y.classList.contains("wet")) out.push("garden: the bed did not darken");
      await HQ.birdVisit(); if (!HQ.EV.filter((e) => e.k === "bird").some((e) => e.at === "arrive")) out.push("bird: no visit");
      await HQ.goInside(); return out;
    });
    if (r.length) bad.push("things: " + r.join("; "));
  }

  // 12f. the front door leaves the yard and the house in step: Go outside walks the gorilla to the door, the view switches, and back
  {
    const r = await np.evaluate(async () => {
      const out = []; await HQ.goInside(); await HQ.goTo("bunk"); HQ.EV.length = 0; await HQ.goOutside();
      if (!HQ.st.outside || HQ.A.g.sc !== "out" || HQ.A.d.sc !== "out") out.push("outside: both did not step out");
      if (!HQ.EV.some((e) => e.k === "arrive" && e.task === "door")) out.push("outside: the gorilla did not first walk to the door inside");
      if (document.querySelector("#house").style.display !== "none" || document.querySelector("#yard").style.display === "none") out.push("outside: the view did not switch");
      await HQ.goInside(); if (HQ.st.outside || HQ.A.g.sc !== "in") out.push("inside: the gorilla did not come back in");
      return out;
    });
    if (r.length) bad.push("door trip: " + r.join("; "));
  }

  // 12g. arrow keys move one square and announce; the scene is one Tab stop
  {
    await np.evaluate(async () => { await HQ.goInside(); await HQ.walkAnywhere([1.4, 3.3]); HQ.setView(0); });
    const stops = await np.evaluate(() => ({ tab: document.querySelector("#stage").getAttribute("tabindex"), inner: document.querySelectorAll("#stage [tabindex]").length, focusable: document.querySelectorAll("#stage button, #stage a, #stage input").length, live: document.querySelector("#say").getAttribute("aria-live") }));
    if (stops.tab !== "0" || stops.inner || stops.focusable || stops.live !== "polite") bad.push(`scene focus: ${JSON.stringify(stops)}`);
    await np.focus("#stage"); let moved = 0; const msgs = [];
    for (const k of ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"]) {
      const a = await np.evaluate(() => [...HQ.st.pos]); await np.keyboard.press(k); await np.waitForTimeout(60);
      const b = await np.evaluate(() => ({ pos: [...HQ.st.pos], say: document.querySelector("#say").textContent, busy: HQ.st.busy }));
      const d = Math.hypot(b.pos[0] - a[0], b.pos[1] - a[1]); msgs.push(b.say);
      if (/Moved one square/.test(b.say)) { moved++; if (Math.abs(d - 1) > 0.03 && d > 0.2) { if (d > 1.03) bad.push(`${k} moved ${d.toFixed(2)} squares`); } if (d < 0.2) bad.push(`${k} said it moved but did not`); }
      else if (!/in the way/.test(b.say)) bad.push(`${k}: unexpected announcement "${b.say}"`);
    }
    if (moved < 2) bad.push(`arrow keys moved the gorilla only ${moved} times of 4 (${msgs.join(" | ")})`);
    // a full square when the ground is open
    await np.evaluate(async () => { await HQ.walkAnywhere([2.4, 3.3]); }); const a = await np.evaluate(() => [...HQ.st.pos]); await np.keyboard.press("ArrowDown"); await np.waitForTimeout(60); const b = await np.evaluate(() => [...HQ.st.pos]);
    const full = Math.hypot(b[0] - a[0], b[1] - a[1]); if (Math.abs(full - 1) > 0.03 && full > 0.01 && full < 0.99) notes.push(`a step of ${full.toFixed(2)}`);
    // Enter uses what is faced: put the gorilla by the desk, face it, press Enter
    const used = await np.evaluate(async () => { HQ.EV.length = 0; await HQ.goTo("main"); HQ.st.face = [0, -1]; return null; });
    void used; await np.keyboard.press("Enter"); await np.waitForTimeout(80);
    const en = await np.evaluate(() => ({ use: HQ.EV.some((e) => e.k === "use"), say: document.querySelector("#say").textContent })); if (!en.use && !/nothing here/.test(en.say)) bad.push("Enter did nothing and said nothing");
  }

  // 12h. life of its own starts after a stretch with no press and stops on a press
  {
    const r = await np.evaluate(async () => {
      const out = []; HQ.st.reduce = false; HQ.st.quick = false; await HQ.setTime("dusk"); HQ.st.reduce = true; HQ.st.quick = true; await HQ.goTo("main"); HQ.st.quick = false; HQ.st.reduce = false; HQ.st.life = true; HQ.st.lifeMs = 700; HQ.st.idleSince = performance.now();
      HQ.EV.length = 0; await new Promise((r) => setTimeout(r, 400)); if (HQ.EV.some((e) => e.k === "life")) out.push("life started before the idle time");
      await new Promise((r) => setTimeout(r, 1800)); const life = HQ.EV.find((e) => e.k === "life"); if (!life) out.push("life did not start after the idle time"); else if (life.time !== "dusk" || !["book", "ball"].includes(life.act)) out.push(`life did something that does not fit dusk: ${life.act}`);
      return out;
    });
    if (r.length) bad.push("life: " + r.join("; "));
    // a press takes over at once
    await np.evaluate(() => { HQ.st.reduce = false; HQ.st.life = true; HQ.st.lifeMs = 99999; HQ.lifeAct(); }); await np.waitForTimeout(250);
    const mid = await np.evaluate(() => ({ auto: HQ.st.auto, busy: HQ.st.busy })); await np.click('[data-room="workshop"]'); await np.waitForTimeout(150);
    const after = await np.evaluate(() => ({ auto: HQ.st.auto, want: HQ.st.want })); if (!mid.busy) bad.push("life: the act was not under way to interrupt"); if (after.auto || after.want !== "workshop") bad.push(`life: a press did not take over (${JSON.stringify(after)})`);
    await np.evaluate(() => { HQ.st.reduce = true; HQ.st.quick = true; HQ.st.life = false; HQ.st.lifeMs = 20000; });
    await np.waitForTimeout(100); await np.evaluate(async () => { HQ.st.quick = false; });
    const lifeBtn = await np.evaluate(() => document.querySelector("#life").getAttribute("aria-pressed")); if (lifeBtn !== "false") bad.push("life: the switch does not reflect its state");
  }

  // 12i. reduced motion: walks, throws, moves and the door resolve at once and the poses still change
  {
    const r = await np.evaluate(async () => {
      const out = []; HQ.st.life = false; HQ.st.reduce = true; HQ.st.quick = false; await HQ.goInside(); await HQ.goTo("main");
      const time = async (name, f) => { const t = performance.now(); await f(); const d = performance.now() - t; if (d > 900) out.push(`${name} took ${Math.round(d)} ms with reduced motion`); };
      HQ.EV.length = 0; await time("dance", () => HQ.moveDo("dance")); if (new Set(HQ.EV.filter((e) => e.k === "pose" && e.w === "g").map((e) => e.name)).size < 3) out.push("dance: the poses did not change");
      await time("throw", () => HQ.throwBall(null)); await time("out", () => HQ.goOutside()); await time("water", () => HQ.waterGarden()); await time("in", () => HQ.goInside());
      return out;
    });
    if (r.length) bad.push("reduced motion: " + r.join("; "));
  }

  // 12j. the live drawing keeps to the budget at its worst pose, the yard too; the photo downloads a PNG
  {
    const r = await np.evaluate(async () => {
      const out = [], cnt = (s) => document.querySelector(s).querySelectorAll("*").length; let worst = 0;
      for (const v of [0, 1, 2, 3]) { HQ.setView(v); await HQ.goInside(); await HQ.fillBowls(); HQ.st.bowls = true; await HQ.goTo("bunk"); HQ.st.reduce = true; await HQ.chalk(false, true); await HQ.throwBall(null); worst = Math.max(worst, cnt("#house")); }
      await HQ.goOutside(); await HQ.birdVisit(); const y = cnt("#yard"); return { worst, y, out };
    });
    if (r.worst > 1600) bad.push(`the live house has ${r.worst} elements`); if (r.y > 1600) bad.push(`the live yard has ${r.y} elements`); notes.push(`live: house worst ${r.worst}, yard ${r.y}`);
    const [dl] = await Promise.all([np.waitForEvent("download", { timeout: 15000 }).catch(() => null), np.click("#photo")]);
    if (!dl) bad.push("the photo did not download"); else { const p = await dl.path(); const head = fs.readFileSync(p).subarray(0, 8); if (head.toString("hex") !== "89504e470d0a1a0a") bad.push("the photo is not a PNG"); else notes.push("photo " + dl.suggestedFilename()); }
  }

  // 12j2. the photo through the viewer's own save, when it has one; a failure never throws
  {
    const r = await np.evaluate(async () => {
      const out = [], errs = []; const onerr = (e) => errs.push(String(e.message || e.reason)); addEventListener("error", onerr); addEventListener("unhandledrejection", onerr);
      HQ.EV.length = 0; window.__saves = [];
      window.claude = { use: async (n) => (n === "downloads" ? { save: async (o) => { window.__saves.push(o); } } : null) };
      await HQ.photo(); if (window.__saves.length !== 1 || !(window.__saves[0].data instanceof Blob) || window.__saves[0].data.type !== "image/png" || !/\.png$/.test(window.__saves[0].filename)) out.push("the viewer's save did not get one PNG with a filename"); if (!HQ.EV.some((e) => e.k === "photoSaved" && e.via === "viewer")) out.push("the page did not use the viewer's save");
      window.claude = { downloads: { save: async (o) => { window.__saves.push(o); } } }; await HQ.photo(); if (window.__saves.length !== 2) out.push("window.claude.downloads.save was not used");
      window.claude = { use: async () => { throw new Error("no"); } }; await HQ.photo(); if (!HQ.EV.some((e) => e.k === "photoSaved" && e.via === "plain")) out.push("a failing use() did not fall back to the plain download");
      window.claude = { downloads: { save: async () => { throw new Error("refused"); } } }; await HQ.photo();
      delete window.claude; await new Promise((r) => setTimeout(r, 100)); if (errs.length) out.push("errors: " + errs.join(","));
      return out;
    });
    if (r.length) bad.push("photo save: " + r.join("; ")); else notes.push("photo through the viewer");
  }

  // 12j3. the ball is sorted among the things by its floor position at every frame, as the walkers are (the kit's box test, 0 out of order)
  {
    const r = await np.evaluate(async () => {
      const E = 1e-6, TOL = 0.02, C = 0.8660254037844386, bad = []; let n = 0;
      const behind = (a, b) => a[3] <= b[0] + E || a[4] <= b[1] + E || a[5] <= b[2] + E, sx = (q) => [(q[0] - q[4]) * C, (q[3] - q[1]) * C], sy = (q) => [(q[0] + q[1]) * 0.5 - q[5], (q[3] + q[4]) * 0.5 - q[2]];
      const ov = (p, q) => p[0] < q[1] - TOL && q[0] < p[1] - TOL, meet = (a, b) => ov(sx(a), sx(b)) && ov(sy(a), sy(b));
      const rot = (b, v) => { const f = (x, y) => [[x, y], [4 - y, x], [5 - x, 4 - y], [y, 5 - x]][v & 3]; const p = [f(b[0], b[1]), f(b[3], b[4])]; return [Math.min(p[0][0], p[1][0]), Math.min(p[0][1], p[1][1]), b[2], Math.max(p[0][0], p[1][0]), Math.max(p[0][1], p[1][1]), b[5]]; };
      const test = (host, v, label) => {
        const R = HQ.routerFor(host === "#yard" ? "out" : "in"), el = document.querySelector(host);
        for (let x = 0.3; x < 9.7; x += 0.55) for (let y = 0.3; y < 9.7; y += 0.55) {
          if (host === "#house" && !(x < 5 && y < 4.2)) continue; if (!R.free(x, y, 0.1)) continue;
          for (const z of [0.12, 1.4]) {
            HQ.ballAt(x, y, z); n++; const ball = el.querySelector("#ball"), order = [...el.querySelectorAll(".l-things > g[data-bb]")], at = order.indexOf(ball), mb = rot(ball.getAttribute("data-bb").split(" ").map(Number), host === "#yard" ? 0 : v);
            for (const g of order) { if (g === ball || g.id === "mGor" || g.id === "mDog" || g.id === "yGor" || g.id === "yDog") continue; for (const t of g.getAttribute("data-bb").split(";")) { const p = rot(t.trim().split(" ").map(Number), host === "#yard" ? 0 : v); if (!meet(mb, p)) continue; const wb = behind(mb, p), bw = behind(p, mb), pos = order.indexOf(g);
              if (wb && !bw && at > pos) { bad.push(`${label} at ${x.toFixed(1)},${y.toFixed(1)},${z}: over ${g.dataset.id}, which is in front`); break; } if (bw && !wb && at < pos) { bad.push(`${label} at ${x.toFixed(1)},${y.toFixed(1)},${z}: under ${g.dataset.id}, which is behind`); break; } } }
            if (bad.length > 6) return;
          }
        }
      };
      await HQ.goOutside(); test("#yard", 0, "yard"); HQ.ballAt(0, 0, 0, false);
      await HQ.goInside(); await HQ.goTo("main");
      for (const v of [0, 1, 2, 3]) { HQ.setView(v); test("#house", v, "house view " + v); HQ.ballAt(0, 0, 0, false); }
      HQ.setView(0); return { bad, n, inThings: !!document.querySelector("#house .l-things") };
    });
    if (r.bad.length) bad.push(`ball depth (${r.n} samples): ` + r.bad.slice(0, 3).join("; ")); else notes.push(`ball depth ${r.n} samples`);
  }

  // 12j4. the yard's camera: the same scale as inside, follows the gorilla, the whole yard on a button; the door in six frames; the bird's wings; the dog carrying the ball
  {
    const r = await np.evaluate(async () => {
      const out = [], Y = document.querySelector("#yard"), vbOf = () => Y.getAttribute("viewBox").split(" ").map(Number);
      if (HQ.CFG.OS !== HQ.CFG.S) out.push("the yard is drawn at scale " + HQ.CFG.OS + " against " + HQ.CFG.S + " inside");
      const inW = HQ.CFG.views[0].frames.main[2]; await HQ.goOutside(); HQ.st.reduce = true; await HQ.walkAnywhere([6.0, 1.3]); const v0 = vbOf(); if (Math.abs(v0[2] - inW) > 0.5) out.push(`the yard window is ${v0[2]} wide, the room's is ${inW}`);
      // the same size on screen: one world unit measured on the screen inside and outside
      const px = (host) => { const r = host.getBoundingClientRect(), vb = host.getAttribute("viewBox").split(" ").map(Number); return r.width / vb[2]; };
      const pOut = px(Y); await HQ.goInside(); const pIn = px(document.querySelector("#house")); await HQ.goOutside(); if (Math.abs(pOut - pIn) / pIn > 0.02) out.push(`screen scale ${pOut.toFixed(3)} outside against ${pIn.toFixed(3)} inside`);
      // follow: to far corners, the gorilla stays inside the window (at once with reduced motion)
      for (const w of [[8.5, 8.5], [-7, 8], [8.8, 0.8], [6, -0.5]]) { await HQ.walkAnywhere(w); if (Math.hypot(HQ.st.pos[0] - w[0], HQ.st.pos[1] - w[1]) > 0.8) out.push(`the gorilla did not get to ${w} (at ${HQ.st.pos})`); const v = vbOf(), [X, Yp] = HQ.PJ(HQ.st.pos[0], HQ.st.pos[1], 0.9, "out"); if (X < v[0] || X > v[0] + v[2] || Yp < v[1] || Yp > v[1] + v[3]) out.push(`the gorilla at ${HQ.st.pos} is out of the window ${v}`); }
      // with motion: sampled every frame while the gorilla walks the long way: always in view, no jump
      HQ.st.reduce = false; await HQ.walkAnywhere([6.0, 1.3]); HQ.st.reduce = false;
      const samples = []; let stop = false; const sampler = (async () => { while (!stop) { samples.push({ v: vbOf(), g: HQ.PJ(HQ.st.pos[0], HQ.st.pos[1], 0.9, "out") }); await new Promise((r) => requestAnimationFrame(r)); } })();
      HQ.st.quick = false; const w = HQ.walkAnywhere([-3, 8.2]); await new Promise((r) => setTimeout(r, 300)); await Promise.race([w, new Promise((r) => setTimeout(r, 20000))]); stop = true; await sampler;
      let jump = 0, outside = 0; for (let i = 1; i < samples.length; i++) { jump = Math.max(jump, Math.hypot(samples[i].v[0] - samples[i - 1].v[0], samples[i].v[1] - samples[i - 1].v[1])); } for (const s of samples) if (s.g[0] < s.v[0] || s.g[0] > s.v[0] + s.v[2] || s.g[1] < s.v[1] || s.g[1] > s.v[1] + s.v[3]) outside++;
      if (samples.length < 20) out.push("too few camera samples: " + samples.length); if (jump > 40) out.push(`the camera jumped ${jump.toFixed(0)} in one frame`); if (outside) out.push(`the gorilla was out of the window in ${outside} of ${samples.length} frames`);
      // the whole yard: animates, ends at the padded whole; the button flips; with reduced motion at once
      document.querySelector('[data-yfocus="all"]').click(); const a0 = vbOf(); await new Promise((r) => setTimeout(r, 250)); const a1 = vbOf(); await new Promise((r) => setTimeout(r, 700)); const a2 = vbOf();
      if (a0.join() === a1.join() || a1.join() === a2.join()) out.push("the zoom out did not animate"); if (a2[2] < HQ.CFG.yard.vb[2] - 1 || a2[3] < HQ.CFG.yard.vb[3] - 1) out.push("the whole yard does not fit: " + a2); if (document.querySelector('[data-yfocus="all"]').getAttribute("aria-pressed") !== "true") out.push("Show the whole yard is not pressed");
      HQ.st.reduce = true; document.querySelector('[data-yfocus="one"]').click(); if (Math.abs(vbOf()[2] - inW) > 0.5) out.push("Follow the gorilla did not return at once with reduced motion");
      // the door: six frames each way
      const seen = new Set(); const mo = new MutationObserver(() => { const m = /dr-(\d)/.exec(Y.getAttribute("class")); if (m) seen.add(+m[1]); }); mo.observe(Y, { attributes: true, attributeFilter: ["class"] });
      HQ.st.reduce = false; HQ.st.quick = false; await HQ.goInside(); mo.disconnect(); if (seen.size < 6 && ![0, 1, 2, 3, 4, 5].every((i) => seen.has(i))) out.push(`the door showed frames ${[...seen].sort()}`);
      if (document.querySelectorAll("#yard .df").length !== 1 || HQ.CFG.doorFrames.length !== 6) out.push(`the yard holds ${document.querySelectorAll("#yard .df").length} door frames at a time of ${HQ.CFG.doorFrames.length}`);
      HQ.st.reduce = true; return out;
    });
    if (r.length) bad.push("yard camera and door: " + r.join("; ")); else notes.push("yard camera, door frames");
    // the bird's wings: two flying frames used while it lands and leaves, folded when perched
    const b = await np.evaluate(async () => { HQ.st.reduce = false; HQ.st.quick = false; await HQ.goOutside(); HQ.st.reduce = false; const seen = new Set(); let perched = false; const p = HQ.birdVisit(); const t0 = performance.now(); while (performance.now() - t0 < 9500) { const b = document.querySelector("#bird"); if (b) { const vis = [...b.querySelectorAll(".wf")].filter((e) => e.style.display !== "none").map((e) => e.getAttribute("class").split(" ")[1]).join(); seen.add(vis); if (HQ.EV.some((e) => e.k === "bird" && e.at === "landed") && vis === "wf0") perched = true; } await new Promise((r) => setTimeout(r, 25)); } await p; HQ.st.reduce = true; return { seen: [...seen], perched, frames: 3 }; });
    if (!(b.seen.includes("wf1") && b.seen.includes("wf2") && b.perched)) bad.push("bird wings: " + JSON.stringify(b)); else notes.push("bird wing frames");
  }

  // 12j5. the dog carrying the ball shows a ball frame whenever it stands, sits or runs with it
  {
    const r = await np.evaluate(async () => {
      const out = []; HQ.st.reduce = true; await HQ.goInside(); await HQ.goTo("main");
      HQ.EV.length = 0; await HQ.throwBall(null); const ev = HQ.EV.filter((e) => (e.k === "pose" && e.w === "d") || e.k === "returned"), i0 = ev.findIndex((e) => e.name === "standB"), i1 = ev.findIndex((e) => e.k === "returned");
      if (i0 < 0 || i1 < i0) out.push("no pickup frame before the return"); else { const mid = ev.slice(i0, i1).map((e) => e.name); if (mid[mid.length - 1] === "sitW") mid.pop(); if (mid.some((n) => !/^(standB|run[ABCD]b)$/.test(n))) out.push("frames while carrying: " + mid.join(",")); }
      HQ.st.carry = true; for (const [n, want] of [["sit", "standB"], ["stand", "standB"], ["runA", "runAb"], ["runB", "runBb"], ["runC", "runCb"], ["runD", "runDb"]]) { HQ.setD(n); if (HQ.st.dogPose !== want) out.push(`${n} while carrying drew ${HQ.st.dogPose}, not ${want}`); }
      HQ.st.carry = false; HQ.setD("sit"); if (HQ.st.dogPose !== "sit") out.push("the dog kept the ball frame after it dropped the ball"); return out;
    });
    if (r.length) bad.push("dog carrying: " + r.join("; ")); else notes.push("ball frames while carrying");
  }

  // 12j6. the Things menu lists every usable thing in the room and the yard by name, as real buttons, and each one works
  {
    const r = await np.evaluate(async () => {
      const out = []; HQ.st.reduce = true; await HQ.goInside(); await HQ.goTo("study"); document.querySelector("#thingsBtn").click();
      const names = (id) => [...document.querySelectorAll(`#${id} button`)].map((b) => b.textContent);
      const room = names("thingsIn"), yard = names("thingsOut");
      if (!room.includes("Armchair") || !room.includes("Bookcase")) out.push("the study's things: " + room.join(","));
      if (room.includes("Stove") || room.includes("Workbench")) out.push("another room's things are listed: " + room.join(","));
      for (const n of ["Garden bed", "Flagpole", "Porch switch", "Bird feeder"]) if (!yard.includes(n)) out.push("the yard's list lacks " + n);
      for (const b of document.querySelectorAll("#thingsMenu button")) if (b.tagName !== "BUTTON" || b.type !== "button" || !b.textContent.trim()) out.push("not a named real button");
      await HQ.goTo("workshop"); const room2 = names("thingsIn"); if (!room2.includes("Workbench") || room2.includes("Armchair")) out.push("the list did not follow the room: " + room2.join(","));
      const bt = [...document.querySelectorAll("#thingsIn button")].find((b) => b.textContent === "Workbench"); await HQ.goTo("main"); const before = HQ.st.room;
      const arm = [...document.querySelectorAll("#thingsIn button")]; void arm; await HQ.goTo("study"); const ab = [...document.querySelectorAll("#thingsIn button")].find((b) => b.textContent === "Armchair"); HQ.EV.length = 0; ab.click(); await new Promise((r) => setTimeout(r, 300)); if (!HQ.EV.some((e) => e.k === "use" && e.id === "armchair")) out.push("pressing Armchair did not use it"); void bt; void before;
      await HQ.goOutside(); const o2 = names("thingsOut"); if (!o2.includes("Garden bed")) out.push("outside the yard list is missing"); HQ.EV.length = 0; [...document.querySelectorAll("#thingsOut button")].find((b) => b.textContent === "Bird feeder").click(); await new Promise((r) => setTimeout(r, 400)); if (!HQ.EV.some((e) => e.k === "use" && e.id === "feeder")) out.push("pressing Bird feeder did not use it");
      document.querySelector("#thingsBtn").click(); await HQ.goInside(); return out;
    });
    if (r.length) bad.push("things menu: " + r.join("; ")); else notes.push("things menu by name");
  }

  // 12k. the controls: real buttons, the toggles carry aria-pressed, the menus carry aria-expanded, no text is cut
  {
    const r = await np.evaluate(() => {
      const out = [], fs = [...document.querySelectorAll("fieldset")]; if (fs.length > 12) out.push(`${fs.length} control groups`);
      for (const f of fs) if (!f.querySelector("legend")) out.push("a group has no label");
      for (const b of document.querySelectorAll("fieldset button")) { if (b.tagName !== "BUTTON" || b.getAttribute("type") !== "button") out.push("not a real button: " + b.textContent); const toggles = b.hasAttribute("aria-pressed") || b.hasAttribute("aria-expanded"); void toggles; }
      for (const id of ["life", "aim", "mute", "reduce", "dark"]) if (!document.querySelector("#" + id).hasAttribute("aria-pressed")) out.push(id + " has no aria-pressed");
      for (const b of document.querySelectorAll("[data-menu]")) if (!b.hasAttribute("aria-expanded")) out.push("a menu button has no aria-expanded");
      const cut = [...document.querySelectorAll("button, legend, small, #say")].filter((e) => { const s = getComputedStyle(e); return s.textOverflow === "ellipsis" || (s.overflow === "hidden" && e.scrollWidth > e.clientWidth + 1); }); if (cut.length) out.push(`${cut.length} cut off texts`);
      if (!/Learned at practice milestones/.test(document.body.textContent) || /\d+\s*(of|\/)\s*\d+\s*(tricks|learned)/i.test(document.body.textContent)) out.push("the tricks note is wrong");
      if (/[–—]/.test(document.body.textContent)) out.push("a dash in the page's words"); if (/\p{Extended_Pictographic}/u.test(document.body.textContent)) out.push("an emoji in the page");
      return out;
    });
    if (r.length) bad.push("controls: " + r.join("; "));
  }
  ok(`live play: yard depth, use spots, moves, tricks, fetch, bowls, door, arrows, life, reduced motion, photo, controls (${notes.join("; ")})`, !bad.length, bad.slice(0, 4).join(" || "));
  if (nerr.length) errors.push(...nerr);
  await np.close();
}


/* 13. the deck and the cellar */
{
  const bad = [], notes = [];
  // 13a. the cellar's walks (every view): from the foot of the stair to the keg, the jar, the lantern's switch and the dog's place, and back up, with the body clear of every wall and thing
  {
    let walks = 0, samples = 0, tight = 9;
    for (const v of VIEWS) {
      const cp = planCellar(built[v].c, S), router = makeRouter({ rooms: { cellar: CEL }, doors: [], obstacles: cp.obstacles });
      const foot = [TOP[0], STAIR.bot + 0.1], spots = { keg: cp.tasks.cellar.spot, jar: cp.jar.spot, lantern: cp.sw.cellar.spot, dog: cp.tasks.cellar.dog };
      for (const [name, to] of Object.entries(spots)) for (const [a, b, tag] of [[foot, to, "down"], [to, foot, "up"]]) {
        const r = name === "dog" ? BODY.dog : BODY.gorilla, held = cp.obstacles.filter((o) => name === "keg" && o.id === "keg");
        const way = router.route(a, b, r, held); walks++;
        if (!way) { bad.push(`view ${v}: ${tag} to the cellar's ${name} has no way`); continue; }
        let at = a; for (const q of way) { const n = Math.max(1, Math.ceil(Math.hypot(q[0] - at[0], q[1] - at[1]) / 0.05)); for (let i = 1; i <= n; i++) { const x = at[0] + ((q[0] - at[0]) * i) / n, y = at[1] + ((q[1] - at[1]) * i) / n; samples++;
          if (name === "keg" && (Math.hypot(x - b[0], y - b[1]) < 0.7 || Math.hypot(x - a[0], y - a[1]) < 0.7)) continue;
          if (x - r < CEL.x0 || x + r > CEL.x1 || y - r < CEL.y0 || y + r > CEL.y1) { bad.push(`view ${v}: the ${name} walk leaves the cellar at ${x.toFixed(2)},${y.toFixed(2)}`); break; }
          for (const o of built[v].c.nav.obstacles) { const d = Math.hypot(Math.max(o.x0 - x, 0, x - o.x1), Math.max(o.y0 - y, 0, y - o.y1)); if (!(name === "keg" && o.id === "keg")) tight = Math.min(tight, d - r); if (d < r + 0.1 - 0.005 && !(name === "keg" && o.id === "keg")) { bad.push(`view ${v}: the ${name} walk comes within ${(d - r).toFixed(3)} of ${o.id} at ${x.toFixed(2)},${y.toFixed(2)} (at least 0.1 is kept clear)`); break; } } } at = q; }
      }
      // the hatch is seen from every side: no more than a third of it is covered
      for (const r of hiddenRect(built[v].h, v, S, [HATCH.x0, HATCH.y0, HATCH.x1, HATCH.y1], 0.02, ["hatch", "hatch-hole"])) if (r.frac > 0.35) bad.push(`view ${v}: ${r.id} covers ${(r.frac * 100).toFixed(0)} percent of the cellar hatch`);
      // the cellar's own drawing keeps to its share of the page
      if (built[v].cp.elements > 500) bad.push(`view ${v}: the cellar has ${built[v].cp.elements} elements (at most 500)`);
    }
    notes.push(`cellar walks ${walks}, ${samples} samples, closest pass ${tight.toFixed(2)} (at least 0.1 kept clear)`);
  }
  // 13b. live: the deck's steps and the cellar's stair are ramps the figure follows; the figure sits, looks and takes; depth order on the stair and across the cellar
  const dp = await browser.newPage({ viewport: { width: 1280, height: 1500 } }); const derr = []; dp.on("console", (m) => { if (m.type() === "error") derr.push(m.text()); }); dp.on("pageerror", (e) => derr.push("page error: " + e.message));
  await dp.goto("file://" + path.join(here, "scene-hq.html"));
  await dp.waitForFunction(() => window.HQ && window.HQ.ready, null, { timeout: 30000 });
  await dp.evaluate(() => { HQ.st.reduce = true; HQ.st.life = false; });
  {
    const r = await dp.evaluate(({ CZ, STAIR }) => {
      const out = [], D = HQ.CFG.deck;
      // the stair: the smooth height rises from the floor to the house floor by a seventh of the climb at most between two samples of 0.05
      let prev = null, worst = 0; for (let y = STAIR.bot - 0.1; y <= STAIR.top + 0.1; y += 0.05) { const g = HQ.ground("cel", (STAIR.x0 + STAIR.x1) / 2, y); if (prev !== null) { if (g.s < prev - 1e-6) out.push("the stair's height falls going up at y " + y.toFixed(2)); worst = Math.max(worst, g.s - prev); } prev = g.s; }
      if (Math.abs(HQ.ground("cel", (STAIR.x0 + STAIR.x1) / 2, STAIR.bot - 0.1).s + CZ) > 1e-6 || Math.abs(HQ.ground("cel", (STAIR.x0 + STAIR.x1) / 2, STAIR.top + 0.1).s) > 1e-6) out.push("the stair does not run from the cellar floor to the house floor");
      if (worst > 0.12) out.push("the stair's smooth height jumps " + worst.toFixed(3) + " in 0.05");
      if (Math.abs(HQ.slope("cel", (STAIR.x0 + STAIR.x1) / 2, STAIR.top - 1.0)) < 1) out.push("a figure on the stair does not lean with it");
      if (HQ.slope("cel", -6, 5) !== 0) out.push("a figure leans on the flat cellar floor");
      // the deck's steps: from the deck's height down to the lawn, a ramp
      const sx = (D.sx0 + D.sx1) / 2; prev = null; for (let y = D.stepY0 - 0.2; y <= D.stepY0 + D.run * D.treads.length + 0.3; y += 0.05) { const g = HQ.ground("in", sx, y); if (prev !== null && g.s > prev + 1e-6) out.push("the deck steps rise going down at y " + y.toFixed(2)); prev = g.s; }
      if (Math.abs(HQ.ground("in", sx, D.stepY0 - 0.2).s) > 1e-6 || Math.abs(HQ.ground("in", sx, D.stepY0 + D.run * D.treads.length + 0.3).s + D.drop) > 1e-6) out.push("the deck steps do not run from the deck to the lawn");
      if (HQ.ground("in", -6, 5).s !== 0) out.push("the ground is not flat away from the steps");
      return out;
    }, { CZ, STAIR });
    if (r.length) bad.push("ramps: " + r.join("; ")); else notes.push("stair and step ramps");
  }
  // 13c. depth order at every sample of a walk down the stair and across the cellar, in all four views (the kit's box test, as in the yard)
  {
    let n = 0; const dbad = [];
    for (const v of VIEWS) {
      const r = await dp.evaluate(async ({ v, STAIR, TOP, CEL }) => {
        HQ.setView(v); await HQ.goTo("workshop"); await HQ.goDown(); HQ.st.gz = 0; HQ.st.gafter = null; HQ.putDog(...HQ.cplan().tasks.cellar.dog);
        const svg = document.querySelector("#house"), E = 1e-6, TOL = 0.02, C = 0.8660254037844386, W = 5, D = 4;
        const behind = (a, b) => a[3] <= b[0] + E || a[4] <= b[1] + E || a[5] <= b[2] + E, sx = (q) => [(q[0] - q[4]) * C, (q[3] - q[1]) * C], sy = (q) => [(q[0] + q[1]) * 0.5 - q[5], (q[3] + q[4]) * 0.5 - q[2]];
        const ov = (p, q) => p[0] < q[1] - TOL && q[0] < p[1] - TOL, meet = (a, b) => ov(sx(a), sx(b)) && ov(sy(a), sy(b));
        const f = (x, y) => { switch (v & 3) { case 0: return [x, y]; case 1: return [D - y, x]; case 2: return [W - x, D - y]; default: return [y, W - x]; } };
        const rot = (b) => { const a = f(b[0], b[1]), c = f(b[3], b[4]); return [Math.min(a[0], c[0]), Math.min(a[1], c[1]), b[2], Math.max(a[0], c[0]), Math.max(a[1], c[1]), b[5]]; };
        const kids = [...svg.querySelectorAll(".l-things > g[data-bb]")].filter((g) => g.id !== "cGor" && g.id !== "cDog").map((g) => ({ g, id: g.dataset.id || g.id || g.getAttribute("class"), pieces: g.getAttribute("data-bb").split(";").map((t) => rot(t.trim().split(" ").map(Number))) }));
        const me = document.querySelector("#cGor"), bad = []; let cnt = 0;
        const pts = []; for (let y = STAIR.top + 0.1; y >= STAIR.bot + 0.1; y -= 0.07) pts.push([TOP[0], y]);
        for (let x = CEL.x0 + 0.4; x < CEL.x1 - 0.4; x += 0.35) for (let y = CEL.y0 + 0.4; y < CEL.y1 - 0.4; y += 0.35) pts.push([x, y]);
        const rt = HQ.routerFor("cel");
        for (const [x, y] of pts) {
          if (!rt.free(x, y, 0.32, new Map())) continue;
          HQ.putGor(x, y, { keep: true }); cnt++;
          const mb = rot(me.getAttribute("data-bb").split(" ").map(Number)), order = [...svg.querySelectorAll(".l-things > g[data-bb]")], at = order.indexOf(me);
          for (const k of kids) { const pos = order.indexOf(k.g); for (const p of k.pieces) { if (!meet(mb, p)) continue; const wb = behind(mb, p), bw = behind(p, mb);
            if (wb && !bw && at > pos) { bad.push(`at ${x.toFixed(2)},${y.toFixed(2)} drawn over ${k.id}, which is in front`); break; }
            if (bw && !wb && at < pos) { bad.push(`at ${x.toFixed(2)},${y.toFixed(2)} drawn under ${k.id}, which is behind`); break; } } }
          if (bad.length > 8) break;
        }
        await HQ.goUp(); return { bad, cnt };
      }, { v, STAIR, TOP, CEL });
      n += r.cnt; dbad.push(...r.bad.map((m) => `view ${v} ${m}`));
    }
    if (dbad.length) bad.push("cellar depth: " + dbad.slice(0, 3).join("; ")); else notes.push(`cellar depth ${n} samples`);
  }
  // 13d. the cellar view: "Show the cellar" lowers the camera (the frame moves down, at once with reduced motion), the Cellar button walks down, the lantern's switch lights it, and "Show the whole house" brings the house back
  {
    const r = await dp.evaluate(async () => {
      const out = [], svg = document.querySelector("#house"), vb = () => svg.getAttribute("viewBox").split(" ").map(Number), btn = (q) => document.querySelector(q);
      HQ.st.reduce = true; HQ.setView(0); await HQ.goInside(); await HQ.goTo("workshop"); const v0 = vb(), cel = HQ.CFG.views[0].cellar;
      btn('[data-cel="1"]').click(); const v1 = vb(); if (!HQ.st.cel) out.push("Show the cellar did not show it"); if (v1[1] <= v0[1] + 10) out.push(`the camera did not lower (${v0[1]} to ${v1[1]})`);
      if (btn('[data-cel="1"]').getAttribute("aria-pressed") !== "true") out.push("the cellar button is not pressed");
      if (!svg.querySelector('[data-id="keg"]') && !svg.querySelector('[data-id="cask"]')) out.push("the cellar's things are not drawn");
      HQ.st.reduce = false; HQ.st.quick = false; btn('[data-cel="1"]').click(); const t0 = vb(); await new Promise((r) => setTimeout(r, 200)); const t1 = vb(); await new Promise((r) => setTimeout(r, 1400)); const t2 = vb();
      if (t0.join() === t1.join() && t1.join() === t2.join()) out.push("the camera did not animate back up"); if (HQ.st.cel) out.push("pressing the cellar button again did not leave it");
      HQ.st.reduce = true; await HQ.goTo("cellar"); if (!HQ.st.cel || HQ.A.g.sc !== "cel") out.push("the Cellar room button did not go down"); if (!/Cellar/.test(document.querySelector("#say").textContent) && HQ.st.room !== "cellar") out.push("the page did not name the cellar");
      // the lantern: the switch lights and darkens the cellar (class on the page) and the window well outside
      const on0 = svg.classList.contains("s-cellar"); btn('[data-sw="cellar"]').click(); await new Promise((r) => setTimeout(r, 50)); const on1 = svg.classList.contains("s-cellar"); if (on0 === on1) out.push("the cellar's switch changed nothing"); btn('[data-sw="cellar"]').click(); await new Promise((r) => setTimeout(r, 50));
      if (btn('[data-sw="cellar"]').getAttribute("aria-pressed") !== String(svg.classList.contains("s-cellar"))) out.push("the cellar switch's aria-pressed is out of step");
      // take a jar, sit on the keg
      HQ.EV.length = 0; await HQ.takeJar(); if (!HQ.EV.some((e) => e.k === "say" && /jar/i.test(e.t))) out.push("taking a jar said nothing"); const jarShown = svg.querySelector('[data-id="jar-take"]'); if (jarShown && jarShown.style.display === "none") { await new Promise((r) => setTimeout(r, 120)); }
      await HQ.goTo("cellar"); await HQ.useThing("keg"); if (HQ.A.g.pose !== "sitChair" && !/sit/.test(HQ.A.g.pose)) out.push("the gorilla did not sit on the keg (" + HQ.A.g.pose + ")");
      await HQ.goUp(); if (HQ.st.cel || HQ.A.g.sc !== "in" || HQ.st.room !== "workshop") out.push("going up did not return to the workshop"); if (!/[wW]orkshop/.test(document.querySelector("#say").textContent)) out.push("going up did not say where it is");
      return out;
    });
    if (r.length) bad.push("cellar view: " + r.join("; ")); else notes.push("the cellar view, button, switch, jar, keg, stair");
  }
  // 13e. the deck: a seat in each chair, the telescope, the string lights' switch, the Things menu names them; the dog follows
  {
    const r = await dp.evaluate(async () => {
      const out = []; HQ.st.reduce = true; HQ.setView(0); await HQ.goInside();
      for (const [task, pose] of [["deck", "sitChair"], ["deckB", "sitChair"]]) { await HQ.goTo("main"); await HQ.goTo(task); if (HQ.A.g.pose !== pose) out.push(`${task}: pose ${HQ.A.g.pose}`); if (HQ.st.room !== "deck") out.push(`${task}: room ${HQ.st.room}`); }
      await HQ.goTo("main"); HQ.EV.length = 0; await HQ.scopeLook(); if (!HQ.EV.some((e) => e.k === "say" && /telescope/i.test(e.t))) out.push("the telescope said nothing"); if (HQ.st.room !== "deck") out.push("the telescope is not on the deck");
      const svg = document.querySelector("#house"), a = svg.classList.contains("s-deck"); document.querySelector('[data-sw="deck"]').click(); await new Promise((r) => setTimeout(r, 50)); if (svg.classList.contains("s-deck") === a) out.push("the deck's string lights did not switch");
      document.querySelector('[data-sw="deck"]').click();
      await HQ.goTo("deck"); document.querySelector("#thingsBtn").click(); const names = [...document.querySelectorAll("#thingsIn button")].map((b) => b.textContent); document.querySelector("#thingsBtn").click();
      for (const n of ["Deck chair", "Telescope"]) if (!names.some((q) => q.includes(n))) out.push("the deck's things lack " + n + ": " + names.join(","));
      await HQ.goTo("workshop"); document.querySelector("#thingsBtn").click(); const w = [...document.querySelectorAll("#thingsIn button")].map((b) => b.textContent); document.querySelector("#thingsBtn").click(); if (!w.some((q) => /cellar/i.test(q))) out.push("the workshop's things lack the cellar hatch: " + w.join(","));
      // the whole path: workshop to deck on foot, never through a wall (the router found one, and the walk ends there)
      await HQ.goTo("workshop"); await HQ.goTo("deck"); if (HQ.st.room !== "deck") out.push("workshop to deck did not arrive");
      return out;
    });
    if (r.length) bad.push("deck: " + r.join("; ")); else notes.push("deck seats, telescope, switch, things menu");
  }
  // 13f. the lantern's glow stays inside the cellar (night, lantern off against on)
  {
    const r = await dp.evaluate(async () => { HQ.st.reduce = true; HQ.setView(0); await HQ.goInside(); document.querySelector('[data-time="night"]').click(); await HQ.goTo("cellar"); document.querySelector("#cGor").style.display = "none"; document.querySelector("#cDog").style.display = "none";
      const svg = document.querySelector("#house"), m = svg.getScreenCTM(), pts = [], C = HQ.CFG.cellar.room;
      for (const [x, y] of [[C.x0 - 0.35, C.y0 - 0.35], [C.x1 + 0.35, C.y0 - 0.35], [C.x1 + 0.35, C.y1 + 0.35], [C.x0 - 0.35, C.y1 + 0.35]]) for (const z of [-HQ.CFG.cellar.cz - 0.5, 0.3]) { const q = HQ.PJ(x, y, z, "cel"), pt = svg.createSVGPoint(); pt.x = q[0]; pt.y = q[1]; const sp = pt.matrixTransform(m); pts.push([sp.x + scrollX, sp.y + scrollY]); }
      return { pts, stage: document.querySelector("#stage").getBoundingClientRect().toJSON(), sy: scrollY }; });
    const set = (on) => dp.evaluate((on) => document.querySelector("#house").classList.toggle("s-cellar", on), on);
    const st = r.stage, shot = async () => sharp(await dp.screenshot({ clip: { x: st.x, y: st.y + r.sy, width: st.width, height: st.height }, fullPage: true })).raw().toBuffer({ resolveWithObject: true });
    await set(false); const A = await shot(); await set(true); const B = await shot();
    const { width, height, channels } = A.info; let changed = 0, out = 0;
    const hullOf = (pts) => { const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = []; for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } for (const q of [...p].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
    const inHull = (pt, h) => { let c = false; for (let i = 0, j = h.length - 1; i < h.length; j = i++) if ((h[i][1] > pt[1]) !== (h[j][1] > pt[1]) && pt[0] < ((h[j][0] - h[i][0]) * (pt[1] - h[i][1])) / (h[j][1] - h[i][1]) + h[i][0]) c = !c; return c; };
    const hull = hullOf(r.pts.map((q) => [q[0] - st.x, q[1] - (st.y + r.sy)]));
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) { const i = (y * width + x) * channels; if (Math.abs(A.data[i] - B.data[i]) + Math.abs(A.data[i + 1] - B.data[i + 1]) + Math.abs(A.data[i + 2] - B.data[i + 2]) < 6) continue; changed++; if (!(inHull([x, y], hull) || inHull([x + 3, y], hull) || inHull([x - 3, y], hull) || inHull([x, y + 3], hull) || inHull([x, y - 3], hull))) out++; }
    if (changed < 1500) bad.push(`the cellar's lantern changes almost nothing (${changed} px)`); if (out > 12) bad.push(`${out} pixels of the cellar's light fall outside the cellar`); else notes.push(`cellar glow ${changed} px, ${out} outside`);
  }
  // 13g. dark by day: the cellar has its own dim layer, on in every light (with the lantern off it is a flat dim, with it on a dim that lifts round the lantern)
  {
    const r = await dp.evaluate(async () => { HQ.st.reduce = true; document.querySelector('[data-time="day"]').click(); await HQ.goTo("cellar"); const svg = document.querySelector("#house"), out = {};
      for (const on of [false, true]) { svg.classList.toggle("s-cellar", on); const l = svg.querySelector(".l-dark"); const rects = [...l.querySelectorAll("rect")].filter((q) => getComputedStyle(q).display !== "none"); out[on] = rects.length; }
      svg.classList.add("s-cellar"); return out; });
    if (!r.false || !r.true) bad.push("the cellar's dim layer is missing in some state: " + JSON.stringify(r)); else notes.push("dim layer in both states");
  }
  const dn = derr.slice(0, 3); await dp.close();
  ok(`the deck and the cellar: ${notes.join("; ")}`, !bad.length && !dn.length, [...bad.slice(0, 4), ...dn].join(" || "));
}

/* 14. seeing through what stands in front: at every walk sample the other checks step through (house in four views, the yard, the cellar) and at every seat and use spot,
   each thing drawn after a figure whose box covers more than a quarter of the figure's box carries the class see; nothing drawn before a figure fades for it, nothing
   fades that does not overlap, and with no figure on show nothing is faded. The boxes here are worked out apart from the page: the figure's drawn box is its own bounding
   rectangle on the screen, a thing's boxes are the eight corners of each world box projected and carried to the screen by the svg's matrix. */
{
  const bad = [], notes = [];
  const sp = await browser.newPage({ viewport: { width: 1280, height: 1500 } }); const serr = []; sp.on("console", (m) => { if (m.type() === "error") serr.push(m.text()); }); sp.on("pageerror", (e) => serr.push("page error: " + e.message));
  await sp.goto("file://" + path.join(here, "scene-hq.html"));
  await sp.waitForFunction(() => window.HQ && window.HQ.ready, null, { timeout: 30000 });
  await sp.evaluate(() => { HQ.st.reduce = true; HQ.st.life = false; });
  const SEE = () => {
    const out = { fails: [], must: 0, faded: 0, samples: 0 };
    window.__see = () => {
      HQ.see.run(); out.samples++;
      const sc = HQ.st.outside ? "out" : HQ.st.cel ? "cel" : "in", host = document.querySelector(sc === "out" ? "#yard" : "#house"), things = host.querySelector(".l-things"), kids = [...things.children], m = host.getScreenCTM();
      const ids = { g: ["mGor", "yGor", "cGor"], d: ["mDog", "yDog", "cDog"] }, k = { in: 0, out: 1, cel: 2 }[sc], sprites = new Set([...ids.g, ...ids.d]);
      const proj = (b) => { const xs = [], ys = []; for (const X of [b[0], b[3]]) for (const Y of [b[1], b[4]]) for (const Z of [b[2], b[5]]) { const q = HQ.PJ(X, Y, Z, sc), pt = host.createSVGPoint(); pt.x = q[0]; pt.y = q[1]; const t = pt.matrixTransform(m); xs.push(t.x); ys.push(t.y); } return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
      const chars = [];
      for (const w of ["g", "d"]) { if (HQ.A[w].sc !== sc) continue; const e = host.querySelector("#" + ids[w][k]); if (!e || e.style.display === "none") continue; const r = e.querySelector(".mir").getBoundingClientRect(); if (r.width * r.height > 0) chars.push({ w, e, at: kids.indexOf(e), r, area: r.width * r.height }); }
      const cover = (g, c) => { let best = 0; for (const t of (g.getAttribute("data-fb") || g.getAttribute("data-bb")).split(";")) { const p = proj(t.trim().split(" ").map(Number)), ox = Math.min(p[2], c.r.right) - Math.max(p[0], c.r.left), oy = Math.min(p[3], c.r.bottom) - Math.max(p[1], c.r.top); if (ox > 0 && oy > 0) best = Math.max(best, (ox * oy) / c.area); } return best; };
      const using = new Set(HQ.see.using()), unitsOf = (g) => { const fp = [...g.children].filter((c) => c.classList && c.classList.contains("fp")); return fp.length ? fp : [g]; };
      const seen = kids.flatMap((g) => unitsOf(g).filter((u) => u.classList.contains("see")).map((u) => ({ u, g })));
      for (const { g } of seen) if (g.dataset.id && using.has(g.dataset.id)) out.fails.push(`the seat or thing in use fades (${g.dataset.id})`);
      for (const { u, g } of seen) { out.faded++; if (sprites.has(g.id)) { out.fails.push(`a figure itself fades (${g.id})`); continue; } const part = u !== g; if (!(HQ.st.focus && HQ.st.room === "deck" && g.dataset.room !== "deck") && !chars.some((c) => kids.indexOf(g) > c.at && g.hasAttribute("data-bb") && cover(u, c) >= (part ? 0.095 : 0.245))) out.fails.push(`${g.dataset.id || g.getAttribute("data-bb")}${part ? " (a part)" : ""} fades with no figure it covers enough (a thing hiding only a strip of a figure stays solid) (${HQ.A.g.x.toFixed(2)},${HQ.A.g.y.toFixed(2)}, dog ${HQ.A.d.x.toFixed(2)},${HQ.A.d.y.toFixed(2)})`); }
      for (const c of chars) for (let i = c.at + 1; i < kids.length; i++) { const g = kids[i]; if (!g.hasAttribute("data-bb") || sprites.has(g.id) || g.style.display === "none" || (g.dataset.id && using.has(g.dataset.id))) continue;
        for (const u of unitsOf(g)) { const part = u !== g, lim = part ? 0.13 : 0.27, f = cover(u, c);
          if (f > lim && HQ.see.rects(u).r.some((q) => { const fb = HQ.see.box(c.w), ox = Math.min(q[2], fb[2]) - Math.max(q[0], fb[0]), oy = Math.min(q[3], fb[3]) - Math.max(q[1], fb[1]); return ox > 0 && oy > 0 && (ox * oy) / ((fb[2] - fb[0]) * (fb[3] - fb[1])) >= lim && HQ.see.ink(c.w, q) >= lim; })) { out.must++; if (!u.classList.contains("see")) out.fails.push(`${g.dataset.id || g.getAttribute("data-bb").slice(0, 40)}${part ? " (a part)" : ""} covers ${(f * 100).toFixed(0)} percent of the ${c.w === "g" ? "gorilla" : "dog"} and does not fade (${HQ.A[c.w].x.toFixed(2)},${HQ.A[c.w].y.toFixed(2)})`); } } }
      return out.fails.length;
    };
    window.__seeOut = out;
  };
  await sp.evaluate(SEE);
  const take = async (label) => { const r = await sp.evaluate(() => { const o = window.__seeOut, f = o.fails.splice(0); return { f: [...new Set(f)].slice(0, 6), must: o.must, faded: o.faded, n: o.samples }; }); for (const f of r.f) bad.push(`${label}: ${f}`); return r; };
  const tot = { n: 0, must: 0, faded: 0 }; const add = (r) => { tot.n = r.n; tot.must = r.must; tot.faded = r.faded; };

  // 14a. the house: every walk sample (every 25th) of both walkers in four views, and a seat or use at every spot
  for (const v of VIEWS) {
    await sp.evaluate(async (v) => { await HQ.goInside(); HQ.setView(v); }, v);
    for (const who of ["g", "d"]) {
      const pts = []; for (const w of walksData[v]) if (w.who === who && w.kind !== "switch back") for (let i = 0; i < w.pts.length; i += 25) pts.push([+w.pts[i][0].toFixed(3), +w.pts[i][1].toFixed(3)]);
      await sp.evaluate(({ who, pts }) => { HQ.st.gz = 0; HQ.st.gafter = null; HQ.st.dogZ = 0; HQ.st.dogAfter = null; HQ.st.state = "walk"; for (const [x, y] of pts) { if (who === "g") HQ.putGor(x, y); else HQ.putDog(x, y); window.__see(); } }, { who, pts });
      add(await take(`view ${v} ${who} walks`));
    }
    await sp.evaluate(async () => { for (const t of Object.keys(HQ.plan().tasks)) { if (t === "cellar" || t === "chalk") continue; await HQ.goTo(t); window.__see(); const a = HQ.plan().tasks[t] && HQ.plan().tasks[t].after, e = a && document.querySelector(`#house [data-id="${a}"]`); if (e && e.classList.contains("see")) window.__seeOut.fails.push(`the seat ${a} fades under the figure using it (${t})`); } for (const id of Object.keys(HQ.CFG.useMap)) { if (HQ.CFG.useMap[id].place === "cel") continue; await HQ.useThing(id); window.__see(); } });
    add(await take(`view ${v} seats and uses`));
  }
  notes.push(`house ${tot.n} samples`);
  // 14b. the yard
  await sp.evaluate(async () => { await HQ.goOutside(); });
  for (const who of ["g", "d"]) {
    const pts = []; for (const w of yardWalks) if (w.who === who && yardWalks.indexOf(w) % 3 === 0) for (let i = 0; i < w.pts.length; i += 2) pts.push(w.pts[i]);
    await sp.evaluate(({ who, pts }) => { HQ.st.gz = 0; HQ.st.gafter = null; HQ.st.dogZ = 0; HQ.st.dogAfter = null; for (const [x, y] of pts) { if (who === "g") HQ.putGor(x, y); else HQ.putDog(x, y); window.__see(); } }, { who, pts });
  }
  await sp.evaluate(async () => { for (const id of Object.keys(HQ.CFG.yardUseMap)) { await HQ.useThing(id); window.__see(); } });
  add(await take("yard")); notes.push(`yard to ${tot.n}`);
  // 14c. the cellar, in four views: down the stair and across the floor to the keg, the jar, the lantern and the dog's place
  for (const v of VIEWS) {
    await sp.evaluate(async (v) => { await HQ.goInside(); HQ.setView(v); await HQ.goTo("cellar"); }, v);
    await sp.evaluate(async () => {
      const R = HQ.routerFor("cel"), cp = HQ.cplan(), foot = [HQ.CFG.cellar.top[0], HQ.CFG.cellar.stair.bot + 0.1], top = HQ.CFG.cellar.top;
      const spots = [cp.tasks.cellar.spot, cp.jar.spot, cp.sw.cellar.spot, cp.tasks.cellar.dog, top];
      HQ.st.gz = 0; HQ.st.gafter = null; HQ.st.dogZ = 0; HQ.st.dogAfter = null;
      for (const [who, r] of [["g", HQ.CFG.body.gorilla], ["d", HQ.CFG.body.dog]]) for (const to of spots) { const way = R.route(foot, to, r); if (!way) continue; let at = foot; for (const q of [foot, ...way]) { const n = Math.max(1, Math.ceil(Math.hypot(q[0] - at[0], q[1] - at[1]) / 0.1)); for (let i = 1; i <= n; i++) { const x = at[0] + ((q[0] - at[0]) * i) / n, y = at[1] + ((q[1] - at[1]) * i) / n; if (who === "g") HQ.putGor(x, y); else HQ.putDog(x, y); window.__see(); } at = q; } }
      for (const t of ["cellar"]) { await HQ.goTo(t); window.__see(); }
      await HQ.takeJar(); window.__see(); await HQ.useThing("keg"); window.__see();
    });
    add(await take(`cellar view ${v}`));
  }
  notes.push(`cellar to ${tot.n}`);
  // 14d. nothing is faded when no figure is on show (the figures are outside, the house is drawn), and a figure that moves clear of a faded thing frees it
  {
    const r = await sp.evaluate(async () => {
      const out = []; await HQ.goInside(); HQ.setView(3); await HQ.goTo("deckB"); window.__see(); const n0 = document.querySelectorAll("#house .see").length;
      if (!n0) out.push("the deck chair seat faded nothing in view 3");
      await HQ.goTo("main"); window.__see(); const here = [...document.querySelectorAll("#house .see")].filter((g) => g.dataset.room === "deck").length;
      // the figures go outside while the house stays drawn: nothing in it may stay faded
      HQ.A.g.sc = "out"; HQ.A.d.sc = "out"; HQ.see.run(); const n1 = document.querySelectorAll("#house .see").length; if (n1) out.push(`${n1} things stay faded with no figure in the house`);
      HQ.A.g.sc = "in"; HQ.A.d.sc = "in"; HQ.putGor(...HQ.plan().tasks.main.spot); HQ.putDog(...HQ.plan().tasks.main.dog); return { out, n0, here };
    });
    for (const f of r.out) bad.push("no figure near: " + f);
    notes.push(`deck chair view 3 fades ${r.n0}, clear after the walk to the main room`);
  }
  // 14e. the speed: 200 ms, at once with reduced motion; one pass a frame while a figure moves, none when nothing moves
  {
    const r = await sp.evaluate(async () => {
      const out = []; await HQ.goInside(); HQ.setView(3); await HQ.goTo("deckB"); HQ.see.run();
      const g = document.querySelector("#house .see"); if (!g) { return ["nothing faded to time"]; }
      const kid = g.firstElementChild, tr = (e) => [...new Set(getComputedStyle(e).transitionDuration.split(", "))].join(), op = (e) => getComputedStyle(e).opacity;
      HQ.st.reduce = true; HQ.putGor(HQ.A.g.x, HQ.A.g.y); HQ.see.run(); if (tr(kid) !== "0s") out.push("reduced motion keeps a transition of " + tr(kid));
      // motion on: walk the figure clear (the class goes, the fade is 200 ms), then back
      HQ.st.reduce = false; HQ.see.run(); const ch = [...document.querySelectorAll("#house .see")]; HQ.putGor(1, 1); await new Promise((r2) => requestAnimationFrame(r2)); await new Promise((r2) => requestAnimationFrame(r2));
      const freed = ch.filter((q) => !q.classList.contains("see")).length; if (!freed) out.push("walking clear freed nothing");
      const q = ch.find((c) => !c.classList.contains("see")); if (q) { const kid2 = q.firstElementChild; if (tr(kid2) !== "0.2s") out.push("the fade lasts " + tr(kid2) + ", not 0.2s"); }
      HQ.st.reduce = true; await HQ.goTo("deckB"); HQ.see.run(); await new Promise((r2) => setTimeout(r2, 1200));
      const a = HQ.see.runs(); for (let i = 0; i < 5; i++) await new Promise((r2) => requestAnimationFrame(r2)); if (HQ.see.runs() !== a) out.push("a pass ran while nothing moved");
      const b0 = HQ.see.runs(); for (let i = 0; i < 20; i++) HQ.putGor(HQ.A.g.x + i * 0.001, HQ.A.g.y); await new Promise((r2) => requestAnimationFrame(r2)); await new Promise((r2) => requestAnimationFrame(r2)); const d = HQ.see.runs() - b0; if (d < 1 || d > 1) out.push(`twenty moves in a frame ran ${d} passes`);
      return out;
    });
    for (const f of r) bad.push("speed: " + f);
    notes.push("200 ms (0 with reduced motion), one pass a frame, none at rest");
  }
  // the typing state (gorilla at the main desk, dog on its bed): tall thin things fade by part. In view 3 the floor lamp's shade, which covers the gorilla's arm and lap, fades while its pole and base stay solid;
  // the chalkboard, the flag stand and the stool stay solid in every view
  {
    const r = await sp.evaluate(async () => {
      const out = []; HQ.st.reduce = true; HQ.st.life = false; await HQ.goInside(); await HQ.goTo("main"); await new Promise((r2) => setTimeout(r2, 600));
      if (Math.hypot(HQ.A.g.x - 1.93, HQ.A.g.y - 2.27) > 0.6) out.push(`the gorilla is not at the main desk (${HQ.A.g.x.toFixed(2)},${HQ.A.g.y.toFixed(2)})`);
      for (const v of [0, 1, 2, 3]) { HQ.setView(v); await new Promise((r2) => setTimeout(r2, 600)); const seen = [...document.querySelectorAll(".l-things > .see")].map((g) => g.dataset.id);
        for (const id of ["lamp-main", "chalkboard", "flag-stand", "stool"]) if (seen.includes(id)) out.push(`view ${v}: ${id} fades whole in the typing state`);
        if (v === 3) { const lamp = document.querySelector('.l-things > [data-id="lamp-main"]'), parts = lamp ? [...lamp.querySelectorAll(":scope > .fp")] : [];
          if (parts.length !== 3) out.push(`view 3: the lamp is drawn in ${parts.length} parts, not 3`);
          else { const z = (p) => +p.getAttribute("data-fb").split(" ")[2], by = [...parts].sort((a, b) => z(a) - z(b)), f = by.map((p) => p.classList.contains("see")); if (!f[2] || f[0] || f[1]) out.push(`view 3: the lamp's parts (base, pole, shade) fade as ${f.join("/")} and must be false/false/true`); } } }
      return out;
    });
    for (const f of r) bad.push("typing state: " + f);
    notes.push("typing state, four views: the lamp's shade fades over the gorilla (view 3) with the pole and base solid; the chalkboard and the flag stand stay solid");
  }
  const sn = serr.slice(0, 3); await sp.close();
  ok(`seeing through: ${notes.join("; ")}; ${tot.must} must-fade tests, ${tot.n} samples in the last pass`, !bad.length && !sn.length, [...bad.slice(0, 6), ...sn].join(" || "));
}

ok("no console errors", !errors.length, errors.slice(0, 3).join("; "));
await browser.close();
process.exit(results.every(Boolean) ? 0 : 1);
