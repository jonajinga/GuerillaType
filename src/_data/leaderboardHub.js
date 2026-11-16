/* The leaderboards hub's groups and rows (release 81), for
   src/leaderboards.njk: [{ id, title, rows: [{ test, name }] }]. From
   assets/js/lb/boards.js, so the page and its script name each board the
   same way. The rows are drawn in English; pages/leaderboards-hub.js
   points them at the language chosen. */
import { HUB_GROUPS, hubName } from "../assets/js/lb/boards.js";

export default HUB_GROUPS.map(([id, title, tests]) => ({ id, title, rows: tests.map((test) => ({ test, name: hubName(test) })) }));
