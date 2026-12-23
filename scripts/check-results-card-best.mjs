#!/usr/bin/env node
/* The results card, in six gates that run side by side: a personal best's line and effect, and Against your record.
   What each part checks, and which gate takes which, is at the top of
   scripts/lib/results-card/parts.mjs. Usage: BASE_URL=http://127.0.0.1:PORT
   npm run results-card-best */
process.env.RESULTS_CARD_PARTS = "P 320 light, P 360 light, P 390 light, P 390 dark, P 768 light, P 1280 light, P 1280 dark, P 1440 light, P effect, Q";
await import("./lib/results-card/parts.mjs");
