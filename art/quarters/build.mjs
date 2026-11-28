/* Quarters, review board 2 (art/STANDARD.md, phase 5; the owner's D2 and
   E5). Writes every drawing as its own SVG, runs the checks, and writes
   the board: art/quarters/board-2/board.html (self-contained) and
   board.png (the full page).

     node art/quarters/build.mjs          files, checks, board and PNG
     node art/quarters/build.mjs --no-png files, checks and board

   Files:
     items/<family>/<id>.svg   every furnishing and thing, the views, the
                               finishes and the celebrations (48 square)
     scenes/<kind>-<step>.svg  every kind at every step; styles/<id>.svg
     rooms/<kind>.svg          each kind's room, furnished; and
                               room-furnished.svg, room-empty.svg
   Each file follows the viewer's theme (prefers-color-scheme) and stops
   moving when the device asks for less motion. */

import { writeFileSync, mkdirSync, rmSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as K from "./kit.mjs";
import { ITEMS, VIEWS, CELEBRATIONS, FAMILIES, PLACES, GRADE, PRICE, SEASONS, howOf, viewBody, setSilhouette, WINDOW_BOX } from "./items.mjs";
import { KINDS, STYLES, scene, sceneBody, W as SW, H as SH } from "./kinds.mjs";
import { room, roomBody, openBook, WALLPAPERS, FLOORINGS, wallFill, floorFill, SLOTS } from "./room.mjs";
import { runQuarterChecks } from "../check.mjs";
import { SMALL, SMALL_NAMES } from "./small.mjs";
import { STEP } from "./room.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
await K.loadMark();


/* ---- the drawings on the 48 square --------------------------------- */
const keyRect = (r = 1.4) => `<path data-part="ink" d="${K.rect(4, 4, 40, 40, r)}" fill="var(--q-ink)" stroke="var(--q-ink)" stroke-width="2.4" stroke-linejoin="round"/>`;
const viewItemBody = (v, key = true) => (key ? keyRect() : "") + K.sh(K.rect(4, 4, 40, 40, 1.4), "woodDark", { lo: [1, 1], hi: [0.6, 0.6] }) + K.inside(K.rect(7, 7, 34, 34), viewBody(v.id, 7, 7, 34, 34)) + K.fl(K.rect(23.3, 7, 1.4, 34), "woodDark") + K.fl(K.rect(7, 23.3, 34, 1.4), "woodDark");
const finishBody = (f) => keyRect(3) + K.inside(K.rect(4, 4, 40, 40, 3), `<g transform="translate(4 4) scale(.5)">${f.place === "wallpaper" ? wallFill(f.id, 0, 0, 80, 80) : floorFill(f.id, 0, 0, 80, 80)}</g>`);
export const ALL = [
  ...ITEMS.map((i) => ({ ...i, body: (o = {}) => K.keyed(() => i.draw({ ctx: true, band: "teal", ...o })) })),
  ...VIEWS.map((v) => ({ ...v, body: () => viewItemBody(v) })),
  ...[...WALLPAPERS, ...FLOORINGS].map((f) => ({ ...f, body: () => finishBody(f) })),
  ...CELEBRATIONS.map((c) => ({ ...c, body: () => c.draw() })),
];
/* Written short: each material's fill becomes a one-letter class and
   each id two or three letters. The drawing is unchanged; the theme's
   ink and paper stay as attributes, so the ink check reads them. */
const short = (n) => { let s = ""; n++; while (n > 0) { n--; s = "abcdefghijklmnopqrstuvwxyz"[n % 26] + s; n = Math.floor(n / 26); } return s; };
export function compactFills(text, pre = "") {
  const map = new Map();
  text = text.replace(/<(path|use|g)\b([^>]*)>/g, (m, tag, a) => {
    if (/ class="/.test(a)) return m;
    let cls = [];
    a = a.replace(/ (fill|stroke)="(var\(--vb-[^"]*\))"/g, (mm, prop, v) => { const k = prop + v; if (!map.has(k)) map.set(k, pre + (prop === "fill" ? "" : "s") + short(map.size)); cls.push(map.get(k)); return ""; });
    return cls.length ? `<${tag} class="${cls.join(" ")}"${a}>` : m;
  });
  const css = [...map].map(([k, c]) => `.${c}{${k.startsWith("fill") ? "fill" : "stroke"}:${k.replace(/^(fill|stroke)/, "")}}`).join("");
  return { text, css };
}
function compactIds(text) {
  const ids = [...text.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]), map = new Map(ids.map((id, i) => [id, "_" + short(i)]));
  return text.replace(/( id="|href="#|url\(#)([^")]+)/g, (m, p, id) => (map.has(id) ? p + map.get(id) : m));
}
const shortNums = (t) => t.replace(/ d="([^"]*)"/g, (m, d) => ` d="${d.replace(/(^|[^\d.])0\.(\d)/g, "$1.$2")}"`);
const svgFile = (vb, w, h, label, body) => {
  const { text, css } = compactFills(shortNums(compactIds(body)), "_");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}" role="img" aria-label="${label}"><title>${label}</title>${K.fileStyle(body, K.motionFor(body)).replace("</style>", css + "</style>")}${text}</svg>`;
};

