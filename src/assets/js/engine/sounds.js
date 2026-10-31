/* Sound feedback -- Web Audio API synthesis (no audio files).
 *
 * Every sound here is a few oscillators and a burst of filtered noise
 * shaped by a gain envelope, written for this site. There are no
 * samples, so nothing is downloaded, nothing is licensed from anyone
 * and a keystroke costs a handful of scheduled nodes (well under a
 * millisecond; the nodes free themselves when they stop).
 *
 * Ten keystroke themes, each a different recipe (SOUND_THEMES below;
 * the Settings picker is generated from it). Three error sounds, so
 * a wrong key can be a thud, a short buzz, or nothing while the keys
 * still click. A time warning for timed tests: a soft double tick
 * when a few seconds remain, played at most once per run by the
 * caller. Volume is one number for all of them.
 *
 * Autoplay policy: a browser lets a page make sound only after a
 * user gesture. The AudioContext is created lazily on the first
 * play, which during a run is always after a keystroke, and
 * ensureCtx() additionally refuses to create it while
 * navigator.userActivation says the page has never been interacted
 * with. So calling any play function before a gesture is a silent
 * no-op rather than a console warning, which is what the look gate
 * checks.
 *
 * Usage:
 *   import { playKey, playMistake, playTimeWarning, setSoundPrefs } from "../engine/sounds.js";
 *   setSoundPrefs({ theme: "click", errorSound: "thud", volume: 0.5 });
 *   playKey();           // each correct keystroke
 *   playMistake();       // wrong keystroke
 *   playTimeWarning();   // a few seconds before a timed test ends
 */

export const SOUND_THEMES = [
  { id: "off", name: "Off", note: "silent" },
  { id: "click", name: "Click", note: "soft mechanical" },
  { id: "typewriter", name: "Typewriter", note: "vintage" },
  { id: "pop", name: "Pop", note: "quick percussive" },
  { id: "thock", name: "Thock", note: "deep, lubed-switch" },
  { id: "clack", name: "Clack", note: "bright, clicky switch" },
  { id: "pencil", name: "Pencil", note: "paper scratch" },
  { id: "bubble", name: "Bubble", note: "round, watery" },
  { id: "wood", name: "Wood", note: "soft marimba tap" },
  { id: "beep", name: "Beep", note: "retro terminal" },
  { id: "hum", name: "Hum", note: "pitched, each key a note" },
];

export const ERROR_SOUNDS = [
  { id: "thud", name: "Thud", note: "low and short (default)" },
  { id: "buzz", name: "Buzz", note: "a brief raspberry" },
  { id: "tick", name: "Tick", note: "a quiet high tick" },
  { id: "off", name: "Off", note: "keys still sound; errors do not" },
];

let ctx = null;
let theme = "off";
let errorSound = "thud";
/* A short buzz on a mistake, where the phone supports it (the owner's
   decision of 31 October 2026, plans/app.md 38). Off unless the person
   turns it on in Settings; independent of the sound theme. */
let haptics = false;
let volume = 0.5;
let hummer = 0; // running index for the "hum" theme's melody

function activated() {
  const ua = typeof navigator !== "undefined" ? navigator.userActivation : null;
  return !ua || ua.hasBeenActive !== false;
}

// Stale-context guard. Some browsers suspend the AudioContext after
// long idle; we resume() before each play to keep schedule timing
// from drifting.
function ensureCtx() {
  if (ctx) return ctx;
  if (!activated()) return null;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    ctx = new Ctx({ latencyHint: "interactive" });
  } catch {
    ctx = null;
  }
  return ctx;
}
function live() {
  const c = ensureCtx();
  if (!c) return null;
  if (c.state === "suspended") { try { const p = c.resume(); if (p && p.catch) p.catch(() => {}); } catch {} }
  return c;
}

export function setSoundPrefs(prefs) {
  if (!prefs) return;
  if (typeof prefs.theme === "string") theme = prefs.theme;
  if (typeof prefs.errorSound === "string") errorSound = prefs.errorSound;
  if (typeof prefs.volume === "number") volume = Math.max(0, Math.min(1, prefs.volume));
  if (typeof prefs.haptics === "boolean") haptics = prefs.haptics;
}

export function getSoundPrefs() {
  return { theme, errorSound, volume, haptics };
}

/* Schedule one tone: oscillator -> gain envelope -> destination.
   `slide` glides the pitch to that frequency over the note, which is
   what makes a pop sound like a pop and a thock like a thock. */
function tone({ freq = 800, type = "sine", attack = 0.001, release = 0.04, peak = 0.4, slide = 0, delay = 0 }) {
  const c = live();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slide), now + attack + release);
  const g = c.createGain();
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(peak * volume, now + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, now + attack + release);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(now);
  osc.stop(now + attack + release + 0.02);
}

/* Soft band-limited noise: the body of every key sound. `highpass`
   thins it toward a scratch; `lowpass` fattens it toward a thump. */
