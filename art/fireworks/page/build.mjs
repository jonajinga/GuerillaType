/* The page of shells and places for the Fireworks game, in one file:
     node art/fireworks/page/build.mjs <where to write it> */
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const at = (f) => fileURLToPath(new URL(f, import.meta.url));
const r = await build({ entryPoints: [at("page.js")], bundle: true, minify: true, format: "iife", write: false, logLevel: "error" });
const js = r.outputFiles[0].text.replace(/<\/script/g, "<\\/script");
writeFileSync(process.argv[2] || "fireworks-page.html", readFileSync(at("page.html"), "utf8").replace("/*JS*/", () => js));
console.log(`${(js.length / 1024).toFixed(0)} KB of script`);
