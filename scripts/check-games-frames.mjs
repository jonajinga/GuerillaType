#!/usr/bin/env node
/* The games keep a 60 fps frame while a person types, on a machine slowed
   four times: part I of check-games.mjs, which says how it is measured. A
   gate of its own because it times frames: release-check runs it with
   nothing else beside it (ALONE).
   Usage: BASE_URL=http://127.0.0.1:PORT npm run games-frames */
process.env.GAMES_PARTS = "frames";
await import("./check-games.mjs");
