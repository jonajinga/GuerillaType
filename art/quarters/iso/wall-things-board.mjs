/* The board for design batch D5, the wall and window things: node art/quarters/iso/wall-things-board.mjs
   writes wall-things-board.html and wall-things-board.png (Playwright, device scale factor 2, full page). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { boardCss, keyed, idSpace, loadMark } from "../kit.mjs";
import { ITEMS } from "../items.mjs";
import { place, group, rotVec } from "./kit.mjs";
import { buildRoom } from "./room.mjs";
import { makeRug } from "./things.mjs";
import { HERO, move } from "./hero.mjs";
import { finishScene, withDefs } from "./finishes.mjs";
import { WALL_THINGS, WINDOW_THINGS, show, render } from "./wall-things.mjs";

await loadMark();
const here = path.dirname(fileURLToPath(import.meta.url));
const BY = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
const HP = 192;

const tile = (r, label, dark, extra = "") => `<figure class="${dark ? "qd" : "ql"}"><div class="art">${r.svg}</div><figcaption>${label}<br>${extra || `${r.bytes} bytes`}</figcaption></figure>`;
let FN = 0;
function flatTile(id, label, px) {
  idSpace(`f${++FN}_`);
  const it = BY[id];
  if (!it) return "";
  const body = keyed(() => it.draw({ ctx: true }));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${px}" height="${px}">${body}</svg>`;
  return `<figure class="ql"><div class="art">${svg}</div><figcaption>${label}<br>today's flat, ${Buffer.byteLength(svg)} bytes</figcaption></figure>`;
}
/* one thing: 192 px in light and dark, the back (view 2), the four views at room scale (bytes are the thing alone), today's flat */
function variant(spec, o = {}, note = "") {
  const big = show(spec, o, 0, HP);
  const cells = [tile(big, `${spec.name}, 192 px light`, false), tile(big, `${spec.name}, 192 px dark`, true), tile(show(spec, { ...o, wall: false }, 2, HP), `back (view 2), light`, false)];
  for (let v = 0; v < 4; v++) {
    const alone = show(spec, { ...o, wall: false }, v, 0), withWall = show(spec, o, v, 0);
    cells.push(tile(withWall, `view ${v}`, false, `${alone.bytes} bytes`));
  }
  cells.push(flatTile(spec.flat, spec.name, Math.round(big.h)));
  return `<div class="variant"><h3>${spec.name} <span class="g">${spec.grade}</span></h3>${note ? `<p class="note">${note}</p>` : ""}<div class="row">${cells.join("")}</div></div>`;
}
const section = (title, caption, vs) => `<section><h2>${title}</h2><p>${caption}</p>${vs.join("")}</section>`;

const secs = [];
const W = WALL_THINGS, X = WINDOW_THINGS;
secs.push(section("1. Wall things, the thirteen", "Each hangs on the wall's inner face and stands out by 0.2 at most. Views 0 and 3 show the wall behind; views 1 and 2 show the back of the thing, which a room never draws (the wall in front of it is cut to the sill, or stands in the way, and the thing goes with it). Rare things carry a visible step up in finish; the ship's wheel, the one unique, is the finest.", [
  variant(W.clock), variant(W.barometer), variant(W.pennants), variant(W.stars), variant(W.fern), variant(W.wheel), variant(W.keycap),
  variant(W.calendar), variant(W.notice), variant(W.map), variant(W.picado), variant(W.nyClock), variant(W.knot),
]));
secs.push(section("2. Window things, the seven", "Each is built in the room's window (1.2 wide, 1.0 to 2.2 high, the frame and the sill the room draws). Curtains are in the bandana's color (red here).", [
  variant(X.curtains), variant(X.curtains, { band: "blue" }, "The same curtains in the blue bandana."), variant(X.shutters), variant(X.box), variant(X.chime), variant(X.feeder), variant(X.party), variant(X.roses),
]));

/* ---- the scene: the Bungalow's main room ------------------------------------------------------- */
/* A wall thing is drawn only where its wall stands: where the camera cuts the wall to its sill the thing would float, so it is left out
   (and a window thing with it: the window is above the sill). */
