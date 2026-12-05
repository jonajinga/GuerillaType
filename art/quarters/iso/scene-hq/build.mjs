/* The headquarters scene: node art/quarters/iso/scene-hq/build.mjs
   writes scene-hq/stills/*.svg (each view by day, dusk and night, in both themes, and the outside), then scene-hq.html. */
import fs from "node:fs";
import zlib from "node:zlib";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildHouse, SWITCH_IDS } from "./house.mjs";
import { paintHouse, STATE_CSS, FOCUS_CSS } from "./paint-hq.mjs";
import { tokens, cssDecl, usedNames, PAGES } from "../scene/lib.mjs";
import { S, VIEWS } from "./hq-lib.mjs";
import { sprites } from "./sprites.mjs";
import { planView, planCellar } from "./plan.mjs";
import { buildCellar, paintCellar } from "./cellar.mjs";
import { CEL, STAIR, TOP, CZ } from "./cellar-plan.mjs";
import { DECK, TREAD_TOPS } from "./deck.mjs";
import { planYard } from "./yardplan.mjs";
import { USE_MAP, YARD_USE_MAP, ROOM_SAY } from "./uses.mjs";
import { buildOutside, paintOutside, YARD_CSS } from "./outside-hq.mjs";
import { ROOMS, DOORS, ROOM_IDS, ROOM_INFO } from "./hq-lib.mjs";
import { basePoses, dogSet, SLEEP } from "./figures-hq.mjs";
import { BODY } from "./hq-lib.mjs";
import { P } from "../kit.mjs";
import { SWITCH_NAMES } from "./house.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, "stills");
fs.mkdirSync(OUT, { recursive: true });
const write = (name, s) => { fs.writeFileSync(path.join(OUT, name), s); return name; };
export const ON = { day: ["cellar"], dusk: ["main", "hall", "deck", "cellar"], night: ["main", "bunk", "study", "hall", "deck", "cellar"] };

export function svgDoc(body, vb, { mode = "light", time = "day", on = [], extra = "", cls = "" } = {}) {
  const t = tokens(mode, time), names = usedNames(body + extra).filter((n) => t[n] != null);
  const classes = ["sx", `t-${time}`, ...on.map((s) => `s-${s}`), cls].filter(Boolean).join(" ");
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${classes}" viewBox="${vb.join(" ")}" width="${vb[2]}" height="${vb[3]}"><style>.sx{${cssDecl(t, names)}}${STATE_CSS}${FOCUS_CSS}${extra}</style>${body}</svg>`;
}

