/* The scene's board: node art/quarters/iso/scene/scene-board.mjs (after scene.mjs) -> scene-board.html and
   scene-board.png, and two frames of the live page: scene-walk.png (mid-walk) scene-night.png and scene-switch.png (the gorilla's hand on the radio).
   Every still on its own page color at phone width (390 px), and blurred and gray copies of the inside by
   day and by night, to judge the value structure. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const here = path.dirname(fileURLToPath(import.meta.url));
const PAGE = { light: "#f4f1ea", dark: "#1d1c1a" };
const fig = (f, mode, cap, style = "") => `<figure style="background:${PAGE[mode]};color:${mode === "dark" ? "#eee6d8" : "#2b2219"}"><img src="stills/${f}" width="390" style="${style}" alt=""><figcaption>${cap}</figcaption></figure>`;
const row = (title, figs) => `<section><h2>${title}</h2><div class="row">${figs.join("")}</div></section>`;
const both = (name, cap) => ["light", "dark"].map((m) => fig(name.replace("{m}", m), m, `${cap}, ${m} page`));
const rows = [];
rows.push(row("The inside by day, at dusk and at night (dusk: lamp and string lights on; night: every light on, the radio playing)", ["day", "dusk", "night"].flatMap((t) => both(`inside-{m}-${t}.svg`, `inside, ${t}`))));
rows.push(row("Value check: the inside by day and at night, blurred and gray", ["day", "night"].flatMap((t) => ["light", "dark"].flatMap((m) => [fig(`inside-${m}-${t}.svg`, m, `${t}, ${m}, blurred`, "filter:blur(4px)"), fig(`inside-${m}-${t}.svg`, m, `${t}, ${m}, gray`, "filter:grayscale(1)")]))));
rows.push(row("The outside in four seasons and rain", ["spring", "summer", "autumn", "winter", "rain"].flatMap((s) => both(`outside-{m}-${s}.svg`, s))));
rows.push(row("The outside at dusk and at night (porch lights on, the windows lit)", ["dusk", "night"].flatMap((t) => both(`outside-{m}-summer-${t}.svg`, `summer ${t}`))));
rows.push(row("Faces, poses and the scale sheet", [...both("faces-{m}.svg", "faces"), ...both("poses-{m}.svg", "poses"), ...both("scale-{m}.svg", "scale")]));
const html = `<!doctype html><meta charset="utf-8"><title>The quarters scene, stills</title><style>
body{margin:0;padding:20px;font:13px/1.4 Inter,system-ui,sans-serif;background:#e9e5dc;color:#2b2219;width:2560px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:14px;margin:18px 0 6px}
.row{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start}
figure{margin:0;padding:10px;border-radius:8px;width:390px}
img{display:block;height:auto}
figcaption{margin-top:6px}
</style><h1>The quarters scene: one room and its outside, finished (each still at phone width, 390 px)</h1>${rows.join("")}`;
fs.writeFileSync(path.join(here, "scene-board.html"), html);

const { chromium } = createRequire(import.meta.url)("playwright");
let b;
try { b = await chromium.launch(); } catch { b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }); }
const pg = await b.newPage({ viewport: { width: 2600, height: 900 } });
await pg.goto("file://" + path.join(here, "scene-board.html"));
await pg.waitForTimeout(600);
await pg.screenshot({ path: path.join(here, "scene-board.png"), fullPage: true });
// the live page: mid-walk, and at night with every light on
const lp = await b.newPage({ viewport: { width: 1280, height: 1000 } });
await lp.goto("file://" + path.join(here, "scene.html"));
await lp.waitForTimeout(500);
await lp.click("#walk"); await lp.waitForTimeout(1700);
await lp.screenshot({ path: path.join(here, "scene-walk.png"), fullPage: true });
await lp.waitForTimeout(3000);
for (const id of ["#greet"]) await lp.click(id);
await lp.waitForTimeout(4200);
for (const id of ["#t-night", "#s-lamp", "#s-fire", "#s-lights", "#s-radio", "#theme"]) await lp.click(id);
await lp.waitForTimeout(600);
await lp.screenshot({ path: path.join(here, "scene-night.png"), fullPage: true });
// the gorilla at a switch: the radio, the hand on it, at dusk
const sp = await b.newPage({ viewport: { width: 1280, height: 1000 } });
await sp.goto("file://" + path.join(here, "scene.html"));
await sp.waitForTimeout(500);
await sp.click("#t-dusk"); await sp.waitForTimeout(800);
await sp.click("#s-radio");
for (let i = 0; i < 400; i++) { if ((await sp.evaluate(() => window.sceneJob())) === "touch") break; await sp.waitForTimeout(40); }
await sp.waitForTimeout(100);
await sp.screenshot({ path: path.join(here, "scene-switch.png"), fullPage: true });
await b.close();
console.log("scene-board.png, scene-walk.png, scene-night.png, scene-switch.png written");
