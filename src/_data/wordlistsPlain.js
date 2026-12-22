/* The shown word lists that are not themed: what the two pickers carry.
   The themed lists come in a dozen languages each, so they are found by
   Find a list and named by engine/themed-lists.js, and a page does not
   carry hundreds of names to show one. A default export only (see
   src/_data/wordlistGroups.js). */
import { SHOWN_LISTS } from "../../lib/wordlist-registry.js";

export default SHOWN_LISTS.filter((l) => !l.theme);
