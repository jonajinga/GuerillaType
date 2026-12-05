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
import { ROOMS, DOORS, ROOM_IDS, VIEWS, S } from "./hq-lib.mjs";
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
  ok("every thing grounded", !bad.length, bad.slice(0, 4).join("; "));
}

/* 3. walks between every pair of rooms, in every view (the seat and so the furniture changes with the view) */
{
  const bad = []; let walks = 0;
  for (const v of VIEWS) {
    const h = buildHouse({ view: v, S, pre: "h" }), pl = planView(h, S), router = makeRouter({ rooms: ROOMS, doors: DOORS, obstacles: pl.obstacles });
    const spots = {}; for (const id of ROOM_IDS) spots[id] = pl.tasks[id].spot;
    for (const a of ROOM_IDS) for (const b of ROOM_IDS) {
      if (a === b) continue; walks++;
      const route = router.route(spots[a], spots[b]);
      if (!route) { bad.push(`view ${v}: ${a} to ${b} has no way`); continue; }
      const pts = [spots[a], ...route], skip = pl.obstacles.filter((o) => [spots[a], spots[b]].some((p) => p[0] >= o.x0 && p[0] <= o.x1 && p[1] >= o.y0 && p[1] <= o.y1));
      for (let i = 1; i < pts.length; i++) {
        const [p, q] = [pts[i - 1], pts[i]], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.05);
        for (let k = 0; k <= n; k++) {
          const x = p[0] + ((q[0] - p[0]) * k) / n, y = p[1] + ((q[1] - p[1]) * k) / n;
          if (![[0, 0], [0.03, 0], [-0.03, 0], [0, 0.03], [0, -0.03]].some(([a, b]) => router.inRoom(x + a, y + b) || router.inDoor(x + a, y + b))) { bad.push(`view ${v}: ${a} to ${b} crosses a wall at ${x.toFixed(2)},${y.toFixed(2)}`); k = n; i = pts.length; break; }
          const hit = pl.obstacles.find((o) => !skip.includes(o) && x > o.x0 - 0.1 && x < o.x1 + 0.1 && y > o.y0 - 0.1 && y < o.y1 + 0.1);
          if (hit) { bad.push(`view ${v}: ${a} to ${b} crosses ${hit.id}`); k = n; i = pts.length; break; }
        }
      }
    }
    // the switches and the dog's places can be reached too
    for (const id of ROOM_IDS) for (const [what, pt] of [["switch", pl.sw[id].spot], ["dog place", pl.tasks[id].dog]]) if (!router.route(spots.main, pt)) bad.push(`view ${v}: no way to the ${id} ${what}`);
  }
  ok(`a walk between every pair of rooms (${walks} walks, 4 views)`, !bad.length, bad.slice(0, 4).join("; "));
}

/* the browser checks */
const require = createRequire(import.meta.url);
let chromium;
for (const p of ["playwright", "/home/user/GuerillaType/node_modules/playwright"]) { try { ({ chromium } = require(p)); break; } catch {} }
fs.writeFileSync(path.join(here, "scene-hq.html"), livePage());
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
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

/* 5. depth order in all four views, with the gorilla and the dog at every room's place and half way along a doorway */
{
  const bad = []; let tested = 0;
  for (const v of VIEWS) {
    await page.evaluate((v) => HQ.setView(v), v);
    const stops = await page.evaluate(() => { const pl = HQ.plan(); const o = []; for (const id of ["main", "bunk", "study", "workshop", "hall"]) o.push({ at: pl.tasks[id].spot, label: id }); for (const d of HQ.doors) o.push({ at: [(d.x0 + d.x1) / 2, (d.y0 + d.y1) / 2], label: "door " + d.id }); return o; });
    for (const stop of stops) {
      const r = await page.evaluate(({ stop, v }) => {
        HQ.st.state = "walk"; HQ.st.mir = false; HQ.st.pose = "walk1"; HQ.putGor(stop.at[0], stop.at[1]);
        const svg = document.querySelector("#house"), nodes = [...svg.querySelectorAll(".l-things > g[data-bb]")];
        const bb = (g) => g.getAttribute("data-bb").split(";").map((s) => s.trim().split(" ").map(Number));
        const rot = (x, y) => { switch (v) { case 0: return [x, y]; case 1: return [4 - y, x]; case 2: return [5 - x, 4 - y]; default: return [y, 5 - x]; } };
        const box = (b) => { const a = rot(b[0], b[1]), c = rot(b[3], b[4]); return [Math.min(a[0], c[0]), Math.min(a[1], c[1]), b[2], Math.max(a[0], c[0]), Math.max(a[1], c[1]), b[5]]; };
        const behind = (a, b) => a[3] <= b[0] + 1e-6 || a[4] <= b[1] + 1e-6 || a[5] <= b[2] + 1e-6;
        const out = [], rects = nodes.map((g) => g.getBoundingClientRect());
        const me = nodes.findIndex((g) => g.id === "mGor");
        for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
          if (nodes[i].getAttribute("data-bb").includes(";") || nodes[j].getAttribute("data-bb").includes(";")) continue;        // merged sills
          const A = rects[i], B = rects[j]; if (A.right <= B.left || B.right <= A.left || A.bottom <= B.top || B.bottom <= A.top) continue;
          if (i !== me && j !== me && nodes[i].id !== "mDog" && nodes[j].id !== "mDog") continue;                                    // the static order is the kit's; check the moving ones
          const bi = box(bb(nodes[i])[0]), bj = box(bb(nodes[j])[0]);
          if (behind(bj, bi) && !behind(bi, bj) && !(nodes[i].dataset.id === "stool" || nodes[j].dataset.id === "stool")) out.push(`${nodes[j].id || nodes[j].dataset.id} is drawn over ${nodes[i].id || nodes[i].dataset.id}`);
        }
        return out;
      }, { stop, v });
      tested++; for (const m of r) bad.push(`view ${v} at ${stop.label}: ${m}`);
    }
  }
  ok(`depth order (the moving gorilla, 4 views, ${tested} stops)`, !bad.length, bad.slice(0, 4).join("; "));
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
  await page.click('[data-room="bunk"]');
  let crossed = false, minD = 9;
  for (let i = 0; i < 80; i++) {
    const p = await page.evaluate(() => ({ at: HQ.st.pos, state: HQ.st.state, ok: (() => { const r = HQ.router(); return r.inRoom(HQ.st.pos[0], HQ.st.pos[1]) || r.inDoor(HQ.st.pos[0], HQ.st.pos[1]); })() }));
    if (!p.ok) { bad.push(`the gorilla was in a wall at ${p.at.map((v) => v.toFixed(2))}`); break; }
    if (p.at[0] > -0.3 && p.at[0] < 0.05) crossed = true;
    if (p.state === "task") break; await page.waitForTimeout(100);
  }
  if (!crossed) bad.push("never seen in the main to bunk doorway");
  await page.click('[data-room="hall"]'); await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(here, "stills", "walk-frame.png") });
  await page.click('[data-sw="study"]'); const before = await page.evaluate(() => HQ.st.on.has("study")); await page.waitForTimeout(100); await page.click('[data-sw="study"]'); await page.waitForTimeout(500);
  const after = await page.evaluate(() => HQ.st.on.has("study")); if (before === after) bad.push("a second press did not finish the switch at once");
  ok("live walk through a doorway; a second press finishes", !bad.length, bad.slice(0, 3).join("; "));
}

ok("no console errors", !errors.length, errors.slice(0, 3).join("; "));
await browser.close();
process.exit(results.every(Boolean) ? 0 : 1);
