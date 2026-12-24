/* The replay player: a recorded session, played back through the real
 * engine on a clock that is not the wall clock.
 *
 * Why it is built this way. A replay that redrew the screen itself
 * would be a second renderer, and a second renderer drifts: it would
 * paint errors, skipped punctuation, forgiven characters and the caret
 * by its own rules, and every preference the typist had switched on
 * would be a rule somebody had to remember to copy. So there is no
 * second renderer. The player constructs a real `TypingEngine` with
 * `capture:false` (no keyboard, no focus, nothing bound to the
 * document) and feeds it `onChar` / `onBackspace` exactly as the
 * keyboard would have. Everything on screen -- correct glyphs, wrong
 * glyphs, the caret, the live wpm and accuracy -- is painted by the
 * same code that painted it for the typist.
 *
 * The clock. `opts.now` is the engine's only source of time, so the
 * player hands it a virtual one. `this.clock` is milliseconds of
 * *recorded* time; the scheduler moves it, never `performance.now()`.
 * Event k fires when the clock reaches `times[k]`, the running sum of
 * the recorded deltas, which means the engine measures exactly the
 * intervals the typist produced and computes exactly the same wpm from
 * them -- at any playback speed, and even when the browser drops
 * frames. Real time only decides *when* the clock is advanced, never
 * by how much.
 *
 * Long gaps. Real time between two events is
 * `min(gap, 1500 ms) / speed`, so a four-minute think finishes in a
 * second and a half at 1x while the virtual clock still advances the
 * whole four minutes -- the live wpm dives exactly as it did for the
 * typist, but nobody has to watch it. A pause marker (the typist
 * pressed Pause) carries no duration at all: the engine subtracted it
 * from the run. The player shows a short beat with the clock HELD, so
 * the numbers stay honest and the viewer still sees that they stepped
 * away.
 *
 * Nothing in this file touches the network, and nothing in it reads or
 * writes the address bar: the log arrived in a URL fragment and stays
 * on this device.
 */
import { reducedMotion } from "../util/motion.js";
import { TypingEngine } from "../engine/typing-engine.js";
import { getActive } from "../profiles.js";
import { speedUnit, speedText } from "../util/speed-unit.js";
import { cursorLook, applyCursorLook } from "../util/cursor-look.js";
import { localeForList } from "../engine/case-fold.js";
import { DEADLINE_SLACK, analyseRun, mistakeCosts } from "../engine/metrics.js";
import { drawnLayout } from "../viz/keyboard-geometry.js";
import { tipButton } from "../util/tip-button.js";
import { pressKeyboard } from "../viz/results-keyboard.js";
import { speedFigure } from "../util/speed-figure.js";
import { shownAccuracy } from "../util/number-look.js";
import { dirForList } from "../engine/text-direction.js";
import { MARK_BACKSPACE, MARK_WORD_BACKSPACE, MARK_PAUSE, MARK_END, MARK_SKIP, linesUp, withoutRule } from "./codec.js";

/* The four speeds with buttons. play() takes any number -- the gate
   drives at 16x -- these are only what the UI offers. */
export const SPEEDS = [0.5, 1, 2, 4];

/* The longest the player will sit still, in real milliseconds at 1x.
   Divided by the speed, so 4x waits a quarter as long. Chosen by
   watching real runs: under about a second a gap reads as a stumble
   and is worth seeing; past a second and a half it reads as nothing
   happening and people leave. */
export const PAUSE_CAP_MS = 1500;
let replayIds = 0;

/* What "matches the shared numbers" means: exactly what the shared card
   shows. The replay runs the same keys through the same engine, with a
   timed test ending on its bell, so its speed rounds to the same two
   places and its accuracy to the same whole percent. There is no
   "within a point": a run that reads 99% beside a card that reads 100%
   is not the same run, and saying it matched is how that went unseen.

   The one allowance is for a link made before the engine counted as it
   does now: before release 241 speed counted every correct keystroke
   and accuracy rounded to the nearest percent, and before release 257
   a link carried a whole-number speed. Such a link is recognised by its
   whole-number speed, is compared in those old terms (the same rounding
   it was made with, not a point either way), and is not called a match:
   the page says plainly that its numbers were counted the old way. */
const MATCH_TEXT = "Matches the shared numbers";
const OLD_TEXT = "Made before release 257; its numbers were counted the old way";
/* A board link made before December 6, 2026 rounded its accuracy to the
   nearest percent where every card rounds down, so 99.54 went in as 100.
   New links round down, so an accuracy that agrees only when the replay's
   is rounded to the nearest can come only from such a link. */
const ROUNDED_TEXT = "Made before December 6, 2026; this link rounded its accuracy to the nearest percent";
const DIFFER_TEXT = "Replay differs from the numbers it was shared with";

const isMark = (ch) => ch === MARK_BACKSPACE || ch === MARK_WORD_BACKSPACE
  || ch === MARK_PAUSE || ch === MARK_END || ch === MARK_SKIP;

function prefersReducedMotion() {
  try {
    return reducedMotion();
  } catch { return false; }
}

/* Inline, token-based styling, the way /r/ already does it. A new CSS
   partial would mean a new entry in CSS_ORDER in eleventy.config.js
   and another file for a merge to collide in, for one panel that
   exists on exactly one page. */
