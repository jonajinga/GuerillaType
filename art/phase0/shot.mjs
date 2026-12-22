// usage: node shot.mjs in.html out.png [width] [fullPage]
import { createRequire } from "node:module"; const { chromium } = createRequire(import.meta.url)("playwright");
import { resolve } from "node:path";
const [,, inp, out, w = "1400", sel] = process.argv;
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const p = await b.newPage({ viewport: { width: +w, height: 900 }, deviceScaleFactor: 2 });
await p.goto("file://" + resolve(inp));
await p.waitForTimeout(400);
if (sel) await p.locator(sel).first().screenshot({ path: out });
else await p.screenshot({ path: out, fullPage: true });
await b.close();
