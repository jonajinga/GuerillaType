/* Names for the site totals page (src/totals.njk): each word list and
   layout by its id, as the counters key them (engine/site-totals.js). */
import wordlists from "./wordlists.js";
import layouts from "./layouts.js";

const val = (x) => (typeof x === "function" ? x() : x);
export default {
  lists: Object.fromEntries((val(wordlists) || []).map((w) => [w.id, w.name])),
  layouts: Object.fromEntries((val(layouts) || []).map((l) => [l.id, l.name])),
};
