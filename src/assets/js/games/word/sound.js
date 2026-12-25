/* The sound of the three word games: a low ground that belongs to the place,
   and notes from one scale over it, so that quick typing makes a tune. Made
   in the browser as it plays; nothing is recorded and nothing downloads.

     const s = createSound({ on, level });
     s.start(ground)      the ground, which runs until stop()
     s.set(name, 0..1)    how much of one of the ground's layers is heard
     s.under(0..1)        how much of the whole ground is, while music plays over it
     s.note(...), s.tap(...)   the two voices the games are written with

   On the site the shell's player gives the way out (`bus`, api.soundBus): its
   switch, its volume, and its rule that nothing plays before the first key.
   alive() is called each frame; when the frames stop, as in a pause, the
   ground fades by itself, and it comes back with them.

   Everything goes through one compressor. No more than 18 voices at once. */
import { audioContext } from "../../engine/audio-context.js";

/* Three seconds of noise, and open air: a short dark echo. */
let RAW = null;
function reckon() {
  const rate = 48000, n = Math.floor(rate * 1.6), noise = new Float32Array(rate * 3), air = [new Float32Array(n), new Float32Array(n)];
  for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1;
  for (const q of air) { let low = 0; for (let i = 0; i < n; i++) { const s = i / rate; low += ((Math.random() * 2 - 1) - low) * (0.5 * Math.exp(-s * 4) + 0.05); q[i] = low * Math.exp(-s * 3.6) * Math.min(1, s * 80); } }
  return { noise, air };
}

