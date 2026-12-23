/* Boss raid's rules, as the service keeps them (plans/games.md, section
   7). Pure: the room (workers/api/src/live) runs this and decides, the
   page draws from what the room says, and scripts/check-balance.mjs plays
   it. A seat's own words and choices are boss-rules.js, with `raid`.

   WHAT THE ROOM HOLDS. The boss and its health, each seat's hearts, who
   is down, and the time. A browser says what its person did: so much
   damage, a guard, a counter, a pause, a rally. The room bounds each by
   what a person could type and by the clock, and decides what it did.

   THE CLOCK HAS NO TICK. Every strike's time is worked out from the seed
   and the fight's start, which every browser has too. The room settles a
   strike when the first thing arrives after it, or by one alarm, SETTLE
   ms late, so a guard typed in time is never lost to a slow connection.

   PACES. Each seat has its own, which sizes its words, its time to guard
   and the worth of its hits, so the same effort does the same harm.

   SEATS THE GAME PLAYS. They hit, guard and rally much as a person of
   their pace would, and are always named for what they
   are. They act at times drawn from the seed, so nothing runs for them. */

import { BOSSES, HEARTS, letterWorth, seeMs, ARRIVE_MS, FALL_MS, STAGGER_MS, STAGGER, COUNTER, HEAL } from "./boss-rules.js";
import { keyMs } from "./pace.js";

export const SEATS = [2, 4];
export const SETTLE_MS = 2000;
export const RALLY = "rally";
/* How often a party can bring someone back, in one raid. */
export const RALLIES = (seats) => seats;
/* Each strike comes this long after the last, by boss, and each a little
   off, so that it cannot be tapped out by rote. */
const EVERY = [7000, 7000, 6500, 6500, 6200];
/* It grows angrier: each wait is this much of the last, to a floor that
   the slowest pace can still guard in. */
const QUICKER = 0.92, LEAST = 5800;
const OFF = 700;
/* A boss's health for each seat, against the solo boss's: more, since a
   party can bring its fallen back. */
export const SEAT_HEALTH = 1.6;
export const DEADLINE_HEALTH = 105;

/* A small hash of whole numbers to 0..1: the same everywhere. */
export function draw(seed, ...parts) {
  let h = (seed ^ 0x9e3779b9) >>> 0;
  for (const p of parts) { h = Math.imul(h ^ (p + 0x7f4a7c15), 0x85ebca6b) >>> 0; h = (h ^ (h >>> 13)) >>> 0; h = Math.imul(h, 0xc2b2ae35) >>> 0; h = (h ^ (h >>> 16)) >>> 0; }
  return h / 4294967296;
}
/* The ms from a fight's start to its strike `i`. */
export function strikeAt(seed, boss, i) {
  let at = 0;
  for (let k = 0; k <= i; k++) at += Math.max(LEAST, EVERY[boss] * Math.pow(QUICKER, k));
  return Math.round(at + (draw(seed, boss, i) - 0.5) * OFF);
}
export const bossHealth = (boss, seats) => (BOSSES[boss].health || DEADLINE_HEALTH) * SEAT_HEALTH * seats;

/* The most a seat can do in `ms`: right keys at `keysPerSec`, all of it a
   counter at full combo. */
export const mostDamage = (pace, ms, keysPerSec) => Math.max(1, ms / 1000) * keysPerSec * letterWorth(pace) * COUNTER * 2;

/* What everyone in the room is told: small, whole, and the same for all. */
export function raidState({ s }) {
  return {
    v: s.version, at: s.at, phase: s.phase, since: Math.round(s.since), hp: Math.round(s.hp * 10) / 10, max: Math.round(s.hpMax * 10) / 10,
    strike: s.strike, stagger: Math.round(s.stagger), rallies: s.rallies, over: s.over,
    seats: s.seats.map((x) => [x.hearts, x.game ? 1 : 0, x.counters, x.guards, x.rallies, x.lost, Math.round(x.dealt)]),
  };
}

/* A raid. `seats` is [{ pace, game }], `order` the bosses', `start` the
   ms at which the first walks in. Times given to it only ever go on. */
