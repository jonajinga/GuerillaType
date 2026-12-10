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
};
