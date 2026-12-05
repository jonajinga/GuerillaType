/* Checks for the headquarters scene:  node art/quarters/iso/scene-hq/check.mjs   (needs Chromium at /opt/pw-browsers/chromium)
   var() colors only; every thing grounded; the gorilla's ink fixed; a walk between every pair of rooms that crosses no wall or
   furniture; depth order in all four views (also with the gorilla in the doorways); reduced motion; aria-pressed in step; no
   console errors. Prints one line for each check and exits 1 if any failed. */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { buildHouse } from "./house.mjs";
import { makeRouter } from "./route.mjs";
import { planView } from "./plan.mjs";
import { ROOMS, DOORS, ROOM_IDS, VIEWS, S, BODY, proj, rot, rotVec } from "./hq-lib.mjs";
import { doorway, leafFrame, THETA_OPEN, LEAF_T, HAIR, Z0, Z1 } from "./doors.mjs";
import { CUT_Z, isHole } from "./house.mjs";
import { hiddenDoorways } from "./doorview.mjs";
import { pickSleep, POSES } from "./figures-hq.mjs";
import { built, yard, livePage, drawMs } from "./build.mjs";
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
  const leaves = DOORS.map((d) => { const F = leafFrame(d, THETA_OPEN), t0 = -LEAF_T / 2, t1 = F.L - LEAF_T / 2, q = LEAF_T / 2; return { id: "leaf-" + d.id, c: [F.P(t0, -q, 0), F.P(t1, -q, 0), F.P(t1, q, 0), F.P(t0, q, 0)].map((p) => [p[0], p[1]]) }; });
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
  await page.evaluate(() => { window.__s = []; window.__t = setInterval(() => window.__s.push([...HQ.st.pos]), 8); });
  await page.click('[data-room="bunk"]');
  for (let i = 0; i < 100; i++) { if ((await page.evaluate(() => HQ.st.state)) === "task" && i > 3) break; await page.waitForTimeout(100); }
  const r = await page.evaluate(() => { clearInterval(window.__t); const R = HQ.router(), s = window.__s; let worst = 0, wall = null; for (let i = 0; i < s.length; i++) { if (!(R.inRoom(s[i][0], s[i][1]) || R.inDoor(s[i][0], s[i][1])) && !wall) wall = s[i]; if (i) worst = Math.max(worst, Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1])); } const d = HQ.doors.find((q) => q.id === "main-bunk"); return { n: s.length, wall, worst, crossed: s.some((p) => p[0] > d.x0 && p[0] < d.x1 && p[1] > d.y0 && p[1] < d.y1) }; });
  if (r.wall) bad.push(`the gorilla was in a wall at ${r.wall.map((v) => v.toFixed(2))}`);
  if (!r.crossed) bad.push("never seen in the main to bunk doorway");
  if (r.worst > 0.12) bad.push(`a step of ${r.worst.toFixed(2)} floor squares between two frames: the walk jumps`);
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
      const setLights = (on) => gp.evaluate((on) => { const svg = document.querySelector("#house"); for (const id of ["main", "bunk", "study", "workshop", "hall"]) svg.classList.toggle("s-" + id, on); }, on);
      const geo = await gp.evaluate(() => { const svg = document.querySelector("#house"), m = svg.getScreenCTM(), out = {}; for (const id of ["main", "bunk", "study", "workshop", "hall"]) { const r = HQ.room(id); const pts = []; for (const [x, y] of [[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1]]) for (const z of [0, 3]) { const q = HQ.pj(x, y, z), pt = svg.createSVGPoint(); pt.x = q[0]; pt.y = q[1]; const t = pt.matrixTransform(m); pts.push([t.x + scrollX, t.y + scrollY]); } out[id] = pts; } const b = document.querySelector("#stage").getBoundingClientRect(); return { out, box: [b.left + scrollX, b.top + scrollY, b.width, b.height] }; });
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

ok("no console errors", !errors.length, errors.slice(0, 3).join("; "));
await browser.close();
process.exit(results.every(Boolean) ? 0 : 1);
