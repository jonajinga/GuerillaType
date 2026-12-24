#!/usr/bin/env node
/* Every shell and ground piece of Fireworks by itself: none flashes more than
   once in a second. The first part of check-fireworks-flash.mjs, which says
   how it is measured; a gate of its own so that each takes a few minutes.
     npm run fireworks-pieces */
process.env.ALONE = "1";
await import("./check-fireworks-flash.mjs");
