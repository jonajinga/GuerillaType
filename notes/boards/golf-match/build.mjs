/* Makes the page of boards in a folder of one's own:
     node notes/boards/golf-match/build.mjs <a built _site> <folder>
   The course gives away two things it keeps to itself, for the balls of the
   others and for the green of the end card. */
import { build } from "esbuild";
import { cpSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url)), [site, out] = process.argv.slice(2).map((x) => resolve(x)), JS = join(site, "assets/js");
rmSync(out, { recursive: true, force: true }); mkdirSync(join(out, "fonts"), { recursive: true });
await build({ entryPoints: [join(HERE, "board.js")], bundle: true, format: "esm", outfile: join(out, "board.js"), logLevel: "error", target: "es2022", plugins: [{ name: "site", setup(b) {
  b.onResolve({ filter: /^(@\/|\.)/ }, (a) => { if (a.kind === "entry-point") return; const p = a.path.replace(/\?.*/, ""); return { path: p.startsWith("@/") ? join(JS, p.slice(2)) : join(a.resolveDir, p) }; });
  b.onLoad({ filter: /course\/links\.js$/ }, () => { const s = readFileSync(resolve(HERE, "../../../src/assets/js/games/course/links.js"), "utf8"), at = "  return api;\n}"; if (!s.includes(at)) throw new Error("links.js has changed"); return { contents: s.replace(at, `  api.land = (over) => landing(scenes[at], over); api.scene = () => scenes[at];\n${at}`), resolveDir: join(JS, "games/course") }; });
} }] });
for (const f of ["index.html", "board.html", "board.css"]) cpSync(join(HERE, f), join(out, f));
for (const f of ["inter-latin-400-normal", "inter-latin-600-normal", "jetbrains-mono-latin-400-normal"]) cpSync(join(site, `assets/fonts/site/${f}.woff2`), join(out, `fonts/${f}.woff2`));
/* What the gorillas wear comes in by itself, so it lies beside the script. */
for (const id of ["head-cap", "head-straw", "neck-scarf"]) await build({ entryPoints: [join(JS, `og/depot-items/${id}.js`)], bundle: true, format: "esm", outfile: join(out, `depot-items/${id}.js`), logLevel: "error", plugins: [{ name: "plain", setup(b) { b.onResolve({ filter: /^\./ }, (a) => a.kind === "entry-point" ? undefined : { path: join(a.resolveDir, a.path.replace(/\?.*/, "")) }); } }] });
