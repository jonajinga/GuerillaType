import { consistency } from "../util/stats-math.js";
import { sameIgnoringCase } from "./case-fold.js";
import { MARK_BACKSPACE, MARK_WORD_BACKSPACE, MARK_PAUSE, MARK_END, MARK_SKIP, MARK_RULE, linesUp } from "../share/codec.js";
import { typesAs, plainKey, baseLetter, LIBRARY_MODES } from "./plain-keys.js";
import { WordLine } from "./word-line.js";

const STD_WORD = 5; // chars per "word" by convention

export function netWpm(correctChars, elapsedMs) {
  if (elapsedMs <= 0) return 0;
  const min = elapsedMs / 60000;
  return (correctChars / STD_WORD) / min;
}
export function rawWpm(totalChars, elapsedMs) {
  if (elapsedMs <= 0) return 0;
  const min = elapsedMs / 60000;
  return (totalChars / STD_WORD) / min;
}
export function accuracy(correct, total) {
  if (total <= 0) return 0;
  return (correct / total) * 100;
}
/* One definition for every page (util/stats-math.js): null with fewer
   than two finished words. */
export { consistency };

/* Whole-word credit (release 561, the owner, December 16, 2026): what
   speed counts. A word earns its characters only when every one of them
   stands right at the end; a word with a mistake left in, or one left
   half typed when the time ran out, earns nothing. A space or other
   white space earns its one character when it stands right and the word
   before it earned its own. A mistake fixed before the end costs time
   and accuracy, not credit.

   `arr` is the text as characters; `credited(i)` says whether place i
   holds a credited character (a right key, or a mark Skip punctuation
   cleared). The engine's live count (typing-engine.js) and the replay
   (analyseRun below, verify.js, the account service) both call this, so
   every page and the server count a run the same way. */
const WHITE = /\s/;
/* The counter itself, kept up to date one place at a time, so a long
   text costs one step a key: `set(i, on)` says place i holds a credited
   character now (or not), and `total` is the whole-word count. */
export function makeWordCredit(arr) {
  const n = arr.length;
  const wordOf = new Int32Array(n);   // a letter's word, or -1 for white space
  const before = new Int32Array(n);   // white space: the word before it, or -1
  const len = [], have = [], whites = [];
  let w = -1, inWord = false;
  for (let i = 0; i < n; i++) {
    if (WHITE.test(arr[i])) { wordOf[i] = -1; before[i] = w; inWord = false; continue; }
    if (!inWord) { w++; len.push(0); have.push(0); whites.push(0); inWord = true; }
    wordOf[i] = w; len[w]++;
  }
  const on = new Uint8Array(n);
  const ok = (k) => k < 0 || have[k] === len[k];
  const c = {
    total: 0,
    set(i, val) {
      if (i < 0 || i >= n) return;
      const v = val ? 1 : 0;
      if (on[i] === v) return;
      on[i] = v;
      const k = wordOf[i];
      if (k < 0) {
        const b = before[i];
        if (b >= 0) whites[b] += v ? 1 : -1;
        if (ok(b)) c.total += v ? 1 : -1;
        return;
      }
      const was = ok(k);
      have[k] += v ? 1 : -1;
      const now = ok(k);
      if (was !== now) c.total += (now ? 1 : -1) * (len[k] + whites[k]);
    },
  };
  return c;
}
/* The count for a finished state, all at once. */
export function wordCredit(arr, credited) {
  const c = makeWordCredit(arr);
  for (let i = 0; i < arr.length; i++) if (credited(i)) c.set(i, true);
  return c.total;
}

/* ── Reading a finished run back out of its keystroke log ─────────

   Everything below starts from the same two things: the text that was
   on screen and the append-only log the engine kept while it was
   typed ([op, deltaMs] pairs, where op is the key or one of the
   MARK_* values; see _klog in typing-engine.js). From those two the
   whole run can be walked again without a DOM, which is what lets the
   results card, the /r/ replay page and a node test all agree on the
   per-second chart, the character counts and the word strip.

   The walk is a deliberately plain re-telling of what the engine does
   with a key, not the engine itself. It follows the seven settings
   that change what a keystroke MEANS (the PREF_BITS mask in
   share/codec.js) because without them the same log paints a
   different screen. It does not follow the things the engine refuses
   before logging (confidence mode, stop-on-error "word") because a
   refused key was never written down, nor the things that only end a
   run (difficulty, minimums), because the run has already ended.

   `opts`:
     ms        the elapsed active time the engine reported. The log
               only knows when the last key fell; a timed run keeps
               going after it, and the chart should run to the bell.
     prefs     the flags object share/codec.js prefsFromMask() returns,
               or any object with the same seven booleans. stopOnError
               may be the string "letter" as it is in a profile.
     locale    the list locale for case folding (engine/case-fold.js).
     smooth    width, in seconds, of the centred moving average over
               the raw series. 1 (the default) leaves it alone.
     lines     true for a log typed by the rule that lines up at each
               space (engine/word-line.js) whose mark was taken off first,
               as the replay player does; a log with its mark says so
               itself.
     deadline  a timed test's duration in ms. A timed test ends on time
               (release 241): the engine refuses a key at or after the
               bell, so a key logged later than the bell (with
               DEADLINE_SLACK for the rounding of the log's deltas) is
               not counted, and the run's time is the duration. */

