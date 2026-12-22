/* Dictation (plans/content-modes.md, section 3; release 26, 13 November
   2026): the browser's own voice reads the text a part at a time and
   the person types what they heard. The text stays hidden until the
   end.

   A run is any test with a text of its own, opened with ?dictation=1
   from /dictation/. This file does the rest; pages/practice-boot.js
   calls it as a run starts, after each key, and at the end.

   HIDDEN  The letters not yet typed are not drawn (practice.css, under
           html[data-dictation=""]). A right letter shows as it is
           typed. A wrong one shows as a red mark with no letter, so a
           mistake never gives the letter away. The key hints (the
           on-screen keyboard's next key, the hand guide) are off, and
           so is Read.
   PARTS   A sentence at a time, a few words at a time (?by=words), or
           one word at a time (?by=word; release 227).
           A part is said as the cursor reaches it.
   KEYS    Shift+Enter says the part again. Ctrl+Enter (or the button)
           shows the word the cursor is in; the card counts those.
   MARKS   Unless ?marks=1, punctuation is passed over and capitals do
           not matter (the engine's two assists), since a voice says
           neither. Such a run is "assisted" and keeps bests of its own
           (engine/test-rules.js).
   LINES   A text of lines (verse, a list; release 505) is read a line at
           a time: a voice cannot say a line break, so the break is
           neither said nor typed, and each line is its own part. The page
           passes o.lines, and the engine's paragraphs say where each ends.
   VOICE   Only the device's own voices (a11y/speech.js). A browser that
           cannot speak, or has no voice for the text's language, says
           so in words and shows the text.
   END     The card shows the whole text with the words that had a
           mistake marked, and counts them from the engine's record. */

import { createSpeaker, speechPrefs, synth, languageName } from "../a11y/speech.js";

/* A few words at a time: this many at most. */
export const WORDS_AT_A_TIME = 5;
/* A sentence with no end (a word list) is read this many words at a time. */
export const SENTENCE_WORDS = 12;
const SPACE = /\s/;
const ENDS = /[.!?…]["'”’)\]]?$/;
const PAUSES = /[,;:.!?…—]["'”’)\]]?$/;

/* The parts of a text, as [start, end) spans over its characters.
   `chars` is the engine's array (one entry per place); `by` is
   "sentence", "words" or "word". `ends`, for a text of lines (verse, a
   list; release 505), is the set of places of the spaces that stand where
   a line ended: a part never runs past one, and a sentence at a time is a
   line at a time. */
export function parts(chars, by = "sentence", ends = null) {
  const t = Array.isArray(chars) ? chars : Array.from(String(chars || ""));
  const cap = by === "word" ? 1 : by === "words" ? WORDS_AT_A_TIME : SENTENCE_WORDS;
  const stop = by === "words" ? PAUSES : ENDS;
  const lines = !!(ends && ends.size) && by === "sentence";
  const out = [];
  let start = 0, words = 0, inWord = false, word = "";
  const push = (end) => {
    let s = start;
    while (s < end && SPACE.test(t[s])) s++;
    if (s < end) out.push([s, end]);
    start = end; words = 0;
  };
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (!SPACE.test(ch)) { if (!inWord) { inWord = true; words++; word = ""; } word += ch; continue; }
    if (!inWord) { if (ch === "\n") push(i + 1); continue; }
    inWord = false;
    if (ch === "\n" || (ends && ends.has(i)) || (!lines && (stop.test(word) || words >= cap))) push(i + 1);
  }
  push(t.length);
  return out;
}

/* The part the cursor is in: its index, or -1 past the end. */
export function partAt(spans, cursor) {
  for (let i = 0; i < spans.length; i++) if (cursor < spans[i][1]) return i;
  return -1;
}

/* The words of a text, as [start, end) spans. */
export function wordsOf(chars) {
  const t = Array.isArray(chars) ? chars : Array.from(String(chars || ""));
  const out = [];
  let s = -1;
  for (let i = 0; i <= t.length; i++) {
    const gap = i === t.length || SPACE.test(t[i]);
    if (!gap && s < 0) s = i;
    if (gap && s >= 0) { out.push([s, i]); s = -1; }
  }
  return out;
}

/* The word the cursor is in, or the next one when it stands on a space. */
export function wordAt(chars, cursor) {
  for (const w of wordsOf(chars)) if (cursor < w[1]) return w;
  return null;
}

/* What the card counts. Every word the cursor reached (its first place
   typed), each "clean", "missed" (a wrong key at any of its places,
   corrected or not) or "shown" (the person asked to see it).
   `errored` is the engine's set of places that ever took a wrong key;
   `shown` the set of word starts shown. */
export function report(chars, cursor, errored, shown) {
  const t = Array.isArray(chars) ? chars : Array.from(String(chars || ""));
  const words = [];
  for (const [s, e] of wordsOf(t)) {
    if (s >= cursor) break;
    let state = "clean";
    for (let i = s; i < e; i++) if (errored && errored.has(i)) { state = "missed"; break; }
    if (shown && shown.has(s)) state = "shown";
    words.push({ s, e, text: t.slice(s, e).join(""), state });
  }
  const count = (k) => words.filter((w) => w.state === k).length;
  return { words, total: words.length, clean: count("clean"), missed: count("missed"), shown: count("shown") };
}

/* Where the lines of a text of lines end: the places of the spaces the
   engine puts between its paragraphs (one paragraph for each line), or
   null for any other text. */
function lineEnds(eng, yes) {
  const paras = yes && eng && Array.isArray(eng._paragraphs) ? eng._paragraphs : null;
  if (!paras || paras.length < 2) return null;
  const out = new Set();
  let at = 0;
  for (let i = 0; i < paras.length - 1; i++) { at += Array.from(String(paras[i])).length; out.add(at); at += 1; }
  return out;
}

const times = (n) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);
export const NO_SPEECH = "This browser cannot speak, so there is no dictation here. The text is shown instead.";
export const noVoiceText = (lang) => `Your browser has no voice for ${languageName(lang)} on this device, so there is no dictation for this text. It is shown instead.`;
const NO_TEXT_MODES = new Set(["zen", "tape", "tape-zen", "letters", "adaptive"]);

