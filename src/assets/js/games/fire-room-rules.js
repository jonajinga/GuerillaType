/* Keep the Fire with several people: one fire, side by side (plans/
   games-together.md, F1; plans/keep-the-fire.md, section 6, shape A).
   Pure: the room (workers/api/src/play) runs this and decides, each
   browser lays the same night out and draws from what the room says, and
   scripts/check-balance.mjs plays it.

   THE NIGHT IS LAID OUT FROM THE SEED before the first key: each
   creature's wave, side, kind, angle and moments. The wood is shared out
   in sides, one for each seat, and each side is sent creatures at its own
   seat's pace, so everyone has a full job of their own size. What people
   do decides only what is scattered.

   WHOSE WORD. A creature outside the ring of light is its own side's.
   Inside the ring any word is anyone's: this is where a quick hand helps
   a slow one, at a cost to its own side. A word someone has begun is
   theirs for a moment (CLAIM_MS), so two people do not spend themselves
   on one word.

   WHAT IS SHARED. One stack of logs, and one flare. A creature that
   reaches the fire takes a log, a boar two. A wave that costs no log
   mends one. With no logs the fire is out; after the last wave it is
   dawn. No one side can cost more than half the logs (mostLost).

   THE CLOCK HAS NO TICK. A creature's place is worked out from its
   wave's start and the time. A wave's start is set when the wave before
   it has ended, which is when its last creature is scattered or home, so
   nobody waits on an empty wood. The room settles what fell due when a
   message comes, and wakes by itself on a slow, even beat (WAKE_MS), so
   that hearing a word never moves its alarm.

   SEATS THE GAME PLAYS scatter their own creatures at moments drawn from
   the seed, a few of them late, in the light, where a person may be
   quicker. They are always named for what they are.

   BETWEEN WAVES THREE CARDS ARE OFFERED, the same three to every seat
   (ROOM_CARDS). A person takes one in a rest by typing its word. A card
   for the fire helps everyone and goes to the first who finishes it; a
   card for the hands is its taker's, and each person may take it. What a
   card changes in the wood changes only the waves that begin after it,
   so a wave is still laid out once: from the seed, and from the cards
   held when it starts (fit).

   The room knows no words: a creature's word is drawn in the browser
   from the common English words, the same for everyone (wordsFor). The
   room bounds a word by its kind's fewest letters and the clock. */
import { KINDS, LOGS, PACES, crossOf } from "./fire-rules.js";
import { clampPace } from "./pace.js";
import { draw } from "./raid-rules.js";

export const SEATS = [2, 4];
export const LEVELS = Object.freeze([1, 2.5, 4, 5.5, 7]);
export const WAVE_MS = 40000;        // creatures come for this long
export const REST_MS = 10000;        // between the last of a wave and the first of the next: time to read three cards and type one
/* Once every person present has a card, the wave begins this long after. */
export const READY_MS = 2000;
export const LEAD_MS = 1500;         // before the first creature of the night
export const LIGHT = 0.45, IN_LIGHT = 0.75;
export const CLAIM_MS = 2500;
/* A creature at the fire waits this long for a word already on its way. */
export const SETTLE_MS = 1500;
export const WAKE_MS = 4000;
export const FLARE = "flare";
export const logsFor = (seats) => LOGS + 2 * (seats - 1);
/* The logs a rest brings back: after a wave that cost some, and after one that cost none. */
export const MEND = Object.freeze([0, 1]);
/* How much of a seat's pace a wave asks of it: by the pace, and more with
   each level. Measured with the scripted party of scripts/check-keep-the-
   fire.mjs, part 16, whose keys come at uneven gaps as a person's do, so
   that two people at their own paces see dawn in more than nine nights
   of ten when they take the cards between waves, and in more than seven
   when they take none: kinder than the game alone, since a night among
   friends should mostly end at dawn. Between two paces it follows the line between them
   on a scale of doublings, as crossOf does. More is harder. */
