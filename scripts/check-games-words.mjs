#!/usr/bin/env node
/* The games, in gates that run side by side: Typing Race, the language of
   the words, the games page and the guide.
   What each part checks, and which gate takes which, is at the top of
   scripts/check-games.mjs. Usage: BASE_URL=http://127.0.0.1:PORT
   npm run games-words */
process.env.GAMES_PARTS = "race, words, pages";
await import("./check-games.mjs");
