/* Your quarters stay quick (plans/back-to-2d.md, release three: the flat picture again).

   The worst case: Field headquarters with every place filled by the heaviest thing there is for it, eight trophies, the lamp
   on, at night, the largest keyboard on the desk and the largest pet, at 390 and 1280 px, in a browser whose CPU is slowed four
   times. One cold load of the page at its inside address, so the outside and the room are both drawn. The page sets the marks
   this reads (pages/quarters-page.js): q-outside:start and q-outside:painted, q-room:start and q-room:painted, the second
   set the frame after the drawing, once the browser has had its turn.

     The outside   every drawing of it, start to painted, at most DRAW ms
     The room      every drawing of it, start to painted, at most DRAW ms; the keyboard and the pet come after the first
                   draw (their code is fetched when one is placed) and draw the room again, so this holds for every draw
                   of the load, the one with both among them
     All painted   the last drawing is painted at most ALL ms after the navigation started
     The places    ten buttons over the room and the way in and three places over the outside, each a button with a name

   Skipped, and said so, without BASE_URL.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-quarters-perf.mjs   (npm run quarters-perf) */

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 300) : ""}`); if (ok) pass++; else fail++; };

/* The figures: a drawing of the outside or of the room is painted within DRAW ms of its start, and the whole load, with the
   keyboard and the pet, within ALL ms of the navigation, in the slowed browser. */
const DRAW = 500, ALL = 4000;
const SLOW = 4;

if (!B) {
  console.log("\n(quarters-perf skipped: no BASE_URL. Serve _site and set BASE_URL to run it.)");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(0);
}

/* Your room is put away while site.quarters.shown is false (December 20,
   2026): there is no room to time, so this gate says so and passes. The
   away page is checked by check-quarters. */
{
  const { quartersInBuilt } = await import("./lib/help-switch.mjs");
  const home = await fetch(`${B}/`).then((r) => r.text()).catch(() => "");
  if (home && !quartersInBuilt(home)) {
    console.log("\n(quarters-perf skipped: Your room is put away in this build, site.quarters.shown is false.)");
    console.log(`\n${pass} passed, ${fail} failed`);
    process.exit(0);
  }
}

const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
const round = (v) => Math.round(v * 10) / 10;

/* the heaviest thing for each place at Field headquarters, found in a page at full speed (the longest drawing), and the profile that owns them all */
async function fillAll(page) {
  const picks = await page.evaluate(async () => {
    const R = await import("/assets/js/quarters/art/room.js");
    const K = await import("/assets/js/quarters/art/kinds.js");
    const Q = await import("/assets/js/engine/quarters.js");
    const room = K.KINDS[0].room, out = {};
    for (const pl of Q.PLACES) {
      if (pl.id === "keyboard" || pl.id === "art" || pl.id === "pet") continue;
      let best = null;
      for (const t of Q.THINGS.filter((x) => x.place === pl.id && !x.kind)) {
        const n = R.roomBody({ ...room, step: 5, places: { [pl.id]: t.id }, trophies: 8, lamp: 1, w: 400 }).length;
        if (!best || n > best.n) best = { id: t.id, n };
      }
      if (best) out[pl.id] = best.id;
    }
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
        for (let k = 0; k < 6; k++) x.sessions.push({ id: `s_${n}_${k}`, at: new Date(Math.min(d.getTime() + k * 60000, now.getTime() - 60000 * (k + 1))).toISOString(), mode: "time", wpm: 40 + k, raw: 44, acc: 97, cons: 80, chars: 600, correctChars: 590, errors: 10, ms: 60000, duration: 60 });
      }
      x.sessions.sort((a, b) => (a.at < b.at ? 1 : -1));
      x.lifetime = { ...(x.lifetime || {}), sessions: x.sessions.length };
      x.achievements = ["days-10", "days-30", "days-100", "days-250", "time-5h", "time-25h", "time-100h", "wpm-100", "streak-365", "lesson-500", "streak-100"];
      const own = [2, 3, 4, 5].map((n) => `q:step-${n}`).concat(Object.values(picks).map((id) => `q:${id}`));
      /* the largest keyboard and the largest pet: a full-size board wearing a mat, a cable and a rest, and the panther in a crate */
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

const URL_Q = "/you/room/?qtime=23:30&qdate=2026-12-25#inside";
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
  await cold.waitForSelector(".quarters-room__svg", { state: "attached", timeout: 60000 });
  await cold.waitForFunction(() => performance.getEntriesByName("q-room:painted").length > 0 && performance.getEntriesByName("q-outside:painted").length > 0, null, { timeout: 60000 });
  /* the keyboard's and the pet's code arrive after the first draw, and the room is drawn again with them */
  await cold.waitForFunction(() => { const s = document.querySelector(".quarters-room__svg"); return !!s && !!s.querySelector("[data-desk-keyboard]") && !!s.querySelector('[data-q-item][data-q-place="pet"]'); }, null, { timeout: 60000 }).catch(() => {});
  await cold.waitForTimeout(2000);
  const load = await cold.evaluate(() => {
    const at = (n) => performance.getEntriesByName(n).map((e) => e.startTime);
    /* every draw: its start to its first painted after it */
    const draws = (w) => { const start = at(`q-${w}:start`), painted = at(`q-${w}:painted`); return start.map((t) => (painted.find((q) => q >= t) ?? Infinity) - t); };
    const last = Math.max(...at("q-room:painted"), ...at("q-outside:painted"));
    return {
      outside: draws("outside"), room: draws("room"), last,
      roomSpots: document.querySelectorAll("[data-quarters-spots] .qspot[data-place]").length,
      outsideSpots: document.querySelectorAll("[data-quarters-outside-spots] .qspot").length,
      unnamed: [...document.querySelectorAll(".qspot")].filter((b) => !b.textContent.trim()).length,
      elements: (document.querySelector(".quarters-room__svg") || { querySelectorAll: () => [] }).querySelectorAll("*").length,
    };
  });
  results.push({ width, load, picks: Object.keys(picks).length });
  await ctx.close();
}
await browser.close();

console.log(`\nWorst case, Field headquarters, every place filled, night, CPU slowed ${SLOW} times`);
for (const r of results) {
  const w = `${r.width} px`, o = Math.max(...r.load.outside), rm = Math.max(...r.load.room);
  console.log(`  ${w}: the outside drawn ${r.load.outside.length} times, the worst in ${round(o)} ms; the room ${r.load.room.length} times, the worst in ${round(rm)} ms; all painted ${round(r.load.last)} ms after the navigation started; ${r.load.elements} svg elements in the room`);
  chk(r.load.outside.length >= 1 && o <= DRAW, `${w}: every drawing of the outside is painted at most ${DRAW} ms after it starts`, round(o));
  chk(r.load.room.length >= 1 && rm <= DRAW, `${w}: every drawing of the room, the one with the keyboard and the pet among them, is painted at most ${DRAW} ms after it starts`, round(rm));
  chk(r.load.last <= ALL, `${w}: everything is painted at most ${ALL} ms after the navigation started`, round(r.load.last));
  chk(r.picks >= 8 && r.load.roomSpots === 10 && r.load.outsideSpots >= 4 && r.load.unnamed === 0, `${w}: every place is filled, with a named button over each of the room's ten and the outside's`, JSON.stringify({ picks: r.picks, room: r.load.roomSpots, outside: r.load.outsideSpots, unnamed: r.load.unnamed }));
}
chk(!errors.length, "no page or console errors", errors.slice(0, 3).join(" | "));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
