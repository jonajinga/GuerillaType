/* Service's rules, for the pages that say them (the Service board, the
   guide, the privacy page): the numbers of engine/service.js itself,
   never written by hand (release 311). */
import { ACC_FLOOR, MILESTONE_POINTS, MILESTONE_COINS, WEEK_COIN_CAP } from "../assets/js/engine/service.js";
import { GAP_CAP_MS, PIECE_MS } from "../assets/js/engine/active-time.js";

export default {
  accFloor: ACC_FLOOR,
  milestonePoints: MILESTONE_POINTS,
  milestoneCoins: MILESTONE_COINS,
  weekCoinCap: WEEK_COIN_CAP,
  gapSeconds: GAP_CAP_MS / 1000,
  pieceMinutes: PIECE_MS / 60000,
};
