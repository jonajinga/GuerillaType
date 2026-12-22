/* The public-domain year for templates: {{ publicDomain.lastYear }}
   ("published in 1930 or earlier") and {{ publicDomain.before }}
   ("published before 1931"). The year itself lives in
   src/assets/js/engine/public-domain.js. A DEFAULT EXPORT ONLY. */

import { PD_LAST_YEAR, PD_BEFORE } from "../assets/js/engine/public-domain.js";

export default { lastYear: PD_LAST_YEAR, before: PD_BEFORE };
