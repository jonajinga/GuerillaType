/* Tug of War, played by scripted typists (scripts/check-balance.mjs). */
import { WARM, PULLS, newMeasure, measure, lengths, offeredAt, beatAt, campPull, decided, BEAT_MS } from "../../../src/assets/js/games/tug-rules.js";
import { mulberry, typist } from "./typist.mjs";

/* `plan` is how a player chooses: "judge" asks whether there is time for
   the long word; "short", "long" and "coin" do not. `slow(heave)` is a
   player who types slowly on purpose. */
const player = (o, rand) => ({ plan: "judge", ...o, hands: typist({ wpm: o.wpm, rand, lapse: 0.05 }), m: newMeasure(), at: 0, pulled: 0, heaves: 0 });

function heave(p, i, rand) {
  const { short, long } = lengths(p.m, rand), beat = beatAt(i), from = offeredAt(i, p.at);
  const lag = p.slow ? p.slow(i) : 1;
  const needs = 800 * Math.pow(20 / p.wpm, 0.48) * 1.15 + long * (12000 / p.wpm) * 1.07;
  const takes = p.plan === "judge" ? needs <= (beat - from) * 0.97 : p.plan === "coin" ? rand() < 0.5 : p.plan === "long";
  const n = takes ? long : short;
  const first = from + p.hands.see() * 1.15;
  let t = first;
  for (let k = 0; k < n;) { if (p.hands.slips()) t += p.hands.gap() * 1.4 * lag; else { t += p.hands.gap() * lag; k++; } }
  const got = t <= beat ? (takes ? 2 : 1) : 0;
  p.m = measure(p.m, { letters: n, wait: first - from, ms: t - first });
  p.at = got ? t : beat;
  if (i < WARM) return 0;
  p.heaves++; p.pulled += got;
  return got;
}

export function match(ours, theirs, seed) {
  const rand = mulberry(seed * 131 + 7), us = ours.map((o) => player(o, rand)), them = theirs.map((o) => player(o, rand));
  const won = [0, 0];
  let i = 0, all = 0;
  while (Math.max(...won) <= PULLS / 2) {
    let rope = 0, over = 0;
    const start = Math.max(i, WARM);
    while (!over) {
      const a = us.map((p) => heave(p, i, rand)), b = them.map((p) => heave(p, i, rand));
      rope += campPull(a) - campPull(b);
      if (i >= WARM) over = decided(rope, i - start);
      i++; all++;
    }
    won[over > 0 ? 0 : 1]++;
  }
  return { win: won[0] > won[1], ms: all * BEAT_MS, per: us[0].pulled / us[0].heaves };
}
export function rate(ours, theirs, n = 400) {
  let win = 0, ms = 0, per = 0;
  for (let i = 1; i <= n; i++) { const m = match(ours, theirs, i); win += m.win; ms += m.ms; per += m.per; }
  return { win: Math.round((100 * win) / n), sec: Math.round(ms / n / 1000), per: Math.round((per / n) * 100) / 100 };
}

export function check(chk, note) {
  const at = (wpm, more = {}) => ({ wpm, ...more }), mid = at(50);
  for (const wpm of [15, 25, 40, 70, 90, 130]) {
    const one = rate([at(wpm)], [mid]), two = rate([at(wpm), mid], [mid, mid]), four = rate([at(wpm), mid, mid, mid], [mid, mid, mid, mid]);
    const v = (plan) => rate([at(wpm)], [at(wpm, { plan })]).win;
    const short = v("short"), long = v("long"), coin = v("coin");
    const cheat = (slow) => rate([at(wpm, { slow })], [at(wpm)]).win;
    const early = cheat((i) => (i < WARM ? 2 : 1)), turns = cheat((i) => (i % 2 ? 2 : 1)), now = cheat((i) => (i % 4 ? 1 : 2.5));
    note(`${String(wpm).padStart(3)} wpm against 50: wins ${one.win} percent alone, ${two.win} two a side, ${four.win} four a side; pulls ${one.per} a heave; a match is ${one.sec} seconds. Judging beats always short ${short}, always long ${long}, a coin ${coin} percent. Slow on purpose wins ${early}, ${turns}, ${now}`);
    chk(one.win >= 32 && one.win <= 66, `tug: ${wpm} wpm is a fair match for 50`, `${one.win} percent, wanted 32 to 66`);
    chk(two.win >= 32 && two.win <= 64 && four.win >= 32 && four.win <= 64, `tug: ${wpm} wpm is no burden and no prize to a camp`, `${two.win}, ${four.win}`);
    chk(Math.min(short, long, coin) >= 70, `tug: at ${wpm} wpm judging beats any habit`, `${short}, ${long}, ${coin}`);
    chk(Math.max(early, turns, now) <= 58, `tug: at ${wpm} wpm typing slowly on purpose wins nothing`, `${early}, ${turns}, ${now}`);
    chk(one.sec >= 70 && one.sec <= 200, `tug: at ${wpm} wpm a match is two minutes or so`, one.sec);
  }
}