const CSS = `
/* Flat, as the rest of the new look (plans/app.md, decision 3): a
   tinted surface and no outline. */
.replay{margin:var(--space-5) 0 0;padding:var(--space-4);border:0;border-radius:var(--radius);background:var(--bg-0)}
.replay__head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--space-3)}
/* The live-stats row is built for the practice toolbar, where it has
   the whole window. Inside a panel on a 375 px phone it overflowed the
   border by about 14 px and cut the end off "words typed". It is
   allowed to wrap and to shrink here; nothing else uses .replay__live. */
.replay__live{flex:1 1 auto;flex-wrap:wrap;justify-content:flex-end;min-width:0;gap:var(--space-4);row-gap:var(--space-2)}
.replay__live .live-stats__metric{padding-inline:var(--space-1,.25rem)}
@media (max-width:480px){
  .replay__head{justify-content:flex-start}
  .replay__live{justify-content:flex-start;gap:var(--space-3)}
}
.replay__eyebrow{margin:0;font-family:var(--font-sans);font-size:var(--fs-300);font-weight:600;color:var(--fg-1)}
.replay__stage{margin:var(--space-3) auto;padding:var(--space-3) 0;min-height:4em}
.replay__controls{display:flex;flex-wrap:wrap;align-items:center;gap:var(--space-3);margin-top:var(--space-3)}
.replay__speeds{display:flex;flex-wrap:wrap;gap:.25rem}
.replay__speed{min-width:3rem;min-height:2.5rem;padding:.3rem .5rem;font-family:var(--font-mono);font-size:var(--fs-200);background:var(--bg-2);color:var(--fg-1);border:0;border-radius:var(--radius);cursor:pointer}
.replay__speed[aria-pressed="true"]{background:var(--accent);color:var(--bg-0);border-color:var(--accent)}
.replay__scrub{flex:1 1 min(12rem,100%);display:flex;align-items:center;gap:var(--space-2);min-width:min(8rem,100%)}
/* 44 px of vertical hit area, which is the smallest target worth
   shipping for a finger, without touching the track's look: a range
   input draws its track centred in whatever box it is given. */
.replay__scrub input{flex:1 1 auto;min-width:0;width:100%;height:44px;margin:0;cursor:pointer;accent-color:var(--fg-0)}
.replay__count{font-family:var(--font-mono);font-size:var(--fs-200);color:var(--fg-2);white-space:nowrap}
.replay__badge{font-family:var(--font-mono);font-size:var(--fs-200);color:var(--accent);letter-spacing:.06em;text-transform:uppercase}
.replay__verdict{margin:var(--space-3) 0 0;font-size:var(--fs-200)}
.replay__verdict--match{color:var(--good,var(--accent))}
.replay__verdict--differ{color:var(--fg-2)}
.replay__hint{margin:var(--space-2) 0 0;font-size:var(--fs-200);color:var(--fg-3,var(--fg-2))}
/* What each mistake cost (plans/race-and-replay-polish.md, S2): one
   button a mistake, each 44 px tall at least, its words wrapping. */
.replay__costs{margin-top:var(--space-3);font-family:var(--font-sans);font-size:var(--fs-200);color:var(--fg-1)}
.replay__costs-total{margin:0 0 var(--space-2);color:var(--fg-0)}
.replay__costs-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--space-2)}
.replay__cost{display:block;width:100%;min-height:44px;padding:var(--space-2) var(--space-3);font:inherit;text-align:left;background:var(--bg-2);color:var(--fg-0);border:1px solid transparent;border-radius:var(--radius-sm);cursor:pointer;overflow-wrap:anywhere}
.replay__cost:hover,.replay__cost:focus-visible{border-color:var(--accent);outline:none}
.replay__costs-more{margin-top:var(--space-2);min-height:44px}
/* Speed colors: a letter typed right is tinted by its --t (0.08 to 1
   against the fastest, as the run detail's word strip is), a quarter of
   the accent at most, so every theme keeps its text readable. A wrong
   letter keeps the engine's own color. */
.replay__stage .tt-char--correct{background:color-mix(in oklab, var(--accent) calc(var(--t, 0) * 25%), transparent);border-radius:.15em}
/* The run's keyboard: each cap warms by how often it has been pressed so
   far, in four steps, so scrubbing back cools it. */
.replay__kb{margin:var(--space-3) auto 0;max-width:560px}
.replay__kb-svg{display:block;width:100%;height:auto}
.replay__kb-cap{fill:var(--bg-2);stroke:var(--rule);stroke-width:1.5}
.replay__kb-lbl{font-family:var(--font-mono);font-size:var(--kb-lbl,30px);fill:var(--fg-1);text-anchor:middle;dominant-baseline:central}
.replay__kb [data-heat] .replay__kb-lbl{fill:var(--fg-0)}
.replay__kb [data-heat="1"] .replay__kb-cap{fill:color-mix(in oklab, var(--accent) 14%, var(--bg-2))}
.replay__kb [data-heat="2"] .replay__kb-cap{fill:color-mix(in oklab, var(--accent) 28%, var(--bg-2))}
.replay__kb [data-heat="3"] .replay__kb-cap{fill:color-mix(in oklab, var(--accent) 42%, var(--bg-2))}
.replay__kb [data-heat="4"] .replay__kb-cap{fill:color-mix(in oklab, var(--accent) 58%, var(--bg-2))}
.replay__kb-cap{transition:fill .15s}
.replay__kb[data-still] .replay__kb-cap{transition:none}
@media (prefers-reduced-motion:reduce){.replay__kb-cap{transition:none}}
@media (forced-colors:active){.replay__kb-cap{fill:Canvas;stroke:CanvasText}.replay__kb [data-heat] .replay__kb-cap{fill:Highlight}.replay__kb [data-heat] .replay__kb-lbl{fill:HighlightText}}
/* The only thing in this panel that moves without being asked: the
   caret blink, which comes from the typing surface's own stylesheet.
   Somebody who has asked for less motion gets a still caret, and the
   rule is a media query rather than a JS class so it holds even if the
   player's own detection is wrong. */
@media (prefers-reduced-motion:reduce){.replay .tt-caret{animation:none}}
`;

function injectStyle(doc) {
  if (doc.getElementById("tt-replay-style")) return;
  const el = doc.createElement("style");
  el.id = "tt-replay-style";
  el.textContent = CSS;
  doc.head.appendChild(el);
}

/* ── one way to play a recorded run ───────────────────────────────
   Three things play the same log: this player, the sharer's ghost
   cursor on /r/ (share/ghost.js) and the video of a run
   (share/run-video.js). A ghost built with different engine options, or
   fed the markers by a different rule, would be a different run that
   only looks like the same one; so the options and the delivery live
   here, once, and all three call them. */

/* The bell of a timed test the clock ended, in ms, or 0 when the run has
   none to be held to. A timed test ends on its bell, as the live engine
   and the account service end it (analyseRun's `deadline`), so a run the
   clock ended is replayed to exactly its length and its speed is the
   card's to the last decimal. The log's own end can read a few
   milliseconds past the bell, because every delta in it is rounded; such
   a run is held to the bell (timesFor, below). A run that was
   stopped (an end marker), or a log far longer than its bell, keeps the
   log's own end. */
function bellFor(model, duration, stopped) {
  const mode = (model && model.mode) || "custom";
  const bell = ((model && model.dur) || 0) * 1000;
  const timed = mode === "time" || mode === "tape";
  return timed && !stopped && bell > 0 && duration <= bell + DEADLINE_SLACK ? bell : 0;
}

/* The times of a run's events, with a key the log's rounding put past
   the bell brought back to just inside it. */
function timesFor(events, model) {
  const times = eventTimes(events);
  const last = times.length ? times[times.length - 1] : 0;
  const bell = bellFor(model, last, events.some((e) => e[0] === MARK_END));
  return bell ? times.map((t) => Math.min(t, bell - 1)) : times;
}

/* The engine options for replaying a run. `events` decides the
   deadline (see the note inside); `now` is the caller's virtual clock. */
export function replayEngineOptions({ host, textEl, liveEl = null, text = "", fullText = text, prefs = {}, model = {}, duration = 0, stopped = false, lines = false, now, onFinish, onError, onCorrect, speedUnit: unit = "wpm" }) {
  const mode = model.mode || "custom";
  /* Counted in the whole text, not the part a replay shows
     (reachedText below): "words left" in a words test that was stopped
     early reads as it did for the typist. */
  const words = fullText ? fullText.split(/\s+/).filter(Boolean).length : 0;
  /* The deadline, and why it is not simply the shared duration.
     `dur` in the query is round(ms / 1000) -- result-link.js writes
     whole seconds -- and the engine ENDS a timed run the moment the
     clock passes its deadline (typing-engine.js, the beginRunning
     loop). A run whose real length rounded DOWN would therefore stop
     a few hundred milliseconds early and swallow the last handful of
     keystrokes, while the verdict happily read "matches" because the
     numbers of a truncated run are close to the numbers of the whole
     one. So the deadline is never allowed to fall before the last
     thing in the log: the log decides when the run is over, and for a
     timed run _finishRun then pushes the clock out to the shared
     duration if it is further. The countdown still reads the shared
     duration in every ordinary case, because a timed run's last
     keystroke lands before its buzzer. */
  const bellMs = (model.dur || 0) * 1000;
  const deadlineMs = bellFor(model, duration, stopped) || Math.max(bellMs, duration + 1);
  /* An Arabic, Hebrew, Persian or Urdu list replays right to left, as it
     was typed (practice-boot.js sets the same on the typist's text). Set
     before the engine draws, so it measures the text that way. */
  if (textEl) {
    if (dirForList(model && model.lang) === "rtl") textEl.setAttribute("dir", "rtl");
    else textEl.removeAttribute("dir");
  }
  return {
    host,
    inputEl: null,
    textEl,
    liveEl,
    /* The unit the live speed is written in: the reader's, for the
       player; wpm for the video, which is made once like the preview
       images (util/speed-unit.js). */
    speedUnit: unit,
    mode,
    /* A board's run (live/replay-plan.js) names its rule for accented
       letters (ranked.js boardPlainLetters); otherwise the mode decides,
       as it did for the typist. */
    ...(typeof model.plainLetters === "boolean" ? { plainLetters: model.plainLetters } : {}),
    durationSec: deadlineMs / 1000,
    words: words || 1,
    /* The seven booleans that change what a keystroke MEANS. Without
       them the same keys against the same text paint a different
       screen -- which is the whole reason the bitmask travels. */
    /* stopOnError comes in two forms: true or false from a link's bit
       mask (codec.js prefsFromMask), and "off", "word" or "letter" from
       a profile's settings, as the race on /r/ passes its own. Read
       both the way codec.js prefOn does. Reading "off" as on, as this
       line once did, replayed a raced run with stop on error: the
       replay stuck at the first uncorrected mistake, and the word by
       word comparison counted only the words before it (the owner's
       report of 15 November 2026). Word mode and delete on error ride
       through as the engine takes them, for a run whose settings are
       known in full; a link carries neither, and leaves them off. */
    freedom: !(prefs.stopOnError === true || prefs.stopOnError === "letter"),
    stopOnError: prefs.stopOnError === "word" ? "word" : undefined,
    deleteOnError: typeof prefs.deleteOnError === "string" ? prefs.deleteOnError : "off",
    spaceSkipsWords: !!prefs.spaceSkipsWords,
    forgiveErrors: !!prefs.forgiveErrors,
    ignoreCapitalization: !!prefs.ignoreCapitalization,
    skipPunctuation: !!prefs.skipPunctuation,
    lazyMode: !!prefs.lazyMode,
    strictSpace: !!prefs.strictSpace,
    quickEnd: !prefs.quickEndOff,
    /* The rule the run was typed by, which its log says (codec.js,
       MARK_RULE), never the rule of today. */
    lineUp: !!lines,
    /* The word list's case-folding locale (Turkish has two i's), as
       the typist's engine had it. The query names a list only for
       the word-stream modes, which are the only ones the practice
       page folds by it, so the same rule falls out here. */
    locale: localeForList(model && model.lang),
    caret: "line",
    /* Never scroll the reader's page. The typist's own page followed
       their caret; doing that to somebody who is reading a shared
       result would yank the document out from under them. */
    autoScroll: false,
    /* No keyboard, no focus, no document listener. */
    capture: false,
    now,
    onFinish,
    onError,
    onCorrect,
  };
}

