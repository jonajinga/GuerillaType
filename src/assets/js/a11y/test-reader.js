/* Reading a typing test to a screen reader (accessibility plan, phase 2).

   A sighted typist sees the word they are on, the next one, every
   mistake and the result. A screen reader user, with focus in an input
   that holds nothing, heard none of it. This module gives them the
   same, without touching the typing engine:

   - The input is described by a hidden line that names the word to
     type now and the next one, and, in a lesson, by the lesson's
     header (its keys, and the fingers that type them). Moving to a new
     word rewrites the line. Where the text is the answer to a question
     (a riddle, a problem, Morse code, a dictation), the caller passes
     { answer: true }: the input is described by the question, and the
     line names no word.
   - One polite live region speaks what the setting "Read the test
     aloud" asks for (preferences.readAloud):
       "words"         each word as you reach it (the default, decided
                       16 October 2026);
       "words-errors"  each word, and every mistake;
       "results"       nothing during the run, the results at the end.
     The live speed readout is never spoken, in any of them.
   - The start and the end are announced ("Started. Timed test, 30
     seconds." "Test finished: 54 words per minute, 97 percent
     accuracy.").

   Where more than one thing may have to be said at nearly the same
   moment (a picture story: the word reached, and what the picture did),
   the caller passes { queue: true }. The live region then keeps a line
   for each thing said, each added after the last, so a screen reader
   says them in turn and none takes another's place.

   attachTestReader(engine, opts) wraps the engine's onTick and onError
   and returns { finish(result), describe(text), detach() }. The caller
   says when the test is over, because only it knows the result. */

import { speedUnit, speedValue, UNIT_NAMES } from "../util/speed-unit.js";
import { shownAccuracy, showDecimals } from "../util/number-look.js";
import { getActive } from "../profiles.js";

/* How many lines a queue keeps in the page. */
const QUEUE_KEEPS = 30;

export const READ_ALOUD = ["words", "words-errors", "results"];
export const readAloudLevel = (prefs) => (READ_ALOUD.includes((prefs || {}).readAloud) ? prefs.readAloud : "words");

const SPOKEN = { " ": "space", "\n": "new line", "\t": "tab", ".": "period", ",": "comma", ";": "semicolon", ":": "colon",
  "'": "apostrophe", "\"": "quote", "-": "hyphen", "!": "exclamation mark", "?": "question mark", "(": "open parenthesis",
  ")": "close parenthesis", "/": "slash" };
export const spokenKey = (ch) => SPOKEN[ch] || ch;

/* "L_index" (engine/layouts.js FINGER_BUCKETS) as a person says it. */
export function spokenFinger(bucket) {
  if (!bucket) return "";
  const [side, finger] = String(bucket).split("_");
  return `${side === "L" ? "left" : "right"} ${finger === "thumb" ? "thumb" : `${finger} finger`}`;
}

function el(host, cls, tag, attrs) {
  let e = host.querySelector(`.${cls}`);
  if (!e) {
    e = document.createElement(tag);
    e.className = `sr-only ${cls}`;
    for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v);
    host.appendChild(e);
  }
  if (!e.id) e.id = `${host.id || "tt"}-${cls}`;
  return e;
}

/* The end of a test, and a wrong key, in words: for the reader below, and
   for the welcome's line, which has no engine (src/welcome.njk). */
export function finishedText(result, { newBest = false } = {}) {
  /* In the person's speed unit, spoken in full (util/speed-unit.js). */
  const unit = speedUnit();
  /* The run's exact speed, rounded once as the card shows it
     (release 257); the record's tenth only when there is no other. */
  const wpm = Number.isFinite(result._wpmExact) ? result._wpmExact : Number(result.wpm) || 0;
  /* The accuracy the card shows, to the same place, and a best when
     there is one: the caller knows it by now. */
  const acc = shownAccuracy(result.accuracy || 0, showDecimals((getActive() || {}).preferences));
  return `Test finished: ${speedValue(wpm, unit)} ${UNIT_NAMES[unit]}, ${acc} percent accuracy.${newBest ? " New personal best." : ""}`;
}
export const mistakeText = (expected) => `Mistake. Expected ${spokenKey(expected)}.`;

