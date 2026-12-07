/* The board for design batch D14, the pets: node art/quarters/iso/pets/pets-board.mjs writes pets-board.html and pets-board.png
   (Playwright, device scale factor 2, full page). Every pet in every pose in both views on both pages, beside the gorilla for scale,
   the beds and homes, the bowls and the ball, the collar colors, the coats, the phone-size reads and the first-pet choice. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { boardCss, loadMark } from "../../kit.mjs";
import { gorilla, POSES as GPOSES } from "../scene/figures.mjs";
import { sprite, mirror, BANDS, K_DOG, style as coatStyle, bboxOf, draw } from "./lib.mjs";
import { COATS, PETS, PET_NAMES, STANDARD, HOW } from "./coats.mjs";
import { getPose, POSES, POSE_NAMES, TRICKS } from "./index.mjs";
import { BEDS, HOMES, PLACES, ITEMS, BOWLS, BOWL_FILLS, SOLIDS, PRINTS, drawPlace, drawItem } from "./homes.mjs";

await loadMark();
const here = path.dirname(fileURLToPath(import.meta.url));
let N = 0;
const PG = { light: "pl", dark: "pd" };
/* one sprite cell: the pose in a view, on a page, k px per unit, facing the way the view says (mirror) */
function spr(id, pose, view, o = {}) {
  const ct = COATS[id][o.coat ?? 0], p = getPose(id, pose, view, { frame: o.frame, coat: ct.id }), k = o.k ?? 1;
  const r = sprite(p.shapes, { id: `b${++N}`, style: coatStyle(ct, o.page || "light", o.band), k });
  return o.mir ? r.svg.replace(/^<svg /, `<svg class="mir" `) : r.svg;
}
const cell = (svg, cap, align = "end") => `<figure class="c a-${align}">${svg}<figcaption>${cap}</figcaption></figure>`;
const rowOf = (page, cells, align = "end") => `<div class="row ${PG[page]} ${align === "start" ? "top" : ""}">${cells.join("")}</div>`;
const POSE_COLS = (id) => POSES.flatMap((p) => (id === "fish" && p === "trick" ? [0, 1, 2, 3].map((f) => ({ p, f })) : [{ p }]));

