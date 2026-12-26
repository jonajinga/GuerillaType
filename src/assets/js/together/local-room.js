/* A room in the browser, for a game beside seats the game plays: the same
   rules and the same messages as the service's room (workers/api/src/
   play/room.ts), with nobody else in it and nothing sent anywhere. */
import { ACTS } from "./acts.js";
import { GAMES } from "./messages.js";

export function localRoom({ game, size, pace, won = false, leadMs = 3000, seed = Math.floor(Math.random() * 2 ** 32) }) {
  const { make, state, act, order: orderOf } = ACTS[game], { seats, side } = GAMES[game];
  const rate = () => Math.max(1, Math.min(20, Number(window.__ttGameRate) || 1));
  /* The room's clock; a test may run it faster, as the games' shell does. */
  let base = performance.now(), run = 0;
  const now = () => { const p = performance.now(); run += (p - base) * rate(); base = p; return run; };
  const start = now() + leadMs, order = orderOf(seed, won);
  const rules = make({ seed, start, order, seats: Array.from({ length: seats(size) }, (_, n) => ({ side: side(n, size), pace, game: n > 0 })) });
  let hear = () => {}, heard = null, told = -1, timer = 0;
  const say = () => { if (rules.s.version !== told) { told = rules.s.version; hear(state(rules)); } };
  const tick = () => { rules.to(now()); say(); if (!rules.s.over) timer = setTimeout(tick, 60 / rate()); };
  return {
    seed, start, order, now, n: 0,
    begin(fn, did = null) { hear = fn; heard = did; told = -1; tick(); },
    /* What the seat did comes back at the room's time, as the service's room sends it. */
    send(m) { if (rules.s.over) return; const at = now(), took = act(rules, 0, m, at); if (took && typeof took === "object" && heard) heard(0, at, took); say(); },
    leave() { clearTimeout(timer); hear = () => {}; heard = null; },
  };
}
