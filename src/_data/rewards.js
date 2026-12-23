/* GuerillaCoin a mission and a campaign earn, for the pages to show
   beside each one (the Missions page, the Field Manual's table): the
   and a supply drop's coins too: the
   rewards table itself (engine/depot.js, REWARDS), never written by
   hand (plans/missions.md, M1, item 6). */
import { REWARDS, DROP_COINS } from "../assets/js/engine/depot.js";

export default { ...REWARDS, drop: DROP_COINS };
