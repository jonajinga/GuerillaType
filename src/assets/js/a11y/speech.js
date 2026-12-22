/* Spoken words: the browser reads the text aloud as you type it (the
   owner's request of 9 November 2026: "spoken words through the
   browser's built in speech").

   HOW. The Web Speech API's speechSynthesis, which every current
   browser has, speaks with the voices installed on the device. Only
   voices the browser marks as local (localService) are used: some
   browsers also offer voices that run on a server, and with those the
   text would leave the device. No other service is asked for anything.

   WHAT IT SAYS (Settings > Accessibility > Spoken words, preferences.speech):
     "off"          nothing (the default);
     "words"        each word as you reach it;
     "lesson-keys"  in lessons and drills, each key and the finger that
                    types it ("f, left index"); elsewhere, each word;
     "keys"         each key and its finger, in every test;
     "sentences"    each sentence before you type it. A text with no
                    sentences (a word list) is read SENTENCE_WORDS words
                    at a time.

   ONE VOICE AT A TIME. The screen reader levels (a11y/test-reader.js,
   Settings > Screen reader) speak through the screen reader. With
   Spoken words on, the practice page tells the screen reader only when
   a test starts and ends, and the words, keys and mistakes come from
   this voice alone (practice-boot.js picks the reader's level).

   WHEN IT STOPS. Pause, the end of a test, a new test, and leaving or
   hiding the page all silence it at once (stop(), and the page-leave
   listener below).

   A browser with no voice for the text's language says nothing, and
   the page is told once (onNoVoice) so it can say so in words. */

import { fingerForKey } from "../engine/layouts.js";

export const SPEECH = ["off", "words", "lesson-keys", "keys", "sentences"];
export const speechOf = (v) => (SPEECH.includes(v) ? v : "off");
/* A word list has no sentences: it is read this many words at a time. */
export const SENTENCE_WORDS = 12;
export const RATE = { min: 0.5, max: 2, dflt: 1 };

/* The preferences, cleaned: level, rate (0.5 to 2), volume (0 to 1),
   and the voice chosen per language ({ fr: "Thomas" }). */
export function speechPrefs(prefs) {
  const p = prefs || {};
  const r = Number(p.speechRate), v = Number(p.speechVolume);
  return {
    level: speechOf(p.speech),
    rate: Number.isFinite(r) && r >= RATE.min && r <= RATE.max ? r : RATE.dflt,
    volume: Number.isFinite(v) && v >= 0 && v <= 1 ? v : 1,
    voices: p.speechVoices && typeof p.speechVoices === "object" && !Array.isArray(p.speechVoices) ? p.speechVoices : {},
  };
}

/* What this run speaks: "words", "keys", "sentences" or "off". */
export function levelFor(level, mode) {
  const l = speechOf(level);
  if (l === "lesson-keys") return mode === "lesson" || mode === "drill" ? "keys" : "words";
  return l;
}

const SPOKEN = { " ": "space", "\n": "return", "\t": "tab", ".": "period", ",": "comma", ";": "semicolon", ":": "colon",
  "'": "apostrophe", "\"": "quote", "-": "hyphen", "!": "exclamation mark", "?": "question mark", "(": "open parenthesis",
  ")": "close parenthesis", "/": "slash", "\\": "backslash", "[": "open bracket", "]": "close bracket", "{": "open brace",
  "}": "close brace", "<": "less than", ">": "greater than", "=": "equals", "+": "plus", "*": "asterisk", "&": "ampersand",
  "%": "percent", "$": "dollar", "#": "number sign", "@": "at sign", "^": "circumflex", "_": "underscore", "`": "backtick",
  "~": "tilde", "|": "vertical bar" };
const isLetter = (c) => typeof c === "string" && /^\p{L}$/u.test(c);

/* "L_index" as it is said: "left index". */
export function fingerWords(bucket) {
  if (!bucket) return "";
  const [side, finger] = String(bucket).split("_");
  return `${side === "L" ? "left" : "right"} ${finger}`;
}

/* A key as it is said, and its finger: "f, left index", "capital T,
   left index", "space, right thumb". The key alone when the layout has
   no key for it. Returns [key words, finger words]. */
export function keyWords(ch, layout = "qwerty") {
  if (ch == null || ch === "") return ["", ""];
  const s = String(ch);
  const said = SPOKEN[s] || (isLetter(s) && s !== s.toLowerCase() ? `capital ${s}` : s);
  const f = s === "\n" ? (layout === "dvorak-l" ? "L_pinky" : "R_pinky") : fingerForKey(s, layout);
  return [said, fingerWords(f)];
}
export const keyPhrase = (ch, layout) => keyWords(ch, layout).filter(Boolean).join(", ");