/* ---- write the files ------------------------------------------------ */
for (const d of ["items", "scenes", "styles", "rooms"]) rmSync(join(HERE, d), { recursive: true, force: true });
const files = [];
const out = (rel, text, kind, meta = {}) => { const p = join(HERE, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, text); files.push({ rel, kind, bytes: Buffer.byteLength(text), ...meta }); };
for (const it of ALL) { K.idSpace(`i${files.length}_`); out(`items/${it.fam}/${it.id}.svg`, svgFile("0 0 48 48", 96, 96, it.name, it.body()), "item", { id: it.id, name: it.name, fam: it.fam }); }
for (const k of KINDS) for (let n = 1; n <= 5; n++) { K.idSpace(`s${files.length}_`); out(`scenes/${k.id}-${n}.svg`, svgFile(`0 0 ${SW} ${SH}`, 480, 300, `${k.name}, ${k.steps[n - 1]}`, sceneBody(k, n, { band: "red" })), "scene", { id: `${k.id}-${n}` }); }
for (const s of STYLES) { K.idSpace(`t${files.length}_`); out(`styles/${s.id}.svg`, svgFile(`0 0 ${SW} ${SH}`, 480, 300, s.name, sceneBody(s, s.step, { band: "red" })), "scene", { id: s.id }); }
const FULL = { places: { window: "win-curtains", wall: "wall-clock", desk: "desk-mug", floor: "floor-palm", pet: "pet-dog", light: "light-lantern", shelf: "shelf-brass", library: "lib-globe" }, band: "red" };
const roomOf = (k, extra = {}) => ({ ...k.room, ...extra });
for (const k of KINDS) { K.idSpace(`r${files.length}_`); out(`rooms/${k.id}.svg`, svgFile("0 0 400 250", 800, 500, `${k.name}, the room`, roomBody(roomOf(k, { ...FULL, band: "teal" }))), "room", { id: k.id }); }
for (const k of KINDS) for (const st of [1, 3]) { K.idSpace(`r${files.length}_`); out(`rooms/${k.id}-step${st}.svg`, svgFile("0 0 400 250", 800, 500, `${k.name}, the room at step ${st}, ${k.steps[st - 1]}`, roomBody(roomOf(k, { ...FULL, band: "teal", step: st }))), "room", { id: `${k.id}-step${st}` }); }
for (const [id, fn] of Object.entries(SMALL)) { K.idSpace(`m${files.length}_`); out(`items/small/${id}.svg`, svgFile("0 0 16 16", 16, 16, `${SMALL_NAMES[id]}, at 16 px`, K.keyed(() => fn({ band: "teal" }), 2)), "item", { id, name: SMALL_NAMES[id], fam: "small" }); }
K.idSpace("rf_"); out("rooms/room-furnished.svg", svgFile("0 0 400 250", 800, 500, "The room, fully furnished", roomBody(FULL)), "room", { id: "furnished" });
K.idSpace("re_"); out("rooms/room-empty.svg", svgFile("0 0 400 250", 800, 500, "The room, empty, with its places", roomBody({ empty: true })), "room", { id: "empty" });

/* ---- the checks ----------------------------------------------------- */
const checks = await runQuarterChecks(HERE, files);
const byRel = Object.fromEntries(checks.files.map((c) => [c.rel, c]));

/* ---- the board ------------------------------------------------------ */
K.idSpace("b");
const pair = (fn) => `<div class="pair"><div class="ql th"><span class="tag">Light</span>${fn("light")}</div><div class="qd th"><span class="tag">Dark</span>${fn("dark")}</div></div>`;
const isvg = (body, vb = "0 0 48 48", w = 96, cls = "") => `<svg viewBox="${vb}" width="${w}" ${cls ? `class="${cls}" ` : ""}aria-hidden="true">${body}</svg>`;
const priceOf = (g) => (PRICE[g] ? `${GRADE[g]}, ${PRICE[g]} GuerillaCoin` : GRADE[g] || g);
const checkLine = (rel) => { const c = byRel[rel]; if (!c) return ""; return `<p class="chk ${c.pass ? "ok" : "no"}">${(c.bytes / 1024).toFixed(1)} KB of ${c.budget / 1024}${c.edge != null ? ` · edge ${c.edge.toFixed(1)}:1 at the 1st percentile` : ""} · points ${c.pts.pass ? "clean" : "fix"}${c.ink ? " · ink " + (c.ink.pass ? "pure" : "gray") : ""}${c.pass ? "" : " · " + c.why.join(", ")}</p>`; };

