import { createRequire } from "node:module";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FACES } from "/home/user/GuerillaType/lib/og/picture.js";
const require = createRequire(import.meta.url);
const OUT = dirname(fileURLToPath(import.meta.url));
const D = await import(join(OUT, "draw.mjs") + "?" + Date.now());
const who = (process.argv[2] || "gorilla,gorilla-female,orangutan,orangutan-flanged,chimpanzee,mandrill").split(",");
const sz = +(process.argv[3] || 110);
const html = `<html><head>${D.STYLE}</head><body style="margin:0;background:#fff;--ink:#111;--paper:#fff;font:11px sans-serif">`
 + `<table>` + `<tr><td></td>${FACES.map((f) => `<td>${f.id}</td>`).join("")}</tr>`
 + who.map((w) => `<tr><td>${w}</td>${FACES.map((f) => `<td>${D.picture({ who: w, face: f.id, size: sz })}</td>`).join("")}</tr>`).join("") + `</table></body></html>`;
const { chromium } = require("playwright");
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1300, height: 300 } });
await p.setContent(html);
await p.screenshot({ path: join(OUT, "faces.png"), fullPage: true });
await b.close();
