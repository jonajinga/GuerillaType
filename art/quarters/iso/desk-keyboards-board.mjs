/* The board for design batch D15, keyboards on the desk: node art/quarters/iso/desk-keyboards-board.mjs
   writes desk-keyboards-board.html and desk-keyboards-board.png (Playwright, device scale factor 2, full page). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { boardCss } from "../kit.mjs";
import { FORM_IDS, FORM_NAMES, CW_ALL, COLORWAYS, CASES, CABLES, RESTS, MATS, ARTISANS, PROFILES, HOURS, PULSE, PULSE_PERIOD_S, unique, kbStyle } from "./desk-keyboards.mjs";
import { deskScene, cardScene, profileSide } from "./desk-keyboards-scene.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const tile = (r, def, mode, label, scale = 1) => `<figure class="${mode === "dark" ? "qd" : "ql"}" style="${kbStyle(def, mode)}"><div class="art" style="zoom:${scale}">${r.svg}</div><figcaption>${label}</figcaption></figure>`;
const base = { form: "60", case: { material: "graphite" }, keycaps: { colorway: "white" } };
const BASE_FORM = (f) => ({ form: f, case: { material: f === "typewriter" ? "graphite" : "silver" }, keycaps: { colorway: f === "typewriter" ? "retro" : "olive" } });
const card = (def, mode, S, label, view = 0) => tile(cardScene(def, { S, view, mode }), def, mode, label);
const desk = (def, mode, S, label, o = {}) => tile(deskScene(def, { S, mode, ...o }), def, mode, label);
const row = (cells) => `<div class="row">${cells.join("")}</div>`;
const sec = (h, p, body) => `<section><h2>${h}</h2><p>${p}</p>${body}</section>`;
const secs = [];

secs.push(sec("1. The seven forms on the redrawn desk", "The desk keeps its lamp; the computer stands at the back, centered behind the board with its screen toward the chair (its own small keyboard left off), and the board sits at the front, in the middle, a full one about half the desk's width; the typewriter needs no computer, so it stands alone. Four views, light page then dark page, at the room's scale with the keys as bold bands (S = 52).",
  FORM_IDS.map((f) => `<h3>${FORM_NAMES[f]}</h3>` + row([0, 1, 2, 3].flatMap((v) => ["light", "dark"].map((m) => desk(BASE_FORM(f), m, 52, `view ${v}, ${m}`, { view: v }))))).join("")));

secs.push(sec("2. Each form close, every key a cap", "View 0 and view 2 of each form, light and dark, at S = 200.",
  FORM_IDS.map((f) => `<h3>${FORM_NAMES[f]}</h3>` + row([[0, "light"], [0, "dark"], [2, "light"], [2, "dark"]].map(([v, m]) => card(BASE_FORM(f), m, 200, `view ${v}, ${m}`, v)))).join("")));

secs.push(sec("3. The parts, on one form (the 60 percent)", "Cases, colorways, profiles, artisan keys, cables, wrist rests and desk mats.",
  `<h3>Case materials</h3>` + row(Object.entries(CASES).map(([k, c]) => card({ ...base, case: { material: k }, keycaps: { colorway: k === "walnut" ? "retro" : "white" } }, "light", 170, c.name)))
  + `<h3>Case materials, dark page</h3>` + row(Object.entries(CASES).map(([k, c]) => card({ ...base, case: { material: k }, keycaps: { colorway: k === "walnut" ? "retro" : "white" } }, "dark", 170, c.name)))
  + `<h3>Colorways (ink and paper follows the page)</h3>` + row(CW_ALL.flatMap((k) => ["light", "dark"].map((m) => card({ form: "60", keycaps: { colorway: k } }, m, 150, `${COLORWAYS[k].name}, ${m}`))))
  + `<h3>Profiles, from above and from the side</h3>` + row(Object.entries(PROFILES).flatMap(([k, n]) => [card({ ...base, profile: k }, "light", 200, n), `<figure class="ql" style="${kbStyle(base, "light")}"><div class="art">${profileSide(k)}</div><figcaption>${n}, side</figcaption></figure>`]))
  + `<h3>Artisan keys on Escape</h3>` + row(Object.entries(ARTISANS).flatMap(([k, n]) => ["light", "dark"].map((m) => card({ ...base, keycaps: { colorway: k === "banana" ? "olive" : k === "coin" ? "navy" : k === "leaf" ? "matcha" : "olive" }, artisan: { shape: k } }, m, 380, `${n}, ${m}`))))
  + `<h3>Cables</h3>` + row([...Object.keys(CABLES).map((c) => ["coiled", c, true]), ["straight", "black", false], ["straight", "cream", false], ["straight", "teal", false]].map(([n, c, coil]) => card({ ...base, cable: { color: c, coil } }, "light", 130, `${n}, ${c}`)))
  + `<h3>Wrist rests</h3>` + row(Object.entries(RESTS).map(([k, r]) => card({ ...base, rest: { kind: k } }, "light", 190, `${r.name} wrist rest`)))
  + `<h3>Desk mats</h3>` + row(Object.entries(MATS).flatMap(([k, r]) => ["light", "dark"].map((m) => card({ ...base, mat: { kind: k } }, m, 150, `${r.name} mat, ${m}`))))));

const GL = { under: ["#3FE0C5", "#7A5CC8", "#F27AA8"], edge: "#8FF0DC" };
secs.push(sec("4. Lights: day and night", "By day nothing glows. By night the case's edge light and the underglow lay a soft pool on the desk in two or three colors.",
  row([["full", GL], ["60", { under: ["#F5A84A", "#E8503A"], edge: "#FFC27A" }], ["tkl", { under: ["#4A8CF0", "#3FE0C5"], edge: "#8FC4FF" }]].flatMap(([f, L]) => ["light", "dark"].map((m) => desk({ ...BASE_FORM(f), case: { material: "graphite" }, keycaps: { colorway: "white" }, lights: L }, m, 110, `${FORM_NAMES[f]}, ${m === "dark" ? "night" : "day"}`))))));

const hours = Object.entries(HOURS).flatMap(([k, h]) => ["light", "dark"].map((m) => desk({ ...unique.hours, lights: { under: h.under, edge: h.edge, day: true } }, m, 100, `${unique.hours.name}: ${h.name}, ${m}`)));
const car = [0, 1, 2].flatMap((i) => { const b = [{ carriage: 0.1 }, { carriage: 1 }, { carriage: 0.45, lever: 1, ring: true, enterDown: true }][i]; return ["light", "dark"].map((m) => card({ ...unique.carriage, build: b }, m, 260, `${unique.carriage.name}, frame ${i + 1}${i === 2 ? " (return, the bell rings)" : ""}, ${m}`)); });
const rad = PULSE.flatMap((p, i) => ["light", "dark"].map((m) => desk({ ...unique.radio, lights: { under: ["#4A8CF0", "#3FE0C5"], edge: "#8FC4FF", scale: p.s, alpha: p.a }, mode: m }, m, 100, `${unique.radio.name}, frame ${i + 1}, ${m}`, { radio: true })));
secs.push(sec("5. Three Unique keyboards, each with something alive in it", `Daylight keyboard: dawn, day, dusk, night. Carriage typewriter: three frames (the carriage at the start, at the end of the line, returning with the lever out; on Enter the bell rings and the key sits low). Radio glow keyboard: three frames of a slow pulse, one pulse every ${PULSE_PERIOD_S} seconds, never more than one a second. Each still reads alone.`,
  `<h3>${unique.hours.name}</h3>` + row(hours) + `<h3>${unique.carriage.name}</h3>` + row(car) + `<h3>${unique.radio.name}</h3>` + row(rad)));

secs.push(sec("6. Phone-size reads", "The desk at about 100 px wide (S = 18) and 160 px wide (S = 28), shown at their real size, light and dark.",
  row(FORM_IDS.flatMap((f) => [[18, "light"], [28, "light"], [28, "dark"]].map(([S, m]) => desk(BASE_FORM(f), m, S, `${f} S${S} ${m}`))))));

secs.push(sec("7. Scale: the gorilla seated at the desk, typing", "The gorilla (the avatar body, ink and paper following the page) on the room's stool, fingertips on the keys, in the two views that show its face.",
  row(["60", "tkl", "full", "typewriter"].flatMap((f) => [[0, "light"], [3, "dark"]].map(([v, m]) => desk(BASE_FORM(f), m, 80, `${FORM_NAMES[f]}, view ${v}, ${m}`, { view: v, gorilla: true }))))));

const html = `<!doctype html><meta charset="utf-8"><title>Isometric quarters, batch D15, keyboards on the desk</title><style>
${boardCss()}
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#f4f2ee;color:#222;width:2160px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:16px;margin:26px 0 2px;border-top:1px solid #bbb;padding-top:10px}h3{font-size:13px;margin:12px 0 4px}
p{margin:2px 0 6px;max-width:1100px}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}
figure{margin:0;padding:6px;border-radius:6px;background:var(--q-paper);color:var(--q-ink)}
figcaption{font-size:10.5px;margin-top:3px;max-width:230px}
.art svg{display:block}
</style><h1>Isometric quarters, design batch D15: keyboards on the desk</h1>${secs.join("")}`;
fs.writeFileSync(path.join(here, "desk-keyboards-board.html"), html);
const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const pg = await b.newPage({ viewport: { width: 2200, height: 900 }, deviceScaleFactor: 2 });
await pg.goto("file://" + path.join(here, "desk-keyboards-board.html"));
await pg.screenshot({ path: path.join(here, "desk-keyboards-board.png"), fullPage: true });
await b.close();
console.log("desk keyboards board written");
