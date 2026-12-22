/* Names for the site totals page (src/totals.njk): each word list and
   layout by its id, as the counters key them (a themed
   list is named by engine/themed-lists.js) (engine/site-totals.js). */
import wordlists from "./wordlists.js";
import layouts from "./layouts.js";

const val = (x) => (typeof x === "function" ? x() : x);
export default {
  lists: Object.fromEntries((val(wordlists) || []).filter((w) => !w.theme).map((w) => [w.id, w.name])),
  layouts: Object.fromEntries((val(layouts) || []).map((l) => [l.id, l.name])),
};
