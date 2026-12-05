/* The board for design batch D18: node art/quarters/iso/outsides-18-board.mjs -> outsides-18-board.html and .png */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { boardCss } from "../kit.mjs";
import { KINDS, scene as flatScene } from "../kinds.mjs";
import * as MT from "./outside-mountain.mjs";
import * as DS from "./outside-desert.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const K = 0.74, KS = 0.5;
const kindOf = (id) => KINDS.find((k) => k.id === id);
const sized = (r, k) => r.svg.replace(/width="(\d+)" height="(\d+)"/, (_, w, h) => `width="${Math.round(w * k)}" height="${Math.round(h * k)}"`);
const kinds = [["mountain", MT], ["desert", DS]];
const rows = [];
for (const [id, M] of kinds) {
  const kind = kindOf(id);
  const col = (st, dark) => {
    const r = M.render(st.build(0), { view: 0, S: 32 });
    return `<figure class="${dark ? "qd" : "ql"}"><div class="flat">${flatScene(kind, st.step, {})}</div><div class="art">${sized(r, K)}</div><figcaption>${st.name}, ${dark ? "dark" : "light"}<br>${r.elements} elements, ${r.bytes} bytes</figcaption></figure>`;
  };
  rows.push(`<section><h2>${M.NAME}: the five steps, view 0, light (each under today's flat outside)</h2><div class="row">${M.STEPS.map((s) => col(s, false)).join("")}</div></section>`);
  rows.push(`<section><h2>${M.NAME}: the five steps, view 0, dark</h2><div class="row">${M.STEPS.map((s) => col(s, true)).join("")}</div></section>`);
}
for (const [id, M] of kinds) {
  const top = M.STEPS[4];
  rows.push(`<section><h2>${M.NAME}, ${top.name}, the four views, light</h2><div class="row">${[0, 1, 2, 3].map((v) => { const r = M.render(top.build(v), { view: v, S: 32 }); return `<figure class="ql"><div class="art">${sized(r, 0.78)}</div><figcaption>view ${v}: ${r.elements} elements, ${r.bytes} bytes</figcaption></figure>`; }).join("")}</div></section>`);
}
for (const [id, M] of kinds) {
  rows.push(`<section><h2>${M.NAME}: the growth, the five steps side by side at one scale (light)</h2><div class="row strip">${M.STEPS.map((s) => `<figure class="ql"><div class="art">${sized(M.render(s.build(0), { view: 0, S: 32 }), KS)}</div><figcaption>${s.name}</figcaption></figure>`).join("")}</div></section>`);
}
const html = `<!doctype html><meta charset="utf-8"><title>Quarters outsides, batch D18</title><style>
${boardCss()}
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#f4f2ee;color:#222;width:2600px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:14px;margin:18px 0 6px}
.row{display:flex;gap:10px;align-items:flex-end}
.strip{gap:4px}
figure{margin:0;padding:8px;border-radius:6px;background:var(--q-paper);color:var(--q-ink)}
figcaption{font-size:11px;margin-top:4px}
.flat svg{display:block;width:200px;height:auto;margin-bottom:6px}
.art svg{display:block}
</style><h1>Isometric quarters outsides, design batch D18 (S = 32)</h1>${rows.join("")}`;
fs.writeFileSync(path.join(here, "outsides-18-board.html"), html);
const { chromium } = createRequire(import.meta.url)("playwright");
let b;
try { b = await chromium.launch(); } catch { b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }); }
const pg = await b.newPage({ viewport: { width: 2640, height: 900 }, deviceScaleFactor: 1.5 });
await pg.goto("file://" + path.join(here, "outsides-18-board.html"));
await pg.screenshot({ path: path.join(here, "outsides-18-board.png"), fullPage: true });
await b.close();
console.log("board written");