function noise({ dur = 0.04, peak = 0.3, lowpass = 1200, highpass = 0, delay = 0 }) {
  const c = live();
  if (!c) return;
  const now = c.currentTime + delay;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    // Slight envelope baked in to avoid clicks at start/end.
    const env = 1 - (i / len);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  const src = c.createBufferSource();
  src.buffer = buf;
  let node = src;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = lowpass;
  node.connect(lp); node = lp;
  if (highpass) {
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = highpass;
    node.connect(hp); node = hp;
  }
  const g = c.createGain();
  g.gain.setValueAtTime(peak * volume, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  node.connect(g);
  g.connect(c.destination);
  src.start(now);
}

/* A pentatonic walk for the "hum" theme: each key is the next note,
   so a sentence becomes a small tune and a typo (which plays the
   error sound instead) breaks it. */
const HUM_SCALE = [392, 440, 494, 587, 659, 784, 880, 988];

/* Per-theme keystroke. Each call is < 80 ms of sound. */
export function playKey() {
  if (theme === "off" || volume <= 0) return;
  switch (theme) {
    case "click":
      // Crisp mechanical-keyboard click: short noise burst + a
      // higher tonal tick layered on top.
      noise({ dur: 0.025, peak: 0.18, lowpass: 4000 });
      tone({ freq: 2400, type: "triangle", release: 0.018, peak: 0.12 });
      return;
    case "typewriter":
      // Vintage typewriter: low percussive thump (key hitting
      // platen) + a softer high-frequency tick (the type bar).
      noise({ dur: 0.06, peak: 0.28, lowpass: 800 });
      tone({ freq: 1700, type: "square", release: 0.022, peak: 0.08 });
      return;
    case "pop":
      tone({ freq: 760, type: "sine", release: 0.04, peak: 0.32 });
      return;
    case "thock":
      // Deep: a dull noise body with a sine that falls an octave.
      noise({ dur: 0.05, peak: 0.22, lowpass: 500 });
      tone({ freq: 220, slide: 110, type: "sine", release: 0.05, peak: 0.28 });
      return;
    case "clack":
      // Bright: thin noise with a hard high tick.
      noise({ dur: 0.02, peak: 0.16, lowpass: 7000, highpass: 1500 });
      tone({ freq: 3200, type: "square", release: 0.012, peak: 0.07 });
      return;
    case "pencil":
      // Scratch: high-passed noise, a touch longer, no tone at all.
      noise({ dur: 0.07, peak: 0.14, lowpass: 9000, highpass: 2500 });
      return;
    case "bubble":
      // Watery: a sine that rises quickly, like a drop.
      tone({ freq: 420, slide: 1100, type: "sine", attack: 0.002, release: 0.07, peak: 0.26 });
      return;
    case "wood":
      // Marimba-ish: two partials on a short decay.
      tone({ freq: 520, type: "sine", release: 0.09, peak: 0.26 });
      tone({ freq: 2080, type: "sine", release: 0.03, peak: 0.08 });
      return;
    case "beep":
      // Terminal: a square blip.
      tone({ freq: 1000, type: "square", attack: 0.002, release: 0.03, peak: 0.07 });
      return;
    case "hum":
      hummer = (hummer + 1) % HUM_SCALE.length;
      tone({ freq: HUM_SCALE[hummer], type: "triangle", attack: 0.004, release: 0.11, peak: 0.18 });
      return;
    default:
      return;
  }
}

export function playMistake() {
  if (haptics) { try { if (navigator.vibrate) navigator.vibrate(18); } catch {} }
  if (theme === "off" || volume <= 0 || errorSound === "off") return;
  if (errorSound === "buzz") {
    tone({ freq: 120, type: "sawtooth", attack: 0.002, release: 0.09, peak: 0.16 });
    tone({ freq: 123, type: "square", attack: 0.002, release: 0.09, peak: 0.06 });
    return;
  }
  if (errorSound === "tick") {
    tone({ freq: 1900, type: "triangle", release: 0.025, peak: 0.12 });
    return;
  }
  // "thud": a brief low-frequency tone with a soft attack. Quieter
  // than the correct-key sound so the surface does not feel punishing
  // on a streak of misses.
  tone({ freq: 180, type: "sawtooth", attack: 0.002, release: 0.05, peak: 0.18 });
}

export function playFinish() {
  if (theme === "off" || volume <= 0) return;
  // Two-note ascending chime at session-end. Lands a positive
  // beat without becoming a fanfare.
  tone({ freq: 660, type: "triangle", attack: 0.005, release: 0.1, peak: 0.32 });
  tone({ freq: 880, type: "triangle", attack: 0.005, release: 0.14, peak: 0.32, delay: 0.12 });
}

/* Timed tests: a soft double tick, scheduled on the audio clock so
   both halves land even if the main thread is busy. The caller plays
   it once, when the clock first reads the warning threshold. */
export function playTimeWarning() {
  if (theme === "off" || volume <= 0) return;
  tone({ freq: 1320, type: "sine", attack: 0.003, release: 0.06, peak: 0.2 });
  tone({ freq: 1320, type: "sine", attack: 0.003, release: 0.06, peak: 0.2, delay: 0.16 });
}

/* Settings preview: play one key of a theme without changing the
   saved preference. */
export function previewTheme(id) {
  const prev = theme;
  theme = id;
  try { playKey(); } finally { theme = prev; }
}
export function previewError(id) {
  const prevT = theme, prevE = errorSound;
  theme = theme === "off" ? "click" : theme;
  errorSound = id;
  try { playMistake(); } finally { theme = prevT; errorSound = prevE; }
}