const secs = [];
/* ---- 1. scale: the gorilla and the eleven pets, awake, on one floor ------------------------------ */
{
  const S = K_DOG, kg = S / 284, gor = (page) => {
    const g = gorilla(GPOSES.idle, "plain"), hip = GPOSES.idle.hip;
    return `<g style="--ink-c:var(--q-ink);--paper-c:var(--q-paper);--band-c:#C8372D"><g transform="translate(150 ${Math.round(250)}) scale(${kg.toFixed(4)}) translate(${-hip[0]} -450)">${g}</g></g>`;
  };
  const rows = ["light", "dark"].map((page) => {
    let x = 330, parts = [], marks = "";
    const items = PETS.map((id) => ({ id, p: getPose(id, "sit", 0), ct: COATS[id][0] }));
    for (const it of items) {
      const bb = bboxOf(it.p.shapes), w = bb[2] - bb[0], st = coatStyle(it.ct, page);
      const hang = it.p.support.type === "hang", float = it.p.support.type === "water", y0 = hang ? 150 : float ? 250 - 16 : 250;
      parts.push(`<g transform="translate(${Math.round(x - bb[0])} ${y0})" style="${st}">${draw(it.p.shapes, { id: `b${++N}` })}</g><text x="${Math.round(x + w / 2)}" y="276" text-anchor="middle" class="t">${PET_NAMES[it.id]}</text>`);
      x += Math.max(w, 40) + 22;
    }
    marks = `<line x1="0" y1="250" x2="${x}" y2="250" stroke="var(--q-ink)" stroke-width="1"/><line x1="12" y1="${250 - K_DOG}" x2="12" y2="250" stroke="var(--q-ink)" stroke-width="2"/><line x1="6" y1="${250 - K_DOG}" x2="18" y2="${250 - K_DOG}" stroke="var(--q-ink)" stroke-width="2"/><text x="22" y="${250 - K_DOG - 6}" class="t">1 square</text>`;
    return `<div class="${page === "light" ? "ql" : "qd"} fig"><svg xmlns="http://www.w3.org/2000/svg" width="${x + 20}" height="290" viewBox="0 0 ${x + 20} 290">${marks}${gor(page)}${parts.join("")}</svg></div>`;
  });
  secs.push(`<section><h2>1. The scale</h2><p>The gorilla stands 1.4 floor squares tall. The floor square is 122 units, the unit of the scene's dog (scene-hq/dogs-hq.mjs), and every pet is drawn in it. Each pet is awake, in its first coat. The bat hangs from its bar and the fish swims at the height of its tank's middle.</p>${rows.join("")}</section>`);
}
/* ---- 2. every pet, every pose, both views, both pages ---------------------------------------------- */
for (const id of PETS) {
  const cols = POSE_COLS(id), align = id === "bat" ? "start" : id === "fish" ? "center" : "end";
  const head = `<h3>${PET_NAMES[id]} <span class="how">${HOW[id]}. Trick: ${TRICKS[id]}.</span></h3>`;
  const rows = ["light", "dark"].map((page) => rowOf(page, cols.flatMap((c) => [0, 1].map((v) => cell(spr(id, c.p, v, { page, frame: c.f, k: 1 }), `${POSE_NAMES[c.p]}${c.f !== undefined ? `, step ${c.f + 1}` : ""}<br>view ${v ? "B, faces away" : "A, faces you"}`, align))), align));
  const four = ["light", "dark"].map((page) => rowOf(page, [[0, 0], [0, 1], [1, 0], [1, 1]].map(([v, m], i) => cell(spr(id, "sit", v, { page, mir: !!m }), `facing ${["lower right", "lower left", "upper right", "upper left"][i]}`, align)), align));
  secs.push(`<section><h2>2. ${PET_NAMES[id]}: every pose</h2>${head}${rows.join("")}<p class="note">The four facings, drawn in two views and mirrored to four:</p>${four.join("")}</section>`);
}
/* ---- 3. beds and homes ----------------------------------------------------------------------------- */
const petFor = (spec) => spec.pets[0];
const POSE_AT = { round: "sleep", basket: "sleep", crate: "sit", cot: "sleep", doghouse: "sit", perch: "sit", bamboo: "happy", roost: "sleep", books: "sit", hammock: "sleep", tank: "sit", terrarium: "sit", pen: "sit" };
const placeTile = (spec, o, cap, dark = false) => { const r = drawPlace(spec, { ...o, page: dark ? "dark" : "light" }); return `<figure class="c ${dark ? "qd" : "ql"} home">${r.svg}<figcaption>${cap}</figcaption></figure>`; };
{
  const parts = [];
  for (const spec of Object.values(PLACES)) {
    const id = spec.pets[0], fab = spec.id === "cot" ? PRINTS[0] : spec.id === "round" ? SOLIDS[5] : spec.id === "crate" ? SOLIDS[3] : spec.id === "basket" ? SOLIDS[0] : spec.id === "hammock" ? SOLIDS[4] : SOLIDS[0];
    const cells = [0, 1, 2, 3].map((v) => placeTile(spec, { view: v, S: 64, fab, pet: { id, pose: POSE_AT[spec.id], facing: v } }, `${spec.name}, ${PET_NAMES[id]}, view ${v}`));
    cells.push(placeTile(spec, { view: 0, S: 64, fab, pet: { id, pose: POSE_AT[spec.id], facing: 0 } }, "dark page", true));
    cells.push(placeTile(spec, { view: 1, S: 64, fab, pet: { id, pose: POSE_AT[spec.id], facing: 1 } }, "dark page", true));
    cells.push(placeTile(spec, { view: 0, S: 64, fab }, "empty"));
    parts.push(`<h3>${spec.name} <span class="how">${spec.pets.map((p) => PET_NAMES[p]).join(", ")}</span></h3><div class="row home">${cells.join("")}</div>`);
  }
  secs.push(`<section><h2>3. Beds and homes, with the pet inside</h2><p>Each in the four camera views at the room's drawing scale doubled (S = 64), the pet facing as its view says, then on the dark page and empty. The tank, the terrarium and the pen are drawn in two layers, so the pet is seen through the glass and over the boards. Seasonal beds (pumpkin, heart) are not drawn here.</p>${parts.join("")}</section>`);
  // other pets in other places
  const alt = [["round", "cat"], ["round", "pup"], ["basket", "dog"], ["crate", "tortoise"], ["cot", "panther"], ["cot", "dog"], ["round", "panther"], ["doghouse", "dog"]];
  const cs = alt.map(([pl, id]) => placeTile(PLACES[pl], { view: 2, S: 64, fab: SOLIDS[(pl.length + id.length) % 12], pet: { id, pose: id === "dog" ? "happy" : "sleep", facing: 3 } }, `${PLACES[pl].name}, ${PET_NAMES[id]}`));
  secs.push(`<section><h2>3b. Other pets in the beds</h2><div class="row home">${cs.join("")}</div></section>`);
  // pets out of their homes: standing on the floor
  const out = ["tortoise", "gecko", "bat", "fish"].map((id) => `<figure class="c ql">${spr(id, id === "bat" ? "sit" : "walkA", 0, { k: 1.3, page: "light" })}<figcaption>${PET_NAMES[id]} out of its home${id === "fish" ? " (fish stay in water: here in the tank only)" : ""}</figcaption></figure>`);
  void out;
}
/* ---- 4. fabrics: solid colors and prints ------------------------------------------------------------- */
{
  const sw = (f, spec) => placeTile(spec, { view: 0, S: 44, fab: f }, f.name);
  secs.push(`<section><h2>4. Bed cloth: twelve solid colors and eight prints</h2><p>The solid colors are the twelve bandana colors; a print is laid flat on the cushion, following the floor's axes.</p><h3>Round bed</h3><div class="row home">${SOLIDS.map((f) => sw(f, BEDS.round)).join("")}</div><h3>Field cot</h3><div class="row home">${PRINTS.map((f) => sw(f, BEDS.cot)).join("")}</div><h3>Straw basket and crate bed</h3><div class="row home">${PRINTS.slice(0, 4).map((f) => sw(f, BEDS.basket)).join("")}${PRINTS.slice(4).map((f) => sw(f, BEDS.crate)).join("")}</div><h3>Hammock</h3><div class="row home">${[SOLIDS[0], SOLIDS[5], PRINTS[2], PRINTS[6]].map((f) => sw(f, HOMES.hammock)).join("")}</div></section>`);
}
/* ---- 5. bowls and the ball ---------------------------------------------------------------------------- */
{
  const tile = (it, dark) => { const r = drawItem(it, { S: 130, view: 0 }); return `<figure class="c ${dark ? "qd" : "ql"} home">${r.svg}<figcaption>${it.name}</figcaption></figure>`; };
  const rows = BOWLS.map((k) => `<div class="row home">${BOWL_FILLS.map((f) => tile(ITEMS[`bowl-${k}-${f}`])).join("")}${BOWL_FILLS.map((f) => tile(ITEMS[`bowl-${k}-${f}`], true)).join("")}</div>`);
  secs.push(`<section><h2>5. Food and water bowls, and the ball</h2><p>Three bowls (steel, enamel, clay), each empty, with food and with water, light and dark. The ball is red and cream.</p>${rows.join("")}<div class="row home">${tile(ITEMS.ball)}${tile(ITEMS.ball, true)}</div></section>`);
}
/* ---- 6. collar colors ------------------------------------------------------------------------------------ */
{
  const rows = ["light", "dark"].map((page) => rowOf(page, BANDS.flatMap(([bid, name, c]) => [cell(spr("dog", "sit", 0, { page, band: c, k: 0.8 }), name)])));
  const rows2 = ["light", "dark"].map((page) => rowOf(page, BANDS.map(([bid, name, c]) => cell(spr("cat", "sit", 0, { page, band: c, coat: 1, k: 1.2 }), name))));
  secs.push(`<section><h2>6. Collars: the twelve bandana colors</h2><p>The collar is a band round the neck with a knot, in a bandana color. The dog, the cat, the panther and the monkey wear one; the gorilla pup keeps the bandana it has.</p>${rows.join("")}${rows2.join("")}</section>`);
}
/* ---- 7. coats ------------------------------------------------------------------------------------------------ */
{
  const per = PETS.map((id) => {
    const align = id === "bat" ? "start" : id === "fish" ? "center" : "end";
    const rows = ["light", "dark"].map((page) => rowOf(page, COATS[id].flatMap((c, i) => [0, 1].map((v) => cell(spr(id, "sit", v, { page, coat: i, k: 0.9 }), `${c.name}${v ? ", away" : ""}`, align))), align));
    return `<h3>${PET_NAMES[id]}</h3>${rows.join("")}`;
  });
  secs.push(`<section><h2>7. Natural coats</h2><p>Three or four natural coats for each pet. A coat sets the pet's colors and does not change with the page; the outline ring is ink on the light page and paper on the dark page, so the outer edge holds 3:1 on both (the same rule as the gorilla's coats). pets-check.mjs measures it for every coat.</p>${per.join("")}</section>`);
}
/* ---- 8. phone-size reads ------------------------------------------------------------------------------------- */
{
  const sizes = [[0.26, "room scale, S = 32"], [0.4, "S = 49"], [0.53, "S = 64"]];
  const rows = ["light", "dark"].map((page) => rowOf(page, sizes.flatMap(([k, n]) => PETS.map((id) => cell(spr(id, id === "tortoise" || id === "gecko" || id === "fish" || id === "bat" ? "sit" : "sit", 0, { page, k }), PET_NAMES[id] + (id === "dog" ? `<br>${n}` : ""))))));
  const rows2 = ["light", "dark"].map((page) => rowOf(page, sizes.flatMap(([k]) => PETS.map((id) => cell(spr(id, "walkA", 0, { page, k }), "walking")))));
  secs.push(`<section><h2>8. Phone-size reads</h2><p>Each pet awake at the sizes a phone shows it: S = 32 (the room as the page draws it), 49 and 64. This board's picture is twice the size; look at it zoomed.</p>${rows.join("")}${rows2.join("")}</section>`);
}
/* ---- 9. the first-pet choice --------------------------------------------------------------------------------- */
{
  /* a 390 px screen with 16 px margins: three tiles, then two; every tile is at least 44 px and every pet is scaled to sit wholly inside its tile */
  const fit = (id, page) => {
    const ct = COATS[id][0], p = getPose(id, "sit", 0, { coat: ct.id }), r = sprite(p.shapes, { id: "m", style: "" });
    return Math.min(92 / r.w, 66 / r.h, 1.4);
  };
  const card = (page, pick) => {
    const tile = (id) => `<div class="pick ${id === pick ? "on" : ""}"><div class="stage">${spr(id, "sit", 0, { page, k: fit(id, page) })}</div><div class="nm">${PET_NAMES[id]}</div></div>`;
    const [r1, r2] = [STANDARD.slice(0, 3), STANDARD.slice(3)];
    return `<div class="phone ${PG[page]}"><div class="scr"><div class="h1">Your Hut is built</div><div class="sub">Choose your first pet. It lives with you in the Hut, and it costs no coins.</div><div class="picks">${r1.map(tile).join("")}</div><div class="picks two">${r2.map(tile).join("")}</div><div class="foot"><span class="btn">Choose ${PET_NAMES[pick]}</span></div><div class="small">You can get more pets later.</div></div></div>`;
  };
  secs.push(`<section><h2>9. The first-pet choice</h2><p>The moment the Hut is built: the five Standard pets, each awake, with its name under it, in two rows (three and two) on a 390 px screen with 16 px margins. Each tile is 112 px wide by 120 px tall; the chosen one is outlined. Light and dark, with the dog chosen and then the fish. A screen mock, not the page.</p><div class="row phones">${card("light", "dog")}${card("dark", "dog")}${card("light", "fish")}${card("dark", "fish")}</div></section>`);
}