/* Event k of `run.events` into `run.engine`, at `run.clock`. Markers
   are not keystrokes: a pause is a beat for whoever is watching, an end
   marker means they pressed Esc or Stop rather than running out of
   text. Returns what the event was, so the caller can do its own part
   (the player holds on a pause; the ghost does nothing).

   `run.idx` is counted before the event is handed over, not after: the
   engine can call finish() from inside onChar (the cursor reaching the
   end of the text), and the verdict asks whether every event was
   played. Incrementing afterwards would have made the last keystroke of
   every completed run look like an event that never happened. */
export function deliverEvent(run, k) {
  run.idx = k + 1;
  const ch = run.events[k][0];
  if (ch === MARK_PAUSE) return "pause";
  /* A timed test ends on its bell (release 241): a key the engine would
     have refused is not part of the run, and the log's rounded deltas
     can put a key that was typed in time a few milliseconds past it.
     Within DEADLINE_SLACK of the bell it is delivered just inside it, as
     analyseRun reads it; beyond that it was never typed. */
  const e = run.engine;
  if (e && e.running && !e.finished && e.duration > 0 && e._timedMode()) {
    const past = run.clock - e.startTs - e.duration;
    if (past > DEADLINE_SLACK) return "late";
    if (past >= 0) {
      const at = run.clock;
      run.clock = e.startTs + e.duration - 1;
      try { return deliverInside(run, k, ch); } finally { run.clock = at; }
    }
  }
  return deliverInside(run, k, ch);
}

function deliverInside(run, k, ch) {
  if (ch === MARK_END) { run.stoppedEarly = true; return "end"; }
  if (ch === MARK_BACKSPACE) { run.engine.onBackspace(false); return "backspace"; }
  if (ch === MARK_WORD_BACKSPACE) { run.engine.onBackspace(true); return "backspace"; }
  /* A skipped sentence or paragraph: the count rides in the entry. */
  if (ch === MARK_SKIP) { run.engine.skip(Number(run.events[k][2]) || 0); return "skip"; }
  run.engine.onChar(ch, run.clock);
  return "char";
}

/* Running sums of the recorded deltas: when each event happened, in
   the run's own time, pauses already taken out by the engine that
   recorded it. */
export function eventTimes(events) {
  const times = [];
  let acc = 0;
  for (const e of events) { acc += Math.max(0, Number(e[1]) || 0); times.push(acc); }
  return times;
}

/* A recorded run played through the real engine with nothing on
   screen: a detached surface, no keyboard, a clock the caller moves.
   The ghost cursor and the video read it; neither draws its own idea of
   where the typist was. */
export class HeadlessRun {
  constructor({ entries, text, prefs, model } = {}) {
    this.lines = linesUp(entries);
    this.events = withoutRule(entries).filter((e) => Array.isArray(e) && typeof e[0] === "string");
    this.text = typeof text === "string" ? text : "";
    this.times = timesFor(this.events, model || {});
    this.duration = this.times.length ? this.times[this.times.length - 1] : 0;
    this.clock = 0;
    this.idx = 0;
    this.stoppedEarly = false;
    this.result = null;
    /* Whether the last key landed wrong, for a ghost that shows its
       mistakes as they happen. */
    this.lastWrong = false;
    this.lastKind = null;
    const host = document.createElement("div");
    const textEl = document.createElement("div");
    host.appendChild(textEl);
    this.engine = new TypingEngine(replayEngineOptions({
      host, textEl, text: this.text, prefs: prefs || {}, model: model || {},
      duration: this.duration,
      stopped: this.events.some((e) => e[0] === MARK_END), lines: this.lines,
      now: () => this.clock,
      onFinish: (res) => { this.result = res; },
      onError: () => { this.lastWrong = true; },
      onCorrect: () => { this.lastWrong = false; },
    }));
    this.engine.start(this.text);
  }

  get cursor() { return this.engine ? this.engine.cursor : 0; }
  get finished() { return !!(this.engine && this.engine.finished); }

  /* Every event recorded at or before `t` ms into the run. */
  advanceTo(t) {
    while (this.engine && this.idx < this.events.length && this.times[this.idx] <= t && !this.engine.finished) {
      this.clock = this.times[this.idx];
      this.lastKind = deliverEvent(this, this.idx);
    }
    if (this.engine && !this.engine.finished) this.clock = Math.max(this.clock, Math.min(t, this.duration));
    return this.idx;
  }

  /* The whole log, then the end of the run the way the player ends it:
     a timed test runs out its clock unless the log says it was stopped. */
  runToEnd() {
    this.advanceTo(Infinity);
    const e = this.engine;
    if (e && !e.finished && e.running) {
      if ((e.mode === "time" || e.mode === "tape") && !this.stoppedEarly && e.duration > 0) {
        this.clock = Math.max(this.clock, e.startTs + e.duration);
      }
      e.finish();
    }
    return this.result;
  }

  /* What the surface shows at character i: "correct", "incorrect" or
     "" (not typed yet), and the glyph drawn there. Read off the spans
     the renderer painted, so a skipped letter or a forgiven one reads
     exactly as it would on screen. */
  charAt(i) {
    const r = this.engine && this.engine.renderer;
    const c = r && r.chars[i];
    if (!c) return null;
    const cl = c.el.classList;
    const state = cl.contains("tt-char--incorrect") ? "incorrect" : cl.contains("tt-char--correct") ? "correct" : "";
    return { state, ch: c.isSpace ? " " : c.el.textContent, target: c.ch };
  }

  destroy() {
    const e = this.engine;
    if (!e) return;
    e.running = false;
    if (e.tickHandle) cancelAnimationFrame(e.tickHandle);
    try { e.renderer && e.renderer.destroy && e.renderer.destroy(); } catch {}
    this.engine = null;
  }
}

/* When a typist's cursor first reached each position of the text, in
   ms of run time: reach[p] for p = 0..text.length, Infinity where they
   never got. The ghost's "where each was faster" compares two of
   these, one per run, through the same engine and the same rules. */
