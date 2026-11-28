/* Writes phase 2's item files, each a standalone SVG that follows the
   viewer's theme (kit.mjs, fileSvg):
     art/depot/items/<name>.svg           a new item, at the size the site shows it
     art/depot/items/small/<name>.svg     the same item at 48 px and under
     art/depot/items/redrawn/<name>.svg   today's item redrawn, beside today's file
                                          until the owner approves it
   draw.mjs clears art/depot/items/ when it runs, so it calls this last. */

import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ALL } from "./index.mjs";
import { fileSvg } from "./kit.mjs";

const ITEMS = join(fileURLToPath(new URL("..", import.meta.url)), "items");
export function writeAll() {
  let n = 0;
  for (const sub of ["", "small", "redrawn", "redrawn/small"]) mkdirSync(join(ITEMS, sub), { recursive: true });
  for (const it of ALL) {
    const dir = it.redrawn ? join(ITEMS, "redrawn") : ITEMS;
    writeFileSync(join(dir, `${it.file}.svg`), fileSvg(it.main(), it.name) + "\n"); n++;
    if (it.small) { writeFileSync(join(dir, "small", `${it.file}.svg`), fileSvg(it.small(), it.name) + "\n"); n++; }
  }
  return n;
}
if (import.meta.url === `file://${process.argv[1]}`) console.log(`wrote ${writeAll()} files`);
