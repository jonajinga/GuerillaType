/* All Hands, one person and the game's three (scripts/check-balance.mjs).
   check-crew holds the whole range of paces; this keeps the two ends of the
   band at the pace a round opens at. */
import { cell } from "../crew-sim.mjs";

export function check(chk, say) {
  const at = cell(40, 1, 80), slow = cell(40, 0.85, 60), quick = cell(40, 1.15, 60);
  const pct = (c) => Math.round(c.won * 100);
  say(`pace 40: the mail in ${pct(slow)}, ${pct(at)}, ${pct(quick)} runs in 100 at 0.85, 1 and 1.15 of it`);
  chk(at.won >= 0.35 && at.won <= 0.7, "at the pace, 35 to 70 runs in 100", pct(at));
  chk(slow.won <= 0.3, "at 0.85 of it, at most 30", pct(slow));
  chk(quick.won > 0.75, "at 1.15 of it, over 75", pct(quick));
}
