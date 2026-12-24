/* Builds the private trial page of the two sky games into .cache/sky-trial/:
     node art/trials/sky/build.mjs
   The new games are the trial's own files, and today's are taken from the commit
   the trial was made on, so the page still shows the one beside the other. The scenery's parts are
   taken from their own branch until that has landed. */
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "../../.."), here = import.meta.dirname, out = path.join(root, ".cache/sky-trial"), js = path.join(root, "src/assets/js");
mkdirSync(out, { recursive: true });
/* Today's games as they stood when the trial was made, whatever has been built since. */
const today = (file) => execFileSync("git", ["show", `619c692b:${path.relative(root, file)}`], { cwd: root, encoding: "utf8" });
const scenery = { name: "scenery", setup(b) {
  b.onResolve({ filter: /^scenery\/parts\.js$/ }, () => { const own = path.join(js, "games/scenery/parts.js"); if (existsSync(own)) return { path: own }; const kept = path.join(js, "games/scenery/parts.js"); return { path: kept, namespace: "branch" }; });
  b.onLoad({ filter: /.*/, namespace: "branch" }, () => ({ contents: execFileSync("git", ["show", "origin/task/fireworks-shells:src/assets/js/games/scenery/parts.js"], { cwd: root, encoding: "utf8" }), resolveDir: path.join(js, "games/scenery"), loader: "js" }));
  b.onResolve({ filter: /^\.\.\/og\// }, (a) => ({ path: path.join(root, "lib/og", a.path.slice(6)) }));
  /* Today's games ask for anime.js by an address of the site. */
  b.onLoad({ filter: /games\/(skyline|stars)\.js$/ }, (a) => ({ contents: today(a.path).replace("import(ANIME_URL)", 'import("/assets/vendor/animejs-4.5.0/anime.js")'), loader: "js" }));
  b.onResolve({ filter: /^\/assets\/vendor\// }, (a) => ({ path: path.join(root, "src", a.path) }));
} };
const r = await build({ entryPoints: [path.join(here, "trial.js")], bundle: true, format: "iife", target: "es2022", write: false, plugins: [scenery], loader: { ".json": "json" }, metafile: true, legalComments: "none" });
const code = r.outputFiles[0].text.replace(/<\/script/g, "<\\/script");
writeFileSync(path.join(out, "index.html"), readFileSync(path.join(here, "page.html"), "utf8").replace("/*TRIAL*/", () => code));
console.log("index.html", Math.round(code.length / 1024), "KB of script");
if (process.argv.includes("--weigh")) for (const [k, f] of [["guard", ["guard.js"]], ["stars", ["stars.js"]]]) { const q = await build({ entryPoints: f.map((x) => path.join(here, x)), bundle: true, minify: true, format: "esm", write: false, plugins: [scenery], external: [] }); const { gzipSync } = await import("node:zlib"); console.log(k, Math.round(q.outputFiles[0].contents.length / 1024), "KB,", Math.round(gzipSync(q.outputFiles[0].contents).length / 1024), "KB gzipped"); }
