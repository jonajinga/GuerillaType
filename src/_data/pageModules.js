/* The modules a page needs before it can draw, by name, for base.njk to
   list as <link rel="modulepreload"> when a page names one in its front
   matter (preloadModules: "stats"). Without them the browser found each
   level of imports only once the level above had arrived: main.js, then
   the page's own script, then its imports, then Stats' report modules,
   one round trip after another (release 395).

   books    main.js and pages/books-page.js
   pay      the same, with the achievements' names the Pay book reads
   stats    main.js, pages/stats-boot.js, the report modules it fetches
            by name (its PARTS table, read from the file so the list
            never falls behind), your picture's patch, the keyboard's
            skin, and the year's modules.
   missions pages/missions-page.js, for /you/missions/ (release 391):
            eight levels of imports, each waiting for the one before.
   story    main.js and pages/story-boot.js, for a picture story played
   unit     the same, with pages/unit-boot.js, for a unit of a subject
   welcome  what keeps a line of the welcome as a run (pages/
            welcome-keep.js) and is not on every page. The welcome asks for
            these after its first key, not with the page (src/welcome.njk). */

import fs from "node:fs";
import path from "node:path";
import { moduleGraph } from "../../scripts/lib/module-graph.mjs";

function statsParts() {
  const src = fs.readFileSync(path.resolve("src/assets/js/pages/stats-boot.js"), "utf8");
  const block = (src.match(/const PARTS = \{([\s\S]*?)\n\};/) || [])[1] || "";
  return [...block.matchAll(/"\.\.\/([^"]+\.js)"\s*:/g)].map((m) => m[1]);
}

const everywhere = new Set(moduleGraph(["main.js"]));
const books = ["main.js", "pages/books-page.js"];

export default {
  missions: moduleGraph(["pages/missions-page.js"]),
  books: moduleGraph(books),
  pay: moduleGraph([...books, "engine/achievements.js"]),
  story: moduleGraph(["main.js", "pages/story-boot.js"]),
  unit: moduleGraph(["main.js", "pages/story-boot.js", "pages/unit-boot.js"]),
  welcome: moduleGraph(["pages/welcome-keep.js", "a11y/test-reader.js"]).filter((m) => !everywhere.has(m)),
  stats: moduleGraph(["main.js", "pages/stats-boot.js", ...statsParts(), "stats/you-picture.js", "keyboards/skin.js"]),
};
