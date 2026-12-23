/* Catch the Word's rules (games/catch.js draws them): when a word comes,
   how long it falls, what a miss costs, and when a round is over. No page
   here, so the balance gate (scripts/check-balance.mjs) plays the same
   rules.

   THE FORMS, by the mode's id in src/_data/games.js:
     classic, defuse     90 seconds at a pace (games/pace.js), won by
                         whoever still has a life at the end.
     sprint              60 seconds, no lives. The next word comes when
                         one is caught, so the minute is full at any speed.
     classic-endless, defuse-endless
                         as these were until December 22, 2026, curve and
                         all, so that their bests go on meaning what they
                         meant.

   Difficulty is a function of time, or of the words defused, never of how well the round is going. */
import { PACE, clampPace, keyMs } from "./pace.js";
import { readMs } from "./storm-rules.js";

export const LIVES = 3;
export const SPRINT_MS = 60000;
export const ROUND_MS = 90000;

/* Bonus words: an ordinary target with a box around it; the word names
   what it does. Every EVERY catches, in turn. */
export const POWER = {
  EVERY: 8,
  FREEZE_MS: 5000,
  CLEAR_PAYOUT: 0.5,
  CYCLE: ["freeze", "clear"],
  WORDS: { freeze: "freeze", clear: "clear" },
  MODES: ["classic", "sprint", "classic-endless"],
};

/* The combo multiplier: wide tiers, so one slip does not undo a run. */
export function multiplier(combo) {
  if (combo >= 20) return 3;
  if (combo >= 10) return 2;
  if (combo >= 5) return 1.5;
  return 1;
}
export const points = (word, combo) => Math.round(10 * [...word].length * multiplier(combo));

/* ---- Classic and Sprint: by the seconds played ---- */
export const lengths = (t) => [[3, 5], [3, 7], [4, 9], [5, 12]][Math.min(3, Math.floor(t / 20))];
export const gapMs = (t) => Math.max(900, 2400 - t * 20);
export const fallMs = (t) => Math.max(4000, 9000 - t * 55);
/* Sprint: a caught word brings the next, no sooner than FLOOR_MS after
   the last one came, and there are always LEAST to choose between. */
export const SPRINT = Object.freeze({ FLOOR_MS: 250, LEAST: 2 });

/* ---- Defuse: the bar for a word, and the lengths, by words defused ---- */
export const defuseMs = (len, n) => (3000 + 450 * len) * Math.max(0.45, Math.pow(0.96, n));
export const defuseLengths = (n) => (n < 5 ? [3, 5] : n < 12 ? [4, 7] : n < 20 ? [5, 9] : [6, 12]);

/* ---- a pace: a share of what a typist at it can do ----
   A word costs its keys and a moment to read it. Classic asks for a
   share of that time, under a half at first and twice all of it at the
   end; the first 20 seconds bring one word at a time. A quick typist's
   bonus words clear the sky sooner, so a quicker pace is asked a little
   more (QUICK). Defuse gives each word a number of times what it costs,
   fewer as the round goes on, and BLINK_MS over, since a moment's lapse
   is as long for a quick typist as for a slow one. */
export const PACED = Object.freeze({
  OPENING_MS: 20000,
  NEXT_MS: 500,
  LOAD: [[0, 0.45], [20, 0.75], [55, 1.36], [90, 2.1]],
  SPARE_MS: [6500, 2500],
  SLACK: [[0, 2.4], [30, 1.17], [60, 0.93], [90, 0.81]],
  BLINK_MS: 300,
  QUICK: 0.0015,
  REST_MS: 450,
});
const paceOr = (pace) => (pace == null ? PACE.start : clampPace(pace));
export const typeMs = (text, pace) => [...text].length * keyMs(paceOr(pace)) + readMs(paceOr(pace));
/* A figure read off a list of [seconds, value]. */
function at(points_, ms) {
  const s = Math.max(0, ms / 1000);
  for (let i = 1; i < points_.length; i++) {
    const [a, b] = [points_[i - 1], points_[i]];
    if (s <= b[0]) return a[1] + ((b[1] - a[1]) * (s - a[0])) / (b[0] - a[0]);
  }
  return points_[points_.length - 1][1];
}
export const pacedGapMs = (text, ms, pace) => typeMs(text, pace) / (at(PACED.LOAD, ms) * (0.94 + paceOr(pace) * PACED.QUICK));
export const pacedFallMs = (text, ms, pace) => typeMs(text, pace) * 1.2 + PACED.SPARE_MS[0] + (PACED.SPARE_MS[1] - PACED.SPARE_MS[0]) * Math.min(1, ms / ROUND_MS);
export const pacedDefuseMs = (text, ms, pace) => typeMs(text, pace) * at(PACED.SLACK, ms) + PACED.BLINK_MS;

/* A paced round needs its pile, so it always has room for five. */
export const pacedMost = (w) => Math.max(5, catchMost(w));
export const catchMost = (w) => Math.max(3, Math.min(8, Math.floor(w / 120)));

/* ---- the round ----
   step(dt, now, most) moves time on, `most` being how many words the
   stage has room for. caught(w) takes a word that was typed in full and
   returns the words a `clear` took with it.

   `pick({ min, max, avoid })` gives a word and `keyOf(word)` its first
   key; no two words on screen share one. `on` is told of:
     "spawn" w            a word came
     "miss" w             a word landed, or its bar ran out
     "pass" w             a bonus word went by, for no loss
     "thaw"               a freeze is over
     "over" why           "time" (the clock ran out), "won" or "lost" */
