import { createRequire } from "node:module";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const OUT = dirname(fileURLToPath(import.meta.url));
const D = await import(join(OUT, "draw.mjs") + "?" + Date.now());
const who = ["gorilla", "orangutan", "orangutan-warm", "chimpanzee", "mandrill"];
const row = (t, face) => `<div style="background:${t[0]};--ink:${t[1]};--paper:${t[0]};display:flex;gap:14px;padding:10px;align-items:center">`
  + who.map((w) => D.picture({ who: w, size: 32, face }) + D.picture({ who: w, size: 48, face })).join("<span style='width:10px'></span>") + "</div>";
const html = `<html><head>${D.STYLE}</head><body style="margin:0">${["original", "wink", "sleepy"].map((f) => row(["#fff", "#111"], f) + row(["#111", "#ededed"], f)).join("")}</body></html>`;
const { chromium } = require("playwright");
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 600, height: 300 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.screenshot({ path: join(OUT, "small.png"), fullPage: true }); await b.close();
