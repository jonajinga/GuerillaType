#!/usr/bin/env node
/* The print set: keyboards, and single keys, as stickers. Each is the site's own
   drawing, taken from the workbench by the code behind Save a sticker
   (src/assets/js/keyboards/picture.js), as a PNG for a printer, clear round the
   piece with a white edge to cut along, and as an SVG for any size.

     BASE_URL=http://127.0.0.1:8765 node art/keyboards/print-set.mjs <folder>

   The pictures are not kept in the repository; this makes them again. */
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "../../scripts/lib/gate-browser.mjs";
import { pageModules } from "../../scripts/lib/page-module.mjs";
import { writePlaces } from "../../src/assets/js/viz/free-board.js";
import { handPlaces } from "../../src/assets/js/keyboards/hand-form.js";
const BASE = process.env.BASE_URL || "http://127.0.0.1:8765", OUT = process.argv[2]; if (!OUT) { console.error("Name a folder to write to."); process.exit(1); }
mkdirSync(OUT, { recursive: true });
const K = (s) => `keyboard-${s}`, HANDS = "free-print1";
/* name: the parts worn, and the one key to take alone, if any. */
const SET = {
  "olive-75": [["form-75", "caps-olive", "artisan-gorilla"]], "retro-tenkeyless": [["form-tkl", "caps-retro"]], "olive-hands": [["caps-olive", "case-walnut"], null, true], "navy-split": [["form-split", "caps-navy"]], "matcha-60": [["form-60", "caps-matcha", "case-walnut"]], "carbon-full": [["form-full", "caps-carbon", "case-graphite"]],
  "key-gorilla": [["form-75", "caps-olive", "artisan-gorilla"], "Escape"], "key-g": [["form-75", "caps-olive"], "KeyG"],
};
const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH }), ctx = await browser.newContext({ serviceWorkers: "block", colorScheme: "light", viewport: { width: 1440, height: 900 } });
await pageModules(ctx);
const p = await ctx.newPage();
for (const [name, [parts, only, hands]] of Object.entries(SET)) {
  await p.goto(`${BASE}/about/`, { waitUntil: "load" });
  await p.evaluate(async ([ids, line, free]) => { const m = await import(__mod("/assets/js/profiles.js")); m.updateActive((q) => { q.preferences = { ...(q.preferences || {}), keyboardKeys: "full", freeBoards: line ? { [free]: line } : {}, keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: line ? [free, ...ids] : ids, settings: { light: { mode: "off" } } }] } }; q.depot = { bought: Object.fromEntries(ids.map((id) => [id, { at: "2026-12-01T00:00:00.000Z", price: 50 }])) }; return q; }); }, [parts.map(K), hands ? writePlaces(handPlaces({})) : "", HANDS]);
  await p.goto(`${BASE}/keyboard/`, { waitUntil: "load" }); await p.waitForFunction(() => document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key").length > 20); await p.waitForTimeout(1500); await p.evaluate(() => document.fonts.ready);
  const got = await p.evaluate(async (code) => {
    const [{ pictureSvg, stickerBlob }, { atFullSize }] = await Promise.all(["/assets/js/keyboards/picture.js", "/assets/js/viz/live-keyboard.js"].map((x) => import(__mod(x)))), host = document.getElementById("tt-live-keyboard"), svg = document.getElementById("tt-live-keyboard-svg");
    let text = atFullSize(() => pictureSvg(host, svg, { bare: true, pad: 0 }));
    if (code) {
      /* One key alone, at the whole size of the sticker. */
      const doc = new DOMParser().parseFromString(text, "image/svg+xml").documentElement, i = [...svg.querySelectorAll("*")].indexOf(svg.querySelector(`[data-code="${code}"]`)), g = [...doc.querySelectorAll("*")].filter((e) => e.localName !== "title")[i], b = svg.querySelector(`[data-code="${code}"]`).getBBox();
      for (const c of [...doc.children]) if (c !== g && !c.contains(g) && c.localName !== "defs") c.remove();
      doc.setAttribute("viewBox", `${b.x - 1} ${b.y - 1} ${b.width + 2} ${b.height + 2}`); doc.setAttribute("width", String(Math.round((b.width + 2) * 12))); doc.setAttribute("height", String(Math.round((b.height + 2) * 12))); text = new XMLSerializer().serializeToString(doc);
    }
    const png = new Uint8Array(await (await stickerBlob(text)).arrayBuffer()); let s = ""; for (let k = 0; k < png.length; k += 8192) s += String.fromCharCode(...png.subarray(k, k + 8192)); return { text, png: btoa(s) };
  }, only || "");
  writeFileSync(`${OUT}/${name}.svg`, got.text); writeFileSync(`${OUT}/${name}.png`, Buffer.from(got.png, "base64")); console.log(name);
}
await browser.close();