function itemCard(it) {
  const big = (th) => isvg(it.body(), "0 0 48 48", 96);
  const small = K.atTier(1, () => isvg(it.body(), "0 0 48 48", 32)) + K.atTier(0, () => isvg(it.body(), "0 0 48 48", 24));
  const where = it.place === "celebration" ? "" : PLACES[it.place] ? `${PLACES[it.place]} · ` : "";
  const how = it.season ? `${priceOf(it.grade)}; sold ${SEASONS[it.season][1]}, then out each year on those dates` : it.grade === "step" || it.grade === "earned" ? howOf(it) : it.how && !it.how.startsWith(String(PRICE[it.grade])) ? `${priceOf(it.grade)}. ${it.how.replace(/^\d+ GuerillaCoin in the Supply Depot( \(board 1\))?\.? ?/, "")}`.replace(/\.\s*$/, "") : priceOf(it.grade);
  return `<figure class="card${it.motion ? " moves" : ""}"><div class="sw"><div class="ql th">${big()}<div class="sm">${small}</div></div><div class="qd th">${big()}<div class="sm">${small}</div></div></div>`
    + `<figcaption><b>${it.name}</b><span>${where}${how}${it.motion ? ` · moves: ${it.motion === "burst" ? `a ${it.time} second burst` : it.motion}` : ""}</span>${checkLine(`items/${it.fam}/${it.id}.svg`)}</figcaption></figure>`;
}
const famTitle = Object.fromEntries(FAMILIES);
const famNote = {
  shelves: "The trophy shelf and the library place. The plain shelf and the bookcase come with their steps; the rest are sold. The shelf is drawn by one function at any width, so the room uses the same drawing as the card.",
  trophies: "The first board's three shapes, cup, medal and plaque, and their rare marks: a laurel on a medal, a red star on a cup or a plaque. Earned with achievements, never sold. A new trophy shines twice the first time you see it.",
  furniture: "The desk, the wall, the window and the floor, from both boards. Things in your color take your bandana.",
  views: "Twelve views through any window. A view keeps its own colors in both themes, as a picture does (decision 63). Four come with a kind.",
  finishes: "Eight wallpapers and six floors, drawn as patterns the room tiles (decision 62).",
  places: "Door, Roof, Yard, Lighting and Pet's bed (decision 60). Door, Roof and Yard show outside, so visitors see them. The pets sleep and never need feeding.",
  seasonal: "Three pieces for each of the nine seasons (decision 64). A set is sold only on its season's dates; once yours, it comes out each year on those dates.",
  celebrations: "The four moments (decision 71), as stills of a burst and its loop. The real bursts are fireworks.js; these set their colors and length.",
};
const famItems = (f) => ALL.filter((i) => i.fam === f);

function kindCard(k) {
  const g = k.grade === "free" ? "Everyone's" : k.grade === "revolutionary" ? `Revolutionary. ${k.how}` : priceOf(k.grade);
  const prof = (n) => pair(() => K.atTier(1, () => isvg(sceneBody(k, n, { band: "red", places: n === 5 ? { door: "door-arch", roof: "roof-vane", yard: "yard-firering" } : {} }), `0 0 ${SW} ${SH}`, 320, "prof")));
  const strip = (th) => `<div class="steps ${th === "light" ? "ql" : "qd"} th">${[1, 2, 3, 4, 5].map((n) => `<figure>${K.atTier(1, () => isvg(sceneBody(k, n, { band: "red" }), `0 0 ${SW} ${SH}`, 180))}<figcaption>${n}. ${k.steps[n - 1]}</figcaption></figure>`).join("")}</div>`;
  const rm = pair(() => isvg(roomBody(roomOf(k, { ...FULL, band: "teal", w: 560 })), "0 0 400 250", 560, "large"));
  const climb = [1, 3].map((st) => `<h4>Inside at step ${st}, ${k.steps[st - 1]}: ${STEP[st].trophies} ${STEP[st].trophies === 1 ? "trophy" : "trophies"}, ${STEP[st].books} books</h4>` + pair(() => K.atTier(1, () => isvg(roomBody(roomOf(k, { ...FULL, band: "teal", step: st, w: 420 })), "0 0 400 250", 420, "large")))).join("");
  return `<article class="kind" id="${k.id}"><header><h3>${k.name}</h3><p>${g}. Steps: ${k.steps.join(", ")}. Its room: ${WALLPAPERS.concat([{ id: "wall-logs", name: "log walls" }, { id: "wall-plaster", name: "plaster" }, { id: "wall-rivets", name: "riveted steel" }]).find((w) => w.id === k.room.wall).name.toLowerCase()}, ${(FLOORINGS.concat([{ id: "floor-rock", name: "rock" }, { id: "floor-metal", name: "metal grating" }]).find((w) => w.id === k.room.floor) || {}).name?.toLowerCase()}, a ${k.room.win} window, ${VIEWS.find((v) => v.id === k.room.view).name.toLowerCase()}.</p></header>`
    + `<h4>Outside at step 5, at the size it shows on a profile (320 px)</h4>${prof(5)}<h4>The five steps</h4>${strip("light")}${strip("dark")}${climb}<h4>Inside at step 5, ${k.steps[4]}, the large view</h4>${rm}</article>`;
}

