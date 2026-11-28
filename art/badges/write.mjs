/* Writes every badge and boss as a standalone SVG that follows the
   viewer's theme (depot/items1/kit.mjs, fileSvg):
     art/badges/svg/<id>.svg          earned, at 44 px (the Stats page, a profile)
     art/badges/svg/locked/<id>.svg   not yet earned, at 44 px
     art/badges/svg/large/<id>.svg    earned, 128 px and up
     art/badges/svg/32/, svg/16/      earned, at 32 and 16 px
     art/badges/bosses/<boss>-<state>.svg        96 px and up
     art/badges/bosses/small/<boss>-<state>.svg  under 96 px
   Every achievement id the site uses has its files under that same id;
   the three old ids (ALIASES) carry the badge of the id they became.
   Run: node art/badges/write.mjs */

import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { badgeSvg } from "./badge.mjs";
import { BOSSES, STATES, bossSvg } from "./bosses.mjs";
import { fileSvg } from "../depot/items1/kit.mjs";

const HERE = fileURLToPath(new URL(".", import.meta.url));
export const CATALOG = JSON.parse(readFileSync(join(HERE, "catalog.json"), "utf8"));
export const BADGES = CATALOG.items;
export const byId = Object.fromEntries(BADGES.map((b) => [b.id, b]));
export const SETS = [["", { L: 1 }], ["locked", { L: 1, earned: false }], ["large", { L: 2 }], ["32", { L: -1 }], ["16", { L: -2 }]];

export function writeAll() {
  let n = 0;
  for (const [sub] of SETS) mkdirSync(join(HERE, "svg", sub), { recursive: true });
  mkdirSync(join(HERE, "bosses", "small"), { recursive: true });
  const one = (it, file) => { for (const [sub, o] of SETS) { writeFileSync(join(HERE, "svg", sub, `${file}.svg`), fileSvg(badgeSvg(it, o), it.name) + "\n"); n++; } };
  for (const it of BADGES) one(it, it.id);
  for (const [old, now] of Object.entries(CATALOG.aliases)) one(byId[now], old);
  for (const b of BOSSES) for (const st of STATES) {
    writeFileSync(join(HERE, "bosses", `${b.id}-${st}.svg`), fileSvg(bossSvg(b, st, 2, 192), `${b.name}, ${st}`) + "\n");
    writeFileSync(join(HERE, "bosses", "small", `${b.id}-${st}.svg`), fileSvg(bossSvg(b, st, 1, 64), `${b.name}, ${st}`) + "\n");
    n += 2;
  }
  return n;
}
if (import.meta.url === `file://${process.argv[1]}`) console.log(`wrote ${writeAll()} files`);
