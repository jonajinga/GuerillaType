/* Punctuation Storm, played by the scripted typist
   (scripts/check-balance.mjs). It takes the fragment nearest the gutter,
   types it through, and looks up for the next. */
import { makeStorm, STORM, SHIFTED } from "../../../src/assets/js/games/storm-rules.js";
import { MODE_POOLS, pickFragment } from "../../../src/assets/js/engine/punct-fragments.js";
import { mulberry, typist } from "./typist.mjs";

export function play({ wpm, pace, seed, mode = "mixed", most = STORM.MAX_ON_SCREEN, lapse }) {
  const rand = mulberry(seed * 7919 + 23);
  const me = typist({ wpm, rand, lapse });
  let target = null, at = 0, nextKey = 0, t = 0, won = false, cleared = 0;
  const storm = makeStorm({
    pace, pool: MODE_POOLS[mode],
    pick: (out, pool) => pickFragment(out, pool, rand),
    on: (what, f) => {
      if (what === "won") won = true;
      if (what === "leak" && f === target) { target = null; nextKey = t + me.see() + me.freezes(); }
    },
  });
  const DT = 20;
  while (!storm.over) {
    t += DT;
    storm.step(DT, t, most);
    if (!target) {
      if (!storm.live.length) { nextKey = 0; continue; }
      target = storm.live.slice().sort((a, b) => (1 - a.p) * a.fallMs - (1 - b.p) * b.fallMs)[0];
      at = 0;
      nextKey = Math.max(nextKey, t + (storm.live.length > 1 ? me.on() : me.see()));
    }
    if (t < nextKey) continue;
    const ch = target.text[at];
    if (!me.slips()) at++;
    if (at >= target.text.length) { storm.clear(target); target = null; cleared++; nextKey = 0; continue; }
    nextKey = t + me.gap(SHIFTED.test(ch));
  }
  return { won, seconds: t / 1000, cleared, shields: storm.shields };
}

const N = 200;
export const table = (o) => {
  let won = 0, secs = 0, cleared = 0;
  for (let i = 1; i <= N; i++) { const r = play({ ...o, seed: i }); won += r.won ? 1 : 0; secs += r.seconds; cleared += r.cleared; }
  return { win: Math.round((won / N) * 100), secs: Math.round(secs / N), cleared: Math.round(cleared / N) };
};

export function check(chk, say) {
  for (const mode of Object.keys(MODE_POOLS)) for (const pace of [20, 40, 70, 110]) {
    const [slow, at, fast] = [0.85, 1, 1.15].map((m) => table({ wpm: pace * m, pace, mode }));
    say(`${mode}, pace ${pace}: ${[slow, at, fast].map((x) => `${x.win}% (${x.secs} s, ${x.cleared})`).join(", ")}`);
    chk(slow.win <= 40 && at.win >= 30 && at.win <= 90 && fast.win >= 70, `${mode} at pace ${pace}: a slower typist mostly loses, one at the pace has a fair chance, a faster one mostly wins`, [slow.win, at.win, fast.win].join(", "));
    chk(slow.win < at.win && at.win <= fast.win, `${mode} at pace ${pace}: speed pays`);
  }
  /* The plan's evidence: a 40 wpm typist was out in 16 to 19 seconds. */
  const first = Array.from({ length: N }, (_, i) => play({ wpm: 40, pace: 40, seed: i + 1 })).filter((r) => r.seconds < 45).length;
  chk(first <= N * 0.02, "at pace 40 a 40 wpm typist is still in it at 45 seconds", `${first} of ${N} out`);
}