const MOTIONS = [
  ["The fire flickers", "0.9 second loop", ITEMS.find((i) => i.id === "yard-firering"), "Still: the fire at rest."],
  ["Your flag in the wind", "1.6 second loop, drawn by anime.js: the cloth's wave travels from the pole to the fly", null, "Still: the flag hanging in a light air.", () => K.flagPole(16, 44, 36, "red", 26)],
  ["The desk lamp lights", "0.7 seconds, once, on a day you typed", ITEMS.find((i) => i.id === "desk-lamp"), "Still: lit. Dark on a day you did not type."],
  ["Hanging things sway", "2.4 second loop, each a little out of step", ITEMS.find((i) => i.id === "wall-pennants"), "Still: hanging straight."],
  ["Steam from the tin mug", "2.2 second loop", ITEMS.find((i) => i.id === "desk-mug"), "Still: two wisps above the mug."],
  ["Rain on the Rain view", "1.2 second loop", VIEWS.find((v) => v.id === "view-rain"), "Still: drops on the glass."],
  ["A page turns", "0.9 seconds, once, after you typed in the book", null, "Still: the book open.", () => `<g transform="translate(-212 -116)">${openBook()}</g>`],
  ["A new trophy shines", "twice, the first time you see it", ITEMS.find((i) => i.id === "trophy-cup-rare"), "Still: the word New under its name."],
];
function motionRow([name, time, it, still, drawFn]) {
  const body = drawFn ? drawFn() : it.fam === "views" ? viewItemBody(it, false) : it.draw({ band: "red" });
  const shine = it && it.shine ? `<g class="shine-host">${body}</g>` : body;
  const vb = name.startsWith("A page") ? "0 0 88 40" : "0 0 48 48";
  return `<figure class="mo"><div class="sw"><div class="ql th">${isvg(shine, vb, 120)}<span class="tag">Moving</span></div><div class="ql th still">${isvg(body, vb, 120)}<span class="tag">Still</span></div><div class="qd th">${isvg(shine, vb, 120)}<span class="tag">Moving</span></div><div class="qd th still">${isvg(body, vb, 120)}<span class="tag">Still</span></div></div><figcaption><b>${name}</b><span>${time}. ${still}</span></figcaption></figure>`;
}

