#!/usr/bin/env node
/* The results card, in six gates that run side by side: back to the text before, from the card.
   What each part checks, and which gate takes which, is at the top of
   scripts/lib/results-card/parts.mjs. Usage: BASE_URL=http://127.0.0.1:PORT
   npm run results-card-back */
process.env.RESULTS_CARD_PARTS = "T 390, T 1440";
await import("./lib/results-card/parts.mjs");
