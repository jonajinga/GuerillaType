/* The board for design batch D9: node art/quarters/iso/finishes-board.mjs -> finishes-board.html and .png */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { boardCss } from "../kit.mjs";
import { wallFill, floorFill } from "../room.mjs";
import { box, render } from "./kit.mjs";
import { WALLPAPERS, FLOORINGS, finishScene, withDefs, drawFinished } from "./finishes.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
let UID = 0;
const fig = (svg, label, dark, w) => `<figure class="${dark ? "qd" : "ql"}"><div class="art"${w ? ` style="width:${w}px"` : ""}>${svg}</div><figcaption>${label}</figcaption></figure>`;
const row = (title, cells) => `<section><h2>${title}</h2><div class="row">${cells.join("")}</div></section>`;
const flat = (inner, vb) => `<svg viewBox="${vb}" width="170">${inner}</svg>`;

/* a corner of two walls on a 4 by 4 floor */
function corner(id, dark, view = 0) {
  const sc = { W: 4, D: 4, floor: [box(0, 0, -0.2, 4, 4, 0.2, "floor")], back: [], ground: [], solids: view === 2 ? [box(0, 3.75, 0, 4, 0.25, 3, "wood"), box(3.75, 0, 0, 0.25, 3.75, 3, "wood")] : [box(0, 0, 0, 4, 0.25, 3, "wood"), box(0, 0.25, 0, 0.25, 3.75, 3, "wood")] };
  const defs = finishScene(sc, { view, wall: id, room: view === 2 ? { x0: 0, y0: 0, x1: 3.75, y1: 3.75 } : { x0: 0.25, y0: 0.25, x1: 4, y1: 4 }, pre: `c${++UID}` });
  return withDefs(render(sc, { view, S: 32 }), defs).svg;
}
function floor4(id, view = 0) {
  const sc = { W: 4, D: 4, floor: [box(0, 0, -0.2, 4, 4, 0.2, "floor")], back: [], ground: [], solids: [] };
  const defs = finishScene(sc, { view, floor: id, pre: `g${++UID}` });
  return withDefs(render(sc, { view, S: 32 }), defs).svg;
}
const rows = [];
rows.push(row("A. The wallpapers on a corner of two walls (view 0), light and dark, beside today's flat swatch (light)", WALLPAPERS.map((w) => `<div class="grp">${fig(corner(w.id), w.name + ", light", false)}${fig(corner(w.id), w.name + ", dark", true)}${fig(flat(wallFill(w.id, 0, 0, 400, 186), "0 0 400 186"), "today, flat", false)}</div>`)));
rows.push(row("A2. The wallpapers from the opposite corner (view 2), light", WALLPAPERS.map((w) => fig(corner(w.id, false, 2), w.name, false))));
rows.push(row("B. The floorings on a 4 by 4 floor (view 0), light and dark, beside today's flat swatch", FLOORINGS.map((f) => `<div class="grp">${fig(floor4(f.id), f.name + ", light", false)}${fig(floor4(f.id), f.name + ", dark", true)}${fig(flat(floorFill(f.id, 0, 186, 400, 64), "0 186 400 64"), "today, flat", false)}</div>`)));
const COMBOS = [["wall-bamboo", "floor-planks"], ["wall-palms", "floor-check"], ["wall-stone", "floor-herring"]];
for (const [w, f] of COMBOS) for (const dark of [false, true]) rows.push(row(`C. Bungalow, ${w} with ${f}, views 0 to 3, ${dark ? "dark" : "light"}`, [0, 1, 2, 3].map((v) => { const r = drawFinished("bungalow", { view: v, wall: w, floor: f, pre: `b${++UID}` }); return fig(r.svg, `view ${v}: ${r.total} elements, ${r.bytes} bytes`, dark); })));
const html = `<!doctype html><meta charset="utf-8"><title>Isometric quarters, batch D9, finishes</title><style>
${boardCss()}
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#f4f2ee;color:#222;width:2500px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:14px;margin:18px 0 6px}
.grp{display:flex;gap:6px;align-items:flex-end;margin-right:14px}.row{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}
figure{margin:0;padding:8px;border-radius:6px;background:var(--q-paper);color:var(--q-ink)}
figcaption{font-size:11px;margin-top:4px}.art svg{display:block}
</style><h1>Isometric quarters, design batch D9: the finishes (S = 32)</h1>${rows.join("")}`;
fs.writeFileSync(path.join(here, "finishes-board.html"), html);
const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch().catch(() => chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" }));
const pg = await b.newPage({ viewport: { width: 2540, height: 900 }, deviceScaleFactor: 2 });
await pg.goto("file://" + path.join(here, "finishes-board.html"));
await pg.screenshot({ path: path.join(here, "finishes-board.png"), fullPage: true });
await b.close();
console.log("board written");
