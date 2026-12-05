/* The board for the nature kit (design batch D19): node art/quarters/iso/nature-board.mjs
   -> nature-board.html and nature-board.png (Playwright, chromium). */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { boardCss } from "../kit.mjs";
import { box, cyl, render as kitRender } from "./kit.mjs";
import * as MT from "./outside-mountain.mjs";
import * as OT from "./outside-tree.mjs";
import { KINDS, make, broadleaf, compose, bounds } from "./nature.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const H = (s) => s;

/* ---- helpers --------------------------------------------------------------------------------- */
const cellSvg = (inner, [x0, y0, x1, y1], z = 1, pad = 6) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0 - pad} ${y0 - pad} ${x1 - x0 + 2 * pad} ${y1 - y0 + 2 * pad}" width="${Math.round((x1 - x0 + 2 * pad) * z)}" height="${Math.round((y1 - y0 + 2 * pad) * z)}">${inner}</svg>`;
const kitCell = (r, z) => r.svg.replace(/width="(\d+)" height="(\d+)"/, (_, w, h) => `width="${Math.round(w * z)}" height="${Math.round(h * z)}"`);
/* put nature svg into a kit render's svg and widen its viewBox to hold it */
function embed(r, inner, bb, z = 1) {
  const m = r.svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/);
  let [vx, vy, vw, vh] = m.slice(1).map(Number);
  const x0 = Math.min(vx, bb[0] - 4), y0 = Math.min(vy, bb[1] - 4), x1 = Math.max(vx + vw, bb[2] + 4), y1 = Math.max(vy + vh, bb[3] + 4);
  return r.svg.replace(/viewBox="[^"]*" width="\d+" height="\d+"/, `viewBox="${f(x0)} ${f(y0)} ${f(x1 - x0)} ${f(y1 - y0)}" width="${Math.round((x1 - x0) * z)}" height="${Math.round((y1 - y0) * z)}"`).replace(/<\/g><\/svg>$/, `</g>${inner}</svg>`);
}
const f = (v) => Math.round(v * 10) / 10;
const fig = (cls, svg, cap) => `<figure class="${cls}">${svg}<figcaption>${cap}</figcaption></figure>`;
const grassFloor = (W, D) => [box(0, 0, -0.52, W, D, 0.34, "dirt"), box(0, 0, -0.18, W, D, 0.18, "grass")];

/* ---- 1. every kind, large, light and dark ------------------------------------------------------ */
const Z1 = 2.2;
const kindCell = (k, dark) => { const r = make(k, 0, 0, 0, {}); return fig(dark ? "qd" : "ql", cellSvg(r.svg, r.bbox, Z1 * (k.size < 1.1 && /grass|flowers|fern|bush|boulder|rocks|reeds|stump|fire|snow|sand|dirt|stepping|dune/i.test(k.id) ? 1.5 : 1)), `${k.label}: ${r.bytes} B`); };
const s1 = `<section><h2>1. Every kind, view 0, light and dark page (bytes of SVG at the size shown)</h2><div class="row wrap">${KINDS.map((k) => kindCell(k, false)).join("")}</div><div class="row wrap">${KINDS.map((k) => kindCell(k, true)).join("")}</div></section>`;
const viewsRow = KINDS.filter((k) => ["broadleafM", "pineSnow", "palm", "willow", "duneLong", "firePit"].includes(k.id)).map((k) => [0, 1, 2, 3].map((v) => { const r = make(k, 0, 0, v, {}); return fig("ql", cellSvg(r.svg, r.bbox, 1.4), `${k.label}, view ${v}`); }).join("")).join("");
const s1b = `<section><h2>1b. Views 0 to 3 (light stays upper left; 1 and 3 mirror the shape)</h2><div class="row wrap">${viewsRow}</div></section>`;

