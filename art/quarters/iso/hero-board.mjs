/* The board for design batch D3, the hero items: node art/quarters/iso/hero-board.mjs
   writes hero-board.html and hero-board.png (Playwright, device scale factor 2, full page). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { boardCss, keyed, idSpace, loadMark } from "../kit.mjs";
import { ITEMS } from "../items.mjs";
import { room as flatRoom } from "../room.mjs";
import { place, group } from "./kit.mjs";
import { buildRoom } from "./room.mjs";
import { makeRug } from "./things.mjs";
import { HERO, show, move, lift, render } from "./hero.mjs";
import { DESK_SURFACE } from "./kit.mjs";

await loadMark();
const here = path.dirname(fileURLToPath(import.meta.url));
const BY = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
const HP = 192;

const tile = (r, label, dark, extra = "") => `<figure class="${dark ? "qd" : "ql"}"><div class="art">${r.svg}</div><figcaption>${label}<br>${r.bytes} bytes${extra}</figcaption></figure>`;
let FN = 0;
function flatTile(id, label, dark, ctx = true, px = HP) {
  idSpace(`f${++FN}_`);
  let body, bytes;
  if (id === "desk") { const s = flatRoom({ step: 5 }); body = s.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, ""); const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="168 96 142 104" width="${Math.round(px * 142 / 104)}" height="${px}">${body}</svg>`; return `<figure class="${dark ? "qd" : "ql"}"><div class="art">${svg}</div><figcaption>${label}<br>today's flat, ${Buffer.byteLength(svg)} bytes</figcaption></figure>`; }
  const it = BY[id];
  body = keyed(() => it.draw({ ctx }));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${px}" height="${px}">${body}</svg>`;
  return `<figure class="${dark ? "qd" : "ql"}"><div class="art">${svg}</div><figcaption>${label}<br>today's flat, ${Buffer.byteLength(svg)} bytes</figcaption></figure>`;
}
/* one variant: 192 px in light and dark, the four views at room scale, then beside today's flat drawing */
function variant(spec, o, label, flatId, flatCtx = true, note = "") {
  const so = { ...o };
  const big = show(spec, so, 0, HP);
  const cells = [tile(big, `${label}, 192 px light`, false), tile(big, `${label}, 192 px dark`, true)];
  const back = show(spec, so, 2, HP);
  cells.push(tile(back, `${label}, back (view 2), light`, false));
  for (let v = 0; v < 4; v++) cells.push(tile(show(spec, { ...so, surround: so.surround }, v, 0), `view ${v}`, false));
  if (flatId) cells.push(flatTile(flatId, label, false, flatCtx, Math.round(big.h)));
  return `<div class="variant"><h3>${label}</h3>${note ? `<p class="note">${note}</p>` : ""}<div class="row">${cells.join("")}</div></div>`;
}
const section = (title, caption, vs) => `<section><h2>${title}</h2><p>${caption}</p>${vs.join("")}</section>`;

const secs = [];
secs.push(section("1. The desk", "A field desk with a drawer and legs. Its top keeps four spots that never cover one another: the lamp (lit, with its pool of light), the keyboard, the open book and one desk thing, here a mug.", [
  variant(HERO.desk, {}, "Desk, lamp lit, book open", "desk"),
  variant(HERO.desk, { lit: false }, "Desk, lamp off", null),
]));
const MACH = [["desktop", "Desk computer", null], ["terminal", "Terminal", null], ["greenscreen", "Green-screen", null], ["laptop", "Laptop", null]];
secs.push(section("2. The desk computer and three old machines", "Each screen is a flat panel the site can fill later. Idle shows the last result as three small text lines; lit is the glowing screen.",
  MACH.flatMap(([k, n]) => [variant(HERO[k], { screen: "idle" }, `${n}, idle`, null), variant(HERO[k], { screen: "lit" }, `${n}, lit`, null)])));
const DOORS = [["doorPlank", "Plank door", "door-plank"], ["doorArch", "Arched door", "door-arch"], ["doorBeads", "Bead curtain", "door-beads"]];
secs.push(section("3. Doors and the ship's bell", "Each door stands in a doorway of the wall, closed and open. An open leaf swings about its hinge into the room; the bead curtain parts and is tied back. The ship's bell hangs on the wall beside a door: the knocker family's first piece.",
  [...DOORS.flatMap(([k, n, f]) => [variant(HERO[k], { open: false }, `${n}, closed`, f), variant(HERO[k], { open: true }, `${n}, open`, null)]),
  variant(HERO.bell, {}, "Ship's bell", "door-bell", false)]));
