#!/usr/bin/env node
/* The games, in gates that run side by side: Punctuation Storm,
   Star Shooter, and Skyline Guard.
   What each part checks, and which gate takes which, is at the top of
   scripts/check-games.mjs. Usage: BASE_URL=http://127.0.0.1:PORT
   npm run games-sky */
process.env.GAMES_PARTS = "storm, stars, skyline";
await import("./check-games.mjs");