const standing = (outward, view) => { const rn = rotVec(...outward, view); return !(rn[0] > 0 || rn[1] > 0); };
const OUT = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
const ROT = { N: 0, E: 1, S: 2, W: 3 };
/* put a thing on a wall: along is the position along the wall (x for north and south, y for east and west) */
function hung(sc, spec, side, along, view, o = {}) {
  if (!standing(OUT[side], view)) return;
  const [fw, fd] = ROT[side] & 1 ? [spec.d, spec.w] : [spec.w, spec.d];
  const x = side === "N" || side === "S" ? along : side === "E" ? 5 - fd : 0, y = side === "W" || side === "E" ? along : side === "N" ? 0 : 4 - fd;
  void fw;
  sc.solids.push(spec.draw(x, y, ROT[side], { ...o, view, W: sc.W, D: sc.D }));
}
const leavesOf = (list, out = []) => { for (const s of list || []) { if (s.items) leavesOf(s.items, out); else out.push(s); } return out; };
function bungalow(view, wallId = null) {
  const sc = buildRoom("bungalow", { view, mode: "inside", things: false });
  sc.keys = new Set(leavesOf(sc.solids).map((s) => s.bb.map((v) => Math.round(v * 100)).join(",")));
  const rw = 3, rd = 2.1;
  sc.ground.push(place(makeRug({ w: rw, d: rd }), 0, rw, rd, 1.4, 0.95));
  sc.solids.push(HERO.petDog.draw(3.3, 2.75, 0));
  // the north wall: a clock, the window with curtains, a calendar
  hung(sc, W.clock, "N", 0.6, view);
  hung(sc, W.calendar, "N", 3.6, view);
  hung(sc, X.curtains, "N", 1.9, view);
  // the west wall (the doorway to the bunk room is at y 1.5 to 2.5): the notice board
  hung(sc, W.notice, "W", 2.6, view);
  // the south wall: the unique wheel and the pennants
  hung(sc, W.wheel, "S", 0.9, view);
  hung(sc, W.pennants, "S", 2.9, view);
  // the east wall: a window box in the window at y 2.3 to 3.5
  hung(sc, X.box, "E", 2.3, view);
  return sc;
}
const sceneTile = (view, dark, wallId = null, label = "Bungalow") => {
  const sc = bungalow(view, wallId);
  let defs = "";
  if (wallId) defs = finishScene(sc, { view, S: 46, wall: wallId, pre: `w${++FN}_`, wallKeys: sc.keys });
  const r = withDefs(render(sc, { view, S: 46 }, { sw: 1.3 }), defs);
  return tile(r, `${label}, view ${view}, ${dark ? "dark" : "light"}`, dark);
};
secs.push(`<section><h2>3. The Bungalow's main room</h2><p>Five wall things (clock and calendar on the north wall, notice board on the west wall, the ship's wheel and the pennants on the south wall) and two window things (curtains in the north window, a window box in the east window), in the four views. A thing is drawn only where its wall stands; where the camera cuts the wall to its sill (the near walls), the thing goes with it.</p><div class="row">${[0, 1, 2, 3].flatMap((v) => [sceneTile(v, false), sceneTile(v, true)]).join("")}</div></section>`);

/* ---- the same five wall things and two window things on a plaster wall and on a stone wall ----------------------- */
secs.push(`<section><h2>4. On plaster and on stone</h2><p>The same room and the same seven things, the walls papered with the whitewash finish (plaster) and with the stone finish (finishes.mjs), in views 0 and 1 (between them they show every wall that has a thing on it). The iron tire and brass hub keep the ship's wheel readable on both.</p><div class="row">${[["wall-whitewash", "Plaster"], ["wall-stone", "Stone"]].flatMap(([id, n]) => [0, 1].flatMap((v) => [sceneTile(v, false, id, n), sceneTile(v, true, id, n)])).join("")}</div></section>`);

const html = `<!doctype html><meta charset="utf-8"><title>Isometric quarters, batch D5, the wall and window things</title><style>
${boardCss()}
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#f4f2ee;color:#222;width:2160px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:16px;margin:26px 0 2px;border-top:1px solid #bbb;padding-top:10px}h3{font-size:13px;margin:12px 0 4px}
.g{font-weight:400;color:#777;margin-left:6px}
p{margin:2px 0 6px;max-width:1100px}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}
figure{margin:0;padding:6px;border-radius:6px;background:var(--q-paper);color:var(--q-ink)}
figcaption{font-size:10.5px;margin-top:3px;max-width:230px}
.art svg{display:block}
</style><h1>Isometric quarters, design batch D5: the wall and window things</h1>${secs.join("")}`;
fs.writeFileSync(path.join(here, "wall-things-board.html"), html);

const { chromium } = createRequire(import.meta.url)("playwright");
let b;
try { b = await chromium.launch(); } catch { b = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" }); }
const pg = await b.newPage({ viewport: { width: 2200, height: 900 }, deviceScaleFactor: 2 });
await pg.goto("file://" + path.join(here, "wall-things-board.html"));
await pg.screenshot({ path: path.join(here, "wall-things-board.png"), fullPage: true });
await b.close();
console.log("wall things board written");