export function reachTimes({ entries, text, prefs, model }) {
  const run = new HeadlessRun({ entries, text, prefs, model });
  const n = run.text.length;
  const reach = new Array(n + 1).fill(Infinity);
  reach[0] = 0;
  let best = 0;
  for (let k = 0; k < run.events.length && !run.finished; k++) {
    run.clock = run.times[k];
    deliverEvent(run, k);
    const c = Math.min(n, run.cursor);
    while (best < c) { best++; reach[best] = run.times[k]; }
  }
  run.destroy();
  return reach;
}

/* The part of the text a replay shows: up to the end of the last word
   the cursor reached, and nothing after it.

   Why. A timed test draws far more words than anybody types in it,
   and a replay that laid out the whole drawn list put dozens of lines
   nobody typed under the eight that were (the owner's report of
   14 November 2026). So every replay shows the text cut here.

   Where it cuts. At the furthest place the cursor stood at any moment
   of the run (a backspace does not pull it back), through the end of
   the word at that place. A word typed partly shows whole. A cursor
   that stood on a space, or at the start of a word, has the next word
   whole as its place to stand. A run that lines up at each space shows
   one word more (reachedText says why). A run that reached its text's end (a
   words test or a quote typed through) keeps every character.

   Why the run is unchanged by it. The cut is always past the furthest
   place the cursor reached, so in the cut text the engine meets the
   same characters, in the same places, at every keystroke, and its
   cursor never reaches the cut text's end: a run that ends at its
   text's end (words, quote) cannot be ended early by the cut, and a
   timed run ends on its clock as before. The verdict, which replays
   every event and compares the numbers, therefore still holds.

   Counted in characters as the engine counts them (Array.from), so
   a letter outside the basic plane does not move the cut. Returns the
   text itself when there is nothing to cut. */
export function reachedText({ entries, text, prefs, model } = {}) {
  const full = typeof text === "string" ? text : "";
  if (!full) return full;
  const run = new HeadlessRun({ entries, text: full, prefs, model });
  let furthest = 0;
  for (let k = 0; k < run.events.length && !run.finished; k++) {
    run.clock = run.times[k];
    deliverEvent(run, k);
    if (run.cursor > furthest) furthest = run.cursor;
  }
  run.destroy();
  const cut = cutAfterReach(full, furthest);
  /* A run that lines up at each space reads the next word back at one, and
     the last word of a text without one: so the word at the cut must not
     be the last. One word more is shown. */
  return run.lines && cut.length < full.length ? cutAfterReach(full, Array.from(cut).length) : cut;
}

/* The cut itself, for a cursor that reached `furthest`: past any
   space there, then to the end of the word. Exported for the gate. */
export function cutAfterReach(text, furthest) {
  const chars = Array.from(text);
  let end = Math.max(0, Math.min(chars.length, Math.floor(Number(furthest) || 0)));
  while (end < chars.length && /\s/.test(chars[end])) end++;
  while (end < chars.length && !/\s/.test(chars[end])) end++;
  return end >= chars.length ? text : chars.slice(0, end).join("");
}

export class ReplayPlayer {
  /* opts:
       root     the container on /r/ (#tt-replay-root)
       entries  the decoded [char-or-marker, deltaMs] pairs
       text     the target the run was typed against
       prefs    the seven booleans from the "o" bitmask
       model    the validated query -- the shared numbers to check against
       button   the existing Play button, reused so the page's own
                markup (and the D2 gate's selector) stays meaningful
       own      true on the practice page's results card, where the run
                is the reader's own: the panel says "your run" and "you
                paused", and gives no verdict, because there are no
                shared numbers to check against */
  constructor(opts = {}) {
    this.root = opts.root;
    this.own = opts.own === true;
    /* The live speed shows in the reader's own unit (util/speed-unit.js). */
    this.unit = speedUnit();
    this.lines = linesUp(opts.entries);
    this.events = withoutRule(opts.entries).filter((e) => Array.isArray(e) && typeof e[0] === "string");
    this.prefs = opts.prefs || {};
    this.model = opts.model || {};
    /* The whole text the run was typed against, and the part of it
       the replay shows (reachedText above): the engine plays every
       event against the shown part. */
    this.fullText = typeof opts.text === "string" ? opts.text : "";
    this.text = reachedText({ entries: opts.entries, text: this.fullText, prefs: this.prefs, model: this.model });
    this.destroyed = false;

    /* Absolute recorded time of each event: the running sum of the
       deltas. times[0] is 0, which is also the engine's startTs, so
       the engine's elapsed time is the typist's elapsed time. */
    this.times = timesFor(this.events, this.model);
    this.duration = this.times.length ? this.times[this.times.length - 1] : 0;
    this._analyse();

    this.clock = 0;
    this.idx = 0;
    this.playing = false;
    this.speed = 1;
    this.finishedRun = false;
    this.playedAll = false;
    this.verdict = null;
    this.verdictText = "";
    this.stoppedEarly = false;
    this.reducedMotion = prefersReducedMotion();

    this._raf = null;
    this._lastFrame = 0;
    this._holdLeft = 0;
    this._segFrom = 0; this._segTo = 0; this._segSpan = 0;
    this._segWaitTotal = 0; this._segWaitLeft = 0;
    this._frameBound = (t) => this._frame(t);

    /* A no-op hook, on purpose. /r/ deliberately loads no analytics
       (see the page's own footnote), so there is nothing to call and
       nothing here may grow into a fetch. If a replay_played event is
       ever wanted, this is where it attaches -- and whoever attaches
       it has to decide what /r/ is allowed to report first. */
    this.onEvent = typeof opts.onEvent === "function" ? opts.onEvent : () => {};

    /* Told the moment it stands at, in ms of the run, each time it moves:
       the results card's chart follows it (stats/run-detail.js). */
    this.onMove = typeof opts.onMove === "function" ? opts.onMove : null;

    this._build(opts.button);
    this._buildEngine();
    this.seek(0, { silent: true });

    /* Nothing starts by itself, for anybody. You land on somebody's
       result, the text is sitting there at rest with a Play button
       under it, and the run begins when you press it. A page that
       starts animating at a visitor who did not ask is a worse page
       even for the visitor who would have pressed Play, and under
       prefers-reduced-motion it is the wrong thing outright. */
    this._paint();
  }

  /* What the run says about itself, read once from its own log by the
     same walk Stats and the Coach use (engine/metrics.js): what each
     mistake cost, each letter's and each word's speed for the tint, and
     which cap each key press lands on. Anything that fails leaves the
     replay as it was, without these parts. */
  _analyse() {
    this.costs = null;
    this.tint = { letters: [], words: [] };
    this.capOf = [];
    this.kb = null;
    try {
      const deadline = bellFor(this.model, this.duration, this.events.some((e) => e[0] === MARK_END));
      const o = { prefs: this.prefs, mode: this.model.mode, locale: localeForList(this.model.lang), deadline, ms: deadline, lines: this.lines };
      const run = analyseRun(this.events, this.fullText, { ...o, keepEvents: true });
      /* A letter's speed is the time from the key before it; the last
         right key at a place is the one that stands. */
      const at = [];
      let prev = null;
      for (const ev of run.events) {
        if (prev !== null && !ev.bs && ev.ok) at[ev.pos] = 1 / Math.max(25, ev.t - prev);
        prev = ev.t;
      }
      const top = at.reduce((m, v) => (v > m ? v : m), 0);
      if (top > 0) at.forEach((v, i) => { if (v) this.tint.letters[i] = Math.max(0.08, v / top); });
      const best = run.words.reduce((m, w) => Math.max(m, w.burst || 0), 0);
      if (best > 0) for (const w of run.words) {
        if (!w.burst) continue;
        const t = Math.max(0.08, w.burst / best);
        for (let i = w.a; i < w.b; i++) this.tint.words[i] = t;
      }
      const c = mistakeCosts(this.events, this.fullText, o);
      if (c.list.length) this.costs = c;
    } catch { /* the replay plays without them */ }
    try {
      const me = getActive() || {};
      const kb = pressKeyboard(drawnLayout(me.preferences, (me.settings && me.settings.layout) || "qwerty"));
      if (kb) {
        const byChar = new Map();
        const capFor = (ch) => {
          if (!byChar.has(ch)) {
            const low = ch.toLowerCase();
            byChar.set(ch, kb.caps.findIndex((c) => (c.kind === "space" ? ch === " " : c.kind === "char" && (c.base === ch || c.shift === ch || c.base === low))));
          }
          return byChar.get(ch);
        };
        const markers = [MARK_BACKSPACE, MARK_WORD_BACKSPACE, MARK_PAUSE, MARK_END, MARK_SKIP];
        this.capOf = this.events.map((e) => (markers.includes(e[0]) ? -1 : capFor(e[0])));
        const counts = new Array(kb.caps.length).fill(0);
        for (const c of this.capOf) if (c >= 0) counts[c]++;
        this.kbTop = counts.reduce((m, n) => Math.max(m, n), 0);
        /* A keyboard that lacks most of the letters typed (an Arabic run on
           a Latin layout) would warm at the space bar alone: none is drawn. */
        const letters = this.events.filter((e) => !markers.includes(e[0]) && /\S/.test(e[0]));
        const found = letters.filter((e) => capFor(e[0]) >= 0).length;
        if (this.kbTop > 0 && found * 2 >= letters.length) this.kb = kb;
      }
    } catch { this.kb = null; }
  }

