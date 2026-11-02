/* Sound feedback -- Web Audio API.
 *
 * Two kinds of keystroke sound, both chosen in Settings from
 * SOUND_THEMES below (the picker is generated from it):
 *
 * Made in the browser. A few oscillators and a burst of filtered noise
 * shaped by a gain envelope, written for this site. Nothing is
 * downloaded and a keystroke costs a handful of scheduled nodes (well
 * under a millisecond; the nodes free themselves when they stop).
 *
 * Recorded. A real keyboard or typewriter, a few single keystrokes cut
 * from free recordings and laid end to end in one small MP3 per set
 * under /assets/sounds/ (THIRD-PARTY-NOTICES.md credits each one). The
 * file is fetched only when a profile has that set chosen, the first
 * time setSoundPrefs() names it, and decoded off the live context
 * (an OfflineAudioContext) so no gesture is needed for that. Each key
 * plays one of the cuts at random, never the same one twice in a row,
 * at a slightly different speed so a run does not sound like a loop.
 * Until the file has arrived, or if it never does (offline before it
 * was ever fetched), the set's `fallback` theme plays instead, and
 * soundSetStatus() says which, so Settings can tell the person.
 *
 * MP3 because every browser decodes it. An MP3 encoder puts a few
 * milliseconds of silence in front of the audio, and not every decoder
 * takes it out, so each cut is found by looking for its first loud
 * sample near where the table says it starts, not by trusting the
 * table to the sample.
 *
 * Three error sounds, so a wrong key can be a thud, a short buzz, or
 * nothing while the keys still click. A time warning for timed tests:
 * a soft double tick when a few seconds remain, played at most once
 * per run by the caller. Volume is one number for all of them.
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

/* `kind` is "synth" (made in the browser) or "recorded". A recorded
   row also names its file, the cuts in it ([start, length] in seconds,
   written by the script that cut them; see THIRD-PARTY-NOTICES.md),
   a loudness that matches the made-in-the-browser themes, the theme
   that plays while it loads, and its credit, shown under the picker. */
