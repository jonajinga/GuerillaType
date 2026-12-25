/* The game boards' checks (plans/boards.md, "Game boards"): what the
   account service (workers/api/src/lb/games.ts) asks of a round before
   it goes on a board. Shared with the gate and the Worker's tests, so
   the rules are written once.

   A round arrives with its ticket's seed and the log the game shell kept
   (games/shell.js): every key the round was given, with its time in the
   round, and what the game said of it. The log is

     { t: [ms, ...], k: "keys", r: "results" }

   t the time since the event before (the first since the round began),
   k one character for each event (a key, "\b" or "\u007f" for
   Backspace, "\n" for Enter, "\u0001" for a mark: a dispatch or a hole
   begun), and r one character for each: "r" a right key, "x" a wrong
   one, "-" anything else. `v` beside them is LOG_RULES (log-rules.js): a log with none
   is from a page opened before a slip could be put right by the right
   key alone, and Typing Golf's keys are judged by the rule that page had.
   REMOVE THE OLD RULE AFTER JANUARY 25, 2027.

   What is checked, for every board:
     - the log reads, and is not longer than a round can be;
     - the round's time is not before its last key, not longer than the
       ticket has existed, and, in a timed mode, not past its end;
     - ten right keys or more, as a round must have to be kept;
     - no faster than a person types: right keys a second, over the time
       to the last key, at most the speed a test is flagged at;
     - the keys' timing is a person's (engine/verify.js, timingFlags:
       the same three checks a test's replay makes).
   Then by the board's check (game-boards.js):
     replay  the round is drawn again from the seed and its keys played
             on the game's rules (ciphers-rules.js replayCiphers,
             golf-rules.js replayGolf), or the day's story told again by
             them (constellations-rules.js replayTelling). The score is
             the replay's.
     race    the text is drawn again from the seed and the language's list,
             and its keys typed again (running-line.js): the speed is that
             of its whole right words, over the time to the text's end. It
             must be the card's, and a win over the ghost. A page from
             before this rule had its speed from the right keys alone; one
             may post until RACE_OLD_UNTIL.
     bounds  the score must be one the right keys could earn.
     chain   Word chain (puzzles/chain.js replayChain): the first letter
             is drawn again from the seed and the keys typed again into
             words, each judged against the chain's words (puzzles/chain.js); no gap
             of more than a minute, since a minute with no key ends the
             run. The score is the replay's count of words, and the
             right keys are the letters of the words that counted.
     ladder  Word ladder (puzzles/ladder.js replayLadder): the day's
             ladder is drawn again from the ticket's day, and the keys
             typed again into steps, each judged against the same words.
             Only a ladder climbed to its end word is posted; the score is
             LADDER_TOP less the steps over the shortest.

   Pure. The caller hands in the pools (games/pools.js) and, for Word
   chain and Word ladder, the chain's words as a Set (pools.chainWords),
   and for Word ladder its ladders (pools.ladders, puzzles/ladder.js
   laddersOf). */

import { gameBoard, GAME_MIN_KEYS } from "./game-boards.js";
import { paceWeight } from "./pace.js";
import { replayChain } from "../puzzles/chain.js";
import { replayLadder, ladderOfDay, ladderScore, LADDER_TOP } from "../puzzles/ladder.js";
import { replayCiphers, seeded } from "./ciphers-rules.js";
import { replayGolf, course, HOLES, dailyCourse, dailyScore } from "./golf-rules.js";
import { replayTelling } from "./constellations-rules.js";
import { runningLine, howFrom, DAY } from "./running-line.js";
import { typesLetter } from "./letters.js";
import { raceText } from "./word-pool.js";
import { figureOfDay } from "./constellations-day.js";
import { golfOk, GOLF_LONG } from "./pools.js";
import { timingFlags } from "../engine/verify.js";
import { FLAG_WPM } from "../engine/limits.js";

export const GAME_LIMITS = Object.freeze({
  /* Right keys a second: FLAG_WPM, five characters a word. */
  keysPerSec: (FLAG_WPM * 5) / 60,
  maxEvents: 20000,
  /* A timed mode ends on the first frame after its time; a key in that
     frame is logged. */
  overtimeMs: 1000,
  /* The ticket's clock and the round's need not agree to the ms. */
  wallSlackMs: 2000,
  /* Typing Race: 30 words, of the lengths its word lists hold. */
  raceKeys: [60, 450],
});