/* one-room mode: the frame that shows a room at full size, in the whole house's aspect, so the page does not change shape */
export function roomFrames(view, vb) {
  const out = {}, org = { W: 5, D: 4, ox: 0, oy: 0 }, pad = 0.3 * S;
  for (const id of ROOM_IDS) {
    const r = ROOMS[id], pts = [];
    for (const [x, y] of [[r.x0 - 0.25, r.y0 - 0.25], [r.x1 + 0.25, r.y0 - 0.25], [r.x1 + 0.25, r.y1 + 0.25], [r.x0 - 0.25, r.y1 + 0.25]]) for (const z of [-0.2, 2.9]) pts.push(P(x, y, z, view, S, org));
    const x0 = Math.min(...pts.map((q) => q[0])) - pad, x1 = Math.max(...pts.map((q) => q[0])) + pad, y0 = Math.min(...pts.map((q) => q[1])) - pad, y1 = Math.max(...pts.map((q) => q[1])) + pad;
    const asp = vb[2] / vb[3]; let w = x1 - x0, h = y1 - y0;
    if (w / h < asp) w = h * asp; else h = w / asp;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    out[id] = [cx - w / 2, cy - h / 2, w, h].map((v) => Math.round(v * 10) / 10);
  }
  out.door = out.main;
  // the cellar's frame: the workshop's, lowered by the cellar's depth (and a little more for the earth under its floor)
  out.cellar = [out.workshop[0], Math.round((out.workshop[1] + (CZ + 0.35) * S) * 10) / 10, out.workshop[2], out.workshop[3]];
  return out;
}
export const built = {};
const t0 = Date.now();
for (const v of VIEWS) {
  const h = buildHouse({ view: v, S, pre: "h" });
  const sp = sprites(h);
  const p = paintHouse(h, { sprites: sp.list });
  const c = buildCellar({ view: v, S, pre: "c" }), cp = paintCellar(c);
  built[v] = { h, p, sp, c, cp };
}
export const drawMs = Date.now() - t0;
export const OUTS = S;
const yard = paintOutside(buildOutside({ S: OUTS, season: "summer", pre: "o" }));
export { yard };
const PORCH = ".sx:not(.s-porch) .on-porch,.sx.s-porch .off-porch{display:none}" + YARD_CSS;
if (process.argv[1] === fileURLToPath(import.meta.url) || process.env.HQ_STILLS) {
  for (const v of VIEWS) for (const m of ["light", "dark"]) for (const t of ["day", "dusk", "night"]) write(`inside-v${v}-${m}-${t}.svg`, svgDoc(built[v].p.body, built[v].p.vb, { mode: m, time: t, on: ON[t] }));
  for (const v of VIEWS) for (const m of ["light", "dark"]) for (const t of ["day", "dusk", "night"]) write(`cellar-v${v}-${m}-${t}.svg`, svgDoc(built[v].cp.body, built[v].cp.vb, { mode: m, time: t, on: ON[t] }));
  for (const m of ["light", "dark"]) for (const t of ["day", "dusk", "night"]) write(`outside-${m}-${t}.svg`, svgDoc(yard.body, yard.vb, { mode: m, time: t, on: t === "day" ? ["dr-0"] : ["porch", "dr-0", ...ON[t]], extra: PORCH }));
  for (const v of VIEWS) console.log(`view ${v}: ${built[v].p.elements} elements; cellar ${built[v].cp.elements}`);
  console.log("built in", drawMs, "ms");
}