export function makeRaid({ seed, seats, order = [0, 1, 2, 3, 4], start = 0, keysPerSec = 25, saved = null }) {
  const s = {
    rallies: RALLIES(seats.length), at: 0, phase: "arrive", since: start, hp: 0, hpMax: 0, strike: 0, stagger: 0, over: "", now: start, version: 0,
    seats: seats.map((x) => ({ pace: x.pace, game: !!x.game, hearts: HEARTS, down: 0, safe: -1, dealt: 0, counters: 0, guards: 0, rallies: 0, lost: 0, combo: 0, last: start, next: 0, n: 0 })),
  };
  const boss = () => order[s.at];
  const up = () => s.seats.filter((x) => x.hearts > 0);
  const fightFrom = () => s.since + ARRIVE_MS;
  const waits = () => s.seats.some((x) => !x.game && x.hearts > 0 && x.safe < s.strike);
  function arrive(t) {
    s.phase = "arrive"; s.since = t; s.strike = 0; s.stagger = 0;
    s.hpMax = s.hp = bossHealth(boss(), s.seats.length);
    s.seats.forEach((x, i) => { x.safe = -1; x.next = t + ARRIVE_MS + 900 + 900 * draw(seed, 77, s.at, i); });
  }
  arrive(start);
  /* A room that slept takes up where it was. */
  if (saved) Object.assign(s, structuredClone(saved));

  function hurt(x, points, t) {
    const d = Math.min(points, s.hp);
    s.hp -= d; x.dealt += d; s.version++;
    if (s.hp > 1e-6) return;
    s.hp = 0; s.phase = "fall"; s.since = t;
  }
  function loseHeart(x, t) {
    if (x.hearts <= 0) return;
    x.hearts--; x.lost++; x.combo = 0; s.version++;
    if (x.hearts <= 0) { x.down = t; if (!up().length) { s.over = "lost"; s.phase = "over"; } }
  }
  function settle(t) {
    /* Everyone standing who neither guarded nor countered. */
    const there = up(), safe = there.filter((x) => x.safe >= s.strike);
    for (const x of there) if (x.safe < s.strike) loseHeart(x, t);
    if (s.over) return;
    if (safe.length * 2 >= there.length) { s.stagger = t + STAGGER_MS; }
    s.strike++; s.version++;
  }

  /* ---- a seat the game plays ---- */
  function play(x, i, t) {
    const k = keyMs(x.pace), b = BOSSES[boss()], r = (n) => draw(seed, 5, s.at, i, x.n, n);
    x.n++;
    if (x.hearts <= 0) { x.next = t + 500; return; }
    const strike = fightFrom() + strikeAt(seed, boss(), s.strike), wind = seeMs(x.pace) + 220 + 5 * keyMs(x.pace);
    const winding = t >= strike - wind && t < strike && x.safe < s.strike;
    const fallen = s.rallies > 0 && s.seats.find((y) => y.hearts <= 0 && t - y.down > 3500 && !(y.helper >= 0 && y.helper !== i && t - y.helped < 4000));
    if (winding) {
      /* Nine in ten, a counter or a guard comes off. */
      const does = r(1);
      if (does < 0.42) { x.safe = s.strike; x.counters++; hurt(x, 5 * letterWorth(x.pace) * COUNTER, t); x.next = t + 3 * k; return; }
      if (does < 0.9) { x.safe = s.strike; x.guards++; x.next = t + 4 * k + seeMs(x.pace); return; }
      x.next = strike + 1;
      return;
    }
    if (fallen && r(2) < 0.7) {
      if (fallen.helper === i) { raise(x, fallen, t); x.next = t + 2 * k; return; }
      fallen.helper = i; fallen.helped = t; x.next = t + 6 * k + seeMs(x.pace); return;
    }
    const n = Math.round(b.len[0] + r(3) * (Math.min(8, b.len[1]) - b.len[0])), clean = r(4) < Math.pow(29 / 30, n);
    x.combo = clean ? Math.min(10, x.combo + 1) : 0;
    if (!clean && b.id === "typo") s.hp = Math.min(s.hpMax, s.hp + HEAL);
    hurt(x, n * letterWorth(x.pace) * (b.id === "dead" ? 1 : 1 + x.combo / 10) * (t < s.stagger ? STAGGER : 1), t);
    x.next = t + (n + 1) * k * (0.85 + 0.35 * r(5));
    /* A long word at a slow pace is let go when a wind-up comes. */
    if (!winding && t < strike - wind && x.next > strike - 3 * k) x.next = strike - 3 * k;
  }
  function raise(by, x, t) { s.rallies--; x.hearts = 1; x.down = 0; x.helper = -1; x.safe = s.strike; by.rallies++; s.version++; if (x.game) x.next = t + 900; }

  /* Go on to the time `t`, settling what fell due. A strike waits SETTLE
     ms for the people in the room; what the game plays does not. */
  function to(t) {
    for (let guard = 0; guard < 5000 && !s.over; guard++) {
      if (s.phase === "arrive") { if (t < fightFrom()) break; s.phase = "fight"; s.version++; continue; }
      if (s.phase === "fall") {
        if (t < s.since + FALL_MS) break;
        if (s.at === order.length - 1) { s.over = "won"; s.phase = "over"; s.version++; break; }
        s.at++; arrive(s.since + FALL_MS); s.version++;
        continue;
      }
      const due = fightFrom() + strikeAt(seed, boss(), s.strike);
      let who = -1;
      s.seats.forEach((x, i) => { if (x.game && x.next <= t && (who < 0 || x.next < s.seats[who].next)) who = i; });
      const settleAt = due + (waits() ? SETTLE_MS : 0);
      if (who >= 0 && s.seats[who].next <= settleAt) { play(s.seats[who], who, s.seats[who].next); continue; }
      if (t >= settleAt) { settle(due); continue; }
      break;
    }
    s.now = Math.max(s.now, t);
  }

  return {
    s, boss, to,
    fightFrom,
    save: () => structuredClone(s),
    /* When the room must next act by itself: a strike waits only for a
       person who has not yet said they are safe. `soon` is the strike
       itself, whoever is still to be heard. */
    soon() { const w = this.wake(); return w !== null && s.phase === "fight" ? fightFrom() + strikeAt(seed, boss(), s.strike) : w; },
    /* Taken up from an older copy at the time `t`: nobody is hurt by a
       strike whose guard was heard and is no longer known. What everyone
       is told next is newer than anything they have. */
    woke(t) {
      s.version += 1000;
      if (s.phase === "fall" || s.over) return;
      for (let n = s.strike; n < 500 && fightFrom() + strikeAt(seed, boss(), n) <= t; n++) for (const x of s.seats) if (!x.game) x.safe = Math.max(x.safe, n);
    },
    wake() {
      if (s.over) return null;
      if (s.phase === "arrive") return fightFrom();
      if (s.phase === "fall") return s.since + FALL_MS;
      return fightFrom() + strikeAt(seed, boss(), s.strike) + (waits() ? SETTLE_MS : 0);
    },
    /* What a person did, at the room's time `t`. Each answers whether it
       was taken. `at` is the boss it was done to, so a word finished as
       one falls is not dealt to the next. */
    hit(i, { at, points, heal = 0 }, t) {
      to(t);
      const x = s.seats[i];
      if (!x || x.game || x.hearts <= 0 || at !== s.at || s.phase !== "fight" || !(points >= 0)) return false;
      const most = mostDamage(x.pace, Math.min(4000, t - x.last) + 1500, keysPerSec);
      if (points > most) return false;
      x.last = t;
      if (heal && boss() === 0) s.hp = Math.min(s.hpMax, s.hp + HEAL * Math.min(8, heal));
      hurt(x, points, t);
      return true;
    },
    /* Safe from strike `n`, by a guard or a counter. It was typed before
       the strike, and heard before the strike was settled. */
    safe(i, { at, n, counter }, t) {
      to(t);
      const x = s.seats[i];
      if (!x || x.hearts <= 0 || at !== s.at || s.phase !== "fight" || x.safe >= n) return false;
      /* The strike on its way, or the one after it while the last is still
         being settled. */
      if (n !== s.strike && n !== s.strike + 1) return false;
      if (t < fightFrom() + strikeAt(seed, boss(), n) - 9000) return false;
      x.safe = n; if (counter) x.counters++; else x.guards++;
      s.version++;
      return true;
    },
    /* The Slow Key's strike on a pause, which only the browser can see. */
    paused(i, { at }, t) { to(t); if (at !== s.at || boss() !== 1 || !s.seats[i]) return false; loseHeart(s.seats[i], t); return true; },
    rally(i, { who }, t) {
      to(t);
      const x = s.seats[i], y = s.seats[who];
      if (!x || !y || x.hearts <= 0 || y.hearts > 0 || s.rallies <= 0 || s.phase !== "fight" || t - y.down < 1000) return false;
      raise(x, y, t);
      return true;
    },
    /* A person who left, or whose connection dropped, and one who is back. */
    give(i, game, t, pace) { to(t); const x = s.seats[i]; if (!x) return; if (pace) x.pace = pace; if (x.game === game) return; x.game = game; x.next = t + 600; x.last = t; s.version++; },
  };
}
