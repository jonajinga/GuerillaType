/* What the Supply Depot charges for each grade, and what it gives back
   for an item sold back, for the Field Manual to show (release 244):
   read from engine/depot.js (PRICES and SELL_SHARE), never written by
   hand, as src/_data/rewards.js does for the coins earned. */
import { PRICES, SELL_SHARE } from "../assets/js/engine/depot.js";

const back = (n) => Math.floor(n * SELL_SHARE);

export default {
  standard: PRICES.standard,
  rare: PRICES.rare,
  unique: PRICES.unique,
  back: { standard: back(PRICES.standard), rare: back(PRICES.rare), unique: back(PRICES.unique) },
};
