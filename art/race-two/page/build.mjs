/* The trial of a race of two, in one file:
     node art/race-two/page/build.mjs <where to write it> */
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const at = (f) => fileURLToPath(new URL(f, import.meta.url));
const og = { name: "og", setup(b) { b.onResolve({ filter: /^\.\.\/og\// }, (a) => ({ path: at("../../../lib/og/" + a.path.slice(6)) })); } };
const js = (await build({ entryPoints: [at("page.js")], bundle: true, minify: true, format: "iife", write: false, logLevel: "error", plugins: [og] })).outputFiles[0].text.replace(/<\/script/g, "<\\/script");
writeFileSync(process.argv[2] || "race-two.html", readFileSync(at("page.html"), "utf8").replace("/*JS*/", () => js));
console.log(`${(js.length / 1024).toFixed(0)} KB of script`);