/* ---- the live page ---- */
const YP = planYard(yard, S);
export const yardPlan = YP;
export function livePage() {
  const stripExport = (s) => s.replace(/^export \{[^}]*\};?$/m, "");
  const routeSrc = stripExport(fs.readFileSync(path.join(here, "route.mjs"), "utf8"));
  const liveSrc = fs.readFileSync(path.join(here, "live.js"), "utf8");
  const views = {};
  for (const v of VIEWS) {
    const frames = roomFrames(v, built[v].p.vb), cvb = built[v].cp.vb, asp = built[v].p.vb[2] / built[v].p.vb[3]; let fw = cvb[2], fh = cvb[3]; if (fw / fh < asp) fw = fh * asp; else fh = fw / asp;
    views[v] = { vb: built[v].p.vb, body: built[v].p.body, plan: planView(built[v].h, S), frames, cellar: { vb: cvb, body: built[v].cp.body, plan: planCellar(built[v].c, S), fit: [cvb[0] + cvb[2] / 2 - fw / 2, cvb[1] + cvb[3] / 2 - fh / 2, fw, fh].map((n) => Math.round(n * 10) / 10) } };
  }
  const { __router, ...yp } = YP;
  const cfg = { yardBody: yard.body, doorFrames: yard.doorFrames, S, OS: OUTS, roomIds: ROOM_IDS, rooms: ROOMS, deck: { x0: DECK.x0, x1: DECK.x1, y1: DECK.y1, stepY0: DECK.steps.y0, sx0: DECK.steps.x0, sx1: DECK.steps.x1, run: DECK.steps.tread, treads: TREAD_TOPS, drop: DECK.drop }, cellar: { zf: -CZ, cz: CZ, stair: STAIR, top: TOP, room: CEL, beamZ: -0.31 }, doors: DOORS, body: BODY, lie: SLEEP === "lie", poses: basePoses(S), dogs: dogSet(S), on: ON, views,
    yard: { vb: yard.vb, plan: yp, feeder: yard.feeder, pole: yard.pole, garden: yard.garden, flagTop: yard.flagTop, flagDrop: Math.round(54 * OUTS / 30) }, useMap: USE_MAP, yardUseMap: YARD_USE_MAP, roomSay: ROOM_SAY, roomName: { ...Object.fromEntries(ROOM_IDS.map((r) => [r, ROOM_INFO[r].name])), cellar: "Cellar" } };
  const all = Object.values(views).map((x) => x.body).join("") + yard.body;
  const css = [];
  for (const m of ["light", "dark"]) for (const t of ["day", "dusk", "night"]) { const k = tokens(m, t), names = usedNames(all + "var(--sx-mark-ink)var(--vb-water)var(--vb-cream)var(--vb-deep)").filter((n) => k[n] != null); css.push(`.sx.m-${m}.t-${t}{${cssDecl(k, names)}}`); }
  const btn = (attrs, label, pressed = true) => `<button type="button" ${attrs}${pressed ? ' aria-pressed="false"' : ""}>${label}</button>`;
  const rooms = ROOM_IDS.map((r) => btn(`data-room="${r}"`, ROOM_INFO[r].name)).join("") + btn('data-room="cellar"', "Cellar") + btn('data-room="door"', "Front door");
  const sws = SWITCH_IDS.map((r) => btn(`data-sw="${r}"`, SWITCH_NAMES[r])).join("");
  const menu = (id, label, items, note = "") => `<span class="menuwrap"><button type="button" id="${id}Btn" aria-expanded="false" aria-controls="${id}Menu" data-menu="${id}">${label}</button><span class="menu" id="${id}Menu" role="group" aria-label="${label}" hidden>${items}</span>${note ? `<small class="note">${note}</small>` : ""}</span>`;
  const moves = menu("moves", "Moves", ["wave|Wave", "cheer|Cheer", "dance|Dance", "stretch|Stretch", "sitFloor|Sit on the floor"].map((m) => btn(`data-move="${m.split("|")[0]}"`, m.split("|")[1], false)).join(""));
  const things = menu("things", "Things", `<span id="thingsIn" role="group" aria-label="In this room"></span><span id="thingsOut" role="group" aria-label="In the yard"></span>`);
  const tricks = menu("tricks", "Tricks", ["sit|Sit", "spin|Spin", "highfive|High five"].map((m) => btn(`data-trick="${m.split("|")[0]}"`, m.split("|")[1], false)).join(""), "Learned at practice milestones");
  const text = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Field headquarters, a working scene</title><style>
