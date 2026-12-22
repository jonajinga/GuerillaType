/* The public-domain year for the scripts and gates. The year itself
   lives in src/assets/js/engine/public-domain.js; this adds what only
   the gates need. */

export { PD_LAST_YEAR, PD_BEFORE, pdLastYearFor, pdFill } from "../../src/assets/js/engine/public-domain.js";
import { PD_BEFORE } from "../../src/assets/js/engine/public-domain.js";

/* A work's own reason, "Published before 1931, so ... in the public
   domain", stays true when the year moves on: it was written the year
   the work came in. So a reason may name the source's year or an
   earlier one, never a year ahead of the source. */
export function beforeOk(text) {
  const m = /\bbefore (\d{4}), so\b/.exec(String(text));
  return !!m && Number(m[1]) >= 1900 && Number(m[1]) <= PD_BEFORE;
}