export function attachTestReader(engine, { host, input, level = "words", label = "", lang = "", extraDescribedBy = [], answer = false, queue = false } = {}) {
  if (!engine || !host || !input) return { finish() {}, describe() {}, detach() {} };
  const words = el(host, "tt-sr-words", "p");
  const live = el(host, "tt-sr-live", "p", queue ? { role: "log", "aria-live": "polite", "aria-atomic": "false", "aria-relevant": "additions" } : { "aria-live": "polite", "aria-atomic": "true" });
  input.setAttribute("aria-describedby", [...extraDescribedBy.filter((id) => document.getElementById(id)), words.id].join(" "));

  /* The start time of the run being read: a new one (the same engine
     restarted, as on the home page) is a new run. */
  let seenStart = 0, lastWord = -1, cache = { text: "", starts: [] };
  let timer = 0;

  /* A word of the test, marked with its language when the list is not
     English, so that a screen reader pronounces it in that language. */
  const wordNode = (w) => {
    if (!lang) return document.createTextNode(w);
    const span = document.createElement("span");
    span.lang = lang;
    span.textContent = w;
    return span;
  };
  /* Speak a line. Emptying the region first, and filling it a moment
     later, makes a screen reader read the same word twice in a row. */
  const say = (text, isWord = false) => {
    if (queue) {
      const line = document.createElement("span");
      line.append(isWord ? wordNode(text) : text, " ");
      live.append(line);
      /* The oldest go once there are many; they were said long ago. */
      while (live.childElementCount > QUEUE_KEEPS) live.firstElementChild.remove();
      return;
    }
    clearTimeout(timer);
    live.textContent = "";
    timer = setTimeout(() => { live.replaceChildren(isWord ? wordNode(text) : document.createTextNode(text)); }, 30);
  };

  const text = () => String(engine.target || "");
  /* Where each word starts, recomputed when the text changes. A text
     that grows (zen streams words as you go) keeps its place; any other
     change is a new text, read from its first word. */
  function starts() {
    const t = text();
    if (t === cache.text) return cache.starts;
    if (!cache.text || !t.startsWith(cache.text)) lastWord = -1;
    const s = [];
    for (let i = 0; i < t.length; i++) if ((i === 0 || /\s/.test(t[i - 1])) && !/\s/.test(t[i])) s.push(i);
    cache = { text: t, starts: s };
    return s;
  }
  const wordFrom = (i) => { const t = text(); let j = i; while (j < t.length && !/\s/.test(t[j])) j++; return t.slice(i, j); };
  function wordIndex() {
    const s = starts(), c = engine.cursor || 0;
    let lo = 0, hi = s.length - 1, at = 0;
    while (lo <= hi) { const mid = (lo + hi) >> 1; if (s[mid] <= c) { at = mid; lo = mid + 1; } else hi = mid - 1; }
    return at;
  }
  function paint() {
    const s = starts();
    const i = wordIndex();
    if (i === lastWord) return false;
    lastWord = i;
    if (answer) { words.replaceChildren(); return true; }
    const now = s.length ? wordFrom(s[i]) : "";
    const next = i + 1 < s.length ? wordFrom(s[i + 1]) : "";
    words.replaceChildren(...(now ? ["Type: ", wordNode(now), ".", ...(next ? [" Next: ", wordNode(next), "."] : [])] : []));
    return true;
  }
  paint();

  /* A new text in the same engine (the home page restarts its sprint
     that way) is described before its first key, not after it. */
  const ownStart = Object.prototype.hasOwnProperty.call(engine, "start");
  const prevStart = engine.start;
  engine.start = function (...a) {
    const out = prevStart.apply(this, a);
    try { lastWord = -1; paint(); } catch {}
    return out;
  };

  const prevTick = engine.onTick;
  engine.onTick = (...a) => {
    try { prevTick(...a); } finally {
      if (engine.startTs > 0 && engine.startTs !== seenStart) {
        seenStart = engine.startTs;
        lastWord = -1;
        paint();
        say(label ? `Started. ${label}.` : "Test started.");
      }
      const moved = paint();
      if (moved && !answer && seenStart && level !== "results") {
        const s = starts();
        const w = s.length ? wordFrom(s[lastWord]) : "";
        if (w) say(w, true);
      }
    }
  };
  const prevError = engine.onError;
  engine.onError = (ch, expected, cursor) => {
    try { prevError(ch, expected, cursor); } finally {
      if (level === "words-errors" && !answer && expected != null) say(mistakeText(expected));
    }
  };

  return {
    /* The end of the test, in words. A run too short to count says so. */
    finish(result, { newBest = false } = {}) {
      if (!result) return;
      if (result.failed && result.failed.reason === "short") { say("Test ended. Too short to count, so it was not saved."); return; }
      if (result.failed) { say("Test failed."); return; }
      say(finishedText(result, { newBest }));
    },
    /* Say a line now, outside the run (a lesson's keys, a restart). */
    describe(line) { if (line) say(line); },
    detach() {
      clearTimeout(timer);
      if (ownStart) engine.start = prevStart; else delete engine.start;
      engine.onTick = prevTick;
      engine.onError = prevError;
    },
  };
}
