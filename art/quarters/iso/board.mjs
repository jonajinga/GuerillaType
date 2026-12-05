/* The board for design batch D1: node art/quarters/iso/board.mjs -> board.html and board.png */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { boardCss } from "../kit.mjs";
import { STEPS, ROOMS, drawRoom } from "./room.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
/* a small plan under a step: its rooms as labelled rectangles, top-down (north up) */
function planSvg(st) {
  const rooms = st.rooms.map((id) => ROOMS[id]);
  if (!rooms.length) return `<svg width="120" height="50" viewBox="0 0 120 50"><rect x="25" y="5" width="70" height="40" fill="none" stroke="var(--q-ink)"/><text x="60" y="30" font-size="9" text-anchor="middle" fill="var(--q-ink)">Tent</text></svg>`;
  const k = 15, x0 = Math.min(...rooms.map((r) => r.x0)) - 0.25, y0 = Math.min(...rooms.map((r) => r.y0)) - 0.25;
  const w = (Math.max(...rooms.map((r) => r.x1)) + 0.25 - x0) * k, h = (Math.max(...rooms.map((r) => r.y1)) + 0.25 - y0) * k;
  const rs = rooms.map((r) => `<rect x="${((r.x0 - x0) * k).toFixed(1)}" y="${((r.y0 - y0) * k).toFixed(1)}" width="${((r.x1 - r.x0) * k).toFixed(1)}" height="${((r.y1 - r.y0) * k).toFixed(1)}" fill="none" stroke="var(--q-ink)" stroke-width="1"/><text x="${(((r.x0 + r.x1) / 2 - x0) * k).toFixed(1)}" y="${(((r.y0 + r.y1) / 2 - y0) * k + 2.5).toFixed(1)}" font-size="7" text-anchor="middle" fill="var(--q-ink)">${r.name.split(" ").map((wd, i, a) => `<tspan x="${(((r.x0 + r.x1) / 2 - x0) * k).toFixed(1)}" dy="${i ? 8 : -(a.length - 1) * 4}">${wd}</tspan>`).join("")}</text>`).join("");
  return `<svg width="${Math.ceil(w)}" height="${Math.ceil(h)}" viewBox="0 0 ${Math.ceil(w)} ${Math.ceil(h)}">${rs}</svg>`;
}
const cell = (r, label, dark, st) => `<figure class="${dark ? "qd" : "ql"}"><div class="art">${r.svg}</div><figcaption>${label}<br>${r.elements} elements, ${r.bytes} bytes</figcaption>${st ? `<div class="plan">${planSvg(st)}</div>` : ""}</figure>`;
const row = (title, cells) => `<section><h2>${title}</h2><div class="row">${cells.join("")}</div></section>`;

const rows = [];
rows.push(row("A. The house as it grows: the five steps inside (walls cut away), view 0, light, with each step's plan", STEPS.map((s) => cell(drawRoom(s.id, { view: 0 }), s.name, false, s))));
rows.push(row("B. The same five, dark", STEPS.map((s) => cell(drawRoom(s.id, { view: 0 }), s.name, true, s))));
rows.push(row("C. The Lodge inside in the four views, light", [0, 1, 2, 3].map((v) => cell(drawRoom("lodge", { view: v }), `Lodge, view ${v}`, false))));
rows.push(row("C2. Field headquarters inside in the four views, light", [0, 1, 2, 3].map((v) => cell(drawRoom("hq", { view: v }), `Field headquarters, view ${v}`, false))));
rows.push(row("C3. The Tent inside in the four views, light", [0, 1, 2, 3].map((v) => cell(drawRoom("tent", { view: v }), `Tent, view ${v}`, false))));
rows.push(row("D. The five steps outside (walls up, a roof on each wing), view 0, light then dark", STEPS.flatMap((s) => [cell(drawRoom(s.id, { view: 0, mode: "outside" }), `${s.name}, light`, false), cell(drawRoom(s.id, { view: 0, mode: "outside" }), `${s.name}, dark`, true)])));
rows.push(row("E. Outside from the other side (view 2), light", STEPS.map((s) => cell(drawRoom(s.id, { view: 2, mode: "outside" }), s.name, false))));
rows.push(row("E2. Outside from the sides (views 1 and 3), Lodge and Field headquarters, light", [["lodge", 1], ["lodge", 3], ["hq", 1], ["hq", 3]].map(([id, v]) => cell(drawRoom(id, { view: v, mode: "outside" }), `${id}, view ${v}`, false))));

const html = `<!doctype html><meta charset="utf-8"><title>Isometric quarters, batch D1</title><style>
${boardCss()}
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#f4f2ee;color:#222;width:2500px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:14px;margin:18px 0 6px}
.row{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}
figure{margin:0;padding:8px;border-radius:6px;background:var(--q-paper);color:var(--q-ink)}
figcaption{font-size:11px;margin-top:4px}
.plan{margin-top:6px}
.art svg{display:block}
</style><h1>Isometric quarters, design batch D1 (S = 32)</h1>${rows.join("")}`;
fs.writeFileSync(path.join(here, "board.html"), html);

const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const pg = await b.newPage({ viewport: { width: 2540, height: 900 }, deviceScaleFactor: 2 });
await pg.goto("file://" + path.join(here, "board.html"));
await pg.screenshot({ path: path.join(here, "board.png"), fullPage: true });
await b.close();
console.log("board written");
