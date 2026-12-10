/* The house, the inside, stays quick (WQ10, plans/wq10-phase45.md, phase 5).

   The worst case: Field headquarters with every place filled by the heaviest thing there is for it, eight trophies, the lamp
   on, at night, at 390 and 1280 px, in a browser whose CPU is slowed four times. One cold load, then five turns and two
   reframes (Whole house, then a room). The page itself sets the marks this reads (pages/quarters-page.js):
   q-house:start, q-house:built and q-house:painted, then q-turn:start and q-turn:painted.

     Build to painted        at most LIMIT.build ms      q-house:start to q-house:painted
     House painted           at most LIMIT.painted ms    q-house:painted, from the start of the navigation
     A turn                  median at most LIMIT.turnMedian ms, worst at most LIMIT.turnWorst ms
                             q-turn:start (the click) to q-turn:painted
     A reframe               at most LIMIT.slowFrames of its frames over 33 ms
     A canvas                the room (plans/world.md, phase 2) is a canvas with no svg of its own, and three seconds of
                             walking have no frame over WALK_FRAME ms after the last (the old, small size: 390 and 1280 px)
                             and the scene's own work in a frame (the time inside draw(), world/scene.js) has a median of at
                             most WORK.median ms and a 95th percentile of at most WORK.p95 ms: this machine has no graphics
                             card, so the gap between frames measures its software drawing as much as the site
     The four views          drawn ahead, the pictures of each and the one canvas shown, hold at most MEMORY_MB MB
     A thing held            (release 400) moved by the mouse for a second and a half: drawn on every frame, no frame over WALK_FRAME
                             ms, no draws of the room, its squares' layer at most WORK.median ms a painting, within 2 px of the pointer

   Since phase 6 the worst case also holds the largest keyboard (full size, with the build's underglow, mat, cable and rest) on
   the desk and the largest pet (the panther in a crate). Their chunks arrive after the first draw, which is drawn at once without
   them, so the limits hold for every draw of the load, the one with both among them.

   Each limit is the lower of the brief's figure and one and a half times the first measured value (FIRST below; notes/gate-timings.md).
   Phase 7 adds the Lodge from outside (the largest of the first four steps) and Field headquarters from outside (the new drawing, at the heaviest season, at night), at 390 and 1280 px in the same
   slowed browser: from the chunk arriving to the outside painted at most OUTSIDE.ms (the page's marks q-outside:loaded and
   q-outside:painted, set whenever the page draws the new outside), and at most OUTSIDE.elements svg elements.
   The fullest outside, the Bungalow in spring at night with a door, a roof and a yard thing placed, is held to the same limits,
   timed from the things' own chunk loaded (q-outside-things:loaded) to the outside painted with them.

   Skipped, and said so, without BASE_URL.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-quarters-perf.mjs   (npm run quarters-perf) */

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 300) : ""}`); if (ok) pass++; else fail++; };

/* The brief's figures, and the first measurement of each (7 December 2026, this container, CPU slowed four times, the worse
   of 390 and 1280 px). A limit is the lower of the brief's figure and 1.5 times the first measurement (notes/gate-timings.md). */
const BRIEF = { build: 500, painted: 2500, turnMedian: 200, turnWorst: 300, slowFrames: 0.1, elements: 1600 };
/* slowFrames was measured again after the polish (plans/wq10-build.md, "Before the release"): each room's parts became one group,
   so the rooms out of focus can be dimmed, and a group ends a run of same-colored paths, about 160 elements more. Six runs at
   1280 px gave 6.4 to 8.1 percent, against 3.6 to 5.3 for the house before it, so the brief's 10 percent is now the limit. */
const FIRST = { build: 346.6, painted: 1965.1, turnMedian: 121.7, turnWorst: 124.9, slowFrames: 0.071, elements: 1292 };
/* The turns were measured again with the keyboard and the pet in the house (phase 6): 145 to 150 ms at 390 px and 144 to 211 ms
   at 1280 px, against 122 to 125 for the house without them, so the turn limits are the brief's 200 and 300. The first draw is still
   held to the build limit; the draw that adds the chunks is held to REDRAW. */
FIRST.turnMedian = BRIEF.turnMedian / 1.5; FIRST.turnWorst = BRIEF.turnWorst / 1.5;
const REDRAW = 1000, WITH_CHUNKS = 3000; // the chunks are asked for once the first drawing is painted (it measured 2.1 s; the house with them 2.4 to 2.6 s)
const LIMIT = Object.fromEntries(Object.entries(BRIEF).map(([k, v]) => [k, Math.min(v, Math.round(FIRST[k] * 1.5 * 1000) / 1000)]));
const SLOW = 4;
/* Field headquarters from outside (plans/wq10-phase7-outside.md): from the chunk loaded to painted, and the drawing's elements */
const OUTSIDE = { ms: 500, elements: 1600 };

if (!B) {
  console.log("\n(quarters-perf skipped: no BASE_URL. Serve _site and set BASE_URL to run it.)");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(0);
}

const { chromium } = await import("./lib/gate-browser.mjs");
const { more, pickRoom } = await import("./lib/world-page.mjs");
const browser = await chromium.launch();
const errors = [];
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor((s.length - 1) / 2)]; };
const round = (v) => Math.round(v * 10) / 10;

/* the heaviest thing for each place, found at Field headquarters in a page at full speed, and the profile that owns them all */
async function fillAll(page) {
  const picks = await page.evaluate(async () => {
    const H = await import("/assets/js/quarters/iso/house.js");
    const Q = await import("/assets/js/engine/quarters.js");
    const out = {};
    for (const pl of H.PLACE_ORDER) {
      if (pl === "keyboard" || pl === "art") continue;
      let best = null;
      for (const t of Q.THINGS.filter((x) => x.place === pl && !x.kind)) {
        let n = 0;
        for (const view of [0, 1, 2, 3]) n = Math.max(n, H.buildHouse({ step: 5, view, places: { [pl]: t.id }, state: {} }).elements);
        if (!best || n > best.n) best = { id: t.id, n };
      }
      if (best) out[pl] = best.id;
    }
    delete out.pet;
    return out;
  });
  await page.evaluate(async (picks) => {
    const m = await import("/assets/js/profiles.js");
    const f = await import("/assets/js/util/format.js");
    const now = new Date();
    m.updateActive((x) => {
      x.daily = {}; x.sessions = [];
      for (let n = 21; n >= 0; n--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, 9);
        x.daily[f.localDayIso(d)] = { sessions: 6, timeMs: 20 * 60000, chars: 6000 };
        for (let k = 0; k < 6; k++) x.sessions.push({ id: `s_${n}_${k}`, at: new Date(Math.min(d.getTime() + k * 60000, now.getTime() - 60000 * (k + 1))).toISOString(), mode: "time", wpm: 40 + k, raw: 44, acc: 97, cons: 80, chars: 600, correct: 570, errors: 18, durationMs: 60000 });
      }
      x.sessions.sort((a, b) => (a.at < b.at ? 1 : -1));
      x.lifetime = { ...(x.lifetime || {}), sessions: x.sessions.length };
      x.achievements = ["days-10", "days-30", "days-100", "days-250", "time-5h", "time-25h", "time-100h", "wpm-100", "streak-365", "lesson-500", "streak-100"];
      const own = [2, 3, 4, 5].map((n) => `q:step-${n}`).concat(Object.values(picks).map((id) => `q:${id}`));
      /* the largest keyboard and the largest pet: a full-size board wearing a mat, a cable and a rest, its underglow lit by the build, and the panther in a crate */
      const gear = ["keyboard-form-full", "keyboard-mat-navy", "keyboard-cable-red", "keyboard-rest-leather"];
      const all = own.concat(gear, ["q:animal-panther", "q:home-crate"]);
      x.depot = { bought: Object.fromEntries(all.map((id) => [id, { at: new Date(now.getTime() - 86400000).toISOString(), price: 50 }])), banked: {}, drops: {} };
      x.preferences = { ...(x.preferences || {}), picture: "m:head:grin:teal", quarters: { places: { ...picks, keyboard: "keyboard-form-full", pet: "animal-panther" }, pets: { panther: { home: "crate" } } },
        keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: gear.slice(1), settings: { underglow: "blue" } }] } };
      return x;
    });
  }, picks);
  return picks;
}

const URL_Q = "/you/quarters/?qtime=23:30&qdate=2026-12-25#inside";
const WALK_FRAME = 50; // plans/world.md: no frame over 50 ms while walking
const WORK = { median: 8, p95: 16 }, MEMORY_MB = 96; // plans/world-town.md, "Drawing speed"
const pct = (a, q) => { const v = [...a].sort((x, y) => x - y); return v.length ? v[Math.min(v.length - 1, Math.floor(q * v.length))] : NaN; };
const results = [];
for (const width of [390, 1280]) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: "no-preference" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`${width}: ${String(e).slice(0, 200)}`));
  page.on("console", (c) => { if (c.type() === "error" && !/Failed to load resource/.test(c.text())) errors.push(`${width}: console: ${c.text().slice(0, 200)}`); });
  await page.goto(`${B}/privacy/`, { waitUntil: "load" });
  const picks = await fillAll(page);
  /* the slowed browser: one cold load of the page, the code and the art as a first visit gets them (a new context keeps nothing) */
  const cold = await ctx.newPage();
  cold.on("pageerror", (e) => errors.push(`${width}: ${String(e).slice(0, 200)}`));
  const cdp = await ctx.newCDPSession(cold);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: SLOW });
  await cold.goto(B + URL_Q, { waitUntil: "load" });
  await cold.waitForSelector(".qworld canvas", { timeout: 60000 });
  await cold.waitForFunction(() => performance.getEntriesByName("q-house:painted").length > 0, null, { timeout: 60000 });
  /* the room (plans/world.md, phase 2) paints the walker's room first and the rest while the page is idle; the pet and the
     desk with its keyboard are drawn by the page, and the room lists what it has painted (data-world-drawn) */
  await cold.waitForFunction(() => /(^| )animal-panther( |$)/.test(((document.querySelector(".qworld") || {}).dataset || {}).worldDrawn || ""), null, { timeout: 60000 });
  await cold.waitForTimeout(1000);
  const load = await cold.evaluate((picks) => {
    const at = (n) => performance.getEntriesByName(n).map((e) => e.startTime);
    const start = at("q-house:start"), built = at("q-house:built"), painted = at("q-house:painted");
    const firstPainted = painted.find((t) => t >= start[0]);
    /* every draw of the load: its start to its first painted after it; the last one holds the keyboard and the pet */
    const draws = start.map((t) => (painted.find((q) => q >= t) ?? Infinity) - t), lastPainted = painted.at(-1);
    const drawn = new Set((document.querySelector(".qworld").dataset.worldDrawn || "").split(" "));
    return { start: start[0], built: built[0], painted: firstPainted, buildEach: draws, lastPainted, draws: start.length, elements: document.querySelectorAll(".qworld svg").length,
      hits: Object.values(picks).filter((id) => drawn.has(id)).length, label: (document.querySelector("[data-quarters-step]") || {}).textContent };
  }, picks);
  /* five turns */
  const turns = [];
  let maxEls = load.elements;
  for (let i = 0; i < 5; i++) {
    /* a turn once the room has settled: the other three views are drawn ahead while it is idle (world/room-page.js), and the
       room says how many are ready (data-world-ahead) */
    await cold.waitForSelector('.qworld[data-world-ahead="3"]', { timeout: 15000 }).catch(() => {});
    const before = await cold.evaluate(() => performance.getEntriesByName("q-turn:painted").length);
    await more(cold, '[data-quarters-turn="1"]');
    await cold.waitForFunction((n) => performance.getEntriesByName("q-turn:painted").length > n, before, { timeout: 30000 });
    const t = await cold.evaluate(() => {
      const s = performance.getEntriesByName("q-turn:start").at(-1), p = performance.getEntriesByName("q-turn:painted").at(-1);
      return { ms: p.startTime - s.startTime, els: document.querySelectorAll(".qworld svg").length };
    });
    turns.push(t.ms); maxEls = Math.max(maxEls, t.els);
  }
  /* the views drawn ahead (world/room-page.js): what the four views hold in pixels, once all are ready, and how many things */
  await cold.waitForSelector('.qworld[data-world-ahead="3"]', { timeout: 15000 }).catch(() => {});
  const mem = await cold.evaluate(() => { const e = document.querySelector(".qworld"); return { bytes: e && e.worldBytes ? e.worldBytes() : 0, things: (e.dataset.worldDrawn || "").split(" ").filter(Boolean).length }; });
  /* two reframes: the frames from the press to the end of the move (650 ms, and a little over), counted from the page's own frame clock */
  const frames = [];
  for (const id of ["", "main"]) {
    await cold.evaluate(() => {
      window.__f = []; let last = 0; const on = (t) => { if (last) window.__f.push(t - last); last = t; if (window.__go) requestAnimationFrame(on); };
      window.__go = true; requestAnimationFrame(on);
    });
    await pickRoom(cold, id);
    await cold.waitForTimeout(720);
    frames.push(...await cold.evaluate(() => { window.__go = false; return window.__f; }));
  }
  const slow = frames.filter((d) => d > 33).length / Math.max(1, frames.length);
  /* three seconds of walking, back and forth, and its frames, once the last reframe has painted the room (data-world-drawn) */
  await cold.waitForSelector(".qworld[data-world-drawn]", { timeout: 15000 }).catch(() => {});
  await cold.focus(".qworld");
  /* the scene's own work in each frame: the time inside draw() since the last frame (the room says its running total) */
  await cold.evaluate(() => {
    const e = document.querySelector(".qworld"); window.__f = []; window.__w = []; let last = 0, lastW = e.worldWork();
    const on = (t) => { if (last) window.__f.push(t - last); last = t; const w = e.worldWork(); if (w > lastW) window.__w.push(w - lastW); lastW = w; if (window.__go) requestAnimationFrame(on); };
    window.__go = true; requestAnimationFrame(on);
  });
  for (const k of ["ArrowRight", "ArrowLeft"]) { await cold.keyboard.down(k); await cold.waitForTimeout(1500); await cold.keyboard.up(k); }
  const [walkFrames, walkWork] = await cold.evaluate(() => { window.__go = false; return [window.__f, window.__w]; });
  /* a thing held and moved (release 400): Arrange on, a thing on the floor pressed and moved a few pixels a frame for a second and
     a half; its frames, the room's draws while it moves (none: only the thing's own canvas moves, and the layer of its squares is
     painted again when they change), the time each painting of that layer took, and how far the thing strays from the pointer */
  await more(cold, "[data-world-arrange]"); await cold.waitForTimeout(300);
  const hm = (await cold.evaluate(() => document.querySelector(".qworld").worldMiddles())).find((x) => x.found && x.on && /^floor-/.test(x.id));
  let held = null;
  if (hm) {
    await cold.mouse.move(hm.x, hm.y); await cold.mouse.down();
    await cold.mouse.move(hm.x + 2, hm.y + 1); await cold.waitForTimeout(300);
    await cold.evaluate(() => {
      const e = document.querySelector(".qworld"), s = (window.__h = { f: [], dev: [], gone: 0, px: null, w0: e.worldMarksWork() });
      document.addEventListener("pointermove", (ev) => { s.px = [ev.clientX, ev.clientY]; }, true);
      let last = 0;
      const on = (t) => {
        if (last) s.f.push(t - last); last = t;
        const f = e.worldFloat();
        if (!f || !f.shown) s.gone++; else if (s.px) { if (!s.off) s.off = [f.box[0] - s.px[0], f.box[1] - s.px[1]]; s.dev.push(Math.max(Math.abs(f.box[0] - s.px[0] - s.off[0]), Math.abs(f.box[1] - s.px[1] - s.off[1]))); }
        if (window.__go) requestAnimationFrame(on);
      };
      window.__go = true; requestAnimationFrame(on);
    });
    const t0 = Date.now();
    for (let i = 0; Date.now() - t0 < 1500; i++) { await cold.mouse.move(hm.x + 2 + 60 * Math.sin(i / 9), hm.y + 1 + 30 * Math.sin(i / 13)); }
    held = await cold.evaluate(() => { window.__go = false; const s = window.__h, w1 = document.querySelector(".qworld").worldMarksWork(); return { f: s.f, dev: Math.max(0, ...s.dev), gone: s.gone, draws: w1.draws - s.w0.draws, paints: w1.paints - s.w0.paints, ms: w1.ms - s.w0.ms }; });
    await cold.mouse.up(); await cold.keyboard.press("Escape");
  }
  results.push({ width, load, turns, mem, slow, frames: frames.length, maxEls, picks: Object.keys(picks).length, walkWorst: Math.max(...walkFrames), walkFrames: walkFrames.length, workMedian: pct(walkWork, 0.5), workP95: pct(walkWork, 0.95), workFrames: walkWork.length, held });
  await ctx.close();
}
/* Field headquarters from outside, cold, in the slowed browser: the page opens on the outside, which shows today's drawing until the chunk is here */
const outs = [];
/* and the fullest outside: the Bungalow in spring (its petals make it the heaviest), with a door, a roof and a yard thing,
   whose chunk comes after the outside's own; timed from that chunk loaded to the outside painted with them */
const FULLEST = { door: "door-bell", roof: "roof-gorilla", yard: "yard-bike" };
/* the Treehouse village's and the Houseboat's outsides (the second release of outsides): the fifth step, the largest, empty and with
   the same three things placed, at night (the lamps' pools and the lit windows add the most) */
const KIND_RUNS = [["tree", "Treehouse village"], ["boat", "Houseboat"], ["mountain", "Mountain cabin"], ["desert", "Desert outpost"]].flatMap(([kind, name]) => [[`${kind}-empty`, 5, {}, kind, name], [`${kind}-fullest`, 5, FULLEST, kind, name]]);
for (const [what, step, places, kind, kindName] of [["hq", 5, {}], ["lodge", 4, {}], ["fullest", 3, FULLEST], ...KIND_RUNS]) for (const width of [390, 1280]) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: "no-preference" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`outside ${width}: ${String(e).slice(0, 200)}`));
  await page.goto(`${B}/privacy/`, { waitUntil: "load" });
  await page.evaluate(async ({ step, places, kind }) => {
    const m = await import("/assets/js/profiles.js");
    const f = await import("/assets/js/util/format.js");
    const now = new Date();
    m.updateActive((x) => {
      x.daily = {}; x.sessions = [];
      for (let n = 21; n >= 0; n--) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, 9); x.daily[f.localDayIso(d)] = { sessions: 6, timeMs: 20 * 60000, chars: 6000 }; }
      x.achievements = ["days-10"];
      x.depot = { bought: Object.fromEntries([...[2, 3, 4, 5].filter((n) => n <= step).map((n) => `q:step-${n}`), ...Object.values(places).map((id) => `q:${id}`), ...(kind ? [`q:kind-${kind}`] : [])].map((k) => [k, { at: new Date(now.getTime() - 86400000).toISOString(), price: 50 }])), banked: {}, drops: {} };
      x.preferences = { ...(x.preferences || {}), picture: "m:head:grin:teal", quarters: { places, ...(kind ? { kind } : {}) } };
      return x;
    });
  }, { step, places, kind });
  const cold = await ctx.newPage();
  cold.on("pageerror", (e) => errors.push(`outside ${width}: ${String(e).slice(0, 200)}`));
  const cdp = await ctx.newCDPSession(cold);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: SLOW });
  await cold.goto(`${B}/you/quarters/?qdate=2026-04-10&qtime=23:30`, { waitUntil: "load" });
  await cold.waitForFunction((things) => { const t = performance.getEntriesByName("q-outside-things:loaded")[0]; return things ? !!t && performance.getEntriesByName("q-outside:painted").some((e) => e.startTime > t.startTime) : performance.getEntriesByName("q-outside:painted").length > 0; }, /fullest$/.test(what), { timeout: 60000 }).catch(() => {});
  await cold.waitForTimeout(500);
  outs.push({ width, what, ...(await cold.evaluate((things) => {
    const at = (n) => performance.getEntriesByName(n).map((e) => e.startTime);
    /* with things, from their chunk loaded to the first drawing painted after it */
    const from = things ? at("q-outside-things:loaded")[0] : at("q-outside:loaded")[0], after = (n) => at(n).find((t) => t >= from);
    const loaded = from, start = at("q-outside:start")[0], painted = after("q-outside:painted"), built = after("q-outside:built"), set = after("q-outside:set"), svg = document.querySelector("[data-quarters-outside-art] svg");
    return { loaded, start, painted, built, set, mode: document.querySelector("[data-quarters-outside-art]").dataset.outside, things: svg ? svg.getAttribute("data-things") || "" : "", elements: svg ? svg.querySelectorAll("*").length : -1 };
  }, /fullest$/.test(what))), kindName });
  await ctx.close();
}
await browser.close();

console.log(`\nWorst case, Field headquarters, every place filled, night, CPU slowed ${SLOW} times`);
for (const r of results) {
  const w = `${r.width} px`;
  const build = r.load.painted - r.load.start, redraw = Math.max(...r.load.buildEach), med = median(r.turns), worst = Math.max(...r.turns);
  console.log(`  ${w}: build to painted ${round(build)} ms (built in ${round(r.load.built - r.load.start)} ms), painted ${round(r.load.painted)} ms after the navigation started, turns ${r.turns.map(round).join(", ")} ms, ${round(r.slow * 100)} percent of ${r.frames} reframe frames over 33 ms, ${r.maxEls} svg elements, ${r.load.hits} places, ${r.load.draws} draws at load`);
  chk(r.load.hits >= r.picks - 4 && r.picks >= 8, `${w}: every place is filled, and its thing painted in the room (wallpaper, flooring, the keyboard and the flag are chosen, not placed)`, `${r.load.hits} painted of ${r.picks} picked`);
  chk(redraw <= REDRAW, `${w}: the draw that adds the keyboard and the pet is at most ${REDRAW} ms`, round(redraw));
  chk(r.load.painted > 0 && build <= LIMIT.build, `${w}: build to painted is at most ${LIMIT.build} ms`, round(build));
  chk(r.load.painted <= LIMIT.painted, `${w}: the house is painted at most ${LIMIT.painted} ms after the navigation started`, round(r.load.painted));
  chk(r.load.lastPainted <= WITH_CHUNKS, `${w}: and with the keyboard and the pet among it, at most ${WITH_CHUNKS} ms`, round(r.load.lastPainted));
  chk(med <= LIMIT.turnMedian, `${w}: a turn, click to painted, has a median of at most ${LIMIT.turnMedian} ms`, round(med));
  chk(worst <= LIMIT.turnWorst, `${w}: and a worst of at most ${LIMIT.turnWorst} ms`, round(worst));
  console.log(`  ${w}: the four views hold ${(r.mem.bytes / 1048576).toFixed(1)} MB of pixels, ${r.mem.things} things drawn`);
  chk(r.mem.bytes > 0 && r.mem.bytes <= MEMORY_MB * 1048576, `${w}: the four views, drawn ahead, hold at most ${MEMORY_MB} MB of pixels`, `${(r.mem.bytes / 1048576).toFixed(1)} MB`);
  chk(r.frames >= 20 && r.slow <= LIMIT.slowFrames, `${w}: at most ${LIMIT.slowFrames * 100} percent of a reframe's frames are over 33 ms`, `${round(r.slow * 100)} percent of ${r.frames}`);
  chk(r.maxEls === 0, `${w}: the room is a canvas, with no svg of its own, on load and after every turn`, r.maxEls);
  chk(r.walkFrames >= 20 && r.walkWorst <= WALK_FRAME, `${w}: three seconds of walking, no frame more than ${WALK_FRAME} ms after the last (this small size)`, `${round(r.walkWorst)} ms worst of ${r.walkFrames}`);
  const hd = r.held;
  chk(!!hd && hd.f.length >= 20 && Math.max(...hd.f) <= WALK_FRAME && !hd.gone, `${w}: a thing held and moved for a second and a half, drawn on every frame, no frame more than ${WALK_FRAME} ms after the last`, hd ? `${round(Math.max(...hd.f))} ms worst of ${hd.f.length}, ${hd.gone} without it` : "no thing found");
  chk(!!hd && hd.draws === 0 && hd.paints > 0 && hd.ms / hd.paints <= WORK.median && hd.dev <= 2, `${w}: and the room is not drawn again while it moves: its squares' layer alone, at most ${WORK.median} ms a painting, and the thing within 2 px of the pointer`, hd ? `${hd.draws} draws of the room; ${hd.paints} paintings of the squares, ${round(hd.ms / Math.max(1, hd.paints))} ms each; ${hd.dev.toFixed(2)} px` : "");
  chk(r.workFrames >= 20 && r.workMedian <= WORK.median && r.workP95 <= WORK.p95, `${w}: three seconds of walking, the scene's own work in a frame has a median of at most ${WORK.median} ms and a 95th percentile of at most ${WORK.p95} ms`, `median ${round(r.workMedian)}, p95 ${round(r.workP95)} ms over ${r.workFrames} frames`);
}
for (const o of outs) {
  const ms = o.painted - o.loaded;
  if (!o.kindName && (o === outs[0] || o.what !== outs[outs.indexOf(o) - 1].what)) console.log(o.what === "hq" ? `\nField headquarters from outside, spring night, CPU slowed ${SLOW} times` : o.what === "lodge" ? `\nThe Lodge from outside (the largest of steps 1 to 4), spring night, CPU slowed ${SLOW} times` : `\nThe Bungalow from outside with a door, a roof and a yard thing (${Object.values(FULLEST).join(", ")}), spring night, CPU slowed ${SLOW} times`);
  if (o.kindName && (o === outs[0] || o.what !== outs[outs.indexOf(o) - 1].what)) console.log(`\nThe ${o.kindName} from outside, ${/fullest$/.test(o.what) ? `with a door, a roof and a yard thing (${Object.values(FULLEST).join(", ")})` : "with nothing placed"}, fifth step, spring night, CPU slowed ${SLOW} times`);
  if (/fullest$/.test(o.what)) chk(o.things.split(" ").sort().join() === Object.values(FULLEST).sort().join(), `${o.width} px: the outside is drawn with all three things`, o.things);
  console.log(`  ${o.width} px: ${/fullest$/.test(o.what) ? "the things' chunk" : "chunk"} loaded to painted ${round(ms)} ms (built ${round(o.built - o.loaded)} ms, set ${round(o.set - o.built)} ms, painted ${round(o.painted - o.set)} ms after), ${o.elements} svg elements`);
  chk(o.mode === "iso" && o.loaded > 0 && o.painted > o.loaded, `${o.width} px: the new outside is drawn`, JSON.stringify(o));
  chk(ms <= OUTSIDE.ms, `${o.width} px: from the chunk loaded to the outside painted is at most ${OUTSIDE.ms} ms`, round(ms));
  chk(o.elements > 0 && o.elements <= OUTSIDE.elements, `${o.width} px: the outside is at most ${OUTSIDE.elements} svg elements`, o.elements);
}
chk(!errors.length, "no page or console errors", errors.slice(0, 3).join(" | "));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
