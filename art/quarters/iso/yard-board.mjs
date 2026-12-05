/* The board for design batch D26, the outside's finishes and the yard's things: node art/quarters/iso/yard-board.mjs
   -> yard-board.html and .png (Playwright). Part 1: the cottage in every wall, roof, trim and door color on both pages, the porch
   lights by day and night, and a grid of combinations. Part 2: the yard's things in three grades with both frames of each Unique
   thing, four turns, four views, day and night, three seasons, the gorilla for scale, phone size, and the table of names. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { boardCss } from "../kit.mjs";
import { WALLS, ROOFS, TRIMS, DOORS, PORCH_LIGHTS, buildHouse, renderHouse } from "./outside-finishes.mjs";
import { YARD, yardScene, renderYard, byId } from "./yard-things.mjs";
import { gorilla, POSES } from "./scene/figures.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const fig = (cls, svg, cap) => `<figure class="${cls}">${svg}<figcaption>${cap}</figcaption></figure>`;
const sec = (t, body) => `<section><h2>${t}</h2>${body}</section>`;
const H = (o, view = 0, S = 20) => renderHouse(buildHouse(o), view, S);
const house = (o, cap, { dark = false, view = 0, S = 20 } = {}) => fig(dark ? "qd" : "ql", H(o, view, S).svg, cap);
const both = (o, cap, S) => house(o, cap + ", light page", { S }) + house(o, cap + ", dark page", { S, dark: true });

/* 1. the walls and the roofs on both pages */
const p1 = sec("Wall finishes (seven), each on the light page and the dark page, the cottage with a pale trim and a red door", `<div class="row">${WALLS.map((w) => house({ wall: w.id }, `${w.name}`, { S: 22 })).join("")}</div><div class="row">${WALLS.map((w) => house({ wall: w.id }, `${w.name}, dark`, { S: 22, dark: true })).join("")}</div>`);
const p2 = sec("Roof finishes (six), both pages", `<div class="row">${ROOFS.map((r) => house({ roof: r.id }, `${r.name}`, { S: 26 })).join("")}</div><div class="row">${ROOFS.map((r) => house({ roof: r.id }, `${r.name}, dark`, { S: 26, dark: true })).join("")}</div>`);
const p3 = sec("Trim colors (eight): window frames, corner boards, door frame and fascia, both pages", `<div class="row">${TRIMS.map((t) => house({ trim: t.id }, t.name, { S: 24 })).join("")}</div><div class="row">${TRIMS.map((t) => house({ trim: t.id }, t.name + ", dark", { S: 24, dark: true })).join("")}</div>`);
const p4 = sec("Door colors (eight), both pages", `<div class="row">${DOORS.map((t) => house({ door: t.id, trim: "cream" }, t.name, { S: 24 })).join("")}</div><div class="row">${DOORS.map((t) => house({ door: t.id, trim: "cream" }, t.name + ", dark", { S: 24, dark: true })).join("")}</div>`);

