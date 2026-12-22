/* The ranked-run verifier: a keystroke log and the text it was typed
   against go in, the numbers the server will put on a board come out,
   with a list of reasons the run cannot go on one.

   Shared, unchanged, by the API Worker (workers/api bundles it by
   relative import, and POST /lb/submit runs it on every submission) and
   the browser (which can run it before offering "Submit to leaderboard",
   so a run the server would refuse is never sent). It must stay pure:
   no DOM, no fetch, no globals.

   It is built on engine/metrics.js analyseRun, the same walk the results
   card and the /r/ replay use, and scripts/check-verify.mjs drives the
   real typing engine over random ranked runs and requires this to agree
   with it. A ranked run is typed with every setting that changes what a
   key means switched off (ranked.js RANKED_PREFS), and its board alone
   says whether a plain letter types an accented one (ranked.js
   boardPlainLetters), so there is one way to read a log, and a log typed with a forgiving setting reads back as
   the slower, less accurate run it would have been without it.

   What it checks, beyond reading the numbers back:
   - the run is whole: no pause marker, no "stopped" marker; a words
     board reached the last character and nothing was typed after it; a
     time board has no key long after the bell;
   - accuracy at least 95 % (the owner's floor of 14 November 2026,
     release 31), net speed at most FLAG_WPM (engine/limits.js): speed counts only the
     characters typed right, as everywhere on the site;
   - the timing looks like a person: the median gap between keys is not
     too short, there is no long stretch of very short gaps, and over a
     run of enough keys the gaps are not all within a few ms of each
     other (a script replaying keys at a fixed rate), nor all inside a
     band too narrow for a hand (bot_shape, at timingFlags);
   - a time board's run leaves standing a fair share of the characters
     it typed right: a run that types a word, erases it and types it
     again for a minute never moves through the text (`cursor`).

   The numbers behind the suspicion checks (VERIFY_LIMITS below, and
   FLAG_WPM) are the defaults. The account service may set its own
   (workers/api/src/judge.ts, the JUDGE_* settings) and passes them as
   `limits`; the browser uses these.

   What it does NOT check, because it cannot know: the ticket, the time
   since the ticket, the account's age, and the numbers the browser
   claimed. Those are the Worker's (workers/api/src/lb/routes.ts). */

import { analyseRun, consistency as consistencyOf, DEADLINE_SLACK } from "./metrics.js";
import { MARK_PAUSE, MARK_END, MARK_BACKSPACE, MARK_WORD_BACKSPACE, MARK_SKIP, MARK_RULE, linesUp, withoutRule } from "../share/codec.js";
import { boardSpec, boardPlainLetters, RANKED_PREFS } from "./ranked.js";
import { FLAG_WPM } from "./limits.js";

export const VERIFY_LIMITS = Object.freeze({
  minAcc: 95,
  maxWpm: FLAG_WPM,
  /* Median gap between keys under this is not a person. */
  medianMs: 30,
  /* More than `burstRun` consecutive gaps under `burstMs`. */
  burstMs: 15,
  burstRun: 10,
  /* Standard deviation of the gaps under this, over at least
     `evenMinKeys` keys: a metronome, not a hand. */
  evenStdMs: 4,
  evenMinKeys: 50,
  /* The shape of the gaps (release 246), over at least `evenMinKeys`
     keys: the 10th percentile of the gaps over the 90th. See
     timingFlags for the reasoning. */
  shapeRatio: 0.65,
  /* A time board's run: the text standing at the end (the cursor) must
     be at least this share of the characters typed right. */
  minTimedShare: 0.5,
  /* A time board's engine ends the run on the first frame after the
     bell; a key in that frame is logged. Anything this far past the
     bell was not typed during the run. */
  overtimeMs: 1000,
  /* Far more entries than any human run of a short board. Keeps the
     replay's cost bounded whatever arrives; a longer board allows more
     (maxEntriesFor). */
  maxEntries: 6000,
});

function median(sorted) {
  const n = sorted.length;
  if (!n) return 0;
  const m = n >> 1;
  return n % 2 ? sorted[m] : (sorted[m - 1] + sorted[m]) / 2;
}

