/* The board for Field's outsides at steps 1 to 5 (the Tent, the Hut, the Bungalow, the Lodge and Field headquarters):
   node art/quarters/iso/outsides-field-steps-board.mjs -> outsides-field-steps-board.html and .png.
   Rows are the steps. Columns are summer by day, autumn at dusk, winter at night, and summer by day on the dark page,
   each with nothing placed and then with a door, a roof and a yard thing placed. A second sheet shows each of the
   fifteen things at the Tent, the Hut and the Lodge. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import * as L from "./scene/lib.mjs";
import * as OB from "./scene/outside.mjs";
import { ready, OUTSIDE_THING_IDS } from "./outside-things.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
await ready();
/* headquarters' outside imports modules the art folder does not hold (the figures), so it is drawn from the site's copy of it
   (scripts/quarters-art.mjs), which stands in for them */
let OH = null;
try {
  OH = await import("../../../src/assets/js/quarters/iso/art/outside/scene-hq/outside-hq.js");
  /* the site's copy takes the things from a chunk the page hands it (outside-site.js); hand it the site's own copy of that chunk */
  const site = await import("../../../src/assets/js/quarters/iso/outside-site.js"), th = await import("../../../src/assets/js/quarters/iso/art/outside/outside-things.js");
  await th.ready(); site.setOutsideThings(th);
} catch (e) { console.log("headquarters is not drawn:", e.message.split("\n")[0]); }
const STEPS = [["tent", 1], ["hut", 2], ["bungalow", 3], ["lodge", 4], ["hq", 5]];
const ON = { day: [], dusk: ["porch", "main", "hall", "deck", "cellar"], night: ["porch", "main", "bunk", "study", "hall", "deck", "cellar"] };
const ROOMS = ["porch", "main", "bunk", "study", "workshop", "hall", "deck", "cellar"];
const CSS = [...ROOMS.map((s) => `.ox:not(.s-${s}) .on-${s},.ox.s-${s} .off-${s}{display:none}`),
  ".ox:not(.t-day) .only-day,.ox:not(.t-dusk) .only-dusk,.ox:not(.t-night) .only-night,.ox.t-day .not-day,.ox.t-night .not-night{display:none}",
  ".ox.t-day .pool{opacity:.3}.ox.t-dusk .pool{opacity:.75}"].join("");
export function still(step, season, tn, mode, things = [], uid = "o") {
  const O = step === "hq" ? OH : OB, built = O.buildOutside(step === "hq" ? { S: 40, season, pre: uid, things } : { S: 40, season, pre: uid, things, step }), p = O.paintOutside(built);
  let body = p.body;
  if (p.doorFrames) body = body.replace(/(<g class="dfs"[^>]*>)<\/g>/, `$1${p.doorFrames[0]}</g>`);
  const cls = ["ox", `t-${tn}`, `m-${mode}`, ...ON[tn].map((s) => `s-${s}`)].join(" "), t = L.tokens(mode, tn), vars = L.cssDecl(t, L.usedNames(body + CSS).filter((n) => t[n] != null));
  const el = (body.match(/<(?!\/)[a-z]/g) || []).length;
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${p.vb.join(" ")}"><style>${CSS}</style><g class="${cls}" style="${vars}">${body}</g></svg>`, elements: el };
}
const COLS = [["summer", "day", "light"], ["autumn", "dusk", "light"], ["winter", "night", "dark"], ["summer", "day", "dark"]];
const SET = ["door-plank", "roof-vane", "yard-swing"];
const fig = (st, season, tn, mode, things, cap) => { const s = still(st, season, tn, mode, things); return `<figure style="background:${L.PAGES[mode]};color:${mode === "dark" ? "#eee6d8" : "#2b2219"}">${s.svg}<figcaption>${cap} (${s.elements} elements)</figcaption></figure>`; };
let rows = "";
for (const [st, n] of STEPS) {
  if (st === "hq" && !OH) continue;
  rows += `<h2>Step ${n}: ${st}</h2><div class="row">` + COLS.flatMap(([se, tn, md]) => [fig(st, se, tn, md, [], `${se} ${tn}, ${md}, empty`), fig(st, se, tn, md, SET, `${se} ${tn}, ${md}, placed`)]).join("") + "</div>";
}
let sheet = "";
for (const [st] of STEPS.slice(0, 2).concat([STEPS[3]])) {
  sheet += `<h2>The fifteen things at the ${st}</h2><div class="row">` + OUTSIDE_THING_IDS.map((id) => fig(st, id.startsWith("roof") || id.startsWith("door") ? "summer" : "summer", "day", "light", [id], id)).join("") + "</div>";
}
const html = `<!doctype html><meta charset="utf-8"><title>Field's outsides, steps 1 to 5</title><style>
body{margin:0;padding:16px;font:12px/1.3 system-ui,sans-serif;background:#e9e5dc;color:#2b2219;width:2700px}
h2{font-size:14px;margin:14px 0 4px}.row{display:flex;flex-wrap:wrap;gap:6px}
figure{margin:0;padding:4px;border-radius:6px;width:316px}svg{display:block;width:100%;height:auto}figcaption{margin-top:3px}
</style><h1>Field's outsides, steps 1 to 5</h1>${rows}${sheet}`;
fs.writeFileSync(path.join(here, "outsides-field-steps-board.html"), html);
const { chromium } = createRequire(import.meta.url)("playwright");
let b;
try { b = await chromium.launch(); } catch { b = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" }); }
const pg = await b.newPage({ viewport: { width: 2740, height: 900 } });
await pg.goto("file://" + path.join(here, "outsides-field-steps-board.html"));
await pg.waitForTimeout(500);
await pg.screenshot({ path: path.join(here, "outsides-field-steps-board.png"), fullPage: true });
await b.close();
console.log("outsides-field-steps-board.png written");
