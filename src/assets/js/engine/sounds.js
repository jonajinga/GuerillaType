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
 * Recorded. A real keyboard, a typewriter, switches, buttons, chips, or
 * a light tap on wood, a plate or glass: a few single strokes cut from
 * free recordings and laid end to end in one small MP3 per set under
 * /assets/sounds/ (THIRD-PARTY-NOTICES.md credits each one). The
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
 * audioContext() (engine/audio-context.js) additionally refuses to create it while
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

import { liveContext, existingContext, keyOutput, setKeySoundsOn } from "./audio-context.js";
import { resolveBuild } from "../keyboards/build.js";
import { tuneOf } from "./tune.js";

/* `kind` is "synth" (made in the browser) or "recorded". A recorded
   row also names its file, the cuts in it ([start, length] in seconds,
   written by the script that cut them; see THIRD-PARTY-NOTICES.md),
   a loudness that matches the made-in-the-browser themes, the theme
   that plays while it loads, and its credit, shown under the picker. */
export const SOUND_THEMES = [
  { id: "off", name: "Off", note: "silent", kind: "off" },
  /* Release K4 (plans/keyboards.md, "Switches and sound"): the sound of
     the keyboard a person built in the workbench, made in the browser
     (keyboardKey below). Its kind is its own, so the counts of themes
     made and recorded stay what they were. */
  { id: "keyboard", name: "Your keyboard", note: "the feel and case of your build", kind: "keyboard" },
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
  /* Added 1 November 2026 (plans/options.md, section 10). */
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
  /* Added 2 November 2026 (the owner asked for more key sounds). */
  { id: "bongo", name: "Bongo", note: "a hand drum, high and low", kind: "synth" },
  { id: "clave", name: "Clave", note: "two hardwood sticks struck together", kind: "synth" },
  { id: "marbles", name: "Marbles", note: "two glass marbles meeting", kind: "synth" },
  { id: "shaker", name: "Shaker", note: "a soft rattle of seeds", kind: "synth" },
  { id: "steelpan", name: "Steel pan", note: "a steel drum at random notes", kind: "synth" },
  { id: "harpsichord", name: "Harpsichord", note: "a bright plucked string at random notes", kind: "synth" },
  { id: "sonar", name: "Sonar", note: "a soft ping with an echo", kind: "synth" },
  { id: "coin", name: "Coin", note: "a retro game coin, two notes", kind: "synth" },
  { id: "tune", name: "Tune", note: "each letter a note, so words make a tune, and a slip is a rest", kind: "synth" },
  /* Recorded sets (plans/options.md, section 10). Credits and licenses:
     THIRD-PARTY-NOTICES.md, "Recorded key sounds". */
  { id: "rec-mechanical", name: "Mechanical keyboard", note: "recorded", kind: "recorded",
    file: "/assets/sounds/mechanical-1.mp3", gain: 0.55, fallback: "clack",
    clips: [[0.05, 0.16], [0.35, 0.073], [0.65, 0.16], [0.95, 0.083], [1.25, 0.16], [1.55, 0.16]],
    credit: { by: "bluszcz", site: "OpenGameArt", title: "Mechanical keyboard sound", url: "https://opengameart.org/content/mechanical-keyboard-sound",
      license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0/", changed: true } },
  { id: "rec-office", name: "Office keyboard", note: "recorded, a slim office board", kind: "recorded",
    file: "/assets/sounds/office-1.mp3", gain: 0.55, fallback: "click",
    clips: [[0.05, 0.119], [0.35, 0.16], [0.65, 0.081], [0.95, 0.16], [1.25, 0.16], [1.55, 0.093], [1.85, 0.074], [2.15, 0.093]],
    credit: { by: "unicaegames", site: "OpenGameArt", title: "Keyboard Soundpack #1", url: "https://opengameart.org/content/keyboard-soundpack-1-typing-and-single-keystrokes",
      license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" } },
  { id: "rec-typewriter", name: "Typewriter", note: "recorded", kind: "recorded",
    file: "/assets/sounds/typewriter-1.mp3", gain: 0.5, fallback: "typewriter",
    clips: [[0.05, 0.144], [0.35, 0.143], [0.65, 0.156], [0.95, 0.16], [1.25, 0.16], [1.55, 0.16], [1.85, 0.105], [2.15, 0.16]],
    credit: { by: "Cassie-OrbitGames", site: "OpenGameArt", title: "Typewriter sounds", url: "https://opengameart.org/content/typewriter-sounds",
      license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" } },
  { id: "rec-laptop", name: "Laptop", note: "recorded, flat chiclet keys", kind: "recorded",
    file: "/assets/sounds/laptop-1.mp3", gain: 0.6, fallback: "pop",
    clips: [[0.05, 0.16], [0.35, 0.16], [0.65, 0.121], [0.95, 0.16], [1.25, 0.086], [1.55, 0.16], [1.85, 0.16], [2.15, 0.091]],
    credit: { by: "johndekale", site: "OpenGameArt", title: "typing soundeffect", url: "https://opengameart.org/content/typing-soundeffect",
      license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" } },
  /* Added 2 November 2026: Kenney's CC0 packs and one more OpenGameArt
     pack, cut and made the same loudness the same way. */
  { id: "rec-switches", name: "Switches", note: "recorded, small switches flicked", kind: "recorded",
    file: "/assets/sounds/switches-1.mp3", gain: 0.55, fallback: "clack",
    clips: [[0.05, 0.16], [0.35, 0.073], [0.65, 0.083], [0.95, 0.136], [1.25, 0.098], [1.55, 0.071], [1.85, 0.107], [2.15, 0.083]],
    credit: { by: "Kenney", site: "Kenney.nl", title: "UI Audio", url: "https://kenney.nl/assets/ui-audio",
      license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" } },
  { id: "rec-buttons", name: "Buttons", note: "recorded, small clicky buttons", kind: "recorded",
    file: "/assets/sounds/buttons-1.mp3", gain: 0.55, fallback: "click",
    clips: [[0.05, 0.043], [0.35, 0.046], [0.65, 0.04], [0.95, 0.04], [1.25, 0.045], [1.55, 0.044]],
    credit: { by: "Kenney", site: "Kenney.nl", title: "UI Audio", url: "https://kenney.nl/assets/ui-audio",
      license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" } },
  { id: "rec-clicks", name: "Clicks", note: "recorded, short dry clicks", kind: "recorded",
    file: "/assets/sounds/clicks-1.mp3", gain: 0.55, fallback: "tick",
    clips: [[0.05, 0.073], [0.35, 0.108], [0.65, 0.135], [0.95, 0.077], [1.25, 0.134], [1.55, 0.074], [1.85, 0.155], [2.15, 0.16]],
    credit: { by: "OwlishMedia", site: "OpenGameArt", title: "87 Clickety Clips", url: "https://opengameart.org/content/87-clickety-clips",
      license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" } },
  { id: "rec-chips", name: "Poker chips", note: "recorded, chips stacked and tapped", kind: "recorded",
    file: "/assets/sounds/chips-1.mp3", gain: 0.55, fallback: "marbles",
    clips: [[0.05, 0.084], [0.35, 0.094], [0.65, 0.072], [0.95, 0.088], [1.25, 0.098], [1.55, 0.121], [1.85, 0.083], [2.15, 0.103]],
    credit: { by: "Kenney", site: "Kenney.nl", title: "Casino Audio", url: "https://kenney.nl/assets/casino-audio",
      license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" } },
  { id: "rec-wood", name: "Wood knock", note: "recorded, a light knock on wood", kind: "recorded",
    file: "/assets/sounds/wood-1.mp3", gain: 0.55, fallback: "wood",
    clips: [[0.05, 0.091], [0.35, 0.09], [0.65, 0.09], [0.95, 0.091], [1.25, 0.082]],
    credit: { by: "Kenney", site: "Kenney.nl", title: "Impact Sounds", url: "https://kenney.nl/assets/impact-sounds",
      license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" } },
  { id: "rec-porcelain", name: "Porcelain", note: "recorded, a light tap on a plate", kind: "recorded",
    file: "/assets/sounds/porcelain-1.mp3", gain: 0.55, fallback: "glass",
    clips: [[0.05, 0.16], [0.35, 0.16], [0.65, 0.16], [0.95, 0.16], [1.25, 0.16]],
    credit: { by: "Kenney", site: "Kenney.nl", title: "Impact Sounds", url: "https://kenney.nl/assets/impact-sounds",
      license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" } },
  { id: "rec-glass", name: "Glass", note: "recorded, a light tap on glass", kind: "recorded",
    file: "/assets/sounds/glass-1.mp3", gain: 0.55, fallback: "glass",
    clips: [[0.05, 0.116], [0.35, 0.121], [0.65, 0.127], [0.95, 0.124], [1.25, 0.122]],
    credit: { by: "Kenney", site: "Kenney.nl", title: "Impact Sounds", url: "https://kenney.nl/assets/impact-sounds",
      license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" } },
];

const themeRow = (id) => SOUND_THEMES.find((t) => t.id === id) || null;
export const isRecorded = (id) => { const r = themeRow(id); return !!(r && r.kind === "recorded"); };

export const ERROR_SOUNDS = [
  { id: "thud", name: "Thud", note: "low and short (default)" },
  { id: "buzz", name: "Buzz", note: "a brief raspberry" },
  { id: "tick", name: "Tick", note: "a quiet high tick" },
  { id: "drop", name: "Drop", note: "a soft falling note" },
  { id: "off", name: "Off", note: "keys still sound; errors do not" },
];

let theme = "off";
let errorSound = "thud";
/* A short buzz on a mistake, where the phone supports it (the owner's
   decision of 31 October 2026, plans/app.md 38). Off unless the person
   turns it on in Settings; independent of the sound theme. */
let haptics = false;
/* The error sound on its own, with the key sounds off (Settings > Sound,
   9 November 2026). Off unless chosen: before it, the error sound needed
   a sound theme, and a profile from then keeps that. */
let errorAlone = false;
let volume = 0.5;
let hummer = 0; // running index for the "hum" theme's melody
/* Your keyboard (release K4). `release` is the quieter sound as a key
   comes up (Settings, Sound; on). `voice` is the feel and the case that
   voice has now: the feel is read with the settings, and the case, which
   comes from the keyboard on the desk, when keyboards/voice.js has loaded
   (refreshKeyboardVoice), plain plastic until then. */
let release = true;
const voice = { feel: "linear", material: "plastic", tone: "" };
/* The voices sold in the Supply Depot (release K5; keyboards/parts.js). A
   build that wears one has it in place of the feel's own voice. */
const TONE_IDS = ["deep", "quiet", "typewriter"];
const FEEL_IDS = ["linear", "tactile", "clicky"];

/* The page's one context and its key-sound stage (engine/audio-context.js,
   shared with the background sound). Made on the first play after a
   gesture; a call before one is a silent no-op. */
function live() {
  return liveContext();
}

export function setSoundPrefs(prefs) {
  if (!prefs) return;
  if (typeof prefs.theme === "string") theme = prefs.theme;
  if (typeof prefs.errorSound === "string") errorSound = prefs.errorSound;
  if (typeof prefs.volume === "number") volume = Math.max(0, Math.min(1, prefs.volume));
  if (typeof prefs.haptics === "boolean") haptics = prefs.haptics;
  if (typeof prefs.errorAlone === "boolean") errorAlone = prefs.errorAlone;
  if (typeof prefs.release === "boolean") release = prefs.release;
  if (FEEL_IDS.includes(prefs.feel)) voice.feel = prefs.feel;
  setKeySoundsOn(theme !== "off");
  if (theme === "keyboard") refreshKeyboardVoice();
  /* A recorded set starts loading the moment it is the chosen one, so
     it is usually ready by the first keystroke. Nothing is fetched for
     any other theme. */
  if (isRecorded(theme)) loadSoundSet(theme);
}

/* The sound settings in a profile's preferences, the way setSoundPrefs
   takes them: one reading for every page that makes a sound, the games
   and the race on a shared result included, so the error sound and the
   buzz follow Settings everywhere, and a volume of 0 is silence rather
   than the default.

   The Sound switch (util/sound-switch.js): with soundMuted true the key
   sounds read as Off and the error sound does not play alone, whatever
   is chosen; the choices stay in the profile for when it is on again.
   The buzz on a mistake is not a sound and stays. */
export function soundPrefsOf(prefs) {
  const p = prefs || {};
  const muted = p.soundMuted === true;
  return {
    theme: !muted && typeof p.soundTheme === "string" && p.soundTheme ? p.soundTheme : "off",
    errorSound: typeof p.errorSound === "string" && p.errorSound ? p.errorSound : "thud",
    volume: typeof p.soundVolume === "number" && Number.isFinite(p.soundVolume) ? p.soundVolume : 0.5,
    haptics: p.haptics === true,
    errorAlone: !muted && p.errorSoundAlone === true,
    release: p.soundRelease !== false,
    feel: !muted && p.soundTheme === "keyboard" ? resolveBuild(p).feel : "linear",
  };
}

export function getSoundPrefs() {
  return { theme, errorSound, volume, haptics, errorAlone, release, feel: voice.feel, material: voice.material, tone: voice.tone };
}

/* Read the feel and the case again from the active profile: after the
   workbench changes a build, or the desk changes its keyboard. The code
   that knows the desk (keyboards/voice.js) loads only when Your keyboard
   is the chosen sound, and a key before it has arrived sounds plain. */
let voiceRun = 0;
export function refreshKeyboardVoice() {
  if (theme !== "keyboard") return Promise.resolve();
  const n = ++voiceRun;
  return import("../keyboards/voice.js").then((m) => m.voiceReady().catch(() => false).then(() => m)).then((m) => {
    if (n !== voiceRun) return;
    const v = m.voiceOf();
    voice.feel = v.feel; voice.material = v.material; voice.tone = TONE_IDS.includes(v.tone) ? v.tone : ""; shape(v);
  }).catch(() => {});
}

/* Schedule one tone: oscillator -> gain envelope -> destination.
   `slide` glides the pitch to that frequency over the note, which is
   what makes a pop sound like a pop and a thock like a thock. */
function tone({ freq = 800, type = "sine", attack = 0.001, release = 0.04, peak = 0.4, slide = 0, delay = 0, lowpass = 0 }) {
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
  /* `lowpass` darkens a bright wave (a plucked string), and its
     cutoff falls over the note the way a real string's brightness does. */
  let src = osc;
  if (lowpass) {
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(lowpass, now);
    lp.frequency.exponentialRampToValueAtTime(Math.max(200, lowpass / 4), now + attack + release);
    osc.connect(lp); src = lp;
  }
  src.connect(g);
  g.connect(keyOutput(c));
  osc.start(now);
  osc.stop(now + attack + release + 0.02);
}

/* Soft band-limited noise: the body of every key sound. `highpass`
   thins it toward a scratch; `lowpass` fattens it toward a thump. */
function noise({ dur = 0.04, peak = 0.3, lowpass = 1200, highpass = 0, bandpass = 0, q = 1, delay = 0, attack = 0 }) {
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
  /* `attack` swells the noise in rather than starting it at full
     strength, which is what a shaken rattle does. */
  if (attack) {
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(peak * volume, now + attack);
  } else {
    g.gain.setValueAtTime(peak * volume, now);
  }
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  node.connect(g);
  g.connect(keyOutput(c));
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
/* A steel pan in G major pentatonic and a harpsichord in a low one. */
const STEELPAN_SCALE = [392, 440, 494, 587, 659, 784];
const HARPSICHORD_SCALE = [196, 220, 247, 294, 330, 392, 440];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

/* One keystroke of a made-in-the-browser theme. Each call is under
   about 100 ms of sound, except the rings of the chime, the kalimba,
   the steel pan and the sonar's echo, and the coin's second note. */
let tuneStep = 0;
function synthKey(id, key) {
  switch (id) {
    case "tune": {
      // A soft struck bar (engine/tune.js says which note): a letter is
      // the same note each time, and a space is low and moves the chord.
      const n = tuneOf(key, tuneStep), p = n.soft ? 0.06 : 0.15;
      if (n.low) tuneStep = (tuneStep + 1) % 4;
      tone({ freq: n.f, type: n.low ? "triangle" : "sine", attack: 0.002, release: n.low ? 0.5 : 0.34, peak: p });
      tone({ freq: n.f * 4, type: "sine", attack: 0.001, release: 0.05, peak: p * 0.2 });
      if (n.low) tone({ freq: n.f * 1.5, type: "sine", attack: 0.004, release: 0.4, peak: 0.05 });
      return;
    }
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
    case "bongo": {
      // A hand drum: a skin that drops a little in pitch as it rings,
      // high or low at random, with the slap of the palm on top.
      const f = Math.random() < 0.5 ? 240 : 340;
      noise({ dur: 0.012, peak: 0.08, lowpass: 3000 });
      tone({ freq: f * 1.15, slide: f, type: "sine", attack: 0.001, release: 0.12, peak: 0.21 });
      return;
    }
    case "clave":
      // Two hardwood sticks: one high, dry ring and the tick of contact.
      noise({ dur: 0.004, peak: 0.04, lowpass: 9000, highpass: 3000 });
      tone({ freq: 2500, type: "sine", attack: 0.001, release: 0.045, peak: 0.18 });
      return;
    case "marbles":
      // Two glass marbles: a bright click and a quieter second one as
      // they meet again, 22 ms later.
      noise({ dur: 0.004, peak: 0.05, lowpass: 12000, highpass: 5000 });
      tone({ freq: 3200, type: "sine", release: 0.012, peak: 0.12 });
      tone({ freq: 3600, type: "sine", release: 0.01, peak: 0.07, delay: 0.022 });
      return;
    case "shaker":
      // Seeds in a gourd: high noise that swells in and dies away, and
      // a softer rattle as they fall back.
      noise({ dur: 0.07, peak: 0.13, lowpass: 10000, highpass: 4000, attack: 0.02 });
      noise({ dur: 0.04, peak: 0.06, lowpass: 9000, highpass: 5000, attack: 0.01, delay: 0.06 });
      return;
    case "steelpan": {
      // A steel drum: the note with its octave and twelfth, which ring
      // on together, at random notes of one scale.
      const f = pick(STEELPAN_SCALE);
      tone({ freq: f, type: "sine", attack: 0.002, release: 0.3, peak: 0.11 });
      tone({ freq: f * 2, type: "sine", attack: 0.002, release: 0.18, peak: 0.05 });
      tone({ freq: f * 3, type: "sine", attack: 0.001, release: 0.08, peak: 0.025 });
      return;
    }
    case "harpsichord": {
      // A plucked string: a sawtooth whose brightness falls fast, with
      // its octave above, at random notes of a low scale.
      const f = pick(HARPSICHORD_SCALE);
      tone({ freq: f, type: "sawtooth", attack: 0.001, release: 0.16, peak: 0.07, lowpass: 3200 });
      tone({ freq: f * 2, type: "sawtooth", attack: 0.001, release: 0.08, peak: 0.025, lowpass: 4000 });
      return;
    }
    case "sonar":
      // A soft ping and its echo.
      tone({ freq: 1150, type: "sine", attack: 0.004, release: 0.18, peak: 0.13 });
      tone({ freq: 1150, type: "sine", attack: 0.004, release: 0.14, peak: 0.04, delay: 0.14 });
      return;
    case "coin":
      // A game coin: two square notes, a fourth apart.
      tone({ freq: 988, type: "square", attack: 0.001, release: 0.05, peak: 0.045 });
      tone({ freq: 1319, type: "square", attack: 0.001, release: 0.12, peak: 0.045, delay: 0.05 });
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
  const ctx = existingContext();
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
  g.connect(keyOutput(c));
  src.start();
}

/* ---------- Your keyboard ----------

   The sound of a keyboard a person built (release K4). It is made fresh
   in the browser with Web Audio, as the other sounds are, and it must cost
   a key nothing: every key is a few nodes scheduled on the audio clock
   from one shared buffer of noise (made once for the page), and the
   keydown handler does no more than call playKey().

   A key is two things: the sound of reaching the bottom, and a quieter one
   as it comes up.

     linear   a short, smooth burst of filtered noise on a low knock;
     tactile  a soft bump partway down, and the bottom a moment after;
     clicky   a bright click as it passes the click point, then the bottom.

   The space bar, Enter, Shift, and Backspace are bigger keys: lower, with a
   faint rattle of the stabilizer. Every key is pitched a little differently
   (the same key always the same, a hair of chance on top), so a line of text
   never sounds like one recording. The case colors all of it: wood warm and
   low, metal brighter with a short ring, acrylic bright and hollow, and
   plastic as it is. */
const CASE_VOICE = {
  plastic: { f: 1, body: 1, air: 1, ring: null, hollow: null },
  wood: { f: 0.8, body: 1.3, air: 0.55, ring: null, hollow: null },
  metal: { f: 1.2, body: 0.85, air: 1.15, ring: { freq: 2300, dur: 0.075, peak: 0.028 }, hollow: null },
  acrylic: { f: 1.12, body: 0.75, air: 1.3, ring: null, hollow: { freq: 620, dur: 0.055, peak: 0.05 } },
};
/* What else the keyboard is made of (plans/keyboards-free.md, release 7). A tall
   round cap knocks lower and fuller than a low one, a mat takes the edge off
   and warms the rest, and a large board sounds a little larger than a small
   one. Worked out once, when the build is read, and never at a key. */
const CAP_VOICE = { low: { f: 1, body: 1, air: 1 }, sculpted: { f: 0.94, body: 1.08, air: 0.97 }, round: { f: 0.86, body: 1.18, air: 0.9 } };
const SIZE_VOICE = { 60: 1.03, typewriter: 0.97, tkl: 0.98, full: 0.95 };
let made = { ...CASE_VOICE.plastic };
function shape(v) {
  const cs = CASE_VOICE[v.material] || CASE_VOICE.plastic, m = v.make || {}, cap = CAP_VOICE[m.profile] || CAP_VOICE.low, size = SIZE_VOICE[m.form] || 1;
  made = { ...cs, f: cs.f * cap.f * size, body: cs.body * cap.body * (m.mat ? 1.08 : 1), air: cs.air * cap.air * (m.mat ? 0.72 : 1), ring: cs.ring && m.mat ? { ...cs.ring, peak: cs.ring.peak * 0.6 } : cs.ring };
}
/* The numbers a build comes to, for the gate. */
export const soundOf = (v) => { const was = made; shape(v); const out = made; made = was; return out; };
const BIG_KEYS = { " ": 3, Enter: 2, "\n": 2, Shift: 2, Backspace: 2 };
/* A short pattern for each feel on a phone that vibrates, in milliseconds. */
export const FEEL_HAPTICS = { linear: [8], tactile: [10, 16, 6], clicky: [5, 14, 5] };

let noiseBuf = null, noiseFor = null;
function sharedNoise(c) {
  if (noiseBuf && noiseFor === c) return noiseBuf;
  const len = Math.floor(c.sampleRate * 0.4);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  noiseBuf = buf; noiseFor = c;
  return buf;
}
/* A burst of the shared noise through one filter. */
function burst(c, t, { type = "bandpass", freq, q = 1, dur, peak }) {
  const src = c.createBufferSource();
  src.buffer = sharedNoise(c);
  const f = c.createBiquadFilter();
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak * volume, t + 0.0015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(keyOutput(c));
  src.start(t, Math.random() * 0.3, dur + 0.01);
}
/* One short tone, falling to `slide` when it is given. */
function note(c, t, { type = "sine", freq, slide = 0, dur, peak }) {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak * volume, t + 0.001);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(keyOutput(c));
  o.start(t); o.stop(t + dur + 0.01);
}

/* How much higher or lower this key sounds: 0.95 to 1.05 by the key, and a
   hair of chance on top. */
function pitchOf(key) {
  let h = 0;
  const s = typeof key === "string" ? key : "";
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 97;
  return (s ? 0.95 + (h % 11) * 0.01 : 0.94 + Math.random() * 0.12) * (0.992 + Math.random() * 0.016);
}

/* THE SOLD VOICES (release K5). Each is made from the same shared noise and
   a few notes, as the feels are, and takes the place of the feel's voice;
   the case still colors it.

     deep        lower and heavier, with a longer body: a soft low knock that
                 rings down for a tenth of a second;
     quiet       soft and damped, little high end: a short, dull tap;
     typewriter  a sharp strike of a bar, a dry clack under it, and the space
                 bar as a heavier thunk. No bell and no carriage: Enter is
                 only a bigger clack.

   A key is four nodes at most, scheduled on the audio clock; the keydown
   handler does no more than ask for it. */
function toneDown(c, t, key, cs, big) {
  const k = cs.f * pitchOf(key);
  if (voice.tone === "deep") {
    const d = k * 0.74 * (big ? 0.78 : 1), body = cs.body * (big ? 1.3 : 1.15), air = cs.air * 0.6;
    burst(c, t, { type: "lowpass", freq: 1000 * d, dur: 0.07, peak: 0.15 * air });
    note(c, t, { freq: 150 * d, slide: 74 * d, dur: 0.11, peak: 0.15 * body });
    note(c, t + 0.003, { type: "triangle", freq: 92 * d, slide: 58 * d, dur: 0.14, peak: 0.07 * body });
    if (cs.ring) note(c, t + 0.005, { freq: cs.ring.freq * 0.8 * pitchOf(key), dur: cs.ring.dur, peak: cs.ring.peak * 0.7 });
    if (cs.hollow) note(c, t + 0.005, { freq: cs.hollow.freq * 0.8 * d, slide: cs.hollow.freq * 0.64 * d, dur: cs.hollow.dur, peak: cs.hollow.peak * 0.8 });
    return;
  }
  if (voice.tone === "quiet") {
    const q = k * (big ? 0.8 : 1);
    burst(c, t, { type: "lowpass", freq: 1250 * q, dur: 0.026, peak: 0.07 * cs.air });
    note(c, t, { freq: 175 * q, slide: 120 * q, dur: 0.032, peak: 0.05 * cs.body });
    return;
  }
  /* typewriter */
  if (key === " ") {
    const d = k * 0.7;
    burst(c, t, { type: "lowpass", freq: 650 * d, dur: 0.09, peak: 0.2 * cs.air });
    note(c, t, { freq: 88 * d, slide: 54 * d, dur: 0.12, peak: 0.2 * cs.body });
    burst(c, t + 0.002, { freq: 2400 * d, q: 1.2, dur: 0.012, peak: 0.08 * cs.air });
    return;
  }
  const s = big ? 0.8 : 1;
  burst(c, t, { freq: 3300 * k * s, q: 1.6, dur: 0.012, peak: 0.22 * cs.air });
  burst(c, t + 0.001, { freq: 1700 * k * s, q: 2, dur: 0.02, peak: 0.13 * cs.air });
  note(c, t, { type: "triangle", freq: 1350 * k * s, slide: 680 * k * s, dur: 0.022, peak: 0.06 * cs.air });
  burst(c, t + 0.014, { type: "lowpass", freq: 900 * k * s, dur: 0.036, peak: 0.12 * cs.air });
  note(c, t + 0.014, { freq: 125 * k * s, slide: 82 * k * s, dur: 0.05, peak: 0.1 * cs.body });
  if (cs.ring) note(c, t + 0.014, { freq: cs.ring.freq * pitchOf(key), dur: cs.ring.dur, peak: cs.ring.peak });
}
function toneUp(c, t, key, cs) {
  const k = cs.f * pitchOf(key);
  if (voice.tone === "deep") {
    note(c, t, { freq: 190 * k * 0.75, slide: 120 * k * 0.75, dur: 0.045, peak: 0.032 * cs.body });
  } else if (voice.tone === "quiet") {
    burst(c, t, { type: "lowpass", freq: 1800 * k, dur: 0.012, peak: 0.02 * cs.air });
  } else {
    burst(c, t, { freq: 2200 * k, q: 1.2, dur: 0.008, peak: 0.04 * cs.air });
  }
}

/* The sound of a key going down, `when` seconds on the audio clock. */
function keyDown(c, t, key) {
  const cs = made;
  const big = BIG_KEYS[key] || 0;
  if (voice.tone) { toneDown(c, t, key, cs, big); return; }
  const k = cs.f * pitchOf(key) * (big ? 0.62 : 1);
  const body = cs.body * (big ? 1.35 : 1), air = cs.air * (big ? 0.8 : 1);
  let bottom = t;
  if (voice.feel === "clicky") {
    burst(c, t, { freq: 3600 * k, q: 1.4, dur: 0.014, peak: 0.2 * air });
    note(c, t, { type: "triangle", freq: 2900 * k, dur: 0.012, peak: 0.08 * air });
    bottom = t + 0.02;
    burst(c, bottom, { type: "lowpass", freq: 2200 * k, dur: 0.032, peak: 0.1 * air });
    note(c, bottom, { freq: 210 * k, slide: 130 * k, dur: 0.045, peak: 0.1 * body });
  } else if (voice.feel === "tactile") {
    note(c, t, { freq: 300 * k, slide: 200 * k, dur: 0.026, peak: 0.07 * body });
    bottom = t + 0.024;
    burst(c, bottom, { type: "lowpass", freq: 1500 * k, dur: 0.05, peak: 0.16 * air });
    note(c, bottom, { freq: 165 * k, slide: 100 * k, dur: 0.06, peak: 0.14 * body });
  } else {
    burst(c, t, { freq: 1900 * k, q: 0.8, dur: 0.04, peak: 0.17 * air });
    note(c, t, { freq: 200 * k, slide: 120 * k, dur: 0.05, peak: 0.11 * body });
  }
  if (cs.ring) note(c, bottom, { freq: cs.ring.freq * pitchOf(key), dur: cs.ring.dur, peak: cs.ring.peak });
  if (cs.hollow) note(c, bottom, { freq: cs.hollow.freq * k, slide: cs.hollow.freq * k * 0.8, dur: cs.hollow.dur, peak: cs.hollow.peak });
  /* the stabilizer's faint rattle on the big keys */
  for (let i = 0; i < big; i++) burst(c, bottom + 0.012 + i * 0.014, { freq: 5200 * cs.f, q: 2, dur: 0.008, peak: 0.028 * cs.air });
}

/* The quieter sound as it comes up. */
function keyUp(c, t, key) {
  const cs = made;
  if (voice.tone) { toneUp(c, t, key, cs); return; }
  const big = BIG_KEYS[key] ? 0.62 : 1;
  const k = cs.f * pitchOf(key) * big;
  burst(c, t, { freq: (voice.feel === "clicky" ? 3200 : 2600) * k, q: 1, dur: voice.feel === "clicky" ? 0.012 : 0.02, peak: (voice.feel === "clicky" ? 0.07 : 0.05) * cs.air });
  note(c, t, { freq: 250 * k, slide: 170 * k, dur: 0.03, peak: 0.03 * cs.body });
}

/* A key, as Your keyboard hears it. `key` is the letter, " ", "Enter",
   "Shift" or "Backspace" where the caller knows it. */
function keyboardKey(key) {
  if (haptics) { try { if (navigator.vibrate) navigator.vibrate(FEEL_HAPTICS[voice.feel] || FEEL_HAPTICS.linear); } catch {} }
  if (volume <= 0) return;
  const c = live();
  if (c) keyDown(c, c.currentTime + 0.001, key);
}

/* Whether keys come up with a sound now: Your keyboard is the sound, the
   switch is on and the volume is up. A page that listens for keys coming
   up asks first, so it listens for nothing otherwise. */
export const releaseSoundOn = () => theme === "keyboard" && release && volume > 0;
export const keyboardSoundOn = () => theme === "keyboard";
/* The workbench's line to type on (pages/keyboard-page.js): the build being
   made, heard when Sound is on at all (a sound is chosen and not muted),
   whichever key sound is chosen, since the person is making that
   keyboard. `v` is { feel, material, tone }; `up` is a key coming up. */
export function previewKeyboardKey(key, v, up) {
  if (theme === "off" || volume <= 0 || (up && !release)) return;
  const c = live();
  if (!c) return;
  const had = { feel: voice.feel, material: voice.material, tone: voice.tone }, wasMade = made;
  voice.feel = FEEL_IDS.includes(v.feel) ? v.feel : "linear";
  voice.material = CASE_VOICE[v.material] ? v.material : "plastic";
  voice.tone = TONE_IDS.includes(v.tone) ? v.tone : "";
  shape(v);
  try {
    if (up) keyUp(c, c.currentTime + 0.001, key);
    else { keyDown(c, c.currentTime + 0.001, key); if (haptics) { try { if (navigator.vibrate) navigator.vibrate(FEEL_HAPTICS[voice.feel]); } catch {} } }
  } finally { voice.feel = had.feel; voice.material = had.material; voice.tone = had.tone; made = wasMade; }
}
/* The carriage's bell (release K8; keyboards/alive.js): a soft ding when a
   carriage returns, made fresh in the browser. Silent when key sounds are off
   or the volume is 0, so it follows Sound as every key sound does. */
export function playBell() {
  if (theme === "off" || volume <= 0) return;
  tone({ freq: 1568, type: "sine", attack: 0.002, release: 0.9, peak: 0.1 });
  tone({ freq: 2349, type: "sine", attack: 0.002, release: 0.5, peak: 0.04 });
  tone({ freq: 3136, type: "sine", attack: 0.002, release: 0.25, peak: 0.015 });
}
export function playRelease(key) {
  if (!releaseSoundOn()) return;
  const c = live();
  if (c) keyUp(c, c.currentTime + 0.001, key);
}

/* Per-theme keystroke. `key` is the key, for the voice that plays by key. */
export function playKey(key) {
  if (theme === "off") return;
  if (theme === "keyboard") { keyboardKey(key); return; }
  if (volume <= 0) return;
  const row = themeRow(theme);
  if (row && row.kind === "recorded") { playRecorded(row); return; }
  synthKey(theme, key);
}

export function playMistake() {
  if (haptics) { try { if (navigator.vibrate) navigator.vibrate(18); } catch {} }
  if (volume <= 0 || errorSound === "off" || (theme === "off" && !errorAlone)) return;
  /* In the tune a slip is a rest, not a wrong note. */
  if (theme === "tune" && !errorAlone) return;
  if (errorSound === "drop") {
    tone({ freq: 520, type: "sine", attack: 0.003, release: 0.12, peak: 0.2, slide: 260 });
    return;
  }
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

/* Finished words, Firecracker (engine/word-effects.js): a faint, short
   crack as a word pops, a snap of bright noise and a click under it.
   It follows the key sounds: silent while they are off, and at the
   same volume. `soft` (0 to 1) makes it fainter still, for a letter. */
export function playCrack(soft = 1) {
  if (theme === "off" || volume <= 0) return;
  const s = Math.max(0, Math.min(1, soft));
  noise({ dur: 0.03, peak: 0.14 * s, bandpass: 3200, q: 0.8, highpass: 1400 });
  tone({ freq: 1500, type: "triangle", attack: 0.001, release: 0.018, peak: 0.05 * s, slide: 700 });
}
/* Finished words, Stamp: a soft thump as a word lands, a low knock and
   a short dull body, `delay` seconds from now. The same rules as the
   crack. */
export function playThump(soft = 1, delay = 0) {
  if (theme === "off" || volume <= 0) return;
  const s = Math.max(0, Math.min(1, soft));
  tone({ freq: 150, type: "sine", attack: 0.002, release: 0.06, peak: 0.16 * s, slide: 90, delay });
  noise({ dur: 0.035, peak: 0.08 * s, lowpass: 700, delay });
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
  try { playKey("e"); } finally { theme = prev; }
}
export function previewError(id) {
  const prevT = theme, prevE = errorSound;
  theme = theme === "off" || theme === "tune" ? "click" : theme;
  errorSound = id;
  try { playMistake(); } finally { theme = prevT; errorSound = prevE; }
}
