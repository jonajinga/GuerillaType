/* Boss Battle's rules (plans/games.md, section 4, "Boss Battle:
   rebuild"). No page, no clock and no words of its own: the game
   (games/boss.js) hands it the words, the keys and the time, and draws
   what it says happened. scripts/check-balance.mjs plays the same rules
   with a scripted typist and holds the win rates to a band.

   THE ROUND. Five bosses, three hearts. A finished word hits for its
   letters, more with a combo. Each boss has one rule of its own (`rule`,
   below) and strikes on a clock. In the clock's last moments it winds
   up, a guard word stands beside the word in hand, and a line under the
   word in hand begins to shrink. Finishing that word while the line
   lasts is a counter: it stops the strike and hits three times as hard.
   The guard word, typed before the strike lands, stops it too and
   staggers the boss. Doing neither costs a heart.

   So there are two times and not one. A person who presses on needs no
   time to see and choose, and with one time for both, a quick typist
   could always finish the word and never had to think. The line is
   counted in keys alone, so at every pace the question is the same:
   are there few enough letters left?

   PACE. One number, 15 to 130, chosen before the round, and the same to
   the end. Every time below is made from two parts: what a person needs
   to see a thing and choose (seeMs), and what their keys take (keyMs).
   Neither part alone is fair at both ends: eyes do not get ten times
   quicker from 15 to 130, and keys do.

   ONE AT A TIME (`calm`). The same bosses with no clock and no hearts.
   The wind-up comes after a few words and waits. What is risked is care
   and not time: a counter must be typed without a wrong key, or it does
   nothing. */

import { keyMs, paceWeight } from "./pace.js";

export const HEARTS = 3;
export const COMBO_MOST = 10;
export const COUNTER = 3;            // a counter's hit, in ordinary hits
export const STAGGER = 1.5;          // a hit on a staggered boss
export const STAGGER_MS = 2000;
export const ARRIVE_MS = 2200;       // a boss walks in, and its rule is read
export const FALL_MS = 1500;
export const HEAL = 6;               // The Typo, a wrong key
export const BITE = 2, BITE_FROM = 4; // The Backspace: letters eaten, and from how many
export const GRACE_MS = 600;         // The Slow Key: to read a new word
export const CAPS_EVERY = 6;         // The Stuck Shift: every sixth word all capitals
export const CALM_WORDS = 3;         // One at a time: words between wind-ups
export const PAR_MS = 180000;        // a win quicker than this scores for it

/* What seeing something new takes, at a pace; pace.js has what a key takes. */
export const seeMs = (pace) => 800 * Math.pow(20 / pace, 0.48);

/* `health` is in letters typed at pace 50, `rest` the ms from one
   strike to the next wind-up at pace 50, and `len` the lengths of its words. `rule` is said as it arrives;
   `calm`, where it is there, is the rule with no clock. */
/* The icon is the camp's boss's (social/shared-boss.js), which goes by the
   same names; here each boss is drawn. */
export const BOSSES = [
  { id: "typo", name: "The Typo", icon: "bug", health: 110, rest: 7000, len: [3, 5], rule: "Every wrong key heals it." },
  { id: "slow", name: "The Slow Key", icon: "turtle", health: 125, rest: 7000, len: [5, 7], rule: "Do not pause. It strikes when the ring runs out.", calm: "It waits for you. Its words are longer." },
  { id: "shift", name: "The Stuck Shift", icon: "arrow-big-up", health: 120, rest: 6000, len: [4, 7], rule: "Its words have capitals. Type them as shown." },
  { id: "back", name: "The Backspace", icon: "delete", health: 125, rest: 6000, len: [5, 8], rule: "Be quick, or its jaw eats two letters.", calm: "A wrong key loses your last two letters." },
  { id: "dead", name: "The Deadline", icon: "alarm-clock", health: 0, rest: 5300, len: [2, 10], rule: "Finish the sentences before the bar fills.", calm: "Type the sentences to the end." },
];
export const DEADLINE_KEYS_MS = 30000; // the sentences, typed at the pace