export function createDictation({ params, state, blocked, esc, onShown }) {
  const asked = params.get("dictation") === "1";
  const by = params.get("by") === "word" ? "word" : params.get("by") === "words" ? "words" : "sentence";
  const strict = params.get("marks") === "1";
  const root = document.documentElement;
  const el = (id) => document.getElementById(id);
  let engine = null, speaker = null, spans = [], spansFor = -1, said = -1, ends = null;
  let again = 0, shown = new Set(), told = null, cannot = "", waitingKey = false, ended = false;

  const on = () => asked && !NO_TEXT_MODES.has(state.mode) && !(blocked && blocked());
  const status = (t) => { const s = el("tt-dictation-status"); if (s) s.textContent = t; };
  const buttons = (enabled) => { for (const id of ["tt-dictation-again", "tt-dictation-show"]) { const b = el(id); if (b) b.disabled = !enabled; } };
  const hide = (yes) => { if (yes) root.setAttribute("data-dictation", ""); else root.setAttribute("data-dictation", "shown"); };

  function partText(i) {
    const sp = spans[i];
    return sp && engine ? engine.targetArr.slice(sp[0], sp[1]).join("").trim() : "";
  }
  function measure() {
    const n = engine.targetArr.length;
    if (n !== spansFor) { spans = parts(engine.targetArr, by, ends); spansFor = n; }
  }
  const active = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;
  function say(i) {
    const t = partText(i);
    if (!t || !speaker) return;
    if (!active()) { waitingKey = true; status("Press any key, or tap the text, to hear the first part."); return; }
    waitingKey = false;
    speaker.say(t);
    status(by === "word" ? "Type the word you hear." : by === "words" ? "Type the words you hear." : ends && ends.size ? "Type the line you hear." : "Type the sentence you hear.");
  }
  function failed(message) {
    cannot = message;
    hide(false);
    buttons(false);
    status(message);
  }
  /* The letters of the word shown to the person. Drawn again whenever
     the renderer has redrawn them. */
  function paintTold() {
    if (!told || !engine || !engine.renderer || !engine.renderer.chars) return;
    for (let i = told[0]; i < told[1]; i++) { const c = engine.renderer.chars[i]; if (c && c.el) c.el.classList.add("tt-char--told"); }
  }

  const api = {
    get active() { return on(); },
    /* Whether the text is hidden now: the page turns its key hints off. */
    get hiding() { return on() && !cannot && !ended; },
    /* Punctuation passed over and capitals not counted. */
    get assists() { return on() && !strict; },
    /* A run starts. Returns the page's speaker for the run: silent to
       the page, with a stop() that silences the dictation. */
    start(eng, o = {}) {
      engine = eng;
      spans = []; spansFor = -1; said = -1; ends = lineEnds(eng, o.lines); again = 0; shown = new Set(); told = null; cannot = ""; ended = false; waitingKey = false;
      if (speaker) speaker.stop();
      speaker = null;
      if (!on()) { root.removeAttribute("data-dictation"); return null; }
      hide(true);
      buttons(true);
      const lang = o.lang || "en";
      if (!synth()) failed(NO_SPEECH);
      else {
        speaker = createSpeaker({ ...speechPrefs(o.prefs), level: "sentences", lang, onNoVoice: () => failed(noVoiceText(lang)) });
        api.step();
      }
      return { level: "off", at() {}, mistake() {}, say() {}, stop: () => { if (speaker) speaker.stop(); } };
    },
    /* After each key: say the part the cursor has reached. */
    step() {
      if (!engine || !on() || cannot || ended || !Array.isArray(engine.targetArr)) return;
      measure();
      paintTold();
      const i = partAt(spans, Math.min(Number(engine.cursor) || 0, engine.targetArr.length));
      if (i < 0 || i === said) return;
      said = i;
      say(i);
    },
    again() {
      if (!api.hiding || said < 0) return;
      if (!waitingKey) again++;
      say(said);
    },
    show() {
      if (!api.hiding || !engine) return;
      const w = wordAt(engine.targetArr, Number(engine.cursor) || 0);
      if (!w) return;
      shown.add(w[0]);
      told = w;
      paintTold();
      status("The word is shown. The card will count it.");
      if (onShown) onShown("word", engine.targetArr.slice(w[0], w[1]).join(""));
    },
    /* A key the dictation takes for itself. True when it did. */
    key(e) {
      if (!api.hiding || e.repeat) return false;
      if (e.key === "Enter" && e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) { api.again(); return true; }
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey) { api.show(); return true; }
      /* The first key of a page the browser will not let speak yet
         starts the voice, and is not typed. */
      if (waitingKey && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { setTimeout(() => say(said), 0); return true; }
      return false;
    },
    /* The run's end: the text shows, and the card's numbers are made. */
    finish(result) {
      if (!on() || !engine) return null;
      ended = true;
      if (speaker) speaker.stop();
      hide(false);
      buttons(false);
      status("");
      const r = report(engine.targetArr, Math.min(Number(engine.cursor) || 0, engine.targetArr.length), engine._erroredCursorSet, shown);
      if (result) result.dictation = by;
      return { ...r, again, by, strict, cannot };
    },
    cardHtml(o) {
      if (!o) return "";
      const lines = [];
      if (o.cannot) lines.push(o.cannot);
      else {
        lines.push(`${o.clean} of ${o.total} ${o.total === 1 ? "word" : "words"} typed with no mistake.`);
        if (o.shown) lines.push(`${o.shown} ${o.shown === 1 ? "word was" : "words were"} shown to you.`);
        if (o.again) lines.push(`You asked to hear a part again ${times(o.again)}.`);
        lines.push(o.strict ? "The clock started at your first key, so the time you spent listening before it does not count." : "The clock started at your first key, so the time you spent listening before it does not count. Punctuation was passed over for you and capitals did not count, so this run is assisted.");
      }
      const body = o.words.slice(0, 3000).map((w) => (w.state === "missed" ? `<u class="dictation-miss">${esc(w.text)}</u>` : w.state === "shown" ? `<i class="dictation-told">${esc(w.text)}</i>` : esc(w.text))).join(" ");
      const key = o.cannot ? "" : `<p class="results__note">${o.missed || o.shown ? "The text you typed, with each word that had a mistake underlined, and each word shown to you in italics:" : "The text you typed:"}</p>`;
      return `<section class="results__dictation" id="tt-dictation-card" aria-labelledby="tt-dictation-title">
      <h3 class="results__letters-title" id="tt-dictation-title">Dictation</h3>
      ${lines.map((t) => `<p class="results__note">${esc(t)}</p>`).join("")}
      ${o.words.length && !o.cannot ? `${key}<p class="dictation-text" id="tt-dictation-text" dir="auto">${body}</p>` : ""}
    </section>`;
    },
  };

  if (asked) {
    /* The two buttons keep the typing box's focus. */
    for (const [id, fn] of [["tt-dictation-again", () => api.again()], ["tt-dictation-show", () => api.show()]]) {
      const b = el(id);
      if (!b) continue;
      b.addEventListener("pointerdown", (e) => e.preventDefault());
      b.addEventListener("click", fn);
    }
    /* A tap or a click lets the browser speak, as a key does. */
    window.addEventListener("pointerdown", () => { if (waitingKey && api.hiding) setTimeout(() => { if (waitingKey) say(said); }, 0); }, true);
    window.addEventListener("keydown", (e) => {
      if (api.key(e)) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  }
  return api;
}
