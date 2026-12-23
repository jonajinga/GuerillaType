/* Typing engine — orchestrates input capture, renderer, and metrics.
   Modes:
     time   — type freely; ends at duration
     words  — type N words; ends after the last char of last word
     quote  — type a fixed text; ends after the last char
     custom — like quote, but text comes from the user
     zen    — endless; ends only on Escape
     adaptive — dynamic stream from the adaptive word picker
*/
import { typesAs, plainKey, baseLetter, keyFor, isDash, LIBRARY_MODES } from "./plain-keys.js";
import { attachInput } from "./input-capture.js";
import { sameIgnoringCase } from "./case-fold.js";
import { Renderer } from "./renderer.js";
import { netWpm, rawWpm, accuracy, consistency, makeWordCredit } from "./metrics.js";
import { toast } from "../util/dom.js";
import { setRunning } from "../util/run-state.js";
import { speedUnitOf, speedValue } from "../util/speed-unit.js";
import { wholeAccuracy } from "../util/number-look.js";
/* The four non-character markers a keystroke log can carry. They live
   in share/codec.js because that file is the one that has to turn them
   into bytes, and a second table would be a second opinion. codec.js
   is pure -- no DOM, no imports of its own -- so this costs the
   practice page nothing but the fetch. */
import { MARK_BACKSPACE, MARK_WORD_BACKSPACE, MARK_PAUSE, MARK_END, MARK_SKIP, MARK_RULE } from "../share/codec.js";
import { WordLine } from "./word-line.js";
import { writeText } from "../util/write-text.js";
import { sentenceEnd } from "./sentences.js";
import { isPuzzleMode } from "../puzzles/kinds.js";
import { FLAG_WPM } from "./limits.js";

/* What "skip punctuation" clears for free: the marks on a keyboard and
   the typographic forms they type (engine/plain-keys.js). metrics.js
   PUNCT is the same set. */
