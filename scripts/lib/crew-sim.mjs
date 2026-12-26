/* All Hands played with no page: the game's own crew (crewFor) and a
   scripted person at the first seat, for scripts/check-crew.mjs and
   scripts/lib/balance/crew.mjs. */
import { voyage } from "../../src/assets/js/games/crew-rules.js";
import { mate, person, crewFor, read, own } from "../../src/assets/js/games/crew-mates.js";
import { CONTROLS, HANDS, LEGS } from "../../src/assets/js/games/crew-words.js";
import { mulberry32 } from "../../src/assets/js/util/rng.js";

const DT = 0.1, LONGEST = 1800;

/* One run at a pace, the person typing at `factor` of it. `watch(game)` is
   looked at every two seconds. Returns whether the mail came in, the legs
   made, and each leg's share of time each seat had nothing to do.
   `pick` is the seconds more the person needs for each machine, or order,
   picked (the ?pick= trial): { machine, order }. */
export function run({ pace, factor = 1, seed, watch = null, tune = {}, pick = {} }) {
  const rand = mulberry32(seed), crew = crewFor(pace);
  const legs = Array.from({ length: LEGS.length }, () => ({ play: 0, idle: crew.map(() => 0), seconds: 0 }));
  let made = 0, from = 0;
  const game = voyage({
    seats: crew.map((c) => ({ pace: c.pace, game: c.game })), deck: CONTROLS, hands: HANDS, solo: true, legs: LEGS.length, rand, tune,
    on(name, d) {
      if (name === "leg-made") { made++; legs[d.leg].seconds = game.state.t - from; }
      if (name === "leg-start") from = game.state.t;
    },
  });
  const seats = crew.map((c, i) => (i ? c.temper : person(pace * factor)));
  const mates = seats.map((t, i) => mate(t, { rand: mulberry32(seed * 31 + i + 1) }));
  let hold = 0;
  const key = (s, ch) => {
    const was = game.state.targets[s];
    const result = game.key(s, ch);
    if (s === 0 && !was && game.state.targets[0]) hold += pick[game.state.targets[0].kind === "control" ? "machine" : "order"] || 0;
    return result;
  };
  const proxy = { view: game.view, key, letGo: (s) => game.letGo(s) };
  for (let step = 0; !game.state.over && step < LONGEST / DT; step++) {
    game.step(DT);
    if (watch && step % 20 === 0) watch(game);
    const S = game.state;
    if (!S.over && !S.rest && step % 5 === 0) {
      const L = legs[S.leg];
      L.play += DT * 5;
      for (let i = 0; i < crew.length; i++) {
        const v = game.view(i);
        const busy = v.order || v.panel.some((c) => c.rung >= 0 && c.rung !== c.at) || read(v, seats[i].infers).length || own(v).length || (v.hands && !v.hands.landed);
        if (!busy) L.idle[i] += DT * 5;
      }
    }
    for (let i = 0; i < mates.length; i++) {
      const s = (i + step) % mates.length;
      if (s === 0 && hold > 0) { hold -= DT; continue; }
      mates[s].step(DT, proxy, s);
    }
  }
  return { over: game.state.over, won: game.state.over === "made", made, legs };
}

/* `n` runs: the share that brought the mail in, and, of any leg, the most
   share of time the person had nothing to do. */
export function cell(pace, factor, n = 100, tune = {}, pick = {}) {
  const runs = Array.from({ length: n }, (_, i) => run({ pace, factor, seed: 1000 + i, tune, pick }));
  const won = runs.filter((r) => r.won).length / n;
  let idle = 0;
  for (let leg = 0; leg < LEGS.length; leg++) {
    const play = runs.reduce((a, r) => a + r.legs[leg].play, 0);
    if (play) idle = Math.max(idle, runs.reduce((a, r) => a + r.legs[leg].idle[0], 0) / play);
  }
  return { won, idle, ended: runs.every((r) => r.over) };
}