/* The guard words' lengths at a pace: longer for quick hands, so that
   the guard is won by typing and not by quick eyes. */
export const guardLengths = (pace) => (pace < 45 ? [3, 4] : pace < 85 ? [4, 5] : [5, 7]);
export const CHOOSE_MS = 220;        // to choose, once it is seen
export const LINE_KEYS = 4.5;        // how long the counter's line lasts

/* What a guard allows beyond seeing, choosing and its own keys, in keys.
   It grows with the pace, since a slip of attention costs a quick
   typist more keys than a slow one. Found by measuring. */
export const spareKeys = (pace) => 0.0275 * pace - 0.4;

/* The times of a round at a pace. */
export function times(pace) {
  const key = keyMs(pace), see = seeMs(pace);
  return {
    wind: (letters) => Math.round(see + CHOOSE_MS + key * (letters + spareKeys(pace))),
    line: Math.round(key * LINE_KEYS),
    patience: Math.round(see * 0.7 + key * 3.9),
    bite: Math.round(see * 1.1 + key * 8),
    rest: (b) => Math.round(b.rest * Math.pow(pace / 50, 0.15)),
  };
}

export const mult = (combo) => 1 + Math.min(combo, COMBO_MOST) / 10;
/* A letter's damage: the same effort does the same harm at every pace,
   which is also what lets a slow and a quick player share a boss. The
   effort is a word's: its keys, and the moment to take the word in. */
const wordMs = (pace) => 5 * keyMs(pace) + Math.max(keyMs(pace), seeMs(pace) * 0.6);
export const letterWorth = (pace) => wordMs(pace) / wordMs(50);

/* The five in their order; after a first win, shuffled, with The
   Deadline always last. */