export const LOAD = Object.freeze([1.218, 1.084, 0.955, 0.911, 0.838, 0.761, 0.703, 0.641]);
const RISE = 0.05;
function loadOf(pace, level) {
  const p = clampPace(pace);
  let i = 0;
  while (i < PACES.length - 2 && p > PACES[i + 1]) i++;
  return LOAD[i] + (LOAD[i + 1] - LOAD[i]) * (Math.log(p / PACES[i]) / Math.log(PACES[i + 1] / PACES[i])) + RISE * (level - 1);
}
const COST = { moth: 5, beetle: 7.8, boar: 10.8 };
/* What `by` holds for a creature: nobody yet, a seat's number, the fire
   with a log taken, the flare, or the fire with none taken. */
export const ALIVE = -1, HOME = 8, FLARED = 9, BURNED = 10;
/* The most logs one side may cost in a night: half of them, rounded up.
   Past that, a creature of that side that reaches the fire is burned away
   and takes nothing, so the fire never goes out by one side's fault
   alone, and a slow hand beside a quick one is never the end of a night. */
export const mostLost = (seats) => Math.ceil(logsFor(seats) / 2);
/* A person alone beside seats the game plays has the whole stack to lose:
   the game's sides cost nothing, so with half the logs safe the fire
   could never go out, and a night nobody can lose has nothing at stake.
   `people` is how many seats a person holds. */
export const mayLose = (seats, people) => (people <= 1 ? logsFor(seats) : mostLost(seats));
/* The cards of a night together. `fire` marks one that helps everyone and
   that one person takes; the rest are their taker's. `most` is how often
   one can be taken in a night: for the party, or by one person. Each is
   a small help by itself: a night turns sharply on speed, and a party
   that takes every card it can is about a twentieth quicker for it
   (scripts/check-keep-the-fire.mjs, part 16), so that a night is neither
   won by the cards nor lost for want of them. */
export const ROOM_CARDS = Object.freeze({
  kindle: { fire: true, most: 9, does: () => "One log back on the fire." },
  flare: { fire: true, most: 2, does: () => "One more flare." },
  wider: { fire: true, most: 3, does: () => "A larger ring of light." },
  steady: { fire: true, most: 3, does: () => "Creatures in the light are slower still." },
  ember: { fire: false, most: 1, does: () => "Every 24th word throws a second spark." },
});
/* Kindle mends: it is offered while the stack is under what the night began with. */
export const mostLogs = (seats) => logsFor(seats);
const WIDER = 0.05, STEADY = 0.04, EMBER = [24];
/* The ring of light with these cards held, and how far out a word is anyone's. */
export const lightOf = (has) => LIGHT + WIDER * Math.min(ROOM_CARDS.wider.most, (has && has.wider) || 0);
export const reachOf = (has) => lightOf(has) + 0.05;
/* The three cards of the rest before `wave`: drawn from the seed among
   those that can still be taken. `has` is what the party holds, `logs`
   the stack, and `embers` how many each person holds. */
export function cardsFor(seed, wave, { has = {}, logs = 0, seats = 2, embers = [] } = {}) {
  const bag = Object.keys(ROOM_CARDS).filter((c) => (c === "ember" ? embers.some((n) => n < ROOM_CARDS.ember.most) : (has[c] || 0) < ROOM_CARDS[c].most && !(c === "kindle" && logs >= mostLogs(seats))));
  const out = [];
  for (let k = 0; out.length < 3 && bag.length; k++) out.push(bag.splice(Math.floor(draw(seed, 67, wave, k) * bag.length), 1)[0]);
  return out;
}
/* A wave's creatures with the cards held when it starts: a wider ring is
   entered sooner, and in the light a creature is slower, and slower still
   with steady. A creature's moments are worked out afresh from its first
   laying out, so fitting twice is fitting once. */
export function fit(night, wave, has) {
  const w = night.waves[wave], L = lightOf(has), slow = 1 + STEADY * Math.min(ROOM_CARDS.steady.most, (has && has.steady) || 0);
  if (!w) return;
  for (let i = w.lo; i < w.hi; i++) {
    const c = night.list[i];
    if (c.ring0 == null) { c.ring0 = c.ring; c.home0 = c.home; }
    /* With nothing held a wave is exactly as it was laid out. */
    if (L === LIGHT && slow === 1) { c.light = L; c.ring = c.ring0; c.home = c.home0; continue; }
    const whole = (c.ring0 - c.born) / (1 - LIGHT);
    c.light = L; c.ring = Math.round(c.born + whole * (1 - L)); c.home = Math.round(c.ring + ((whole * L) / IN_LIGHT) * slow);
  }
}
/* A person who has begun and finished no word for this long, while a word
   of their own side is in the light, counts as away, as a seat whose
   connection dropped does: no new creature starts from that side until
   they type again, and those already out cost nothing more. Nothing is
   said of it on the stage. */
