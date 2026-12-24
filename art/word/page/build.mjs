/* The trial of the three word games, in one file, private to whoever opens it:
     OG_SKIP=1 GT_SMALL=1 npm run build     (for the words and the sentences)
     node art/word/page/build.mjs <where to write it>
   Today's games are the site's own modules, so the two can be played by turns. */
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import cipherLines from "../../../src/_data/cipherLines.js";
const at = (f) => fileURLToPath(new URL(f, import.meta.url)), root = at("../../../");
/* The words' other languages are not needed here. */
const slim = { name: "slim", setup(b) { b.onResolve({ filter: /\/og\/[a-z-]+\.js$/ }, (a) => ({ path: root + "lib/og/" + a.path.split("/").pop() })); b.onLoad({ filter: /wordfilter-langs\.js$/ }, () => ({ contents: "export const BLOCKED_BY_LANG = {};" })); } };
const r = await build({ entryPoints: [at("page.js")], bundle: true, minify: true, format: "iife", write: false, logLevel: "error", plugins: [slim], metafile: true });
const js = r.outputFiles[0].text, sheet = readFileSync(root + "src/assets/css/partials/pages/game.css", "utf8");
/* Of the site's sheet, only what today's three games are drawn with. */
const today = (sheet.match(/\.gx-fall\{[^}]*\}/) || [""])[0] + "\n" + sheet.split("\n").filter((l) => /^(\.gx-(catch|fall|storm|ciph|float)|@keyframes gx-(float|ciph|caught|missed|ground|gutter))/.test(l.trim()) && l.split("{").length === l.split("}").length).join("\n");
const words = JSON.stringify(JSON.parse(readFileSync(root + "_site/data/words/en-1k.json", "utf8")));
const face = (f) => "data:font/woff2;base64," + readFileSync(root + "src/assets/fonts/site/" + f).toString("base64");
const html = readFileSync(at("page.html"), "utf8").replace(/\/\*FONT:(.*?)\*\//g, (_, f) => face(f)).replace("/*DESK*/", () => readFileSync(at("desk.css"), "utf8")).replace("/*TODAY*/", () => today).replace("/*WORDS*/", () => `<script type="application/json" id="words">${words}</script><script type="application/json" id="gx-ciphers">${JSON.stringify(cipherLines).replace(/</g, "\\u003c")}</script>`).replace("/*SCRIPT*/", () => js.replace(/<\/script/g, "<\\/script"));
writeFileSync(process.argv[2], html);
const mine = Object.entries(r.metafile.inputs).filter(([f]) => /games\/word\/|art\/word\/[a-z]+\.js|scenery\//.test(f)).reduce((n, [f]) => n + (r.metafile.outputs[Object.keys(r.metafile.outputs)[0]].inputs[f]?.bytesInOutput || 0), 0);
console.log(`${Math.round(html.length / 1024)} KB of page, ${Math.round(js.length / 1024)} of it script, ${Math.round(mine / 1024)} of that the new games and the scenery`);
if (process.argv[3]) for (const [f, v] of Object.entries(Object.values(r.metafile.outputs)[0].inputs)) if (/art\/word\/|scenery\/|og\//.test(f)) console.log(f, v.bytesInOutput);
