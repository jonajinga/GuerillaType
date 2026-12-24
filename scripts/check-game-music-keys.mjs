#!/usr/bin/env node
/* Part E of game-music, a file of its own because it times keys and so runs
   alone: a key to its paint with the games' music and with it silent
   (scripts/check-game-music.mjs says what is held).

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-game-music-keys.mjs [--game=boss] */
process.argv.push("--keys");
await import("./check-game-music.mjs");
