import { createRequire } from "node:module";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const OUT = dirname(fileURLToPath(import.meta.url));
const D = await import(join(OUT, "draw.mjs") + "?" + Date.now());
const faces = ["original", "determined", "surprised", "wink", "calm", "sleepy", "skeptical", "proud", "tired"];
const who = ["gorilla", "orangutan", "orangutan-warm", "chimpanzee", "mandrill"];
const zoom = (w, face) => D.picture({ who: w, face, size: 150 }).replace(/viewBox="[^"]*"/, 'viewBox="340 120 80 80"');
const html = `<html><head>${D.STYLE}</head><body style="margin:0;--ink:#111;--paper:#fff;background:#fff"><table>`
 + who.map((w) => `<tr>${faces.map((f) => `<td style="background:#eee">${zoom(w, f)}</td>`).join("")}<td>${D.picture({ who: w, size: 32 })} ${D.picture({ who: w, size: 48 })}</td></tr>`).join("") + `</table></body></html>`;
const { chromium } = require("playwright");
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 400 } });
await p.setContent(html); await p.screenshot({ path: join(OUT, "eyezoom.png"), fullPage: true }); await b.close();
