/* The board for design batch D21: node art/quarters/iso/outsides-21-board.mjs -> outsides-21-board.html and .png
   Castle keep, Observatory, Jungle ruin: five steps by day (light page) and by night (dark page), the top step in four
   views both ways, and the top step in the seasons. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { boardCss } from "../kit.mjs";
import { KINDS, scene as flatScene } from "../kinds.mjs";
import * as CA from "./outside-castle.mjs";
import * as OB from "./outside-observatory.mjs";
import * as RU from "./outside-ruin.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const K = 0.62;
const kindOf = (id) => KINDS.find((k) => k.id === id);
const sized = (r, k) => r.svg.replace(/width="(\d+)" height="(\d+)"/, (_, w, h) => `width="${Math.round(w * k)}" height="${Math.round(h * k)}"`);
const kinds = [["castle", CA], ["observatory", OB], ["ruin", RU]];
const draw = (M, st, view, dark, season = "summer") => M.render(st.build(view, { night: dark, season }), { view, S: 32 });
const rows = [];
for (const [id, M] of kinds) {
  const kind = kindOf(id);
  const col = (st, dark) => { const r = draw(M, st, 0, dark); return `<figure class="${dark ? "qd" : "ql"}"><div class="flat">${flatScene(kind, st.step, {})}</div><div class="art">${sized(r, K)}</div><figcaption>${st.name}, ${dark ? "night, dark page" : "day, light page"}<br>${r.elements} elements, ${r.bytes} bytes</figcaption></figure>`; };
  rows.push(`<section><h2>${M.NAME}: the five steps by day, view 0, light page (each under today's flat outside)</h2><div class="row">${M.STEPS.map((s) => col(s, false)).join("")}</div></section>`);
  rows.push(`<section><h2>${M.NAME}: the five steps by night, view 0, dark page</h2><div class="row">${M.STEPS.map((s) => col(s, true)).join("")}</div></section>`);
}
for (const [id, M] of kinds) {
  const top = M.STEPS[4];
  for (const dark of [false, true]) rows.push(`<section><h2>${M.NAME}, ${top.name}, the four views, ${dark ? "night, dark page" : "day, light page"}</h2><div class="row">${[0, 1, 2, 3].map((v) => { const r = draw(M, top, v, dark); return `<figure class="${dark ? "qd" : "ql"}"><div class="art">${sized(r, 0.7)}</div><figcaption>view ${v}: ${r.elements} elements, ${r.bytes} bytes</figcaption></figure>`; }).join("")}</div></section>`);
}
for (const [id, M] of kinds) {
  const top = M.STEPS[4];
  rows.push(`<section><h2>${M.NAME}, ${top.name}, in the seasons (summer, autumn, winter by day; winter by night)</h2><div class="row">${[["summer", false], ["autumn", false], ["winter", false], ["winter", true]].map(([s, dark]) => { const r = draw(M, top, 0, dark, s); return `<figure class="${dark ? "qd" : "ql"}"><div class="art">${sized(r, 0.7)}</div><figcaption>${s}${dark ? ", night" : ", day"}: ${r.elements} elements, ${r.bytes} bytes</figcaption></figure>`; }).join("")}</div></section>`);
}
for (const [id, M] of kinds) {
  rows.push(`<section><h2>${M.NAME}: the growth, the five steps side by side at one scale (light)</h2><div class="row strip">${M.STEPS.map((s) => `<figure class="ql"><div class="art">${sized(draw(M, s, 0, false), 0.5)}</div><figcaption>${s.step}. ${s.name}</figcaption></figure>`).join("")}</div></section>`);
}
{
  // the phone: the top step at the width it shows on a 390 px phone (358 px of picture), day on the light page and night on the dark page
  const fig = (M, dark) => { const top = M.STEPS[4], r = draw(M, top, 0, dark), w = +/width="(\d+)"/.exec(r.svg)[1]; return `<figure class="${dark ? "qd" : "ql"}"><div class="art">${sized(r, 358 / w)}</div><figcaption>${M.NAME}, ${dark ? "night" : "day"}, 358 px wide</figcaption></figure>`; };
  rows.push(`<section><h2>Phone size: each top step at the width it shows on a 390 px phone</h2><div class="row">${kinds.map(([, M]) => fig(M, false) + fig(M, true)).join("")}</div></section>`);
}
const html = `<!doctype html><meta charset="utf-8"><title>Quarters outsides, batch D21</title><style>
${boardCss()}
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#f4f2ee;color:#222;width:2600px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:14px;margin:18px 0 6px}
.row{display:flex;gap:10px;align-items:flex-end}
.strip{gap:4px}
figure{margin:0;padding:8px;border-radius:6px;background:var(--q-paper);color:var(--q-ink)}
figcaption{font-size:11px;margin-top:4px}
.flat svg{display:block;width:200px;height:auto;margin-bottom:6px}
.art svg{display:block}
</style><h1>Isometric quarters outsides, design batch D21: the Castle keep, the Observatory, the Jungle ruin (S = 32)</h1>${rows.join("")}`;
fs.writeFileSync(path.join(here, "outsides-21-board.html"), html);
const { chromium } = createRequire(import.meta.url)("playwright");
let b;
try { b = await chromium.launch(); } catch { b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }); }
const pg = await b.newPage({ viewport: { width: 2640, height: 900 }, deviceScaleFactor: 1.5 });
await pg.goto("file://" + path.join(here, "outsides-21-board.html"));
await pg.screenshot({ path: path.join(here, "outsides-21-board.png"), fullPage: true });
await b.close();
console.log("board written");
