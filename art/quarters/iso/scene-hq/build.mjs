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
import { planView } from "./plan.mjs";
import { buildOutside, paintOutside } from "./outside-hq.mjs";
import { ROOMS, DOORS, ROOM_IDS, ROOM_INFO } from "./hq-lib.mjs";
import { basePoses, dogSet, SLEEP } from "./figures-hq.mjs";
import { BODY } from "./hq-lib.mjs";
import { P } from "../kit.mjs";
import { SWITCH_NAMES } from "./house.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, "stills");
fs.mkdirSync(OUT, { recursive: true });
const write = (name, s) => { fs.writeFileSync(path.join(OUT, name), s); return name; };
export const ON = { day: [], dusk: ["main", "hall"], night: ["main", "bunk", "study", "hall"] };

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
  return out;
}
export const built = {};
const t0 = Date.now();
for (const v of VIEWS) {
  const h = buildHouse({ view: v, S, pre: "h" });
  const sp = sprites(h);
  const p = paintHouse(h, { sprites: sp.list });
  built[v] = { h, p, sp };
}
export const drawMs = Date.now() - t0;
const OUTS = 30, yard = paintOutside(buildOutside({ S: OUTS, season: "summer", pre: "o" }));
export { yard };
const PORCH = ".sx:not(.s-porch) .on-porch,.sx.s-porch .off-porch{display:none}";
if (process.argv[1] === fileURLToPath(import.meta.url) || process.env.HQ_STILLS) {
  for (const v of VIEWS) for (const m of ["light", "dark"]) for (const t of ["day", "dusk", "night"]) write(`inside-v${v}-${m}-${t}.svg`, svgDoc(built[v].p.body, built[v].p.vb, { mode: m, time: t, on: ON[t] }));
  for (const m of ["light", "dark"]) for (const t of ["day", "dusk", "night"]) write(`outside-${m}-${t}.svg`, svgDoc(yard.body, yard.vb, { mode: m, time: t, on: t === "day" ? [] : ["porch", ...ON[t]], extra: PORCH }));
  for (const v of VIEWS) console.log(`view ${v}: ${built[v].p.elements} elements`);
  console.log("built in", drawMs, "ms");
}

/* ---- the live page ---- */
export function livePage() {
  const stripExport = (s) => s.replace(/^export \{[^}]*\};?$/m, "");
  const routeSrc = stripExport(fs.readFileSync(path.join(here, "route.mjs"), "utf8"));
  const liveSrc = fs.readFileSync(path.join(here, "live.js"), "utf8");
  const views = {};
  for (const v of VIEWS) views[v] = { vb: built[v].p.vb, body: built[v].p.body, plan: planView(built[v].h, S), frames: roomFrames(v, built[v].p.vb) };
  const cfg = { yardBody: yard.body, S, roomIds: ROOM_IDS, rooms: ROOMS, doors: DOORS, body: BODY, lie: SLEEP === "lie", poses: basePoses(S), dogs: dogSet(S), on: ON, views };
  const all = Object.values(views).map((x) => x.body).join("") + yard.body;
  const css = [];
  for (const m of ["light", "dark"]) for (const t of ["day", "dusk", "night"]) { const k = tokens(m, t), names = usedNames(all + "var(--sx-mark-ink)").filter((n) => k[n] != null); css.push(`.sx.m-${m}.t-${t}{${cssDecl(k, names)}}`); }
  const btn = (attrs, label) => `<button type="button" ${attrs} aria-pressed="false">${label}</button>`;
  const rooms = ROOM_IDS.map((r) => btn(`data-room="${r}"`, ROOM_INFO[r].name)).join("") + btn('data-room="door"', "Front door");
  const sws = SWITCH_IDS.map((r) => btn(`data-sw="${r}"`, SWITCH_NAMES[r])).join("");
  const text = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Field headquarters, a working scene</title><style>
:root{--pg:#f3ecdf;--ink:#2a2118;--line:#8a7a62;--btn:#fffaf0;--on:#2a2118;--onink:#fffaf0}body.dark{--pg:#16130f;--ink:#efe6d6;--line:#6d604d;--btn:#241f18;--on:#efe6d6;--onink:#16130f}
body{margin:0;background:var(--pg);color:var(--ink);font:16px/1.45 system-ui,sans-serif}main{max-width:1180px;margin:0 auto;padding:16px}h1{font-size:1.4rem;margin:.2em 0}p{max-width:62ch}
fieldset{border:1px solid var(--line);border-radius:8px;margin:8px 0;padding:6px 10px;display:inline-block;vertical-align:top}legend{padding:0 6px;font-size:.85rem}
button{font:inherit;color:var(--ink);background:var(--btn);border:1px solid var(--line);border-radius:6px;padding:6px 10px;margin:2px;cursor:pointer;min-height:36px}button[aria-pressed=true]{background:var(--on);color:var(--onink)}button:focus-visible{outline:3px solid #2b7fff;outline-offset:2px}
#stage{position:relative;border:1px solid var(--line);border-radius:8px;overflow:hidden}#stage svg{display:block;width:100%;height:auto}.ghost{position:absolute;left:0;top:0;pointer-events:none}
${css.join("")}${STATE_CSS}${FOCUS_CSS}${PORCH}
</style></head><body><main><h1>Field headquarters</h1><p>The whole house, all five rooms. Pick a room and the gorilla walks there on all fours, with the dog a little behind. The switches are worked by the gorilla, so press one and watch. Sound starts only after a press.</p>
<div role="group" aria-label="Where"><fieldset><legend>Where</legend>${btn('data-where="house"', "Inside")}${btn('data-where="yard"', "Outside")}</fieldset></div>
<div id="houseCtl"><fieldset><legend>View, <span id="vlabel">View 1 of 4</span></legend>${[0, 1, 2, 3].map((v) => btn(`data-view="${v}"`, ["Front right", "Front left", "Back left", "Back right"][v])).join("")}</fieldset>
<fieldset><legend>Rooms</legend>${rooms}</fieldset><fieldset><legend>Lights</legend>${sws}</fieldset>
<fieldset><legend>Focus</legend>${btn('data-focus="one"', "Show one room")}${btn('data-focus="all"', "Show the whole house")}</fieldset></div>
<fieldset><legend>Time</legend>${btn('data-time="day"', "Day")}${btn('data-time="dusk"', "Dusk")}${btn('data-time="night"', "Night")}</fieldset>
<fieldset><legend>Page</legend>${btn('id="mute"', "Mute")}${btn('id="reduce"', "Reduce motion")}${btn('id="dark"', "Dark page")}</fieldset>
<div id="stage"><svg id="house" class="sx" role="img" aria-label="Field headquarters seen from above, with five rooms" viewBox="${views[0].vb.join(" ")}"></svg><svg id="yard" class="sx" role="img" aria-label="Field headquarters from outside, with its yard" viewBox="${yard.vb.join(" ")}" style="display:none"></svg></div>
<script type="application/octet-stream" id="cfg">${zlib.gzipSync(Buffer.from(JSON.stringify(cfg)), { level: 9 }).toString("base64")}</script>
<script>${routeSrc}</script><script>${liveSrc}</script></main></body></html>`;
  return text;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const out = livePage(); fs.writeFileSync(path.join(here, "scene-hq.html"), out); console.log("scene-hq.html", Math.round(out.length / 1024), "KB"); }
