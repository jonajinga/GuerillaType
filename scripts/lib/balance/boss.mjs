/* Boss Battle, played by the scripted typist (scripts/check-balance.mjs). */
import { readFileSync } from "node:fs";
import { makeBattle, bossOrder, BOSSES, CHOOSE_MS } from "../../../src/assets/js/games/boss-rules.js";
import { sentencesFor, guardFor } from "../../../src/assets/js/games/boss-words.js";
import { mulberry, typist } from "./typist.mjs";

const list = JSON.parse(readFileSync(new URL("../../../src/data/words/en-1k.json", import.meta.url), "utf8"));
const WORDS = (Array.isArray(list) ? list : list.words).filter((w) => /^[a-z]+$/.test(w));

/* One round. `plan` is what the typist does at a wind-up: "wise" weighs
   the letters left against the time left; "guard" and "press" always do
   the one thing. */
export function play({ wpm, pace, seed, lapse, plan = "wise" }) {
  const rand = mulberry(seed * 7919 + 17);
  const me = typist({ wpm, rand, lapse });
  let noticed = 0, will = "", nextKey = 0, fresh = false;
  const recent = [];
  const b = makeBattle({
    pace, rand,
    word: ({ min, max }) => {
      for (;;) {
        const w = WORDS[Math.floor(rand() * WORDS.length)];
        if (w.length < min || w.length > max || recent.includes(w)) continue;
        recent.push(w); if (recent.length > 12) recent.shift();
        return w;
      }
    },
    guard: (n, avoid) => guardFor(n, avoid, rand),
    sentences: (keys) => sentencesFor(keys, rand),
    order: bossOrder(rand, seed % 2 === 1),
    on: (name) => {
      if (name === "fight") { fresh = true; nextKey = b.s.t + me.see(); }
      if (name === "wind") { noticed = b.s.t + me.see() + CHOOSE_MS; will = ""; const f = me.freezes(); if (f) nextKey = Math.max(nextKey, b.s.t) + f; }
      if (name === "strike" || name === "guard") nextKey = Math.max(nextKey, b.s.t + me.see() * 0.6);
    },
  });
  const s = b.s, DT = 20, spent = [0, 0, 0, 0, 0];
  let fellTo = "";
  while (s.phase !== "over" && s.t < 900000) {
    b.step(DT);
    if (s.phase !== "fight") continue;
    spent[BOSSES.indexOf(b.boss())] += DT;
    /* The line under the word says whether the letters left can be done,
       and that is seen at a glance; the guard word must be read. */
    if (s.wind && !will) {
      const left = [...s.word].length - s.typed, line = b.times.line - s.winding;
      const can = s.lineOn && left * (12000 / wpm) * 1.2 <= line;
      if (plan === "press" || (plan === "wise" && can)) will = "press";
      else if (s.t >= noticed) will = "guard";
    }
    /* The counter's line ran out first: there may yet be time to guard. */
    if (s.wind && will === "press" && plan === "wise" && !(s.lineOn && s.winding <= b.times.line)) will = "guard";
    if (s.t < nextKey || !s.word) continue;
    /* One who always guards stops the word in hand at once; otherwise
       quick hands finish it while the eyes are still looking. */
    if (plan === "guard" && s.wind && !will) continue;
    const toGuard = s.target === "guard" || (s.wind && will === "guard");
    const want = toGuard ? [...s.guard][s.guarded] : [...s.word][s.typed];
    if (me.slips()) { b.key("~"); nextKey = s.t + me.gap() * 1.4; continue; }
    const got = b.key(want);
    if (got === "done" && !fresh) nextKey = Math.max(nextKey, s.t + me.on());
    else {
      const then = s.target === "guard" ? "" : [...s.word][s.typed] || "";
      const caps = then !== then.toLowerCase();
      nextKey = s.t + me.gap(caps && !(s.typed && s.word === s.word.toUpperCase()));
    }
    fresh = false;
  }
  if (s.over === "lost") fellTo = b.boss().id;
  return { won: s.over === "won", hearts: s.hearts, ms: s.t, score: b.score(), fellTo, spent, counters: s.counters, guards: s.guards, strikes: s.strikes, pauses: s.pauses, lost: s.lost };
}