/* 2. porch lights: whole house and a close view of the door, day (light page) and night (dark page) */
function closeUp(o, S, view = 0) {
  const sc = buildHouse(o), r = renderHouse(sc, view, S), [x, y] = r.pj(sc.places.door.x - 0.1, sc.places.door.y, 0.55), w = 4.2 * S, h = 3.2 * S;
  return r.svg.replace(/viewBox="[^"]*" width="\d+" height="\d+"/, `viewBox="${(x - w / 2).toFixed(1)} ${(y - h / 2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" width="${Math.round(w)}" height="${Math.round(h)}"`);
}
const p5 = sec("Porch lights (three): off by day, lit by night with a warm pool on the porch, whole house and close up", PORCH_LIGHTS.map((p) => `<div class="row">${house({ light: p.id }, `${p.name}, day`, { S: 26 })}${house({ light: p.id, night: true }, `${p.name}, night`, { S: 26, dark: true })}${fig("ql", closeUp({ light: p.id }, 70), `${p.name}: ${p.line}`)}${fig("qd", closeUp({ light: p.id, night: true }, 70), `${p.name}, lit`)}</div>`).join(""));

/* 3. a grid of combinations */
const COMBOS = [
  { wall: "plank", roof: "shingle", trim: "cream", door: "red", light: "lantern" }, { wall: "brick", roof: "slate", trim: "white", door: "green", light: "sconce" },
  { wall: "stucco", roof: "tile", trim: "blue", door: "yellow", light: "globe" }, { wall: "log", roof: "thatch", trim: "charcoal", door: "orange", light: "lantern" },
  { wall: "stone", roof: "slate", trim: "gold", door: "black", light: "sconce" }, { wall: "batten", roof: "tin", trim: "pine", door: "rose", light: "globe" },
  { wall: "shingle", roof: "sod", trim: "olive", door: "teal", light: "lantern" }, { wall: "plank", roof: "tile", trim: "red", door: "blue", light: "globe" },
];
const ids = (l) => new Set(l.map((x) => x.id));
const combos = COMBOS.map((c) => ({ ...c, wall: ids(WALLS).has(c.wall) ? c.wall : WALLS[0].id, roof: ids(ROOFS).has(c.roof) ? c.roof : ROOFS[0].id }));
const p6 = sec("Combinations on one cottage, day on the light page and night on the dark page", `<div class="row">${combos.slice(0, 4).map((c) => house(c, `${c.wall}, ${c.roof}, ${c.trim}, ${c.door}`, { S: 24 })).join("")}</div><div class="row">${combos.slice(0, 4).map((c) => house({ ...c, night: true }, `${c.light} light, night`, { S: 24, dark: true })).join("")}</div><div class="row">${combos.slice(4).map((c) => house(c, `${c.wall}, ${c.roof}, ${c.trim}, ${c.door}`, { S: 24, view: 1 })).join("")}</div><div class="row">${combos.slice(4).map((c) => house({ ...c, night: true }, `${c.light} light, night, view 3`, { S: 24, dark: true, view: 3 })).join("")}</div>`);
const p6b = sec("Four views of one cottage (the finishes lie on the faces in every view)", `<div class="row">${[0, 1, 2, 3].map((v) => house(combos[1], `view ${v}`, { S: 26, view: v })).join("")}${[0, 1, 2, 3].map((v) => house({ ...combos[2], night: true }, `view ${v}, night`, { S: 26, view: v, dark: true })).join("")}</div>`);

/* 4. the yard's things */
const Y = (t, o = {}, view = 0, S = 34) => renderYard(yardScene([t], o), view, S);
const thing = (t, cap, { dark = false, night = false, fr = 0, r = 0, view = 0, S = 34 } = {}) => fig(dark ? "qd" : "ql", Y(t, { night, frame: fr, r }, view, S).svg, cap);
const SZ = (t) => (t.cols * t.rows > 3 ? 40 : t.cols * t.rows > 1 ? 50 : 66);
const GR = { standard: "Standard", rare: "Rare", unique: "Unique" };
const catalog = (g) => sec(`${GR[g]} things${g === "unique" ? ": each drawn as two frames (a still frame reads alone; with reduced motion only the first shows)" : ""}`, `<div class="row wrap">${YARD.filter((t) => t.grade === g).map((t) => thing(t, `${t.name}${t.cols * t.rows > 1 ? ` (${t.cols} by ${t.rows})` : ""}`, { S: SZ(t) }) + (t.frames > 1 ? thing(t, `${t.name}, frame 2`, { fr: 1, S: SZ(t) }) : "")).join("")}</div>`);
const nightRow = (list, dark) => `<div class="row wrap">${list.map((id) => { const t = byId(id); return thing(t, `${t.name}, ${dark ? "night, dark page" : "day, light page"}`, { night: dark, dark, S: SZ(t) }) + (t.frames > 1 ? thing(t, `${t.name}, frame 2`, { night: dark, dark, fr: 1, S: SZ(t) }) : ""); }).join("")}</div>`;
const LIT = ["lamp", "lamp-rare", "fence-rare", "firepit-unique", "flagpole-unique", "mailbox-unique"];
const p7 = sec("Day and night: the lit things (a lantern lights and throws a warm pool; the fire pit glows)", nightRow(LIT, false) + nightRow(LIT, true));
const p8 = sec("Four turns of a thing on the grid (a thing turns a quarter at a time; light stays upper left)", ["bench", "picnic", "fence", "mailbox-unique"].map((id) => `<div class="row">${[0, 1, 2, 3].map((r) => thing(byId(id), `${byId(id).name}, turn ${r}`, { r, S: 34 })).join("")}</div>`).join(""));
const p9 = sec("Four views (the camera turns round the yard)", ["firepit-unique", "fountain-unique", "telescope-unique", "birdbath-rare"].map((id) => `<div class="row">${[0, 1, 2, 3].map((v) => thing(byId(id), `${byId(id).name}, view ${v}`, { view: v, S: 40, dark: v === 3 })).join("")}</div>`).join(""));
const p10 = sec("Seasons (the yard follows the weather around it): summer, autumn, winter", `<div class="row">${["summer", "autumn", "winter"].flatMap((s) => ["bench-rare", "firepit-unique", "birdbath"].map((id) => fig("ql", Y(byId(id), { season: s }, 0, 34).svg, `${byId(id).name}, ${s}`))).join("")}</div>`);

/* 5. scale: the gorilla, 1.4 floor squares tall, beside things (a floor square is 0.9 of the yard's cell wide) */
const K_MARK = 284, GSTY = "--ink-c:#1d1b18;--paper-c:#f6f3ec;--band-c:#1f8585";
function withGorilla(t, S, o = {}) {
  const sc = yardScene([t], o), r = renderYard(sc, 0, S), [gx, gy] = r.pj(sc.W - 0.45, sc.D - 0.4, 0), f = S / K_MARK, hip = POSES.idle.hip;
  const g = `<g style="${GSTY}"><g transform="translate(${gx.toFixed(1)} ${gy.toFixed(1)}) scale(${f.toFixed(4)}) translate(${-hip[0]} -450)">${gorilla(POSES.idle, "plain")}</g></g>`;
  const m = r.svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/), [vx, vy, vw, vh] = m.slice(1).map(Number), x0 = Math.min(vx, gx - 0.5 * S), y0 = Math.min(vy, gy - 1.55 * S), x1 = Math.max(vx + vw, gx + 0.5 * S), y1 = Math.max(vy + vh, gy + 6);
  return r.svg.replace(/viewBox="[^"]*" width="\d+" height="\d+"/, `viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${(x1 - x0).toFixed(1)} ${(y1 - y0).toFixed(1)}" width="${Math.round(x1 - x0)}" height="${Math.round(y1 - y0)}"`).replace(/<\/svg>$/, `${g}</svg>`);
}
const p11 = sec("Scale: the gorilla stands 1.4 squares tall beside a bench, a fire pit, a fence and a flag pole, a telescope and a swing", `<div class="row">${["bench", "firepit-unique", "fence", "flagpole", "telescope-unique", "swing", "hammock"].map((id) => fig("ql", withGorilla(byId(id), 52), byId(id).name)).join("")}${fig("qd", withGorilla(byId("lamp-rare"), 52, { night: true }), "Brass lantern post, night")}</div>`);
const tiny = (id, view = 0) => `<figure class="ql ph">${Y(byId(id), {}, view, 14).svg}<figcaption>${byId(id).name}</figcaption></figure>`;
const tinyH = (o) => `<figure class="ql ph">${H(o, 0, 9).svg}<figcaption>${o.wall || o.roof || o.door || o.trim}</figcaption></figure>`;
const p12 = sec("Phone size (blurred and in gray): every Standard thing, then the cottage in each wall, roof and door", `<div class="row wrap">${YARD.filter((t) => t.grade === "standard").map((t) => tiny(t.id)).join("")}${YARD.filter((t) => t.grade === "unique").map((t) => tiny(t.id)).join("")}</div><div class="row wrap">${WALLS.map((w) => tinyH({ wall: w.id })).join("")}${ROOFS.map((r) => tinyH({ roof: r.id })).join("")}${DOORS.map((d) => tinyH({ door: d.id })).join("")}</div>`);
const table = sec("The data table: grade, name, cells, frames and the one line", `<table><tr><th>grade</th><th>name</th><th>cells</th><th>frames</th><th>line</th><th>motion or light</th></tr>${YARD.map((t) => `<tr><td>${t.grade}</td><td>${t.name}</td><td>${t.cols} by ${t.rows}</td><td>${t.frames}</td><td>${t.line}</td><td>${[t.motion, t.light ? "lights at night" : ""].filter(Boolean).join("; ")}</td></tr>`).join("")}</table>`);

const html = `<!doctype html><meta charset="utf-8"><title>Quarters outside and yard, batch D26</title><style>
${boardCss()}
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#d9d6cf;color:#222;width:2500px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:14px;margin:18px 0 6px;max-width:2300px}
.row{display:flex;gap:6px;align-items:flex-end;margin-bottom:6px}.wrap{flex-wrap:wrap}
figure{margin:0;padding:6px;border-radius:6px;background:var(--q-paper);color:var(--q-ink)}
figcaption{font-size:11px;margin-top:4px;max-width:340px}
svg{display:block}
.ph{padding:4px}.ph svg{filter:grayscale(1) blur(.6px)}.ph figcaption{font-size:9px}
table{border-collapse:collapse;font-size:12px;background:#f4f1ea}td,th{border:1px solid #bbb;padding:3px 8px;text-align:left}
</style><h1>Isometric quarters, design batch D26: the cottage's finishes and the yard's things</h1>${p1}${p2}${p3}${p4}${p5}${p6}${p6b}${catalog("standard")}${catalog("rare")}${catalog("unique")}${p7}${p8}${p9}${p10}${p11}${p12}${table}`;
fs.writeFileSync(path.join(here, "yard-board.html"), html);
const { chromium } = createRequire(import.meta.url)("playwright");
let b;
try { b = await chromium.launch(); } catch { b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }); }
const pg = await b.newPage({ viewport: { width: 2540, height: 900 }, deviceScaleFactor: 1 });
await pg.goto("file://" + path.join(here, "yard-board.html"));
await pg.screenshot({ path: path.join(here, "yard-board.png"), fullPage: true });
await b.close();
console.log("board written");
