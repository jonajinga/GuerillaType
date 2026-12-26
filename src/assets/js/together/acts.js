/* What a message does to a game's rules. One table for the service's room
   (workers/api/src/play) and the room in the browser (local-room.js), so
   the two cannot disagree. Each answers whether it was taken.

   An `act` may answer with a small object in the place of true: the room
   then tells every seat, the sender too, what was done and when by its
   own clock (the "did" message), so each browser applies it in the
   room's order.

   THE ROUND'S PROOF (plans/games-together.md, T1). A game made on the
   base from now on may give `proof`, and its rules a `round()`:
     rules.round()                 what one seat's replay needs of the
                                   round: the seed, each seat's pace, and
                                   whatever the others did that changes
                                   what this seat was offered. The room
                                   keeps it at the round's end and does
                                   not read it.
     proof.part(rules, seat)       what the room took from that seat: a
                                   flat object of whole numbers, or null
                                   for a seat the game played throughout.
     proof.replay(round, seat, log) the same object, played again from
                                   the seat's own keys (keylog.js), or
                                   null when they do not play.
     proof.same(a, b)              optional; every number equal, without.
   Boss raid and Tug of War have none: nothing they give rests on it. */
import { makeRaid, raidState } from "../games/raid-rules.js";
import { makeTug, tugState } from "../games/tug-rules.js";
import { bossOrder } from "../games/boss-rules.js";
import { seeded } from "../games/ciphers-rules.js";
import { makeFireRoom, fireState } from "../games/fire-room-rules.js";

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
  fire: {
    order: () => [],
    make: makeFireRoom, state: fireState,
    act: (fire, n, m, t) => (m.t === "mine" || m.t === "word" || m.t === "flare" || m.t === "pick" || m.t === "card" ? fire[m.t](n, m, t) : false),
  },
};
