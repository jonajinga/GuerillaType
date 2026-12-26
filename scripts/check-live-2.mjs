#!/usr/bin/env node
/* The live gate's second half (scripts/check-live.mjs says what each half
   holds). It serves the built site itself and starts a service of its
   own, each on a free port, so it runs beside the first half.

   Usage: GT_ACCOUNTS=1 BASE_URL=http://localhost:8765 npm run live-2 */
process.env.LIVE_PART = "2";
await import("./check-live.mjs");
