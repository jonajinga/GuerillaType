/* Authors' birth and death dates for On this day (TODO.md, "Authors'
   dates for On this day"; the owner's answer Q14): the days of the year
   with no speech within three days take an author of the library born
   or died on that date, or the nearest within three days, with a text
   of theirs to open. assets/js/today.js picks one only when no speech
   is near (onThisDayPick).

   Approved by the owner as written on 22 November 2026, so every entry
   is out of review and built. Before that it was a draft (notes/
   authors-dates.md): every entry
   in src/data/author-dates.json carries `review: true` until the owner
   has checked its date and its text, and such an entry is left out of
   the build unless it is given GT_AUTHOR_DATES=1. With the flag off and
   every entry under review this list is empty, and /data/on-this-day.json
   is exactly the speeches (src/on-this-day-data.njk). The owner clears
   `review` on an entry to put it live.

   [{ md: "12-16", year: 1775, ev: "born" | "died", author, title, href }]
   The reader is lib/author-dates.js; `npm run author-dates` checks the
   list (scripts/check-author-dates.mjs). */
/* A DEFAULT EXPORT ONLY (see quotes.js). */
import { readAuthorDates } from "../../lib/author-dates.js";

export default readAuthorDates();
