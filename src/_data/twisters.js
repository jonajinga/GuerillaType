/* The tongue twisters (notes/rhymes.md): as src/_data/rhymes.js, from
   scripts/lib/twisters.json and src/data/twisters/<n>.json, with the
   sounds each one drills, worked out from its words (lib/rhyme-list.js).

   A DEFAULT EXPORT ONLY (see quotes.js). */

import { loadSet } from "../../lib/rhyme-list.js";

export default loadSet("twister");