  // ---------------------------------------------------------- markup
  _build(existingButton) {
    const doc = this.root.ownerDocument || document;
    injectStyle(doc);

    /* Reuse the button the page already ships rather than minting a
       second one: r.njk put it there, the /r/ gate looks for it by id,
       and a player constructed twice must not leave two Play buttons
       behind. Held by reference across the wipe below. */
    const btn = existingButton || this.root.querySelector("#tt-replay-play") || doc.createElement("button");
    btn.type = "button";
    btn.id = "tt-replay-play";
    btn.className = "btn";
    this.root.textContent = "";

    const wrap = doc.createElement("div");
    wrap.className = "replay";
    wrap.setAttribute("data-replay", "");
    wrap.innerHTML = `
      <div class="replay__head">
        <p class="replay__eyebrow">${this.own ? "Your run, replayed" : "Their run, replayed"}</p>
        <div class="live-stats replay__live" data-replay-live aria-live="off" aria-label="Replay stats">
          <div class="live-stats__metric">
            <span class="live-stats__value tabular" data-live="wpm">0</span>
            <span class="live-stats__label">${this.unit}</span>
          </div>
          <div class="live-stats__metric">
            <span class="live-stats__value tabular"><span data-live="acc">100</span><span class="live-stats__suffix">%</span></span>
            <span class="live-stats__label">accuracy</span>
          </div>
          <div class="live-stats__metric">
            <span class="live-stats__value tabular" data-live="time">0</span>
            <span class="live-stats__label" data-live-label="time">seconds elapsed</span>
          </div>
        </div>
      </div>
      <div class="tt-stage replay__stage" data-replay-stage data-mode="time" data-state="idle" data-focused="true">
        <div class="tt-text tt-text--reader tt-text--full" data-replay-surface aria-live="off"></div>
      </div>
      <div class="replay__controls">
        <div class="replay__speeds" role="group" aria-label="Replay speed"></div>
        <label class="replay__scrub">
          <span class="visually-hidden replay__count" data-replay-count></span>
          <input type="range" min="0" step="1" value="0" data-replay-scrub aria-label="Scrub through the replay">
        </label>
        <button type="button" class="btn" data-replay-restart aria-label="Restart">Restart</button>
        <span class="replay__badge" data-replay-badge hidden>${this.own ? "You paused here" : "They paused here"}</span>
      </div>
      <p class="replay__verdict" data-replay-verdict aria-live="polite" hidden></p>
      ${this.own ? "" : `<p class="replay__hint">Space plays or pauses. Left and right step ten keystrokes; Home and End jump to the ends.</p>`}
    `;
    this.root.appendChild(wrap);
    this.wrap = wrap;

    this.stage = wrap.querySelector("[data-replay-stage]");
    this.surface = wrap.querySelector("[data-replay-surface]");
    this.liveEl = wrap.querySelector("[data-replay-live]");
    this.countEl = wrap.querySelector("[data-replay-count]");
    this.scrub = wrap.querySelector("[data-replay-scrub]");
    this.badge = wrap.querySelector("[data-replay-badge]");
    this.verdictEl = wrap.querySelector("[data-replay-verdict]");
    this.speedsEl = wrap.querySelector(".replay__speeds");
    this._buildKeyboard(doc);
    this._buildColors(doc);
    this._buildCosts(doc);
    /* On the results card the figures of the run are above, so the replay
       shows its own only once it moves, under the controls, where they
       push nothing a finger is on; and what the tint and the keys mean is
       behind an i. A shared run's page keeps the sentence: it draws no
       tooltips. */
    if (this.own) {
      const controls = wrap.querySelector(".replay__controls");
      controls.after(wrap.querySelector(".replay__head"));
      const tinted = this.surface.hasAttribute("aria-describedby");
      controls.insertAdjacentHTML("afterbegin", tipButton(`${tinted ? `The stronger the tint on a ${this.colorWords ? "word" : "letter"}, the faster you typed it. ` : ""}Space plays or pauses. The left and right arrow keys step ten keystrokes, and Home and End jump to the ends.`, "About the replay"));
    }

    /* The toggle. One button, two jobs, and its words say which job it is
       doing right now, to the eye and to a screen reader alike. */
    this.button = btn;
    btn.hidden = false;
    /* The button outlives the player: r.njk ships it, and every
       construction reuses it rather than minting a second one. So the
       listener has to be removable, and destroy() has to remove it --
       otherwise seven mounts leave seven listeners, each one holding a
       dead player, its engine and its renderer alive. The count on the
       element is what the gate reads; bind and unbind are the only two
       places that touch it. */
    this._onToggleClick = () => this.toggle();
    btn.addEventListener("click", this._onToggleClick);
    btn.__ttToggleBound = (btn.__ttToggleBound || 0) + 1;
    const controls = wrap.querySelector(".replay__controls");
    controls.insertBefore(btn, controls.firstChild);

    this.speedButtons = SPEEDS.map((s) => {
      const b = doc.createElement("button");
      b.type = "button";
      b.className = "replay__speed";
      b.textContent = `${s}x`;
      b.setAttribute("data-replay-speed", String(s));
      b.setAttribute("aria-label", `${s}x speed`);
      b.setAttribute("aria-pressed", s === 1 ? "true" : "false");
      b.addEventListener("click", () => this.setSpeed(s));
      this.speedsEl.appendChild(b);
      return b;
    });

    this.scrub.max = String(this.events.length);
    this.scrub.addEventListener("input", () => {
      this.pause();
      this.seek(Number(this.scrub.value) || 0);
    });
    wrap.querySelector("[data-replay-restart]").addEventListener("click", () => this.restart());

    /* Bound to the player, never to the document. input-capture.js
       binds a document keydown on the practice page that pulls focus
       into the hidden input on any keystroke; a player that did the
       same thing would make this page impossible to use with a
       keyboard, and would fight the page it is embedded in. Here the
       shortcuts only fire when focus is already inside the player. */
    wrap.addEventListener("keydown", (e) => this._onKey(e));
  }

