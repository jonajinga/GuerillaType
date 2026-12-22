#!/usr/bin/env node
/* The results card, in five gates that run side by side: the first screen on the two smallest phones.
   What each part checks, and which gate takes which, is at the top of
   scripts/lib/results-card/parts.mjs. Usage: BASE_URL=http://127.0.0.1:PORT
   npm run results-card */
process.env.RESULTS_CARD_PARTS = "first 320x568, first 360x640";
await import("./lib/results-card/parts.mjs");
