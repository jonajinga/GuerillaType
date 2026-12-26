/* /most-improved/ exists only in builds with accounts, like the
   leaderboards and the rating (src/leaderboards.11tydata.js): the board
   is worked out by the account service from ranked runs, and a build
   without accounts talks to none.

   improvedTests: the ranked runs whose boards count (engine/improved.js),
   in the groups the leaderboards' Filters list them in, for this page's
   Filters. The Daily, the Weekly challenge, and the text of the year are
   left out. */
import site from "./_data/site.js";
import { TEST_GROUPS, boardName } from "./assets/js/lb/boards.js";
import { isImprovedBoard } from "./assets/js/engine/improved.js";

const on = !!site.accounts.enabled;

export default {
  permalink: on ? "/most-improved/" : false,
  eleventyExcludeFromCollections: !on,
  improvedTests: TEST_GROUPS
    .map(([group, list]) => ({ group, tests: list.filter((id) => isImprovedBoard(id)).map((id) => [id, boardName(id, "short")]) }))
    .filter((g) => g.tests.length),
};