export const AWAY_MS = 20000;
/* A person alone beside the game's seats has the whole stack to lose and
   nobody waiting on them, so they count as away sooner: one who leaves
   the desk should not come back to a dead fire. Never sooner than twice
   the time their pace takes over a long word, so that a slow hand at
   work on one is not taken for an empty chair. */
export const AWAY_ALONE_MS = 8000;
export const awayAfter = (pace, alone) => (alone ? Math.min(AWAY_MS, Math.max(AWAY_ALONE_MS, Math.round(216000 / clampPace(pace)))) : AWAY_MS);

/* A seat's side of the wood, as angles: seat 0 has the left, and the
   rest follow round by way of the top. */
export function sideOf(seat, seats) {
  const span = (Math.PI * 2) / seats, from = Math.PI - span / 2 + seat * span;
  return { from, span, mid: from + span / 2 };
}

/* The night for these paces: { list, waves }. A creature is
   { i, wave, seat, kind, at, born, ring, home, takes, min, max, seed },
   its three moments in ms from its wave's start: when it comes out of
   the dark, when it enters the light, and when it is at the fire. */
export function layOut(seed, paces) {
  const seats = paces.length, list = [];
  LEVELS.forEach((level, wave) => {
    const row = [];
    paces.forEach((raw, seat) => {
      const pace = clampPace(raw), keys = (pace * 5) / 60, cross = crossOf(pace), side = sideOf(seat, seats);
      const r = (n, k) => draw(seed, 31, wave, seat, n, k);
      let u = 400 * r(0, 9), n = 0;
      while (u < WAVE_MS) {
        const roll = r(n, 1), boar = level < 2 ? 0 : Math.min(0.3, 0.1 + level * 0.025);
        const kind = n < 2 && wave === 0 ? "moth" : roll < boar ? "boar" : roll < boar + 0.42 - level * 0.012 ? "moth" : "beetle";
        const whole = (KINDS[kind].cross * cross * 1000) / ((1 + 0.12 * (level - 1)) * (0.92 + 0.16 * r(n, 2)));
        const ring = whole * (1 - LIGHT), home = ring + (whole * LIGHT) / IN_LIGHT;
        row.push({ wave, seat, kind, at: side.from + side.span * (0.1 + 0.8 * r(n, 3)), born: Math.round(u), ring: Math.round(u + ring), home: Math.round(u + home), takes: KINDS[kind].takes, min: KINDS[kind].letters[0], max: KINDS[kind].letters[1], seed: 100 * r(n, 4) });
        u += ((COST[kind] * 1000) / (keys * loadOf(pace, level))) * (0.7 + 0.6 * r(n, 5));
        n++;
      }
    });
    row.sort((a, b) => a.born - b.born || a.seat - b.seat);
    for (const c of row) { c.i = list.length; list.push(c); }
  });
  const waves = LEVELS.map((_, w) => { const own = list.filter((c) => c.wave === w); return { lo: own[0].i, hi: own[own.length - 1].i + 1 }; });
  return { list, waves };
}

/* How far out a creature is at `ms` from its wave's start: 1 at the edge
   of the dark, LIGHT at the ring, 0 at the fire. */
export function placeOf(c, ms) {
  const L = c.light || LIGHT;
  if (ms <= c.born) return 1;
  if (ms < c.ring) return 1 - ((ms - c.born) / (c.ring - c.born)) * (1 - L);
  return Math.max(0, L * (1 - (ms - c.ring) / (c.home - c.ring)));
}

/* How far out a creature may be and already be anyone's: at the ring, and
   a little before it, so that one whose body stands on the line is never
   dim there and plain a step later. The room and the page judge by this
   one measure. */
export const REACH = LIGHT + 0.05;
export const inReach = (c, ms) => ms >= c.born && placeOf(c, ms) <= (c.light || LIGHT) + 0.05;