/* ---- 2. before and after ------------------------------------------------------------------------ */
const patchSrc = (file, extra) => {
  const kitUrl = pathToFileURL(path.join(here, "kit.mjs")).href, heroUrl = pathToFileURL(path.join(here, "hero.mjs")).href;
  let src = fs.readFileSync(path.join(here, file), "utf8").replace('from "./kit.mjs"', `from "${kitUrl}"`).replace('from "./hero.mjs"', `from "${heroUrl}"`);
  return src + extra;
};
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nature-board-"));
/* the same file, with tree() and canopy() exported as oldTree and oldCanopy; and a copy where they place markers */
fs.writeFileSync(path.join(tmp, "today.mjs"), patchSrc("outside-tree.mjs", "\nexport { tree as oldTree, canopy as oldCanopy };\n"));
let hooked = patchSrc("outside-tree.mjs", "");
hooked = hooked.replace("function tree(tx, ty, top, o = {}) {", "function tree_old(tx, ty, top, o = {}) {").replace("function canopy(tx, ty, bottom, R, o = {}) {", "function canopy_old(tx, ty, bottom, R, o = {}) {");
hooked += `\nfunction tree(tx, ty, top, o = {}) { const L = (globalThis.__NT ||= []); L.push({ tx, ty, top, o }); return [bx(tx - 0.56, ty - 0.56, 0, 1.12, 1.12, top + 2.4, "mk" + (L.length - 1))]; }\nfunction canopy() { return []; }\n`;
fs.writeFileSync(path.join(tmp, "hooked.mjs"), hooked);
const TODAY = await import(pathToFileURL(path.join(tmp, "today.mjs")).href);
const HOOK = await import(pathToFileURL(path.join(tmp, "hooked.mjs")).href);

function todayTree(view = 0) {
  const { CTX, bx, lathe } = TODAY;
  Object.assign(CTX, { sx: 0, sy: 0, W: 10, D: 10, view });
  const solids = [...TODAY.oldTree(5, 5, 4.2, { noMush: true }), ...TODAY.oldCanopy(5, 5, 4.2, 1.5)];
  return TODAY.renderQ({ W: 10, D: 10, floor: [], back: [], ground: [], solids }, view, 32);
}
function mountainThing(fn, view = 0) {
  const sc = { W: MT.W, D: MT.D, floor: [], back: [], ground: [], solids: [fn()] };
  return MT.render(sc, { view, S: 32 });
}
const kitScene = (items) => kitRender({ W: 10, D: 10, floor: grassFloor(10, 10), back: [], ground: [], solids: items }, { view: 0, S: 32 });
const row2 = [];
{
  const old = todayTree(0), sc = { W: 10, D: 10, S: 32 };
  const nw = broadleaf(5, 5, 1.7, 0, { scene: sc, tall: 4.2 * 32 - 41 * 1.7, trunkW: 1.2, seed: 2 });
  const nw2 = broadleaf(5, 5, 1.7, 1, { scene: sc, tall: 4.2 * 32 - 41 * 1.7, trunkW: 1.2, seed: 5, autumn: true });
  row2.push(["today: tree() and canopy()", `<div class="ql">${kitCell(old, 0.9)}</div>`], ["new broadleaf, same size", cellSvg(nw.svg, nw.bbox, 0.9)], ["new, autumn, view 1", cellSvg(nw2.svg, nw2.bbox, 0.9)]);
  const op = mountainThing(() => MT.pine(6, 4, 2.6, 0, 1.3)), pn = KINDS.find((k) => k.id === "pine"), pnS = KINDS.find((k) => k.id === "pineSnow");
  const np = make({ ...pn, size: 1.1 }, 6, 4, 0, { scene: { W: 12, D: 8, S: 32 } }), np2 = make({ ...pnS, size: 1.1 }, 6, 4, 0, { scene: { W: 12, D: 8, S: 32 } });
  row2.push(["today: pine()", `<div class="ql">${kitCell(op, 1.2)}</div>`], ["new pine", cellSvg(np.svg, np.bbox, 1.2)], ["new pine, snow", cellSvg(np2.svg, np2.bbox, 1.2)]);
  const opm = mountainThing(() => MT.palm(6, 4, 2.4, 0, {})), pk = KINDS.find((k) => k.id === "palm");
  const npm = make({ ...pk, size: 1.2 }, 6, 4, 0, { scene: { W: 12, D: 8, S: 32 } });
  row2.push(["today: palm()", `<div class="ql">${kitCell(opm, 1.2)}</div>`], ["new palm", cellSvg(npm.svg, npm.bbox, 1.2)]);
}
const s2 = `<section><h2>2. Before and after, the same size (the left of each pair is today, from the outsides' own code)</h2><div class="row wrap">${row2.map(([c, s]) => fig(c.startsWith("today") ? "ql today" : "ql", s, c)).join("")}</div>
<div class="row wrap">${row2.map(([c, s]) => fig(c.startsWith("today") ? "qd today" : "qd", s, c)).join("")}</div></section>`;

