#!/usr/bin/env node
/* The results card, in five gates that run side by side: the first screen on a phone and on a desk.
   What each part checks, and which gate takes which, is at the top of
   scripts/lib/results-card/parts.mjs. Usage: BASE_URL=http://127.0.0.1:PORT
   npm run results-card-screens */
process.env.RESULTS_CARD_PARTS = "first 390x844, first 1440x900";
await import("./lib/results-card/parts.mjs");