/* When the game scatters a creature of a seat it plays, in ms from the
   wave's start. Most go among the trees and a few in the light, where a
   person may be quicker and take it for them. The game loses no log of
   its own, so a seat it plays is never a burden on the people. */
export function gameAt(seed, c) {
  const a = draw(seed, 47, c.i, 1), b = draw(seed, 47, c.i, 2);
  return a < 0.92 ? Math.round(c.born + (c.ring - c.born) * (0.3 + 0.6 * b)) : Math.round(c.ring + (c.home - c.ring) * (0.25 + 0.5 * b));
}

/* A seat the game plays helps as a friend would: some of a person's
   creatures that are far into the light, it takes. */
export const HELPS = 0.36;
export const helpAt = (c) => Math.round(c.ring + (c.home - c.ring) * 0.8);
/* What the game does with a creature by itself, and when, in the room's
   ms: { at, by }, or null when it is left to its person. `seats` is
   [{ game, since }], `from` the wave's start, and `held(i, t)` the seat
   that has begun the word at `t`, or -1. The room settles by this, and a
   browser draws by it between the room's words, so the two agree. */
export function gameDoes(seed, c, seats, from, held) {
  const x = seats[c.seat];
  if (x.game) return { at: Math.max(from + gameAt(seed, c), x.since + 400 + 300 * draw(seed, 59, c.i)), by: c.seat };
  const helpers = [];
  seats.forEach((y, n) => { if (y.game) helpers.push(n); });
  if (!helpers.length || draw(seed, 61, c.i) >= HELPS) return null;
  const at = from + helpAt(c);
  return held(c.i, at) >= 0 ? null : { at, by: helpers[c.i % helpers.length] };
}

/* Whether one person could have both creatures to type at one moment:
   two on one side while both are out, or one on any side while the other
   is in the light. */
export function shares(a, b) {
  if (a.wave !== b.wave) return false;
  const over = (a0, a1, b0, b1) => a0 < b1 && b0 < a1, end = (c) => c.home + SETTLE_MS;
  return a.seat === b.seat ? over(a.born, end(a), b.born, end(b)) : over(a.ring - 300, end(a), b.born, end(b)) || over(b.ring - 300, end(b), a.born, end(a));
}
/* Whether two creatures are ever out in the wood at one moment. */
export const together = (a, b) => a.wave === b.wave && a.born < b.home + SETTLE_MS && b.born < a.home + SETTLE_MS;
/* A word for every creature, the same in every browser: `words` is the
   common English list. No two creatures that one person could have to
   type at one moment begin with the same letter, where the letters allow
   it, and none begins with the flare's. Where they do not, the key takes
   the seat's own first and then the one nearer the fire; and even then no
   word is in the wood twice at once, and none begins another that the
   same hand could be sent to ("the" and "then"). */
export function wordsFor(seed, night, words) {
  const pools = new Map(), out = [];
  const pool = (min, max) => { const k = `${min}-${max}`; if (!pools.has(k)) pools.set(k, words.filter((w) => /^[a-z]+$/.test(w) && w.length >= min && w.length <= max)); return pools.get(k); };
  for (const c of night.list) {
    const shared = night.list.filter((o) => o.i < c.i && shares(o, c)).map((o) => out[o.i]), near = shared.map((w) => w[0]), list = pool(c.min, c.max);
    const recent = out.slice(Math.max(0, c.i - 30)), there = night.list.filter((o) => o.i < c.i && together(o, c)).map((o) => out[o.i]);
    const begins = (w) => shared.some((x) => x.startsWith(w) || w.startsWith(x));
    const fits = (w) => w[0] !== FLARE[0] && !near.includes(w[0]) && !recent.includes(w) && !there.includes(w);
    /* Where the first letters have run out: still never a word that is in the wood, nor one that begins another this hand could have. */
    const will = (w) => w[0] !== FLARE[0] && !there.includes(w) && !begins(w);
    let word = "";
    /* Drawn; then, in a crowded wood, the first that fits from a drawn place on; and at the worst, any that is not the flare's. */
    for (let n = 0; n < 40 && list.length && !word; n++) { const w = list[Math.floor(draw(seed, 53, c.i, n) * list.length)]; if (fits(w)) word = w; }
    for (let n = 0, at = Math.floor(draw(seed, 53, c.i, 99) * list.length); n < list.length && !word; n++) { const w = list[(at + n) % list.length]; if (fits(w)) word = w; }
    for (let n = 0, at = Math.floor(draw(seed, 53, c.i, 98) * list.length); n < list.length && !word; n++) { const w = list[(at + n) % list.length]; if (will(w)) word = w; }
    if (!word) word = list.find((w) => w[0] !== FLARE[0] && !there.includes(w)) || list.find((w) => w[0] !== FLARE[0]) || "";
    out.push(word || "ember");
  }
  return out;
}