/* The same set as typing-engine.js SKIP_PUNCT: the marks on a keyboard
   and the typographic forms they type (engine/plain-keys.js). */
export const DEADLINE_SLACK = 250;

const PUNCT = /[.,;:'"!?\-\u2010-\u2015\u2212\u2018\u2019\u201C\u201D\u2E3A\u2E3B]/;

function flagsFrom(prefs) {
  const p = prefs || {};
  return {
    stopOnError: p.stopOnError === true || p.stopOnError === "letter",
    spaceSkipsWords: !!p.spaceSkipsWords,
    forgiveErrors: !!p.forgiveErrors,
    ignoreCapitalization: !!p.ignoreCapitalization,
    skipPunctuation: !!p.skipPunctuation,
    lazyMode: !!p.lazyMode,
    strictSpace: !!p.strictSpace,
    /* A live race and a duel (lb/boards.js RACE_ENGINE): the run is done
       only when every letter is right. */
    fixToFinish: !!p.fixToFinish,
  };
}

function strip(s) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function makeSame(f, locale, plainLetters) {
  return (ch, expected) => {
    if (expected === undefined || expected === null) return false;
    if (ch === expected) return true;
    /* As typing-engine.js _same: the plain key types a dash, a curly
       quote and, in library texts, an accented letter. */
    if (typesAs(ch, expected, plainLetters)) return true;
    let a = ch, b = plainKey(expected);
    if (plainLetters && a.charCodeAt(0) < 128) b = baseLetter(b);
    if (f.lazyMode && (a.charCodeAt(0) > 127 || b.charCodeAt(0) > 127)) {
      a = strip(a); b = strip(b);
      if (a === b) return true;
    }
    return f.ignoreCapitalization ? sameIgnoringCase(a, b, locale) : false;
  };
}

/* The state of a run that lines up at each space, for text `arr` under
   the settings `opts` names (as analyseRun takes them). */
export function lineFor(arr, opts = {}, on = {}) {
  const f = flagsFrom(opts.prefs);
  const plainLetters = opts.plainLetters !== undefined ? !!opts.plainLetters : LIBRARY_MODES.has(opts.mode);
  return new WordLine(arr, makeSame(f, opts.locale, plainLetters), {
    forgive: f.forgiveErrors, strictSpace: f.strictSpace,
    free: f.skipPunctuation ? (c) => PUNCT.test(c) : null,
  }, on);
}

/* Walk the log once and return everything the views need. The result
   is plain data; the exported helpers below pick parts of it. */
export function analyseRun(keylog, target, opts = {}) {
  const f = flagsFrom(opts.prefs);
  /* `mode` (or `plainLetters`) says whether the run was of a library
     text, where a plain letter typed an accented one. */
  const plainLetters = opts.plainLetters !== undefined ? !!opts.plainLetters : LIBRARY_MODES.has(opts.mode);
  const same = makeSame(f, opts.locale, plainLetters);
  const freedom = !f.stopOnError;
  const targetStr = Array.isArray(target) ? target.join(" ") : String(target || "");
  const arr = Array.from(targetStr);
  const log = Array.isArray(keylog) ? keylog : [];

  /* One record per key that counts, with the time it fell at, so the
     per-second buckets and the word strip can be built after the walk
     rather than inside it. */
  const events = [];
  const typed = [];          // per position: { ch, ok, hole }
  const erroredAt = new Set();
  let cursor = 0;
  let t = 0;
  let correctKeys = 0;
  /* fixToFinish: is every letter right as it stands? Asked only at the
     end of the text. */
  /* fixToFinish: a key was typed past a mistake left in (see the walk). */
  let heldBroken = false;
  const allOk = () => { for (let i = 0; i < arr.length; i++) { const x = typed[i]; if (!x || !x.ok) return false; } return true; };
  /* Cleared with no key pressed (skip punctuation): speed counts them,
     accuracy does not (typing-engine.js autoCorrect). */
  let autoKeys = 0;
  let totalKeys = 0;
  let wrongKeys = 0;
  /* Speed counts the text as it stands at the end (release 241): `net`
     is the number of places that hold a credited character now. A
     correct character later taken back (Backspace, Ctrl+Backspace,
     Delete on error, Restart paragraph) takes its credit back with it,
     so a word typed, erased and typed again counts once. Runs before
     release 241 counted every correct keystroke (`correctKeys`, which
     accuracy still uses) and their stored speeds are left as they were. */
  let net = 0;
  /* Whole-word credit, kept beside `net` one place at a time (release
     560): what speed, the chart and its quarters count. */
  const wc = makeWordCredit(arr);
  const put = (i, rec) => {
    const old = typed[i];
    if (old && old.credit) net--;
    typed[i] = rec;
    if (rec && rec.credit) net++;
    wc.set(i, !!(rec && rec.credit));
  };
  const cut = (n) => {
    for (let i = n; i < typed.length; i++) { if (typed[i] && typed[i].credit) net--; wc.set(i, false); }
    if (typed.length > n) typed.length = n;
  };
  let wordStartT = 0;
  let wordStartPos = 0;
  const words = [];
  let stoppedEarly = false;
  /* Each wrong key, for the kinds of error (engine/error-kinds.js):
     where it fell, what was typed, what the text had there, and the
     character key typed straight after it (`next`), which stays
     undefined when a backspace came first or the run ended. A hole
     (a letter passed over) is marked. */
  const slips = [];
  let lastSlip = null;

  /* `t0` is when the word was begun. It rides on the record so that a
     backspace which reopens the word can put the clock back where the
     word started: without it the word, closed a second time, would be
     timed from its FIRST closing space and read as a burst of speed it
     never had. */
  /* `f` is when the word's first key fell (release 256), so the pause
     before a word, from the key that closed the word before it to the
     word's first key, can be read (engine/slow-words.js). */
  let wordFirstT = null;
  const closeWord = (end, burst) => {
    if (end > wordStartPos) words.push({ a: wordStartPos, b: end, burst, t0: wordStartT, f: wordFirstT });
    wordStartPos = end + 1;
    wordFirstT = null;
  };
  /* When the caret last reached the end of the text, for the burst of
     the final word, which has no space after it to close it. */
  let doneAt = -1;

  const deadline = Number(opts.deadline) > 0 ? Number(opts.deadline) : 0;
  /* `k` counts the log entries the replay player keeps (arrays whose
     first item is a string; share/replay.js), so seek(k) lands just
     before the key that event came from. */
  let kSeen = 0;
  /* A run that lines up at each space is walked by the state the engine
     typed it with; the places it sets are kept here as every run's are. */
  const line = opts.lines || linesUp(log) ? lineFor(arr, opts, {
    set: (i, rec) => { put(i, rec || undefined); if (rec && line.spoiled.has(i)) wc.set(i, false); },
    spoil: (i) => wc.set(i, !line.spoiled.has(i) && !!(typed[i] && typed[i].credit)),
  }) : null;
  /* The last `n` keys that were called wrong were right after all: the
     look-back at a space has found where they belong. */
  const absolve = (n) => {
    for (let q = events.length - 1; q >= 0 && n > 0; q--) {
      const e = events[q];
      if (e.bs || e.ok) continue;
      e.ok = true;
      n--;
      const s = slips.findIndex((x) => x.ev === e);
      if (s >= 0) slips.splice(s, 1);
    }
  };
  const lineKey = (ch, k) => {
    const from = cursor;
    const ev = { t, ok: true, pos: from, c0: wc.total, k };
    events.push(ev);
    if (wordFirstT == null && from === wordStartPos && ch !== " ") wordFirstT = t;
    const r = line.key(ch);
    const exp = arr[r.at];
    ev.pos = r.at;
    ev.ok = r.ok && !r.missed;
    if (r.kind === "past") { ev.ok = true; return; }
    if (r.kind === "joined" || r.kind === "parted") {
      ev.ok = true;
      const last = r.kind === "joined" && r.end >= arr.length;
      /* A run's last word lines up on its last letter, which was one of
         the keys called wrong. */
      if (last) ev.ok = false;
      absolve(r.turn.judged);
      if (!ev.ok) slips.push({ pos: r.at, ch, exp, t, how: "extra", ev });
      /* What the one slip left was, now that it is known (error-kinds.js):
         the space between two words left out, or another key struck for
         it; a stray space, or a space struck for a letter. */
      const one = r.kind === "joined"
        ? slips.find((x) => x.pos === r.at && x.how === "extra")
        : slips.findLast((x) => x.pos === r.turn.places[0] && x.how === "early");
      if (one) { one.how = r.kind === "joined" ? (r.turn.sub ? "gap-key" : "gap") : (r.turn.sub ? "space-key" : "stray"); one.next = undefined; }
      /* A letter typed on the wrong word is no mistake of that word's. */
      if (r.kind === "parted") for (let i = r.turn.after; i <= r.turn.at; i++) erroredAt.delete(i);
    } else if (!ev.ok) {
      const pos = r.missed ? r.at - 1 : r.at;
      /* A space too many before a word is no mistake of the word's. */
      if (r.kind !== "lead") erroredAt.add(Math.min(pos, arr.length - 1));
      const slip = { pos, ch, exp: arr[pos], t, how: r.missed ? "missed" : r.kind, ev };
      if (r.missed) slip.hole = true;
      slips.push(slip);
      if (!r.missed) lastSlip = slip;
    }
    cursor = line.cursor;
    if (r.kind === "space") closeWord(r.end, burstOf(r.end - wordStartPos + 1, t - wordStartT));
    else if (r.kind === "early") closeWord(r.end, null);
    else if (r.kind === "joined") {
      closeWord(r.at, null);
      closeWord(r.end, null);
    } else if (r.kind !== "parted") { if (cursor >= arr.length && doneAt < 0) doneAt = t; return; }
    wordStartPos = cursor;
    wordStartT = t;
    wordFirstT = null;
    /* The space itself was the letter passed over: its key began the word. */
    if (r.kind === "space" && r.at > r.end) wordStartPos = r.at;
    if (cursor >= arr.length && doneAt < 0) doneAt = t;
  };
  for (const entry of log) {
    if (!Array.isArray(entry)) continue;
    const op = entry[0];
    if (op === MARK_RULE) continue;
    const k = kSeen;
    if (typeof op === "string") kSeen++;
    t += Math.max(0, Number(entry[1]) || 0);
    if (op === MARK_PAUSE) continue;
    if (deadline && t > deadline + DEADLINE_SLACK) continue;
    if (op === MARK_END) { stoppedEarly = true; break; }
    /* A part of a long text skipped without typing (TypingEngine.skip):
       the caret moves on over it, and nothing in it is a key. Its
       places are marked so the counts below leave them out, and the
       word the caret was in, if any, is left unfinished: the strip
       starts again after the skip, as the engine's word clock does. */
    if (op === MARK_SKIP) {
      const n = Math.max(0, Math.floor(Number(entry[2]) || 0));
      if (line) { line.skip(n); cursor = line.cursor; }
      else for (let s = 0; s < n && cursor < arr.length; s++) {
        put(cursor, { ch: "", ok: true, skipped: true });
        cursor++;
      }
      wordStartPos = cursor;
      wordStartT = t;
      wordFirstT = null;
      if (cursor >= arr.length && doneAt < 0 && (!f.fixToFinish || allOk())) doneAt = t;
      continue;
    }
    if (op === MARK_BACKSPACE || op === MARK_WORD_BACKSPACE) {
      lastSlip = null;
      if (cursor === 0 && !(line && line.held().length)) continue;
      /* A backspace is no key of speed or accuracy, but it can take
         credit back; the chart's net line must follow it down. */
      events.push({ t, bs: true, ok: true, pos: cursor, c0: wc.total, k });
      let steps = 1;
      if (line) { line.back(op === MARK_WORD_BACKSPACE); cursor = line.cursor; steps = 0; }
      else if (op === MARK_WORD_BACKSPACE) {
        steps = 0;
        let i = cursor - 1;
        while (i >= 0 && arr[i] === " ") { steps++; i--; }
        while (i >= 0 && arr[i] !== " ") { steps++; i--; }
        if (steps === 0) steps = 1;
      }
      for (let s = 0; s < steps && cursor > 0; s++) cursor--;
      cut(cursor);
      /* A word taken back is not finished any more: the strip must
         not list it twice when it is typed again. "Taken back" starts
         the moment its closing space is, not when the caret gets all
         the way back to its first letter: fixing the last letter of
         the word before (type "teh ", backspace twice, "he ") is the
         commonest correction there is, and it never reaches the first
         letter. So the test is on the word's end, the index of the
         space that closed it. */
      while (words.length && words[words.length - 1].b >= cursor) {
        const w = words.pop();
        wordStartT = w.t0;
        wordFirstT = w.f;
      }
      if (cursor < arr.length) doneAt = -1;
      wordStartPos = cursor;
      while (wordStartPos > 0 && arr[wordStartPos - 1] !== " ") wordStartPos--;
      continue;
    }

    const ch = String(op);
    /* Fix to finish: a key after a mistake left in is one the engine
       refuses (typing-engine.js _heldAtError), so a log that holds one
       was not typed there. */
    if (f.fixToFinish && !heldBroken) {
      for (let j = Math.min(cursor, arr.length) - 1; j >= 0; j--) { const x = typed[j]; if (x && !x.ok) { heldBroken = true; break; } }
    }
    totalKeys++;
    if (!line && wordFirstT == null && cursor === wordStartPos) wordFirstT = t;
    if (lastSlip) { lastSlip.next = ch; lastSlip = null; }
    if (line) { lineKey(ch, k); continue; }
    let expected = arr[cursor];
    /* `c0` is the count of correct characters before this key. After
       the walk each event learns how many characters it CREDITED (the
       difference to the next event's c0), which is what the per-second
       wpm line has to add up. One key is not always one character: the
       punctuation skip clears several for one key, the space skip and
       the forgiving setting credit a character on a key that is also
       marked as a slip, and a key past the end of the text credits
       nothing at all. Counting "keys that were right" instead is how
       the chart's last point came to disagree with the card. */
    const ev = { t, ok: true, pos: cursor, c0: wc.total, k };
    events.push(ev);
    if (expected === undefined) continue;

    let correct = same(ch, expected);

    /* Skip punctuation, exactly as typing-engine.js onChar does it: the
       punctuation under the caret is cleared for free, and from then on
       the key is judged against the character the caret has landed on.
       The engine used to keep judging the space tests further down
       against the punctuation it had just cleared, so "ab, c" typed
       "ab c" scored its space as a slip; both now move `expected` on
       with the caret, and scripts/check-metrics.mjs drives the real
       engine and this walk over the same keys to hold them together. */
    if (f.skipPunctuation && PUNCT.test(expected) && ch !== expected) {
      while (cursor < arr.length && PUNCT.test(arr[cursor])) {
        put(cursor, { ch: arr[cursor], ok: true, credit: true });
        correctKeys++;
        autoKeys++;
        cursor++;
      }
      const nextExpected = arr[cursor];
      if (nextExpected !== undefined) {
        expected = nextExpected;
        correct = same(ch, nextExpected);
      }
    }

    if (f.spaceSkipsWords && !f.strictSpace && ch === " " && expected !== " ") {
      if (!typed[cursor]) slips.push({ pos: cursor, ch, exp: expected, t, hole: true });
      while (cursor < arr.length && arr[cursor] !== " ") {
        if (!typed[cursor]) { put(cursor, { ch: "", ok: false, hole: true }); wrongKeys++; ev.ok = false; }
        cursor++;
      }
      if (cursor < arr.length && arr[cursor] === " ") {
        put(cursor, { ch: " ", ok: true, credit: true });
        correctKeys++;
        closeWord(cursor, burstOf(cursor - wordStartPos + 1, t - wordStartT));
        cursor++;
      }
      wordStartT = t;
      if (cursor >= arr.length && doneAt < 0 && (!f.fixToFinish || allOk())) doneAt = t;
      continue;
    }

    if (ch === " " && expected !== " ") correct = false;

    let forgave = false;
    if (!correct && f.forgiveErrors && !(f.strictSpace && ch === " ")) {
      const next = arr[cursor + 1];
      if (next !== undefined && same(ch, next)) {
        put(cursor, { ch: "", ok: false, hole: true });
        erroredAt.add(cursor);
        wrongKeys++;
        slips.push({ pos: cursor, ch, exp: arr[cursor], t, hole: true });
        /* The character dropped was the space between two words
           ("ab cd" typed "abcd"). The engine still treats that space as
           the end of a word, and so must the strip: close the word
           here, or "ab" and "cd" come out as one word typed "ab·cd",
           and a run that ends straight after loses "cd" altogether. */
        if (arr[cursor] === " ") {
          closeWord(cursor, burstOf(cursor - wordStartPos + 1, t - wordStartT));
          wordStartT = t;
        }
        cursor++;
        expected = next;
        forgave = true;
        correct = true;
      }
    }

    if (correct) {
      correctKeys++;
      put(cursor, { ch, ok: true, credit: true });
    } else {
      wrongKeys++;
      erroredAt.add(cursor);
      put(cursor, { ch, ok: false });
      lastSlip = { pos: cursor, ch, exp: expected, t };
      slips.push(lastSlip);
    }
    if (!correct || forgave) ev.ok = false;

    if (expected === " " && correct) {
      closeWord(cursor, burstOf(cursor - wordStartPos + 1, t - wordStartT));
      wordStartT = t;
    }
    if (correct || freedom) cursor++;
    if (cursor >= arr.length && doneAt < 0 && (!f.fixToFinish || allOk())) doneAt = t;
  }

  if (line) {
    correctKeys = line.right;
    wrongKeys = line.wrong;
    autoKeys = line.auto;
    for (const s of slips) delete s.ev;
  }
  /* The per-word speeds the consistency is made of, of a run that lines
     up: the words a right space ended, and the last word of a text typed
     to its end, as the engine keeps them. */
  const lastBurst = line && cursor >= arr.length && doneAt >= 0 && cursor > wordStartPos ? burstOf(arr.length - wordStartPos, doneAt - wordStartT) : null;
  const wordSpeeds = line ? [...words.map((w) => w.burst), lastBurst].filter((v) => v != null) : null;

  /* What each key credited (see `c0` above): the last event runs to the
     final count. */
  for (let i = 0; i < events.length; i++) {
    events[i].credit = (i + 1 < events.length ? events[i + 1].c0 : wc.total) - events[i].c0;
  }

  /* The longest stretch without a mistake (plans/race-and-replay-polish.md,
     S1): the most right keys in a row with no wrong key among them. A
     backspace neither adds to the stretch nor ends it; the wrong key
     before it already did. One key is one character here, since whole-
     word credit (`credit`) lands on a word's last key. */
  let cleanNow = 0;
  let cleanStretch = 0;
  for (const e of events) {
    if (e.bs) continue;
    if (!e.ok) { cleanNow = 0; continue; }
    cleanNow++;
    if (cleanNow > cleanStretch) cleanStretch = cleanNow;
  }

  const lastKeyAt = t;
  const longest = Math.max(Number(opts.ms) > 0 ? Number(opts.ms) : 0, lastKeyAt);
  const ms = deadline ? Math.min(longest, deadline) : longest;
  /* The last word. When the caret reached the end of the text, the
     word is finished: no space follows the last word of a text, but
     the engine ended the run precisely because it was complete, so it
     gets its burst like every other word. When the run ended inside a
     word (a timed run almost always does, and so does Esc) the word is
     partial and has no burst, because it was never closed. So is a
     stretch that still has a space in it: with free typing a mistyped
     space never closes its word, and the strip lists only up to it,
     as it always has, rather than one "word" across the gap. */
  if (cursor > wordStartPos && wordStartPos < arr.length) {
    if (cursor >= arr.length && doneAt >= 0 && nextSpace(arr, wordStartPos) >= arr.length) {
      words.push({ a: wordStartPos, b: arr.length, burst: burstOf(arr.length - wordStartPos, doneAt - wordStartT), t0: wordStartT, f: wordFirstT });
    } else {
      words.push({ a: wordStartPos, b: Math.min(cursor, nextSpace(arr, wordStartPos)), burst: null, partial: true });
    }
  }

  /* What speed counts: whole words (release 561), as the chart and its
     quarters do. `net` above, each right character on its own, stays for
     the account service, which also accepts a claim made under the rule
     before. */
  const netWords = wc.total;

  return {
    ms,
    lastKeyAt,
    stoppedEarly,
    cursor,
    /* The run reached its end (fixToFinish: with every letter right). */
    done: doneAt >= 0,
    /* fixToFinish: a key past a mistake left in, which the engine refuses. */
    heldBroken,
    correctKeys,
    /* The characters of whole right words, and their spaces, at the end:
       what speed counts (release 561). `charsNet` counts every right
       character on its own, as speed did from release 241 to 560. */
    netChars: netWords,
    charsNet: net,
    autoKeys,
    totalKeys,
    wrongKeys,
    wpm: netWpm(netWords, ms),
    charsWpm: netWpm(net, ms),
    /* Raw counts every key, and the marks Skip punctuation cleared for
       one, so raw is never below speed. */
    raw: rawWpm(totalKeys + autoKeys, ms),
    accuracy: accuracy(correctKeys - autoKeys, totalKeys),
    chars: charClasses(arr, typed, cursor, line),
    series: bucketSeries(events, ms, opts.smooth),
    words: words.map((w) => describeWord(arr, typed, erroredAt, w, line)),
    slips,
    freedom,
    /* Did the run line up at each space, and the speeds of its words? */
    lines: !!line,
    wordSpeeds,
    cleanStretch,
    halves: halvesOf(events, ms),
    quarters: quartersOf(events, ms),
    /* The walk's own events, for mistakeCosts and the like. */
    ...(opts.keepEvents ? { events } : {}),
  };
}

/* What each fixed mistake cost. A mistake is an episode: it opens at a
   wrong key, is noticed at the first Backspace after it, and is fixed
   when the right key lands in its place. Time to notice and time to fix
   are taken out of the run's time to say what speed they cost. Episodes
   left in, or never fixed, are not listed: nothing was spent fixing
   them. */
export function mistakeCosts(keylog, target, opts = {}) {
  const run = analyseRun(keylog, target, { ...opts, keepEvents: true });
  const ev = run.events;
  const targetStr = Array.isArray(target) ? target.join(" ") : String(target || "");
  const list = [];
  let sumNotice = 0;
  let sumFix = 0;
  const wordAt = (pos) => {
    let p = Math.min(Math.max(0, pos), targetStr.length);
    /* A space belongs to the word before it. */
    if (targetStr[p] === " " && p > 0) p--;
    let a = p;
    while (a > 0 && targetStr[a - 1] !== " ") a--;
    let b = p;
    while (b < targetStr.length && targetStr[b] !== " ") b++;
    return targetStr.slice(a, b);
  };
  const lost = (ms) => Math.max(0, netWpm(run.netChars, run.ms - ms) - run.wpm);
  for (let i = 0; i < ev.length; i++) {
    const s = ev[i];
    if (s.bs || s.ok !== false) continue;
    let noticeAt = -1;
    let fixAt = -1;
    let j = i + 1;
    for (; j < ev.length; j++) {
      if (ev[j].bs) { noticeAt = ev[j].t; break; }
    }
    /* Never backspaced after it: left in, and so is every later one. */
    if (noticeAt < 0) break;
    for (j++; j < ev.length; j++) {
      if (!ev[j].bs && ev[j].ok === true && ev[j].pos === s.pos) { fixAt = ev[j].t; break; }
    }
    /* Left in, while a later mistake was backspaced: skip this one and
       go on, so the later one is still counted. */
    if (fixAt < 0) continue;
    const notice = noticeAt - s.t;
    const fix = fixAt - noticeAt;
    sumNotice += notice;
    sumFix += fix;
    list.push({ k: s.k, t: s.t, pos: s.pos, word: wordAt(s.pos), notice, fix, cost: lost(notice + fix) });
    i = j; /* wrong keys between belong to this episode */
  }
  list.sort((a, b) => b.cost - a.cost);
  return { wpm: run.wpm, list, total: lost(sumNotice + sumFix), notice: sumNotice, fix: sumFix };
}

/* Keys and wrong keys in the first half of the run's time and in the
   second: [keys, wrong, keys, wrong]. */
function halvesOf(events, ms) {
  const out = [0, 0, 0, 0];
  const mid = ms / 2;
  for (const e of events) {
    if (e.bs) continue;
    const i = e.t <= mid ? 0 : 2;
    out[i]++;
    if (!e.ok) out[i + 1]++;
  }
  return out;
}

/* The net speed of each quarter of the run's time, in wpm, whole
   numbers: the characters each quarter's keys credited (a backspace takes
   its credit back), over the quarter's minutes. Worked out once, at the
   end, from the events the walk already made. */
function quartersOf(events, ms) {
  const out = [0, 0, 0, 0];
  if (!(ms > 0)) return out;
  const q = ms / 4;
  for (const e of events) {
    const i = e.t <= q ? 0 : e.t <= 2 * q ? 1 : e.t <= 3 * q ? 2 : 3;
    out[i] += e.credit || 0;
  }
  return out.map((c) => Math.max(0, Math.round(netWpm(Math.max(0, c), q))));
}

function nextSpace(arr, from) {
  let i = from;
  while (i < arr.length && arr[i] !== " ") i++;
  return i;
}

function burstOf(chars, msTaken) {
  if (!(msTaken > 0)) return null;
  const v = (chars / STD_WORD) / (msTaken / 60000);
  return v > 0 && v < 400 ? v : null;
}

/* The four counts describe the text as it stood when the run ended,
   position by position, up to where the caret got. A key that was
   backspaced and retyped leaves no trace here (that is what accuracy
   is for):
     correct    the right character is there;
     incorrect  a wrong character is there;
     extra      a letter where the text had a space, meaning the word
                ran long into the gap after it; in a run that lines up
                at each space, every key held after a word or before it,
                and a stray space inside one;
     missed     a position the caret passed without the character
                being typed: a space struck inside a word, a letter the
                forgiving setting let you drop, a hole left behind when
                space jumped you to the next word. */
function charClasses(arr, typed, cursor, line) {
  const out = { correct: 0, incorrect: 0, extra: 0, missed: 0 };
  const end = Math.min(cursor, arr.length);
  for (let i = 0; i < end; i++) {
    const t = typed[i];
    /* Skipped on purpose: neither typed nor missed. */
    if (t && t.skipped) { out.skipped = (out.skipped || 0) + 1; continue; }
    if (!t || t.hole) { out.missed++; continue; }
    if (t.ok) { out.correct++; continue; }
    if (arr[i] === " ") { out.extra++; continue; }
    if (t.ch === " ") { out.missed++; continue; }
    out.incorrect++;
  }
  if (line) out.extra += line.extraCount();
  return out;
}

/* Seconds along the run. Bucket i covers (i, i+1] seconds; the last
   one runs to the end of the run and is allowed to be anywhere from
   half a second to a second and a half long, because a chart whose
   last point is a 40 ms sliver of one keystroke would end on a spike
   that never happened. Rates in it are per its real length.

     wpm     net speed from the start of the run to the end of this
             second, the figure the live toolbar shows ticking up,
             so the last point is the number on the card. It adds up
             the characters each key credited, not the keys that were
             right, because those are what the card's wpm counts;
     raw     keys struck in this second as a speed, smoothed when
             asked, so a pace can be read off it;
     burst   the same, never smoothed: the fastest second is here;
     errors  wrong keys in this second, drawn as marks.

   A run of no measurable length (one key, which starts and ends the
   run at once) has every rate at 0, as the card does; it still gets
   its one bucket, so the chart has something to stand on. */
function bucketSeries(events, ms, smooth) {
  const total = Math.max(0, Number(ms) || 0);
  const n = Math.max(1, Math.round(total / 1000));
  const keys = new Array(n).fill(0);
  const errs = new Array(n).fill(0);
  const okKeys = new Array(n).fill(0);
  for (const e of events) {
    const i = Math.min(n - 1, Math.floor(e.t / 1000));
    okKeys[i] += e.credit || 0;
    if (e.bs) continue;
    keys[i]++;
    if (!e.ok) errs[i]++;
  }
  const wpm = [], burst = [], ends = [];
  let cum = 0;
  for (let i = 0; i < n; i++) {
    const end = i === n - 1 ? total : (i + 1) * 1000;
    const len = i === n - 1 ? total - i * 1000 : 1000;
    cum += okKeys[i];
    ends.push(end);
    wpm.push(netWpm(cum, end));
    burst.push(rawWpm(keys[i], len));
  }
  return { seconds: n, ends, wpm, raw: smoothSeries(burst, smooth), burst, errors: errs };
}

/* Centred moving average, window `w` seconds (even widths are rounded
   up to the next odd one so the window stays centred). Edges average
   over what is there rather than padding with zeros, so the first and
   last seconds are not dragged towards nothing. */
export function smoothSeries(series, w) {
  const width = Math.max(1, Math.round(Number(w) || 1));
  if (width <= 1 || series.length < 3) return series.slice();
  const half = Math.floor(width / 2);
  return series.map((_, i) => {
    let s = 0, c = 0;
    for (let j = Math.max(0, i - half); j <= Math.min(series.length - 1, i + half); j++) { s += series[j]; c++; }
    return c ? s / c : 0;
  });
}

const arrEndsWord = (arr, i) => arr[i] === " ";
function describeWord(arr, typed, erroredAt, w, line) {
  const bits = [];
  let errors = 0;
  let clean = true;
  let how = null;
  for (let i = w.a; i < w.b; i++) {
    const t = typed[i];
    if (erroredAt.has(i)) errors++;
    if (t && t.skipped) continue;
    if (!t || t.hole) { bits.push("·"); clean = false; continue; }
    bits.push(t.ch);
    if (!t.ok) clean = false;
  }
  if (line) {
    /* The extras held after the word are part of what was typed. */
    const extra = line.held(w.b);
    if (arrEndsWord(arr, w.b) && extra.length) { bits.push(...extra); errors += extra.length; clean = false; }
    if (line.spoiled.has(w.b - 1)) clean = false;
    /* How the word was left, where that is not by its own space: "early",
       a space before its end; "joined", with no space after it; "after",
       typed straight on from the word before. A stray space inside it is
       shown where it was struck. */
    for (const t of line.turns) {
      if (t.kind === "early" && t.end === w.b) how = "early";
      if (t.kind === "parted" && t.end === w.b) {
        how = "stray";
        if (!t.sub) bits.splice(t.places[0] - w.a, 0, " ");
      }
      if (t.kind === "joined" && t.at === w.b) how = "joined";
      if (t.kind === "joined" && t.at + 1 === w.a) how = "after";
    }
    /* The letters never reached say nothing about what was typed. */
    if (how === "early") while (bits.length && bits[bits.length - 1] === "·") bits.pop();
  }
  /* `lead`: the pause before the word, in ms, from the key that closed
     the word before it to this word's first key; null for the text's
     first word, which follows no word (release 256). `at`: when the word
     began, in ms of the run, which is when the one before it closed; null for
     one never finished. */
  const lead = w.a > 0 && Number.isFinite(w.f) && Number.isFinite(w.t0) && w.f >= w.t0 ? w.f - w.t0 : null;
  return { word: arr.slice(w.a, w.b).join(""), typed: bits.join(""), a: w.a, b: w.b, burst: w.burst, errors, clean, partial: !!w.partial, lead, at: Number.isFinite(w.t0) ? w.t0 : null, ...(how ? { how } : {}) };
}

/* The three questions the brief asks, each answered from one walk. */
export function perSecondSeries(keylog, target, opts = {}) {
  return analyseRun(keylog, target, opts).series;
}
export function charStats(keylog, target, opts = {}) {
  return analyseRun(keylog, target, opts).chars;
}
export function wordHistory(keylog, target, opts = {}) {
  return analyseRun(keylog, target, opts).words;
}
