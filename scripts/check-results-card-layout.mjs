#!/usr/bin/env node
/* The results card, in five gates that run side by side: the card's layouts, the time typed today, and what its lines say.
   What each part checks, and which gate takes which, is at the top of
   scripts/lib/results-card/parts.mjs. Usage: BASE_URL=http://127.0.0.1:PORT
   npm run results-card-layout */
process.env.RESULTS_CARD_PARTS = "L 1440x900, L 390x844, M, N, H, I, U 390, U 1440";
await import("./lib/results-card/parts.mjs");