/* Set at the release: a day or two past it. */
export const RACE_OLD_UNTIL = Date.parse("2026-12-29T00:00:00Z");

export const MARK = "\u0001";

/* The log as events, [[t, k, r], ...] with t the round's time, or null. */
export function readLog(log) {
  if (!log || typeof log !== "object" || !Array.isArray(log.t) || typeof log.k !== "string" || typeof log.r !== "string") return null;
  const keys = [...log.k], res = [...log.r];
  if (keys.length !== log.t.length || res.length !== keys.length || keys.length > GAME_LIMITS.maxEvents) return null;
  const out = [];
  let t = 0;
  for (let i = 0; i < keys.length; i++) {
    const d = log.t[i];
    if (!Number.isInteger(d) || d < 0 || d > 3600000) return null;
    if (!"rx-".includes(res[i])) return null;
    t += d;
    out.push([t, keys[i], res[i]]);
  }
  return out;
}

/* The reason a refused round is given: the bot checks share one name. */
/* A race's keys on its text: { credit, rights, wrongs, ms, done }, with
   `ms` the time its last letter was typed. */
export function replayRace({ text, events, how }) {
  const row = runningLine(text, how, typesLetter), out = { credit: 0, rights: 0, wrongs: 0, ms: 0, done: false };
  for (const [t, k] of events) {
    if (row.done) break;
    if (k === "\b" || k === "\u007f") { row.back(k === "\u007f"); continue; }
    if (k.length !== 1 || k < " ") continue;
    const r = row.key(k);
    if (r.res === "ignore") continue;
    if (r.res === "ok") out.rights++; else out.wrongs++;
    out.rights += r.re; out.wrongs -= r.re; out.ms = t;
  }
  out.credit = row.credit(); out.done = row.done;
  return out;
}

export function reasonFor(flags) {
  if (flags.some((f) => f.startsWith("bot_"))) return "bot";
  return flags[0] || "rejected";
}

const num = (x) => typeof x === "number" && Number.isFinite(x);

/* checkRound({ board, seed, day, log, claimed, pools, texts, wallMs })
     claimed  { score, ms, won?, count?, quit?, pace? }: the card's
     pools    { ciphers, golfShort, stories }: games/pools.js and
              games/constellations-lines.js, and { chainWords }
              for Word chain, with { ladders } for Word ladder
     texts    Typing Golf's long course: the round's nine holes
     wallMs   how long the ticket has existed
     issuedAt when it was given
   limits   optional: { flagWpm, keysPerSec, wallSlackMs, overtimeMs,
            timing } replacing those values (timing is a partial
            engine/verify.js VERIFY_LIMITS); the account service passes
            the ones it keeps private (workers/api/src/judge.ts)
   -> { ok, score, ms, acc, rights, wrongs, flags, reason, offBoard }
   offBoard: an honest round in a form the board no longer takes, a
   Ciphers Sprint from a page opened before its clock changed. It is no
   fault of the person's, and not on the board either: it ran longer than
   the rounds beside it. REMOVE AFTER JANUARY 5, 2027 (oldClock). */
