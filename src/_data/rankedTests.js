/* The ranked runs in their groups (the owner's "More ranked runs" of 14
   November 2026), for the Ranked runs page and the leaderboards'
   Filters sheet: [{ group, tests: [[id, name], ...] }]. From
   assets/js/lb/boards.js, so the pages and their scripts name each run
   the same way. */
import { TEST_GROUPS, boardName } from "../assets/js/lb/boards.js";

export default TEST_GROUPS.map(([group, list]) => ({ group, tests: list.map((id) => [id, boardName(id, "short")]) }));
