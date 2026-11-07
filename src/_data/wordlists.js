/* The word lists the site offers: every list in lib/wordlist-registry.js
   that is not held back. Drives /wordlists/, the list pages, the two
   pickers, search and the sitemaps, so a hidden list is in none of them.
   A default export only (see src/_data/wordlistGroups.js). */
import { SHOWN_LISTS } from "../../lib/wordlist-registry.js";

export default SHOWN_LISTS;
