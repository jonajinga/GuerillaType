/* The private page of the constellation game's sketch, in one file:
     node art/constellations/page/build.mjs <where to write it> [folder of the boards' pictures] */
import { build } from "esbuild";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const at = (f) => fileURLToPath(new URL(f, import.meta.url)), shots = process.argv[3];
const r = await build({ entryPoints: [at("page.js")], bundle: true, minify: true, format: "iife", write: false, logLevel: "error" });
const js = r.outputFiles[0].text.replace(/<\/script/g, "<\\/script");
const page = readFileSync(at("page.html"), "utf8").replace(/\{\{shot ([\w-]+)\}\}/g, (_, n) => { const f = `${shots}/${n}.webp`; return shots && existsSync(f) ? `data:image/webp;base64,${readFileSync(f).toString("base64")}` : "data:,"; }).replace("/*JS*/", () => js);
writeFileSync(process.argv[2] || "constellations-page.html", page);
console.log(`${(js.length / 1024).toFixed(0)} KB of script, ${(page.length / 1024).toFixed(0)} KB in all`);
