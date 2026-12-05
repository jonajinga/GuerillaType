/* The board for design batch D4, the desk things: node art/quarters/iso/desk-things-board.mjs
   writes desk-things-board.html and desk-things-board.png (Playwright, device scale factor 2, full page). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { boardCss, keyed, idSpace, loadMark } from "../kit.mjs";
import { ITEMS } from "../items.mjs";
import { HERO } from "./hero.mjs";
import { DESK_THINGS, show, render, localVars, DESK_SPOTS, DESK_Z, W as TW, D as TD } from "./desk-things.mjs";
import { place } from "./kit.mjs";

await loadMark();
const here = path.dirname(fileURLToPath(import.meta.url));
const BY = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
const HP = 192;

const tile = (r, label, dark, extra = "") => `<figure class="${dark ? "qd" : "ql"}"><div class="art">${r.svg}</div><figcaption>${label}<br>${r.bytes} bytes${extra}</figcaption></figure>`;
let FN = 0;
function flatTile(id, px, dark = false) {
  idSpace(`f${++FN}_`);
  const it = BY[id], body = keyed(() => it.draw({ ctx: false })), svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${px}" height="${px}">${body}</svg>`;
  return `<figure class="${dark ? "qd" : "ql"}"><div class="art">${svg}</div><figcaption>today's flat<br>${Buffer.byteLength(svg)} bytes</figcaption></figure>`;
}
function sz(spec) { const g = spec.draw(0, 0, 0, { view: 0, W: 2.4, D: 1.2 }); let b = [9, 9, 9, -9, -9, -9]; const w = (s) => { if (s.items) s.items.forEach(w); else b = [Math.min(b[0], s.bb[0]), Math.min(b[1], s.bb[1]), Math.min(b[2], s.bb[2]), Math.max(b[3], s.bb[3]), Math.max(b[4], s.bb[4]), Math.max(b[5], s.bb[5])]; }; w(g); return `${(b[3] - b[0]).toFixed(2)} wide, ${(b[4] - b[1]).toFixed(2)} deep, ${(b[5]).toFixed(2)} high`; }
function variant(spec) {
  const big = show(spec, {}, 0, HP), back = show(spec, {}, 2, HP);
  const cells = [tile(big, "192 px light", false), tile(big, "192 px dark", true), tile(back, "back (view 2), light", false)];
  for (let v = 0; v < 4; v++) { const r = show(spec, { surround: false }, v, 0), z = { ...r, svg: r.svg.replace(/width="(\d+)" height="(\d+)"/, (m, a, c) => `width="${a * 4}" height="${c * 4}"`) }; cells.push(tile(z, `view ${v} (shown 4x)`, false, "")); }
  cells.push(flatTile(spec.id, Math.round(big.h)));
  const note = spec.grade === "rare" ? " (rare)" : "";
  return `<div class="variant"><h3>${spec.name}${note} <span class="id">${spec.id}</span></h3><p class="note">scale ${spec.scale}: about ${sz(spec)} floor squares (spot 0.45 by 0.40; desk 2.4 by 1.2)</p><div class="row">${cells.join("")}</div></div>`;
}

/* ---- the scene: the desk with four things on its four spots ----------------- */
const SPOT_AT = (n) => { const [x0, y0, x1, y1] = DESK_SPOTS[n]; return [x0 + (x1 - x0 - TW) / 2, y0 + (y1 - y0 - TD) / 2]; };
function deskScene(keys, view) {
  const desk = HERO.desk.build({ lamp: false, keyboard: false, book: false, thing: false });
  const solids = [place(desk, 0, 2.4, 1.2, 0, 0)];
  ["lamp", "keyboard", "book", "thing"].forEach((n, i) => { const [x, y] = SPOT_AT(n); solids.push(DESK_THINGS[keys[i]].draw(x, y, 0, { z: DESK_Z, view, W: 2.4, D: 1.2 })); });
  return render({ W: 2.4, D: 1.2, floor: [], ground: [], solids }, { view, S: 120 }, { sw: 1.6 });
}
const sceneRow = (keys, title) => `<h3>${title}</h3><div class="row">${[0, 1, 2, 3].flatMap((v) => [false, true].map((d) => tile(deskScene(keys, v), `view ${v}, ${d ? "dark" : "light"}`, d))).join("")}</div>`;
const SC1 = ["bonsai", "typewriter", "hourglass", "mug"], SC2 = ["skull", "radio", "cake", "sparklers"];

const order = ["mug", "typewriter", "hourglass", "pencils", "phone", "compass", "bonsai", "quill", "fan", "lamp", "radio", "sparklers", "halloweenCandle", "skull", "card", "cake"];
const html = `<!doctype html><meta charset="utf-8"><title>Isometric quarters, batch D4, the desk things</title><style>
${boardCss()}
.ql{${Object.entries(localVars("light")).map(([k, v]) => `--${k}:${v}`).join(";")}}
.qd{${Object.entries(localVars("dark")).map(([k, v]) => `--${k}:${v}`).join(";")}}
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#f4f2ee;color:#222;width:2160px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:16px;margin:26px 0 2px;border-top:1px solid #bbb;padding-top:10px}h3{font-size:13px;margin:12px 0 4px}.id{font-weight:400;color:#777}
p{margin:2px 0 6px;max-width:1100px}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}
figure{margin:0;padding:6px;border-radius:6px;background:var(--q-paper);color:var(--q-ink)}
figcaption{font-size:10.5px;margin-top:3px;max-width:230px}
.art svg{display:block}
</style><h1>Isometric quarters, design batch D4: the 16 desk things</h1>
<p>Each thing fits the desk's one thing spot (0.45 by 0.40 floor squares), each at its true size against the 2.4 by 1.2 desk (its scale is given under its name). Left to right: the 192 px build in light and dark, its back, the four room-scale views, and today's flat drawing.</p>
<section><h2>The 16 things</h2>${order.map((k) => variant(DESK_THINGS[k])).join("")}</section>
<section><h2>On the desk</h2><p>The desk from the hero set with four things on its four spots (lamp, keyboard, book and thing), in the four views.</p>${sceneRow(SC1, "Typewriter, hourglass, bonsai, mug")}${sceneRow(SC2, "Sugar skull, card, cake, sparklers")}</section>`;
fs.writeFileSync(path.join(here, "desk-things-board.html"), html);

const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch().catch(() => chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" }));
const pg = await b.newPage({ viewport: { width: 2200, height: 900 }, deviceScaleFactor: 2 });
await pg.goto("file://" + path.join(here, "desk-things-board.html"));
await pg.screenshot({ path: path.join(here, "desk-things-board.png"), fullPage: true });
await b.close();
console.log("desk things board written");