const SKIP_PUNCT = /[.,;:'"!?\-\u2010-\u2015\u2212\u2018\u2019\u201C\u201D\u2E3A\u2E3B]/;

/* The least a run ended early must contain to count toward anything
   (see finish()). Exported for the gates and the results card. */
export const MIN_COUNTED_KEYS = 20;
export const MIN_COUNTED_MS = 5000;
/* Delete on error's choices. The two "hard" ones also jump back on a
   wrong first letter: over the space before it, so the cursor is at the
   end of the word before. */
export const DELETE_ON_ERROR = ["off", "letter", "letterBefore", "letterHard", "word", "wordHard"];
/* The burst a word must reach under a minimum burst of `min`: the
   minimum itself, or with "flex", 10 percent less for each letter past
   five, down to half of it. */
export function burstFloor(min, letters, flex) {
  if (!flex) return min;
  const over = Math.max(0, (Number(letters) || 0) - 5);
  return min * Math.max(0.5, 1 - 0.1 * over);
}
/* What a person is told when a run is too short to count. One sentence
   for every page that has to say it. */
export const SHORT_RUN_MESSAGE = `A run you end early counts once it has ${MIN_COUNTED_KEYS} keystrokes and ${MIN_COUNTED_MS / 1000} seconds of typing.`;

/* Touch-only detection: does this device type with a soft keyboard?
   True for phones and tablets, false for desktops and laptops, and
   deliberately so even when the desktop has a touch digitizer or the
   browser window is narrow. An earlier version returned true on any
   single touch signal (a window under 768 px, a bare coarse pointer,
   ontouchstart, maxTouchPoints > 0). A zoomed-in desktop browser, or a
   Windows machine with a touch monitor and a mouse, then never got
   auto-focus and could never switch auto-advance on (the Auto button
   read as unavailable and the header ignored the Settings switch).
   What remains:
   - the primary input cannot hover and is coarse: the standard
     touch-first query. iPadOS keeps reporting it with a trackpad or
     keyboard attached, so iPads stay on the tap-to-start path (known
     limit, and the safe direction to be wrong in);
   - a phone or tablet user agent. (Chrome for Android in "desktop
     site" mode sends a Linux UA with neither word, and then depends
     on the media query above staying coarse, which it does unless a
     mouse is paired: with a mouse, it is a desktop here.)
   - iPadOS in desktop-UA mode, which says Macintosh but has touch points.
   Windows reports the primary pointer as fine and hover as possible
   whenever a mouse or trackpad is present, so touch laptops count as
   desktops, which is what their keyboards make them. */
/* Copied by hand into src/_includes/partials/practice/typing-shell.njk,
   which stamps <html data-touch> before any module loads. Change both. */
export function isMobileLike() {
  if (typeof window === "undefined") return false;
  try {
    if (window.matchMedia && window.matchMedia("(hover: none) and (pointer: coarse)").matches) return true;
    const ua = (navigator.userAgent || "").toLowerCase();
    if (/iphone|ipad|ipod|android|mobile/.test(ua)) return true;
    if (/macintosh/.test(ua) && navigator.maxTouchPoints > 1) return true;
  } catch {}
  return false;
}


/* The live figures are drawn every frame while a run goes. A write of
   the same text still replaces the node and makes the browser restyle
   the page, about 900 elements, sixty times a second; at a typist's
   pace that work delayed each letter's paint by tens of milliseconds
   on a slower computer. So a figure is written only when it changes. */
function put(el, txt) {
  writeText(el, txt);
}

/* The progress line moves by a transform, which needs no layout, and
   only when it has moved a tenth of a percent. */
function setFill(el, pct) {
  const v = Math.round(pct * 10) / 1000;
  if (el._fill === v) return;
  el._fill = v;
  el.style.transform = `scaleX(${v})`;
}

export class TypingEngine {
  constructor(opts) {
    this.opts = opts;
    this.host = opts.host;
    this.inputEl = opts.inputEl;
    this.textEl = opts.textEl;
    this.liveEl = opts.liveEl;          // element receiving live stat updates
    this.timerEl = opts.timerEl;        // optional progress bar fill
    this.onFinish = opts.onFinish || (() => {});
    // Told when a run starts (true, and again while it goes on) and ends (false).
    this.onRunning = opts.onRunning || (() => {});
    /* The first key of a run that types something (not a replay). */
    this.onBegin = opts.onBegin || (() => {});
    this.runMarkAt = 0;
    this.onTick = opts.onTick || (() => {});
    this.onError = opts.onError || (() => {});
    this.onCorrect = opts.onCorrect || (() => {});
    this.adaptive = opts.adaptive || null;  // { onChar(prev, ch, correct, ms, prev2), nextWords(n) }

    /* The clock, injectable. Everything that asks the time asks this,
       so the replay player (share/replay.js, Phase D3) can drive a
       recorded session through the real engine on a virtual clock and
       get the same numbers out. Default is performance.now, so every
       existing caller behaves exactly as before. */
    this.now = typeof opts.now === "function" ? opts.now : () => performance.now();
    /* capture:false builds an engine with no keyboard: no input
       binding, no focus or blur handling, nothing that would steal the
       caret from the page it is embedded in. The replay player feeds
       onChar/onBackspace itself. Absent or true -> the normal engine. */
    this.capturing = opts.capture !== false;

    /* The user's answer to "does this device have a physical
       keyboard", when they have given one. isMobileLike() above is a
       guess about hardware and it cannot be right for a tablet with a
       keyboard case: an iPad with a Magic Keyboard reports the
       touch-first media query and a tablet user agent exactly like a
       bare iPad. The page that owns the profile passes this in (a
       boolean, or a function when the preference can change under a
       live engine) -- the engine reads no storage of its own. */
    this.physicalKeyboard = opts.physicalKeyboard;

    /* Append-only keystroke log: [char-or-marker, ms since the previous
       entry]. typed[] cannot do this job -- backspace truncates it, so
       by the end of a session it holds what survived rather than what
       happened. Reset in start(); see _klog(). */
    this.keylog = [];
    this._keylogAt = 0;

    this.renderer = new Renderer(this.textEl, opts.caret || "line", {
      autoScroll: opts.autoScroll !== false,
      /* Display only, both of them: the engine counts an error the same
         way whatever the surface shows. See Renderer.setIncorrect. */
      blind: !!opts.blindMode,
      typos: opts.indicateTypos,
      /* Settings > How the text looks > Highlight the current word. */
      markWord: !!opts.markWord,
      /* Settings > Text and cursor > Cursor: the parts that act on a key
         (util/cursor-look.js rendererCursor). Display only. */
      cursor: opts.cursor || null,
      /* Settings > How the text looks > Finished words
         (engine/word-effects.js). Display only. */
      wordEffect: opts.wordEffect || "keep",
      /* And Play on: each word, or each letter. */
      wordEffectOn: opts.wordEffectOn || "word",
      /* Settings, 9 November 2026: hide extra letters, and the tape by
         word. Display only. */
      hideExtra: !!opts.hideExtraLetters,
      tapeWord: opts.tapeBy === "word",
      /* Settings > Text and cursor > Text layout > Justify. Display only. */
      justify: !!opts.justify,
      /* A person's own text runs the way its letters do (release 500). */
      autoDir: !!opts.autoDir,
    });

    this.target = "";       // chars (string)
    this.targetArr = [];
    this.typed = [];        // {ch, correct, extras:[el], tsKeyMs}
    this.cursor = 0;
    // Set of cursor positions where the user struck a wrong key at
    // some point during the session, even if they later backspaced
    // and corrected it. Used to derive missed-word data that survives
    // the typed[] truncation that backspace performs. */
    this._erroredCursorSet = new Set();
    this.startTs = 0;
    this.lastTs = 0;
    this.lastWordStartTs = 0;
    this.perWordWpm = [];
    this._lastWordMs = 0;
    this._wordMarks = [];
    /* The place of the space that ended each word in perWordWpm, so a
       page can tell which word each speed belongs to. */
    this._perWordAt = [];
    this.errors = 0;
    this.totalKeystrokes = 0;
    this._resetCounts();
    this.suspect = false;
    this.imeUsed = false;
    this.running = false;
    this.finished = false;
    // Pause / typing-guard state. Initialized to 0 (not undefined)
    // so the keystroke guard in pauseTimer() has well-defined
    // arithmetic from the very first call -- otherwise the guard's
    // `if (this._lastTypedAt && ...)` short-circuits on undefined
    // and a pre-typing pause click slips through.
    this._lastTypedAt = 0;
    this._pauseAt = 0;
    this._userPaused = false;
    this.mode = opts.mode || "time";
    /* A plain letter types its accented form in library texts
       (engine/plain-keys.js). Follows the mode, so a replay of a run,
       built from the same mode, judges its keys the same way. */
    this.plainLetters = opts.plainLetters !== undefined ? !!opts.plainLetters : LIBRARY_MODES.has(this.mode);
    /* The position of a dash just typed with a hyphen, while the next
       key may be the second hyphen of "--" (see onChar). */
    this._dashAt = -1;
    this.duration = (opts.durationSec || 30) * 1000;
    this.wordsTarget = opts.words || 25;
    this.freedom = opts.freedom !== false;
    this.spaceSkipsWords = !!opts.spaceSkipsWords;
    this.forgiveErrors = !!opts.forgiveErrors;
    this.ignoreCapitalization = !!opts.ignoreCapitalization;
    /* M7b. The locale "ignore capitalization" folds with (Turkish has
       two i's; see case-fold.js). Undefined means default folding. */
    this.locale = opts.locale || undefined;
    this.skipPunctuation = !!opts.skipPunctuation;
    /* A character no key types, by a test of each character: the cursor
       passes over it as it comes, and it counts as neither right nor
       wrong (_passKeyless). A Wikipedia article's rarer signs, shown as
       written (the owner's decision of 8 November 2026). Logged as a
       skip, so a replay through a plain engine paints the same. */
    this.autoSkip = typeof opts.autoSkip === "function" ? opts.autoSkip : null;

    /* ── Test behaviour ──────────────────────────────────────────
       Every one of these defaults to "today": an engine built without
       them behaves exactly as it did before they existed, which is
       what keeps the replay player, the home sprint and the games
       unchanged.

       stopOnError  "off" | "word" | "letter". "letter" is the old
                    boolean (the caret will not advance until the right
                    key) and is simply freedom=false, so both spellings
                    work. "word" lets you type past wrong letters but
                    refuses the space that would leave the word until
                    the word is right.
       difficulty   "normal" | "expert" | "master". Expert fails the run
                    when a word is left with an error still in it;
                    master fails it on the first wrong key.
       minWpm / minAcc / minBurst
                    0 = off. Below the number, the run fails. Speed and
                    accuracy are judged at the end of each word from the
                    third word on (two words of grace, because wpm over
                    the first second of a run is noise) and once more at
                    the finish; burst is the wpm of the single word just
                    completed and is judged on every word.
       confidenceMode "off" | "on" | "max". "on": backspace stops at the
                    start of the current word. "max": no backspace.
       lazyMode     accents are optional: e matches é. Comparison only;
                    the text on screen keeps its accents.
       strictSpace  a space is only ever right where a space is
                    expected. See the two places it is read in onChar.
       splitAt      0..1. Snapshot the counters at that fraction of the
                    run so finish() can also report the part after it
                    (the "comeback" challenge scores its second half). */
    if (opts.stopOnError === "letter" || opts.stopOnError === true) this.freedom = false;
    this.stopOnWord = opts.stopOnError === "word";
    this.difficulty = opts.difficulty === "expert" || opts.difficulty === "master" ? opts.difficulty : "normal";
    const floor = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0; };
    this.minWpm = floor(opts.minWpm);
    this.minAcc = floor(opts.minAcc);
    this.minBurst = floor(opts.minBurst);
    this.confidenceMode = opts.confidenceMode === "on" || opts.confidenceMode === "max" ? opts.confidenceMode : "off";
    this.lazyMode = !!opts.lazyMode;
    this.strictSpace = !!opts.strictSpace;
    /* The input extras (plans/options.md, sections 6 and 12). Both off
       unless the page passes them.
       oppositeShift  a capital letter counts as a wrong key unless it
                    was typed with the Shift on the other hand from the
                    letter. `handOf(ch)` answers "L" or "R" from the
                    layout's finger map (engine/layouts.js), or null for
                    a letter it cannot place, which is not judged; the
                    key's Shift side comes from input-capture.js with
                    each key of a physical keyboard, and a key without
                    it (a phone's keyboard, the site's own, a replay)
                    is not judged either. Ignore capitalization turns
                    it off: a capital that need not be typed is not
                    judged by its Shift.
       deleteOnError "off" | "letter" | "letterBefore" | "letterHard" | "word" | "wordHard"
                    (DELETE_ON_ERROR). A wrong key is counted, then
                    erased: with the letter before it, or the whole word
                    typed so far, so it must be typed again. The erase is logged
                    as a backspace, so a replay of the run through a
                    plain engine paints the same screen. */
    this.oppositeShift = !!opts.oppositeShift && !this.ignoreCapitalization;
    this.handOf = typeof opts.handOf === "function" ? opts.handOf : null;
    this.deleteOnError = DELETE_ON_ERROR.includes(opts.deleteOnError) ? opts.deleteOnError : "off";
    /* The settings of 9 November 2026.
       Each defaults to the engine as it was.
       lockCorrectWords  Backspace stops at the start of a word when the
                    word before it was typed right: only a word with a
                    mistake in it can be gone back into. Refused like
                    confidence mode, so never logged.
       ignoreLeadSpace  a space typed before a word's first letter does
                    nothing (refused, never logged). Strict space wins.
       minBurstMode "fixed" | "flex". Flex lowers the burst minimum for
                    a long word: 10 percent for each letter past five,
                    down to half the minimum (burstFloor).
       quickEnd     true: a fixed text ends on its last letter, right or
                    wrong (as it always has). false: with a mistake in
                    the last word the cursor waits at the end; a space
                    ends the run as it is, and Backspace lets the word
                    be put right first.
       underscoreSpace  "_" is the key between words, and a space typed
                    there is a wrong key (the modifier, engine/modifiers.js).
       enterBreaks  Enter is the key between lines (paragraphs), and
                    Space types it as well (Number pad, puzzles/numpad.js).
                    An Enter anywhere else is a wrong key. */
    this.lockCorrect = !!opts.lockCorrectWords;
    this.ignoreLeadSpace = !!opts.ignoreLeadSpace;
    this.minBurstFlex = opts.minBurstMode === "flex";
    this.quickEnd = opts.quickEnd !== false;
    /* A live race and a duel: the run finishes only when every letter is
       right; until then the cursor waits at the end, and Space does not
       end it (the owner, December 16, 2026). */
    this.fixToFinish = opts.fixToFinish === true;
    /* Does typing line up again at each space (engine/word-line.js;
       plans/slips.md)? Only when the page asks it to; and never where no wrong key is passed (Stop on error,
       Letter; Delete on error; a race or a duel), or where the place is
       the answer (enterBreaks, the number pad): there one place at a time
       is the same or is right, and the log needs no mark. */
    this.lineUp = opts.lineUp === true
      && this.freedom && this.deleteOnError === "off" && !this.fixToFinish && !opts.enterBreaks;
    this.wl = null;
    this.underscoreSpace = !!opts.underscoreSpace;
    this.enterBreaks = !!opts.enterBreaks;
    this.fpsLimit = [15, 30, 60].includes(Number(opts.fpsLimit)) ? Number(opts.fpsLimit) : 0;
    this._fixLast = false;
    this._lastWordChars = 0;
    this.wrongShift = 0;
    this.shiftJudged = 0;
    this._erasedFlip = 0;
    this.splitAt = floor(opts.splitAt) < 1 ? floor(opts.splitAt) : 0;
    /* timeLimitSec: end a text-bounded mode at a deadline as well
       (a custom word test "limited by time"). The mode keeps its name,
       which is what every privacy and recording rule keys on; only the
       clock is borrowed from time mode. */
    this.timed = floor(opts.timeLimitSec) > 0;
    if (this.timed) this.duration = floor(opts.timeLimitSec) * 1000;
    /* reportEvery: how often the live speed and accuracy readouts are
       written (Settings > Live numbers > Update speed and accuracy
       every). "word": when the cursor crosses into a new word; "line":
       when it reaches a new line of the text; "page": only at the end
       of the run. Anything else writes them every frame, as before, for
       the replay player and anything else that builds an engine without
       it. The time readout is written every frame whatever this says. */
    this.reportEvery = ["word", "line", "page"].includes(opts.reportEvery) ? opts.reportEvery : null;
    /* The speed and accuracy on screen now, for a page that draws more
       from them (the practice page's readout bars). */
    this.shown = { wpm: 0, acc: 100 };
    /* The unit the live speed is written in (util/speed-unit.js): the
       page passes the person's. Display only: everything the engine
       measures and reports stays in wpm. */
    this.speedUnit = speedUnitOf(opts.speedUnit);
    /* null while a run is alive or ended normally; { reason, ... } once
       it has failed. A failed run still reaches onFinish (the page
       shows the card) but carries this, and nothing records it. */
    this.failed = null;
    this._wordsDone = 0;
    this._split = null;
    this.tickHandle = null;

    this.host.dataset.mode = this.mode;
    this.host.dataset.state = "idle";
    if (opts.hint) this.setHint(opts.hint);

    this.capture = !this.capturing ? null : attachInput(this.inputEl, this.host, {
      onChar: (k, ts, key) => this.onChar(k, ts, key),
      onBackspace: (word) => this.onBackspace(word),
      /* enterBreaks: Enter types the break between lines. */
      enterTypes: () => this.enterBreaks && !this.finished,
      onRestart: () => this.restart(),
      onEscape: () => this.escape(),
      /* "off" | "tab" | "esc" | "enter": which single key restarts.
         A value or a function; the engine reads no storage itself. */
      quickRestart: () => (typeof opts.quickRestart === "function" ? opts.quickRestart() : opts.quickRestart) || "off",
      onPaste: () => toast("You can't paste into a test: it would not be typing.", "bad"),
      // IME + blur paths no longer auto-pause. Mobile browsers
      // fire compositionstart on programmatic input.value writes
      // (virtual keyboard taps) which was the last remaining
      // accidental-pause source. Pause now happens via the
      // Pause button or Esc -- nowhere else.
      /* Noted, not acted on: a run typed through an input method on a
         keyboard (Vietnamese Telex, say) turns several keys into one
         character, so it is no measure of key speed and feeds no level
         (engine/skill.js). A phone fires this on every tap, so the
         practice page only counts it on a keyboard. */
      onImeStart: () => { this.imeUsed = true; },
      onImeEnd: () => {},
      /* M7b layout emulation and the layout-mismatch hint. Both are
         optional and both are null unless practice-boot passes them. */
      emulateKey: opts.emulateKey || null,
      observeKey: opts.observeKey || null,
      onBlur: () => {},
      onFocus: () => {
        // Don't auto-resume when the user explicitly hit Pause.
        // Without this, the virtual-keyboard refocus cycle (or
        // any incidental refocus) immediately undoes the pause.
        if (!this._userPaused) this.resumeTimer();
        // Clear the mobile "tap to start" hint once the surface gets
        // its first real focus -- whether from a tap or otherwise.
        if (this.host.dataset.mobileWaiting === "true") {
          delete this.host.dataset.mobileWaiting;
          this.setHint("");
        }
      },
      /* The keys of a long text (a book, a poem, a text of yours):
         Tab restarts the paragraph, Shift+Enter skips the sentence and
         Ctrl+Enter (Cmd+Enter on a Mac) the paragraph. Both read per
         keypress, through functions, like quickRestart: whether this
         run is a long text is the page's to say, and which key
         restarts a paragraph is Settings'. */
      longText: () => (typeof opts.longText === "function" ? !!opts.longText() : !!opts.longText),
      paragraphRestart: () => (typeof opts.paragraphRestart === "function" ? opts.paragraphRestart() : opts.paragraphRestart) || "off",
      onParagraphRestart: () => this.longTextAction("restart-paragraph"),
      onSkipSentence: () => this.longTextAction("skip-sentence"),
      onSkipParagraph: () => this.longTextAction("skip-paragraph"),
      onRestartArmed: (kind) => {
        this.host.dataset.restartArmed = "true";
        const p = this.host.querySelector(".tt-restart-prompt");
        if (p) p.textContent = kind === "paragraph"
          ? "Back to the start of the paragraph. Press Enter to restart the whole text, Tab to leave, or any other key to carry on."
          : "Press Enter to restart, Tab to leave, or any other key to carry on.";
      },
      onRestartDisarmed: () => {
        delete this.host.dataset.restartArmed;
        const p = this.host.querySelector(".tt-restart-prompt");
        if (p) p.textContent = "";
      },
    });
    // Mobile: skip auto-focus. iOS Safari + Chrome Android won't raise
    // the soft keyboard from a programmatic focus() call on page load
    // anyway, and the keyboard sliding up the moment the page renders
    // is a jarring experience. Show the unfocused state instead;
    // input-capture's touchend/click handlers will turn the user's
    // first tap on the typing surface into a real focus that raises
    // the keyboard. The predicate is isMobileLike() above: touch-first
    // media query or a phone/tablet user agent, and nothing weaker,
    // because a desktop that lands here by mistake has to click the
    // surface before every run and can never auto-advance.
    if (!this.capturing) {
      /* No keyboard, so no focus story to tell. */
    } else if (this.softKeyboardOnly()) {
      this.host.dataset.mobileWaiting = "true";
      this.host.dataset.focused = "false";
      this.setHint("");
    } else if (this.focusIsFree()) {
      this.capture.focus();
    }
    /* From here the stage's data-focused is the truth, so the words may
       blur while the text lacks the keyboard (typing-surface.css, release
       221); the first paint, before this, keeps them sharp, and a page
       whose text takes the keyboard as it loads never blurs them. */
    if (this.capturing) this.host.dataset.focusKnown = "true";
  }

  /* Focus is the engine's to take when it is on nothing (the body of
     a fresh page) or already in the typing area: the text, or the
     test's own controls around it (the page's <main>, and the test bar
     where it sits in the header's slot), whose press asked for this
     test. Anywhere else, a person put it there: on a slow load they
     may have opened a header panel, the search or Settings before the
     engine started, and taking focus then closed it under them. */
  focusIsFree() {
    const a = document.activeElement;
    if (!a || a === document.body || a === document.documentElement) return true;
    if (a === this.inputEl || this.host.contains(a)) return true;
    const area = this.host.closest("main");
    return !!(area && area.contains(a)) || !!a.closest("#header-slot");
  }

  /* "Nothing here can type without a tap first." Touch-first hardware
     AND no physical keyboard declared for this device. Every place the
     engine decides whether to take focus by itself asks this rather
     than isMobileLike() directly, so a tablet with a keyboard case
     starts its next run already able to type. */
  softKeyboardOnly() {
    const pk = typeof this.physicalKeyboard === "function"
      ? this.physicalKeyboard() : this.physicalKeyboard;
    return !pk && isMobileLike();
  }

  /* Append one entry to the keystroke log. `op` is a single character:
     the character typed, or one of the MARK_* values. The delta is
     milliseconds since the previous entry -- for the first entry,
     since the session started. One push and one subtraction per key:
     no layout is read, which is what keeps check-typing-perf honest.

     The time since the start is what is rounded, and the delta is the
     difference of two of those (release 612c). Each gap rounded on its
     own left an error of up to half a millisecond that added up over a
     run, so the log's length, which the replay and the account service
     time the run by, was not the card's. The start moves on over a
     pause (resumeTimer), so a pause is in neither. */
  _klog(op, ts) {
    this._markLog();
    const at = this.running ? Math.max(this._keylogAt, Math.round(ts - this.startTs)) : this._keylogAt;
    this.keylog.push([op, at - this._keylogAt]);
    this._keylogAt = at;
  }

  /* A run that lines up at each space says so first in its log. */
  _markLog() {
    if (this.wl && !this.keylog.length) this.keylog.push([MARK_RULE, 0]);
  }

  /* The counts behind speed and accuracy (release 241).

     correctChars  what speed counts: from release 561 the characters of
                   whole right words and their spaces (creditedChars),
                   built on the characters that stand credited in the
                   text now (_charCredits). A correct character taken back
                   (Backspace, Ctrl+Backspace, Delete on error, Restart
                   paragraph) takes its credit with it, so speed is net
                   of every correction and a word typed, erased and
                   typed again counts once. Runs saved before release
                   241 counted every correct keystroke here; their
                   stored speeds are not recomputed.
     correctKeys   correct keystrokes, whatever became of them: what
                   accuracy counts, with autoCorrect taken off.
     autoCorrect   characters cleared for the typist with no key pressed
                   (skip punctuation): they count toward speed and raw,
                   never toward accuracy, which is right keys over keys
                   pressed (the owner, 22 November 2026: dictation
                   showed 103% accuracy).
     netAuto       how many of correctChars were cleared that way.

     engine/metrics.js analyseRun keeps the same counts from the log. */
  _resetCounts() {
    this._charCredits = 0;
    this.correctKeys = 0;
    this.autoCorrect = 0;
    this.netAuto = 0;
    /* Per place: 1 credited by a key, 2 cleared for free, else empty. */
    this._cred = [];
    /* The whole-word count, kept from key to key: the places a key changed
       since it was last read, and whether the text itself is new. */
    this._credDue = [];
    this._credNew = true;
  }
  /* What speed counts (release 561): the characters of whole right words
     and the spaces after them, by the rule in metrics.js wordCredit, which
     the replay and the account service use too. `correctChars` reads it,
     so every page that turns the engine's count into speed (the ghost,
     the pace line, a run in parts) counts whole words; `_charCredits`
     counts every right character on its own. A key changes the count by
     the places it touched, never by a walk of the text: in a chapter of
     200,000 characters that walk was 8 ms of every key. */
  get correctChars() { return this.creditedChars(); }
  creditedChars() {
    if (!this._cred) return 0;
    const bad = this.wl ? this.wl.spoiled : null;
    const on = (i) => !!this._cred[i] && !(bad && bad.has(i));
    if (this._credNew) {
      this._wc = makeWordCredit(this.targetArr);
      for (let i = 0; i < this._cred.length; i++) if (on(i)) this._wc.set(i, true);
      this._credNew = false;
    } else for (const i of this._credDue) this._wc.set(i, on(i));
    this._credDue.length = 0;
    return this._wc.total;
  }
  _credit(pos, auto) {
    if (this._cred[pos]) return;
    this._credDue.push(pos);
    this._cred[pos] = auto ? 2 : 1;
    this._charCredits++;
    if (auto) this.netAuto++;
  }
  /* Every place from `pos` on gives its credit back. */
  _uncreditFrom(pos) {
    const c = this._cred;
    for (let i = pos; i < c.length; i++) {
      if (!c[i]) continue;
      this._credDue.push(i);
      this._charCredits--;
      if (c[i] === 2) this.netAuto--;
    }
    if (c.length > pos) c.length = pos;
  }
  /* A word whose closing space a backspace has gone back over is not
     finished any more: its per-word speed comes off the list and its
     clock goes back to when it began, so typed again it is timed and
     counted once (as metrics.js closeWord does with its t0). */
  _reopenWords() {
    const m = this._wordMarks;
    while (m.length && m[m.length - 1].end >= this.cursor) {
      const w = m.pop();
      if (w.scored) { this.perWordWpm.pop(); this._perWordAt.pop(); }
      if (w.done) this._wordsDone = Math.max(0, this._wordsDone - 1);
      this.lastWordStartTs = w.t0;
    }
  }
  /* A timed test ends on time: is the clock at or past its duration?
     Read with the clock frozen at a pause. */
  _timedMode() {
    return this.mode === "time" || this.mode === "tape" || !!this.timed;
  }
  _pastDeadline(ts) {
    if (!this.running || !this._timedMode() || !(this.duration > 0)) return false;
    return ((this._pauseAt || ts) - this.startTs) >= this.duration;
  }

  setHint(text) {
    if (!this.opts.hintEl) return;
    this.opts.hintEl.textContent = text;
  }

  /* start(target, opts?)
       target  string OR array of paragraph strings
       opts.paragraphs  optional array (legacy form). When target is
                        an array OR opts.paragraphs is given, the
                        renderer paints visible paragraph breaks while
                        the engine's targetArr stays flat so cursor
                        logic doesn't change. */
  start(target, opts = {}) {
    const paragraphs = Array.isArray(target) ? target : opts.paragraphs;
    this._learn();
    if (paragraphs && paragraphs.length > 1) {
      // Engine target = paragraphs joined with a single space (the
      // user types one space to cross between paragraphs). The
      // renderer wraps each paragraph in its own visible block.
      this.target = paragraphs.join(" ");
      this._paragraphs = paragraphs;
    } else {
      this.target = (typeof target === "string" ? target : (paragraphs && paragraphs[0])) || "";
      this._paragraphs = null;
    }
    this.targetArr = Array.from(this.target);
    this._credNew = true;
    this.wl = this.lineUp ? this._newLine() : null;
    this._aim = [];
    this._aimBack = false;
    this._aimMarks = [];
    this.typed = [];
    this.cursor = 0;
    this.keylog = [];
    this._keylogAt = 0;
    this.startTs = 0;
    this.lastKeyTs = 0;
    this.errors = 0;
    this.totalKeystrokes = 0;
    this._resetCounts();
    this.wrongShift = 0;
    this.shiftJudged = 0;
    this.perWordWpm = [];
    this._lastWordMs = 0;
    this._wordMarks = [];
    /* The place of the space that ended each word in perWordWpm, so a
       page can tell which word each speed belongs to. */
    this._perWordAt = [];
    this.lastWordStartTs = 0;
    this.suspect = false;
    this.imeUsed = false;
    this.running = false;
    this.finished = false;
    // Reset pause-related state on every new session so a stale
    // pauseAt from a previous engine instance can't carry over.
    // _lastTypedAt at 0 (not undefined) keeps the pauseTimer guard's
    // arithmetic well-defined from the first keystroke onward.
    this._lastTypedAt = 0;
    this._pauseAt = 0;
    this._userPaused = false;
    /* For the results card and the recorder: whether this run was
       paused (a paused test sets no best, engine/test-rules.js), and
       when the last key of any kind was pressed, so a timed test left
       to the clock can be told from one typed to its end. */
    this._pauses = 0;
    this._pausedMs = 0;
    this._lastKeyAt = 0;
    this._erroredCursorSet = new Set();
    this.failed = null;
    this._wordsDone = 0;
    this._split = null;
    this._fixLast = false;
    this._fixTold = false;
    delete this.host.dataset.fixLast;
    /* The parts skipped without typing, as { from, to, kind } in the
       order they were skipped, kept true as a backspace or a paragraph
       restart takes some back (see _pruneSkips); and whether the run
       reached its end by a skip. */
    this._skips = [];
    this._endedBySkip = false;
    delete this.host.dataset.failed;
    delete this.host.dataset.erased;
    this.host.dataset.state = "ready";
    if (this.capturing) setRunning(false);
    /* opts.before: the text a resumed run leaves behind, drawn as typed
       ahead of it (engine/resume-spot.js textBefore). Drawn only: none
       of it is in this.target, so it counts for nothing here. */
    this.renderer.setText(this._paragraphs || this.target, opts.before || null);
    this._reportAt = 0;
    this._reportLine = null;
    this.updateLive(0, 100, 0, true);
    if (this.timerEl) setFill(this.timerEl, 0);
    // Mobile: never auto-focus, never tell the user to "press any key".
    // The surface stays blurred until they tap. We re-arm the waiting
    // flag on every start() (not just the constructor) so restart and
    // post-completion flows behave the same way.
    if (!this.capturing) {
      /* capture:false -- nothing to focus and nobody to ask for a key. */
    } else if (this.softKeyboardOnly()) {
      /* The text already has the keyboard (a tap on it before the
         page's script had loaded, or a new test while typing): keep
         it, so the phone's keyboard stays up and the next key types.
         Otherwise wait for a tap. */
      if (document.activeElement === this.inputEl) {
        delete this.host.dataset.mobileWaiting;
        this.host.dataset.focused = "true";
      } else {
        this.host.dataset.mobileWaiting = "true";
        this.host.dataset.focused = "false";
      }
      this.setHint("");
    } else {
      this.setHint("Press any key to start");
    }
  }

  appendStream(text) {
    this.target += (this.target.endsWith(" ") || !this.target.length ? "" : " ") + text;
    this.targetArr = Array.from(this.target);
    if (this.wl) this.wl.arr = this.targetArr;
    this._credNew = true;
    this.renderer.appendText(text);
  }

  /* `key` is what input-capture.js knows about the key beyond its
     character: { shift: "left" | "right" | "both" | "none" | null }
     for a key of a physical keyboard, undefined otherwise. */
  onChar(ch, tsRaw, key) {
    this._learn();
    const ts = this.now();
    // Auto-advance swaps the text in place the instant a run ends. A
    // trailing keystroke from the previous run (the user's hand is
    // still moving) would otherwise land as the first error of the
    // new one. practice-boot sets _ignoreUntil for a few hundred ms
    // after the swap; keystrokes inside that window are dropped.
    if (this._ignoreUntil && ts < this._ignoreUntil) return;
    /* A non-breaking space, which Option and Space type on a Mac and some
       French layouts type by themselves, is a space: held as an extra
       letter, it would join two words that the person kept apart. */
    if ((ch === "\u00a0" || ch === "\u202f") && this.targetArr[this.cursor] !== ch) ch = " ";
    /* Underscores for spaces: where a space belongs, "_" is that key and
       a typed space is a wrong one. What is logged is what it read as. */
    if (this.underscoreSpace && this.targetArr[this.cursor] === " ") {
      if (ch === "_") ch = " ";
      else if (ch === " ") ch = "_";
    }
    /* Enter for the break between lines: where the break belongs,
       Enter ("\n") types it, and so does Space (owner, December 19,
       2026: a space there was a wrong key until then). */
    if (this.enterBreaks && this.targetArr[this.cursor] === " " && ch === "\n") ch = " ";
    /* A space before a word's first letter, refused (ignoreLeadSpace). */
    if (ch === " " && this.ignoreLeadSpace && !this.strictSpace && !this.finished) {
      const exp = this.targetArr[this.cursor];
      if (exp !== undefined && exp !== " " && (this.cursor === 0 || this.targetArr[this.cursor - 1] === " ")) return;
    }
    /* Quick end off: the cursor waits at the end. A space ends the run
       as it is (not logged: a run's end is not a key of it); any other
       key does nothing. */
    if (this._fixLast && this.cursor >= this.targetArr.length) {
      if (ch === " " && !this.fixToFinish) this.finish();
      return;
    }
    /* A timed test ends on time: a key that falls at or after the bell
       (the frame loop that rings it stops in a hidden tab) is refused,
       and ends the run there. */
    if (this._pastDeadline(ts)) { this.finish(); return; }
    // Stamp the very last keystroke so any pause path (notably the
    // mobile soft-keyboard tap accidentally hitting the Pause button)
    // can short-circuit when the user was clearly mid-typing.
    this._lastTypedAt = ts;
    this._lastKeyAt = ts;
    if (!this.running && !this.finished) this.beginRunning(ts);
    if (this.finished) return;
    this._resumeOnKey();
    /* Stop on error, "word": the space that would LEAVE a word with an
       error still in it is refused. Refused means inert: it is not
       logged, not counted as a keystroke and not counted as an error
       (the wrong letters already were). That is deliberate. Because
       the refused key never enters the keystroke log, a shared replay
       of this run goes through an ordinary engine and paints the same
       screen, so "word" needs no bit in the share mask. */
    if (this.stopOnWord && ch === " " && this._spaceBlocked()) {
      this.host.dataset.refused = "true";
      return;
    }
    /* Fix to finish (a race or a duel, lb/boards.js RACE_ENGINE): typing
       stops at a mistake (the owner, December 19, 2026). The wrong letter
       is placed and marked as ever; every key after it but Backspace is
       refused, as a refused space is above: not logged, not counted, not
       an error. So the log never holds a letter past a mistake left in,
       and the account service's replay (engine/verify.js) holds it to
       that. */
    if (this.fixToFinish && this._heldAtError()) {
      this.host.dataset.refused = "true";
      const now = Date.now();
      if (this.capturing && (!this._holdToldAt || now - this._holdToldAt > 4000)) {
        this._holdToldAt = now;
        toast("Fix the mistake first. Press Backspace to go back to it.");
      }
      return;
    }
    if (this.host.dataset.refused) delete this.host.dataset.refused;
    /* Two hyphens for a dash (plans/copy.md, Typography). A dash is one
       character typed with one hyphen; many people type "--", and the
       site's old texts asked for it. The second hyphen, right after a
       dash typed with a hyphen, is set aside like a refused key: not
       logged, not a keystroke, not an error, so the letter after the
       dash is not marked wrong for a habit. A third is an ordinary key. */
    if (ch === "-" && this._dashAt >= 0 && this._dashAt === this.cursor - 1) {
      const next = this.targetArr[this.cursor];
      this._dashAt = -1;
      if (next !== "-" && !isDash(next)) return;
    }
    this._dashAt = -1;
    /* A keyless character was just passed, and the key that came is that
       very character: this keyboard has it after all (a pound sign on a
       British keyboard set to US in Settings). Set aside like the second
       hyphen, so the key after it is not marked wrong. */
    if (this.autoSkip && this.cursor > 0 && ch !== this.targetArr[this.cursor] && ch === this.targetArr[this.cursor - 1]
      && this.autoSkip(ch) && (this.typed[this.cursor - 1] || {}).skipped) return;
    if (this.splitAt && !this._split && this._pastSplit(ts)) {
      this._split = { correctChars: this.creditedChars(), ok: this.correctKeys, auto: this.autoCorrect, keys: this.totalKeystrokes, ms: ts - this.startTs };
    }
    /* Logged here, next to totalKeystrokes++, so the log and the
       keystroke count stay one-to-one: every key that counts is in the
       log, and a key dropped by the _ignoreUntil guard above is in
       neither. */
    /* A keyless character under the cursor (a backspace went back over
       one, or the text starts with one) is passed first. */
    if (this._passKeyless() && this.finished) return;
    this._klog(ch, ts);
    this.totalKeystrokes++;

    /* A run that lines up at each space takes another way from here. */
    if (this.wl) { this._lineKey(ch, ts, key); return; }

    /* `let`, because skip punctuation below moves the caret and the
       key is then judged against where it landed. */
    let expected = this.targetArr[this.cursor];
    const lastTs = this.lastKeyTs || this.startTs;
    const keyMs = ts - lastTs;
    this.lastKeyTs = ts;

    if (expected === undefined) {
      // Typed beyond the end of target — for fixed-length modes this is a no-op;
      // for adaptive/zen we should have streamed more by now.
      if (this.mode === "zen") return;
      return;
    }

    // ── Preferences-driven equivalence ──────────────────────────
    // ignoreCapitalization: case-insensitive match.
    let correct = this._same(ch, expected);
    let extras = [];
    /* Set when forgiveErrors swallowed a dropped letter. The keystroke
       itself is then "correct", but a letter was still missed, and
       master difficulty judges the miss. */
    let forgave = false;

    // skipPunctuation: any expected punctuation char auto-clears, no
    // matter what the user types. We mark each skipped position correct
    // and advance until we land on a non-punctuation expected char.
    if (this.skipPunctuation && expected && SKIP_PUNCT.test(expected) && ch !== expected) {
      while (this.cursor < this.targetArr.length && SKIP_PUNCT.test(this.targetArr[this.cursor])) {
        this.renderer.setCorrect(this.cursor);
        this.correctKeys++;
        this.autoCorrect++;
        this._credit(this.cursor, true);
        this.cursor++;
      }
      this.renderer.moveCaretTo(this.cursor);
      // Re-evaluate against the new expected char.
      /* And carry on judging against it. This used to re-check only
         `correct` and leave `expected` on the punctuation just
         cleared, so every test below still saw the comma: "Pressed
         space mid-word" fired on the space after it, and "ab, c"
         typed "ab c" -- the very thing this setting exists for --
         painted that space red and counted a slip. With the space
         skip on, the same key took the other branch and was credited,
         so the two settings disagreed about one keystroke. The word
         that ends at that space is now counted as finished, too.
         engine/metrics.js analyseRun walks the same rule, and
         scripts/check-metrics.mjs drives this engine against it. */
      const nextExpected = this.targetArr[this.cursor];
      if (nextExpected !== undefined) {
        expected = nextExpected;
        correct = this._same(ch, nextExpected);
      }
    }

    // spaceSkipsWords: pressing space mid-word jumps to the start of
    // the next word. We mark unfilled positions in the current word
    // incorrect-skipped (correct=false) but advance the cursor past
    // the upcoming space.
    /* strictSpace, first of two: a space inside a word is an error on
       THAT letter and nothing kinder. Today's engine is already that
       strict when no assist is on (see "Pressed space mid-word" just
       below), so what strict space actually removes is the two lenient
       readings an assist adds: this jump to the next word, and the
       forgiveErrors look-ahead further down that reads a space typed
       on a word's last letter as "dropped one letter, carried on". It
       outranks both switches. */
    if (this.spaceSkipsWords && !this.strictSpace && !this.enterBreaks && ch === " " && expected !== " ") {
      /* Leaving a word with holes in it is an uncorrected error by
         definition, which is all expert needs to know. */
      const skipFails = this.difficulty !== "normal";
      while (this.cursor < this.targetArr.length && this.targetArr[this.cursor] !== " ") {
        if (!this.typed[this.cursor]) {
          this.renderer.setIncorrect(this.cursor, "·");
          this.errors++;
        }
        this.cursor++;
      }
      // Skip the space itself, count it as a correct keystroke.
      if (this.cursor < this.targetArr.length && this.targetArr[this.cursor] === " ") {
        this.renderer.setCorrect(this.cursor);
        this.correctKeys++;
        this._credit(this.cursor);
        /* Not a finished word for the per-word speeds, but a backspace
           back over this space must still put the word's clock back. */
        this._wordMarks.push({ end: this.cursor, t0: this.lastWordStartTs, scored: false, done: false });
        this.cursor++;
      }
      this.renderer.moveCaretTo(this.cursor);
      this.lastKeyTs = ts;
      this.lastWordStartTs = ts;
      if (skipFails) this.fail(this.difficulty);
      return;
    }

    if (ch === " " && expected !== " ") {
      // Pressed space mid-word in normal (non-skip) mode → mark wrong.
      correct = false;
    }

    /* Opposite-hand Shift: the right capital, typed with the wrong
       Shift (or with Caps Lock and no Shift), is a wrong key. It is
       painted and logged as its small letter, so the card, the strip
       and a replay through a plain engine all see a wrong key there. */
    let shiftWrong = false;
    const judged = correct && this.oppositeShift && key && key.shift && ch !== ch.toLowerCase() ? this._shiftWrong(ch, key.shift) : null;
    if (judged !== null) this.shiftJudged++;
    if (judged) {
      shiftWrong = true;
      correct = false;
      this.wrongShift++;
      ch = ch.toLowerCase();
      const last = this.keylog[this.keylog.length - 1];
      if (last) last[0] = ch;
    }

    // forgiveErrors: when the typed char is wrong but matches the
    // EXPECTED char one position ahead, treat as a "skipped char" —
    // the user dropped one and continued. Auto-insert a synthetic
    // wrong on the missed position and advance.
    /* strictSpace, second of two: a space is never the forgiven key. */
    if (!correct && !shiftWrong && this.forgiveErrors && expected !== undefined && !(this.strictSpace && ch === " ")) {
      const next = this.targetArr[this.cursor + 1];
      const matchAhead = next !== undefined && this._same(ch, next);
      if (matchAhead) {
        // Mark current as incorrect-skipped but quiet, advance one.
        this.renderer.setIncorrect(this.cursor, "·");
        this.errors++;
        this.cursor++;
        forgave = true;
        correct = true; // the keystroke is correct for the next slot
      }
    }

    if (correct) {
      if (ch === "-" && isDash(expected)) this._dashAt = this.cursor;
      this.renderer.setCorrect(this.cursor);
      this.correctKeys++;
      this._credit(this.cursor);
      this.onCorrect(ch, this.cursor);
    } else {
      this.renderer.setIncorrect(this.cursor, ch);
      this.errors++;
      // Persistent flag: this position had at least one wrong key.
      // Survives backspace+retype so the missed-word recorder can
      // still credit the word with a flub even if the user fixed it.
      this._erroredCursorSet.add(this.cursor);
      this.onError(ch, expected, this.cursor);
    }

    // Adaptive learning hook
    if (this.adaptive && this.adaptive.onChar) {
      const prev = this.cursor > 0 ? this.targetArr[this.cursor - 1] : null;
      // One more char of lookback so the model can record trigrams as
      // well as bigrams. Null for the first two positions of a run,
      // which is why the first two keystrokes contribute no chain.
      const prev2 = this.cursor > 1 ? this.targetArr[this.cursor - 2] : null;
      /* By key, not by glyph: an em dash is practice of the hyphen
         key, an "é" typed as "e" of the e key (engine/plain-keys.js). */
      const k = (c) => keyFor(c, this.plainLetters);
      this.adaptive.onChar(k(prev), k(expected), correct, keyMs, k(prev2));
      if (this.adaptive.onKey) this.adaptive.onKey(k(expected), correct, keyMs);
    }

    this.typed[this.cursor] = { ch, correct, extras, ts, keyMs };

    // Word-WPM bookkeeping: when finishing a word boundary, snapshot.
    let wordWpm = -1;
    if (expected === " " && correct) {
      /* One speed per word (release 241), the standard per-word timing
         and the word strip's (metrics.js closeWord): its letters and the
         space that ends it, over the time from the space before (or the
         first key). Before, this counted the letters alone, so the strip
         and the "Each word" chart gave one word two speeds. The space is
         the one under the cursor, or, when the forgiving setting let a
         dropped space go, the one just passed. */
      const spaceAt = forgave ? this.cursor - 1 : this.cursor;
      let letters = 0;
      for (let i = spaceAt - 1; i >= 0 && this.targetArr[i] !== " "; i--) letters++;
      /* Between the log's own whole milliseconds (_klog), so the replay
         and the account service work out the same consistency. */
      const wordMs = Math.round(ts - this.startTs) - Math.round(this.lastWordStartTs - this.startTs);
      this._lastWordChars = letters;
      const wpm = wordMs > 0 ? ((letters + 1) / 5) / (wordMs / 60000) : 0;
      /* A word timed at 0 ms (keys on one tick of a coarse clock) has no
         speed to give, and is left out rather than scored at a few wpm. */
      const scored = letters > 0 && wordMs > 0 && wpm < 400;
      if (scored) { this.perWordWpm.push(wpm); this._perWordAt.push(spaceAt); }
      this._wordMarks.push({ end: spaceAt, t0: this.lastWordStartTs, scored, done: true });
      this.lastWordStartTs = ts;
      this._wordsDone++;
      /* A word that took no measurable time (a replay fed in one
         tick) has no burst to judge; Infinity passes every minimum. */
      if (letters > 0) wordWpm = wordMs > 0 ? wpm : Infinity;
    }

    // Advance cursor if freedom-allowed or correct.
    const at = this.cursor;
    if (correct || this.freedom) {
      this.cursor++;
      this.renderer.moveCaretTo(this.cursor);
    }

    /* Difficulty and the minimums, judged after the key is painted so
       the card that follows shows the keystroke that ended the run. */
    if (this._judge(correct && !forgave, wordWpm, ts)) return;

    /* Delete on error: the wrong key, counted above, erases itself
       before anything asks whether the text is done. */
    if (!correct && this.deleteOnError !== "off") this._eraseError(at, ts);

    this._afterKey();
  }

  /* What follows every key, whichever rule judged it: the keyless
     characters, the end of the text, more words. */
  _afterKey() {
    /* The cursor passes over a keyless character as soon as it reaches
       one; at the end of the text that ends the run. */
    this._passKeyless();
    if (this.finished) return;

    /* How long the last word took, when this key finished the text: no
       space comes after it to time it by (finish, _scoreLastWord). */
    if (this.cursor >= this.targetArr.length) this._lastWordMs = Math.round(this._lastKeyAt - this.startTs) - Math.round(this.lastWordStartTs - this.startTs);

    // Check end conditions. Adaptive mode is bounded (a 60-word session
    // generated from your weak keys); zen mode is endless and only ends
    // on Escape — so it gets the streaming branch below.
    if (this.mode === "words" || this.mode === "quote" || this.mode === "custom" ||
        this.mode === "challenge" || this.mode === "lesson" || this.mode === "drill" ||
        this.mode === "adaptive" || this.mode === "letters" || this.mode === "book" ||
        this.mode === "idiom" || this.mode === "poem" || this.mode === "parable" ||
        this.mode === "dialogue" || this.mode === "dictionary" || this.mode === "tape" ||
        isPuzzleMode(this.mode)) {
      if (this.cursor >= this.targetArr.length) {
        if (this.fixToFinish) { if (this._allClean()) this.finish(); else this._waitForFix(); }
        else if (this.quickEnd || this._wordClean()) this.finish();
        else this._waitForFix();
      }
    }
    // Zen, and a timed test: stream more words as we approach the end
    // (a timed test only when the page hands over nextWords).
    if ((this.mode === "zen" || this.mode === "time") && this.adaptive && this.adaptive.nextWords && this.targetArr.length - this.cursor < 30) {
      this._learn();
      const more = this.adaptive.nextWords(20);
      if (more) this.appendStream(more);
    }

    this.tickLive();
  }

  /* The state of a run that lines up at each space, told to the surface
     and to the counts as it changes (engine/word-line.js). */
  _newLine() {
    return new WordLine(this.targetArr, (a, b) => this._same(a, b), {
      forgive: this.forgiveErrors, strictSpace: this.strictSpace,
      free: this.skipPunctuation ? (c) => SKIP_PUNCT.test(c) : null,
    }, {
      set: (i, rec) => {
        if (this._cred[i]) { this._charCredits--; if (this._cred[i] === 2) this.netAuto--; this._cred[i] = 0; }
        this._credDue.push(i);
        if (!rec) { delete this.typed[i]; this.renderer.setUntyped(i); return; }
        this.typed[i] = { ch: rec.ch, correct: rec.ok, extras: [], ts: this.lastKeyTs, keyMs: 0, ...(rec.skipped ? { skipped: true } : {}) };
        if (rec.skipped) { this.renderer.setSkipped(i); return; }
        if (rec.credit) this._credit(i, !!rec.auto);
        if (rec.ok) this.renderer.setCorrect(i);
        else this.renderer.setIncorrect(i, rec.hole ? "\u00B7" : rec.ch);
      },
      spoil: (i) => { this._credDue.push(i); },
      extra: (i, list) => { if (this.renderer.setExtras) this.renderer.setExtras(i, list); },
    });
  }

  /* One key of a run that lines up at each space. The state judges it;
     this keeps the counts, the word speeds and the rules that can end a
     run, as onChar does for the other rule. */
  _lineKey(ch, ts, key) {
    const wl = this.wl;
    const lastTs = this.lastKeyTs || this.startTs;
    this.lastKeyTs = ts;
    if (this.cursor >= this.targetArr.length) return;
    /* Opposite-hand Shift, as in onChar: the right capital typed with the
       wrong Shift is a wrong key, painted and logged as its small letter. */
    if (this.oppositeShift && key && key.shift && ch !== ch.toLowerCase() && this._same(ch, wl.expects(ch))) {
      const wrong = this._shiftWrong(ch, key.shift);
      if (wrong !== null) this.shiftJudged++;
      if (wrong) {
        this.wrongShift++;
        ch = ch.toLowerCase();
        const last = this.keylog[this.keylog.length - 1];
        if (last) last[0] = ch;
      }
    }
    const r = wl.key(ch);
    this.correctKeys = wl.right;
    this.errors = wl.wrong;
    this.autoCorrect = wl.auto;
    this.cursor = wl.cursor;
    if (this.typed.length > this.cursor) this.typed.length = this.cursor;
    const good = r.ok && !r.missed;
    if (r.ok) this.onCorrect(ch, r.at);
    else this.onError(ch, this.targetArr[r.at], r.at);
    this._markWrong(r);
    const keyMs = ts - lastTs;
    this._aim.push({ at: r.at, ch, ok: good, ms: keyMs, kind: r.kind, missed: !!r.missed });
    if (this.adaptive && this.adaptive.onKey) this.adaptive.onKey(keyFor(this.targetArr[r.at], this.plainLetters), good, keyMs);
    if (r.kind === "space" || r.kind === "early" || r.kind === "joined" || r.kind === "parted") this._feedSoon(r);
    let wordWpm = -1;
    if (r.kind === "space") {
      let letters = 0;
      for (let i = r.end - 1; i >= 0 && this.targetArr[i] !== " "; i--) letters++;
      /* Between the log's whole milliseconds, as in onChar. */
      const wordMs = Math.round(ts - this.startTs) - Math.round(this.lastWordStartTs - this.startTs);
      this._lastWordChars = letters;
      const wpm = wordMs > 0 ? ((letters + 1) / 5) / (wordMs / 60000) : 0;
      const scored = letters > 0 && wordMs > 0 && wpm < 400;
      if (scored) { this.perWordWpm.push(wpm); this._perWordAt.push(r.end); }
      this._wordMarks.push({ end: r.end, t0: this.lastWordStartTs, scored, done: true });
      this._wordsDone++;
      if (letters > 0) wordWpm = wordMs > 0 ? wpm : Infinity;
    } else if (r.kind === "early" || r.kind === "joined") {
      this._wordMarks.push({ end: r.end, t0: this.lastWordStartTs, scored: false, done: false });
    }
    if (r.kind === "space" || r.kind === "early" || r.kind === "joined" || r.kind === "parted") this.lastWordStartTs = ts;
    this.renderer.moveCaretTo(this.cursor);
    /* A word left with a letter missed, or run into the next, is a word
       left with a mistake in it. */
    if (this.difficulty !== "normal" && (r.kind === "early" || r.kind === "joined" || r.kind === "parted")) { this.fail(this.difficulty); return; }
    if (this._judge(good, wordWpm, ts)) return;
    this._afterKey();
  }

  /* The words that need practice are read from the places where a wrong
     key fell, whether or not it was fixed. A letter too many belongs to
     the word it follows, so it is marked on that word's last letter; and
     a mark set by a key the look-back then found another place for comes
     off again: the word it stood on was not typed wrong. A space missed,
     or pressed twice, is no word's mistake. */
  _markWrong(r) {
    const set = this._erroredCursorSet;
    const put = (i) => { if (i >= 0 && !set.has(i)) { set.add(i); this._aimMarks.push(i); } };
    if (r.kind === "joined" || r.kind === "parted") {
      for (const i of this._aimMarks) set.delete(i);
      const [a, b] = r.kind === "joined" ? [r.at + 1, Math.min(r.end, this.targetArr.length)] : r.turn.places;
      this._aimMarks = [];
      for (let i = a; i < b; i++) { const x = this.typed[i]; if (x && !x.correct) set.add(i); }
      if (r.turn.spoils !== undefined) set.add(r.turn.spoils);
      return;
    }
    if (r.missed) put(r.at - 1);
    if (!r.ok) {
      if (r.kind === "extra") put(r.at - 1);
      else if (r.kind !== "lead") put(r.at);
    }
    if (r.kind === "extra") return;
    /* Only the marks of the word in hand can come off. */
    if (r.kind === "space" || r.kind === "early") this._aimMarks = [];
  }

  /* A word is learned straight after the key that closes it, not inside it:
     the space of a word of ten letters counted all ten, 1 ms more on the
     first word of a run and the slowest keys of it after that. Whatever
     would change what the word was, or ask the model what it knows, has it
     learned first (_learn), so the model is told the same things in the
     same order as before. */
  _feedSoon(r) {
    this._learn();
    if (!this.adaptive || !this.adaptive.onChar) { this._feedWord(r); return; }
    this._due = r;
    this._dueTimer = setTimeout(() => this._learn(), 0);
  }
  _learn() {
    const r = this._due;
    if (!r) return;
    this._due = null;
    clearTimeout(this._dueTimer);
    this._feedWord(r);
  }

  /* The adaptive model learns a word at a time here, when its space
     falls: only then is it known which letter each key was meant for. One
     letter too many or too few puts the rest of the word a place off, and
     counted a key at a time every one of those letters would be blamed.
     A word that was gone back into is counted by its places, as ever. */
  _feedWord(r) {
    const aim = this._aim, back = this._aimBack, wl = this.wl, arr = this.targetArr;
    this._aim = [];
    this._aimBack = false;
    if (!this.adaptive || !this.adaptive.onChar) return;
    const k = (c) => keyFor(c, this.plainLetters);
    const say = (i, ok, ms) => {
      if (i < 0 || i >= arr.length) return;
      this.adaptive.onChar(i > 0 ? k(arr[i - 1]) : null, k(arr[i]), ok, ms, i > 1 ? k(arr[i - 2]) : null);
    };
    const closing = r ? aim[aim.length - 1] : null;
    const keys = r ? aim.slice(0, -1) : aim;
    for (const x of keys) if (x.kind === "lead") say(x.at - 1, false, x.ms);
    const letters = keys.filter((x) => x.kind === "key");
    const extras = keys.filter((x) => x.kind === "extra");
    if (r && !back && r.kind === "parted") {
      const t = r.turn, own = letters.concat(extras);
      let n = 0;
      for (let i = t.places[0]; i < t.places[1] && n < own.length; i++) {
        const x = this.typed[i];
        if (x && x.ch !== " " && x.ch !== "") say(i, x.correct, own[n++].ms);
      }
      say(t.end, true, closing.ms);
      return;
    }
    const end = r ? (r.kind === "joined" ? r.at : r.end) : wl.cursor;
    const s = wl.start(end);
    /* The word's own keys, read against its letters with one slip in them. */
    const own = r && r.kind === "joined" ? letters : letters.concat(extras);
    const places = [];
    for (let i = s; i < end; i++) if (!(wl.free && wl.free(arr[i]))) places.push(i);
    const drift = r && !back && own.some((x) => !x.ok) && own.length !== places.length && !own.some((x) => x.missed);
    const fit = drift ? wl.fits(own.map((x) => x.ch), places) : null;
    let whole = false;
    if (fit) {
      whole = true;
      let n = 0;
      if (own.length > places.length) {
        const a = fit.at;
        say(a < places.length ? places[a] : end, false, own[a].ms);
        places.forEach((i, q) => say(i, true, own[q < a ? q : q + 1].ms));
      } else {
        places.forEach((i, q) => {
          if (q === fit.at) say(i, false, (own[n] || closing).ms);
          else say(i, true, own[n++].ms);
        });
      }
    } else {
      for (const x of letters) { if (x.missed) say(x.at - 1, false, x.ms); say(x.at, x.missed ? true : x.ok, x.ms); }
      if (extras.length && !(r && r.kind === "joined")) say(end, false, extras[0].ms);
    }
    if (!r) return;
    if (r.kind === "early") { say(whole ? r.end : r.at, whole, closing.ms); return; }
    if (r.kind === "space") { say(r.end, !r.missed, closing.ms); return; }
    /* Joined: the space between was missed, or another key struck for it;
       the letters after it were the next word's. */
    const more = r.end >= arr.length && closing.at === r.at ? extras.concat(closing) : extras;
    if (more.length) say(r.at, false, more[0].ms);
    if (!back) {
      const sub = !!(this.typed[r.at] && this.typed[r.at].ch);
      let n = sub ? 1 : 0;
      for (let i = r.at + 1; i < Math.min(r.end, arr.length) && n < more.length; i++) {
        const x = this.typed[i];
        if (!x || x.ch === "" || (wl.free && wl.free(arr[i]))) continue;
        if (n > 0 || sub) say(i, x.correct, more[n].ms);
        n++;
      }
    }
    if (r.end < arr.length) say(r.end, true, closing.ms);
  }

  /* Opposite-hand Shift: was this capital typed without the Shift on
     the other hand from its letter? Null when it is not judged: a letter
     the layout cannot place. Both Shifts held counts as the right one. */
  _shiftWrong(ch, side) {
    const hand = this.handOf ? this.handOf(ch) : null;
    if (hand !== "L" && hand !== "R") return null;
    if (side === "both") return false;
    return side !== (hand === "L" ? "right" : "left");
  }

  /* Delete on error: take back the wrong key at `at` (the cursor may
     have moved past it, or waited on it under Stop on error, Letter),
     or the whole word typed so far. Logged as the backspace a person
     would have pressed, so the log replays to the same screen; nothing
     is logged when nothing but the waiting cursor's own letter goes,
     because a plain backspace there would take a letter typed before. */
  _eraseError(at, ts) {
    const byWord = this.deleteOnError === "word" || this.deleteOnError === "wordHard";
    const hard = this.deleteOnError === "letterHard" || this.deleteOnError === "wordHard";
    const t = this.targetArr;
    let to = at;
    /* Word: back to the word's first letter. Letter: the wrong letter
       alone. Letter and the one before (and Letter, hard): the letter
       before it in the word too (added 9 November 2026). Letter stays as it was,
       the owner's decision of 12 November 2026. */
    const withBefore = this.deleteOnError === "letterBefore" || this.deleteOnError === "letterHard";
    if (byWord) while (to > 0 && t[to - 1] !== " ") to--;
    else if (withBefore && at > 0 && t[at - 1] !== " ") to = at - 1;
    /* The hard choices: a wrong first letter also jumps back over the
       space to the end of the word before, unless confidence mode keeps
       that word, or it is locked as typed right (lockCorrectWords). */
    const first = at > 0 && t[at - 1] === " ";
    if (hard && first && this.confidenceMode === "off" && !(this.lockCorrect && this._cleanBefore(at))) to = at - 1;
    /* Logged as the backspaces a person would have pressed to get there,
       so the log replays to the same screen through a plain engine.
       Nothing is logged for the waiting cursor's own letter (Stop on
       error, Letter): a plain backspace there would take the letter
       before it. */
    let c = this.cursor;
    while (c > to) {
      let n = c - 1;
      /* A hard choice's jump back over the space is one plain backspace:
         a word backspace from just after a space would take the word
         before as well. */
      const overSpace = byWord && t[c - 1] === " ";
      if (byWord && !overSpace) {
        let i = c - 1;
        while (i >= 0 && t[i] === " ") i--;
        while (i >= 0 && t[i] !== " ") i--;
        n = Math.max(to, i + 1);
      }
      this._klog(byWord && !overSpace ? MARK_WORD_BACKSPACE : MARK_BACKSPACE, ts);
      c = n;
    }
    this.renderer.setUntyped(at);
    while (this.cursor > to) {
      this.cursor--;
      this.renderer.setUntyped(this.cursor);
    }
    if (this.typed.length > to) this.typed.length = to;
    this._uncreditFrom(this.cursor);
    this._reopenWords();
    this.renderer.moveCaretTo(this.cursor);
    /* A quick flash on the cursor says a key was taken back. Two names
       for one animation, so a second erase straight after restarts it. */
    this._erasedFlip = this._erasedFlip === 1 ? 2 : 1;
    this.host.dataset.erased = String(this._erasedFlip);
    clearTimeout(this._erasedTimer);
    this._erasedTimer = setTimeout(() => { delete this.host.dataset.erased; }, 320);
  }

  /* Was the word that ends just before `pos` (pos sits on a word's first
     letter, after its space) typed right, the space included? */
  _cleanBefore(pos) {
    if (this.wl && !this.wl.clean(pos - 1)) return false;
    let i = pos - 1;
    if (i < 0) return false;
    if (this.targetArr[i] === " ") {
      const sp = this.typed[i];
      if (!sp || !sp.correct || sp.skipped) return false;
      i--;
    }
    let any = false;
    for (; i >= 0 && this.targetArr[i] !== " "; i--) {
      const x = this.typed[i];
      if (!x || !x.correct) return false;
      any = true;
    }
    return any;
  }

  /* Quick end off: the text is typed to its end with a mistake in the
     last word. The cursor waits there: Space ends the run, Backspace
     takes the cursor back. Said once a run. */
  _waitForFix() {
    this._fixLast = true;
    this.host.dataset.fixLast = "true";
    if (!this._fixTold) {
      this._fixTold = true;
      if (this.capturing) toast(this.fixToFinish
        ? "Fix every mistake to finish. Press Backspace to go back to it."
        : "The last word has a mistake. Press Space to finish as it is, or Backspace to fix it: Quick end is off.");
    }
  }
  /* Does a wrong letter stand before the cursor? (fixToFinish) */
  _heldAtError() {
    for (let i = Math.min(this.cursor, this.targetArr.length) - 1; i >= 0; i--) {
      const t = this.typed[i];
      if (t && !t.correct) return true;
    }
    return false;
  }
  /* Is every letter of the text right? (fixToFinish) */
  _allClean() {
    for (let i = 0; i < this.targetArr.length; i++) {
      const t = this.typed[i];
      if (!t || !t.correct) return false;
    }
    return true;
  }


  /* Is `ch` the key for `expected`, under the settings in force?
     One comparison for every place that asks, so lazy mode and ignore
     capitalization cannot be honoured in one branch and forgotten in
     another. Lazy mode folds accents on BOTH sides (NFD, then drop the
     combining marks U+0300..U+036F) for the comparison only; the fold
     is skipped for plain ASCII pairs, which is every keystroke of an
     English run, so the hot path pays one comparison and no more. */
  _same(ch, expected) {
    if (expected === undefined || expected === null) return false;
    if (ch === expected) return true;
    /* The plain key for a dash, a curly quote and, in library texts,
       an accented letter (engine/plain-keys.js). */
    if (typesAs(ch, expected, this.plainLetters)) return true;
    let a = ch, b = plainKey(expected);
    if (this.plainLetters && a.charCodeAt(0) < 128) b = baseLetter(b);
    if (this.lazyMode && (a.charCodeAt(0) > 127 || b.charCodeAt(0) > 127)) {
      a = a.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      b = b.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (a === b) return true;
    }
    // Folded with the list locale when it has one: Turkish has two
    // lowercase i and two capitals, and default folding pairs them
    // wrongly (case-fold.js).
    return this.ignoreCapitalization ? sameIgnoringCase(a, b, this.locale) : false;
  }

  /* Every position of the word the caret is in (or has just reached
     the end of) holds a correct keystroke. A hole counts as wrong: the
     forgiveErrors skip leaves one. */
  _wordClean() {
    if (this.wl) return this.wl.clean(this.cursor);
    for (let i = this.cursor - 1; i >= 0; i--) {
      if (this.targetArr[i] === " ") break;
      const t = this.typed[i];
      if (!t || !t.correct) return false;
    }
    return true;
  }

  /* Stop on error, "word": would this space leave the word, and is the
     word not right yet? Three ways a space leaves a word: it is the
     expected space; space-skips-words jumps out mid-word; forgiveErrors
     reads a space on the last letter as a dropped letter. The last two
     leave the word incomplete by definition. */
  _spaceBlocked() {
    const expected = this.targetArr[this.cursor];
    if (expected === undefined) return false;
    if (expected === " ") return !this._wordClean();
    if (this.strictSpace) return false;
    if (this.spaceSkipsWords || this.wl) return true;
    return this.forgiveErrors && this.targetArr[this.cursor + 1] === " ";
  }

  _pastSplit(ts) {
    if (this.mode === "time" || this.mode === "tape") return (ts - this.startTs) >= this.duration * this.splitAt;
    return this.cursor >= this.targetArr.length * this.splitAt;
  }

  /* Decide whether the keystroke just handled ends the run in failure.
     Returns true when it did (the caller stops there). `ok` is false
     for a wrong key and for a forgiven dropped letter; `wordWpm` is the
     burst of the word just completed, or -1 when no word ended. */
  _judge(ok, wordWpm, ts) {
    if (this.finished) return true;
    if (!ok && this.difficulty === "master") return this.fail("master");
    if (wordWpm < 0) return false;
    /* A word has just been submitted: the caret sits one past its
       space, so step back over the space to look at the word. */
    if (this.difficulty !== "normal") {
      this.cursor--;
      const clean = this._wordClean();
      this.cursor++;
      if (!clean) return this.fail("expert");
    }
    /* The values go out unrounded: the page writes them in the
       person's unit, rounded down, with a decimal where the two whole
       numbers would read the same (util/number-look.js belowPair). */
    if (this.minBurst && wordWpm < burstFloor(this.minBurst, this._lastWordChars, this.minBurstFlex)) {
      return this.fail("minBurst", { value: wordWpm, min: burstFloor(this.minBurst, this._lastWordChars, this.minBurstFlex) });
    }
    if (this._wordsDone >= 3) {
      const ms = ts - this.startTs;
      const w = netWpm(this.creditedChars(), ms);
      if (this.minWpm && w < this.minWpm) return this.fail("minWpm", { value: w, min: this.minWpm });
      const a = accuracy(this.correctKeys - this.autoCorrect, this.totalKeystrokes);
      if (this.minAcc && a < this.minAcc) return this.fail("minAcc", { value: a, min: this.minAcc });
    }
    return false;
  }

  /* End the run as failed. Always returns true so a caller can write
     `return this.fail(...)`. finish() does the rest: the same payload
     as any run, plus `failed`, so the page can show the card. What the
     page must NOT do with it (record it, count it, share it) is the
     page's side of the contract; see handleFinish in practice-boot. */
  fail(reason, detail) {
    if (this.finished) return true;
    this.failed = Object.assign({ reason }, detail || {});
    this.finish();
    return true;
  }

  onBackspace(wholeWord = false) {
    this._learn();
    this._dashAt = -1;
    if (this.finished) return;
    if (this._pastDeadline(this.now())) { this.finish(); return; }
    /* A key pressed, whatever comes of it below. */
    if (this.running) this._lastKeyAt = this.now();
    /* An extra held before or after a word is the word's own to take back,
       wherever Backspace may not cross a space. */
    const held = !!this.wl && this.wl.held().length > 0;
    if (this.cursor === 0 && !held) return;
    /* Confidence mode. Checked before the log on purpose: a refused
       backspace never happened as far as the keystroke log is
       concerned, so a replay of the run needs no setting to agree with
       it. "max" has no backspace at all; "on" treats the start of the
       current word as a wall (the space before it is not yours to take
       back, and Ctrl+Backspace stops at the same wall because it
       starts on a letter and walks to the word's first one). */
    if (this.confidenceMode === "max") return;
    if (this.confidenceMode === "on" && !held && this.targetArr[this.cursor - 1] === " ") return;
    /* Lock words typed right: no going back over a space into a word
       with no mistake in it. */
    if (this.lockCorrect && !held && this.targetArr[this.cursor - 1] === " " && this._cleanBefore(this.cursor)) return;
    if (this._fixLast) { this._fixLast = false; delete this.host.dataset.fixLast; }
    this._resumeOnKey();
    const ts = this.now();
    this.lastKeyTs = ts;
    this._klog(wholeWord ? MARK_WORD_BACKSPACE : MARK_BACKSPACE, ts);
    if (this.wl) {
      this._aimBack = true;
      this.wl.back(wholeWord);
      this.cursor = this.wl.cursor;
      this.correctKeys = this.wl.right;
      this.errors = this.wl.wrong;
      this.autoCorrect = this.wl.auto;
      if (this.typed.length > this.cursor) this.typed.length = this.cursor;
      if (this._cred.length > this.cursor) this._uncreditFrom(this.cursor);
      this._reopenWords();
      this._pruneSkips();
      this.renderer.moveCaretTo(this.cursor);
      this.tickLive();
      return;
    }
    let steps = 1;
    if (wholeWord) {
      // Walk back until we hit a space.
      steps = 0;
      let i = this.cursor - 1;
      while (i >= 0 && this.targetArr[i] === " ") { steps++; i--; }
      while (i >= 0 && this.targetArr[i] !== " ") { steps++; i--; }
      if (steps === 0) steps = 1;
    }
    for (let s = 0; s < steps; s++) {
      if (this.cursor === 0) break;
      this.cursor--;
      this.renderer.setUntyped(this.cursor);
      // Trim the typed array so subsequent reads never see undefined holes.
      if (this.typed.length > this.cursor) this.typed.length = this.cursor;
    }
    this._uncreditFrom(this.cursor);
    this._reopenWords();
    this._pruneSkips();
    this.renderer.moveCaretTo(this.cursor);
    this.tickLive();
  }

  /* A skip the cursor has gone back into is skipped no further than the
     cursor: the places behind it are to be typed again. */
  _pruneSkips() {
    if (!this._skips || !this._skips.length) return;
    const c = this.cursor;
    this._skips = this._skips.filter((k) => k.from < c);
    for (const k of this._skips) if (k.to > c) k.to = c;
  }

  /* ── Paragraphs and sentences of a long text ───────────────────
     (the owner's request of 7 November 2026, for typing books.)
     The engine's text is flat: paragraphs joined by one typed space
     (start()). These give the paragraph the cursor is in, as
     [start, end): `end` is the joining space after it, or the end of
     the text. A text of one paragraph is one paragraph. */
  paragraphAt(pos) {
    const n = this.targetArr.length;
    if (!this._paragraphs) return { start: 0, end: n };
    let start = 0;
    for (const p of this._paragraphs) {
      const end = start + Array.from(p).length;
      if (pos <= end || end >= n) return { start, end: Math.min(end, n) };
      start = end + 1;
    }
    return { start: Math.min(start, n), end: n };
  }

  /* Take the cursor back to the start of the paragraph it is in, and
     keep everything before it. It works as word backspaces do, and is
     logged as them, so the run's log, its replay and its numbers read
     it exactly as the engine did: the keys already struck in the
     paragraph still count, as any key taken back does. Returns
     "restarted", "start" (already at the start), "refused" (confidence
     mode allows no going back) or "done". */
  restartParagraph() {
    if (this.finished) return "done";
    const { start } = this.paragraphAt(this.cursor);
    /* At the very start of a paragraph (the joining space just typed)
       the paragraph being typed is this one, and nothing is in it. */
    if (this.cursor <= start) return "start";
    if (this.confidenceMode && this.confidenceMode !== "off") return "refused";
    let guard = this.targetArr.length + 1;
    while (this.cursor > start && guard-- > 0) {
      const before = this.cursor;
      const held = this.wl ? this.wl.held().length : 0;
      this.onBackspace(true);
      if (this.cursor >= before && !held) break;
    }
    return "restarted";
  }

  /* Move on over `n` characters without typing them. Nothing in them
     is a keystroke: no speed, no accuracy, no keys, and the word clock
     starts again after them. Their places are marked skipped, so the
     card, the paragraph marks and the count of what was skipped can
     tell them from typed ones; a backspace into them takes them back.
     Logged as one entry with its count (share/codec.js, OP_SKIP). A
     skip that reaches the end of the text ends the run. */
  skip(n, kind = "part") {
    this._learn();
    if (this.finished) return 0;
    const count = Math.max(0, Math.min(Math.floor(Number(n) || 0), this.targetArr.length - this.cursor));
    if (!count) return 0;
    const ts = this.now();
    if (this.running) {
      this._resumeOnKey();
      this._klog(MARK_SKIP, ts);
      /* A run a skip ends, ends here, where its log does. */
      this._lastKeyAt = ts;
    } else {
      /* Before the first key: no clock yet, so the entry takes no
         time and the first key is timed from the start, as ever. */
      this._markLog();
      this.keylog.push([MARK_SKIP, 0]);
    }
    this.keylog[this.keylog.length - 1].push(count);
    const from = this.cursor;
    if (this.wl) { this.wl.skip(count); this.cursor = this.wl.cursor; }
    else for (let i = 0; i < count; i++) {
      this.typed[this.cursor] = { ch: "", correct: true, skipped: true, extras: [], ts, keyMs: 0 };
      this.renderer.setSkipped(this.cursor);
      this.cursor++;
    }
    this._skips.push({ from, to: this.cursor, kind });
    this.lastKeyTs = ts;
    this.lastWordStartTs = ts;
    this.renderer.moveCaretTo(this.cursor);
    if (this.cursor >= this.targetArr.length) {
      this._endedBySkip = true;
      if (this.startTs === 0) this.startTs = ts;
      this.finish();
      return count;
    }
    this.tickLive();
    return count;
  }

  /* Pass the keyless characters at the cursor (opts.autoSkip). A phrase
     in another script goes whole, with the spaces and commas between its
     words: a line of Greek leaves nothing to type but them. */
  _passKeyless() {
    if (!this.autoSkip || this.finished) return 0;
    const t = this.targetArr, len = t.length;
    const letter = (i) => i < len && this.autoSkip(t[i]) && /\p{L}|\p{M}/u.test(t[i]);
    let i = this.cursor;
    for (;;) {
      const from = i;
      while (i < len && this.autoSkip(t[i])) i++;
      if (i === from || !letter(i - 1)) break;
      let j = i;
      while (j < len && !/[\p{L}\p{N}]/u.test(t[j])) j++;
      if (j === i || !letter(j)) break;
      i = j;
    }
    return i > this.cursor ? this.skip(i - this.cursor, "keyless") : 0;
  }

  /* One of the three actions of a long text, by its name, from a key
     or a button: done, and then told to the page (opts.onLongText), so
     it can say what happened. Returns what the action returned. */
  longTextAction(name) {
    let out;
    if (name === "restart-paragraph") out = this.restartParagraph();
    else if (name === "skip-sentence") out = this.skipSentence();
    else if (name === "skip-paragraph") out = this.skipParagraph();
    else return null;
    if (typeof this.opts.onLongText === "function") {
      try { this.opts.onLongText(name, out); } catch {}
    }
    return out;
  }

  /* Skip to the start of the next sentence, or the end of the
     paragraph if that comes first (engine/sentences.js). */
  skipSentence() {
    if (this.finished) return 0;
    const { end } = this.paragraphAt(this.cursor);
    const stop = sentenceEnd(this.targetArr, this.cursor, end);
    return this.skip(this._pastJoin(stop, end) - this.cursor, "sentence");
  }

  /* Skip the rest of the paragraph the cursor is in. */
  skipParagraph() {
    if (this.finished) return 0;
    const { end } = this.paragraphAt(this.cursor);
    return this.skip(this._pastJoin(end, end) - this.cursor, "paragraph");
  }

  /* A skip that reaches the end of a paragraph takes the joining space
     after it too, so the cursor lands on the next paragraph's first
     letter. */
  _pastJoin(stop, end) {
    return stop >= end && end < this.targetArr.length ? end + 1 : stop;
  }

  /* What was skipped, for the card and the record: characters, and how
     many sentences and paragraphs. */
  skippedSummary() {
    const out = { chars: 0, sentences: 0, paragraphs: 0, parts: 0 };
    for (const k of this._skips || []) {
      /* A keyless character passed over was not skipped by the person. */
      if (k.kind === "keyless") continue;
      const len = Math.max(0, k.to - k.from);
      if (!len) continue;
      out.chars += len;
      if (k.kind === "sentence") out.sentences++;
      else if (k.kind === "paragraph") out.paragraphs++;
      else out.parts++;
    }
    return out;
  }

  // The run-in-progress mark, refreshed at most every few seconds.
  markRun(on) {
    if (on) {
      const now = Date.now();
      if (now - this.runMarkAt < 3000) return;
      this.runMarkAt = now;
    } else {
      this.runMarkAt = 0;
    }
    try { this.onRunning(on); } catch {}
  }

  beginRunning(ts) {
    /* A text scrolled ahead to read comes back to the start with the
       first key (renderer.js, peekBy). */
    if (this.renderer && this.renderer.resetPeek) this.renderer.resetPeek();
    this.running = true;
    this.startTs = ts;
    this.lastKeyTs = ts;
    this.lastWordStartTs = ts;
    this.host.dataset.state = "running";
    /* The page's one mark of a run in progress, for the navigation
       (util/run-state.js). Not for a replay, which types nothing. */
    if (this.capturing) { setRunning(true); try { this.onBegin(); } catch {} }
    this.setHint("");
    this.markRun(true);
    if (this.tickHandle) cancelAnimationFrame(this.tickHandle);
    /* A frame-rate limit (Settings > While you type > Frame rate): the
       live numbers and the timer bar are redrawn at most that many
       times a second. The clock and the deadline are read every frame
       whatever it says, so a timed test still ends on time. */
    const gap = this.fpsLimit ? 1000 / this.fpsLimit : 0;
    let drawnAt = -Infinity;
    const loop = () => {
      if (!this.running) return;
      this.markRun(true);
      const t = this.now();
      if (!gap || t - drawnAt >= gap - 1) { drawnAt = t; this.tickLive(); }
      // Don't tick the deadline while paused.
      if (!this._pauseAt && (this.mode === "time" || this.mode === "tape" || this.timed) && this.now() - this.startTs >= this.duration) {
        this.finish();
        return;
      }
      this.tickHandle = requestAnimationFrame(loop);
    };
    this.tickHandle = requestAnimationFrame(loop);
  }

  pauseTimer(reason) {
    // Definitive lock: only the explicit Pause button click can
    // pause a session. Every other path -- blur, IME, focus shift,
    // soft-keyboard tap that bled onto the button -- is rejected.
    // The Pause-button onclick (window.ttPause in practice-boot)
    // passes the magic token "user-pause"; nothing else does.
    /* "panel": Settings or Stats opened over the page (panels.js).
       That is a deliberate choice too, made by a click or a shortcut,
       so it pauses however recently a key was typed. */
    /* "hidden": the tab was hidden (practice-boot, visibilitychange),
       which no key typed a moment before can have caused. */
    if (reason !== "user-pause" && reason !== "panel" && reason !== "hidden") return;
    const now = this.now();
    // Belt + suspenders: even with the token, reject if the user
    // typed within the last 450 ms. Catches accidental physical-
    // button presses during fast typing too.
    if (reason === "user-pause" && this._lastTypedAt && (now - this._lastTypedAt) < 450) return;
    this._pauseAt = now;
  }
  resumeTimer() {
    if (this._pauseAt) {
      const now = this.now();
      const delta = now - this._pauseAt;
      /* The pause marker is stamped at the moment the pause BEGAN, and
         the start then moves on by the length of the pause, so the
         time somebody spent away from the keyboard is not charged to
         the next keystroke. A replay reads the marker and knows to
         skip rather than sit there for four minutes. */
      if (this.running) {
        this._klog(MARK_PAUSE, this._pauseAt);
        this._pauses++;
        this._pausedMs += delta;
        /* The word clocks skip the pause as the log does, so a word
           typed across a pause is timed as the replay times it. */
        if (this.lastWordStartTs) this.lastWordStartTs += delta;
        if (this.lastKeyTs) this.lastKeyTs += delta;
        for (const w of this._wordMarks) w.t0 += delta;
      }
      this.startTs += delta;
      this._pauseAt = 0;
    }
  }

  /* A key typed while the run is paused ends the pause.

     Pause stops the clock; it never stopped the keyboard, and keys
     typed while paused were scored and logged all the same. The card's
     time then left out the whole pause, keys included, while the log
     put the keys back in (the pause marker is stamped where the pause
     began, before them), so the run read back from the log on the
     results card and on /r/ came out slower than the run on the card.
     Typing is as plain a "carry on" as pressing Resume, so a key
     resumes first and is then timed like any other. `onResume` lets
     the page put its Pause button back. */
  _resumeOnKey() {
    if (!this._pauseAt) return;
    this._userPaused = false;
    this.resumeTimer();
    if (typeof this.opts.onResume === "function") {
      try { this.opts.onResume(); } catch {}
    }
  }

  tickLive() {
    if (!this.running) return;
    // While paused, freeze the displayed time at the pause moment so the
    // live wpm/timer doesn't keep ticking when the user steps away.
    const now = this._pauseAt || this.now();
    const ms = now - this.startTs;
    const w = netWpm(this.creditedChars(), ms);
    const acc = accuracy(this.correctKeys - this.autoCorrect, this.totalKeystrokes);
    this.updateLive(w, acc, ms);
    this.onTick({ wpm: w, accuracy: acc, ms });
  }

  /* Whether the speed and accuracy readouts are due a refresh under
     reportEvery (see the constructor). Asked at most once a frame. A
     word is due when the cursor has crossed a space since the last
     look; a line when the cursor's letter sits on another line than it
     did at the last refresh (tape has one line, so it waits for the
     end, as a page does). */
  _reportDue() {
    const every = this.reportEvery;
    if (!every) return true;
    if (every === "page") return false;
    const cur = this.cursor;
    if (every === "word") {
      const from = Math.min(cur, this._reportAt), to = Math.max(cur, this._reportAt);
      this._reportAt = cur;
      for (let i = from; i < to; i++) if (this.targetArr[i] === " ") return true;
      return false;
    }
    const r = this.renderer;
    const line = r && typeof r.lineTop === "function" ? r.lineTop(cur) : 0;
    if (this._reportLine === null) { this._reportLine = line; return false; }
    if (line === this._reportLine) return false;
    this._reportLine = line;
    return true;
  }

  /* `force`: write the speed and accuracy whatever reportEvery says,
     as a run starts and as it ends. */
  updateLive(wpm, acc, ms, force = false) {
    if (force || this._reportDue()) this.shown = { wpm, acc };
    if (this.liveEl) {
      const wel = this.liveEl.querySelector("[data-live='wpm']");
      const ael = this.liveEl.querySelector("[data-live='acc']");
      const tel = this.liveEl.querySelector("[data-live='time']");
      const tlb = this.liveEl.querySelector("[data-live-label='time']");
      /* Only when the number changes: an identical write still replaces
         the text node, at frame rate. */
      /* Accuracy rounded down, as the card shows it (wholeAccuracy). */
      const w = speedValue(this.shown.wpm, this.speedUnit), a = wholeAccuracy(this.shown.acc);
      put(wel, w);
      put(ael, a);
      if (tel) {
        if (this.mode === "time" || this.mode === "tape" || this.timed) {
          const remain = Math.max(0, this.duration - (ms || 0));
          const secs = Math.ceil(remain / 1000);
          /* A long run (endurance, release 25) reads as a clock: 29:45,
             or 1:59:12 past an hour; a test of under ten minutes keeps
             its seconds. */
          if (this.duration >= 600000) {
            const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60), sec = secs % 60;
            const two = (n) => String(n).padStart(2, "0");
            const txt = h ? `${h}:${two(m)}:${two(sec)}` : `${m}:${two(sec)}`;
            put(tel, txt);
            put(tlb, "left");
          } else {
            put(tel, String(secs));
            put(tlb, secs === 1 ? "second left" : "seconds left");
          }
        } else if (this.mode === "words") {
          const left = this._wordsLeft();
          put(tel, String(Math.min(this.wordsTarget, left)));
          put(tlb, left === 1 ? "word left" : "words left");
        } else if (isPuzzleMode(this.mode) || this.mode === "quote" || this.mode === "dialogue" || this.mode === "dictionary" || this.mode === "custom" || this.mode === "lesson" || this.mode === "drill" || this.mode === "challenge" || this.mode === "adaptive" || this.mode === "letters" || this.mode === "book" || this.mode === "idiom" || this.mode === "poem" || this.mode === "parable") {
          const pct = this.targetArr.length ? Math.round((this.cursor / this.targetArr.length) * 100) : 0;
          put(tel, `${pct}%`);
          put(tlb, "complete");
        } else {
          const secs = Math.round((ms || 0) / 1000);
          put(tel, String(secs));
          put(tlb, secs === 1 ? "second elapsed" : "seconds elapsed");
        }
      }
    }
    if (this.timerEl) {
      let pct = 0;
      /* Mental math against the clock fills the bar with its time, as a
         timed test does: its text runs longer than anyone types. */
      if ((this.mode === "time" || (this.timed && isPuzzleMode(this.mode))) && this.duration) {
        pct = Math.min(100, ((ms || 0) / this.duration) * 100);
      } else if (this.targetArr.length) {
        pct = Math.min(100, (this.cursor / this.targetArr.length) * 100);
      }
      setFill(this.timerEl, pct);
    }
  }

  /* The words left (plans/app.md, decision 15): the words not yet
     finished, the one under the cursor included. At the end of the text
     there is none: a replay stopped there on "1 word left". */
  _wordsLeft() {
    const begun = this.targetArr.slice(0, this.cursor).join("").split(/\s+/).filter(Boolean).length;
    const inside = this.cursor > 0 && this.cursor < this.targetArr.length && this.targetArr[this.cursor - 1] !== " ";
    return Math.max(0, this.wordsTarget - begun + (inside ? 1 : 0));
  }

  /* The last word of a text typed to its end is a word like the others,
     timed to its last letter, though no space follows it (the owner,
     December 22, 2026; plans/consistency-last-word.md). A run that ends
     inside a word, as a timed one does, has none. The judge does the same
     (verify.js, engineWordWpm). */
  _scoreLastWord() {
    const end = this.targetArr.length;
    if (this.cursor < end || !(this._lastWordMs > 0)) return;
    let letters = 0;
    for (let i = end - 1; i >= 0 && this.targetArr[i] !== " "; i--) letters++;
    const wpm = (letters / 5) / (this._lastWordMs / 60000);
    if (letters > 0 && wpm < 400) { this.perWordWpm.push(wpm); this._perWordAt.push(end); }
  }

  finish() {
    if (this.finished) return;
    /* Ended while paused (Esc with the focus off the text, a page
       action): the pause is taken off first, as every stop path does,
       so the time away is not counted and the run reads as paused. */
    if (this._pauseAt && this.running) this.resumeTimer();
    /* A run typed to its end ends on its last key (the owner, December
       6, 2026). Read after that key was handled, the clock would add the
       browser's own delay, a few milliseconds on a busy device, which the
       keystroke log, the replay and the server cannot see. A timed run,
       a stopped one and one ended any other way keep the moment it ends. */
    const typedOut = this.running && !this._timedMode() && !this._stopped
      && this.cursor >= this.targetArr.length && this._lastKeyAt > this.startTs;
    const endTs = typedOut ? this._lastKeyAt : this.now();
    /* A timed test ends on time: whenever the end is noticed (a frame
       late, or after a hidden tab), its time is its duration. */
    /* In whole milliseconds, as the log keeps time (_klog): the log of a
       run that ended on its last key, or was stopped, adds up to exactly
       this, so the card, the replay and the account service work out one
       speed from it (release 612c). */
    const took = Math.round(endTs - this.startTs);
    const ms = this.running && this._timedMode() && this.duration > 0 ? Math.min(took, this.duration) : took;
    /* How long the end of the run went without a key: the bell of a
       timed test that rang over a quiet keyboard. engine/test-rules.js
       decides what that means. */
    const idleEndMs = this.running ? Math.max(0, endTs - (this._lastKeyAt || this.startTs)) : 0;
    /* _stopped is set by the page (Esc, the Stop button) immediately
       before finish(). Recording it means a replay can tell "they ran
       out of text" from "they stopped here", which are different
       endings and look different on screen. */
    if (this._stopped) this._klog(MARK_END, endTs);
    /* The keys of the word the run ended in. */
    this._learn();
    if (this.wl && this._aim.length) this._feedWord(null);
    const w = netWpm(this.creditedChars(), ms);
    /* Raw counts every key, and the marks Skip punctuation cleared for
       one, so raw is never below speed (release 241). */
    const r = rawWpm(this.totalKeystrokes + this.autoCorrect, ms);
    const acc = accuracy(this.correctKeys - this.autoCorrect, this.totalKeystrokes);
    this._scoreLastWord();
    /* null with fewer than two finished words (util/stats-math.js). */
    const cons = consistency(this.perWordWpm);
    /* The last word of a text has no space after it, so nothing above
       ever submitted it, and a timed run can drift under a minimum
       after its last word boundary. Judge both here. A run with no
       keystrokes in it (Esc on a fresh surface) has nothing to fail. */
    if (!this.failed && this.totalKeystrokes > 0) {
      if (this.difficulty !== "normal" && this.cursor >= this.targetArr.length && !this._wordClean()) {
        this.failed = { reason: "expert" };
      } else if (this.minWpm && w < this.minWpm) {
        this.failed = { reason: "minWpm", value: w, min: this.minWpm };
      } else if (this.minAcc && acc < this.minAcc) {
        this.failed = { reason: "minAcc", value: acc, min: this.minAcc };
      }
    }
    /* A run ended early, by Escape or Stop, counts only once it has at
       least MIN_COUNTED_KEYS keystrokes and MIN_COUNTED_MS of typing
       (owner's decision, 2026-10-15). Without it, Escape on an untouched
       surface recorded a run, and two keys then Escape scored 218 wpm:
       between them they unlocked dozens of achievements and counted as
       streak days. A run that reaches its own end always counts, however
       short its text: a fast alphabet sprint is over in under five
       seconds and is exactly the run it was meant to be. */
    /* A run that reached its end by a skip is held to the same floor:
       skipping to the end after two keys is not a run. */
    if (!this.failed && (this._stopped || this._endedBySkip) && (this.totalKeystrokes < MIN_COUNTED_KEYS || !(ms >= MIN_COUNTED_MS))) {
      this.failed = { reason: "short", value: this.totalKeystrokes, min: MIN_COUNTED_KEYS };
    }
    if (this.failed) this.host.dataset.failed = this.failed.reason;
    /* The part of the run after the split, for a challenge that scores
       only that part. Null when no split was asked for or the run ended
       before reaching it (then there is no second half to score). */
    let afterSplit = null;
    if (this._split) {
      const sMs = ms - this._split.ms;
      const sCorrect = this.creditedChars() - this._split.correctChars;
      const sKeys = this.correctKeys - (this._split.ok || 0);
      afterSplit = {
        wpm: netWpm(Math.max(0, sCorrect), sMs),
        accuracy: accuracy(sKeys - (this.autoCorrect - (this._split.auto || 0)), this.totalKeystrokes - this._split.keys),
        ms: sMs,
      };
    }
    // Paint the FINAL live stats once before stopping the loop so the
    // user actually sees 100% / final wpm in the toolbar -- otherwise
    // the last paint reflects the state before the closing keystroke
    // (e.g. 98% on a 50-char quote, since cursor advances to length
    // and finish triggers without a follow-up tickLive frame).
    this.updateLive(w, acc, ms, true);
    this.finished = true;
    this.running = false;
    this.markRun(false);
    if (this.tickHandle) cancelAnimationFrame(this.tickHandle);
    if (w > FLAG_WPM) this.suspect = true;
    this.host.dataset.state = "done";
    if (this.capturing) setRunning(false);
    this.onFinish({
      wpm: w, raw: r, accuracy: acc, consistency: cons,
      /* correctChars: what speed counted, whole words (release 561). */
      ms, chars: this.totalKeystrokes, correctChars: this.creditedChars(),
      /* Correct keystrokes (accuracy's count), and how many of the
         credited characters Skip punctuation cleared for free. */
      correctKeys: this.correctKeys, autoChars: this.netAuto,
      errors: this.errors, suspect: this.suspect, mode: this.mode,
      /* Opposite-hand Shift: the capitals typed with the wrong Shift,
         and the capitals judged, or null when the rule was off. A
         capital retyped after a wrong one is judged again. */
      wrongShift: this.oppositeShift ? this.wrongShift : null,
      shiftJudged: this.oppositeShift ? this.shiftJudged : null,
      ime: !!this.imeUsed,
      duration: Math.round(this.duration / 1000),
      /* A skipped place reads as its own letter here, so nothing that
         looks for mistakes in this list (the missed words) counts a
         skipped word as one. `skipped` says what was skipped. */
      target: this.target, typed: this.typed.map((t, i) => t ? (t.skipped ? this.targetArr[i] : t.ch) : ""),
      skipped: this.skippedSummary(),
      skippedSpans: (this._skips || []).filter((k) => k.to > k.from && k.kind !== "keyless").map((k) => [k.from, k.to]),
      perWordWpm: this.perWordWpm.slice(),
      perWordAt: this._perWordAt.slice(),
      /* The append-only record of the session. Never persisted by
         session-recorder.js and never sent anywhere: the results card
         hands it to share/codec.js, which puts it in a URL fragment,
         and engine/replay-store.js keeps it in this browser. */
      keylog: this.keylog.slice(),
      // Missed-word capture. _erroredCursorSet survives backspace+retype
      // so even fixed errors get credited at the word level. The
      // recorder turns this into actual word strings.
      erroredCursors: Array.from(this._erroredCursorSet),
      // How far the cursor got into the target — used by book mode to
      // determine which paragraphs were ACTUALLY completed (vs the user
      // hitting Esc after only typing a few characters).
      endCursor: this.cursor,
      targetLen: this.targetArr.length,
      /* null, or { reason: "expert" | "master" | "minWpm" | "minAcc" |
         "minBurst", value?, min? }. A failed run is shown and then
         dropped: never recorded, never a best, never shared. */
      failed: this.failed,
      afterSplit,
      /* How the run ended, for the rules that decide whether it may set
         a personal best (engine/test-rules.js): ended early with Esc or
         End test; paused at least once (and for how long, which the
         clock above already leaves out); and the quiet stretch at its
         end. */
      stopped: !!this._stopped,
      paused: (this._pauses || 0) > 0,
      pausedMs: Math.round(this._pausedMs || 0),
      idleEndMs: Math.round(idleEndMs),
    });
  }

  restart() {
    if (this.opts.onRestart) this.opts.onRestart();
  }

  /* The page is about to build another engine on the same surface.
     Take this one off the keyboard (input-capture's detach removes
     every listener it added), stop its clock, and mark it finished so
     nothing that still holds a reference can start it or make it call
     onFinish. Before this existed a replaced engine went on hearing
     every keystroke, ran against its old text and saved a second,
     nonsense session when that text or its timer ran out.

     The renderer goes too: it owns a ResizeObserver and animation
     frames on the shared text element, and a fresh engine builds a
     fresh renderer there (its constructor clears the element anyway,
     so emptying it here changes nothing a person can see). No
     onFinish, no hint, no change to host.dataset.state: the next
     engine's start() sets all of that. Safe to call twice. */
  destroy() {
    this._learn();
    if (this._destroyed) return;
    this._destroyed = true;
    if (this.running && this.capturing) setRunning(false);
    this.running = false;
    this.finished = true;
    if (this.tickHandle) { cancelAnimationFrame(this.tickHandle); this.tickHandle = null; }
    if (this.capture && this.capture.detach) this.capture.detach();
    if (this.renderer && this.renderer.destroy) {
      try { this.renderer.destroy(); } catch {}
    }
  }
  escape() {
    // Always end the session if it's running — gives users a way to
    // commit a partial session for stats. The host can still override.
    // Ended this way it is a stopped run, held to the minimum in finish().
    if (this.opts.onEscape) this.opts.onEscape();
    else if (this.running) { this._stopped = true; this.finish(); }
  }
}