const QUESTIONS = [
  ["Wallpaper patterns in the material's own tones", "Decision 62 draws wallpaper and floor patterns in the theme's ink over the thing's color. Ink laid thin over a color is a gray tint, which the standard rules out, and in dark it turns light ink stripes on a dark wall. I drew each pattern in its material's own light and shade instead.", "Approve the patterns in their own tones."],
  ["Living things drawn as the characters are", "The pets, the bird at the feeder, the bats and the fish are flat ink and paper, with no grays, like every character. So the dog is black in light and white in dark, as the gorilla is.", "Approve. The beds, perches and bowls keep their own colors."],
  ["Windows lit at night", "Outside, the dark theme is night: stars out, and every window glows with lamplight. In light the glass shows the sky.", "Approve. It makes a home look lived in at night and reads well on a dark profile."],
  ["Views keep their colors at night", "Decision 63 keeps a view's own colors in both themes, so a room in dark shows a daytime view. I kept the decision as written.", "Keep it. If it looks wrong to you in the dark rooms above, a night version of each view is a small change later."],
  ["The desk lamp: sold, or part of the desk", "Board 1 sells a lamp, and decision 45 lights the lamp on a day you typed. One lamp cannot be both a choice and the sign of your day.", "Make the desk lamp part of the desk from the Bungalow up, not sold. The Lighting place keeps its six lights for sale."],
  ["Which seasonal sets are Rare", "Decision 64 says Standard or Rare by the set without naming them. I made Day of the Dead, New Year and Lunar New Year Rare (150), the other six Standard (50).", "Approve this split, or name your own."],
  ["Grades of the furnishings", "Board 2 named the places, not the grade of each thing. I used the grades from the board 2 drafts: most Standard; a few Rare (typewriter, field telephone, bonsai, barometer, star chart, framed key cap, bird feeder, hammock, wood stove, arched door, satellite dish, bicycle, signpost, firefly jar, parrot perch, brass rail shelf, ladder, globe); Unique only for the glass case, the ship's wheel and the gorilla weather vane.", "Approve, since D1 sells all three grades at once."],
  ["The gorilla weather vane and your picture read one shared mark part", "Both read the mark through one part (kit.mjs markAt and markCut): the vane cuts the head from iron with the face pierced through, and the frame shows the head. In this pass they read the master mark with two eyes (L2), with its rule kept: one eye where the second would be under 2 px.", "Approve as drawn; nothing to redo when the mark changes."],
  ["Motion as CSS loops", "Decision 70 names anime.js. These loops are simple turns, fades and steps, which CSS does with no script, and the device's less-motion setting stops them with one rule. Your flag's cloth wave is a morph, so it is anime.js (done in this pass).", "Use CSS for these loops, and anime.js for the cloth wave of a flag, the one motion that needs a morph."],
  ["A keyline around a thing shown alone", "A thing on its card or in the Supply Depot sits on the page, not in a room. Shaded wood, iron and brass fell below 3:1 against the page in one theme or the other. Each now has a thin outline in the theme's ink where its form meets the page, which the standard allows. In a room or outside there is no keyline: the scene is the ground.", "Approve the keyline for things shown alone."],
  ["Size budgets for scenes and rooms", "The standard sets 6 KB for an item but nothing for a scene. I set an outside under 32 KB and a room under 96 KB, since a room holds a dozen items and a full bookcase. Every file is within.", "Approve these two budgets and add them to the standard (added, section 8)."],
  ["The desert outpost's first step", "The Desert outpost's first step, the Desert tent, is the same drawing as the field quarters' Desert tent style.", "Keep one drawing for both: the same thing should look the same everywhere."],
];

