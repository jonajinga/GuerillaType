/* The trial of Typing Race and Typing Golf, in one file:
     node art/course/page/build.mjs <where to write it> */
import { build } from "esbuild";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { golfShortPool } from "../../../src/assets/js/games/pools.js";
const at = (f) => fileURLToPath(new URL(f, import.meta.url)), read = (f) => readFileSync(at(f), "utf8");
/* The site serves lib/og beside its scripts, as ../og. */
const og = { name: "og", setup(b) { b.onResolve({ filter: /^(\.\.\/)+og\// }, (a) => ({ path: at("../../../lib/og/" + a.path.replace(/^(\.\.\/)+og\//, "")) })); } };
const pack = async (f, external = []) => (await build({ entryPoints: [at(f)], bundle: true, minify: true, format: "iife", write: false, logLevel: "error", external, plugins: [og] })).outputFiles[0].text;
const js = (await pack("page.js")).replace(/<\/script/g, "<\\/script");
/* The rules of today's games from the site's own stylesheet. */
const today = read("../../../src/assets/css/partials/pages/game.css").replace(/\/\*[\s\S]*?\*\//g, "").split("\n").filter((l) => /^\.gx-(race|golf|tape|typed|stats|stat__|line|stage)[^{]*\{.*\}$/.test(l)).join("\n") + "\n.gx-typed{display:flex;align-items:center;min-height:52px;padding:0 1rem;border:2px solid var(--rule);border-radius:10px;background:var(--bg-1);font-family:var(--font-typing);font-size:1.25rem;white-space:pre;overflow:hidden}.gx-typed--tape{padding:0}";
/* Proverbs of a length that shows a flight, from the short course's own. */
const holes = golfShortPool(JSON.parse(read("../../../src/data/proverbs.json"))).filter((v) => v.text.length >= 24 && v.text.length <= 44).slice(0, 40);
const figs = existsSync(at("figures.html")) ? read("figures.html") : "";
writeFileSync(process.argv[2] || "course-page.html", read("page.html").replace("/*TODAY*/", () => today).replace("/*HOLES*/", () => JSON.stringify({ short: holes })).replace("<!--FIGS-->", () => figs).replace("/*JS*/", () => js));
console.log(`${(js.length / 1024).toFixed(0)} KB of script, ${holes.length} holes`);
for (const [name, files] of [["race", ["road.js", "tunes.js"]], ["golf", ["links.js", "tunes.js"]]]) { let n = 0; for (const f of files) n += gzipSync(await pack("../../../src/assets/js/games/course/" + f)).length; console.log(`${name}: ${(n / 1024).toFixed(1)} KB gzipped, the shared scenery and figures in it`); }
