/* A room in the browser, for a game beside seats the game plays: the
   same rules and the same messages as the service's room, with nobody
   else in it and nothing sent anywhere.

     make(seed, start)  the game's room rules (raid-rules.js makeRaid,
                        tug-rules.js makeTug): { s, to(t) }
     state(rules)       what everyone in the room is told
     act(rules, n, m, t)  what a seat's message does */
export function localRoom({ make, state, act, leadMs = 3000, seed = Math.floor(Math.random() * 2 ** 32) }) {
  const rate = () => Math.max(1, Math.min(20, Number(window.__ttGameRate) || 1));
  /* The room's clock; a test may run it faster, as the games' shell does. */
  let base = performance.now(), run = 0;
  const now = () => { const p = performance.now(); run += (p - base) * rate(); base = p; return run; };
  const start = now() + leadMs;
  const rules = make(seed, start);
  let hear = () => {}, told = -1, timer = 0;
  const say = () => { if (rules.s.version !== told) { told = rules.s.version; hear(state(rules)); } };
  const tick = () => { rules.to(now()); say(); if (!rules.s.over) timer = setTimeout(tick, 60 / rate()); };
  return {
    seed, start, now, n: 0,
    begin(fn) { hear = fn; told = -1; tick(); },
    send(m) { if (rules.s.over) return; act(rules, 0, m, now()); say(); },
    leave() { clearTimeout(timer); hear = () => {}; },
  };
}