function board() {
  const nItems = ALL.length, nScenes = files.filter((f) => f.kind === "scene").length;
  const fail = checks.files.filter((c) => !c.pass);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Quarters, board 2 drawn</title>
<style>${K.boardCss()}${K.MOTION_CSS}${K.REDUCED_CSS}
:root{--bg:#F4F2EC;--fg:#1B1A17;--mut:#5E5B53;--card:#fff;--line:#DDD8CC;--acc:#1F6E6E}
@media (prefers-color-scheme:dark){:root{--bg:#141413;--fg:#ECEAE4;--mut:#A8A49A;--card:#1E1D1B;--line:#34322E;--acc:#6FC1C1}}
*{box-sizing:border-box}svg{overflow:hidden}html,body{overflow-x:clip}body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:1240px;margin:0 auto;padding:24px 16px 64px}h1{font-size:30px;line-height:1.15;margin:8px 0 6px}h2{font-size:22px;margin:44px 0 6px;padding-top:12px;border-top:2px solid var(--fg)}h3{font-size:18px;margin:0 0 2px}h4{font-size:13px;margin:16px 0 6px;color:var(--mut);font-weight:600;text-transform:none}
p{margin:4px 0 10px;max-width:72ch}.lede{font-size:17px}.mut{color:var(--mut)}nav{display:flex;flex-wrap:wrap;gap:6px 14px;margin:12px 0;font-size:14px}nav a{color:var(--acc)}
.th{border-radius:10px;padding:8px;position:relative}.ql.th{background:#fff;color:#111;border:1px solid #E4E2DC}.qd.th{background:#111;color:#EDEDED;border:1px solid #2A2A2A}
.tag{position:absolute;top:6px;left:8px;font-size:11px;font-weight:600;opacity:.7}.pair{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pair .th{padding-top:24px}.pair svg{display:block;width:100%;height:auto}
svg.prof{max-width:320px;width:100%}.big2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.kind{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;margin:16px 0}.steps{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:6px}.steps figure{margin:0}.steps svg{width:100%;height:auto;display:block;border-radius:6px}.steps figcaption{font-size:11px;margin-top:2px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}.card{margin:0;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:8px}
.sw{display:grid;grid-template-columns:1fr 1fr;gap:6px}.sw .th{display:flex;flex-direction:column;align-items:center;padding:6px}.sw svg{display:block}.sm{display:flex;gap:6px;align-items:flex-end;margin-top:4px}
figcaption{font-size:13px;margin-top:6px}figcaption b{display:block}figcaption span{color:var(--mut);display:block}.chk{font-size:11px;margin:4px 0 0;font-variant-numeric:tabular-nums}.chk.ok{color:#2D7A3E}.chk.no{color:#B3261E}
@media (prefers-color-scheme:dark){.chk.ok{color:#7BC98A}.chk.no{color:#F2958C}}
.mos{display:grid;grid-template-columns:repeat(auto-fill,minmax(440px,1fr));gap:10px}.mo .sw{grid-template-columns:repeat(4,1fr)}.mo .sw .th{display:block;padding:20px 4px 4px}.mo .sw svg{width:100%;height:auto}.still *{animation:none!important}
.styles{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:10px}.styles .card .pair{grid-template-columns:1fr}
.q.done{border-left-color:#2D7A3E}.q{background:var(--card);border:1px solid var(--line);border-left:4px solid var(--acc);border-radius:10px;padding:12px 14px;margin:10px 0}.q b{display:block}.q .rec{font-weight:600}
table{border-collapse:collapse;font-size:13px;width:100%;max-width:760px}td,th{border-bottom:1px solid var(--line);padding:5px 8px;text-align:left}th{font-weight:600}
.smalls{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}.row16{display:flex;gap:10px;align-items:center;margin-bottom:6px}.vs{opacity:.9}
.quiet{display:flex;align-items:center;gap:8px;font-size:15px;padding:4px 2px}.pair .quiet svg{flex:none;width:20px;height:20px}
.method{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}.method div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px}
@media (max-width:700px){.mos{grid-template-columns:1fr}h1{font-size:24px}.pair,.big2{grid-template-columns:1fr}.steps{grid-template-columns:repeat(3,1fr)}.mo .sw{grid-template-columns:1fr 1fr}.grid{grid-template-columns:1fr 1fr}.sw{grid-template-columns:1fr}}
</style></head><body><main>
<p class="mut">GuerillaType art, phase 5 · a review board, not served · November 28, 2026</p>
<h1>Quarters, every kind and every thing, drawn to the standard</h1>
<p class="lede">You approved quarters board 2 on one condition: draw every item and every quarters with best-in-class vector methods, built to expand later. This board shows all of it before anything goes live (E5). Your answers of November 28, 2026 are marked at the end, and this second pass follows them. Nothing here is on the site.</p>
<p>${KINDS.length} kinds in five steps each, ${STYLES.length} styles, the room furnished and empty, and ${nItems} things, each its own SVG file. Every drawing is shown in light and dark. ${checks.pass ? "Every check passes." : `${fail.length} of ${checks.files.length} files miss a check; each is marked in red under its drawing.`}</p>
<nav><a href="#method">How it is built</a><a href="#room">The room</a><a href="#kinds">Kinds</a><a href="#styles">Styles</a>${FAMILIES.map(([f, t]) => `<a href="#${f}">${t}</a>`).join("")}<a href="#small">At 16 px</a><a href="#motion">Motion</a><a href="#checks">Checks</a><a href="#questions">Your decisions</a></nav>

<h2 id="method">How it is built</h2>
<div class="method">
<div><b>Shared parts</b><p>One kit (art/quarters/kit.mjs) draws planks, logs, stone, thatch, windows, doors, books, pots, leaves, flames, trophies, pennants and glass. A shelf, a window or a trophy is drawn once and used in the room, outside and on its card.</p></div>
<div><b>Tokens</b><p>Every color is a named token with a light and a dark value: the theme's ink and paper, and materials such as wood, brass, stone, water and straw. No color is typed into a drawing except a thing's own named color.</p></div>
<div><b>Shading</b><p>One light, upper left. Each form has its base, a shade on the far side and a highlight on the near side, cut from the form itself, so it stays crisp at any size. Gradients only in metal, glass and light.</p></div>
<div><b>Ink and paper follow the theme</b><p>Your picture on the wall is the master mark, with two eyes where both read, in the theme's ink and paper. The pets are drawn the same way. Color stays only where it belongs: a bandana, brass, a thing's own paint.</p></div>
<div><b>Slots, built to expand</b><p>The room is a frame with fixed places. Each thing knows how it hangs or stands, so any new thing fits every kind with no change to the room, and a new kind is one more entry.</p></div>
<div><b>Sizes</b><p>Large views carry every tone. At profile size the highlights drop; at 24 px only the base tones stay. Each size is the same drawing with detail removed.</p></div>
</div>

<h2 id="room">The room</h2>
<p>The same frame for every kind. Fully furnished, then empty, so you can see the frame and its places.</p>
<h4>Fully furnished, large</h4>${pair(() => isvg(roomBody({ ...FULL, w: 600 }), "0 0 400 250", 600, "large"))}
<h4>Empty, with every place outlined</h4>${pair(() => isvg(roomBody({ empty: true }), "0 0 400 250", 600, "large"))}
<h4>At the size it shows on a profile (320 px): the picture on the wall is 26 px there, so the mark keeps one eye, by its own rule</h4>${pair(() => K.atTier(1, () => isvg(roomBody({ ...FULL, w: 320 }), "0 0 400 250", 320, "prof")))}
<h4>In season: Christmas in the treehouse</h4>${pair(() => isvg(roomBody({ ...KINDS[1].room, season: "christmas", places: { shelf: "shelf-bamboo", library: "lib-ladder", pet: "pet-cat", desk: "desk-typewriter" }, band: "green" }), "0 0 400 250", 600, "large"))}

<h2 id="kinds">Kinds</h2>
<p>Thirteen kinds: the field quarters, which everyone has, and the twelve of board 2. Changing kind keeps every step (decision 50). Each kind shows outside at step 5 with a door, a weather vane and a fire ring in their places, then its five steps, then its room.</p>
${KINDS.map(kindCard).join("")}

<h2 id="styles">Styles of the field quarters</h2>
<p>Other looks outside for each step of the field quarters (decision 57). Only the outside changes.</p>
<div class="styles">${STYLES.map((s) => `<figure class="card">${pair(() => K.atTier(1, () => isvg(sceneBody(s, s.step, { band: "red" }), `0 0 ${SW} ${SH}`, 320, "prof")))}<figcaption><b>${s.name}</b><span>Step ${s.step} · ${s.grade === "revolutionary" ? `Revolutionary. ${s.how}` : priceOf(s.grade)}</span>${checkLine(`styles/${s.id}.svg`)}</figcaption></figure>`).join("")}</div>

${FAMILIES.map(([f, t]) => `<h2 id="${f}">${t}</h2><p>${famNote[f]}</p><p class="mut">Each card: 96 px in light and dark, then 32 and 24 px. Under it, the file's checks.</p><div class="grid">${famItems(f).map(itemCard).join("")}</div>`
  + (f === "celebrations" ? `<h4>The quiet line, with less motion or Celebrations off</h4>${pair(() => `<div class="quiet"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/></svg>Built today, November 24, 2026.</div>`)}<p class="mut">The icon is Lucide's sparkles. The date is an example.</p>` : "")).join("")}

<h2 id="small">At 16 px</h2>
<p>Drawn again for the size, not shrunk: the silhouette and the one feature that names each thing, flat, every straight edge on a whole pixel, and a one-pixel keyline. These are the trophies in a row of achievements and the icon at the head of each place's row on the Quarters page.</p>
<div class="smalls">${Object.entries(SMALL).map(([id, fn]) => { const it = ALL.find((i) => i.id === id); const big = it ? K.atTier(0, () => isvg(it.body(), "0 0 48 48", 16)) : ""; const sm = isvg(K.keyed(() => fn({ band: "teal" }), 2), "0 0 16 16", 16), sm4 = isvg(K.keyed(() => fn({ band: "teal" }), 2), "0 0 16 16", 64); return `<figure class="card"><div class="sw"><div class="ql th"><div class="row16">${sm}${big ? `<span class="vs">${big}</span>` : ""}</div>${sm4}</div><div class="qd th"><div class="row16">${sm}${big ? `<span class="vs">${big}</span>` : ""}</div>${sm4}</div></div><figcaption><b>${SMALL_NAMES[id]}</b><span>16 px, then the same drawing at 64 px${big ? ". Beside it, small: the large drawing shrunk, for comparison" : ""}</span>${checkLine(`items/small/${id}.svg`)}</figcaption></figure>`; }).join("")}</div>

<h2 id="motion">Motion</h2>
<p>The eight motions of decision 67, each moving and as its still. When your device asks for less motion, every drawing shows its still. Motion pauses when the page is hidden, never runs where you type, and nothing flashes more than once a second.</p>
<div class="mos">${MOTIONS.map(motionRow).join("")}</div>

<h2 id="checks">Checks</h2>
<p>art/check.mjs runs these on every file (STANDARD, section 8), and the board is built only from files that were checked.</p>
<table><tr><th>Check</th><th>Rule</th><th>Result</th></tr>
<tr><td>Size</td><td>An item under 6 KB (the standard), an outside under 32 KB, a room under 96 KB</td><td>${checks.files.filter((c) => c.bytes <= c.budget).length} of ${checks.files.length} within</td></tr>
<tr><td>Points</td><td>No point closer than a quarter unit to the next, no zero-length segment, every fill closed</td><td>${checks.files.filter((c) => c.pts.pass).length} of ${checks.files.length} clean</td></tr>
<tr><td>Ink parts</td><td>The mark, the pets and every ink part are the theme's exact ink and paper: no grays, no fading</td><td>${checks.files.filter((c) => !c.ink || c.ink.pass).length} of ${checks.files.length} pure</td></tr>
<tr><td>Edge contrast</td><td>Each thing's outer edge against the page and a card, in light and dark, pixel by pixel: 99 percent of its edge pixels at 3:1 or more (the 16 px drawings at 16 px)</td><td>${checks.files.filter((c) => c.edge != null && c.edge >= 3).length} of ${checks.files.filter((c) => c.edge != null).length} things (a celebration is light over a scene, so it is not measured)</td></tr>
<tr><td>Tokens</td><td>Lit windows against the night wall, ink against paper, brass against wood: 3:1 or more</td><td>${checks.tokens.filter((t) => t.ratio >= 3).length} of ${checks.tokens.length}</td></tr></table>
${fail.length ? `<h4>Files that miss a check</h4><p>${fail.map((c) => `${c.rel} (${c.why.join(", ")})`).join("; ")}</p>` : ""}

<h2 id="questions">Decided</h2>
<p>You approved every recommendation on November 28, 2026. Each stands as recommended.</p>
${QUESTIONS.map(([t, why, rec], i) => `<div class="q done"><b>${i + 1}. ${t}</b><p>${why}</p><p class="rec">Decided as recommended: ${rec}</p></div>`).join("")}
<h4>The second pass, from those answers</h4>
<ul><li>The picture on the wall and the gorilla weather vane read the master mark with two eyes (L2), and keep its rule: one eye where the second would be under 2 px.</li><li>Each kind is drawn inside at steps 1 and 3 as well as 5, from the same frame, so the room grows as you climb.</li><li>Your flag's cloth waves with anime.js, and is still when your device asks for less motion.</li><li>The trophies and the place icons have their own 16 px drawings, and every edge is checked pixel by pixel.</li><li>The Lodge, the field quarters' fourth step, is its own drawing.</li></ul>
<p class="mut">Drawn by art/quarters (kit.mjs, items.mjs, room.mjs, kinds.mjs, small.mjs), built by node art/quarters/build.mjs. All drawn fresh for the site. The flag's wave runs on anime.js, the site's own copy (src/assets/vendor/animejs-4.5.0, MIT).</p>
</main>${flagScript()}</body></html>`;
}
/* The flag's wave, with anime.js (decision 70): the site's own copy,
   inlined so the board stands alone, and the very function that draws the
   still (kit.mjs clothPath) making the frames. It never starts when the
   device asks for less motion, and pauses out of view or in a hidden tab. */
function flagScript() {
  const anime = readFileSync(join(HERE, "../../src/assets/vendor/animejs-4.5.0/anime.js"), "utf8");
  const m = anime.match(/export\s*\{\s*([\w$]+) as animate\s*\};?\s*$/m);
  if (!m) throw new Error("anime.js: no animate export");
  const lib = anime.replace(m[0], `const animate = ${m[1]};`).replace(/<\/script/gi, "<\\/script");
  return `<script type="module">${lib}
const clothPath = ${K.clothPath.toString()};
const less = matchMedia("(prefers-reduced-motion: reduce)");
if (!less.matches) {
  const runs = [];
  for (const el of document.querySelectorAll("[data-cloth]")) {
    if (el.closest(".still")) continue;
    const [x0, y0, w, H] = el.dataset.cloth.split(",").map(Number);
    const d = Array.from({ length: 13 }, (_, i) => clothPath(x0, y0, w, H, 0.15 + i / 12, 1));
    const run = animate(el, { d, duration: 1600, ease: "linear", loop: true });
    runs.push(run);
    const host = el.ownerSVGElement;
    if (host) new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? run.play() : run.pause())).observe(host);
  }
  document.addEventListener("visibilitychange", () => runs.forEach((r) => (document.hidden ? r.pause() : r.play())));
}
</script>`;
}
mkdirSync(join(HERE, "board-2"), { recursive: true });
const raw = board(), cf = compactFills(raw, "z");
const html = cf.text.replace("</style>", cf.css + "</style>");
writeFileSync(join(HERE, "board-2/board.html"), html);
console.log(`board: ${(Buffer.byteLength(html) / 1048576).toFixed(1)} MB; files ${files.length}; checks ${checks.pass ? "PASS" : "FAIL " + checks.files.filter((c) => !c.pass).length}`);

if (!process.argv.includes("--no-png")) {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce", colorScheme: "light" });
  await page.goto("file://" + join(HERE, "board-2/board.html"));
  await page.waitForTimeout(500);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.screenshot({ path: join(HERE, "board-2/board.png"), fullPage: true, clip: { x: 0, y: 0, width: 1280, height } });
  await browser.close();
  console.log("board.png written");
}