function stdev(a) {
  if (a.length < 2) return 0;
  let s = 0;
  for (const x of a) s += x;
  const m = s / a.length;
  let v = 0;
  for (const x of a) v += (x - m) * (x - m);
  return Math.sqrt(v / (a.length - 1));
}

/* A log entry as decodeLog (share/codec.js) produces it: a one-code-
   point string and a finite, non-negative delta in ms. */
function wellFormed(entry) {
  if (!Array.isArray(entry) || entry.length < 2) return false;
  const op = entry[0];
  const d = entry[1];
  if (typeof op !== "string" || op.length < 1 || op.length > 2) return false;
  if (op.length === 2 && Array.from(op).length !== 1) return false;
  return typeof d === "number" && Number.isFinite(d) && d >= 0;
}

/* The timing checks, on the gaps between consecutive log entries (the
   first entry's delta is the time from the start of the run to the
   first key, which is 0, and is not a gap). */
export function timingFlags(entries, limits) {
  const L = limits ? { ...VERIFY_LIMITS, ...limits } : VERIFY_LIMITS;
  const gaps = [];
  for (let i = 1; i < entries.length; i++) gaps.push(entries[i][1]);
  const flags = [];
  if (!gaps.length) return flags;
  const sorted = gaps.slice().sort((a, b) => a - b);
  if (median(sorted) < L.medianMs) flags.push("bot_median");
  let run = 0, longest = 0;
  for (const g of gaps) {
    run = g < L.burstMs ? run + 1 : 0;
    if (run > longest) longest = run;
  }
  if (longest > L.burstRun) flags.push("bot_burst");
  if (entries.length >= L.evenMinKeys && stdev(gaps) < L.evenStdMs) flags.push("bot_even");
  /* bot_shape (release 246): gaps too alike for a hand at any speed.
     A person's gaps between keys spread widely and lean to the right:
     a common pair of letters comes fast, an awkward reach or a word
     being read comes slow, and now and then a hesitation runs long.
     Studies of copy typing put the spread of a typist's gaps at about
     a third to a half of their mean, at slow and fast speeds alike,
     and the gaps fit a log-normal curve. For a log-normal curve the
     10th percentile over the 90th shrinks fast as the spread grows, so
     a ratio near one is far outside what a steady expert shows. A
     script that adds random jitter to a fixed rate sits near that
     ratio too. The ratio is the same at every speed,
     since doubling every gap leaves it as it was, so one threshold
     serves a slow run and a fast one. With few keys a percentile says
     too little, as for bot_even. */
  if (gaps.length >= L.evenMinKeys) {
    const at = (q) => sorted[Math.min(sorted.length - 1, Math.floor(q * (sorted.length - 1)))];
    const hi = at(0.9);
    if (hi > 0 && at(0.1) / hi > L.shapeRatio) flags.push("bot_shape");
  }
  return flags;
}

/* The per-word speeds the engine's consistency figure is made of
   (typing-engine.js onChar, perWordWpm), for a run typed with ranked
   settings: free typing, nothing folded or skipped. A word is scored on
   the correct space that ends it, as its letters and that space over the
   time since the previous correct space (release 241: the word strip's
   figure, analyseRun closeWord). The last word of a text typed to its end
   has no space after it, and is timed to its last letter
   (typing-engine.js _scoreLastWord); `last: false` leaves it out, as every
   run before December 22, 2026 did. A word timed at 0 ms is left out.
   A backspace back over a word's space takes its score off and puts its
   clock back, so a word fixed after a backspace counts once, as in the
   engine (typing-engine.js _reopenWords). Keys after a time board's
   bell are not counted, as the engine refuses them. */
