/* Tug of War, played by scripted typists (scripts/check-balance.mjs). */
import { WARM, makeTug, newMeasure, measure, lengthsFor, BEAT_MS } from "../../../src/assets/js/games/tug-rules.js";
import { mulberry, typist } from "./typist.mjs";

/* `plan` is how a player chooses: "judge" asks whether there is time for
   the long word; "short", "long" and "coin" do not. `slow(heave)` is a
   player who types slowly on purpose. */
const player = (o, i, rand) => ({ plan: "judge", ...o, i, hands: typist({ wpm: o.wpm, rand, lapse: 0.05 }), m: newMeasure(), at: 0, pull: -1, h: 0, n: 0 });

/* One heave, worked out whole: which word, and when it lands or how much
   of it the beat cuts off. */
function heave(p, room, seed, rand) {
  const s = room.s, h = p.h, { short, long } = lengthsFor(seed, p.i, p.n, p.m), beat = room.beat(h);
  const from = Math.max(p.at, s.from + Math.max(0, h - 1) * BEAT_MS), lag = p.slow ? p.slow(p.n) : 1;
  const needs = 800 * Math.pow(20 / p.wpm, 0.48) * 1.15 + long * (12000 / p.wpm) * 1.07;
  const takes = p.plan === "judge" ? needs <= (beat - from) * 0.97 : p.plan === "coin" ? rand() < 0.5 : p.plan === "long";
  const n = takes ? long : short, first = from + p.hands.see() * 1.15;
  let t = first, k = 0, last = first;
  while (k < n) {
    const slip = p.hands.slips(), next = t + p.hands.gap() * (slip ? 1.4 : 1) * lag;
    if (next > beat) break;
    if (slip) { t = next; continue; }
    t = last = next; k++;
  }
  const got = k === n ? (takes ? 2 : 1) : 0;
  const tell = { p: s.pull, h, got, letters: k, wait: Math.min(first, beat) - from, ms: last - first };
  p.m = measure(p.m, tell);
  p.at = got ? t : beat;
  p.h++; p.n++;
  return { t: p.at, tell };
}

export function match(ours, theirs, seed) {
  const rand = mulberry(seed * 131 + 7);
  const seats = [...ours.map((o) => ({ ...o, side: 0 })), ...theirs.map((o) => ({ ...o, side: 1 }))];
  const room = makeTug({ seed, seats }), s = room.s;
  const people = seats.map((o, i) => (o.game ? null : player(o, i, rand))).filter(Boolean);
  let t = 0;
  while (s.phase !== "over" && t < 1e6) {
    t += 25;
    room.to(t);
    for (const p of people) {
      if (s.phase !== "pull") continue;
      if (p.pull !== s.pull) { p.pull = s.pull; p.h = 0; p.at = s.from; p.next = null; }
      if (!p.next) p.next = heave(p, room, seed, rand);
      if (t >= p.next.t) { room.heave(p.i, p.next.tell, t); p.next = null; }
    }
  }
  const me = s.seats[0];
  return { win: s.over === "left", ms: t, per: me.pulled / Math.max(1, me.heaves) };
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
    const alone = rate([at(wpm)], [{ wpm: 50, game: true }]), beside = rate([at(wpm), { wpm: 50, game: true }], [{ wpm: 50, game: true }, { wpm: 50, game: true }]);
    note(`      against a seat the game plays ${alone.win}, and two a side with the game's seats ${beside.win}`);
    chk(alone.win >= 30 && alone.win <= 75 && beside.win >= 35 && beside.win <= 68, `tug: ${wpm} wpm has a fair match with the game's seats`, `${alone.win}, ${beside.win}`);
    chk(one.sec >= 70 && one.sec <= 200, `tug: at ${wpm} wpm a match is two minutes or so`, one.sec);
  }
}
