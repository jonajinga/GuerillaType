/* Rasterize small SVGs at their true size (device scale 1), as a browser
   tab or a toolbar shows them, and return PNG data for each, so the board
   can show the real pixels zoomed. */
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
export async function rasterize(items, { bg = "#fff" } = {}) {
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const p = await b.newPage({ viewport: { width: 600, height: 400 }, deviceScaleFactor: 1 });
  const out = [];
  for (const it of items) {
    await p.setContent(`<body style="margin:0;background:${it.bg || bg}"><div id="x" style="display:inline-block;line-height:0;background:${it.bg || bg}">${it.svg}</div></body>`);
    out.push((await p.locator("#x").screenshot()).toString("base64"));
  }
  await b.close();
  return out;
}
