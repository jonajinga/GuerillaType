/* The names of the shown word lists, grouped by where their words came
   from, for /license/: one credit per source. A default export only (see
   src/_data/wordlistGroups.js). */
import { SHOWN_LISTS } from "../../lib/wordlist-registry.js";

const byType = (type) => SHOWN_LISTS.filter((l) => l.source && l.source.type === type).map((l) => l.name);

export default {
  tatoeba: byType("tatoeba"),
  wordfreq: byType("wordfreq"),
  frequencywords: byType("frequencywords"),
  wikipedia: byType("wikipedia"),
  webster: byType("webster"),
  every: byType("every"),
  wikidata: byType("wikidata"),
};
