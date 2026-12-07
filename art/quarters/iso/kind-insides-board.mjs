/* The board for WQ10 phase 2: node art/quarters/iso/kind-insides-board.mjs -> kind-insides-board.html and .png
   Each kind's wall and floor in the Hut-step room (view 0), light and dark, then small and in the other views. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { boardCss } from "../kit.mjs";
import { drawFinished } from "./finishes.mjs";
import { KIND_FINISHES, KINDS } from "./kind-insides.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
let UID = 0;
const room = (kind, view, S) => { const { wall, floor } = KIND_FINISHES[kind]; return drawFinished("hut", { view, S, wall, floor, pre: `k${++UID}x` }); };
const fig = (svg, label, dark) => `<figure class="${dark ? "qd" : "ql"}"><div class="art">${svg}</div><figcaption>${label}</figcaption></figure>`;
const rows = [];
rows.push(`<section><h2>A. The Hut-step room with each kind's wall and floor (view 0, S = 32)</h2><div class="row">${KINDS.map((k) => { const r = room(k, 0, 32); return `<div class="grp">${fig(r.svg, `${k}, light (${r.total} elements)`, false)}${fig(room(k, 0, 32).svg, `${k}, dark`, true)}</div>`; }).join("")}</div></section>`);
rows.push(`<section><h2>B. Small (S = 16), where a pattern would shimmer: light and dark</h2><div class="row">${KINDS.map((k) => `<div class="grp">${fig(room(k, 0, 16).svg, k, false)}${fig(room(k, 0, 16).svg, "", true)}</div>`).join("")}</div></section>`);
rows.push(`<section><h2>C. The other views (1, 2, 3), light</h2><div class="row">${KINDS.map((k) => `<div class="grp">${[1, 2, 3].map((v) => fig(room(k, v, 20).svg, `${k} ${v}`, false)).join("")}</div>`).join("")}</div></section>`);
const html = `<!doctype html><meta charset="utf-8"><title>Quarters, the inside of each kind</title><style>
${boardCss()}
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#f4f2ee;color:#222;width:2500px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:14px;margin:18px 0 6px}
.grp{display:flex;gap:6px;align-items:flex-end;margin-right:14px;margin-bottom:10px}.row{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}
figure{margin:0;padding:8px;border-radius:6px;background:var(--q-paper);color:var(--q-ink)}
figcaption{font-size:11px;margin-top:4px}.art svg{display:block}
</style><h1>Quarters, WQ10 phase 2: the inside of each of the thirteen kinds</h1>${rows.join("")}`;
fs.writeFileSync(path.join(here, "kind-insides-board.html"), html);
const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch().catch(() => chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" }));
const pg = await b.newPage({ viewport: { width: 2540, height: 900 }, deviceScaleFactor: 1.5 });
await pg.goto("file://" + path.join(here, "kind-insides-board.html"));
await pg.screenshot({ path: path.join(here, "kind-insides-board.png"), fullPage: true });
await b.close();
console.log("board written");
