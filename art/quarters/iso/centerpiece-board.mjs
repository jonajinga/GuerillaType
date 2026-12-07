/* The centerpiece's board: node art/quarters/iso/centerpiece-board.mjs -> centerpiece-board.html and .png
   (the owner, December 7, 2026: "I'd like the art frame/piece to be a main centerpiece"; centerpiece.mjs).
   The stills it shows are written to centerpiece-stills/ (kept out of git: run this to see the page).

   The main room before and after at steps 2 to 5 in view 0, by day on the light page and at night on the dark page;
   every frame at the new size; step 5 in the four views; and step 3 at phone width (390 px).
   Run with the avatar body at hand (scene/figures.mjs imports it from its own checkout). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { house, svgDoc, mainFrame, boxFrame, pieces, STEP_IDS, STEP_NAMES, STEP_NO } from "./centerpiece-scene.mjs";
import { CENTER, A0, FRAMES, LIGHT, opening } from "./centerpiece.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, "centerpiece-stills");
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, ".gitignore"), "*\n!.gitignore\n");
const PAGE = { light: "#f4f1ea", dark: "#1d1c1a" }, INK = { light: "#2b2219", dark: "#eee6d8" };
const PC = pieces();
const ART = (frame = "frame-wood") => ({ frame, pieces: PC });
const counts = {};
function still(name, o, vb, mode, time) {
  const r = house(o);
  counts[name] = r.elements;
  fs.writeFileSync(path.join(OUT, name + ".svg"), svgDoc(r.body, vb, { mode, time }));
  return { name, elements: r.elements };
}
const fig = (s, mode, cap, w) => `<figure style="background:${PAGE[mode]};color:${INK[mode]}"><img src="centerpiece-stills/${s.name}.svg" width="${w}" alt=""><figcaption>${cap}</figcaption></figure>`;
const sec = (title, note, figs) => `<section><h2>${title}</h2>${note ? `<p>${note}</p>` : ""}<div class="row">${figs.join("")}</div></section>`;

const rows = [];
/* 1. before and after, view 0 */
const ASP = 1.08, vb0 = mainFrame(0, { aspect: ASP });
for (const st of STEP_IDS) {
  const figs = [];
  for (const [mode, time] of [["light", "day"], ["dark", "night"]]) {
    const b = still(`${st}-before-${mode}-${time}`, { step: st, view: 0 }, vb0, mode, time);
    const a = still(`${st}-after-${mode}-${time}`, { step: st, view: 0, centerpiece: true, art: ART("frame-wood") }, vb0, mode, time);
    figs.push(fig(b, mode, `Today, ${time}, ${mode} page (${b.elements} elements)`, 300), fig(a, mode, `The centerpiece, ${time}, ${mode} page (${a.elements} elements)`, 300));
  }
  rows.push(sec(`Step ${STEP_NO[st]}, ${STEP_NAMES[st]}: the main room in view 0`, st === "hq" ? "At headquarters the south wall is the trophy hall's, so the back window does not move there: the main room keeps its east window only." : "", figs));
}
/* 2. every frame at the new size */
{
  const vb = boxFrame(0, [A0 - 0.25, 0, CENTER.z - 0.2, A0 + CENTER.w + 0.2, LIGHT.y1 + 0.05, CENTER.z + CENTER.h + LIGHT.z1 + 0.05], 0.12);
  const figs = [];
  for (const f of FRAMES) for (const [mode, time] of [["light", "day"], ["dark", "night"]]) {
    const s = still(`frame-${f.id}-${mode}-${time}`, { step: "hq", view: 0, centerpiece: true, art: ART(f.id) }, vb, mode, time);
    const ob = opening(f.id);
    figs.push(fig(s, mode, `${f.name}, ${time}, ${mode} page. The art fills ${(ob.x1 - ob.x0).toFixed(2)} by ${(ob.z1 - ob.z0).toFixed(2)} squares (${s.elements} elements in the house)`, 300));
  }
  rows.push(sec("Every frame at the new size", `Each frame keeps the proportions of today's flat drawing (art/quarters/frames.mjs), scaled from 46 wide to ${CENTER.w} squares. The piece is one of the site's background pictures, cut to fill the opening whatever its shape. By day the light is plain brass; at dusk and night its lip is lit and a warm wash falls down the wall and over the art.`, figs));
}
/* 3. step 5 in the four views */
{
  const figs = [];
  for (const v of [0, 1, 2, 3]) {
    const s = still(`hq-v${v}-light-day`, { step: "hq", view: v, centerpiece: true, art: ART("frame-gilt") }, mainFrame(v, { aspect: ASP }), "light", "day");
    const n = s.name.replace("light-day", "dark-night"); still(n, { step: "hq", view: v, centerpiece: true, art: ART("frame-gilt") }, mainFrame(v, { aspect: ASP }), "dark", "night");
    const how = v === 0 ? "the north wall faces you" : v === 3 ? "the north wall stands on the left, the art seen from the room's other corner" : "the north wall is the near wall here, cut to a sill, and a cut wall carries nothing (as every wall thing in the scene)";
    figs.push(fig(s, "light", `View ${v}: ${how} (${s.elements} elements)`, 300), fig({ name: n }, "dark", `View ${v}, night (${counts[n]} elements)`, 300));
  }
  rows.push(sec("Step 5, Field headquarters, in the four views (gilt frame)", "", figs));
}
/* 4. phone width */
{
  const vb = mainFrame(0, { aspect: 390 / 420, pad: 0.1 });
  const a = still("phone-bungalow-light-day", { step: "bungalow", view: 0, centerpiece: true, art: ART("frame-wood") }, vb, "light", "day");
  const b = still("phone-bungalow-dark-night", { step: "bungalow", view: 0, centerpiece: true, art: ART("frame-wood") }, vb, "dark", "night");
  const c = still("phone-bungalow-before-light-day", { step: "bungalow", view: 0 }, vb, "light", "day");
  rows.push(sec("Step 3, the Bungalow, at phone width (390 px)", "The main room as a phone shows it, today and with the centerpiece.", [fig(c, "light", "Today, day", 390), fig(a, "light", "The centerpiece, day", 390), fig(b, "dark", "The centerpiece, night", 390)]));
}

