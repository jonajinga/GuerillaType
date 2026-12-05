/* The board for design batch D6, the floor things: node art/quarters/iso/floor-things-board.mjs
   writes floor-things-board.html and floor-things-board.png (Playwright, device scale factor 2, full page). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { boardCss, keyed, idSpace, loadMark } from "../kit.mjs";
import { ITEMS } from "../items.mjs";
import { FLOOR_THINGS, RUG_IDS, RUG_CSS, SCENE, show, render, lodgeScene } from "./floor-things.mjs";

await loadMark();
const here = path.dirname(fileURLToPath(import.meta.url));
const BY = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
const HP = 192;
const tile = (r, label, dark) => `<figure class="${dark ? "qd" : "ql"}"><div class="art">${r.svg}</div><figcaption>${label}<br>${r.bytes} bytes</figcaption></figure>`;
let FN = 0;
function flatTile(id, label, px) {
  idSpace(`f${++FN}_`);
  const it = BY[id], body = keyed(() => it.draw({ ctx: false }));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${px}" height="${px}">${body}</svg>`;
  return `<figure class="ql"><div class="art">${svg}</div><figcaption>${label}<br>today's flat, ${Buffer.byteLength(svg)} bytes</figcaption></figure>`;
}
function variant(spec, o = {}, label = spec.name) {
  const big = show(spec, o, 0, HP), cells = [tile(big, `${label}, 192 px light`, false), tile(big, `${label}, 192 px dark`, true), tile(show(spec, o, 2, HP), `${label}, view 2, light`, false)];
  for (let v = 0; v < 4; v++) cells.push(tile(show(spec, o, v, 0), `view ${v}`, false));
  const fp = Math.round(Math.max(big.h, 96));
  cells.push(flatTile(spec.flat, label, Math.min(fp, 192)));
  return `<div class="variant"><h3>${label} <span>(${spec.grade}; footprint ${spec.footprint[0]} by ${spec.footprint[1]} squares)</span></h3><div class="row">${cells.join("")}</div></div>`;
}
const section = (t, c, vs) => `<section><h2>${t}</h2><p>${c}</p>${vs.join("")}</section>`;
const F = FLOOR_THINGS, secs = [];
secs.push(section("1. Furniture of the floor", "The woven mat, the footlocker, the chest, the cushion in its default orange, and the three rare pieces below.", ["floor-mat", "floor-locker", "floor-chest", "floor-cushion"].map((k) => variant(F[k]))));
secs.push(section("2. The rare pieces", "The hammock, the wood stove (its fire is flat and never shaded) and the lunar orange tree carry brass or gold, a woven or glazed finish and more parts than the standard pieces.", ["floor-hammock", "floor-stove", "season-lunar-orange"].map((k) => variant(F[k]))));
secs.push(section("3. Living things", "Leaves are shaped blades, folded along the rib so each takes two tones; the tree is faceted boughs.", ["floor-palm", "floor-plant", "season-christmas-tree"].map((k) => variant(F[k]))));
secs.push(section("4. The seasons", "Pumpkin (its face turns to the viewer in every view), harvest basket, balloons.", ["season-halloween-pumpkin", "season-thanks-basket", "season-birthday-balloons"].map((k) => variant(F[k]))));
const rugRow = (dark, px) => `<div class="row">${RUG_IDS.map((c) => tile(show(F[`floor-rug-${c}`], {}, 0, px), `Rug, ${c}${dark ? ", dark" : ""}`, dark)).join("")}</div>`;
secs.push(`<section><h2>5. The eight rugs</h2><p>One spec in the eight bandana colors, light then dark, then the room-scale view 0, then today's flat rug.</p>${rugRow(false, 190)}${rugRow(true, 190)}<div class="row">${RUG_IDS.map((c) => tile(show(F[`floor-rug-${c}`], {}, 0, 0), `Rug, ${c}, S = 32`, false)).join("")}${flatTile("floor-rug-red", "Rug, red", 96)}</div></section>`);
const sceneTile = (v, dark) => { const r = render(lodgeScene(v), { view: v, S: 40 }, { sw: 1.2 }); return tile(r, `Lodge, view ${v}, ${dark ? "dark" : "light"}`, dark); };
secs.push(`<section><h2>6. The Lodge with eight floor things</h2><p>${SCENE.map((s) => F[s[0]].name).join(", ")}, in the four views, light and dark.</p><div class="row">${[0, 1, 2, 3].flatMap((v) => [sceneTile(v, false), sceneTile(v, true)]).join("")}</div></section>`);
const html = `<!doctype html><meta charset="utf-8"><title>Isometric quarters, batch D6, the floor things</title><style>
${boardCss()}${RUG_CSS}
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#f4f2ee;color:#222;width:2160px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:16px;margin:26px 0 2px;border-top:1px solid #bbb;padding-top:10px}h3{font-size:13px;margin:12px 0 4px}h3 span{font-weight:400}
p{margin:2px 0 6px;max-width:1100px}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}
figure{margin:0;padding:6px;border-radius:6px;background:var(--q-paper);color:var(--q-ink)}
figcaption{font-size:10.5px;margin-top:3px;max-width:230px}
.art svg{display:block}
</style><h1>Isometric quarters, design batch D6: the floor things</h1>${secs.join("")}`;
fs.writeFileSync(path.join(here, "floor-things-board.html"), html);
const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch().catch(() => chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" }));
const pg = await b.newPage({ viewport: { width: 2200, height: 900 }, deviceScaleFactor: 2 });
await pg.goto("file://" + path.join(here, "floor-things-board.html"));
await pg.screenshot({ path: path.join(here, "floor-things-board.png"), fullPage: true });
await b.close();
console.log("floor things board written");
