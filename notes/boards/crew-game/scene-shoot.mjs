/* Photographs the stage: node notes/boards/crew-game/scene-shoot.mjs
   Serves this folder itself, writes shots/scene-*.png at device scale 2,
   and prints the colors' contrast and the time a frame takes. */
import { createServer } from "node:http";
import { readFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { contrast } from "../../../art/tokens.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const here = new URL("./", import.meta.url);
mkdirSync(new URL("shots/", here), { recursive: true });

for (const [, name, body] of readFileSync(new URL("scene.css", here), "utf8").matchAll(/data-setting="(\w+)"\]\{([^}]+)\}/g)) {
  const [ground, ...five] = body.match(/#[0-9a-f]{6}/gi);
  console.log(name, ground, five.map((c) => `${c} ${contrast(c, ground).toFixed(2)}`).join(", "));
}

const TYPES = { html: "text/html", js: "text/javascript", css: "text/css" };
const server = createServer((req, res) => {
  const name = req.url.split("?")[0].slice(1) || "scene-demo.html";
  try {
    if (!/^[\w-]+\.(html|js|css)$/.test(name)) throw new Error("no");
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
page.on("console", (m) => m.type() === "error" && console.log("console:", m.text()));
await page.goto(url);
await page.waitForFunction(() => window.demo);

const only = process.argv[2];
const SIZES = { wide: [1440, 300], box: [800, 360], phone: [390, 96] };
/* A stage of its own for each picture, run on a still clock. */
async function shot(name, size, o) {
  if (only && !name.startsWith(only)) return;
  const [w, h] = SIZES[size];
  const data = await page.evaluate(async ({ w, h, o }) => {
    const { createSky } = await import("./crew-scene.js");
    document.body.innerHTML = `<div class="gx-crew" style="width:${w}px;height:${h}px"><canvas></canvas></div>`;
    const sky = createSky(document.querySelector("canvas"), o);
    const view = { height: o.height, leg: 1, progress: o.progress ?? 0.2, fog: !!o.fog, hands: !!o.hands, over: o.over ?? null,
      seats: Array.from({ length: o.seats ?? 8 }, (_, i) => ({ game: i > 0, typing: i === 2, mood: o.mood ?? (i === 2 ? "typing" : i === 5 ? "missed" : "rest") })) };
    const run = async () => { for (let i = 0; i < 150; i++) sky.draw(view, 0.02); };
    await run();
    await new Promise((ok) => setTimeout(ok, 250));
    await run();
    for (const [at, name, detail] of o.events ?? []) { sky.on(name, detail); for (let i = 0; i < at; i++) sky.draw(view, 0.02); }
    return document.querySelector("canvas").toDataURL();
  }, { w, h, o });
  const { writeFileSync } = await import("node:fs");
  writeFileSync(new URL(`shots/scene-${name}.png`, here), Buffer.from(data.split(",")[1], "base64"));
}

for (const setting of ["airship", "raft", "truck"]) for (const crew of ["gorillas", "marks"]) for (const size of Object.keys(SIZES)) for (const height of [85, 45, 8])
  await shot(`${setting}-${crew}-${size}-${height}`, size, { setting, crew, height });
for (const size of ["box", "phone"]) {
  await shot(`event-camp-${size}`, size, { height: 60, progress: 1, over: "made", mood: "proud" });
  await shot(`event-lost-${size}`, size, { height: 0, over: "lost", mood: "tired" });
  await shot(`event-hands-${size}`, size, { height: 60, hands: true, mood: "rest" });
  await shot(`event-fog-${size}`, size, { height: 40, fog: true });
  await shot(`event-missed-${size}`, size, { height: 52, events: [[14, "missed"]] });
  await shot(`event-swap-${size}`, size, { height: 62, events: [[22, "swap", { from: 1, to: 6 }], [0, "worked"]] });
  await shot(`event-worked-${size}`, size, { height: 62, events: [[40, "worked"]] });
  await shot(`event-reduced-${size}`, size, { height: 30, reduced: true, progress: 0.8 });
  await shot(`event-four-${size}`, size, { height: 66, seats: 4 });
  await shot(`event-one-${size}`, size, { height: 66, seats: 1 });
}

/* A frame's work: the busiest view, one draw in each frame, timed on the
   main thread (what the page's own code costs; the painting is the
   machine's, and a browser with no graphics card paints slowly). */
for (const setting of ["airship", "raft", "truck"]) {
  const ms = await page.evaluate(async (setting) => {
    const { createSky } = await import("./crew-scene.js");
    document.body.innerHTML = '<div class="gx-crew" style="width:1440px;height:300px"><canvas></canvas></div>';
    const sky = createSky(document.querySelector("canvas"), { setting });
    const view = { height: 30, progress: 0.9, fog: true, hands: true, seats: Array.from({ length: 8 }, () => ({ typing: true, mood: "typing" })) };
    const times = [];
    for (let i = 0; i < 120; i++) {
      if (i % 40 === 0) { sky.on("worked"); sky.on("swap", { from: 0, to: 7 }); }
      await new Promise((ok) => requestAnimationFrame(ok));
      const a = performance.now(); sky.draw(view, 0.016); times.push(performance.now() - a);
    }
    times.sort((a, b) => a - b);
    return [times[60], times[114]];
  }, setting);
  console.log(`${setting}: a frame's work, median ${ms[0].toFixed(2)} ms, 95th ${ms[1].toFixed(2)} ms`);
}
await browser.close();
server.close();