/* What everyone in the room is told: small, whole, and the same for all.
   `by` is one character for each creature of the wave under way. */
const CH = "01234567hfb";
export function fireState({ s, night }) {
  const w = night.waves[s.wave];
  let by = "";
  for (let i = w.lo; i < w.hi; i++) by += s.by[i] === ALIVE ? "." : CH[s.by[i]];
  return {
    v: s.version, over: s.over, wave: s.wave, from: Math.round(s.from), logs: s.logs, flares: s.flares, by,
    /* What the party holds that changes the wood, and the rest under way: its cards, who took each card for the fire, each seat's choice, and who has begun which. */
    has: [s.has.wider || 0, s.has.steady || 0],
    ...(s.rest && s.now < s.from ? { rest: { cards: s.rest.cards, by: s.rest.by, took: s.rest.took, begun: s.rest.begun } } : {}),
    held: s.held.filter((h) => h[2] > s.now && s.by[h[0]] === ALIVE),
    /* Each seat: the game's or not, what it scattered, how many of those for others, the logs its side cost, since when it is as it is, the pace its side was laid out for, and since when its person is away (0 when not). */
    seats: s.seats.map((x) => [x.game ? 1 : 0, x.got, x.helped, x.lost, Math.round(x.since), x.pace, Math.round(x.away || 0), x.ember || 0]),
  };
}
export const readBy = (text) => [...text].map((ch) => (ch === "." ? ALIVE : CH.indexOf(ch)));

/* A night together. `seats` is [{ pace, game }], `start` the room's ms at
   which the count ends. Times given to it only ever go on. */
