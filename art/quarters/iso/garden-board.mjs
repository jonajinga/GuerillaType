/* The board for design batch D24, the garden: node art/quarters/iso/garden-board.mjs -> garden-board.html and .png (Playwright).
   Every crop through the seven growth stages, the plot, rest and return, watered and dry soil, the four seasons by day and by
   night on both pages, four views, a scale row with the gorilla, and phone-size reads (blurred and gray). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { boardCss } from "../kit.mjs";
import { buildGarden, renderGarden, STAGES, CROPS, BEDS, SEASONS, SEASON_SHOWS } from "./garden.mjs";
import { gorilla, POSES } from "./scene/figures.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const sized = (svg, k) => svg.replace(/width="(\d+)" height="(\d+)"/, (_, w, h) => `width="${Math.round(w * k)}" height="${Math.round(h * k)}"`);
const fig = (cls, svg, cap, extra = "") => `<figure class="${cls}${extra}">${svg}<figcaption>${cap}</figcaption></figure>`;
const D = (o, view = 0, S = 28) => renderGarden(buildGarden(o), view, S);
const cell = (o, cap, { dark = false, view = 0, S = 28, k = 1, cls = "" } = {}) => { const r = D({ ...o, night: dark && o.night !== false ? o.night ?? false : false }, view, S); return fig((dark ? "qd" : "ql") + " " + cls, sized(r.svg, k), `${cap} <span>${r.bytes} B</span>`); };
const sec = (t, body) => `<section><h2>${t}</h2>${body}</section>`;

/* 1. crops through the stages */
const s1 = CROPS.map((c) => sec(`${c.name}: ${c.line} The seven growth stages, the garden bed, watered, view 0, light page`, `<div class="row">${STAGES.map((s, i) => cell({ crop: c.id, stage: i }, `${i}. ${s.name}`, { S: 76 })).join("")}</div>`)).join("");

/* 2. the plot, mixed, through the stages (light) and the top stage by night (dark) */
const s2 = sec("The plot bed (4 by 2): tomatoes, sunflowers, herbs, strawberries and pumpkins together, the seven stages", `<div class="row">${STAGES.map((s, i) => cell({ bed: "plot", stage: i }, `${i}. ${s.name}`, { S: 40 })).join("")}</div><div class="row">${STAGES.map((s, i) => cell({ bed: "plot", stage: i, night: true }, `${s.name}, night`, { S: 40, dark: true })).join("")}</div>`);

/* 3. rest and return, watered and dry */
const st = (o, cap, dark) => cell({ ...o }, cap, { S: o.bed === "plot" ? 50 : 84, dark });
const s3 = sec("Away and back: the bed at rest (mulched under straw, hardy green tips, a cloth tunnel over the back half: tucked in, never dead or wilted), the return (the cloth rolled aside, plants up again, pale new tips, dew) and the stage it left", `
<div class="row">${[["bed", "tomato"], ["bed", "sunflower"], ["bed", "pumpkin"], ["plot", "mixed"]].map(([bed, crop]) => st({ bed, crop, state: "rest" }, `${BEDS[bed].name}, rest`)).join("")}</div>
<div class="row">${[["bed", "tomato"], ["bed", "sunflower"], ["bed", "pumpkin"], ["plot", "mixed"]].map(([bed, crop]) => st({ bed, crop, state: "return" }, `${BEDS[bed].name}, return`)).join("")}</div>
<div class="row">${[["bed", "tomato"], ["bed", "sunflower"], ["bed", "pumpkin"], ["plot", "mixed"]].map(([bed, crop]) => st({ bed, crop, state: "rest" }, `${BEDS[bed].name}, rest, night`, true)).join("")}</div>`);
const st2 = (o, cap) => cell(o, cap, { S: o.bed === "plot" ? 40 : 66 });
const s3b = sec("Watered and dry soil (the dry soil is pale and cracked, the watered soil dark with a wet sheen), every crop, full growth", `<div class="row">${CROPS.map((c) => st2({ crop: c.id, stage: 4, wet: true }, `${c.name}, watered`)).join("")}</div><div class="row">${CROPS.map((c) => st2({ crop: c.id, stage: 4, wet: false }, `${c.name}, dry`)).join("")}</div><div class="row">${CROPS.map((c) => st2({ bed: "plot", crop: c.id, stage: 5, wet: false }, `plot, ${c.name}, dry`)).join("")}</div>`);

/* 4. seasons, day and night, both pages */
const seasonRow = (bed, dark) => `<div class="row">${SEASONS.map((s) => { const sh = SEASON_SHOWS[s]; return cell({ bed, season: s, state: sh.state, stage: sh.stage, night: dark }, `${s}${dark ? ", night, dark page" : ", day, light page"}`, { S: bed === "plot" ? 50 : 84, dark }); }).join("")}</div>`;
const s4 = sec("The four seasons: spring shoots, summer full, autumn harvest colors, winter under straw and snow with the green tips still showing", `${seasonRow("plot", false)}${seasonRow("plot", true)}${seasonRow("bed", false)}${seasonRow("bed", true)}`);

