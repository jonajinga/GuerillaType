#!/usr/bin/env node
/* The pictures of Coming to Light, from the picture library's own
   (.cache/pictures, made by scripts/fetch-pictures.mjs): one of 960 by 600 for
   each story, and for the list two sheets, five to a row and 320 by 200 each,
   the first twenty and the rest, in src/assets/img/coming-to-light/. All AVIF. Run by hand when a story is added:
     node scripts/light-pictures.mjs */
import sharp from "sharp";
import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { STORIES } from "../src/assets/js/games/light-stories.js";
const FROM = new URL("../.cache/pictures/assets/img/pictures/", import.meta.url), TO = new URL("../src/assets/img/coming-to-light/", import.meta.url);
mkdirSync(TO, { recursive: true });
const keep = new Set(); let bytes = 0;
for (const s of STORIES) {
  const from = new URL(`${s.pic}-wide.avif`, FROM); if (!existsSync(from)) { console.log(`${s.id}: no ${s.pic} here; fetch the library first`); process.exitCode = 1; }
  const name = `${s.id}.avif`, to = new URL(name, TO); keep.add(name);
  if (existsSync(from) && !existsSync(to)) await sharp(from.pathname).resize(960, 600).avif({ quality: 55, effort: 6 }).toFile(to.pathname);
  if (existsSync(to)) bytes += statSync(to).size;
}
for (const [file, some] of [["list.avif", STORIES.slice(0, 20)], ["list-2.avif", STORIES.slice(20)]]) {
  if (!some.length) continue;
  const to = new URL(file, TO), cells = await Promise.all(some.map(async (s, i) => ({ input: await sharp(new URL(`${s.id}.avif`, TO).pathname).resize(320, 200).png().toBuffer(), left: (i % 5) * 320, top: Math.floor(i / 5) * 200 })));
  await sharp({ create: { width: 1600, height: Math.ceil(some.length / 5) * 200, channels: 3, background: "#808080" } }).composite(cells).avif({ quality: 48, effort: 6 }).toFile(to.pathname);
  keep.add(file); bytes += statSync(to).size;
}
for (const f of readdirSync(TO)) if (!keep.has(f)) rmSync(new URL(f, TO));
console.log(`light-pictures: ${STORIES.length} pictures, ${(bytes / 1e6).toFixed(2)} MB`);
