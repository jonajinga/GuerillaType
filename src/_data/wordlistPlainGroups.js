/* The groups of the lists that are not themed, in order: what the two
   pickers show (src/_data/wordlistsPlain.js). A default export only (see
   src/_data/wordlistGroups.js). */
import groups from "./wordlistGroups.js";
import plain from "./wordlistsPlain.js";

export default groups.filter((g) => plain.some((l) => l.group === g));
