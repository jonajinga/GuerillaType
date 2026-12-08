/* The board for design batch D18 on the site: the Mountain cabin's and the Desert outpost's outsides, at the five steps, by
   day on the light page and at night on the dark page, each beside today's flat outside, then the top step in the four
   views and the fifteen things placed at three steps:
   node art/quarters/iso/outsides-18-board.mjs writes outsides-18-board.html and outsides-18-board.png (kept out of the repository). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { KINDS, scene } from "../kinds.mjs";
import { tokens, cssDecl } from "./scene/lib.mjs";
import { buildMountain, STEPS as MT } from "./outside-mountain.mjs";
import { buildDesert, STEPS as DS } from "./outside-desert.mjs";
import { renderQ } from "./outside-17-lib.mjs";
import { OUTSIDE_THING_IDS, ready } from "./outside-things.mjs";
await ready();

const here = path.dirname(fileURLToPath(import.meta.url));
const KIND = Object.fromEntries(KINDS.map((k) => [k.id, k]));
const SETS = [["mountain", "Mountain cabin", buildMountain, MT.map((x) => x.name)], ["desert", "Desert outpost", buildDesert, DS.map((x) => x.name)]];
const flat = (id, step, h) => `<figure style="${cssDecl(tokens("light", "day"))}"><div class="art">${scene(KIND[id], step).replace(/<svg /, `<svg height="${h}" `)}</div><figcaption>today's flat</figcaption></figure>`;
const fig = (r, label, mode, time, scale = 1) => `<figure style="${cssDecl(tokens(mode, time))};background:${mode === "dark" ? "#1d1c1a" : "#f4f1ea"};color:${mode === "dark" ? "#f4f1ea" : "#1d1c1a"}"><div class="art">${r.svg.replace(/width="(\d+)" height="(\d+)"/, (m, w, h) => `width="${Math.round(w * scale)}" height="${Math.round(h * scale)}"`)}</div><figcaption>${label}<br>${r.elements} elements, ${r.bytes} bytes</figcaption></figure>`;
const rows = [];
for (const [id, name, build, steps] of SETS) {
  rows.push(`<h2>${name}: the five steps, summer, light page by day and dark page at night, each beside today's flat outside</h2>`);
  steps.forEach((nm, i) => rows.push(`<div class="row">${flat(id, i + 1, 150)}${fig(renderQ(build(i + 1, 0, { season: "summer" }), 0, 32), `${i + 1}. ${nm}, day`, "light", "day")}${fig(renderQ(build(i + 1, 0, { night: true, season: "summer" }), 0, 32), `${i + 1}. ${nm}, night`, "dark", "night")}</div>`));
  rows.push(`<h2>${name}: the top step in the four views, day</h2><div class="row">${[0, 1, 2, 3].map((v) => fig(renderQ(build(5, v, {}), v, 32), `${steps[4]}, view ${v}`, "light", "day", 0.62)).join("")}</div>`);
  /* each of the fifteen things, placed one at a time on each step (the Door, the Roof, the Yard) */
  for (const st of [1, 3, 5]) rows.push(`<h2>${name}, ${steps[st - 1]}: the fifteen things, one at a time (day)</h2><div class="row">${OUTSIDE_THING_IDS.map((t) => fig(renderQ(build(st, 0, { things: [t] }), 0, 32), t, "light", "day", 0.4)).join("")}</div>`);
}
const html = `<!doctype html><meta charset="utf-8"><title>Isometric quarters, batch D18</title><style>
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#e9e6df;color:#222;width:2460px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:15px;margin:26px 0 6px;border-top:1px solid #bbb;padding-top:10px}
.row{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;margin-bottom:8px}
figure{margin:0;padding:8px;border-radius:6px;background:#f4f1ea;color:#1d1c1a}
figcaption{font-size:11px;margin-top:4px}.art svg{display:block}
</style><h1>Isometric quarters, design batch D18: the Mountain cabin and the Desert outpost outsides (S = 32)</h1>${rows.join("")}`;
fs.writeFileSync(path.join(here, "outsides-18-board.html"), html);
const { chromium } = createRequire(import.meta.url)("playwright");
let b; try { b = await chromium.launch(); } catch { b = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" }); }
const pg = await b.newPage({ viewport: { width: 2500, height: 900 }, deviceScaleFactor: 1 });
await pg.goto("file://" + path.join(here, "outsides-18-board.html"));
await pg.screenshot({ path: path.join(here, "outsides-18-board.png"), fullPage: true });
await b.close();
console.log("board written");