const SPACE = /\s/;
/* The word the cursor is in: { start, word }. */
export function wordAt(text, cursor) {
  const t = String(text || "");
  let c = Math.max(0, Math.min(cursor | 0, t.length));
  if (c >= t.length) return { start: t.length, word: "" };
  if (SPACE.test(t[c])) return { start: c, word: "" };
  let s = c;
  while (s > 0 && !SPACE.test(t[s - 1])) s--;
  let e = c;
  while (e < t.length && !SPACE.test(t[e])) e++;
  return { start: s, word: t.slice(s, e) };
}

/* The sentences of a text, as [start, end) spans: a sentence ends after
   . ! ? or an ellipsis followed by a space, or at a line break; one
   longer than SENTENCE_WORDS words with no end (a word list) is cut
   every SENTENCE_WORDS words. */
export function sentences(text) {
  const t = String(text || "");
  const out = [];
  let start = 0, words = 0, inWord = false;
  const push = (end) => {
    let s = start;
    while (s < end && SPACE.test(t[s])) s++;
    if (s < end) out.push([s, end]);
    start = end; words = 0;
  };
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (!SPACE.test(ch)) { if (!inWord) { inWord = true; words++; } continue; }
    inWord = false;
    const prev = t.slice(Math.max(0, i - 3), i);
    const ended = /[.!?…]["'”’)\]]?$/.test(prev) || ch === "\n";
    if (ended || words >= SENTENCE_WORDS) push(i + 1);
  }
  push(t.length);
  return out;
}

/* The sentence the cursor is in: { start, text }. */
export function sentenceAt(text, cursor, cache) {
  const t = String(text || "");
  const spans = cache && cache.text === t ? cache.spans : sentences(t);
  if (cache) { cache.text = t; cache.spans = spans; }
  const c = Math.max(0, cursor | 0);
  for (const [s, e] of spans) if (c < e) return { start: s, text: t.slice(s, e).trim() };
  return { start: t.length, text: "" };
}

/* The language of a text with no list to say it, from its alphabet:
   null for Latin letters (the page then says English). */
export function guessLang(text) {
  const t = String(text || "").slice(0, 400);
  if (/[іїєґ]/i.test(t)) return "uk";
  if (/\p{Script=Cyrillic}/u.test(t)) return "ru";
  if (/\p{Script=Greek}/u.test(t)) return "el";
  if (/\p{Script=Hebrew}/u.test(t)) return "he";
  if (/\p{Script=Arabic}/u.test(t)) return "ar";
  if (/\p{Script=Devanagari}/u.test(t)) return "hi";
  if (/\p{Script=Thai}/u.test(t)) return "th";
  if (/\p{Script=Georgian}/u.test(t)) return "ka";
  if (/\p{Script=Armenian}/u.test(t)) return "hy";
  return null;
}

/* A language's name in English: "French". */
export function languageName(lang) {
  try { return new Intl.DisplayNames(["en"], { type: "language" }).of(lang) || lang; } catch { return lang; }
}

export const synth = () => (typeof window !== "undefined" && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === "function" ? window.speechSynthesis : null);
const primary = (tag) => String(tag || "").toLowerCase().replace("_", "-").split("-")[0];

/* The device's own voices, once the browser has listed them (Chrome
   lists none until its voiceschanged event). */
export function loadVoices(wait = 1500) {
  const s = synth();
  if (!s) return Promise.resolve([]);
  const now = (s.getVoices() || []).filter((v) => v.localService !== false);
  if (now.length) return Promise.resolve(now);
  return new Promise((done) => {
    let over = false;
    const finish = () => { if (over) return; over = true; s.removeEventListener && s.removeEventListener("voiceschanged", finish); done((s.getVoices() || []).filter((v) => v.localService !== false)); };
    if (s.addEventListener) s.addEventListener("voiceschanged", finish);
    setTimeout(finish, wait);
  });
}

/* The voices for a language, the browser's default first. */
export function voicesFor(all, lang) {
  const want = primary(lang);
  return (all || []).filter((v) => primary(v.lang) === want).sort((a, b) => (b.default ? 1 : 0) - (a.default ? 1 : 0));
}

/* The voice to use: the one chosen for this language, if the device
   has it, else the browser's first for the language. */
export function pickVoice(all, lang, chosen) {
  const list = voicesFor(all, lang);
  return (chosen && list.find((v) => v.name === chosen || v.voiceURI === chosen)) || list[0] || null;
}

/* Page leave silences any speaker. */
let leaveBound = false;
function bindLeave() {
  if (leaveBound || typeof window === "undefined") return;
  leaveBound = true;
  const hush = () => { const s = synth(); if (s) try { s.cancel(); } catch {} };
  window.addEventListener("pagehide", hush);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") hush(); });
}

/* A speaker for one run.
   createSpeaker({ level, mode, rate, volume, voices, lang, layout,
                   mistakes, onNoVoice })
   level     a SPEECH value; mode decides what "lesson-keys" means;
   lang      the text's language ("en", "fr");
   mistakes  also say each mistake (the screen reader's "every mistake"
             level, moved to this voice);
   onNoVoice(message) once, when nothing can be said, in plain words.
   Returns { level, at(text, cursor), mistake(expected), stop(), say(line) }. */
