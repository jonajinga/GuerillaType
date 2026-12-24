/* The trial's sound player. It reads the specs in crew-sounds.js with the
   same meaning as the site's renderer: peaks out of 1, times in ms, a
   4 ms attack and an exponential fall to the end of each voice. Nothing
   plays, and no audio context is made, before the first key. */

import { CREW_SOUNDS } from "./crew-sounds.js";

export const MAX_VOICES = 12;
export const COMBO_MOST = 12;

/* The two typing ticks: a small wooden tap, and a soft low one. */
export const TICKS = {
  key: { ms: 40, make: (v) => { v.tone({ from: 760, to: 520, ms: 30, peak: 0.11, wave: "triangle" }); v.noise({ band: 2600, ms: 12, peak: 0.07 }); } },
  wrong: { ms: 90, make: (v) => { v.tone({ from: 196, to: 160, ms: 80, peak: 0.22 }); v.noise({ low: 600, ms: 30, peak: 0.08 }); } },
};

const note = (semitones) => Math.pow(2, semitones / 12);
const clamp = (x, low, high) => Math.max(low, Math.min(high, x));

function voices(c, out, t0, scale, pitch) {
  const env = (t, ms, peak) => {
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * scale), t + Math.min(0.004, ms / 4000));
    g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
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
      o.start(t);
      o.stop(end);
    },
    noise({ ms, peak = 0.3, low = 0, band = 0, at = 0 }) {
      const t = t0 + at / 1000;
      const source = c.createBufferSource();
      const buffer = c.createBuffer(1, Math.max(1, Math.ceil((c.sampleRate * ms) / 1000)), c.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      source.buffer = buffer;
      const filter = c.createBiquadFilter();
      filter.type = band ? "bandpass" : "lowpass";
      filter.frequency.value = (band || low || 1200) * pitch;
      source.connect(filter);
      filter.connect(env(t, ms, peak));
      source.start(t);
    },
  };
}

/* One sound into a context, live or offline. */
export function render(c, out, spec, { combo = 0, soft = 1, shift = 0, at = c.currentTime } = {}) {
  spec.make(voices(c, out, at, clamp(soft, 0, 1), note(clamp(combo, 0, COMBO_MOST) + shift)));
}

export function player({ volume = 0.3 } = {}) {
  let on = true;
  let level = clamp(volume, 0, 1);
  let typed = false;
  let context = null, bus = null, gain = null;
  let ends = [];               // when each sound now playing will be done

  function open() {
    if (!context) {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Context) return null;
      context = new Context();
      bus = context.createGain();
      const limiter = context.createDynamicsCompressor();
      limiter.threshold.value = -12;
      limiter.knee.value = 6;
      limiter.ratio.value = 12;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.12;
      gain = context.createGain();
      gain.gain.value = level;
      bus.connect(limiter);
      limiter.connect(gain);
      gain.connect(context.destination);
    }
    if (context.state === "suspended") context.resume();
    return context;
  }

  function sound(spec, { combo = 0, soft = 1, pan = 0 } = {}) {
    if (!spec || !on || level <= 0 || !typed) return false;
    const c = open();
    if (!c) return false;
    const now = c.currentTime;
    ends = ends.filter((t) => t > now);
    if (ends.length >= MAX_VOICES) return false;
    ends.push(now + spec.ms / 1000);
    let out = bus;
    if (pan && c.createStereoPanner) {
      out = c.createStereoPanner();
      out.pan.value = clamp(pan, -1, 1);
      out.connect(bus);
    }
    /* Up to a third of a semitone either way, so repeats do not rattle. */
    render(c, out, spec, { combo, soft, shift: (Math.random() - 0.5) * 0.66, at: now });
    return true;
  }

  const tick = (spec) => { typed = true; return sound(spec); };

  return {
    play: (id, options) => sound(CREW_SOUNDS[id], options),
    /* A right key and a wrong one. Either unlocks the sounds. */
    key: () => tick(TICKS.key),
    wrong: () => tick(TICKS.wrong),
    set({ on: nextOn, volume: nextVolume } = {}) {
      if (typeof nextOn === "boolean") on = nextOn;
      if (Number.isFinite(nextVolume)) level = clamp(nextVolume, 0, 1);
      if (gain) gain.gain.value = on ? level : 0;
    },
    get on() { return on && level > 0; },
  };
}
