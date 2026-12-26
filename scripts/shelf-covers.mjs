#!/usr/bin/env node
/* The small covers of the shelves (partials/shelf.njk): the library's,
   the themed shelves', the stories', the plays', and the welcome's
   (src/welcome.njk). A shelf
   shows a cover 109 px wide on a phone and 133 on a computer, and the
   cover's own file is 1,000 px wide, so each shelf cover has a copy 270 by
   405, sharp at 2x, in src/assets/img/shelf/, under the name of the file it
   is made from.
   The `shelfCover` filter (eleventy.config.js) names the copy when there
   is one and the cover itself when there is not.

   Run it after a build whenever a shelf gains a book or a cover changes
   (check-covers, D, says so): it reads the shelves from the built pages,
   makes the copies that are missing and takes away those no shelf shows.

   Usage: node scripts/shelf-covers.mjs   (needs _site) */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = process.env.SITE || path.join(ROOT, "_site");
export const SHELF_PAGES = ["library", "stories", "plays", "welcome"];
export const SMALL = [270, 405];
/* Every cover the built shelves show, by file name. */
export function shelfCovers(site = SITE) {
  const names = new Set();
  const themed = fs.readdirSync(path.join(site, "shelves"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => `shelves/${d.name}`);
  for (const p of [...SHELF_PAGES, ...themed]) {
    const file = path.join(site, p, "index.html");
    if (!fs.existsSync(file)) throw new Error(`${file} is not built`);
    for (const m of fs.readFileSync(file, "utf8").matchAll(/(?:author-book__|class="?welcome-)cover[^>]*>\s*<img\b[^>]*\ssrc="?[^" >]*\/([^/" >]+\.avif)/g)) names.add(m[1]);
  }
  return names;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const from = path.join(ROOT, "src/assets/img/covers"), to = path.join(ROOT, "src/assets/img/shelf");
  fs.mkdirSync(to, { recursive: true });
  const want = shelfCovers();
  if (!want.size) throw new Error("no shelf cover found in the built pages, so nothing was changed");
  let made = 0, gone = 0, bytes = 0;
  for (const name of want) {
    const out = path.join(to, name);
    if (!fs.existsSync(out)) { await sharp(path.join(from, name)).resize(...SMALL, { fit: "cover" }).avif({ quality: 50, effort: 6 }).toFile(out); made++; }
    bytes += fs.statSync(out).size;
  }
  for (const f of fs.readdirSync(to)) if (!want.has(f)) { fs.rmSync(path.join(to, f)); gone++; }
  console.log(`shelf-covers: ${want.size} covers on the shelves, ${made} made, ${gone} taken away, ${(bytes / 1024).toFixed(0)} KB in all`);
}