/* 5. four views */
const s5 = sec("Four views (the plants mirror in views 1 and 3, the light stays upper left)", `<div class="row">${[0, 1, 2, 3].map((v) => cell({ crop: "sunflower", stage: 5 }, `sunflowers, view ${v}`, { S: 52, view: v })).join("")}${[0, 1, 2, 3].map((v) => cell({ bed: "plot", stage: 6 }, `plot harvest, view ${v}`, { S: 30, view: v, dark: v > 1 })).join("")}</div>`);

/* 6. the scale row: the gorilla, 1.4 squares tall, beside a bed and the plot */
const K_MARK = 284, GSTY = "--ink-c:#1d1b18;--paper-c:#f6f3ec;--band-c:#1f8585";
function withGorilla(o, S, view = 0) {
  const sc = buildGarden(o), r = renderGarden(sc, view, S), [gx, gy] = r.pj(0.34, sc.D - 0.2, 0), f = S / K_MARK, hip = POSES.idle.hip;
  const g = `<g style="${GSTY}"><g transform="translate(${gx.toFixed(1)} ${gy.toFixed(1)}) scale(${f.toFixed(4)}) translate(${-hip[0]} -450)">${gorilla(POSES.idle, "plain")}</g></g>`;
  const line = [0.5, 1.0].map((z) => { const a = r.pj(0, sc.D, z), b = r.pj(sc.W, sc.D, z); return ""; }).join("");
  const m = r.svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/), [vx, vy, vw, vh] = m.slice(1).map(Number), top = gy - 1.55 * S, x0 = Math.min(vx, gx - 0.5 * S), y0 = Math.min(vy, top), x1 = Math.max(vx + vw, gx + 0.5 * S), y1 = Math.max(vy + vh, gy + 6);
  return r.svg.replace(/viewBox="[^"]*" width="\d+" height="\d+"/, `viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${(x1 - x0).toFixed(1)} ${(y1 - y0).toFixed(1)}" width="${Math.round(x1 - x0)}" height="${Math.round(y1 - y0)}"`).replace(/<\/svg>$/, `${g}${line}</svg>`);
}
const s6 = sec("Scale: the gorilla stands 1.4 squares tall beside each bed (a sunflower stands 1.1, a tomato vine 0.8, a pumpkin 0.3)", `<div class="row">${[[{ crop: "sunflower", stage: 5 }, "sunflowers"], [{ crop: "tomato", stage: 6 }, "tomatoes"], [{ crop: "pumpkin", stage: 6 }, "pumpkins"], [{ crop: "herbs", stage: 6 }, "herbs"], [{ bed: "plot", stage: 5 }, "the plot"]].map(([o, n]) => fig("ql", withGorilla(o, 58), n)).join("")}${fig("qd", withGorilla({ bed: "plot", stage: 6, night: true }, 40), "the plot at night")}</div>`);

/* 7. phone size, blurred and gray: the shape and the light must read */
const tiny = (o, cap) => { const r = D(o, 0, 12); return `<figure class="ql ph">${r.svg}<figcaption>${cap}</figcaption></figure>`; };
const s7 = sec("Phone size (S = 12, blurred and in gray): every stage of two crops, the rest, the return", `<div class="row">${["sunflower", "pumpkin"].map((c) => STAGES.map((s, i) => tiny({ crop: c, stage: i }, `${c} ${i}`)).join("")).join("")}${tiny({ crop: "tomato", state: "rest" }, "rest")}${tiny({ crop: "tomato", state: "return" }, "return")}${tiny({ bed: "plot", season: "winter" }, "winter")}</div>`);

const html = `<!doctype html><meta charset="utf-8"><title>Quarters garden, batch D24</title><style>
${boardCss()}
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#d9d6cf;color:#222;width:2500px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:14px;margin:18px 0 6px;max-width:2300px}
.row{display:flex;gap:6px;align-items:flex-end;margin-bottom:6px}
figure{margin:0;padding:6px;border-radius:6px;background:var(--q-paper);color:var(--q-ink)}
figcaption{font-size:11px;margin-top:4px}figcaption span{opacity:.55}
svg{display:block}
.ph{padding:4px}.ph svg{filter:grayscale(1) blur(.6px)}.ph figcaption{font-size:9px}
</style><h1>Isometric quarters garden, design batch D24: five crops, seven stages, rest and return, soil, seasons, day and night</h1>${s1}${s2}${s3}${s3b}${s4}${s5}${s6}${s7}`;
fs.writeFileSync(path.join(here, "garden-board.html"), html);
const { chromium } = createRequire(import.meta.url)("playwright");
let b;
try { b = await chromium.launch(); } catch { b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }); }
const pg = await b.newPage({ viewport: { width: 2540, height: 900 }, deviceScaleFactor: 1 });
await pg.goto("file://" + path.join(here, "garden-board.html"));
await pg.screenshot({ path: path.join(here, "garden-board.png"), fullPage: true });
await b.close();
console.log("board written");
