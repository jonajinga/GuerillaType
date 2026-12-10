<<<<<<< HEAD
/* A page script's static import graph, read from its import lines (the
   same reading src/_data/practiceShell.js has used for the typing test
   since plans/app.md, section 5), for <link rel="modulepreload">. Kept
   here rather than in src/_data, since Eleventy reads every export of a
   data file. Dynamic imports are left out on purpose. */

=======
/* Every module a page loads before it can draw, found by reading the
   import lines of its entry modules (static imports and bare imports;
   a dynamic import is left out unless named as an entry itself), as
   /assets/js/ paths in the order met. The pages list them as
   <link rel="modulepreload">, so the browser fetches the whole chain
   at once instead of one level of imports at a time: the typing test
   (src/_data/practiceShell.js) and the books and Stats
   (src/_data/pageModules.js, release 396). */
>>>>>>> origin/task/books-speed
import fs from "node:fs";
import path from "node:path";

const JS_ROOT = path.resolve("src/assets/js");

/* The same three shapes the versioner rewrites, less the dynamic one. */
const STATIC_IMPORT = /\bfrom\s+["'](\.\.?\/[^"'?]+\.js)["']/g;
const SIDE_EFFECT_IMPORT = /^[ \t]*import\s+["'](\.\.?\/[^"'?]+\.js)["']/gm;

export function moduleGraph(entries) {
  const seen = new Set();
  const order = [];
  const visit = (rel) => {
    const norm = path.posix.normalize(rel);
    if (seen.has(norm)) return;
    seen.add(norm);
    const file = path.join(JS_ROOT, norm);
    if (!fs.existsSync(file)) return;
    const src = fs.readFileSync(file, "utf8")
      // Comments mention imports in prose; only code counts.
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
    const deps = [];
    for (const re of [STATIC_IMPORT, SIDE_EFFECT_IMPORT]) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(src))) deps.push(path.posix.join(path.posix.dirname(norm), m[1]));
    }
    order.push(norm);
    deps.forEach(visit);
  };
  entries.forEach(visit);
  return order.map((rel) => `/assets/js/${rel}`);
}
