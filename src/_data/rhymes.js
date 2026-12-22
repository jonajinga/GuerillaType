/* The rhymes (notes/rhymes.md; the owner's decisions of 8 November
   2026): scripts/lib/rhymes.json lists them, and src/data/rhymes/<n>.json
   holds their words (scripts/import-rhymes.mjs). This is what the list
   at /rhymes/ and the search's /data/rhymes.json read of each: its facts,
   its first line and its length, never the words themselves, which the
   reader and the practice page fetch, nor a riddle's answer.

   A DEFAULT EXPORT ONLY (see quotes.js). */

import { loadSet } from "../../lib/rhyme-list.js";

export default loadSet("rhyme");