const css = `${boardCss()}
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#e9e6df;color:#222;width:2160px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:16px;margin:30px 0 4px;border-top:1px solid #aaa;padding-top:10px}h3{font-size:13px;margin:12px 0 3px}.how{font-weight:400;color:#555}
p{margin:2px 0 6px;max-width:1200px}.note{margin-top:8px}
.row{display:flex;flex-wrap:wrap;gap:0;align-items:flex-end;padding:6px 8px;margin:0 0 4px;border-radius:6px}.row.top{align-items:flex-start}.row.home{gap:8px;background:transparent;padding:0}
.pl{background:#f4f1ea;color:#1d1c1a}.pd{background:#1d1c1a;color:#f4f1ea}
figure{margin:0;padding:2px 4px}figure.c{display:flex;flex-direction:column;align-items:center;justify-content:flex-end}.a-start{justify-content:flex-start}.a-center{justify-content:center}
figcaption{font-size:10px;max-width:150px;text-align:center;margin-top:2px;opacity:.85}
.mir svg,svg.mir{transform:scaleX(-1)}
figure.home{padding:6px;border-radius:6px;background:var(--q-paper);color:var(--q-ink)}
.fig{padding:8px;border-radius:6px;margin:0 0 6px;background:var(--q-paper);display:inline-block}.fig .t{font:11px Inter,sans-serif;fill:var(--q-ink);opacity:.8}
.phones{gap:18px;background:transparent;align-items:flex-start}
.phone{width:390px;height:640px;border-radius:30px;box-sizing:border-box;border:2px solid #555;overflow:hidden}.scr{height:100%;padding:34px 16px 12px;box-sizing:border-box;position:relative}
.h1{font:600 24px Inter,sans-serif;text-align:center}.sub{font:15px/1.35 Inter,sans-serif;text-align:center;margin:10px 14px 28px;opacity:.9}
.picks{display:flex;justify-content:center;gap:10px;margin:0 0 10px}.picks.two{margin-top:0}
.pick{width:112px;height:120px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;border-radius:12px;padding:6px 4px 8px;border:2px solid transparent}.pick.on{border-color:currentColor}
.stage{height:76px;display:flex;align-items:flex-end;justify-content:center}.stage svg{display:block;max-width:100%}
.nm{font:600 14px Inter,sans-serif;margin-top:8px}
.foot{position:absolute;left:16px;right:16px;bottom:46px;text-align:center}.btn{display:inline-block;padding:12px 26px;border-radius:10px;font:600 15px Inter,sans-serif;border:2px solid currentColor}
.small{position:absolute;left:0;right:0;bottom:14px;text-align:center;font-size:12px;opacity:.75}
.pl .scr{background:#f4f1ea}.pd .scr{background:#26241f}
`;
const html = `<!doctype html><meta charset="utf-8"><title>Isometric quarters, batch D14, the pets</title><style>${css}</style><h1>Isometric quarters, design batch D14: the pets</h1><p>Eleven pets (dog, cat, tortoise, gecko, fish, monkey, bat, parrot, owl, panther, gorilla pup) in the isometric room's scale, with their beds, homes, bowls, ball and collars. Not approved yet: this is the design page.</p>${secs.join("")}`;
fs.writeFileSync(path.join(here, "pets-board.html"), html);

const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const pg = await b.newPage({ viewport: { width: 2200, height: 900 }, deviceScaleFactor: 2 });
await pg.goto("file://" + path.join(here, "pets-board.html"));
await pg.screenshot({ path: path.join(here, "pets-board.png"), fullPage: true });
await b.close();
console.log("pets board written");