const SH = [["shelfBamboo", "Bamboo shelf", "shelf-bamboo"], ["shelfCrate", "Crate shelf", "shelf-crate"], ["shelfBrass", "Brass rail shelf (rare)", "shelf-brass"], ["shelfGlass", "Glass case (unique, the trophy case)", "shelf-glass"]];
secs.push(section("4. The trophy shelf", "Four kinds, each holding three cups, medals or plaques. The rare kinds carry the red star and the laurel.", SH.map(([k, n, f]) => variant(HERO[k], {}, n, f, false, k === "shelfCrate" ? "Views 1 and 2 show the blank back of the crate. That is right: the shelf hangs on a wall, so its back is the wall side." : ""))));
secs.push(section("5. The library shelf", "The crate bookcase, two crates on their sides full of books in the ten spine colors. One book wears a red ribbon.", [variant(HERO.library, {}, "Crate bookcase", "lib-crate", false)]));
secs.push(section("6. The pet's place", "Four kinds, empty of animals: pets come in a later batch.", [
  variant(HERO.petDog, {}, "Dog bed", "pet-dog", false), variant(HERO.petCat, {}, "Cat basket", "pet-cat", false),
  variant(HERO.petParrot, {}, "Parrot perch", "pet-parrot", false), variant(HERO.petBowl, {}, "Fish bowl", "pet-bowl", false)]));
const STG = ["Seeds just sown", "Sprouts", "Growing", "Full", "Resting (dormant, alive and waiting)"];
secs.push(section("7. The garden bed", "The vegetable patch in the yard, in five stages. Resting is a covered bed with a few dry stalks and green tips at their feet, waiting for spring.",
  STG.map((n, i) => variant(HERO.garden, { stage: i }, n, i === 3 ? "yard-garden" : null, true))));

/* ---- the scene: the Bungalow inside ------------------------------------------ */
/* The Bungalow's main room as the house now draws it (room.mjs): 5 by 4, the way in on the east wall
   (y 0.7 to 1.7, its frame and threshold are the room's own). A wall item is drawn only where its wall
   stands: where the camera cuts the wall to its sill, a hung thing would float, and the door's leaf would
   stand alone, so only the room's own frame at sill height and the threshold remain. */
import { rotVec } from "./kit.mjs";
const standing = (outward, view) => { const rn = rotVec(...outward, view); return !(rn[0] > 0 || rn[1] > 0); };
function bungalow(view) {
  const sc = buildRoom("bungalow", { view, mode: "inside", things: false });
  const rw = 3, rd = 2.1;
  sc.ground.push(place(makeRug({ w: rw, d: rd }), 0, rw, rd, 1.4, 0.95));
  // the desk with the computer on it in the keyboard's place (the desk's own spots stay clear)
  const dsk = HERO.desk.build({ keyboard: false });
  const comp = move(HERO.desktop.build({ screen: "lit" }), 0.6, 0.1, DESK_SURFACE);
  const full = group([...dsk.items, comp], { id: "desk" }); full.shadow = [0, 0, 2.4, 1.2];
  sc.solids.push(place(full, 3, 2.4, 1.2, 0.12, 1.5));
  sc.solids.push(HERO.library.draw(0.0, 0.05, 3));
  if (standing([-1, 0], view)) sc.solids.push(HERO.shelfGlass.draw(0.0, 0.1, 3, { z: 1.5 }));
  sc.solids.push(HERO.petDog.draw(3.3, 2.75, 0));
  if (standing([1, 0], view)) {
    // the plank door, open, hung in the east doorway; its leaf only (the frame is the room's)
    sc.solids.push(HERO.doorPlank.draw(4.05, 0.7, 1, { open: true, leafOnly: true, hx: 0.1 }));
    sc.solids.push(HERO.bell.draw(4.36, 1.62, 1, { z: 1.0, view, W: sc.W, D: sc.D }));
  }
  return sc;
}
const sceneTile = (view, dark) => { const r = render(bungalow(view), { view, S: 44 }, { sw: 1.3 }); return tile(r, `Bungalow, view ${view}, ${dark ? "dark" : "light"}`, dark); };
secs.push(`<section><h2>8. The Bungalow, inside</h2><p>The desk with the desk computer on it, the crate bookcase, the glass case, the dog bed and the plank door standing open, in the four views. Where the door's wall is cut away to its sill (views 0 and 1), only its threshold and the frame at sill height remain, with no leaf, and the bell goes with the wall; the glass case likewise shows only where the west wall stands (views 0 and 1).</p><div class="row">${[0, 1, 2, 3].flatMap((v) => [sceneTile(v, false), sceneTile(v, true)]).join("")}</div></section>`);

const html = `<!doctype html><meta charset="utf-8"><title>Isometric quarters, batch D3, the hero items</title><style>
${boardCss()}
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#f4f2ee;color:#222;width:2160px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:16px;margin:26px 0 2px;border-top:1px solid #bbb;padding-top:10px}h3{font-size:13px;margin:12px 0 4px}
p{margin:2px 0 6px;max-width:1100px}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}
figure{margin:0;padding:6px;border-radius:6px;background:var(--q-paper);color:var(--q-ink)}
figcaption{font-size:10.5px;margin-top:3px;max-width:230px}
.art svg{display:block}
</style><h1>Isometric quarters, design batch D3: the hero items</h1>${secs.join("")}`;
fs.writeFileSync(path.join(here, "hero-board.html"), html);

const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const pg = await b.newPage({ viewport: { width: 2200, height: 900 }, deviceScaleFactor: 2 });
await pg.goto("file://" + path.join(here, "hero-board.html"));
await pg.screenshot({ path: path.join(here, "hero-board.png"), fullPage: true });
await b.close();
console.log("hero board written");