/* ---- 2b. ground: today's cyl drifts and dunes, fire ring and stump, beside the new ones --------------- */
const cylRow = [];
{
  const dr = kitScene([cyl(3, 3, 0, 0.8, 0.06, "snow"), cyl(5, 3.2, 0, 0.65, 0.08, "snow"), cyl(7, 3, 0, 0.9, 0.1, "snow")]);
  const du = kitScene([cyl(3, 3, 0, 0.9, 0.07, "sand"), cyl(6, 3.2, 0, 0.9, 0.1, "sand")]);
  const fr = kitScene([MT.fireRing(5, 5, 0), MT.fireRing(5, 5, 0) && cyl(2, 5, 0, 0.26, 0.38, "cork")].filter((v) => v));
  const sc = { W: 10, D: 10, S: 32 }, it = (id, x, y, o = {}) => make(KINDS.find((k) => k.id === id), x, y, 0, { scene: sc, ...o });
  const sd = [it("snowFree", 3, 3, { seed: 1 }), it("snowFree", 5, 3.2, { seed: 2 }), it("snowFree", 7, 3, { seed: 3 })], dn = [it("duneSmall", 3, 3, { seed: 1 }), it("duneLong", 6, 3.2, { seed: 2 })];
  const fp = [it("firePit", 5, 5), it("stump", 2, 5)];
  const comp = (items) => { const b = bounds(items); return [compose(items, 0, 10, 10), b]; };
  const mk = (r, items) => { const [svg, b] = comp(items); return embed(r, svg, b, 1.0); };
  cylRow.push(["today: snow drifts (cyl)", kitCell(dr, 1)], ["new: snow drifts", mk(kitScene([]), sd)], ["today: dunes (cyl)", kitCell(du, 1)], ["new: dunes", mk(kitScene([]), dn)], ["today: fire ring and stump block", kitCell(fr, 1)], ["new: fire pit and stump", mk(kitScene([]), fp)]);
}
const s2b = `<section><h2>2b. Ground: today's flat discs beside the new drifts and dunes, fire pit and stump</h2><div class="row wrap">${cylRow.map(([c, s]) => fig("ql" + (c.startsWith("today") ? " today" : ""), s, c)).join("")}</div></section>`;

/* ---- 3. a small grove, four views ---------------------------------------------------------------------- */
const ID = (id) => KINDS.find((k) => k.id === id);
const GROVE = [
  ["broadleafL", 2.2, 3.0, {}], ["birch", 4.2, 1.8, { seed: 2 }], ["pine", 6.8, 2.4, { seed: 3 }], ["fruitTree", 7.4, 5.6, { seed: 4 }], ["broadleafS", 1.6, 6.4, { seed: 5 }],
  ["bush", 4.6, 5.2, { seed: 6 }], ["bush", 5.4, 6.4, { seed: 7, autumn: true }], ["boulder", 3.0, 7.2, { seed: 8 }], ["rocks", 6.0, 7.6, { seed: 9 }], ["willow", 3.6, 4.0, { seed: 10 }],
  ["flowers", 5.2, 3.4, { color: "rose", seed: 11 }], ["grass", 2.2, 5.0, { seed: 12 }], ["fern", 6.4, 4.6, { seed: 13 }], ["steppingStones", 4.2, 6.6, { seed: 14, axis: "x", len: 2 }],
];
const groveFor = (view, S = 30) => {
  const W = 9, D = 9, sc = { W, D, S, ox: 0, oy: 0 };
  const items = GROVE.map(([id, x, y, o]) => make(ID(id), x, y, view, { scene: sc, ...o }));
  const r = kitRender({ W, D, floor: grassFloor(W, D), back: [], ground: [], solids: [] }, { view, S });
  return embed(r, compose(items, view, W, D), bounds(items), 1.15);
};
const s3 = `<section><h2>3. A small grove: fourteen things, the kit's painter's sort on trunk-sized boxes, four views, light and dark</h2><div class="row">${[0, 1, 2, 3].map((v) => fig("ql", groveFor(v), `view ${v}`)).join("")}</div><div class="row">${[0, 1, 2, 3].map((v) => fig("qd", groveFor(v), `view ${v}`)).join("")}</div></section>`;

