/* Boss raid, played by scripted typists against the room's own rules
   (scripts/check-balance.mjs). Seats marked `game` are the room's. */
import { readFileSync } from "node:fs";
import { makeRaid, strikeAt, RALLY } from "../../../src/assets/js/games/raid-rules.js";
import { makeBattle, bossOrder, CHOOSE_MS } from "../../../src/assets/js/games/boss-rules.js";
import { sentencesFor, guardFor } from "../../../src/assets/js/games/boss-words.js";
import { mulberry, typist } from "./typist.mjs";

const list = JSON.parse(readFileSync(new URL("../../../src/data/words/en-1k.json", import.meta.url), "utf8"));
const WORDS = (Array.isArray(list) ? list : list.words).filter((w) => /^[a-z]+$/.test(w));

/* A person at a seat: their own battle, their hands, and what they send. */
function person(i, { wpm, pace = wpm, lapse = 0.15 }, raid, seed, order, rand) {
  const me = typist({ wpm, rand, lapse });
  let nextKey = 0, noticed = 0, will = "", rallying = -1, rallied = 0, heal = 0;
  const b = makeBattle({
    pace, rand, order, raid: { strikes: (boss, n) => strikeAt(seed, boss, n) },
    word: ({ min, max }) => { for (;;) { const w = WORDS[Math.floor(rand() * WORDS.length)]; if (w.length >= min && w.length <= max) return w; } },
    guard: (n, avoid) => guardFor(n, avoid, rand),
    sentences: (k) => sentencesFor(k, rand),
    on: (name, d) => {
      const t = raid.s.now;
      if (name === "fight") nextKey = t + me.see();
      if (name === "wind") { noticed = t + me.see() + CHOOSE_MS; will = ""; nextKey = Math.max(nextKey, t) + me.freezes(); }
      if (name === "hit") { raid.hit(i, { at: b.s.at, points: d.points, heal }, t); heal = 0; if (d.counter) raid.safe(i, { at: b.s.at, n: b.s.strikeNo, counter: true }, t); }
      if (name === "guard") { raid.safe(i, { at: b.s.at, n: b.s.strikeNo }, t); nextKey = t + me.see() * 0.6; }
      if (name === "heal") heal++;
      if (name === "strike") { if (d.why === "pause") raid.paused(i, { at: b.s.at }, t); nextKey = Math.max(nextKey, t + me.see() * 0.6); }
    },
  });
  return {
    b,
    step(dt, t) {
      const r = raid.s, s = b.s, mine = r.seats[i];
      if (r.phase === "fall" && s.phase !== "fall") b.fall();
      if (r.at > s.at) b.next();
      if (r.phase === "fight" && s.phase === "fight") b.health(r.hp, r.hpMax);
      /* The room's hearts are the truth once a strike is settled. */
      if (mine.hearts > 0 && s.hearts <= 0 && t - mine.down > 0 && mine.down === 0) b.hearts(mine.hearts);
      if (r.stagger > t && s.stagger <= 0 && r.phase === "fight") b.s.stagger = r.stagger - t;
      b.step(dt);
      if (s.phase !== "fight" || s.hearts <= 0 || t < nextKey || !s.word) return;
      if (s.wind && !will) {
        const left = [...s.word].length - s.typed;
        if (s.lineOn && left * (12000 / wpm) * 1.2 <= b.times.line - s.winding) will = "press"; else if (t >= noticed) will = "guard";
      }
      if (s.wind && will === "press" && !(s.lineOn && s.winding <= b.times.line)) will = "guard";
      const fallen = r.seats.findIndex((x, k) => k !== i && x.hearts <= 0);
      if (rallying >= 0 && (r.seats[rallying].hearts > 0 || !r.rallies)) rallying = -1;
      if (!s.wind && !s.typed && fallen >= 0 && r.rallies > 0 && rallying < 0 && t - r.seats[fallen].down > 1200) { rallying = fallen; rallied = 0; nextKey = t + me.see(); return; }
      if (rallying >= 0 && !s.wind) { s.idle = 0; if (me.slips()) { nextKey = t + me.gap() * 1.4; return; } if (++rallied >= RALLY.length) { raid.rally(i, { who: rallying }, t); rallying = -1; } nextKey = t + me.gap(); return; }
      const toGuard = s.target === "guard" || (s.wind && will === "guard");
      if (me.slips()) { b.key("~"); nextKey = t + me.gap() * 1.4; return; }
      const got = b.key(toGuard ? [...s.guard][s.guarded] : [...s.word][s.typed]);
      const then = [...s.word][s.typed] || "";
      if (got === "done") nextKey = Math.max(nextKey, t + me.on()); else nextKey = t + me.gap(s.target !== "guard" && then !== then.toLowerCase() && !(s.typed && s.word === s.word.toUpperCase()));
    },
  };
}

