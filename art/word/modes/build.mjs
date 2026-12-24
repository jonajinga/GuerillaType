/* Paints the word games' mode pictures (draw.js) into the site's own pictures:
     node art/word/modes/build.mjs [a folder for a sheet of them all] */
import { build } from "esbuild";
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const at = (f) => fileURLToPath(new URL(f, import.meta.url)), OUT = at("../../../src/assets/img/games/");
const face = (f) => readFileSync(at("../../../src/assets/fonts/site/" + f)).toString("base64");
const r = await build({ entryPoints: [at("draw.js")], bundle: true, format: "iife", globalName: "Modes", write: false, logLevel: "error" });
const b = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || undefined }), p = await b.newPage();
await p.setContent("<!doctype html>"); await p.addScriptTag({ content: r.outputFiles[0].text });
await p.evaluate(async (list) => { for (const [name, weight, f] of list) document.fonts.add(await new FontFace(name, `url(data:font/woff2;base64,${f})`, { weight }).load()); }, [["Marks", "500", face("jetbrains-mono-latin-500-normal.woff2")], ["Book", "700", face("eb-garamond-latin-700-normal.woff2")]]);
const all = await p.evaluate(() => Object.entries(Modes.ALL).map(([id, draw]) => { const c = document.createElement("canvas"); c.width = 1280; c.height = 800; const g = c.getContext("2d"); g.scale(2, 2); draw(g); return [id, c.toDataURL().split(",")[1]]; }));
await b.close(); mkdirSync(OUT, { recursive: true }); const small = [];
for (const [id, data] of all) { const png = Buffer.from(data, "base64"), o = await sharp(png).resize(640, 400).webp({ quality: 82 }).toFile(OUT + id + ".webp"); console.log(id, o.size); small.push(await sharp(png).resize(420).toBuffer(), await sharp(png).extract({ left: 0, top: 144, width: 1280, height: 512 }).resize(210).toBuffer()); }
if (process.argv[2]) await sharp({ create: { width: 1300, height: 1500, channels: 3, background: "#ffffff" } }).composite(small.map((input, i) => ({ input, left: ((i >> 1) % 2) * 650 + (i % 2) * 428, top: Math.floor(i / 4) * 272 }))).png().toFile(process.argv[2] + "/modes.png");
