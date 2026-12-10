<<<<<<< HEAD
/* Every module a page's own script imports statically, for the page to
   ask for at once with <link rel="modulepreload"> (the same reading of
   the import lines as practiceShell.js uses for the typing test), so the
   browser does not find them one level of imports at a time.

   missions  pages/missions-page.js, for /you/missions/
             (src/you-missions.njk). Measured December 10, 2026: eight
             levels of imports, each waiting for the one before. */

import { moduleGraph } from "../../scripts/lib/module-graph.mjs";

export default {
  missions: moduleGraph(["pages/missions-page.js"]),
=======
/* The modules a page needs before it can draw, by name, for base.njk to
   list as <link rel="modulepreload"> when a page names one in its front
   matter (preloadModules: "stats"). Without them the browser found each
   level of imports only once the level above had arrived: main.js, then
   the page's own script, then its imports, then Stats' report modules,
   one round trip after another (release 396).

   books    main.js and pages/books-page.js
   pay      the same, with the achievements' names the Pay book reads
   stats    main.js, pages/stats-boot.js, the report modules it fetches
            by name (its PARTS table, read from the file so the list
            never falls behind), your picture's patch, the keyboard's
            skin, and the year's modules. */

import fs from "node:fs";
import path from "node:path";
import { moduleGraph } from "../../scripts/lib/module-graph.mjs";

function statsParts() {
  const src = fs.readFileSync(path.resolve("src/assets/js/pages/stats-boot.js"), "utf8");
  const block = (src.match(/const PARTS = \{([\s\S]*?)\n\};/) || [])[1] || "";
  return [...block.matchAll(/"\.\.\/([^"]+\.js)"\s*:/g)].map((m) => m[1]);
}

const books = ["main.js", "pages/books-page.js"];

export default {
  books: moduleGraph(books),
  pay: moduleGraph([...books, "engine/achievements.js"]),
  stats: moduleGraph(["main.js", "pages/stats-boot.js", ...statsParts(), "stats/you-picture.js", "keyboards/skin.js"]),
>>>>>>> origin/task/books-speed
};
