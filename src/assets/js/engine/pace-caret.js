/* Pace caret -- a second caret that moves at a target speed.
 *
 * It is a ghost to race: it starts when the run starts, advances at
 * `wpm` (five characters per word, the same convention as the live
 * WPM), freezes while the run is paused and stops at the end of the
 * text. It is not an input of any kind: the engine never reads it, the
 * recorder never sees it, and the share codec does not know it exists.
 *
 * Positioning comes from the renderer's position cache (renderer.js
 * explains why that cache exists: a keystroke must not force layout).
 * Each frame this reads the cached rect of the character the ghost
 * has reached, interpolates inside it by the fractional progress and
 * writes ONE transform on ONE element. If the cache is stale (the
 * renderer marks it dirty on reflow and re-measures on its own next
 * keystroke or frame) the frame is skipped rather than forcing the
 * measurement here, so the ghost can lag by a frame after a resize
 * but never adds layout work. Scroll and tape offsets are the
 * renderer's own fields, read, never written.
 *
 * Time is the engine's: `engine.startTs` and `engine._pauseAt` are
 * what tickLive uses for the live readouts, so the ghost and the WPM
 * number agree about how much time has passed, pauses included. */

import { isLine } from "./run-counts.js";
import { reducedMotion } from "../util/motion.js";

/* Its shapes (Settings > Pace cursor style; util/cursor-look.js). */
const SHAPES = ["thick", "block", "outline", "underline", "dot"];

export class PaceCaret {
  /* `charsAt`, when given, is where the ghost is after so many ms of
     the run, in characters: an interval or tempo run's blocks (release
     40, P3; engine/endurance-training.js, paceCharsAt), so the ghost
     slows and quickens with each block instead of keeping one speed. */
  constructor(engine, wpm, shape = "line", charsAt = null) {
    this.engine = engine;
    this.renderer = engine.renderer;
    this.wpm = Math.max(1, Number(wpm) || 40);
    this.charsAt = typeof charsAt === "function" ? charsAt : null;
    this.el = document.createElement("span");
    this.el.className = "tt-pace-caret" + (SHAPES.includes(shape) ? " tt-pace-caret--" + shape : "");
    this.el.setAttribute("aria-hidden", "true");
    this.renderer.container.appendChild(this.el);
    this._handle = null;
    this._shown = false;
    this._loop = this._loop.bind(this);
    this._handle = requestAnimationFrame(this._loop);
  }

  setWpm(wpm) { this.wpm = Math.max(1, Number(wpm) || this.wpm); }

  /* Progress in characters, for the gate and for anyone curious. */
  progressChars() {
    const e = this.engine;
    if (!e || !e.running || !e.startTs) return 0;
    const now = e._pauseAt || e.now();
    if (this.charsAt) return Math.max(0, Number(this.charsAt(now - e.startTs)) || 0);
    return (this.wpm * 5) * ((now - e.startTs) / 60000);
  }

  /* The loop ends for good when the run does: a finished engine never
     runs again (Repeat and Next build a new engine and a new ghost), so
     a results screen left open costs no frames. Before the first key
     it idles on a cheap check, and a hidden tab gets no animation
     frames at all, so nothing runs there either. */
  _loop() {
    const e = this.engine, r = this.renderer;
    if (!e || !r || e.finished) {
      this._handle = null;
      if (this._shown) { this._shown = false; this.el.removeAttribute("data-on"); }
      return;
    }
    this._handle = requestAnimationFrame(this._loop);
    /* The engine's frame-rate limit (Settings > Frame rate), if any. */
    if (e.fpsLimit) {
      const t = e.now();
      if (this._drawnAt && t - this._drawnAt < 1000 / e.fpsLimit - 1) return;
      this._drawnAt = t;
    }
    if (!r._pos || !e.running || !e.startTs) {
      if (this._shown) { this._shown = false; this.el.removeAttribute("data-on"); }
      return;
    }
    const n = r.chars.length;
    if (!n) return;
    const chars = this.progressChars();
    let i = Math.floor(chars);
    let frac = chars - i;
    if (i >= n) { i = n - 1; frac = 1; }
    else if (reducedMotion()) {
      /* With less motion nothing glides: the cursor stands at the start
         of its word until it reaches the next one (plans/motion-2.md, fault 8). */
      frac = 0;
      while (i > 0 && e.targetArr[i - 1] !== " " && e.targetArr[i - 1] !== "\n") i--;
    }
    // Skip the frame when the cache does not yet cover this character;
    // the renderer will measure on its own schedule.
    if (r._dirty || i >= r._posCount) return;
    const k = i * 4;
    const x = r._pos[k] + r._pos[k + 2] * frac;
    const y = r._pos[k + 1];
    let left = (r._innerOffX || 0) + x;
    let top = (r._innerOffY || 0) + y;
    if (r.container.classList.contains("tt-text--tape")) left -= (r._tapeShift || 0);
    else top -= (r.scrollPx || 0);
    this.el.style.transform = `translate(${left}px, ${top}px)`;
    if (!this._shown) { this._shown = true; this.el.setAttribute("data-on", "true"); }
  }

