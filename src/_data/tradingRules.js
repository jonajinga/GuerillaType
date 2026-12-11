/* The Trading Post's numbers and names, from the rules the account
   service shares (engine/trading-post.js), so its words follow the
   limits. Global since the Trading Post's page became the town's market
   hall (plans/world-town.md, section 8): the panel's markup is in every
   town page (partials/town/panels.njk). */
import { COOLDOWN_HOURS, GRADES, GRADE_NAMES, HOLD_DAYS, IMPORT_DAY_COINS, IMPORT_START_COINS, LISTING_CAP, MAX_COINS, SLOTS } from "../assets/js/engine/trading-post.js";

export default {
  cap: LISTING_CAP,
  cooldownHours: COOLDOWN_HOURS,
  holdDays: HOLD_DAYS,
  importStart: IMPORT_START_COINS.toLocaleString("en-US"),
  importDay: IMPORT_DAY_COINS.toLocaleString("en-US"),
  maxCoins: MAX_COINS,
  slots: SLOTS.map((s) => ({ id: s.id, name: s.name })),
  grades: GRADES.map((id) => ({ id, name: GRADE_NAMES[id] })),
};
