/* A working sheet: every icon of a style, large and at its real size, both states, in both themes.
   node art/icons/sheet.mjs <style> <out.png> [ids,comma] */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const J = JSON.parse(readFileSync(new URL("./icons.json", import.meta.url)));
const [, , st, out, only] = process.argv;
const ids = only ? only.split(",") : Object.keys(J[st]);
const svg = (id, s, on, px = s) => `<svg width="${px}" height="${px}" viewBox="0 0 ${s} ${s}"><path fill-rule="evenodd" fill="currentColor" d="${J[st][id][s + (on && st !== "stamp" ? "on" : "")]}"/></svg>`;
const cell = (id) => `<div class="c"><b>${id}</b>${svg(id, 48, 0, 120)}${svg(id, 48, 1, 120)}${svg(id, 24, 0, 96)}${svg(id, 24, 1, 96)}${svg(id, 16, 0, 80)}${svg(id, 16, 1, 80)}${svg(id, 48)}${svg(id, 24)}${svg(id, 24, 1)}${svg(id, 16)}${svg(id, 16, 1)}</div>`;
const b = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || undefined });
const p = await b.newPage({ viewport: { width: 1720, height: 900 }, deviceScaleFactor: 1 });
await p.setContent(`<style>body{margin:0;font:11px sans-serif;display:grid;grid-template-columns:1fr 1fr}.c{display:flex;gap:9px;align-items:center;padding:8px;border:1px solid #ccc}.c b{width:50px}.c:nth-child(4n+3),.c:nth-child(4n+4){background:#111;color:#eee}</style>${ids.map(cell).join("")}`);
await p.screenshot({ path: out, fullPage: true }); await b.close();