  /* The keyboard under the text, drawn by the results card's own caps
     (viz/results-keyboard.js). It says nothing a screen reader needs: the
     text above says what was typed. */
  _buildKeyboard(doc) {
    if (!this.kb) return;
    const box = doc.createElement("div");
    box.className = "replay__kb";
    box.setAttribute("aria-hidden", "true");
    if (this.reducedMotion) box.setAttribute("data-still", "");
    box.innerHTML = this.kb.svg;
    this.stage.after(box);
    this.kbEl = box;
    this.kbGroups = [...box.querySelectorAll("svg > g")];
    /* The drawing scales with the width, and its letters with it; on a
       phone they would fall under the site's 12 px. Size them to the
       screen instead: 30 units, or more where 30 would read under 12.5 px. */
    const svg = box.querySelector("svg");
    const fit = () => {
      const vb = svg && svg.viewBox && svg.viewBox.baseVal;
      const w = svg ? svg.getBoundingClientRect().width : 0;
      if (!vb || !vb.width || !w) return;
      box.style.setProperty("--kb-lbl", `${Math.max(30, 12.5 / (w / vb.width)).toFixed(1)}px`);
    };
    fit();
    if (typeof ResizeObserver === "function" && svg) { this._kbFit = new ResizeObserver(fit); this._kbFit.observe(svg); }
    this._kbIdx = -1;
    this._kbLevels = [];
  }

  /* A letter's speed for a screen reader: one sentence on the surface,
     read with it, rather than a name on every letter. */
  _buildColors(doc) {
    const has = this.tint.letters.some(Boolean) || this.tint.words.some(Boolean);
    this.colorWords = false;
    try { this.colorWords = ((getActive() || {}).preferences || {}).replayColors === "words"; } catch {}
    if (!has) return;
    const id = `tt-replay-colors-${++replayIds}`;
    const note = doc.createElement("p");
    note.id = id;
    note.className = "visually-hidden";
    note.textContent = this.colorWords
      ? "Each word is tinted by how fast it was typed against the rest of the run: the stronger the tint, the faster."
      : "Each letter is tinted by how fast it was typed against the rest of the run: the stronger the tint, the faster.";
    this.stage.before(note);
    this.surface.setAttribute("aria-describedby", id);
  }

  /* What each mistake cost, under the controls: one line, then a button
     for each of the worst ten that jumps the replay to just before it. */
  _buildCosts(doc) {
    const c = this.costs;
    if (!c) return;
    const sec = doc.createElement("section");
    sec.className = "replay__costs";
    sec.setAttribute("aria-label", "What each mistake cost");
    const total = doc.createElement("p");
    total.className = "replay__costs-total";
    total.textContent = `Mistakes cost you ${String(speedText(c.total, this.unit, 1)).replace(/ /g, "\u00a0")}.`;
    const list = doc.createElement("ul");
    list.className = "replay__costs-list";
    const secs = (ms) => `${(ms / 1000).toFixed(1)} s`;
    /* The three worst show; the rest wait behind
       "Show all 7" (the coordinating session, December 21, 2026: the
       page stays near the quiet standard). */
    const shown = c.list;
    shown.forEach((m, n) => {
      const li = doc.createElement("li");
      if (n >= 3) li.hidden = true;
      const b = doc.createElement("button");
      b.type = "button";
      b.className = "replay__cost";
      b.setAttribute("data-replay-cost", String(m.k));
      /* A figure keeps its unit on its line: "3.2 wpm", never "3.2" above "wpm". */
      const nb = (t) => String(t).replace(/ /g, "\u00a0");
      /* The word stands apart, so one written from the right does not turn
         the figures after it around. */
      const word = doc.createElement("bdi");
      word.textContent = m.word;
      b.append(word, `: ${nb(secs(m.notice))} to notice, ${nb(secs(m.fix))} to fix, ${nb(speedText(m.cost, this.unit, 1))}.`);
      /* Every replay control says what it does (check-share-replay, B). */
      b.setAttribute("aria-label", `${m.word}: ${secs(m.notice)} to notice, ${secs(m.fix)} to fix, ${speedText(m.cost, this.unit, 1)}. Go to this mistake`);
      b.addEventListener("click", () => { this.pause(); this.seek(m.k); });
      li.appendChild(b);
      list.appendChild(li);
    });
    list.id = `tt-replay-costs-${++replayIds}`;
    sec.append(total, list);
    if (shown.length > 3) {
      const more = doc.createElement("button");
      more.type = "button";
      more.className = "btn replay__costs-more";
      more.setAttribute("aria-expanded", "false");
      more.setAttribute("aria-controls", list.id);
      more.textContent = `Show all ${shown.length}`;
      more.setAttribute("aria-label", `Show all ${shown.length} mistakes`);
      more.addEventListener("click", () => {
        list.querySelectorAll("li[hidden]").forEach((li) => { li.hidden = false; });
        more.remove();
        const first = list.children[3] && list.children[3].querySelector("button");
        if (first) first.focus();
      });
      sec.append(more);
    }
    this.wrap.querySelector(".replay__controls").after(sec);
  }

  /* The tint is a property on each letter's own span, set again whenever
     the renderer has drawn the text afresh (every seek does). */
  _paintTint() {
    const r = this.engine && this.engine.renderer;
    if (!r || !r.chars || r.chars === this._tinted) return;
    this._tinted = r.chars;
    const t = this.colorWords ? this.tint.words : this.tint.letters;
    r.chars.forEach((c, i) => { if (t[i] && !c.isSpace) c.el.style.setProperty("--t", t[i].toFixed(3)); });
  }

  /* Each cap's warmth: its presses up to now against the most pressed
     key of the whole run, in four steps. Worked out from the first key
     on every move, which is a few thousand additions at most. */
  _paintKeys() {
    if (!this.kb || this._kbIdx === this.idx) return;
    this._kbIdx = this.idx;
    const counts = new Array(this.kbGroups.length).fill(0);
    for (let i = 0; i < this.idx && i < this.capOf.length; i++) if (this.capOf[i] >= 0) counts[this.capOf[i]]++;
    counts.forEach((n, i) => {
      const level = n ? Math.max(1, Math.min(4, Math.ceil((n / this.kbTop) * 4))) : 0;
      if (this._kbLevels[i] === level) return;
      this._kbLevels[i] = level;
      if (level) this.kbGroups[i].setAttribute("data-heat", String(level));
      else this.kbGroups[i].removeAttribute("data-heat");
    });
  }

