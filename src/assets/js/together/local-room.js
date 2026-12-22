/* A room in the browser, for a raid beside seats the game plays: the
   same rules and the same messages as the service's room (games/raid-
   rules.js), with nobody else in it and nothing sent anywhere. */
import { makeRaid, raidState } from "../games/raid-rules.js";
import { bossOrder } from "../games/boss-rules.js";
import { seeded } from "../games/ciphers-rules.js";

/* What a message did, to the raid. Shared with the service's room. */
export function act(raid, n, m, t) {
  if (m.t === "hit") return raid.hit(n, { at: m.b, points: m.p, heal: m.h }, t);
  if (m.t === "safe") return raid.safe(n, { at: m.b, n: m.n, counter: m.c }, t);
  if (m.t === "paused") return raid.paused(n, { at: m.b }, t);
  if (m.t === "rally") return raid.rally(n, { who: m.w }, t);
  return false;
}

export function localRoom({ pace, seats, shuffled, leadMs = 3000, seed = Math.floor(Math.random() * 2 ** 32) }) {
  const rate = () => Math.max(1, Math.min(20, Number(window.__ttGameRate) || 1));
  /* The room's clock; a test may run it faster, as the games' shell does. */
  let base = performance.now(), run = 0;
  const now = () => { const p = performance.now(); run += (p - base) * rate(); base = p; return run; };
  const order = bossOrder(seeded(seed), shuffled);
  const start = now() + leadMs;
  const raid = makeRaid({ seed, order, start, seats: Array.from({ length: seats }, (_, i) => ({ pace, game: i > 0 })) });
  let hear = () => {}, told = -1, timer = 0;
  const say = () => { if (raid.s.version !== told) { told = raid.s.version; hear(raidState(raid)); } };
  const tick = () => { raid.to(now()); say(); if (!raid.s.over) timer = setTimeout(tick, 120 / rate()); };
  return {
    seed, order, start, now, n: 0,
    begin(fn) { hear = fn; told = -1; tick(); },
    send(m) { if (raid.s.over) return; act(raid, 0, m, now()); say(); },
    leave() { clearTimeout(timer); hear = () => {}; },
    raid,
  };
}
