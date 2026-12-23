/* Builds ../scene.js for the private board:
     node notes/boards/keep-the-fire-free/scene/build.mjs <the scenery folder>
   The scenery folder is src/assets/js/games/scenery of the Fireworks game's
   branch, which this branch does not hold yet. */
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
const here = (f) => fileURLToPath(new URL(f, import.meta.url)), scenery = resolve(process.argv[2] || "src/assets/js/games/scenery");
await build({ entryPoints: [here("page.js")], bundle: true, minify: !process.argv.includes("--plain"), format: "iife", outfile: here("../scene.js"), logLevel: "info", alias: { scenery }, nodePaths: [here("../../../../node_modules")] });