export function createSound({ on = true, level = 0.58, bus: given = null } = {}) {
  RAW ||= reckon();
  let laid = false, dry = false, waiting = null, due = 0, hush = 0, quiet = false, armed = 0;
  let c = null, bus = null, out = null, air = null, layers = {}, live = 0, noise = null, back = 1;
  const much = (l) => Math.max(0.0001, l.peak * (l.now ?? 1) * back);
  function open(early = false) {
    if (given) { const b = given(early); if (!b) return null; if (c === b.c) return c; c = b.c; bus = b.out; airOf(); return c; }
    if (c) return c; c = audioContext(); if (!c) return null;
    out = c.createGain(); out.gain.value = on ? level : 0; const lim = c.createDynamicsCompressor(); lim.threshold.value = -16; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.2;
    bus = c.createGain(); bus.connect(lim); lim.connect(out); out.connect(c.destination); airOf(); return c;
  }
  /* The samples are reckoned as the round loads (RAW), and copied in while it
     counts down (lay); the echo joins a moment after. */
  function airOf() {
    noise = c.createBuffer(1, RAW.noise.length, c.sampleRate); noise.copyToChannel(RAW.noise, 0);
    air = c.createGain(); air.gain.value = 0.5; const mine = air, to = bus;
    setTimeout(() => { const b = c.createBuffer(2, RAW.air[0].length, c.sampleRate); b.copyToChannel(RAW.air[0], 0); b.copyToChannel(RAW.air[1], 1); const v = c.createConvolver(); v.buffer = b; mine.connect(v); v.connect(to); }, 250);
  }
  const ready = () => { if (dry) return true; if (!on) return false; if (!open()) return false; if (c.state === "suspended") c.resume(); return live < 18; };
  const place = (node, pan, wet) => { let last = node; if (pan) { const p = c.createStereoPanner(); p.pan.value = Math.max(-0.8, Math.min(0.8, pan)); node.connect(p); last = p; } last.connect(bus); if (wet) { const q = c.createGain(); q.gain.value = wet; last.connect(q); q.connect(air); } };
  const env = (t, a, ms, peak) => { const e = c.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a); e.gain.exponentialRampToValueAtTime(0.0001, t + a + ms / 1000); return e; };
  const track = (o, t) => { live++; o.onended = () => { live--; }; o.stop(t); };
  /* parts: [[times the pitch, share, times the length], ...] make its color. */
  function note(hz, { ms = 400, peak = 0.2, wave = "sine", at = 0, to = 0, a = 0.004, pan = 0, wet = 0.3, parts = [[1, 1, 1]] } = {}) {
    if (!ready()) return; const t = c.currentTime + at / 1000, sum = c.createGain(); place(sum, pan, wet);
    for (const [m, s, l] of parts) { const o = c.createOscillator(), e = env(t, a, ms * l, peak * s); o.type = wave; o.frequency.setValueAtTime(hz * m, t); if (to) o.frequency.exponentialRampToValueAtTime(to * m, t + a + (ms * l) / 1000); o.connect(e); e.connect(sum); o.start(t); track(o, t + a + (ms * l) / 1000 + 0.02); }
  }
  /* Noise through one filter, which may move. */
  function tap(hz, { ms = 60, peak = 0.2, q = 1, at = 0, to = 0, a = 0.002, pan = 0, wet = 0.15, type = "bandpass" } = {}) {
    if (!ready()) return; const t = c.currentTime + at / 1000, n = c.createBufferSource(), f = c.createBiquadFilter(), e = env(t, a, ms, peak); n.buffer = noise; n.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(hz, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + a + ms / 1000); n.connect(f); f.connect(e); place(e, pan, wet); n.start(t, Math.random() * 2); track(n, t + a + ms / 1000 + 0.02);
  }
  /* The ground: { name: { hz, q, type, peak, swell: [hz, depth] } } of noise,
     or { chord: [hz], peak } of soft tones. */
  function start(ground) {
    waiting = ground; stop(); if (!on || !open()) return; waiting = null; if (c.state === "suspended") c.resume();
    for (const [name, d] of Object.entries(ground)) {
      const e = c.createGain(), stops = []; e.gain.value = 0.0001; e.gain.setTargetAtTime(Math.max(0.0001, d.peak * (d.from ?? 1) * back), c.currentTime, 1.2); e.connect(bus);
      const swell = (param, hz, depth) => { const o = c.createOscillator(), k = c.createGain(); o.frequency.value = hz; k.gain.value = depth; o.connect(k); k.connect(param); o.start(); stops.push(o); };
      if (d.chord) for (const [i, hz] of d.chord.entries()) { const o = c.createOscillator(), k = c.createGain(); o.type = d.wave || "sine"; o.frequency.value = hz; k.gain.value = 0.5; swell(k.gain, 0.05 + i * 0.023, 0.4); o.connect(k); k.connect(e); o.start(); stops.push(o); }
      else { const n = c.createBufferSource(), f = c.createBiquadFilter(), k = c.createGain(); n.buffer = noise; n.loop = true; f.type = d.type || "lowpass"; f.frequency.value = d.hz; f.Q.value = d.q || 0.4; if (d.swell) { k.gain.value = 1 - d.swell[1]; swell(k.gain, d.swell[0], d.swell[1]); if (d.sweep) swell(f.frequency, d.swell[0], d.sweep); } n.connect(f); f.connect(k); k.connect(e); n.start(0, Math.random() * 2); stops.push(n); }
      layers[name] = { e, stops, peak: d.peak, now: d.from };
    }
  }
  function stop(fade = 0.5) { for (const l of Object.values(layers)) { l.e.gain.setTargetAtTime(0.0001, c.currentTime, fade / 3); for (const s of l.stops) s.stop(c.currentTime + fade + 0.1); } layers = {}; clearTimeout(hush); quiet = false; }
  function alive() {
    /* The ground begins a moment after the first key, which has enough to do. */
    if (waiting) { if (!on || !open()) return; if (!due) due = c.currentTime + 0.3; if (c.currentTime < due) return; start(waiting); }
    if (quiet) { quiet = false; for (const l of Object.values(layers)) l.e.gain.setTargetAtTime(much(l), c.currentTime, 0.3); }
    const at = performance.now(); if (at - armed < 150 && armed) return; armed = at;
    clearTimeout(hush); hush = setTimeout(() => { quiet = true; armed = 0; for (const l of Object.values(layers)) l.e.gain.setTargetAtTime(0.0001, c.currentTime, 0.08); }, 400);
  }
  return {
    /* Before a key is pressed, and in silence: lays the way from each sound to
       the ear, makes one of each kind of part, which is slow the first time,
       and plays `first`, the first key's own notes, where nobody hears them.
       Under the first key, all this held its letter up. */
    lay(first = null) {
      if (!on || laid || !open(true)) return; laid = true;
      for (const type of ["sine", "triangle"]) c.createOscillator().type = type;
      c.createStereoPanner(); c.createBiquadFilter(); c.createBufferSource();
      if (!first || !window.OfflineAudioContext) return;
      const was = [c, bus, air, noise, live]; dry = true;
      try { const q = new OfflineAudioContext(1, 256, c.sampleRate); c = q; bus = q.destination; air = q.createGain(); noise = q.createBuffer(1, 256, q.sampleRate); first(); } catch { /* it is only practice */ }
      [c, bus, air, noise, live] = was; dry = false;
    },
    note, tap, start, stop, alive, set(name, k, secs = 0.6) { const l = layers[name]; if (!l || (l.now !== undefined && Math.abs(l.now - k) < 0.04)) return; l.now = k; if (!quiet) l.e.gain.setTargetAtTime(much(l), c.currentTime, secs); },
    under(k) { if (k === back) return; back = k; if (c && !quiet) for (const l of Object.values(layers)) l.e.gain.setTargetAtTime(much(l), c.currentTime, 0.8); },
    turn(v) { on = v; if (out) out.gain.setTargetAtTime(on ? level : 0, c.currentTime, 0.05); }, get on() { return on; }, get context() { return c; },
  };
}
/* Notes of a scale, by step; a step past the end goes up an octave. */
export const scale = (root, steps) => (i) => { const n = steps.length, o = Math.floor(i / n), s = steps[((i % n) + n) % n]; return root * 2 ** (o + s / 12); };
/* A tune out of typing: each key goes a little up or down the scale, further
   up as a streak grows, and never the same way twice running. */
export function walker(most = 9) { let at = 2, dir = 1; return (streak = 0) => { const top = Math.min(most, 4 + Math.floor(streak / 4)); if (Math.random() < 0.28) dir = -dir; at += dir * (Math.random() < 0.25 ? 2 : 1); if (at >= top) { at = top; dir = -1; } if (at <= 0) { at = 0; dir = 1; } return at; }; }