export function engineWordWpm(entries, text, deadline = 0, { last = true } = {}) {
  const arr = Array.from(text);
  const out = [];
  const marks = [];
  let cursor = 0, t = 0, wordStart = 0, lastMs = 0;
  for (const [op, d] of entries) {
    t += d;
    if (op === MARK_PAUSE) continue;
    if (op === MARK_END) break;
    if (deadline && t > deadline + DEADLINE_SLACK) continue;
    if (op === MARK_BACKSPACE || op === MARK_WORD_BACKSPACE) {
      let steps = 1;
      if (op === MARK_WORD_BACKSPACE) {
        steps = 0;
        let i = cursor - 1;
        while (i >= 0 && arr[i] === " ") { steps++; i--; }
        while (i >= 0 && arr[i] !== " ") { steps++; i--; }
        if (steps === 0) steps = 1;
      }
      cursor = Math.max(0, cursor - steps);
      while (marks.length && marks[marks.length - 1].end >= cursor) {
        const m = marks.pop();
        if (m.scored) out.pop();
        wordStart = m.t0;
      }
      continue;
    }
    const expected = arr[cursor];
    if (expected === undefined) continue;
    if (expected === " " && op === " ") {
      let n = 0;
      for (let i = cursor - 1; i >= 0 && arr[i] !== " "; i--) n++;
      const wordMs = t - wordStart;
      const wpm = wordMs > 0 ? ((n + 1) / 5) / (wordMs / 60000) : 0;
      const scored = n > 0 && wordMs > 0 && wpm < 400;
      if (scored) out.push(wpm);
      marks.push({ end: cursor, t0: wordStart, scored });
      wordStart = t;
    }
    cursor++;
    if (cursor === arr.length) lastMs = t - wordStart;
  }
  if (last && cursor >= arr.length && lastMs > 0) {
    let n = 0;
    for (let i = arr.length - 1; i >= 0 && arr[i] !== " "; i--) n++;
    const wpm = (n / 5) / (lastMs / 60000);
    if (n > 0 && wpm < 400) out.push(wpm);
  }
  return out;
}

/* The most entries a run of this board can hold: 6,000, or for a long
   board a bound worked out the same way, room for every key of FLAG_WPM
   (five keys a word) and as many corrections again. */
export function maxEntriesFor(spec, target, limits) {
  const L = limits ? { ...VERIFY_LIMITS, ...limits } : VERIFY_LIMITS;
  const keys = spec.mode === "time" ? Math.ceil((spec.duration / 60) * L.maxWpm * 5) : Array.from(String(target || "")).length;
  return Math.max(L.maxEntries, keys * 2 + 500);
}

/* verifyRun({ target, log, board })
     target  the text, as rankedText(board, seed) builds it
     log     the keystroke log: [[op, deltaMs], ...] as the engine keeps
             it and share/codec.js decodeLog returns it
     board   a board id from ranked.js BOARDS
   -> { wpm, raw, acc, consistency, ms, chars, correctChars, cursor,
        lastKeyAt, flags }
   `chars` is keystrokes, as in the engine's result. `flags` is empty for
   a run that may go on the board.
     lines   may the run be one that lines up at each space
             (engine/word-line.js)? Its log says which rule it was typed
             by (share/codec.js, MARK_RULE) and is always read by that
             rule; but where the rule was not offered, such a log was not
             typed on the page the ticket was given to, and is flagged
             "rule". A race or a duel (`fix`) never lines up: it stops at
             a mistake.
     lastWord  does its consistency count the last word? Not on a page
             opened before December 22, 2026: the account service passes
             what the page's claim says, and so keeps the figure it showed.
     limits  optional: a partial VERIFY_LIMITS that replaces those values
             (the account service passes the ones it keeps private,
             workers/api/src/judge.ts); the browser passes none. */
