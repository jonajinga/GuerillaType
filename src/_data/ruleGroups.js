/* Nunjucks view of the kinds of practice the difficulty and minimums
   may also apply to (assets/js/engine/test-rules.js, RULE_GROUPS; the
   owner's decision of 2 November 2026), so Test rules on the practice
   page and the row in Settings list the same groups, by the same names,
   as the code that reads them. test-rules.js is pure, so it is safe to
   import at build time. One export, the list (see soundThemes.js). */
import { RULE_GROUPS } from "../assets/js/engine/test-rules.js";
export default RULE_GROUPS.map((g) => ({ ...g }));
