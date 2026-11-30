/* The Trading Post's numbers and names for its page (src/you-trading-
   post.njk), from the rules the account service shares
   (engine/trading-post.js), so the page's words follow the limits. */
import { COOLDOWN_HOURS, GRADES, GRADE_NAMES, HOLD_DAYS, IMPORT_DAY_COINS, IMPORT_START_COINS, LISTING_CAP, MAX_COINS, SLOTS } from "./assets/js/engine/trading-post.js";

export default {
  tradingRules: {
    cap: LISTING_CAP,
    cooldownHours: COOLDOWN_HOURS,
    holdDays: HOLD_DAYS,
    importStart: IMPORT_START_COINS.toLocaleString("en-US"),
    importDay: IMPORT_DAY_COINS.toLocaleString("en-US"),
    maxCoins: MAX_COINS,
    slots: SLOTS.map((s) => ({ id: s.id, name: s.name })),
    grades: GRADES.map((id) => ({ id, name: GRADE_NAMES[id] })),
  },
};