/** @param {{ target?: string, log?: unknown[], board?: string, fix?: boolean, lines?: boolean, lastWord?: boolean, limits?: Partial<Record<keyof typeof VERIFY_LIMITS, number>> }} [opts] */
export function verifyRun({ target, log, board, fix = false, lines = false, lastWord = true, limits } = {}) {
  /* fix: a live race or a duel (lb/boards.js RACE_ENGINE), which ends only
     when every letter is right; a run that never got there is short. */
  const prefs = fix ? { ...RANKED_PREFS, fixToFinish: true } : RANKED_PREFS;
  const L = limits ? { ...VERIFY_LIMITS, ...limits } : VERIFY_LIMITS;
  const flags = [];
  const spec = boardSpec(board);
  const zero = (extra) => ({
    wpm: 0, raw: 0, acc: 0, consistency: 0, ms: 0, chars: 0, correctChars: 0, cursor: 0, lastKeyAt: 0,
    flags: [...flags, ...extra],
  });
  if (!spec) return zero(["board"]);
  const marked = linesUp(log);
  /* The mark is no key: nothing below counts it. */
  const entries = withoutRule(log);
  if (!entries.length) return zero(["empty"]);
  if (entries.length > maxEntriesFor(spec, target, limits)) return zero(["too_long"]);
  if (!entries.every(wellFormed)) return zero(["bad_log"]);
  /* The mark stands first or nowhere. */
  if (entries.some((e) => e[0] === MARK_RULE)) return zero(["bad_log"]);
  if (marked && (fix || !lines)) return zero(["rule"]);
  /* A skip (Skip sentence, Skip paragraph) belongs to a long text, never
     to a ranked run: a log that holds one did not come from a ranked
     test, and a skip would let a run reach the end of its text untyped. */
  if (entries.some((e) => e[0] === MARK_SKIP)) return zero(["skip"]);

  const text = String(target || "");
  const length = Array.from(text).length;
  for (const e of entries) {
    if (e[0] === MARK_PAUSE && !flags.includes("paused")) flags.push("paused");
    if (e[0] === MARK_END && !flags.includes("stopped")) flags.push("stopped");
  }

  const timed = spec.mode === "time";
  const durationMs = spec.duration * 1000;
  /* A time board's run ends on its bell, as the engine ends it: keys
     after it are not counted and the time is the duration. */
  /* A library board takes a plain letter for an accented one, as the
     page's engine does for it (ranked.js boardPlainLetters). The board
     decides, never the caller, so the account service reads every run of
     a board by the same rule. */
  const plainLetters = boardPlainLetters(board);
  const a = analyseRun(entries, text, { prefs, plainLetters, lines: marked, ms: timed ? durationMs : 0, deadline: timed ? durationMs : 0 });
  /* Typing stops at a mistake in a race or a duel (the owner, December 19,
     2026): a key logged past one was not typed on the site. */
  if (fix && a.heldBroken) flags.push("held");

  if (timed) {
    if (a.lastKeyAt > durationMs + L.overtimeMs) flags.push("overtime");
  } else {
    if (a.cursor < length || (fix && !a.done)) flags.push("short");
    /* The engine ends a words run on the key that reaches the end of the
       text, so that key is the last one in the log. If the log without
       its last entry had already reached the end, keys were typed after
       the run was over. */
    else if (entries.length > 1 && (fix ? analyseRun(entries.slice(0, -1), text, { prefs, plainLetters }).done : analyseRun(entries.slice(0, -1), text, { prefs, plainLetters, lines: marked }).cursor >= length)) {
      flags.push("overrun");
    }
  }

  if (a.accuracy < L.minAcc) flags.push("accuracy");
  if (a.wpm > L.maxWpm) flags.push("speed");
  flags.push(...timingFlags(entries, limits));
  /* A time board's run must move through its text (release 246). */
  if (timed && !(a.cursor > 0 && a.cursor >= L.minTimedShare * a.correctKeys)) flags.push("cursor");

  return {
    wpm: a.wpm,
    /* The speed by the rule before release 561 (every right character on
       its own): the account service accepts a claim that matches either,
       so a page still open from before the change is not refused. */
    charsWpm: a.charsWpm,
    raw: a.raw,
    acc: a.accuracy,
    /* null with fewer than two finished words. */
    consistency: consistencyOf(marked ? a.wordSpeeds : engineWordWpm(entries, text, timed ? durationMs : 0, { last: lastWord })),
    ms: a.ms,
    chars: a.totalKeys,
    /* The characters that stand credited at the end, what speed counts
       (release 241; before, every correct keystroke). */
    correctChars: a.netChars,
    cursor: a.cursor,
    lastKeyAt: a.lastKeyAt,
    flags,
  };
}

export default { verifyRun, timingFlags, VERIFY_LIMITS };