export function makeFireRoom({ seed, seats, start = 0, keysPerSec = 25, saved = null }) {
  const night = layOut(seed, seats.map((x) => x.pace));
  const s = {
    version: 0, over: "", now: start, wave: 0, from: start + LEAD_MS, logs: logsFor(seats.length), flares: 1, lostIn: 0, has: {}, rest: null,
    by: night.list.map(() => ALIVE), held: [],
    seats: seats.map((x) => ({ pace: x.pace, game: !!x.game, since: start, got: 0, helped: 0, lost: 0, last: start, word: start, away: 0, ember: 0, words: 0 })),
  };
  if (saved) Object.assign(s, structuredClone(saved));
  fit(night, s.wave, s.has);
  const wave = () => night.waves[s.wave];
  /* The next thing that falls due by itself in the wave under way: the
     game scattering one of its own, or a creature at the fire. */
  function next() {
    const w = wave();
    let at = Infinity, who = -1, home = false, taker = -1, away = -1;
    const alone = s.seats.filter((y) => !y.game).length <= 1;
    for (let i = w.lo; i < w.hi; i++) {
      if (s.by[i] !== ALIVE) continue;
      const c = night.list[i], x = s.seats[c.seat], lost = s.from + c.home + SETTLE_MS, g = gameDoes(seed, c, s.seats, s.from, holder);
      /* From a side whose person is away, a creature that would start now does not. */
      const skip = x.away && s.from + c.born >= x.away ? s.from + c.born : Infinity;
      const t = Math.min(g ? g.at : Infinity, lost, skip);
      if (t < at) { at = t; who = i; away = -1; home = skip > t && (!g || lost <= g.at); taker = skip <= t ? -2 : g ? g.by : -1; }
      /* The moment a person counts as away: so long with nothing begun or done, and this word of theirs in the light. */
      if (!x.game && !x.away) { const a = Math.max(x.last + awayAfter(x.pace, alone), s.from + c.ring); if (a <= lost && a < at) { at = a; who = i; away = c.seat; } }
    }
    return { at, who, home, by: taker, away };
  }
  function endWave(t) {
    if (s.wave === night.waves.length - 1) { s.over = "dawn"; s.version++; return; }
    s.logs = Math.min(logsFor(seats.length), s.logs + (s.lostIn ? MEND[0] : MEND[1]));
    s.wave++; s.from = t + REST_MS; s.lostIn = 0; s.held = []; s.version++;
    const cards = cardsFor(seed, s.wave, { has: s.has, logs: s.logs, seats: seats.length, embers: s.seats.filter((x) => !x.game).map((x) => x.ember) });
    s.rest = { at: t, cards, by: cards.map(() => -1), took: s.seats.map(() => -1), begun: [] };
    /* With no card left to offer, the rest is half as long. */
    if (!cards.length) s.from = t + REST_MS / 2;
    fit(night, s.wave, s.has);
  }
  /* Whether seat `n` may still take card `c` of the rest under way. */
  function free(n, c) {
    const r = s.rest, name = r && r.cards[c], x = s.seats[n];
    if (!name || !x || x.game || r.took[n] >= 0) return false;
    return ROOM_CARDS[name].fire ? r.by[c] < 0 : x.ember < ROOM_CARDS.ember.most;
  }
  /* Every person here has chosen, or has nothing left to choose: the wave need not wait. */
  function ready(t) {
    const waits = s.seats.some((x, n) => !x.game && !x.away && s.rest.cards.some((_, c) => free(n, c)));
    if (!waits) s.from = Math.min(s.from, t + READY_MS);
  }
  /* With ember, every so many words of a seat scatter one more: the
     nearest the fire on its own side, and failing that the nearest in the
     light, that nobody has begun. */
  function second(n, t) {
    const x = s.seats[n], w = wave(), ms = t - s.from;
    if (!x.ember || ++x.words % EMBER[Math.min(EMBER.length, x.ember) - 1]) return;
    let best = -1, at = Infinity;
    for (let i = w.lo; i < w.hi; i++) {
      const c = night.list[i];
      if (s.by[i] !== ALIVE || ms < c.born || ms > c.home + SETTLE_MS || holder(i, t) >= 0) continue;
      if (c.seat !== n && !inReach(c, ms)) continue;
      const p = placeOf(c, ms) + (c.seat === n ? 0 : 2);
      if (p < at) { at = p; best = i; }
    }
    if (best < 0) return;
    s.by[best] = n; x.got++; if (night.list[best].seat !== n) x.helped++;
  }
  const done = () => { const w = wave(); for (let i = w.lo; i < w.hi; i++) if (s.by[i] === ALIVE) return false; return true; };
  function to(t) {
    for (let guard = 0; guard < 4000 && !s.over; guard++) {
      const e = next();
      if (e.who < 0 || e.at > t) break;
      const c = night.list[e.who];
      if (e.away >= 0) { s.seats[e.away].away = e.at; s.version++; continue; }
      if (e.by === -2) { s.by[e.who] = BURNED; s.version++; }
      else if (e.home) {
        const x = s.seats[c.seat], takes = x.away ? 0 : Math.min(c.takes, mayLose(seats.length, s.seats.filter((y) => !y.game).length) - x.lost);
        s.version++;
        if (takes <= 0) s.by[e.who] = BURNED;
        else {
          s.by[e.who] = HOME; s.logs = Math.max(0, s.logs - takes); s.lostIn += takes; x.lost += takes;
          if (s.logs <= 0) { s.over = "out"; break; }
        }
      } else { s.by[e.who] = e.by; s.seats[e.by].got++; if (e.by !== c.seat) s.seats[e.by].helped++; s.version++; }
      if (done()) endWave(e.at);
    }
    s.now = Math.max(s.now, t);
  }
  function holder(i, t) { const h = s.held.find((x) => x[0] === i && x[2] > t); return h ? h[1] : -1; }
  /* Whether seat `n` may type creature `i` at `t`: it is out, it is not
     yet settled, and it is on the seat's own side or in the light. */
  function open(n, i, t) {
    const c = night.list[i], w = wave();
    if (!c || i < w.lo || i >= w.hi || s.by[i] !== ALIVE) return false;
    const ms = t - s.from;
    if (ms < c.born - 300 || ms > c.home + SETTLE_MS) return false;
    return c.seat === n || inReach(c, ms);
  }

  return {
    s, night, to,
    save: () => structuredClone(s),
    /* The room wakes on an even beat, so that a word heard never moves
       its alarm; what fell due meanwhile is settled at its own moment. */
    wake() { return s.over ? null : start + (Math.floor((s.now - start) / WAKE_MS) + 1) * WAKE_MS; },
    soon: () => null,
    /* Taken up from an older copy: what everyone is told next is newer
       than anything they have. Nothing is forgiven, since a creature's
       moment does not depend on who was listening. */
    woke() { s.version += 1000; },
    /* A word begun, so that it is this seat's for a moment. */
    mine(n, { i }, t) {
      to(t);
      const x = s.seats[n];
      if (s.over || !x || x.game || !open(n, i, t)) return false;
      const h = holder(i, t);
      if (h >= 0 && h !== n) return false;
      s.held = s.held.filter((y) => y[2] > t && y[0] !== i && y[1] !== n);
      s.held.push([i, n, Math.round(t + CLAIM_MS)]);
      x.last = t; x.away = 0;
      s.version++;
      return true;
    },
    /* A word typed to its end. Refused when another seat holds it, or when
       it follows the seat's last sooner than hands could type it. */
    word(n, { i }, t) {
      to(t);
      const x = s.seats[n];
      if (s.over || !x || x.game || !open(n, i, t)) return false;
      const h = holder(i, t), c = night.list[i];
      if (h >= 0 && h !== n) return false;
      if (t - x.word < (c.min / keysPerSec) * 600) return false;
      x.last = x.word = t; x.away = 0; s.by[i] = n; x.got++; if (c.seat !== n) x.helped++;
      second(n, t);
      s.version++;
      if (done()) endWave(t);
      return true;
    },
    /* A card's word begun, so that the others see who is at it. Nothing is held by it. */
    pick(n, { c }, t) {
      to(t);
      if (s.over || !s.rest || t >= s.from || !free(n, c)) return false;
      s.rest.begun = s.rest.begun.filter((b) => b[1] !== n);
      s.rest.begun.push([c, n]);
      s.seats[n].last = t; s.version++;
      return true;
    },
    /* A card taken: its word typed to its end. Where two finish one card
       for the fire, the first the room hears has it, and the other is
       refused and may take another. Refused too when it comes sooner
       after the rest began than hands could type it. */
    card(n, { c }, t) {
      to(t);
      if (s.over || !s.rest || t >= s.from || !free(n, c)) return false;
      const r = s.rest, name = r.cards[c], x = s.seats[n];
      if (t - r.at < (name.length / keysPerSec) * 600) return false;
      r.took[n] = c; r.begun = r.begun.filter((b) => b[1] !== n && !(ROOM_CARDS[name].fire && b[0] === c));
      if (ROOM_CARDS[name].fire) {
        r.by[c] = n; s.has[name] = (s.has[name] || 0) + 1;
        if (name === "kindle") s.logs = Math.min(mostLogs(seats.length), s.logs + 1);
        if (name === "flare") s.flares++;
        fit(night, s.wave, s.has);
      } else x.ember++;
      x.last = t; s.version++;
      ready(t);
      return true;
    },
    /* The flare: everything in the light, for everyone. */
    flare(n, _m, t) {
      to(t);
      const x = s.seats[n], w = wave();
      if (s.over || !x || x.game || s.flares <= 0) return false;
      s.flares--;
      for (let i = w.lo; i < w.hi; i++) { const c = night.list[i]; if (s.by[i] === ALIVE && t - s.from >= c.ring && t - s.from <= c.home + SETTLE_MS) s.by[i] = FLARED; }
      x.last = t; x.away = 0; s.version++;
      if (done()) endWave(t);
      return true;
    },
    /* A person who left, or whose connection dropped, and one who is back. */
    give(i, game, t, pace) { to(t); const x = s.seats[i]; if (!x || x.game === game) return; void pace; x.game = game; x.since = t; x.last = t; x.away = 0; s.version++; if (s.rest && t < s.from) ready(t); },
  };
}
