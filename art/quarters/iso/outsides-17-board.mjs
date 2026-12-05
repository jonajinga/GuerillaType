/* The board for design batch D17, the Treehouse village and the Houseboat outsides:
   node art/quarters/iso/outsides-17-board.mjs writes outsides-17-board.html and outsides-17-board.png. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { boardCss } from "../kit.mjs";
import { KINDS, scene } from "../kinds.mjs";
import { buildTree, renderQ, TREE_STEPS } from "./outside-tree.mjs";
import { buildBoat, BOAT_STEPS } from "./outside-boat.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const KIND = Object.fromEntries(KINDS.map((k) => [k.id, k]));
const SETS = [["tree", "Treehouse village", buildTree, TREE_STEPS], ["boat", "Houseboat", buildBoat, BOAT_STEPS]];
const flat = (id, step, h) => `<figure class="ql"><div class="art">${scene(KIND[id], step).replace(/<svg /, `<svg height="${h}" `)}</div><figcaption>today's flat</figcaption></figure>`;
const fig = (r, label, dark, scale = 1) => `<figure class="${dark ? "qd" : "ql"}"><div class="art">${r.svg.replace(/width="(\d+)" height="(\d+)"/, (m, w, h) => `width="${Math.round(w * scale)}" height="${Math.round(h * scale)}"`)}</div><figcaption>${label}<br>${r.elements} elements, ${r.bytes} bytes</figcaption></figure>`;
const rows = [];
for (const [id, name, build, steps] of SETS) {
  rows.push(`<h2>${name}: the five steps, view 0, light and dark, each beside today's flat outside</h2>`);
  steps.forEach((nm, i) => { const r = renderQ(build(i + 1, 0), 0, 32); rows.push(`<div class="row">${flat(id, i + 1, 150)}${fig(r, `${i + 1}. ${nm}, light`, false)}${fig(r, `${i + 1}. ${nm}, dark`, true)}</div>`); });
  rows.push(`<h2>${name}: the top step in the four views, light</h2><div class="row">${[0, 1, 2, 3].map((v) => fig(renderQ(build(5, v), v, 32), `${steps[4]}, view ${v}`, false, 0.62)).join("")}</div>`);
  const k = 0.5;
  rows.push(`<h2>${name}: the five steps side by side at one scale</h2><div class="row strip">${steps.map((nm, i) => fig(renderQ(build(i + 1, 0), 0, 32), `${i + 1}. ${nm}`, false, k)).join("")}</div>`);
}
const html = `<!doctype html><meta charset="utf-8"><title>Isometric quarters, batch D17</title><style>
${boardCss()}
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#f4f2ee;color:#222;width:2460px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:15px;margin:26px 0 6px;border-top:1px solid #bbb;padding-top:10px}
.row{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;margin-bottom:8px}.strip{flex-wrap:nowrap}
figure{margin:0;padding:8px;border-radius:6px;background:var(--q-paper);color:var(--q-ink)}
figcaption{font-size:11px;margin-top:4px}.art svg{display:block}
</style><h1>Isometric quarters, design batch D17: the Treehouse village and the Houseboat outsides (S = 32)</h1>${rows.join("")}`;
fs.writeFileSync(path.join(here, "outsides-17-board.html"), html);
const { chromium } = createRequire(import.meta.url)("playwright");
let b; try { b = await chromium.launch(); } catch { b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }); }
const pg = await b.newPage({ viewport: { width: 2500, height: 900 }, deviceScaleFactor: 1.5 });
await pg.goto("file://" + path.join(here, "outsides-17-board.html"));
await pg.screenshot({ path: path.join(here, "outsides-17-board.png"), fullPage: true });
await b.close();
console.log("board written");