export function makeRound({ mode, pace = null, pick, keyOf = (w) => w[0], on = () => {}, rand = Math.random, restMs = PACED.REST_MS }) {
  const endless = mode.endsWith("-endless");
  const kind = mode.replace("-endless", "");
  const single = kind === "defuse", sprint = kind === "sprint";
  const paced = !endless && (kind === "classic" || single);
  const powered = POWER.MODES.includes(mode);
  const lasts = endless ? Infinity : sprint ? SPRINT_MS : ROUND_MS;
  const powerWords = Object.values(POWER.WORDS);
  let live = [], nextId = 1, over = false;
  let lives = LIVES, caught = 0, missed = 0, clock = 0;
  let spawnIn = 0, frozenMs = 0, nextPowerAt = POWER.EVERY, powerCount = 0, last = -Infinity, opened = false;

  const taken = () => new Set(live.map((w) => keyOf(w.text)));
  const end = (why) => { over = true; on("over", why); };

  function word([min, max], also = []) {
    const used = taken();
    return pick({ min, max, avoid: (w) => used.has(keyOf(w)) || also.includes(w) });
  }
  function put(text, more) {
    const w = { id: nextId++, text, p: 0, power: null, ...more };
    live.push(w);
    last = clock;
    on("spawn", w);
    return w;
  }
  function spawn(now, most) {
    const t = now / 1000;
    if (single) {
      if (live.length) return false;
      const text = word(paced ? lengths(t) : defuseLengths(caught), powerWords);
      if (!text) return false;
      const total = paced ? pacedDefuseMs(text, now, pace) : defuseMs(text.length, caught);
      return put(text, { total, left: total });
    }
    if (live.length >= most) return false;
    const fall = (text) => (paced ? pacedFallMs(text, now, pace) : fallMs(t));
    if (powered && caught >= nextPowerAt && !live.some((w) => w.power)) {
      const power = POWER.CYCLE[powerCount % POWER.CYCLE.length], text = POWER.WORDS[power];
      if (!taken().has(keyOf(text))) {
        powerCount++;
        nextPowerAt = caught + POWER.EVERY;
        return put(text, { power, fallMs: fall(text) });
      }
    }
    const text = word(lengths(t), powerWords);
    return text ? put(text, { fallMs: fall(text) }) : false;
  }

  function miss(w, now) {
    live = live.filter((o) => o !== w);
    if (w.power) { on("pass", w); return; }
    missed++;
    if (!sprint) lives--;
    if (single) spawnIn = PACED.REST_MS;
    on("miss", w);
    if (!sprint && lives <= 0) end("lost");
  }

  return {
    get live() { return live; },
    get lives() { return lives; },
    get over() { return over; },
    get frozenMs() { return frozenMs; },
    get counts() { return { caught, missed, powerCount, nextPowerAt }; },
    single, sprint, endless, lasts,
    start(most = 8) {
      const w = spawn(0, most);
      spawnIn = paced ? pacedGapMs(w ? w.text : "word", 0, pace) : gapMs(0);
    },
    step(dt, now, most = 8) {
      if (over) return;
      clock = now;
      if (now >= lasts) { end(paced ? "won" : "time"); return; }
      if (frozenMs > 0) {
        frozenMs = Math.max(0, frozenMs - dt);
        if (!frozenMs) on("thaw");
        return;
      }
      for (const w of live.slice()) {
        if (single) { w.left -= dt; if (w.left <= 0) miss(w, now); } else { w.p += dt / w.fallMs; if (w.p >= 1) miss(w, now); }
        if (over) return;
      }
      if (single) {
        if (live.length) return;
        spawnIn -= dt;
        if (spawnIn <= 0) spawn(now, most);
        return;
      }
      if (paced) {
        const opening = now < PACED.OPENING_MS;
        if (opening && live.length) return;
        /* The opening's last word holds back nothing after it. */
        if (!opening && !opened) { opened = true; spawnIn = Math.min(spawnIn, PACED.NEXT_MS); }
        if (!live.length) spawnIn = Math.min(spawnIn, PACED.NEXT_MS);
        spawnIn -= dt;
        if (spawnIn > 0) return;
        const w = spawn(now, most);
        if (w) spawnIn = opening ? PACED.NEXT_MS : pacedGapMs(w.text, now, pace);
        return;
      }
      if (sprint && live.length < SPRINT.LEAST) spawnIn = Math.min(spawnIn, SPRINT.FLOOR_MS - (now - last));
      spawnIn -= dt;
      if (spawnIn <= 0) { spawn(now, most); spawnIn = gapMs(now / 1000); }
    },
    caught(w) {
      caught++;
      live = live.filter((o) => o !== w);
      if (single) spawnIn = restMs;
      if (sprint) spawnIn = Math.min(spawnIn, Math.max(0, SPRINT.FLOOR_MS - (clock - last)));
      if (w.power === "freeze") frozenMs = POWER.FREEZE_MS;
      if (w.power !== "clear") return [];
      const rest_ = live.filter((o) => !o.power);
      caught += rest_.length;
      live = live.filter((o) => o.power);
      return rest_;
    },
  };
}
