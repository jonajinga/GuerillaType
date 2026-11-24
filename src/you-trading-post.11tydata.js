/* The Trading Post's numbers and names for its page (src/you-trading-
   post.njk), from the rules the account service shares
   (engine/trading-post.js), so the page's words follow the limits. */
import { COOLDOWN_HOURS, GRADES, GRADE_NAMES, LISTING_CAP, MAX_COINS, SLOTS } from "./assets/js/engine/trading-post.js";

export default {
  tradingRules: {
    cap: LISTING_CAP,
    cooldownHours: COOLDOWN_HOURS,
    maxCoins: MAX_COINS,
    slots: SLOTS.map((s) => ({ id: s.id, name: s.name })),
    grades: GRADES.map((id) => ({ id, name: GRADE_NAMES[id] })),
  },
};