/* ---- 3b. ground cover: snow, desert, with drift and bank ---------------------------------------------- */
const groundScene = (kind, view = 0, S = 28) => {
  const W = 8, D = 7, sc = { W, D, S, ox: 0, oy: 0 }, snow = kind === "snow", mat = snow ? "snow" : "sand";
  const wall = box(0.6, 0.3, 0, 6.8, 0.35, 1.5, snow ? "wood" : "plaster", {});
  const it = (id, x, y, o = {}) => make(ID(id), x, y, view, { scene: sc, ...o });
  const items = snow
    ? [it("snowWall", 4, 0.9, { len: 3.4, seed: 1 }), it("snowFree", 1.6, 3.8, { seed: 2 }), it("snowFree", 5.8, 4.4, { seed: 3 }), it("snowRock", 3.4, 5.4), it("snowStump", 6.4, 2.4), it("snowMottle", 3.0, 3.4, { seed: 4 }), it("snowMottle", 5, 2.4, { seed: 5 }), it("pineSnow", 1.2, 1.8, { seed: 6 }), it("smoke", 6.8, 1.2, { seed: 1 })]
    : [it("sandBank", 4, 0.9, { len: 3.4 }), it("duneLong", 3.6, 4.4, { seed: 2 }), it("duneSmall", 6.4, 3.0, { seed: 3 }), it("sandRipples", 2, 2.8, { seed: 4 }), it("sandRipples", 6.4, 5.6, { seed: 5 }), it("boulder", 1.2, 5.8, { seed: 6 }), it("palm", 1.6, 1.8, { seed: 7 })];
  const r = kitRender({ W, D, floor: [box(0, 0, -0.3, W, D, 0.3, snow ? "stone" : "sand"), box(0.3, 0.3, 0, W - 0.6, D - 0.6, 0.03, snow ? "snow" : "dirt")], back: [], ground: [], solids: [wall] }, { view, S });
  return embed(r, compose(items, view, W, D), bounds(items), 0.85);
};
const gardenScene = (view = 0, S = 28) => {
  const W = 8, D = 7, sc = { W, D, S, ox: 0, oy: 0 }, it = (id, x, y, o = {}) => make(ID(id), x, y, view, { scene: sc, ...o });
  const items = [it("dirtPath", 4, 3.6, { axis: "y", len: 5, seed: 1 }), it("steppingStones", 6.2, 3.6, { axis: "y", len: 3.6, seed: 2 }), it("grass", 2.4, 2.4, { seed: 3 }), it("grass", 1.6, 5.0, { seed: 4 }), it("flowers", 2.6, 3.8, { color: "marigold", seed: 5 }), it("flowers", 5.6, 1.6, { color: "blue", seed: 6 }), it("flowers", 1.4, 3.0, { color: "rose", seed: 7 }), it("fern", 7.0, 5.8, { seed: 8 }), it("firePit", 5.0, 5.6, { seed: 9 }), it("stump", 2.4, 6.0, { seed: 10 }), it("reeds", 7.0, 1.6, { seed: 11 }), it("hedge", 3.4, 0.9, { axis: "x", len: 3, seed: 12 })];
  const r = kitRender({ W, D, floor: grassFloor(W, D), back: [], ground: [], solids: [] }, { view, S });
  return embed(r, compose(items, view, W, D), bounds(items), 0.85);
};
const s3b = `<section><h2>3b. The ground: snow with a bank on a wall, drifts, capped rock and stump; sand with dunes, a bank and ripples; a garden with a worn path, stepping stones, a fire pit and a stump</h2><div class="row">${fig("ql", groundScene("snow"), "snow, view 0")}${fig("ql", groundScene("sand"), "sand, view 0")}${fig("ql", gardenScene(0), "garden, view 0")}</div><div class="row">${fig("qd", groundScene("snow", 1), "snow, view 1, dark")}${fig("qd", groundScene("sand", 2), "sand, view 2, dark")}${fig("qd", gardenScene(3), "garden, view 3, dark")}</div></section>`;