/** @param {{ board: string, seed?: number, day?: string, log: any, claimed: any, pools?: any, texts?: string[] | null, wallMs?: number, issuedAt?: number, limits?: { flagWpm?: number, keysPerSec?: number, wallSlackMs?: number, overtimeMs?: number, timing?: object } }} args */
export function checkRound({ board, seed = 0, day = "", log, claimed, pools = {}, texts = null, wallMs = Infinity, issuedAt = 0, limits } = {}) {
  const flagWpm = limits?.flagWpm ?? FLAG_WPM;
  const L = {
    ...GAME_LIMITS,
    keysPerSec: limits?.keysPerSec ?? (limits?.flagWpm != null ? (flagWpm * 5) / 60 : GAME_LIMITS.keysPerSec),
    ...(limits?.wallSlackMs != null ? { wallSlackMs: limits.wallSlackMs } : {}),
    ...(limits?.overtimeMs != null ? { overtimeMs: limits.overtimeMs } : {}),
    timing: limits?.timing,
  };
  const spec = gameBoard(board);
  let flags = [], offBoard = false;
  const out = (score = 0, rights = 0, wrongs = 0, ms = 0) => {
    const keys = rights + wrongs;
    /* The old rule spares only a round with nothing else against it. */
    if (offBoard && flags.length) flags.unshift("overtime");
    return {
      ok: !flags.length, score: Math.max(0, Math.round(score)), ms: Math.max(0, Math.round(ms)),
      acc: keys ? Math.round((rights / keys) * 1000) / 10 : 0, rights, wrongs, flags: [...new Set(flags)], reason: flags.length ? reasonFor(flags) : null, offBoard: offBoard && !flags.length,
    };
  };
  if (!spec) { flags.push("no_board"); return out(); }
  const events = readLog(log);
  if (!events || !events.length) { flags.push("bad_log"); return out(); }
  const c = claimed && typeof claimed === "object" ? claimed : {};
  if (!num(c.score) || !num(c.ms) || c.score < 0 || c.ms < 0) { flags.push("mismatch"); return out(); }
  const ms = c.ms;
  const lastT = events[events.length - 1][0];
  if (ms < lastT - 2) flags.push("mismatch");
  if (ms > wallMs + L.wallSlackMs) flags.push("too_quick");
  if (spec.timed && ms > spec.timed + L.overtimeMs) flags.push("overtime");

  /* The keys, and their timing, as a test's replay judges it. */
  const keyed = events.filter((e) => e[1] !== MARK);
  const gaps = keyed.map((e, i) => ["k", i ? e[0] - keyed[i - 1][0] : 0]);
  flags.push(...timingFlags(gaps, L.timing));

  let score = c.score, rights = 0, wrongs = 0;
  if (spec.check === "replay" && spec.game === "ciphers") {
    const played = { mode: spec.mode, seed, day, pool: pools.ciphers || [], events: events.map(([t, k]) => [t, k]) };
    let rep = replayCiphers(played);
    /* The old Sprint, whose clock stopped between dispatches: judged by
       the rule it was played under. REMOVE AFTER JANUARY 5, 2027. */
    if (spec.mode === "sprint" && (flags.includes("overtime") || rep.flags.includes("overtime"))) {
      const old = replayCiphers({ ...played, oldClock: true });
      if (!old.flags.length) { rep = old; offBoard = true; flags = flags.filter((f) => f !== "overtime"); }
    }
    flags.push(...rep.flags);
    rights = rep.rights; wrongs = rep.wrongs;
    /* The card's speed points use the round's own clock, finer than the
       log's whole ms: one point a dispatch either way. */
    if (Math.abs(c.score - rep.points) > rep.decoded + 1) flags.push("mismatch");
    score = rep.points;
  } else if (spec.check === "replay" && spec.game === "golf") {
    let holes;
    if (spec.mode === "short") holes = course(pools.golfShort || [], seeded(seed >>> 0));
    else if (spec.mode === "daily") holes = dailyCourse(pools.golfShort || [], day);
    else {
      const ok = Array.isArray(texts) && texts.length === HOLES && new Set(texts).size === HOLES && texts.every((t) => golfOk(t, ...GOLF_LONG));
      if (!ok) { flags.push("bad_holes"); return out(0, 0, 0, ms); }
      holes = texts.map((text) => ({ text }));
    }
    const rep = replayGolf({ holes, events: events.map(([t, k]) => [t, k]), held: !(log.v >= 2) });
    flags.push(...rep.flags);
    rights = rep.rights; wrongs = rep.wrongs;
    if (c.score !== rep.points) flags.push("mismatch");
    /* The daily course counts whole, by its strokes over par. */
    if (spec.par && rep.holes !== HOLES) flags.push("not_finished");
    score = spec.par ? dailyScore(rep.over) : rep.points;
  } else if (spec.check === "replay" && spec.game === "starbystar") {
    const story = (pools.stories || []).find((s) => s.con === figureOfDay(day));
    if (!story) { flags.push("no_round"); return out(0, 0, 0, ms); }
    const rep = replayTelling(story, events, log.v >= 3 ? DAY : undefined);
    rights = rep.rights; wrongs = rep.wrongs; score = rep.clear;
    if (!rep.done) flags.push("not_whole");
    if (c.score !== rep.clear) flags.push("mismatch");
    if (rights < GAME_MIN_KEYS) flags.push("short");
    if (rep.ms > 0 && rights / (rep.ms / 1000) > L.keysPerSec) flags.push("too_fast");
    /* The time is to the last star: the picture may be looked at for as
       long as a person likes. */
    return out(score, rights, wrongs, rep.ms);
  } else if (spec.check === "chain") {
    const rep = replayChain({ seed, events: events.map(([t, k]) => [t, k]), words: pools.chainWords || new Set() });
    flags.push(...rep.flags);
    rights = rep.rights; wrongs = rep.wrongs;
    if (c.score !== rep.count) flags.push("mismatch");
    score = rep.count;
  } else if (spec.check === "ladder") {
    const ladder = ladderOfDay(pools.ladders || [], day);
    const rep = replayLadder({ ladder, events: events.map(([t, k]) => [t, k]), words: pools.chainWords || new Set() });
    flags.push(...rep.flags);
    rights = rep.rights; wrongs = rep.wrongs;
    if (!rep.solved && !rep.flags.length) flags.push("not_solved");
    score = rep.solved ? ladderScore(rep.steps, ladder.shortest) : 0;
    if (rep.solved && score <= 0) flags.push("bad_log");
    if (c.score !== score) flags.push("mismatch");
    if (score > LADDER_TOP) flags.push("score_bound");
  } else if (spec.check === "race" && log.v >= 3) {
    const words = pools.raceWords && typeof c.lang === "string" ? pools.raceWords(c.lang) : null;
    if (!words) { flags.push("no_round"); return out(0, 0, 0, ms); }
    const rep = replayRace({ text: raceText(words, seeded(seed >>> 0)), events: events.map(([t, k]) => [t, k]), how: howFrom(log.h) });
    rights = rep.rights; wrongs = rep.wrongs;
    const speed = rep.ms > 0 ? (rep.credit / 5) / (rep.ms / 60000) : 0, points = Math.round(speed);
    if (!rep.done) flags.push("not_whole");
    if (Math.abs(c.score - points) > 1) flags.push("mismatch");
    if (c.won !== true || speed < spec.ghost) flags.push("not_won");
    if (speed > flagWpm) flags.push("too_fast");
    score = points;
  } else {
    if (spec.check === "race" && issuedAt >= RACE_OLD_UNTIL) flags.push("bad_log");
    for (const e of events) { if (e[2] === "r") rights++; else if (e[2] === "x") wrongs++; }
    if (spec.check === "race") {
      const lastRight = [...events].reverse().find((e) => e[2] === "r");
      const at = lastRight ? lastRight[0] : 0;
      const speed = at > 0 ? Math.round((rights / 5) / (at / 60000)) : 0;
      if (rights < GAME_LIMITS.raceKeys[0] || rights > GAME_LIMITS.raceKeys[1]) flags.push("bad_log");
      if (Math.abs(c.score - speed) > 1) flags.push("mismatch");
      if (c.won !== true || speed < spec.ghost) flags.push("not_won");
      if (speed > flagWpm) flags.push("too_fast");
      score = speed;
    } else {
      let most;
      const weight = spec.paced && num(c.pace) ? paceWeight(c.pace) : 1;
      if (spec.storm) {
        const n = Number.isInteger(c.count) ? c.count : -1;
        if (n < 0 || n > rights) flags.push("mismatch");
        most = Math.ceil(11 * rights * (1 + 0.1 * Math.max(0, n - 1)) * weight + n);
      } else {
        /* A bonus that can be had again as the round goes on (Keep the
           Fire's watch): once, and once more for each `bonusEvery` of its time. */
        const times = spec.bonusEvery ? 1 + Math.floor(Math.max(0, ms) / spec.bonusEvery) : 1;
        most = Math.ceil((spec.perKey * rights + (spec.bonus || 0) * times) * weight);
        if (spec.max != null) most = Math.min(most, Math.ceil(spec.max * weight));
      }
      if (c.score > most) flags.push("score_bound");
    }
  }
  if (rights < GAME_MIN_KEYS) flags.push("short");
  if (lastT > 0 && rights / (lastT / 1000) > L.keysPerSec) flags.push("too_fast");
  return out(score, rights, wrongs, ms);
}

export default { checkRound, readLog, reasonFor, GAME_LIMITS };
