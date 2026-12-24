/* The trial of Boss Battle, Boss raid, and Tug of War, in one file:
     node art/bout/page/build.mjs <where to write it> */
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
const at = (f) => fileURLToPath(new URL(f, import.meta.url)), css = (f) => readFileSync(at("../../../src/assets/css/partials/pages/" + f), "utf8");
/* In the site, lib/og stands beside the scripts. */
const OG = at("../../../lib/og/"), plugins = [{ name: "og", setup(b) { b.onResolve({ filter: /\/og\/[a-z-]+\.js$/ }, (a) => ({ path: OG + a.path.split("/").pop() })); } }];
const r = await build({ entryPoints: [at("page.js")], plugins, bundle: true, minify: true, banner: { js: '"use strict";' }, format: "iife", write: false, logLevel: "error" });
const js = r.outputFiles[0].text.replace(/<\/script/g, "<\\/script");
/* What was measured, by page/measure.mjs and by the sizes below. */
const seen = JSON.parse(readFileSync(at("measured.json"), "utf8")), more = readFileSync(at("more.html"), "utf8").replace("<!--ROWS-->", () => seen.rows.map((q) => `<tr>${q.map((v, i) => (i ? `<td>${v}</td>` : `<th scope="row">${v}</th>`)).join("")}</tr>`).join("\n"));
/* Today's game keeps today's styles. */
const today = css("game-boss.css") + css("together.css").split("\n").filter((l) => /^\.(tw|gx-typed--tug|gx:not|gx-arena\[data-compact\] \.tw)|^@keyframes tw|^\.gx\[data-reduced\]/.test(l)).join("\n");
writeFileSync(process.argv[2] || "bout-page.html", readFileSync(at("page.html"), "utf8").replace("<!--MORE-->", () => more).replace("/*TODAY*/", () => today).replace("/*JS*/", () => js));
/* What the new stage would weigh in the site, for each game, packed. */
for (const [name, code] of Object.entries({ "Boss Battle": 'export * from "../../../src/assets/js/games/bout/battle-stage.js"; export * from "../../../src/assets/js/games/bout/sound.js";', "Boss raid": 'export * from "../../../src/assets/js/games/bout/battle-stage.js"; export * from "../../../src/assets/js/games/bout/sound.js";', "Tug of War": 'export * from "../../../src/assets/js/games/bout/ford.js"; export * from "../../../src/assets/js/games/bout/canyon.js"; export * from "../../../src/assets/js/games/bout/snow.js"; export * from "../../../src/assets/js/games/bout/tug-stage.js"; export * from "../../../src/assets/js/games/bout/sound.js";' })) { const q = await build({ stdin: { contents: code, resolveDir: at(".") }, bundle: true, minify: true, format: "esm", write: false }); console.log(`${name}: ${(gzipSync(q.outputFiles[0].text).length / 1024).toFixed(1)} KB packed`); }
console.log(`the page: ${(js.length / 1024).toFixed(0)} KB of script`);