export const SOUND_THEMES = [
  { id: "off", name: "Off", note: "silent", kind: "off" },
  { id: "click", name: "Click", note: "soft mechanical", kind: "synth" },
  { id: "typewriter", name: "Typewriter", note: "vintage", kind: "synth" },
  { id: "pop", name: "Pop", note: "quick percussive", kind: "synth" },
  { id: "thock", name: "Thock", note: "deep, lubed-switch", kind: "synth" },
  { id: "clack", name: "Clack", note: "bright, clicky switch", kind: "synth" },
  { id: "pencil", name: "Pencil", note: "paper scratch", kind: "synth" },
  { id: "bubble", name: "Bubble", note: "round, watery", kind: "synth" },
  { id: "wood", name: "Wood", note: "soft marimba tap", kind: "synth" },
  { id: "beep", name: "Beep", note: "retro terminal", kind: "synth" },
  { id: "hum", name: "Hum", note: "pitched, each key a note", kind: "synth" },
  /* Added 1 November 2026 (plans/parity.md, section 10). */
  { id: "spring", name: "Spring", note: "old buckling-spring board, with a ping", kind: "synth" },
  { id: "glass", name: "Glass", note: "a light tap on a glass", kind: "synth" },
  { id: "chime", name: "Chime", note: "small bells at random notes", kind: "synth" },
  { id: "kalimba", name: "Kalimba", note: "plucked tines at random notes", kind: "synth" },
  { id: "chip", name: "Chip", note: "8-bit blips", kind: "synth" },
  { id: "laser", name: "Laser", note: "retro game zap", kind: "synth" },
  { id: "tick", name: "Tick", note: "a clock's tick, very short", kind: "synth" },
  { id: "rain", name: "Rain", note: "drops on a window", kind: "synth" },
  { id: "felt", name: "Felt", note: "very soft, for a quiet room", kind: "synth" },
  { id: "rim", name: "Rim", note: "a drum's rim shot", kind: "synth" },
  /* Recorded sets (plans/parity.md, section 10). Credits and licenses:
     THIRD-PARTY-NOTICES.md, "Recorded key sounds". */
  { id: "rec-mechanical", name: "Mechanical keyboard", note: "recorded", kind: "recorded",
    file: "/assets/sounds/mechanical-1.mp3", gain: 0.55, fallback: "clack",
    clips: [[0.05, 0.16], [0.35, 0.073], [0.65, 0.16], [0.95, 0.083], [1.25, 0.16], [1.55, 0.16]],
    credit: { by: "bluszcz", title: "Mechanical keyboard sound", url: "https://opengameart.org/content/mechanical-keyboard-sound",
      license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0/", changed: true } },
  { id: "rec-office", name: "Office keyboard", note: "recorded, a slim Cherry board", kind: "recorded",
    file: "/assets/sounds/office-1.mp3", gain: 0.55, fallback: "click",
    clips: [[0.05, 0.119], [0.35, 0.16], [0.65, 0.081], [0.95, 0.16], [1.25, 0.16], [1.55, 0.093], [1.85, 0.074], [2.15, 0.093]],
    credit: { by: "unicaegames", title: "Keyboard Soundpack #1", url: "https://opengameart.org/content/keyboard-soundpack-1-typing-and-single-keystrokes",
      license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" } },
  { id: "rec-typewriter", name: "Typewriter", note: "recorded", kind: "recorded",
    file: "/assets/sounds/typewriter-1.mp3", gain: 0.5, fallback: "typewriter",
    clips: [[0.05, 0.144], [0.35, 0.143], [0.65, 0.156], [0.95, 0.16], [1.25, 0.16], [1.55, 0.16], [1.85, 0.105], [2.15, 0.16]],
    credit: { by: "Cassie-OrbitGames", title: "Typewriter sounds", url: "https://opengameart.org/content/typewriter-sounds",
      license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" } },
  { id: "rec-laptop", name: "Laptop", note: "recorded, flat chiclet keys", kind: "recorded",
    file: "/assets/sounds/laptop-1.mp3", gain: 0.6, fallback: "pop",
    clips: [[0.05, 0.16], [0.35, 0.16], [0.65, 0.121], [0.95, 0.16], [1.25, 0.086], [1.55, 0.16], [1.85, 0.16], [2.15, 0.091]],
    credit: { by: "johndekale", title: "typing soundeffect", url: "https://opengameart.org/content/typing-soundeffect",
      license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" } },
];

const themeRow = (id) => SOUND_THEMES.find((t) => t.id === id) || null;
export const isRecorded = (id) => { const r = themeRow(id); return !!(r && r.kind === "recorded"); };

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
  /* A recorded set starts loading the moment it is the chosen one, so
     it is usually ready by the first keystroke. Nothing is fetched for
     any other theme. */
  if (isRecorded(theme)) loadSoundSet(theme);
}

/* The sound settings in a profile's preferences, the way setSoundPrefs
   takes them: one reading for every page that makes a sound, the games
   and the race on a shared result included, so the error sound and the
   buzz follow Settings everywhere, and a volume of 0 is silence rather
   than the default. */
export function soundPrefsOf(prefs) {
  const p = prefs || {};
  return {
    theme: typeof p.soundTheme === "string" && p.soundTheme ? p.soundTheme : "off",
    errorSound: typeof p.errorSound === "string" && p.errorSound ? p.errorSound : "thud",
    volume: typeof p.soundVolume === "number" && Number.isFinite(p.soundVolume) ? p.soundVolume : 0.5,
    haptics: p.haptics === true,
  };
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
function noise({ dur = 0.04, peak = 0.3, lowpass = 1200, highpass = 0, bandpass = 0, q = 1, delay = 0 }) {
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
  /* `bandpass` keeps only a narrow band of the noise around that
     frequency (`q` sets how narrow), which is what a drop on a window
     or a rim shot has and a plain thump does not. */
  const lp = c.createBiquadFilter();
  lp.type = bandpass ? "bandpass" : "lowpass";
  lp.frequency.value = bandpass || lowpass;
  if (bandpass) lp.Q.value = q;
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

/* Notes for the two themes that pick a pitch at random: a chime in
   a high pentatonic scale, a kalimba in a low one, so neither ever
   lands on a sour note. */
const CHIME_SCALE = [1047, 1175, 1319, 1568, 1760, 2093];
const KALIMBA_SCALE = [262, 294, 330, 392, 440, 523, 587];
const CHIP_SCALE = [523, 659, 784, 1047, 1319];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

/* One keystroke of a made-in-the-browser theme. Each call is under
   about 100 ms of sound, except the chime's ring. */
function synthKey(id) {
  switch (id) {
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
    case "spring":
      // A buckling spring: a broad noisy snap, then the spring itself
      // ringing at two pitches that do not belong to one note.
      noise({ dur: 0.03, peak: 0.2, lowpass: 5000, highpass: 600 });
      tone({ freq: 1850, type: "sine", release: 0.07, peak: 0.06 });
      tone({ freq: 2930, type: "sine", release: 0.05, peak: 0.04 });
      return;
    case "glass":
      // A tap on a glass: a high, clean ring with a fainter overtone
      // far above it and the faintest tick of the tap.
      noise({ dur: 0.008, peak: 0.05, lowpass: 12000, highpass: 6000 });
      tone({ freq: 2637, type: "sine", attack: 0.001, release: 0.14, peak: 0.12 });
      tone({ freq: 6210, type: "sine", attack: 0.001, release: 0.06, peak: 0.04 });
      return;
    case "chime": {
      // A small bell: the note and a partial 2.76 times above it,
      // which is the ratio that makes metal sound like metal.
      const f = pick(CHIME_SCALE);
      tone({ freq: f, type: "sine", attack: 0.002, release: 0.3, peak: 0.1 });
      tone({ freq: f * 2.76, type: "sine", attack: 0.001, release: 0.1, peak: 0.03 });
      return;
    }
    case "kalimba": {
      // A plucked tine: a soft low note, a bright overtone gone almost
      // at once, and the click of the thumb.
      const f = pick(KALIMBA_SCALE);
      noise({ dur: 0.006, peak: 0.06, lowpass: 2500 });
      tone({ freq: f, type: "triangle", attack: 0.002, release: 0.2, peak: 0.17 });
      tone({ freq: f * 6, type: "sine", attack: 0.001, release: 0.015, peak: 0.05 });
      return;
    }
    case "chip":
      // A game console's square-wave blip at one of five notes.
      tone({ freq: pick(CHIP_SCALE), type: "square", attack: 0.001, release: 0.045, peak: 0.05 });
      return;
    case "laser":
      // A sawtooth falling fast through three octaves.
      tone({ freq: 1600, slide: 220, type: "sawtooth", attack: 0.001, release: 0.07, peak: 0.05 });
      return;
    case "tick":
      // A clock: very short and very high, almost no body.
      noise({ dur: 0.01, peak: 0.08, lowpass: 12000, highpass: 4500 });
      tone({ freq: 3800, type: "triangle", release: 0.006, peak: 0.15 });
      return;
    case "rain":
      // A drop on a window: a narrow band of noise at a random pitch,
      // and a tiny falling tone for the drop.
      noise({ dur: 0.035, peak: 0.4, bandpass: 2500 + Math.random() * 3500, q: 8 });
      tone({ freq: 1500 + Math.random() * 600, slide: 900, type: "sine", release: 0.025, peak: 0.04 });
      return;
    case "felt":
      // A key under a felt pad: low, short and quiet.
      noise({ dur: 0.045, peak: 0.2, lowpass: 300 });
      tone({ freq: 130, slide: 90, type: "sine", release: 0.04, peak: 0.1 });
      return;
    case "rim":
      // A rim shot: a band of noise for the stick on the rim, a hollow
      // middle tone for the shell, and a hard edge on top.
      noise({ dur: 0.04, peak: 0.3, bandpass: 1800, q: 3 });
      tone({ freq: 480, type: "triangle", release: 0.03, peak: 0.12 });
      tone({ freq: 1650, type: "square", release: 0.01, peak: 0.03 });
      return;
    default:
      return;
  }
}

/* ---------- recorded sets ---------- */

/* id -> { state: "loading" | "ready" | "failed", clips, last, promise } */
const banks = new Map();

/* The context that decodes: the live one if it exists, otherwise an
   offline one, which needs no gesture and makes no sound. */
function decoder() {
  if (ctx) return ctx;
  const Off = typeof window !== "undefined" ? (window.OfflineAudioContext || window.webkitOfflineAudioContext) : null;
  if (!Off) return null;
  try { return new Off(1, 1, 44100); } catch { return null; }
}
function decode(c, data) {
  return new Promise((resolve, reject) => {
    // Old Safari only takes the callbacks; everything else returns a promise too.
    const p = c.decodeAudioData(data, resolve, reject);
    if (p && typeof p.then === "function") p.then(resolve, reject);
  });
}

/* Cut the decoded file into one buffer per keystroke. Each cut starts
   at its first sample louder than a tenth of its own peak, looked for
   from a little before the table's start to a little after it, which
   absorbs whatever silence the decoder left at the front. */
function cutClips(c, audio, table) {
  const sr = audio.sampleRate;
  const data = audio.getChannelData(0);
  const out = [];
  for (const [at, dur] of table) {
    const from = Math.max(0, Math.floor((at - 0.02) * sr));
    const to = Math.min(data.length, Math.floor((at + 0.08) * sr));
    let peak = 0;
    for (let i = from; i < to; i++) peak = Math.max(peak, Math.abs(data[i]));
    if (!peak) continue;
    let onset = from;
    while (onset < to && Math.abs(data[onset]) < peak * 0.1) onset++;
    const start = Math.max(from, onset - Math.floor(0.002 * sr));
    const length = Math.min(data.length - start, Math.floor(dur * sr));
    if (length <= 0) continue;
    const buf = c.createBuffer(1, length, sr);
    buf.getChannelData(0).set(data.subarray(start, start + length));
    out.push(buf);
  }
  return out;
}

/* Fetch and decode a recorded set; later calls get the same promise.
   A set that failed is tried again when it is asked for again here
   (each page load, and each time it is chosen in Settings), but never
   by a keystroke, so typing offline does not fire a request per key.
   Resolves to the set's state and never rejects. */
export function loadSoundSet(id) {
  const row = themeRow(id);
  if (!row || row.kind !== "recorded") return Promise.resolve("synth");
  const had = banks.get(id);
  if (had && had.state !== "failed") return had.promise;
  const bank = { state: "loading", clips: null, last: -1, promise: null, error: null };
  banks.set(id, bank);
  bank.promise = (async () => {
    try {
      const c = decoder();
      if (!c) throw new Error("This browser cannot play recorded sounds.");
      const res = await fetch(row.file);
      if (!res.ok) throw new Error(`The sound file answered ${res.status}.`);
      const clips = cutClips(c, await decode(c, await res.arrayBuffer()), row.clips);
      if (!clips.length) throw new Error("The sound file held no keystrokes.");
      bank.clips = clips;
      bank.state = "ready";
    } catch (e) {
      bank.state = "failed";
      bank.error = String((e && e.message) || e);
    }
    return bank.state;
  })();
  return bank.promise;
}

/* Where a theme stands: "synth" for one made in the browser, and for
   a recorded set "idle" (never asked for), "loading", "ready" or
   "failed", with the theme that plays in its place until it is ready. */
export function soundSetStatus(id) {
  const row = themeRow(id);
  if (!row || row.kind !== "recorded") return { state: "synth", fallback: null, error: null };
  const bank = banks.get(id);
  return { state: bank ? bank.state : "idle", fallback: row.fallback, error: bank ? bank.error : null };
}

function playRecorded(row) {
  const bank = banks.get(row.id);
  if (!bank || bank.state !== "ready") {
    if (!bank) loadSoundSet(row.id);
    synthKey(row.fallback);
    return;
  }
  const c = live();
  if (!c) return;
  const n = bank.clips.length;
  let i = Math.floor(Math.random() * n);
  if (n > 1 && i === bank.last) i = (i + 1) % n;
  bank.last = i;
  const src = c.createBufferSource();
  src.buffer = bank.clips[i];
  src.playbackRate.value = 0.96 + Math.random() * 0.08;
  const g = c.createGain();
  g.gain.value = (row.gain || 0.5) * volume;
  src.connect(g);
  g.connect(c.destination);
  src.start();
}

/* Per-theme keystroke. */
export function playKey() {
  if (theme === "off" || volume <= 0) return;
  const row = themeRow(theme);
  if (row && row.kind === "recorded") { playRecorded(row); return; }
  synthKey(theme);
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
