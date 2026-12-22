#!/usr/bin/env node
/* The results card, in six gates that run side by side: the whole card opened, and Move to the results.
   What each part checks, and which gate takes which, is at the top of
   scripts/lib/results-card/parts.mjs. Usage: BASE_URL=http://127.0.0.1:PORT
   npm run results-card-whole */
process.env.RESULTS_CARD_PARTS = "R 320 light, R 390 dark, R 768 light, R 1440 light, R 1440 dark, S 390, S 1440";
await import("./lib/results-card/parts.mjs");
