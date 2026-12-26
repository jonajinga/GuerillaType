/* Where a picture goes: the site's own folder, under the name the stage asks
   for (V in games/off-the-earth-sky.js). OUT names another folder. */
import sharp from "sharp"; import { mkdirSync } from "node:fs";
const out = process.env.OUT || new URL("../../src/assets/img/off-the-earth", import.meta.url).pathname, V = 1;
export async function save(name, px, width, height, channels) { mkdirSync(out, { recursive: true }); await sharp(px, { raw: { width, height, channels } }).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(`${out}/${name}-v${V}.webp`); }