:root{--pg:#f3ecdf;--ink:#2a2118;--line:#8a7a62;--btn:#fffaf0;--on:#2a2118;--onink:#fffaf0}body.dark{--pg:#16130f;--ink:#efe6d6;--line:#6d604d;--btn:#241f18;--on:#efe6d6;--onink:#16130f}
body{margin:0;background:var(--pg);color:var(--ink);font:16px/1.45 system-ui,sans-serif}main{max-width:1180px;margin:0 auto;padding:16px}h1{font-size:1.4rem;margin:.2em 0}p{max-width:62ch}
.row{display:flex;flex-wrap:wrap;gap:0 8px;align-items:flex-start}fieldset{border:1px solid var(--line);border-radius:8px;margin:6px 0;padding:4px 10px 6px;display:inline-block;vertical-align:top;min-width:0}legend{padding:0 6px;font-size:.85rem}
button{font:inherit;color:var(--ink);background:var(--btn);border:1px solid var(--line);border-radius:6px;padding:6px 10px;margin:2px;cursor:pointer;min-height:36px}button[aria-pressed=true]{background:var(--on);color:var(--onink)}button[aria-expanded=true]{border-color:var(--ink)}button:focus-visible,#stage:focus-visible{outline:3px solid #2b7fff;outline-offset:2px}
.menuwrap{display:inline-flex;flex-wrap:wrap;align-items:center}.menu{display:inline-flex;flex-wrap:wrap}.menu[hidden],[hidden]{display:none!important}.note{flex-basis:100%;margin:0 4px 2px;opacity:.8}
#stage{position:relative;border:1px solid var(--line);border-radius:8px;overflow:hidden}#stage svg{display:block;width:100%;height:auto}.ghost{position:absolute;left:0;top:0;pointer-events:none}
#say{margin:6px 2px;min-height:1.5em;font-size:.95rem}
${css.join("")}${STATE_CSS}${FOCUS_CSS}${PORCH}.sx.wet .wetbed{opacity:.5;transition:opacity .5s}.sx .wetbed{transition:opacity 2.5s}.sx .flag{pointer-events:none}
</style></head><body><main><h1>Field headquarters</h1><p>The whole house, all five rooms, the deck, the cellar under the workshop, and the yard. Press a room, a thing or any spot and the gorilla walks there on all fours, with the dog a little behind. Press the dog to pet it. Sound starts only after a press.</p>
<div class="row"><fieldset><legend>Where</legend>${btn('data-where="house"', "Go inside")}${btn('data-where="yard"', "Go outside")}</fieldset>
<span id="houseCtl" class="row"><fieldset><legend>View, <span id="vlabel">View 1 of 4</span></legend>${[0, 1, 2, 3].map((v) => btn(`data-view="${v}"`, ["Front right", "Front left", "Back left", "Back right"][v])).join("")}</fieldset>
<fieldset><legend>Focus</legend>${btn('data-focus="one"', "Show one room")}${btn('data-focus="all"', "Show the whole house")}${btn('data-cel="1"', "Show the cellar")}</fieldset></span></div>
<div class="row" id="placeRow"><span id="houseRow" class="row"><fieldset><legend>Rooms</legend>${rooms}</fieldset><fieldset><legend>Lights</legend>${sws}</fieldset></span>
<fieldset id="yardCtl" hidden><legend>The yard</legend>${btn('data-yfocus="one"', "Follow the gorilla")}${btn('data-yfocus="all"', "Show the whole yard")}${btn('data-yard="porch"', "Porch lights")}${btn('data-yard="flag"', "Flag raised")}${btn('data-yard="water"', "Water the garden", false)}</fieldset></div>
<div class="row"><fieldset><legend>Gorilla</legend>${moves}${things}${btn('id="life"', "Life of its own")}</fieldset>
<fieldset><legend>Dog</legend>${btn('data-dog="throw"', "Throw the ball", false)}${btn('id="aim"', "Aim the throw")}${btn('data-dog="call"', "Call the dog", false)}${btn('data-dog="bed"', "Send to bed", false)}${btn('data-dog="bowls"', "Fill the bowls", false)}${tricks}</fieldset></div>
<div class="row"><fieldset><legend>Returning</legend>${btn('id="pb"', "Pretend a personal best", false)}${btn('id="photo"', "Take a photo", false)}</fieldset>
<fieldset><legend>Time</legend>${btn('data-time="day"', "Day")}${btn('data-time="dusk"', "Dusk")}${btn('data-time="night"', "Night")}</fieldset>
<fieldset><legend>Page</legend>${btn('id="mute"', "Mute")}${btn('id="reduce"', "Reduce motion")}${btn('id="dark"', "Dark page")}</fieldset></div>
<div id="stage" tabindex="0" role="group" aria-roledescription="scene" aria-label="Field headquarters scene. Press a spot or a thing to send the gorilla there. Arrow keys move it one square. Enter uses what it faces." aria-describedby="say"><svg id="house" class="sx" role="img" aria-label="Field headquarters seen from above, with five rooms, a deck and a cellar" viewBox="${views[0].vb.join(" ")}"></svg><svg id="yard" class="sx" role="img" aria-label="Field headquarters from outside, with its yard" viewBox="${yard.vb.join(" ")}" style="display:none"></svg></div>
<p id="say" role="status" aria-live="polite"></p>
<script type="application/octet-stream" id="cfg">${zlib.gzipSync(Buffer.from(JSON.stringify(cfg)), { level: 9 }).toString("base64")}</script>
<script>${routeSrc}</script><script>${liveSrc}</script></main></body></html>`;
  return text;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const out = livePage(); fs.writeFileSync(path.join(here, "scene-hq.html"), out); console.log("scene-hq.html", Math.round(out.length / 1024), "KB"); }