export function play(party, seed) {
  const rand = mulberry(seed * 104729 + 3), order = bossOrder(rand, seed % 2 === 1);
  const raid = makeRaid({ seed, order, seats: party.map((p) => ({ pace: p.pace || p.wpm, game: !!p.game })) });
  const people = party.map((p, i) => (p.game ? null : person(i, p, raid, seed, order, rand))).filter(Boolean);
  let t = 0;
  while (!raid.s.over && t < 900000) { t += 20; raid.to(t); for (const p of people) p.step(20, t); }
  return { won: raid.s.over === "won", ms: t, at: raid.s.at, seats: raid.s.seats };
}
export function rounds(n, party) {
  const o = { win: 0, hurt: 0, ms: 0, fell: [0, 0, 0, 0, 0], lost: party.map(() => 0), dealt: party.map(() => 0), rallies: 0 };
  for (let i = 1; i <= n; i++) {
    const r = play(party, i);
    o.win += r.won; o.hurt += r.seats.some((x) => x.lost); o.ms += r.ms; if (!r.won) o.fell[r.at]++;
    const all = r.seats.reduce((a, x) => a + x.dealt, 0);
    r.seats.forEach((x, k) => { o.lost[k] += x.lost / n; o.dealt[k] += (x.dealt / all / n) * 100; o.rallies += x.rallies / n; });
  }
  return { win: Math.round((100 * o.win) / n), hurt: Math.round((100 * o.hurt) / n), sec: Math.round(o.ms / n / 1000), fell: o.fell, lost: o.lost.map((v) => +v.toFixed(1)), share: o.dealt.map(Math.round), rallies: +o.rallies.toFixed(1) };
}

/* Bands. A party's luck evens out, so four win or lose together more
   surely than one does alone. */
export function check(chk, note, N = 120) {
  const p = (wpm, more = {}) => ({ wpm, ...more }), g = (wpm) => ({ wpm, game: true });
  const many = (n, share, pace) => Array.from({ length: n }, () => p(pace * share, { pace }));
  const PARTIES = {
    "two at 15": [many(2, 1, 15), 45, 95], "two at 50": [many(2, 1, 50), 45, 95], "two at 130": [many(2, 1, 130), 40, 95], "four at 50": [many(4, 1, 50), 55, 97],
    "one at 50 with one the game plays": [[p(50), g(50)], 45, 95], "one at 50 with three the game plays": [[p(50), g(50), g(50), g(50)], 45, 97], "one at 20 with one the game plays": [[p(20), g(20)], 45, 97],
    "15, 50, 90 and 130 together": [[p(15), p(50), p(90), p(130)], 45, 97], "20 and 90 together": [[p(20), p(90)], 45, 97],
    "four at 0.85 of 50": [many(4, 0.85, 50), 0, 35], "four at 1.15 of 50": [many(4, 1.15, 50), 80, 100],
  };
  for (const [name, [party, low, high]] of Object.entries(PARTIES)) {
    const r = rounds(N, party);
    note(`${name}: wins ${r.win} percent, ${r.sec} seconds; hearts lost by seat ${r.lost.join(", ")}; share of the damage ${r.share.join(", ")}; ${r.rallies} rallies`);
    chk(r.win >= low && r.win <= high, `raid, ${name}: wins in its band`, `${r.win} percent, wanted ${low} to ${high}`);
    chk(r.sec <= 260, `raid, ${name}: under four and a half minutes`, r.sec);
    /* A slow person is no burden: near an even share, and near even harm. */
    const even = 100 / party.length, worst = Math.max(...r.lost), least = Math.min(...r.lost);
    chk(r.share.every((x) => x > even * 0.7 && x < even * 1.4), `raid, ${name}: everyone does a fair share`, r.share.join(", "));
    chk(worst - least <= 1.3, `raid, ${name}: no seat is hit far more than another`, r.lost.join(", "));
  }
}
