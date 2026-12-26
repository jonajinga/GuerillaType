#!/usr/bin/env node
/* The games, in gates that run side by side: Typing Golf, Ciphers,
   Fireworks, Keep the Fire, Star by Star, World by World, Off the Earth and Coming to Light.
   What each part checks, and which gate takes which, is at the top of
   scripts/check-games.mjs. Usage: BASE_URL=http://127.0.0.1:PORT
   npm run games-more */
process.env.GAMES_PARTS = "golf, ciphers, fireworks, fire, starbystar, worldbyworld, offtheearth, crew, comingtolight";
await import("./check-games.mjs");
