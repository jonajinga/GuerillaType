/* The games' sounds (plans/games.md, section 8). Every sound is made in
   the browser as it plays: nothing is recorded and nothing downloads.

   HOW A GAME USES IT. The shell owns one player and gives it to each
   game as api.sound:

     api.sound("destroy")                  one of the shared fifteen
     api.sound("hit", { combo: 4 })        rises with the combo, to 12
     api.sound("shot", { pan: -0.5 })      from the left; 1 is the right
     api.sound("launch", { soft: 0.5 })    at half its strength

   The shell itself plays wrong, countdown, go, pause, resume, win, lose
   and best, so a game never does. A game plays what only it knows: shot,
   hit, destroy, destroyBig (a long word), life, wave, power.

   A game with sounds of its own names them on its module, and calls them
   the same way:

     sounds: {
       launch: { ms: 380, make: (v) => {
         v.tone({ from: 220, to: 900, ms: 300, peak: 0.3 });
         v.noise({ band: 1800, ms: 360, peak: 0.12 });
       } },
     }

   `ms` is the longest the sound may last: under 400, or `long: true` for
   an ending or a rare event. `v.tone` and `v.noise` are the two voices
   below; `at` starts one later, in ms. Peaks are out of 1. The gate
   (npm run game-sounds) renders every sound of every game and holds it to
   its length and its loudness, so a new sound needs no check of its own.

   WHEN NOTHING PLAYS. While GAME_SOUNDS (games/sounds-on.js) is false,
   ever. After that, game sounds are on unless Settings, Sound says
   otherwise (preferences.gameSounds), have a volume of their own
   (gameSoundVolume), and obey Mute all sounds. Nothing plays before the
   first key a person types in a round. A game calls api.sound without
   asking: the player keeps quiet by itself. */

import { GAME_SOUNDS } from "./sounds-on.js";
import { liveContext, existingContext } from "../engine/audio-context.js";

export const GAME_VOLUME = 0.3;
export const MAX_VOICES = 12;
export const LONGEST_MS = 400;
/* A hit rises a semitone with each word of a combo, to an octave. */
export const COMBO_MOST = 12;

const note = (semitones) => Math.pow(2, semitones / 12);

/* The shared fifteen. A wrong key is a soft low tick, never a buzzer. */
export const SHARED = {
  shot: { ms: 110, make: (v) => { v.tone({ from: 880, to: 420, ms: 90, peak: 0.22, wave: "triangle" }); } },
  hit: { ms: 130, make: (v) => { v.tone({ from: 520, to: 560, ms: 110, peak: 0.3, wave: "triangle" }); v.noise({ band: 2400, ms: 30, peak: 0.12 }); } },
  destroy: { ms: 260, make: (v) => { v.noise({ low: 1800, ms: 220, peak: 0.34 }); v.tone({ from: 300, to: 120, ms: 200, peak: 0.26 }); } },
  destroyBig: { ms: 390, make: (v) => { v.noise({ low: 1000, ms: 360, peak: 0.42 }); v.tone({ from: 190, to: 62, ms: 340, peak: 0.36 }); } },
  wrong: { ms: 90, make: (v) => { v.tone({ from: 210, to: 170, ms: 70, peak: 0.26 }); v.noise({ low: 700, ms: 30, peak: 0.1 }); } },
  life: { ms: 390, make: (v) => { v.tone({ from: 392, to: 370, ms: 170, peak: 0.28, wave: "triangle" }); v.tone({ from: 277, to: 233, ms: 220, peak: 0.3, wave: "triangle", at: 150 }); } },
  wave: { ms: 380, make: (v) => { v.tone({ from: 392, ms: 160, peak: 0.24 }); v.tone({ from: 587, ms: 240, peak: 0.24, at: 120 }); } },
  power: { ms: 360, make: (v) => { [0, 4, 7].forEach((s, i) => v.tone({ from: 660 * note(s), ms: 160, peak: 0.2, at: i * 70 })); } },
  countdown: { ms: 110, make: (v) => { v.tone({ from: 440, ms: 90, peak: 0.2 }); } },
  go: { ms: 240, make: (v) => { v.tone({ from: 880, ms: 220, peak: 0.24 }); } },
  pause: { ms: 200, make: (v) => { v.tone({ from: 494, ms: 90, peak: 0.18 }); v.tone({ from: 370, ms: 110, peak: 0.18, at: 80 }); } },
  resume: { ms: 200, make: (v) => { v.tone({ from: 370, ms: 90, peak: 0.18 }); v.tone({ from: 494, ms: 110, peak: 0.18, at: 80 }); } },
  win: { ms: 900, long: true, make: (v) => { [0, 4, 7, 12].forEach((s, i) => v.tone({ from: 523 * note(s), ms: i === 3 ? 480 : 200, peak: 0.24, wave: "triangle", at: i * 130 })); } },
  lose: { ms: 800, long: true, make: (v) => { [0, -3, -7].forEach((s, i) => v.tone({ from: 392 * note(s), ms: i === 2 ? 420 : 220, peak: 0.24, wave: "triangle", at: i * 180 })); } },
  best: { ms: 1200, long: true, make: (v) => { [0, 4, 7, 12, 16].forEach((s, i) => v.tone({ from: 523 * note(s), ms: i === 4 ? 620 : 220, peak: 0.22, wave: "triangle", at: i * 110 })); v.noise({ band: 5200, ms: 500, peak: 0.06, at: 440 }); } },
};