export function bossOrder(rand, shuffled) {
  const o = [0, 1, 2, 3];
  if (shuffled) for (let i = 3; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
  return [...o, 4];
}

/* A battle.
     pace       15 to 130
     rand       () => 0..1
     word       ({ min, max, avoid }) => a word
     guard      (length, avoid) => a guard word; avoid(letter) refuses a first key
     sentences  (keys) => sentences of about that many keys in all
     same       (typed, wanted) => is it the right key
     order      from bossOrder
     capitals   may The Stuck Shift ask for a word all in capitals
     calm       One at a time
     on         (name, detail) => what happened, as it happens
     raid       a seat in a raid (games/raid-rules.js): { strikes }, where
                strikes(boss, i) is the ms from the fight's start to its
                strike i. The room holds the boss's health, who is down
                and what falls when; this seat's words, choices and
                combo are its own. The room's word comes in by health(),
                hearts(), stagger(), fall() and next(). */
export function makeBattle({ raid = null, pace, rand, word, guard, sentences, same = (a, b) => a === b, order = [0, 1, 2, 3, 4], capitals = true, calm = false, on = () => {} }) {
  const T = times(pace), worth = letterWorth(pace);
  const s = {
    t: 0, phase: "arrive", left: ARRIVE_MS, at: 0,
    hearts: calm ? 0 : HEARTS, hp: 0, hpMax: 1, strikeNo: 0, safe: false,
    clock: 0, span: 1, wind: false, windMs: 0, guardLen: 0, winding: 0, stagger: 0, grow: 0,
    word: "", typed: 0, next: "", clean: true,
    guard: "", guarded: 0, target: "word",
    combo: 0, bestCombo: 0, words: 0, dealt: 0, beaten: 0,
    counters: 0, guards: 0, strikes: 0, pauses: 0, missed: 0, right: 0, wrong: 0,
    idle: 0, reading: 0, bite: 0, since: 0, caps: 0, spotless: 0, wrongHere: 0,
    lines: [], line: 0, place: 0, over: "",
    lost: [],            // where each heart went: { boss, why, length }
  };
  const boss = () => BOSSES[order[s.at]];
  const is = (id) => boss().id === id;
  const fighting = () => s.phase === "fight";

  /* ---- the words ---- */
  function dress(w) {
    if (!is("shift")) return w;
    s.caps++;
    return capitals && s.caps % CAPS_EVERY === 0 ? w.toLocaleUpperCase() : w[0].toLocaleUpperCase() + w.slice(1);
  }
  const draw = () => { const [min, max] = boss().len; return dress(word({ min, max })); };
  function lineWord(ahead) {
    let l = s.line, p = s.place + ahead;
    while (l < s.lines.length && p >= s.lines[l].length) { p -= s.lines[l].length; l++; }
    return l < s.lines.length ? s.lines[l][p] : "";
  }
  function deal() {
    s.typed = 0; s.clean = true; s.reading = s.t; s.lineOn = false;
    if (is("dead")) { s.word = lineWord(0); s.next = ""; }
    else { s.word = s.next || draw(); s.next = draw(); }
    on("word", { word: s.word });
  }

  /* ---- a boss ---- */
  /* The next wind-up lasts as long as its guard word asks for. */
  function ready() {
    if (raid) {
      const [a, b] = guardLengths(pace);
      s.guardLen = a + Math.floor(rand() * (b - a + 1));
      s.windMs = T.wind(s.guardLen);
      s.span = raid.strikes(order[s.at], s.strikeNo);
      s.quiet = Math.max(0, s.span - s.windMs);
      return;
    }
    const [a, b] = guardLengths(pace);
    s.guardLen = a + Math.floor(rand() * (b - a + 1));
    s.windMs = T.wind(s.guardLen);
    s.span = s.quiet + s.windMs;
  }
  function arrive() {
    const b = boss();
    Object.assign(s, { phase: "arrive", left: ARRIVE_MS, clock: 0, wind: false, stagger: 0, grow: 0, word: "", next: "", typed: 0, guard: "", guarded: 0, target: "word", idle: 0, bite: 0, since: 0, wrongHere: 0 });
    if (is("dead")) {
      const keys = calm ? 150 : Math.round(DEADLINE_KEYS_MS / keyMs(pace));
      s.lines = sentences(keys).map((x) => x.split(" "));
      s.line = 0; s.place = 0;
      const letters = s.lines.flat().reduce((n, w) => n + [...w].length, 0);
      s.hpMax = letters * worth;
      /* One long bar, which a guard or a counter pushes back. */
      s.quiet = Math.round((letters + s.lines.flat().length) * keyMs(pace) * 0.36);
    } else {
      s.hpMax = b.health;
      s.quiet = T.rest(b);
    }
    s.strikeNo = 0; s.safe = false;
    ready();
    s.hp = s.hpMax;
    on("arrive", { boss: b, line: calm && b.calm ? b.calm : b.rule });
  }
  /* The clock after a strike met or landed: from nothing, or for The
     Deadline back by one rest, since its bar is long. */
  function rewind() {
    if (raid) {
      /* The clock is everyone's, and runs on: this seat is safe until the
         strike has passed. */
      s.wind = false; s.winding = 0; s.guard = ""; s.guarded = 0; s.target = "word"; s.idle = 0;
      return;
    }
    ready();
    s.wind = false; s.winding = 0; s.guard = ""; s.guarded = 0; s.target = "word"; s.since = 0; s.idle = 0;
    s.clock = is("dead") ? Math.max(0, s.quiet - T.rest(boss())) : 0;
  }
  function windUp() {
    s.wind = true; s.winding = 0; s.lineOn = true;
    /* Its first key is not among the letters still to type, so no key
       could mean either word. */
    const rest = [...s.word].slice(s.typed);
    s.guard = guard(s.guardLen, (ch) => rest.some((c) => same(ch, c.toLocaleLowerCase()) || same(c.toLocaleLowerCase(), ch)));
    s.guarded = 0;
    on("wind", { guard: s.guard, word: s.word, ms: s.windMs, line: T.line });
  }
  function stagger() {
    rewind();
    if (raid) { s.safe = true; return; }
    s.stagger = STAGGER_MS;
    on("stagger");
  }
  function loseHeart(why) {
    s.hearts--; s.combo = 0; s.strikes++;
    if (why === "pause") s.pauses++;
    s.lost.push({ boss: boss().id, why, length: [...s.word].length });
    if (s.hearts <= 0 && !raid) { s.phase = "over"; s.over = "lost"; }
    on("strike", { why, hearts: s.hearts });
    if (s.over) on("over", { won: false });
  }
  function hurt(points, counter) {
    if (raid) {
      s.dealt += points;
      s.hp = Math.max(0, s.hp - points);
      on("hit", { points, counter, combo: s.combo, staggered: s.stagger > 0 });
      return false;
    }
    const d = Math.min(points, s.hp);
    s.hp -= d; s.dealt += d;
    s.grow = Math.max(0, s.grow - 0.5);
    on("hit", { points: d, counter, combo: s.combo, staggered: s.stagger > 0 });
    if (s.hp > 1e-6) return false;
    s.hp = 0; s.beaten++;
    if (!s.wrongHere) s.spotless++;
    Object.assign(s, { phase: "fall", left: FALL_MS, wind: false, guard: "", word: "", next: "", typed: 0 });
    on("beaten", { boss: boss(), last: s.at === order.length - 1 });
    return true;
  }
  function finishWord() {
    const n = [...s.word].length;
    s.words++;
    s.combo = s.clean ? s.combo + 1 : 0;
    s.bestCombo = Math.max(s.bestCombo, s.combo);
    const counter = s.wind && (calm ? s.clean : s.lineOn && s.winding <= T.line);
    const spoiled = calm && s.wind && !s.clean;
    if (counter) s.counters++;
    const by = spoiled ? 0 : counter ? COUNTER : s.stagger > 0 ? STAGGER : 1;
    /* The Deadline's health is its sentences, so a combo adds nothing. */
    const points = n * worth * by * (is("dead") ? 1 : mult(s.combo));
    if (counter && raid) s.safe = true;
    if (calm && s.wind) rewind(); else if (counter) rewind();
    s.since++;
    if (is("dead")) { s.place++; if (s.place >= s.lines[s.line].length) { s.place = 0; s.line++; } }
    if (spoiled) on("spoiled");
    /* A raid's Deadline has more sentences for as long as it stands. */
    if (raid && is("dead") && !lineWord(0)) { s.lines = sentences(60).map((x) => x.split(" ")); s.line = 0; s.place = 0; }
    const down = hurt(is("dead") && !raid && !lineWord(0) ? s.hp : points, counter);
    /* With no clock, a stagger lasts for one word. */
    if (calm) s.stagger = 0;
    if (!down) { deal(); if (calm && !s.wind && s.since >= CALM_WORDS) windUp(); }
  }

  arrive();
  return {
    s, times: T,
    boss,
    /* One key: "ok", "done" (a word is finished), "bad", or "ignore". */
    key(ch) {
      if (!fighting() || !s.word || (raid && s.hearts <= 0)) return "ignore";
      s.idle = 0;
      const letters = [...s.word];
      if (ch === " " && !s.typed && !s.guarded) return "ignore";
      if (s.target === "guard" || (s.guard && !same(ch, letters[s.typed]) && same(ch, [...s.guard][0]))) {
        const g = [...s.guard];
        if (same(ch, g[s.guarded])) {
          s.target = "guard"; s.guarded++; s.right++;
          if (s.guarded < g.length) return "ok";
          s.guards++;
          on("guard");
          stagger();
          return "done";
        }
      } else if (same(ch, letters[s.typed])) {
        s.typed++; s.right++;
        if (s.typed < letters.length) return "ok";
        finishWord();
        return "done";
      }
      s.wrong++; s.wrongHere++; s.combo = 0;
      if (s.target === "word") s.clean = false;
      if (is("typo")) { s.hp = Math.min(s.hpMax, s.hp + HEAL); s.grow = Math.min(4, s.grow + 1); on("heal"); }
      if (calm && is("back") && s.target === "word" && s.typed) { s.typed = Math.max(0, s.typed - BITE); on("bite"); }
      return "bad";
    },
    /* Backspace takes back a letter; Enter lets go of what is typed. */
    back(all) {
      if (!fighting()) return;
      s.idle = 0;
      if (s.target === "guard") { s.guarded = all ? 0 : s.guarded - 1; if (s.guarded <= 0) { s.guarded = 0; s.target = "word"; } }
      else s.typed = all ? 0 : Math.max(0, s.typed - 1);
    },
    step(dt) {
      if (s.phase === "over") return;
      s.t += dt;
      if (s.phase !== "fight") {
        s.left -= dt;
        if (s.left > 0 || (raid && s.phase === "fall")) return;
        if (s.phase === "arrive") { s.phase = "fight"; on("fight"); deal(); return; }
        if (s.at === order.length - 1) { s.phase = "over"; s.over = "won"; on("over", { won: true }); return; }
        s.at++;
        arrive();
        return;
      }
      if (calm) return;
      if (s.stagger > 0) s.stagger = Math.max(0, s.stagger - dt);
      s.clock += dt;
      if (raid) {
        if (s.wind) s.winding += dt;
        else if (!s.safe && s.hearts > 0 && s.clock >= s.quiet) windUp();
        if (s.clock >= s.span) {
          const hit = !s.safe && s.hearts > 0;
          rewind(); s.safe = false; s.strikeNo++; ready();
          if (hit) loseHeart("strike");
        }
      } else if (s.wind) s.winding += dt;
      else if (s.clock >= s.quiet) windUp();
      if (!raid && s.wind && s.clock >= s.span) { rewind(); loseHeart("strike"); if (s.over) return; }
      if (is("slow") && !s.wind && s.hearts > 0) {
        if (s.t - s.reading > GRACE_MS) s.idle += dt;
        if (s.idle > T.patience) { s.idle = 0; loseHeart("pause"); if (s.over) return; }
      }
      if (is("back")) {
        s.bite += dt;
        if (s.bite >= T.bite) { s.bite = 0; const eats = s.typed >= BITE_FROM; if (eats) s.typed -= BITE; on("bite", { eats }); }
      }
    },
    /* The room's word, in a raid. */
    health(hp, max) { s.hp = hp; if (max) s.hpMax = max; },
    hearts(n) { const was = s.hearts; s.hearts = n; if (was <= 0 && n > 0) { s.typed = 0; s.idle = 0; s.target = "word"; if (fighting() && !s.word) deal(); } },
    stagger() { s.stagger = STAGGER_MS; on("stagger"); },
    fall() { if (s.phase === "fall") return; s.beaten++; Object.assign(s, { phase: "fall", left: FALL_MS, wind: false, guard: "", word: "", next: "", typed: 0 }); on("beaten", { boss: boss(), last: s.at === order.length - 1 }); },
    next() { s.at++; arrive(); },
    /* Someone who comes in when the raid is under way. */
    come(at, strike, hearts) { s.at = at; s.beaten = at; arrive(); s.strikeNo = strike; s.hearts = hearts; ready(); },
    /* 10 a point of a boss's health, 250 a counter, 50 a guard, 500 a
       heart, 20 a second under three minutes, times the pace. Health
       won back is not paid twice. */
    score() {
      let gone = 0;
      for (let i = 0; i < s.beaten; i++) gone += BOSSES[order[i]].health || 100;
      if (s.over !== "won" && s.phase !== "fall") gone += (s.hpMax - s.hp) * (is("dead") ? 100 / s.hpMax : 1);
      if (calm) return Math.round(gone * 10 + s.counters * 100 + s.spotless * 500);
      const won = s.over === "won";
      return Math.round((gone * 10 + s.counters * 250 + s.guards * 50 + (won ? s.hearts * 500 + Math.max(0, (PAR_MS - s.t) / 1000) * 20 : 0)) * paceWeight(pace));
    },
  };
}