  _onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    const onRange = t && t.tagName === "INPUT" && t.type === "range";
    const onButton = t && t.tagName === "BUTTON";
    switch (e.key) {
      case " ":
      case "Spacebar":
        /* A focused button already toggles itself on Space; handling
           it here as well would play and pause in the same press. */
        if (onButton) return;
        e.preventDefault();
        this.toggle();
        return;
      case "ArrowLeft":
        if (onRange) return;
        e.preventDefault();
        this.pause();
        this.seek(Math.max(0, this.idx - 10));
        return;
      case "ArrowRight":
        if (onRange) return;
        e.preventDefault();
        this.pause();
        this.seek(Math.min(this.events.length, this.idx + 10));
        return;
      case "Home":
        e.preventDefault();
        this.pause();
        this.seek(0);
        return;
      case "End":
        e.preventDefault();
        this.pause();
        this.seek(this.events.length);
        return;
      default:
    }
  }

  // ---------------------------------------------------------- engine
  _buildEngine() {
    /* The options are replayEngineOptions(), shared with the ghost
       cursor and the video, so all three play one run by one set of
       rules. */
    this.engine = new TypingEngine(replayEngineOptions({
      host: this.stage,
      textEl: this.surface,
      liveEl: this.liveEl,
      text: this.text,
      fullText: this.fullText,
      prefs: this.prefs,
      model: this.model,
      duration: this.duration,
      lines: this.lines,
      stopped: this.events.some((e) => e[0] === MARK_END),
      now: () => this.clock,
      onFinish: (res) => this._onFinish(res),
      speedUnit: this.unit,
    }));
    /* The caret is hidden on an unfocused stage, and this stage never
       takes focus -- so say plainly that it is "focused". Nothing is
       listening for keystrokes either way. */
    this.stage.dataset.focused = "true";
    /* The viewer's own cursor (Settings > Text and cursor > Cursor), as the page
       around it is in the viewer's own theme: its shape, color, blink,
       thickness and height. Only how it looks: the parts that act on a
       key (the trail, a mistake shown in it) stay off, since these are
       somebody else's keys. The video keeps its own plain bar
       (run-video.js), since it is a file that leaves the site. */
    try {
      const me = getActive() || {};
      const look = { ...cursorLook(me.preferences, me.settings), trail: false, wrong: false };
      if (this.engine.renderer) this.engine.renderer.setCaretStyle(look.shape);
      applyCursorLook(this.stage, look);
    } catch {}
  }

  // ------------------------------------------------------- scheduling
  _capMs() { return PAUSE_CAP_MS / Math.max(0.05, this.speed); }

  _prepare() {
    if (this.idx >= this.events.length) {
      this._segWaitTotal = this._segWaitLeft = this._segSpan = 0;
      return;
    }
    const to = this.times[this.idx];
    this._segFrom = this.clock;
    this._segTo = to;
    this._segSpan = Math.max(0, to - this.clock);
    this._segWaitTotal = Math.min(this._segSpan, PAUSE_CAP_MS) / Math.max(0.05, this.speed);
    this._segWaitLeft = this._segWaitTotal;
  }

  _frame(now) {
    this._raf = null;
    if (!this.playing || this.destroyed) return;
    /* A backgrounded tab hands back a gap of seconds on the first
       frame after it wakes. Cap the budget so waking up does not fast
       forward the run; the virtual clock is not driven by wall time,
       so nothing is lost by dropping the excess. */
    const budget = Math.min(250, Math.max(0, now - this._lastFrame));
    this._lastFrame = now;
    this._advance(budget);
    if (this.playing && !this.destroyed) this._raf = requestAnimationFrame(this._frameBound);
  }

  _advance(budget) {
    let left = budget;
    while (!this.destroyed && this.idx < this.events.length) {
      if (this._holdLeft > 0) {
        const use = Math.min(left, this._holdLeft);
        this._holdLeft -= use; left -= use;
        if (this._holdLeft > 0) { this._paint(); return; }
        this._setBadge(false);
      }
      if (this._segWaitLeft > 0) {
        const use = Math.min(left, this._segWaitLeft);
        this._segWaitLeft -= use; left -= use;
        const done = this._segWaitTotal > 0 ? 1 - (this._segWaitLeft / this._segWaitTotal) : 1;
        this.clock = this._segFrom + this._segSpan * done;
        if (this._segWaitLeft > 0) { this._paint(); return; }
      }
      this.clock = this._segTo;
      this._deliver(this.idx);
      if (this.engine.finished) break;
      this._prepare();
      if (left <= 0 && this._segWaitLeft > 0) { this._paint(); return; }
    }
    if (this.idx >= this.events.length && !this.engine.finished) this._finishRun();
    this._paint();
  }

  /* One recorded event into the engine. Markers are not keystrokes:
     a pause is a beat with the clock held, an end marker means they
     pressed Esc or Stop rather than running out of text. */
  _deliver(k) {
    /* deliverEvent() counts this.idx before it hands the event over;
       see the note there. The player's own part is the pause: a short
       beat with the clock held. */
    if (deliverEvent(this, k) === "pause") {
      this._holdLeft = this._capMs();
      this._setBadge(true);
    }
  }

  _finishRun() {
    if (!this.engine || this.engine.finished) return;
    if (!this.engine.running) {
      /* Nothing was ever typed (an empty or marker-only log). There is
         no run to finish and no numbers to check. */
      this.playing = false;
      this.finishedRun = true;
      this._paint();
      return;
    }
    /* A timed test ends when the clock runs out, not when the last key
       lands. The link carries the length in whole seconds, so this is
       the best reconstruction available -- and it is never allowed to
       be earlier than the last keystroke. */
    const mode = this.engine.mode;
    if ((mode === "time" || mode === "tape") && !this.stoppedEarly && this.engine.duration > 0) {
      this.clock = Math.max(this.clock, this.engine.startTs + this.engine.duration);
    }
    this.engine.finish();
  }

  _onFinish(res) {
    this.finishedRun = true;
    this.playing = false;
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    this.result = res;

    const sharedWpm = this.model.wpm;
    const sharedAcc = this.model.acc;
    /* As the card shows them: speed to two places, accuracy rounded down
       to a whole percent. Equal, not close. */
    const figure = (v) => Number(speedFigure(v, 2).replace(/,/g, ""));
    const wpmNow = figure(res.wpm);
    const accNow = Number(shownAccuracy(res.accuracy, false));
    /* The log keeps each gap to the nearest millisecond, so a run that
       was not ended by its bell is known only to within what those
       roundings add up to: n gaps, each off by up to half a millisecond,
       sum to about sqrt(n/12) ms either way (three times that is
       allowed, and a millisecond for the clock's own grain). A run that
       short can read a hundredth off the card in its second decimal and
       no more. It is the log's resolution, not a tolerance: it is never
       allowed to a run the bell ended, whose time is exact. */
    const eng = this.engine;
    const byBell = !!eng && eng._timedMode() && Math.abs(Number(res.ms) - eng.duration) < 1e-6;
    const slackMs = byBell ? 0 : 3 * Math.sqrt(this.events.length / 12) + 1;
    const speedAt = (ms) => (ms > 0 ? ((Number(res.correctChars) || 0) / 5) / (ms / 60000) : 0);
    const wpmOk = sharedWpm == null || wpmNow === Number(sharedWpm)
      || (slackMs > 0 && figure(speedAt(Number(res.ms) + slackMs)) <= Number(sharedWpm)
        && Number(sharedWpm) <= figure(speedAt(Number(res.ms) - slackMs)));
    const exact = wpmOk && (sharedAcc == null || accNow === Number(sharedAcc));
    /* A link made before release 257 carries a whole-number speed, made
       with the rounding of its day; before release 241 the speed counted
       every correct keystroke and accuracy was rounded to the nearest
       percent. Read the same keys in those terms. This is never offered
       to a link whose speed has decimals: that one was made by today's
       count and has to match it. */
    const before241 = Number(res.ms) > 0 ? ((Number(res.correctKeys) || 0) / 5) / (Number(res.ms) / 60000) : 0;
    const oldWhole = (v) => Math.round(Math.round(v * 10) / 10);
    const oldWay = sharedWpm != null && Number.isInteger(Number(sharedWpm)) && !wpmOk
      && (oldWhole(res.wpm) === Number(sharedWpm) || oldWhole(before241) === Number(sharedWpm))
      && (sharedAcc == null || Math.round(res.accuracy) === Number(sharedAcc) || accNow === Number(sharedAcc));
    /* The same typing is not enough on its own. A run that stopped early
       has close numbers almost by construction, so a replay that did not
       play every recorded event has no business claiming it is the same
       run. this.idx counts events delivered, and _deliver counts one
       before it hands it over. */
    this.playedAll = this.idx >= this.events.length;
    const ok = exact && this.playedAll;
    const roundedUp = !ok && wpmOk && sharedAcc != null && accNow !== Number(sharedAcc)
      && Math.round(res.accuracy) === Number(sharedAcc) && this.playedAll;
    const old = !ok && (oldWay || roundedUp) && this.playedAll;

    this.verdict = ok ? "match" : old ? "old" : "differ";
    this.verdictText = ok ? MATCH_TEXT : old ? (oldWay ? OLD_TEXT : ROUNDED_TEXT) : DIFFER_TEXT;
    if (this.verdictEl && !this.own) {
      this.verdictEl.textContent = ok ? `✓ ${MATCH_TEXT}` : this.verdictText;
      this.verdictEl.classList.toggle("replay__verdict--match", ok);
      this.verdictEl.classList.toggle("replay__verdict--differ", !ok && !old);
      this.verdictEl.hidden = false;
    }
    this._paint();
    this.onEvent("replay_finished", { verdict: this.verdict });
  }

  // ---------------------------------------------------------- controls
  play(speed) {
    if (this.destroyed || !this.events.length) return false;
    if (typeof speed === "number" && speed > 0) this.setSpeed(speed);
    if (this.finishedRun || this.idx >= this.events.length) this.seek(0, { silent: true });
    if (this.playing) return true;
    this.playing = true;
    this._lastFrame = (typeof performance !== "undefined" ? performance.now() : Date.now());
    if (this._segWaitTotal === 0 && this._holdLeft === 0) this._prepare();
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = requestAnimationFrame(this._frameBound);
    this._paint();
    this.onEvent("replay_played", { speed: this.speed });
    return true;
  }

  pause() {
    if (!this.playing) return false;
    this.playing = false;
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    this._paint();
    return true;
  }

  toggle() { return this.playing ? this.pause() : this.play(); }

  setSpeed(speed) {
    const s = Number(speed);
    if (!(s > 0)) return this.speed;
    /* Rescale whatever wait is in flight so a speed change takes
       effect immediately instead of at the next event. */
    const factor = this.speed / s;
    this._segWaitTotal *= factor;
    this._segWaitLeft *= factor;
    this._holdLeft *= factor;
    this.speed = s;
    for (const b of this.speedButtons || []) {
      b.setAttribute("aria-pressed", Number(b.dataset.replaySpeed) === s ? "true" : "false");
    }
    this._paint();
    return this.speed;
  }

  /* Rebuild the state at event k by replaying 0..k-1 with the clock
     jumped to each event's recorded time. There is no incremental
     rewind here on purpose: backspace, word backspace, forgiven
     characters and skipped punctuation are not invertible, so the only
     state that is certainly right is the one the engine builds from
     the beginning. A few hundred keystrokes through the engine take
     single-digit milliseconds. */
  seek(k, opts = {}) {
    if (this.destroyed) return this.idx;
    const target = Math.max(0, Math.min(this.events.length, Math.round(Number(k) || 0)));
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    this._holdLeft = 0;
    this._setBadge(false);
    this.finishedRun = false;
    this.stoppedEarly = false;
    /* Reset with the rest of the finish state. Without this, seeking
       away from a finished run left state().playedAll reading true
       about a run that is no longer over, which is a lie to anything
       reading the player between one finish and the next. */
    this.playedAll = false;
    this.verdict = null;
    this.verdictText = "";
    this.result = null;
    if (this.verdictEl) { this.verdictEl.hidden = true; this.verdictEl.textContent = ""; }

    this.clock = 0;
    this.engine.start(this.text);
    for (let i = 0; i < target; i++) {
      this.clock = this.times[i];
      this._deliver(i);
      if (this.engine.finished) break;
    }
    if (!target) this.idx = 0;
    /* A hold started by the last delivered marker would otherwise make
       the player sit still after a seek. The clock is where it should
       be; the beat is not owed to anybody. */
    this._holdLeft = 0;
    this._setBadge(false);
    this.clock = target > 0 ? this.times[Math.min(target, this.times.length) - 1] : 0;
    this.engine.tickLive();
    if (this.idx >= this.events.length && !this.engine.finished) this._finishRun();
    this._prepare();
    if (this.playing) {
      this._lastFrame = (typeof performance !== "undefined" ? performance.now() : Date.now());
      this._raf = requestAnimationFrame(this._frameBound);
    }
    if (!opts.silent) this._paint();
    return this.idx;
  }

  restart() {
    const wasPlaying = this.playing;
    this.seek(0);
    /* Somebody who was watching it play and pressed Restart wants it
       to keep playing. Nothing here starts on its own, so this is a
       request, not an autoplay. */
    if (wasPlaying) this.play();
    return true;
  }

  // ------------------------------------------------------------ paint
  _setBadge(on) {
    if (this.badge) this.badge.hidden = !on;
  }

  _paint() {
    if (this.destroyed) return;
    const total = this.events.length;
    if (this.button) {
      const playing = this.playing;
      this.button.textContent = playing ? "Pause" : (this.finishedRun ? "Play again" : "Play this run");
      this.button.setAttribute("aria-label", this.button.textContent);
      this.button.setAttribute("aria-pressed", playing ? "true" : "false");
    }
    if (this.scrub && document.activeElement !== this.scrub) this.scrub.value = String(this.idx);
    if (this.scrub) this.scrub.setAttribute("aria-valuetext", `keystroke ${this.idx} of ${total}`);
    if (this.countEl) this.countEl.textContent = `${this.idx} / ${total}`;
    if (this.wrap) this.wrap.dataset.playing = this.playing ? "true" : "false";
    if (this.own && this.liveEl) this.liveEl.hidden = !this.playing && !this.idx;
    this._paintTint();
    this._paintKeys();
    if (this.onMove) this.onMove(this.idx ? this.clock : 0);
  }

  /* Go to a moment of the run: after every key struck by then. */
  seekTime(ms) {
    let k = 0;
    while (k < this.times.length && this.times[k] <= ms) k++;
    return this.seek(k);
  }

  /* Everything the gate needs, and nothing that would let it cheat:
     the glyph counts are read back out of the DOM the renderer
     painted, not from a tally the player kept. */
  state() {
    const correct = this.surface ? this.surface.querySelectorAll(".tt-char--correct").length : 0;
    const incorrect = this.surface ? this.surface.querySelectorAll(".tt-char--incorrect").length : 0;
    return {
      ready: true,
      playing: this.playing,
      speed: this.speed,
      index: this.idx,
      total: this.events.length,
      clockMs: Math.round(this.clock),
      finished: this.finishedRun,
      playedAll: this.playedAll,
      verdict: this.verdict,
      verdictText: this.verdictText,
      reducedMotion: this.reducedMotion,
      correct,
      incorrect,
      cursor: this.engine ? this.engine.cursor : 0,
      /* How much of the text the replay shows, and how long the whole
         text is, in characters. */
      shownChars: Array.from(this.text).length,
      fullChars: Array.from(this.fullText).length,
      keystrokes: this.engine ? this.engine.totalKeystrokes : 0,
      errors: this.engine ? this.engine.errors : 0,
      wpm: this.result ? Math.round(this.result.wpm) : null,
      accuracy: this.result ? Math.round(this.result.accuracy) : null,
      /* As the card writes them: two places, and rounded down. */
      wpmShown: this.result ? Number(speedFigure(this.result.wpm, 2).replace(/,/g, "")) : null,
      accuracyShown: this.result ? Number(shownAccuracy(this.result.accuracy, false)) : null,
      shared: { wpm: this.model.wpm ?? null, acc: this.model.acc ?? null },
    };
  }

  /* Safe to call twice, and safe to call on a player whose root is
     about to be rebuilt by a second construction. */
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.playing = false;
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    if (this._kbFit) { try { this._kbFit.disconnect(); } catch {} this._kbFit = null; }
    if (this.button && this._onToggleClick) {
      this.button.removeEventListener("click", this._onToggleClick);
      this.button.__ttToggleBound = Math.max(0, (this.button.__ttToggleBound || 1) - 1);
      this._onToggleClick = null;
    }
    if (this.engine) {
      this.engine.running = false;
      if (this.engine.tickHandle) cancelAnimationFrame(this.engine.tickHandle);
      const r = this.engine.renderer;
      if (r && r._ro && r._ro.disconnect) { try { r._ro.disconnect(); } catch {} }
      /* Released, not just stopped. A destroyed player that still
         points at an engine keeps a renderer, a Float32Array of every
         character position and a detached DOM tree alive for as long as
         anything holds the player. */
      this.engine = null;
    }
  }
}

/* The one call /r/ makes. Returns null when there is nothing to play,
   so the caller can leave the page exactly as it was: no root, no
   button, no empty panel promising a replay that does not exist. */
export function mountReplay(opts = {}) {
  const root = opts.root;
  const entries = opts.entries;
  if (!root || !Array.isArray(entries) || !entries.length) return null;
  if (!opts.text) return null;
  /* Re-share, a resize, a second boot: tear the old one down rather
     than leaving its scheduler running against a detached surface. */
  if (root.__ttPlayer && typeof root.__ttPlayer.destroy === "function") root.__ttPlayer.destroy();
  const player = new ReplayPlayer(opts);
  root.__ttPlayer = player;
  root.hidden = false;
  return player;
}

export default mountReplay;
