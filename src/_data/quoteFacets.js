/* What the quotes list's filters offer, and how many quotes come from
   each place (the license page): worked out from src/_data/quotes.js.
   Kept apart from it because Eleventy hands a template a copy of an
   array, without any property set on it. A DEFAULT EXPORT ONLY. */

import quotes from "./quotes.js";
import rankedQuotes from "../assets/js/engine/ranked-quotes.js";
import { PD_LAST_YEAR } from "../assets/js/engine/public-domain.js";

const ERAS = [["before-1500", "Before 1500"], ["1500-1699", "1500 to 1699"], ["1700s", "1700 to 1799"], ["1800-1849", "1800 to 1849"], ["1850-1899", "1850 to 1899"], ["1900-1930", `1900 to ${PD_LAST_YEAR}`], ["after-1930", `After ${PD_LAST_YEAR} (US government)`]];
const FROM = [["library", "Texts on this site"], ["dictionary", "Early printings"], ["checked", "Earlier picks, checked by hand"]];

/* The quotes with a leaderboard of their own: the boards' list was fixed
   when they began (scripts/build-ranked-quotes.mjs), so a quote added
   since has none, and one taken off the site is not counted. */
const BOARDS = new Set(Object.values(rankedQuotes).flat().map((q) => q.id));

export default {
  boards: quotes.filter((q) => BOARDS.has(q.id)).length,
  eras: ERAS.filter(([k]) => quotes.some((q) => q.era === k)),
  froms: FROM.filter(([k]) => quotes.some((q) => q.from === k)),
  authors: [...new Map([...quotes].sort((a, b) => a.sortAuthor.localeCompare(b.sortAuthor)).map((q) => [q.author, q.author])).keys()],
  counts: {
    library: quotes.filter((q) => q.from === "library").length,
    dictionary: quotes.filter((q) => q.from === "dictionary").length,
    checked: quotes.filter((q) => q.from === "checked").length,
    bartlett: quotes.filter((q) => q.found && q.found.in === "bartlett").length,
    /* Found by reading the site's texts with a list of an author's
       known lines as a guide: not a passage (a "very long" quote, picked
       by its own rule) and not one the finder proposed (batch). Since
       release 273 such a quote records the guide, found: { in:
       "wikiquote" }; the earlier ones record none. */
    read: quotes.filter((q) => q.from === "library" && (!q.found || q.found.in === "wikiquote") && !q.batch && !/^p-/.test(q.id)).length,
    /* Found with the same lists in the early printings of authors the
       site does not hold (release 273), and typed from those printings. */
    wikiquote: quotes.filter((q) => q.from === "dictionary" && q.found && q.found.in === "wikiquote").length,
    combed: quotes.filter((q) => q.from === "library" && q.batch).length,
    passages: quotes.filter((q) => /^p-/.test(q.id)).length,
  },
};