/* ---- 4. the treehouse village with the new broadleaf ------------------------------------------------------ */
function villageNew(step, view) {
  globalThis.__NT = [];
  const sc = HOOK.buildTree(step, view), NT = globalThis.__NT, r = HOOK.renderQ(sc, view, 32), { CTX, X, Y } = HOOK;
  const scene = { W: CTX.W, D: CTX.D, S: 32, ox: 0, oy: 0 };
  const trees = NT.map((t, n) => broadleaf(X(t.tx), Y(t.ty), 3.0, view, { scene, tall: t.top * 32 - 41 * 3.0, trunkW: 1.0, seed: n + 3, autumn: false }));
  let svg = r.svg, first = new Set();
  svg = svg.replace(/<path d="[^"]*" fill="var\(--vb-mk(\d+)(?:-hi|-lo)?\)"\/>/g, (m, n) => { n = +n; if (first.has(n)) return ""; first.add(n); return trees[n].svg; });
  const b = bounds(trees), mm = svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/), [vx, vy, vw, vh] = mm.slice(1).map(Number);
  const x0 = Math.min(vx, b[0] - 4), y0 = Math.min(vy, b[1] - 4), x1 = Math.max(vx + vw, b[2] + 4), y1 = Math.max(vy + vh, b[3] + 4), Z = 0.62;
  return svg.replace(/viewBox="[^"]*" width="\d+" height="\d+"/, `viewBox="${f(x0)} ${f(y0)} ${f(x1 - x0)} ${f(y1 - y0)}" width="${Math.round((x1 - x0) * Z)}" height="${Math.round((y1 - y0) * Z)}"`);
}
const villageToday = (step, view) => kitCell(OT.renderQ(OT.buildTree(step, view), view, 32), 0.62);
const s4 = `<section><h2>4. The treehouse village, top step: today's trees, then the new broadleaf (the outside is built by outside-tree.mjs itself with tree() and canopy() swapped in this script; the file is untouched)</h2>
<div class="row">${fig("ql today", villageToday(5, 0), "today, view 0")}${fig("ql", villageNew(5, 0), "new, view 0")}</div>
<div class="row">${fig("ql", villageNew(5, 1), "new, view 1")}${fig("qd", villageNew(5, 0), "new, view 0, dark")}${fig("ql", villageNew(1, 0), "new, the Platform step")}</div></section>`;

const html = `<!doctype html><meta charset="utf-8"><title>Quarters nature kit, batch D19</title><style>
${boardCss()}
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#d9d6cf;color:#222;width:2500px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:14px;margin:22px 0 6px}
.row{display:flex;gap:6px;align-items:flex-end}.wrap{flex-wrap:wrap}
figure{margin:0 0 6px;padding:8px;border-radius:6px;background:var(--q-paper);color:var(--q-ink)}
figure.ql{background:#f4f1ea}figure.qd{background:#1d1c1a}
figcaption{font-size:11px;margin-top:4px}.today figcaption{color:#a33}
svg{display:block}
</style><h1>Isometric quarters nature kit, design batch D19</h1>${s1}${s1b}${s2}${s2b}${s3}${s3b}${s4}`;
fs.writeFileSync(path.join(here, "nature-board.html"), html);
const { chromium } = createRequire(import.meta.url)("playwright");
let b;
try { b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }); } catch { b = await chromium.launch(); }
const pg = await b.newPage({ viewport: { width: 2540, height: 900 }, deviceScaleFactor: 1 });
await pg.goto("file://" + path.join(here, "nature-board.html"));
await pg.screenshot({ path: path.join(here, "nature-board.png"), fullPage: true });
await b.close();
fs.rmSync(tmp, { recursive: true, force: true });
console.log("board written");
