/* The word lists held back until a source passes the bar in
   notes/wordlist-sources.md (lib/wordlist-registry.js, `hidden`). Only
   their ids and names reach the pages: the stats page names an old best
   set on one, and the practice page names one in the note it shows when
   a saved setting still points at it. A default export only (see
   src/_data/wordlistGroups.js). */
import { HIDDEN_LISTS } from "../../lib/wordlist-registry.js";

export default HIDDEN_LISTS;