export function createSpeaker(o = {}) {
  const level = levelFor(o.level, o.mode);
  const quiet = { level: "off", at() {}, mistake() {}, stop() {}, say() {} };
  if (level === "off") return quiet;
  const s = synth();
  if (!s) {
    if (o.onNoVoice) o.onNoVoice("This browser cannot speak, so Spoken words says nothing here.");
    return quiet;
  }
  bindLeave();
  const lang = primary(o.lang) || "en";
  const layout = o.layout || "qwerty";
  const rate = Number(o.rate) || 1, volume = o.volume == null ? 1 : Number(o.volume);
  let voice = null, english = null, ready = false, dead = false, pending = null, last = null, stopped = false, woke = false;
  const cache = { text: null, spans: [] };

  loadVoices().then((all) => {
    voice = pickVoice(all, lang, (o.voices || {})[lang]);
    english = lang === "en" ? voice : pickVoice(all, "en", (o.voices || {}).en);
    ready = true;
    if (!voice) {
      dead = true;
      if (o.onNoVoice) o.onNoVoice(`Your browser has no voice for ${languageName(lang)} on this device, so Spoken words says nothing in this text.`);
      return;
    }
    if (pending) { const p = pending; pending = null; p(); }
  });

  /* Chrome speaks only after the page has had a key or a tap; until
     then the line waits, and the first key or tap says it. */
  const active = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;
  let waiting = false;
  const whenActive = (fn) => {
    if (active()) { fn(); return; }
    pending = fn;
    if (waiting) return;
    waiting = true;
    const go = () => {
      waiting = false;
      removeEventListener("keydown", go, true);
      removeEventListener("pointerdown", go, true);
      if (pending && !stopped) { const p = pending; pending = null; setTimeout(p, 0); }
    };
    addEventListener("keydown", go, true);
    addEventListener("pointerdown", go, true);
  };

  const utter = (text, v) => {
    const u = new SpeechSynthesisUtterance(text);
    if (v) { u.voice = v; u.lang = v.lang; }
    u.rate = rate;
    u.volume = volume;
    return u;
  };
  /* parts: [[text, "text" | "en"], ...]: the text's words in its own
     voice, the site's words (a finger, "mistake") in an English one
     when the text is in another language. */
  const speak = (parts) => {
    if (dead) return;
    stopped = false;
    /* The first word was lost (the owner's report of 21 November
       2026): speaking in the same moment as a cancel drops the start of
       the next line in Chrome and Safari, and Safari clips the first
       word while its engine wakes. So a cancel happens only when
       something is speaking, the line waits a moment after it, and the
       very first line is preceded by a silent one that wakes the engine. */
    const run = () => {
      if (dead || stopped) return;
      let busy = false;
      try { busy = !!(s.speaking || s.pending); if (busy) s.cancel(); } catch {}
      const go = () => {
        if (dead || stopped) return;
        if (!woke) {
          woke = true;
          const w = utter(" ", voice);
          w.volume = 0;
          try { s.speak(w); } catch {}
        }
        for (const [text, kind] of parts) {
          if (!text) continue;
          s.speak(utter(text, kind === "en" && english ? english : voice));
        }
      };
      if (busy) setTimeout(go, 80); else go();
    };
    if (!ready) { pending = () => whenActive(run); return; }
    whenActive(run);
  };
  const sayKey = (ch) => {
    const [k, f] = keyWords(ch, layout);
    if (lang === "en" || !english) speak([[[k, f].filter(Boolean).join(", "), "text"]]);
    else speak([[k, "text"], [f, "en"]]);
  };

  return {
    level,
    /* The cursor is at `cursor` in `text`: say what is new there. */
    at(text, cursor) {
      const t = String(text || "");
      if (level === "keys") {
        const ch = t[cursor] != null ? t[cursor] : null;
        const key = `${cursor}|${ch}`;
        if (key === last || ch == null) return;
        last = key;
        sayKey(ch);
        return;
      }
      if (level === "words") {
        const w = wordAt(t, cursor);
        if (!w.word) return;
        const key = `${w.start}|${w.word}`;
        if (key === last) return;
        last = key;
        speak([[w.word, "text"]]);
        return;
      }
      const sen = sentenceAt(t, cursor, cache);
      if (!sen.text) return;
      const key = `${sen.start}|${sen.text.length}`;
      if (key === last) return;
      last = key;
      speak([[sen.text, "text"]]);
    },
    mistake(expected) {
      if (!o.mistakes || expected == null) return;
      const [k] = keyWords(expected, layout);
      speak([["Mistake.", "en"], [k, "text"]]);
    },
    /* A line of the page's own (a sample in Settings). */
    say(line) { if (line) speak([[line, "text"]]); },
    stop() {
      stopped = true;
      pending = null;
      /* Only what is speaking or queued: a cancel with nothing to stop
         still clips the next line on some engines. */
      try { if (s.speaking || s.pending) s.cancel(); } catch {}
    },
  };
}
