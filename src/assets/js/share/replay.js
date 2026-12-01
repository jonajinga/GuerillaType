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
import { TypingEngine } from "../engine/typing-engine.js";
import { getActive } from "../profiles.js";
import { speedUnit } from "../util/speed-unit.js";
import { cursorLook, applyCursorLook } from "../util/cursor-look.js";
import { localeForList } from "../engine/case-fold.js";
import { dirForList } from "../engine/text-direction.js";
import { MARK_BACKSPACE, MARK_WORD_BACKSPACE, MARK_PAUSE, MARK_END, MARK_SKIP } from "./codec.js";
import { mistakeCosts, mistakeText } from "../engine/mistake-cost.js";

/* The four speeds with buttons. play() takes any number -- the gate
   drives at 16x -- these are only what the UI offers. */
export const SPEEDS = [0.5, 1, 2, 4];

/* The longest the player will sit still, in real milliseconds at 1x.
   Divided by the speed, so 4x waits a quarter as long. Chosen by
   watching real runs: under about a second a gap reads as a stumble
   and is worth seeing; past a second and a half it reads as nothing
   happening and people leave. */
export const PAUSE_CAP_MS = 1500;

/* What "matches the shared numbers" means, and it is deliberately
   tight: the replay runs the same keys through the same engine, so the
   only honest reasons to differ by more than this are a target text
   the link could not carry exactly, or a session whose length was
   rounded to whole seconds on the way into the query. */
export const WPM_TOLERANCE = 1;
export const ACC_TOLERANCE = 1;

const MATCH_TEXT = "Matches the shared numbers";
const DIFFER_TEXT = "Replay differs from the shared numbers";

const isMark = (ch) => ch === MARK_BACKSPACE || ch === MARK_WORD_BACKSPACE
  || ch === MARK_PAUSE || ch === MARK_END || ch === MARK_SKIP;

