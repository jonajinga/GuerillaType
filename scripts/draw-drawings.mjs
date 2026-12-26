#!/usr/bin/env node
/* drawings: makes the small pictures of the picture stories and of the units
   of Subjects (lib/drawings.js), each in both themes, from the drawings
   themselves (art/stories/, art/subjects/). It makes those whose drawing has
   changed, takes away those whose drawing is gone, and needs no build.

     npm run drawings            what has changed
     npm run drawings -- --all   every one
     DRAWINGS_CHECK=1 npm run drawings    makes nothing, and fails if one is old */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { chromium } from "./lib/gate-browser.mjs";
import { COVERS } from "../art/stories/covers.mjs";
import { DIR, LOCK, SIZE, THEMES, fileOf, isFresh, printOf, readLock } from "../lib/drawings.js";

const lock = readLock(), old = COVERS.filter((c) => process.argv.includes("--all") || !isFresh(c.key, c, lock));
if (process.env.DRAWINGS_CHECK) { console.log(old.length ? `old: ${old.map((c) => c.key).join(", ")}` : "every picture is fresh"); process.exit(old.length ? 1 : 0); }
mkdirSync(DIR, { recursive: true });
if (old.length) {
  const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH });
  for (const theme of THEMES) {
    const page = await (await browser.newContext({ colorScheme: theme, reducedMotion: "reduce", viewport: { width: 1000, height: 800 } })).newPage();
    for (const c of old) {
      const [w, h] = SIZE[c.kind];
      await page.setContent(`<!doctype html><html data-theme="${theme}"><style>${c.css}</style><body style="margin:0"><div style="width:${w}px;height:${h}px;overflow:hidden">${c.svg.replace("<svg ", '<svg style="display:block;width:100%;height:100%" ')}</div></body></html>`);
      const png = await page.screenshot({ clip: { x: 0, y: 0, width: w, height: h }, animations: "disabled" });
      await sharp(png).webp({ quality: 86, smartSubsample: true, effort: 6 }).toFile(fileOf(c.key, theme));
    }
  }
  await browser.close();
}
const now = Object.fromEntries(COVERS.map((c) => [c.key, printOf(c)]).sort(([a], [b]) => (a < b ? -1 : 1)));
writeFileSync(LOCK, `${JSON.stringify(now, null, 2)}\n`);
const known = new Set(COVERS.flatMap((c) => THEMES.map((t) => `${c.key}-${t}.webp`))), gone = readdirSync(DIR).filter((f) => !known.has(f));
for (const f of gone) rmSync(`${DIR}/${f}`);
console.log(`${old.length} of ${COVERS.length} drawn${gone.length ? `, ${gone.length} files taken away` : ""}`);
