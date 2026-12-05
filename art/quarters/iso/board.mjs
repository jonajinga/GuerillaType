/* The board for design batch D1: node art/quarters/iso/board.mjs -> board.html and board.png */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { boardCss } from "../kit.mjs";
import { STEPS, drawRoom } from "./room.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const cell = (r, label, dark) => `<figure class="${dark ? "qd" : "ql"}"><div class="art">${r.svg}</div><figcaption>${label}<br>${r.elements} elements, ${r.bytes} bytes</figcaption></figure>`;
const row = (title, cells) => `<section><h2>${title}</h2><div class="row">${cells.join("")}</div></section>`;

const rows = [];
rows.push(row("A. The five steps, inside (walls cut away), view 0, light", STEPS.map((s) => cell(drawRoom(s.id, { view: 0 }), s.name, false))));
rows.push(row("B. The same five, dark", STEPS.map((s) => cell(drawRoom(s.id, { view: 0 }), s.name, true))));
rows.push(row("C. The Bungalow inside in the four views, light", [0, 1, 2, 3].map((v) => cell(drawRoom("bungalow", { view: v }), `Bungalow, view ${v}`, false))));
rows.push(row("C2. The Tent inside in the four views, light", [0, 1, 2, 3].map((v) => cell(drawRoom("tent", { view: v }), `Tent, view ${v}`, false))));
rows.push(row("D. The five steps outside (walls up, roof), view 0, light then dark", STEPS.flatMap((s) => [cell(drawRoom(s.id, { view: 0, mode: "outside" }), `${s.name}, light`, false), cell(drawRoom(s.id, { view: 0, mode: "outside" }), `${s.name}, dark`, true)])));
rows.push(row("E. Outside from the other side (view 2), light, so the window and doorway show", STEPS.map((s) => cell(drawRoom(s.id, { view: 2, mode: "outside" }), s.name, false))));

const html = `<!doctype html><meta charset="utf-8"><title>Isometric quarters, batch D1</title><style>
${boardCss()}
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#f4f2ee;color:#222;width:2100px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:14px;margin:18px 0 6px}
.row{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}
figure{margin:0;padding:8px;border-radius:6px;background:var(--q-paper);color:var(--q-ink)}
figcaption{font-size:11px;margin-top:4px}
.art svg{display:block}
</style><h1>Isometric quarters, design batch D1 (S = 32)</h1>${rows.join("")}`;
fs.writeFileSync(path.join(here, "board.html"), html);

const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const pg = await b.newPage({ viewport: { width: 2140, height: 900 }, deviceScaleFactor: 2 });
await pg.goto("file://" + path.join(here, "board.html"));
await pg.screenshot({ path: path.join(here, "board.png"), fullPage: true });
await b.close();
console.log("board written");
