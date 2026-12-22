// Quick look while drawing: node look.mjs [who,...] [face] -> look.png
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const OUT = dirname(fileURLToPath(import.meta.url));
const D = await import(join(OUT, "draw.mjs") + "?" + Date.now());
const who = (process.argv[2] || Object.keys(D.CHARACTERS).join(",")).split(",");
const face = process.argv[3] || "original";
const extra = process.argv[4] ? JSON.parse(process.argv[4]) : {};
const row = (t) => `<div style="background:${t.p};color:${t.i};--ink:${t.i};--paper:${t.p};display:flex;gap:18px;padding:14px;align-items:end;flex-wrap:wrap">`
  + who.map((w) => `<div style="text-align:center">${D.picture({ who: w, face, size: 300, ...extra })}<div>${D.picture({ who: w, face, size: 32, ...extra })} ${D.picture({ who: w, face, size: 48, ...extra })}</div><div style="font:12px sans-serif">${w}</div></div>`).join("") + "</div>";
const html = `<html><head>${D.STYLE.replace("<style>", "<style>body{margin:0}")}</head><body>${row({ p: "#fff", i: "#111" })}${process.env.DARK ? row({ p: "#111", i: "#ededed" }) : ""}</body></html>`;
const { chromium } = require("playwright");
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: Math.min(1900, who.length * 320 + 40), height: 300 }, deviceScaleFactor: 1 });
await p.setContent(html);
await p.screenshot({ path: join(OUT, "look.png"), fullPage: true });
await b.close();