const today = CENTER.today;
const html = `<!doctype html><meta charset="utf-8"><title>The art as the main room's centerpiece</title><style>
body{margin:0;padding:20px;font:13px/1.45 system-ui,sans-serif;background:#e9e5dc;color:#2b2219;width:1300px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:15px;margin:22px 0 6px}p{max-width:78ch;margin:4px 0 8px}
.row{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start}
figure{margin:0;padding:8px;border-radius:8px}figure img{display:block;height:auto}figcaption{margin-top:6px;max-width:300px}
table{border-collapse:collapse;margin:6px 0}td,th{border:1px solid #b9ae98;padding:3px 8px;text-align:left}
</style>
<h1>The art as the main room's centerpiece</h1>
<p>The owner, December 7, 2026: "I'd like the art frame/piece to be a main centerpiece." A design for the isometric house; the site is not changed.</p>
<table><tr><th></th><th>Today</th><th>The centerpiece</th></tr>
<tr><td>Size (floor squares)</td><td>${today.w} by ${today.h}</td><td>${CENTER.w} by ${CENTER.h}: twice as wide and tall, four times the face</td></tr>
<tr><td>Where</td><td>North wall, over the bookcase (x ${today.a0} to ${(today.a0 + today.w).toFixed(2)}, foot at ${today.z})</td><td>North wall, centered over the desk (x ${A0.toFixed(2)} to ${(A0 + CENTER.w).toFixed(2)}, foot at ${CENTER.z}, top at ${(CENTER.z + CENTER.h).toFixed(2)}, the desk's middle at x ${CENTER.cx}); a picture light above it</td></tr>
<tr><td>Steps</td><td colspan="2">The same place from step 2 (Hut) to step 5 (headquarters). Step 1, the Tent, has no wall for it (sloped canvas): it keeps today's behavior, with no Art place.</td></tr>
<tr><td>What moved</td><td colspan="2">The back window (north wall, x 1.9 to 3.1) leaves the north wall: to the south wall (x 3.3 to 4.5, over the dog's bed) at steps 2 to 4, and away at step 5, where that wall is the trophy hall's. Its curtains go with it. The radio on the bookcase moves 0.3 west (x 0.62 to 0.32), clear of the frame's foot. Today's small picture is replaced by the centerpiece. The clock (x 3.45) and the stove stay.</td></tr>
<tr><td>Turns</td><td colspan="2">With several pieces each is an image layer, the last on top; the art takes turns without a fade, as today.</td></tr></table>
${rows.join("")}`;
fs.writeFileSync(path.join(here, "centerpiece-board.html"), html);

const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const pg = await b.newPage({ viewport: { width: 1340, height: 900 } });
await pg.goto("file://" + path.join(here, "centerpiece-board.html"));
await pg.waitForLoadState("load");
await pg.waitForTimeout(800);
await pg.screenshot({ path: path.join(here, "centerpiece-board.png"), fullPage: true });
await b.close();
console.log("centerpiece-board.html and centerpiece-board.png written;", Object.keys(counts).length, "stills");