/* The two voices, into `out` from the time `t0`. `scale` is the sound's
   strength and `pitch` its shift. */
function voices(c, out, t0, scale, pitch) {
  const env = (t, ms, peak) => {
    const g = c.createGain();
    const end = t + ms / 1000;
    /* Quiet until `t`: a source may begin a sample before the envelope does,
       and at a gain's own full loudness that one sample is a click. */
    g.gain.value = 0.0001;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * scale), t + Math.min(0.004, ms / 4000));
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    g.connect(out);
    return g;
  };
  return {
    tone({ from, to = from, ms, peak = 0.3, wave = "sine", at = 0 }) {
      const t = t0 + at / 1000, end = t + ms / 1000;
      const o = c.createOscillator();
      o.type = wave;
      o.frequency.setValueAtTime(from * pitch, t);
      if (to !== from) o.frequency.exponentialRampToValueAtTime(Math.max(20, to * pitch), end);
      o.connect(env(t, ms, peak));
      o.start(t); o.stop(end);
    },
    noise({ ms, peak = 0.3, low = 0, band = 0, at = 0 }) {
      const t = t0 + at / 1000;
      const n = c.createBufferSource();
      const buf = c.createBuffer(1, Math.max(1, Math.ceil((c.sampleRate * ms) / 1000)), c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      n.buffer = buf;
      const f = c.createBiquadFilter();
      f.type = band ? "bandpass" : "lowpass";
      f.frequency.value = (band || low || 1200) * pitch;
      n.connect(f); f.connect(env(t, ms, peak));
      n.start(t);
    },
  };
}

/* One sound into a context, live or offline (the gate's). */
export function render(c, out, spec, { combo = 0, soft = 1, shift = 0, at = c.currentTime } = {}) {
  spec.make(voices(c, out, at, Math.max(0, Math.min(1, soft)), note(Math.min(COMBO_MOST, Math.max(0, combo)) + shift)));
}

/* The settings, read as the key sounds' are (engine/sounds.js). */
export function gameSoundPrefs(prefs) {
  const p = prefs || {};
  const v = p.gameSoundVolume;
  return {
    on: GAME_SOUNDS && p.gameSounds !== false && p.soundMuted !== true,
    volume: typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : GAME_VOLUME,
  };
}

/* The shell's player. `own` is the game's own sounds. */
export function gamePlayer(own = {}, prefs = {}) {
  const table = { ...SHARED, ...own };
  let { on, volume } = gameSoundPrefs(prefs);
  let typed = false;
  let bus = null, level = null;
  let ends = [];               // when each voice now sounding will be done
  const stats = { played: 0, dropped: 0, last: "" };
  function output(c) {
    if (bus && bus.context === c) return bus;
    bus = c.createGain();
    level = c.createGain();
    level.gain.value = volume;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -12; lim.knee.value = 6; lim.ratio.value = 12;
    lim.attack.value = 0.002; lim.release.value = 0.12;
    bus.connect(lim); lim.connect(level); level.connect(c.destination);
    return bus;
  }
  function play(id, { combo = 0, soft = 1, pan = 0, shift = null } = {}) {
    const spec = table[id];
    if (!spec || !on || volume <= 0 || !typed) return false;
    const c = liveContext();
    if (!c) return false;
    const now = c.currentTime;
    ends = ends.filter((t) => t > now);
    if (ends.length >= MAX_VOICES) { stats.dropped++; return false; }
    ends.push(now + spec.ms / 1000);
    let out = output(c);
    if (pan && c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      p.connect(out);
      out = p;
    }
    /* Up to a third of a semitone either way, so a run of one sound does
       not rattle. A sound that is a note of the music (`shift`, in
       semitones) is played as it is. */
    render(c, out, spec, { combo, soft, shift: shift ?? (Math.random() - 0.5) * 0.66, at: now });
    stats.played++; stats.last = id;
    return true;
  }
  /* The context and the way out, where sounds are on; not a sound. */
  function open() {
    const c = on && volume > 0 ? liveContext() : null;
    if (c) output(c);
  }
  return {
    play,
    /* The first key typed in a round: from here on, sounds play. A
       phone may have put the context to sleep since the start: the key
       wakes it, and waits for nothing. */
    key() { if (!typed) { typed = true; open(); } },
    /* Called at the press that starts a round. Making the context is
       slow, so it is made here, in silence, and not under the first key:
       after the next frame, so the press shows at once, and still soon
       enough for a phone to count it as the press's own. */
    ready() { requestAnimationFrame(() => setTimeout(open, 0)); },
    set(prefsNow) {
      ({ on, volume } = gameSoundPrefs(prefsNow));
      if (level) level.gain.value = on ? volume : 0;
    },
    get on() { return on && volume > 0; },
    /* For a game that makes sounds as its picture goes (Fireworks): where
       they go, under the same switch and volume; null while none may play.
       `ahead`: before the first key, to make ready what will be needed, in
       the context that ready() opened; nothing may sound in it yet.
       "make", for a game that asks once as its round starts, makes the
       context if ready() has not come to it. */
    bus(ahead = false) { const c = !on || volume <= 0 ? null : typed || ahead === "make" ? liveContext() : ahead ? existingContext() : null; return c ? { c, out: output(c) } : null; },
    stats,
  };
}
