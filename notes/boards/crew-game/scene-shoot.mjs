/* Photographs the stage: node notes/boards/crew-game/scene-shoot.mjs [filter]
   Serves this folder itself, writes shots/scene2-*.png at device scale 2,
   and times a frame with the processor slowed four times. */
import { createServer } from "node:http";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const here = new URL("./", import.meta.url);
mkdirSync(new URL("shots/", here), { recursive: true });

const TYPES = { html: "text/html", js: "text/javascript", css: "text/css" };
const server = createServer((req, res) => {
  const name = req.url.split("?")[0].slice(1) || "scene-demo.html";
  try {
    if (!/^(scenery\/)?[\w-]+\.(html|js|css)$/.test(name)) throw new Error("no");
    const body = readFileSync(new URL(name, here));
    res.writeHead(200, { "content-type": TYPES[name.split(".").pop()] }); res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const url = `http://127.0.0.1:${server.address().port}/scene-demo.html`;

/* A checkout with its own Playwright may want the installed browser named. */
const browser = await chromium.launch().catch(() => chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" }));
const page = await browser.newPage({ viewport: { width: 1500, height: 700 }, deviceScaleFactor: 2 });
page.on("pageerror", (e) => console.log("page error:", e.message));
await page.goto(url);
await page.waitForFunction(() => window.demo);

const only = process.argv[2];
const SIZES = { wide: [1440, 520], box: [800, 420], phone: [390, 230], low: [390, 150] };
/* A stage of its own for each picture, run on a still clock. */
async function shot(name, size, o) {
  if (only && !new RegExp(only).test(name)) return;
  const [w, h] = SIZES[size];
  const data = await page.evaluate(async ({ w, h, o }) => {
    const { createSky } = await import("./crew-scene.js");
    document.body.innerHTML = `<div class="gx-crew" style="width:${w}px;height:${h}px"><canvas></canvas></div>`;
    const sky = createSky(document.querySelector("canvas"), o);
    const view = { height: o.height, leg: o.leg ?? 0, progress: o.progress ?? 0.2, strain: o.strain ?? 0, fog: !!o.fog, hands: false, over: o.over ?? null,
      seats: Array.from({ length: o.seats ?? 8 }, (_, i) => ({ game: i > 0, typing: i === 2, mood: o.mood ?? (i === 2 ? "typing" : i === 5 ? "missed" : "rest") })) };
    const run = (n) => { for (let i = 0; i < n; i++) sky.draw(view, 0.02); };
    await sky.prepare(o.leg ?? 0);
    run(20);
    await new Promise((ok) => setTimeout(ok, 300));
    run(o.frames ?? 200);
    for (const [at, name, detail] of o.events ?? []) { if (name === "hands-start") view.hands = true; if (name) sky.on(name, detail); run(at); }
    return document.querySelector("canvas").toDataURL();
  }, { w, h, o });
  writeFileSync(new URL(`shots/scene2-${name}.png`, here), Buffer.from(data.split(",")[1], "base64"));
}

const LEGS = ["valley", "clouds", "geese", "storm", "night"];
for (const [leg, id] of LEGS.entries()) for (const size of ["wide", "phone"]) for (const height of [85, 45, 8]) await shot(`${id}-${size}-${height}`, size, { leg, height, progress: 0.3 });
for (const size of ["wide", "phone"]) {
  await shot(`event-missed-${size}`, size, { leg: 0, height: 58, events: [[60, "missed"], [9, "missed"]] });
  await shot(`event-streak-${size}`, size, { leg: 2, height: 72, events: [[150, "streak", { n: 7 }]] });
  await shot(`event-geese-${size}`, size, { leg: 2, height: 62, mood: "rest", events: [[52, "hands-start", { word: "duck", cause: "geese" }]] });
  await shot(`event-pine-${size}`, size, { leg: 0, height: 55, mood: "rest", events: [[58, "hands-start", { cause: "pine" }]] });
  await shot(`event-gust-${size}`, size, { leg: 4, height: 62, mood: "rest", events: [[50, "hands-start", { cause: "gust" }]] });
  await shot(`event-fog-${size}`, size, { leg: 1, height: 60, fog: true });
  await shot(`event-camp-${size}`, size, { leg: 4, height: 70, progress: 1, over: "made", mood: "proud" });
  await shot(`event-camp-day-${size}`, size, { leg: 0, height: 60, progress: 1, events: [[120, "leg-made"]], mood: "proud" });
  await shot(`event-down-${size}`, size, { leg: 0, height: 0, over: "lost", mood: "tired", frames: 300 });
  await shot(`event-brush-${size}`, size, { leg: 2, height: 5, strain: 0.9, frames: 230 });
  await shot(`event-reduced-${size}`, size, { leg: 3, height: 34, reduced: true, progress: 0.9 });
  await shot(`event-swap-${size}`, size, { leg: 1, height: 66, events: [[22, "swap", { from: 1, to: 6 }], [0, "worked"]] });
}
await shot("box-85", "box", { leg: 0, height: 85 });
await shot("box-45", "box", { leg: 4, height: 45 });
await shot("low-85", "low", { leg: 0, height: 85 });
await shot("low-20", "low", { leg: 2, height: 20 });
await shot("four-wide", "wide", { leg: 2, height: 66, seats: 4 });

/* A frame's work with the processor slowed four times, one draw in each
   frame, and the longest draw at the start of the next leg. The leg is
   prepared first, as the page's start screen and rest card would. */
if (!only || only === "time") {
  for (const [w, h, ratio] of [[1440, 600, 2], [390, 230, 2]]) for (const [leg, id] of LEGS.entries()) {
    const own = await browser.newPage({ viewport: { width: 1500, height: 700 }, deviceScaleFactor: ratio });
    own.on("pageerror", (e) => console.log("page error:", e.message));
    await own.goto(url);
    const slow = await own.context().newCDPSession(own);
    await slow.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    const ms = await own.evaluate(async ({ w, h, leg }) => {
      const { createSky } = await import("./crew-scene.js");
      document.body.innerHTML = `<div class="gx-crew" style="width:${w}px;height:${h}px"><canvas></canvas></div>`;
      const canvas = document.querySelector("canvas"), sky = createSky(canvas, {});
      const view = { height: 30, leg, progress: 0.3, strain: 0.4, fog: false, hands: false, seats: Array.from({ length: 8 }, (_, i) => ({ typing: i === 2, mood: "rest" })) };
      await sky.prepare(leg);
      sky.draw(view, 0.016);
      const run = async (n, each) => {
        const times = [];
        for (let i = 0; i < n; i++) {
          await new Promise((ok) => requestAnimationFrame(ok));
          each?.(i);
          const a = performance.now(); sky.draw(view, 0.016); times.push(performance.now() - a);
        }
        return times;
      };
      await run(30);
      const times = await run(150, (i) => {
        view.seats.forEach((s, k) => { s.typing = Math.floor(i / 12) % 8 === k; });
        if (i % 50 === 0) { sky.on("worked"); sky.on("swap", { from: 0, to: 7 }); }
        if (i === 40) sky.on("missed");
      });
      times.sort((x, y) => x - y);
      let hitch = 0;
      if (leg < 4) {
        await sky.prepare(leg + 1);
        view.leg = leg + 1; sky.on("leg-start");
        hitch = Math.max(...(await run(24)));
      }
      return [times[75], times[142], hitch, canvas.width / w];
    }, { w, h, leg });
    console.log(`${w}x${h} drawn at ${ms[3]}x ${id}: median ${ms[0].toFixed(1)} ms, 95th ${ms[1].toFixed(1)} ms; next leg's start, worst frame ${ms[2].toFixed(0)} ms`);
    await own.close();
  }
}
await browser.close();
server.close();