  destroy() {
    if (this._handle) cancelAnimationFrame(this._handle);
    this._handle = null;
    if (this.el.parentNode) this.el.parentNode.removeChild(this.el);
    this.engine = null;
    this.renderer = null;
  }
}

/* Target speed for the preference. "average" and "best" look at the
   profile's recorded sessions for the same mode, which is the only
   fair comparison (a quote and a 15-second burst are different
   races); with nothing recorded yet they fall back to 40 wpm, a
   beginner-friendly ghost. The session shape is the recorder's
   (`wpm`, `mode`, `suspect`); only those three fields are read.

   The list is NEWEST FIRST: session-recorder.js unshifts each run and
   trims the cap from the end, and the sync merge (unionById) sorts
   the same way. So "my last 20 runs" is the head of the list, not the
   tail; the tail is the oldest runs the cap has kept, which for a
   regular would be a ghost from months ago.

   A run the engine flagged as suspect (over FLAG_WPM, engine/limits.js; see finish() in
   typing-engine.js) is left out of both, for the same reason it never
   sets a personal best: one such run would set a ghost nobody
   can catch.

   Three more choices (plans/options.md, section 1, group 2), measured
   against the same runs of the same mode, with the same 40 wpm when
   there is nothing to measure:
     "last"   the newest run;
     "today"  the mean of the runs typed today, by this device's clock;
     "tag"    the best among the runs carrying the result tag chosen in
              prefs.paceCaretTag (engine/social.js TAGS; a run's tags
              are in session.tags).

   "Best" and "tag" are bests, so they read only runs that could set a
   personal best (engine/test-rules.js): a test ended early, paused,
   idle at the end, repeated or under the floor carries `noBest` and is
   left out, or one six-second sprint would set the ghost for every
   minute after. For a test, "best" is the personal best of the very
   setup about to be typed (profile.testBests[bestKey]; for a quote,
   the quote's own best first) when there is one; otherwise the fastest
   such run of the mode. */
export function paceTargetWpm(profile, prefs, mode, bestKey = null) {
  const kind = (prefs && prefs.paceCaret) || "off";
  /* The typical typist (release 51) is not measured from this profile:
     the practice page asks the account service for it (pages/
     practice-boot.js), and without an answer there is no ghost. */
  if (kind === "off" || kind === "typical") return 0;
  if (kind === "custom") return Math.max(5, Math.min(300, Number(prefs.paceCaretWpm) || 60));
  if (kind === "best" && bestKey) {
    /* One key, or several, most particular first (a quote's own best,
       then its length's). */
    for (const k of Array.isArray(bestKey) ? bestKey : [bestKey]) {
      const rec = profile && profile.testBests && profile.testBests[k];
      if (rec && Number(rec.wpm) > 0) return Math.round(Number(rec.wpm));
    }
  }
  let sessions = runsInMode(profile, mode);
  if (kind === "today") {
    const today = localDay(new Date());
    sessions = sessions.filter((s) => typeof s.at === "string" && localDay(new Date(s.at)) === today);
  } else if (kind === "tag") {
    const tag = prefs.paceCaretTag;
    sessions = sessions.filter((s) => Array.isArray(s.tags) && s.tags.includes(tag));
  }
  if (!sessions.length) return 40;
  if (kind === "best" || kind === "tag") {
    const counted = sessions.filter((s) => !s.noBest);
    if (!counted.length) return 40;
    return Math.round(counted.reduce((m, s) => Math.max(m, s.wpm), 0));
  }
  if (kind === "last") return Math.round(sessions[0].wpm);
  const recent = kind === "today" ? sessions : sessions.slice(0, 20);
  return Math.round(recent.reduce((a, s) => a + s.wpm, 0) / recent.length);
}
const localDay = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

/* The recorded runs a pace cursor or an average may be measured
   against: this mode's, newest first, without the suspect ones (see
   paceTargetWpm above for both rules). */
export function runsInMode(profile, mode) {
  return (profile && Array.isArray(profile.sessions) ? profile.sessions : [])
    .filter((s) => s && !s.suspect && !isLine(s) && typeof s.wpm === "number" && s.wpm > 0 && (!mode || !s.mode || s.mode === mode));
}

/* The average of the last `n` runs in this mode, for the readout
   beside the timer (Settings > Practice > Recent average). `count` is
   how many runs it really covers, which can be fewer than `n`; null
   when there are none. Accuracy averages only the runs that carry it. */
export function recentAverage(profile, mode, n = 10) {
  const runs = runsInMode(profile, mode).slice(0, n);
  if (!runs.length) return null;
  const wpm = runs.reduce((a, s) => a + s.wpm, 0) / runs.length;
  const withAcc = runs.filter((s) => typeof s.acc === "number" && isFinite(s.acc));
  const acc = withAcc.length ? withAcc.reduce((a, s) => a + s.acc, 0) / withAcc.length : null;
  return { count: runs.length, wpm, acc };
}
