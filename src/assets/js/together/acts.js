/* What a message does to a game's rules. One table for the service's room
   (workers/api/src/play) and the room in the browser (local-room.js), so
   the two cannot disagree. Each answers whether it was taken. */
import { makeRaid, raidState } from "../games/raid-rules.js";
import { makeTug, tugState } from "../games/tug-rules.js";
import { bossOrder } from "../games/boss-rules.js";
import { seeded } from "../games/ciphers-rules.js";

export const ACTS = {
  raid: {
    order: (seed, won) => bossOrder(seeded(seed), won),
    make: makeRaid, state: raidState,
    act(raid, n, m, t) {
      if (m.t === "hit") return raid.hit(n, { at: m.b, points: m.p, heal: m.h }, t);
      if (m.t === "safe") return raid.safe(n, { at: m.b, n: m.n, counter: m.c }, t);
      if (m.t === "paused") return raid.paused(n, { at: m.b }, t);
      if (m.t === "rally") return raid.rally(n, { who: m.w }, t);
      return false;
    },
  },
  tug: {
    order: () => [],
    make: makeTug, state: tugState,
    act: (tug, n, m, t) => (m.t === "heave" ? tug.heave(n, { p: m.p, h: m.h, got: m.g, letters: m.k, wait: m.w, ms: m.ms }, t) : false),
  },
};
