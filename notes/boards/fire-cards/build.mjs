/* Builds ./play.js for the private page:
     node notes/boards/fire-cards/build.mjs <a checkout>
   The checkout is one with the friends at the fire in games/fire-stage.js. */
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
const here = (f) => fileURLToPath(new URL(f, import.meta.url)), root = resolve(process.argv[2] || ".");
await build({ entryPoints: [here("src/draw.js")], bundle: true, minify: !process.argv.includes("--plain"), format: "iife", outfile: here("draw.js"), logLevel: "info", loader: { ".json": "json" },
  alias: { game: resolve(root, "src/assets/js/games"), engine: resolve(root, "src/assets/js/engine"), og: resolve(root, "lib/og"), words: resolve(root, "src/data/words"), gate: resolve(root, "scripts/lib") }, nodePaths: [resolve(root, "node_modules")] });