export function rounds(n, opts) {
  const out = { win: 0, hurt: 0, sec: 0, score: 0, fell: {}, counters: 0, guards: 0, spent: [0, 0, 0, 0, 0], fought: [0, 0, 0, 0, 0], lost: {} };
  for (let i = 1; i <= n; i++) {
    const r = play({ ...opts, seed: i });
    out.win += r.won; out.hurt += r.strikes > 0; out.sec += r.ms / 1000; out.score += r.score;
    if (r.fellTo) out.fell[r.fellTo] = (out.fell[r.fellTo] || 0) + 1;
    out.counters += r.counters; out.guards += r.guards;
    r.spent.forEach((v, k) => { if (v) { out.spent[k] += v / 1000; out.fought[k]++; } });
    for (const l of r.lost) out.lost[`${l.boss}:${l.why}`] = (out.lost[`${l.boss}:${l.why}`] || 0) + 1;
  }
  const per = (v) => Math.round((v / n) * 100) / 100;
  return { win: Math.round((100 * out.win) / n), hurt: Math.round((100 * out.hurt) / n), sec: Math.round(out.sec / n), score: Math.round(out.score / n), counters: per(out.counters), guards: per(out.guards), fell: out.fell, fights: out.spent.map((v, k) => Math.round(v / Math.max(1, out.fought[k]))), lost: out.lost };
}

/* What the gate holds. The bands are wide enough for the luck of 300
   rounds and narrow enough that a change to a constant shows. */
export const PACES = [15, 25, 40, 50, 70, 90, 110, 130];
export function check(chk, note, N = 300) {
  const at = {};
  for (const pace of PACES) {
    const go = (share, more = {}) => rounds(N, { wpm: pace * share, pace, lapse: 0.15, ...more });
    const slow = go(0.85), even = go(1), quick = go(1.15), sure = go(1, { lapse: 0 });
    at[pace] = even;
    note(`pace ${String(pace).padStart(3)}: wins ${slow.win}, ${even.win}, ${quick.win} percent at 0.85, 1 and 1.15 of it (${sure.win} with no freezing); loses a heart in ${even.hurt}; ${even.sec} seconds; counters ${even.counters}, guards ${even.guards}; score ${even.score}`);
    chk(slow.win >= 5 && slow.win <= 40, `boss, pace ${pace}: a typist at 0.85 of it seldom wins`, `${slow.win} percent, wanted 5 to 40`);
    chk(even.win >= 50 && even.win <= 90, `boss, pace ${pace}: a typist at the pace wins more often than not`, `${even.win} percent, wanted 50 to 90`);
    chk(quick.win >= 78, `boss, pace ${pace}: a typist at 1.15 of it mostly wins`, `${quick.win} percent, wanted 78 or more`);
    chk(slow.win < even.win && even.win < quick.win && slow.score < even.score && even.score < quick.score, `boss, pace ${pace}: speed is rewarded, in wins and in score`, `${slow.score}, ${even.score}, ${quick.score}`);
    chk(even.sec >= 90 && even.sec <= 170, `boss, pace ${pace}: a round is about two minutes`, `${even.sec} seconds`);
    const most = Math.max(0, ...Object.values(even.fell)), fell = Object.values(even.fell).reduce((a, b) => a + b, 0);
    chk(fell < 20 || most / fell <= 0.6, `boss, pace ${pace}: no one boss ends most rounds`, JSON.stringify(even.fell));
    /* The choice is real: no habit does as well as judging. */
    const guard = go(1, { plan: "guard" }), press = go(1, { plan: "press" });
    chk(press.win < even.win - 15, `boss, pace ${pace}: pressing on every time loses to judging`, `${press.win} against ${even.win} percent`);
    chk(guard.score < even.score * 0.9, `boss, pace ${pace}: judging scores a tenth more than guarding every time, or better`, `${guard.score} against ${even.score}`);
  }
  chk(PACES.every((p, i) => !i || at[p].score > at[PACES[i - 1]].score), "boss: a harder pace pays more", PACES.map((p) => at[p].score).join(", "));
}