function prefersReducedMotion() {
  try {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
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
.replay__speeds{display:flex;gap:.25rem}
.replay__speed{min-width:3rem;min-height:2.5rem;padding:.3rem .5rem;font-family:var(--font-mono);font-size:var(--fs-200);background:var(--bg-2);color:var(--fg-1);border:0;border-radius:var(--radius);cursor:pointer}
.replay__speed[aria-pressed="true"]{background:var(--accent);color:var(--bg-0);border-color:var(--accent)}
.replay__scrub{flex:1 1 12rem;display:flex;align-items:center;gap:var(--space-2);min-width:8rem}
/* 44 px of vertical hit area, which is the smallest target worth
   shipping for a finger, without touching the track's look: a range
   input draws its track centred in whatever box it is given. */
.replay__scrub input{flex:1 1 auto;width:100%;height:44px;margin:0;cursor:pointer}
.replay__count{font-family:var(--font-mono);font-size:var(--fs-200);color:var(--fg-2);white-space:nowrap}
.replay__badge{font-family:var(--font-mono);font-size:var(--fs-200);color:var(--accent);letter-spacing:.06em;text-transform:uppercase}
.replay__verdict{margin:var(--space-3) 0 0;font-size:var(--fs-200)}
.replay__verdict--match{color:var(--good,var(--accent))}
.replay__verdict--differ{color:var(--fg-2)}
.replay__hint{margin:var(--space-2) 0 0;font-size:var(--fs-200);color:var(--fg-3,var(--fg-2))}
/* What each mistake cost (release 282): a mark on a strip of the run's
   keys where each mistake began, 24 px wide to press, and the same
   mistakes as a list. A mark pointed at or focused says its cost in
   the line under the strip. */
.replay__marks{position:relative;height:24px;margin:var(--space-3) 12px 0;border-radius:var(--radius);background:var(--bg-2)}
.replay__mark{position:absolute;top:0;width:24px;height:24px;margin-left:-12px;padding:0;border:0;background:transparent;cursor:pointer}
.replay__mark::before{content:"";position:absolute;left:11px;top:4px;width:2px;height:16px;border-radius:1px;background:var(--bad,var(--accent))}
.replay__mark[data-fixed="true"]::before{opacity:.55}
.replay__note{margin:var(--space-2) 0 0;min-height:1.5em;font-size:var(--fs-200);color:var(--fg-2);overflow-wrap:anywhere}
.replay__mistakes{margin:var(--space-2) 0 0;font-size:var(--fs-200)}
.replay__list-toggle{min-height:2.5rem;padding:.3rem 0;font:inherit;color:var(--fg-1);background:transparent;border:0;cursor:pointer;text-align:start;overflow-wrap:anywhere}
.replay__mistakes ol{margin:var(--space-2) 0 0;padding-left:1.25rem}
.replay__goto{display:block;width:100%;min-height:2.5rem;padding:.3rem 0;text-align:start;font:inherit;color:var(--fg-1);background:transparent;border:0;cursor:pointer;overflow-wrap:anywhere}
.replay__goto:hover{color:var(--accent)}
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

/* The engine options for replaying a run. `events` decides the
   deadline (see the note inside); `now` is the caller's virtual clock. */
export function replayEngineOptions({ host, textEl, liveEl = null, text = "", fullText = text, prefs = {}, model = {}, duration = 0, now, onFinish, onError, onCorrect, speedUnit: unit = "wpm" }) {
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
  const deadlineMs = Math.max((model.dur || 0) * 1000, duration + 1);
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
    this.events = (entries || []).filter((e) => Array.isArray(e) && typeof e[0] === "string");
    this.text = typeof text === "string" ? text : "";
    this.times = eventTimes(this.events);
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
   whole as its place to stand. A run that reached its text's end (a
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
  return cutAfterReach(full, furthest);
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
    this.events = (opts.entries || []).filter((e) => Array.isArray(e) && typeof e[0] === "string");
    this.prefs = opts.prefs || {};
    this.model = opts.model || {};
    /* The whole text the run was typed against, and the part of it
       the replay shows (reachedText above): the engine plays every
       event against the shown part. */
    this.fullText = typeof opts.text === "string" ? opts.text : "";
    this.text = reachedText({ entries: this.events, text: this.fullText, prefs: this.prefs, model: this.model });
    this.destroyed = false;
    /* What each mistake cost (engine/mistake-cost.js), read from the same
       keys against the same text the engine plays: each one's `k` is
       its wrong key's place in this.events. */
    try {
      this.costs = mistakeCosts(this.events, this.text, { prefs: this.prefs, mode: this.model.mode, locale: localeForList(this.model && this.model.lang) });
    } catch { this.costs = null; }

    /* Absolute recorded time of each event: the running sum of the
       deltas. times[0] is 0, which is also the engine's startTs, so
       the engine's elapsed time is the typist's elapsed time. */
    this.times = eventTimes(this.events);
    this.duration = this.times.length ? this.times[this.times.length - 1] : 0;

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
        <button type="button" class="btn" data-replay-restart aria-label="Restart the replay from the first keystroke">Restart</button>
        <span class="replay__badge" data-replay-badge hidden>${this.own ? "You paused here" : "They paused here"}</span>
      </div>
      ${this._mistakesHtml()}
      <p class="replay__verdict" data-replay-verdict aria-live="polite" hidden></p>
      <p class="replay__hint">Space plays or pauses. Left and right step ten keystrokes; Home and End jump to the ends.</p>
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

    /* The toggle. One button, two jobs, and the aria-label says which
       job it is doing right now -- a screen reader that is told "Play"
       while the thing is playing is being lied to. */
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
      b.setAttribute("aria-label", `Play at ${s} times speed`);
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
    this._bindMistakes(wrap);

    /* Bound to the player, never to the document. input-capture.js
       binds a document keydown on the practice page that pulls focus
       into the hidden input on any keystroke; a player that did the
       same thing would make this page impossible to use with a
       keyboard, and would fight the page it is embedded in. Here the
       shortcuts only fire when focus is already inside the player. */
    wrap.addEventListener("keydown", (e) => this._onKey(e));
  }

  /* Each mistake, marked where it began, and listed: a mark or a line
     goes to the wrong key, shown. Nothing at all for a run without a
     mistake. */
  _mistakesHtml() {
    const list = this.costs && Array.isArray(this.costs.mistakes) ? this.costs.mistakes : [];
    if (!list.length) return "";
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const total = Math.max(1, this.events.length);
    const marks = list.map((m, i) => {
      const at = Math.max(0, Math.min(100, ((m.k + 1) / total) * 100));
      const words = mistakeText(m);
      return `<button type="button" class="replay__mark" data-replay-mark="${i}" data-fixed="${m.fixed ? "true" : "false"}" style="left:${at.toFixed(2)}%" aria-label="Mistake ${i + 1}: ${esc(words)} Go to it." data-note="${esc(words)}"></button>`;
    }).join("");
    const lines = list.map((m, i) => `<li><button type="button" class="replay__goto" data-replay-goto="${i}" aria-label="Go to mistake ${i + 1}: ${esc(mistakeText(m))}">${esc(mistakeText(m))}</button></li>`).join("");
    const n = list.length;
    return `<div class="replay__marks" data-replay-marks role="group" aria-label="Where each mistake began">${marks}</div>
      <p class="replay__note" data-replay-note aria-hidden="true"></p>
      <div class="replay__mistakes" data-replay-mistakes><button type="button" class="replay__list-toggle" data-replay-list aria-expanded="false" aria-controls="tt-replay-mistakes">${n.toLocaleString("en-US")} ${n === 1 ? "mistake" : "mistakes"}, and what each cost</button><ol id="tt-replay-mistakes" hidden>${lines}</ol></div>`;
  }

  _bindMistakes(wrap) {
    const list = this.costs && Array.isArray(this.costs.mistakes) ? this.costs.mistakes : [];
    if (!list.length) return;
    const note = wrap.querySelector("[data-replay-note]");
    const go = (i) => {
      const m = list[i];
      if (!m) return;
      this.pause();
      this.seek(m.k + 1);
    };
    for (const b of wrap.querySelectorAll("[data-replay-mark]")) {
      const say = () => { if (note) note.textContent = b.getAttribute("data-note") || ""; };
      const hush = () => { if (note && note.textContent === (b.getAttribute("data-note") || "")) note.textContent = ""; };
      b.addEventListener("mouseenter", say);
      b.addEventListener("focus", say);
      b.addEventListener("mouseleave", hush);
      b.addEventListener("blur", hush);
      b.addEventListener("click", () => go(Number(b.getAttribute("data-replay-mark"))));
    }
    /* The list opens with its own button, as any button does: Space
       anywhere else in the player still plays and pauses. */
    const toggle = wrap.querySelector("[data-replay-list]");
    const ol = toggle && wrap.querySelector(`#${toggle.getAttribute("aria-controls")}`);
    if (toggle && ol) toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      ol.hidden = !open;
    });
    for (const b of wrap.querySelectorAll("[data-replay-goto]")) {
      b.addEventListener("click", () => go(Number(b.getAttribute("data-replay-goto"))));
    }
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
    /* A link made before release 241 carries the speed as it was then
       counted, every correct keystroke; since then speed counts only what
       stands at the end. Either reading of the same keys is the same run. */
    const before241 = Number(res.ms) > 0 ? ((Number(res.correctKeys) || 0) / 5) / (Number(res.ms) / 60000) : 0;
    const wpmOk = sharedWpm == null
      || Math.abs(Math.round(res.wpm) - Math.round(sharedWpm)) <= WPM_TOLERANCE
      || Math.abs(Math.round(before241) - Math.round(sharedWpm)) <= WPM_TOLERANCE;
    const accOk = sharedAcc == null
      || Math.abs(Math.round(res.accuracy) - Math.round(sharedAcc)) <= ACC_TOLERANCE;
    /* Numbers close to the shared ones are not enough. A run that
       stopped early has close numbers almost by construction -- it is
       the same typing, just less of it -- so a replay that did not play
       every recorded event has no business claiming it is the same run.
       this.idx counts events delivered, and _deliver counts one before
       it hands it over. */
    this.playedAll = this.idx >= this.events.length;
    const ok = wpmOk && accOk && this.playedAll;

    this.verdict = ok ? "match" : "differ";
    this.verdictText = ok ? MATCH_TEXT : DIFFER_TEXT;
    if (this.verdictEl && !this.own) {
      this.verdictEl.textContent = ok ? `✓ ${MATCH_TEXT}` : DIFFER_TEXT;
      this.verdictEl.classList.toggle("replay__verdict--match", ok);
      this.verdictEl.classList.toggle("replay__verdict--differ", !ok);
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
      this.button.setAttribute("aria-label", playing ? "Pause the replay" : "Play the replay");
      this.button.setAttribute("aria-pressed", playing ? "true" : "false");
    }
    if (this.scrub && document.activeElement !== this.scrub) this.scrub.value = String(this.idx);
    if (this.scrub) this.scrub.setAttribute("aria-valuetext", `keystroke ${this.idx} of ${total}`);
    if (this.countEl) this.countEl.textContent = `${this.idx} / ${total}`;
    if (this.wrap) this.wrap.dataset.playing = this.playing ? "true" : "false";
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
      shared: { wpm: this.model.wpm ?? null, acc: this.model.acc ?? null },
      /* What each mistake cost: where each began in the events, and
         whether it was fixed. */
      mistakes: this.costs && Array.isArray(this.costs.mistakes) ? this.costs.mistakes.map((m) => ({ k: m.k, fixed: m.fixed, lostMs: m.lostMs, fixMs: m.fixMs })) : [],
    };
  }

  /* Safe to call twice, and safe to call on a player whose root is
     about to be rebuilt by a second construction. */
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.playing = false;
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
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
