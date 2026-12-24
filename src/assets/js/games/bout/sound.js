/* The sound of the bout games, made in the browser as it plays: nothing is
   recorded and nothing downloads.

     const m = boutSound(context, "lock" | "forge" | "ford")
     m.key(combo)  m.wrong()  m.word(n, combo)  m.hit(big)  ...  m.stop()

   EACH PLACE IS IN A KEY OF ITS OWN. A right key plays the next note of a
   line written for the place, over four chords that turn with the words, so
   that quick typing is a tune and slow typing is the same tune, slower. A
   streak lifts it by an octave and adds a bell. A wrong key is a dull knock
   and the line waits for the right one.

   THE GROUND is the place itself, low: water and drips in the lock, fire in
   the forge, the river and a few birds at the ford. It rises a little with
   the beast's anger.

   MIXED TO BE LOW, through one compressor and a soft ceiling, with a most to
   how many voices sound at once. */
export const LEVEL = 0.42;
const VOICES = 34, HZ = (n) => 440 * 2 ** ((n - 69) / 12);
/* `chords` are roots and tones in MIDI notes; `line` picks tones from them. */
const PLACES = {
  lock: { chords: [[38, 62, 65, 69, 72, 74], [34, 58, 62, 65, 69, 74], [41, 60, 65, 69, 72, 77], [36, 60, 64, 67, 72, 74]], line: [1, 3, 5, 4, 2, 3, 1, 4, 5, 3, 2, 4, 1, 2, 3, 5], echo: 2.6, dark: 2.2, wet: 0.55 },
  forge: { chords: [[40, 59, 64, 67, 71, 76], [36, 60, 64, 67, 72, 76], [45, 57, 60, 64, 69, 72], [35, 59, 62, 66, 71, 74]], line: [1, 1, 4, 2, 3, 1, 5, 4, 1, 2, 4, 3, 5, 3, 2, 4], echo: 2.2, dark: 3, wet: 0.45 },
  press: { chords: [[41, 60, 65, 68, 72, 77], [37, 61, 65, 68, 73, 77], [44, 60, 63, 68, 72, 75], [36, 60, 64, 67, 72, 76]], line: [1, 4, 2, 5, 3, 2, 4, 1, 3, 5, 2, 4, 1, 5, 3, 2], echo: 0.9, dark: 5, wet: 0.24 },
  hill: { chords: [[45, 57, 64, 69, 73, 76], [42, 57, 61, 66, 69, 73], [38, 57, 62, 66, 69, 74], [40, 59, 64, 68, 71, 76]], line: [1, 2, 3, 5, 4, 3, 2, 1, 3, 4, 5, 4, 2, 3, 1, 2], echo: 1.6, dark: 5, wet: 0.34 },
  belfry: { chords: [[35, 59, 62, 66, 71, 74], [43, 59, 62, 67, 71, 74], [40, 59, 64, 67, 71, 76], [42, 58, 61, 66, 70, 73]], line: [1, 5, 3, 5, 2, 5, 4, 3, 1, 5, 3, 4, 2, 4, 3, 5], echo: 2.4, dark: 2.6, wet: 0.5 },
  bridge: { chords: [[45, 60, 64, 69, 72, 76], [41, 60, 65, 69, 72, 77], [48, 60, 64, 67, 72, 76], [40, 59, 64, 68, 71, 76]], line: [1, 3, 2, 4, 5, 4, 2, 3, 1, 4, 3, 5, 4, 3, 2, 1], echo: 2, dark: 4, wet: 0.36 },
  snow: { chords: [[40, 64, 68, 71, 76, 80], [45, 64, 69, 73, 76, 81], [37, 64, 68, 73, 76, 80], [47, 63, 66, 71, 75, 78]], line: [1, 5, 3, 4, 2, 5, 4, 3, 1, 3, 5, 4, 2, 4, 3, 5], echo: 1, dark: 9, wet: 0.24 },
  ford: { chords: [[43, 62, 67, 71, 74, 79], [40, 64, 67, 71, 76, 79], [36, 64, 67, 72, 76, 79], [38, 62, 66, 69, 74, 78]], line: [1, 2, 4, 3, 5, 3, 2, 4, 1, 3, 5, 4, 3, 2, 4, 5], echo: 0.8, dark: 7, wet: 0.2 },
};
const noises = new WeakMap(), airs = new Map();
function noiseOf(c) { let b = noises.get(c); if (b) return b; b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noises.set(c, b); return b; }
/* A place's echo takes a moment to work out, so a game asks for it before the
   place is needed, and before there is anything to play it on. */
const rooms = new Map();
export function warmRoom(where, rate = 48000) { const id = `${where} ${rate}`; if (rooms.has(id)) return rooms.get(id); const { echo, dark } = PLACES[where], n = Math.floor(rate * echo), two = [new Float32Array(n), new Float32Array(n)]; for (const d of two) { let low = 0; for (let i = 0; i < n; i++) { const t = i / rate; low += (Math.random() * 2 - 1 - low) * (0.42 * Math.exp(-t * dark) + 0.05); d[i] = low * Math.exp(-t * (4.6 / echo)) * Math.min(1, t * 90) * (1 - i / n); } } rooms.set(id, two); return two; }
function airOf(c, where) { const two = warmRoom(where, c.sampleRate), b = c.createBuffer(2, two[0].length, c.sampleRate); two.forEach((d, i) => b.copyToChannel(d, i)); return b; }

/* How deep each beast's voice is, in Hz, at its lowest. */
const VOICE = { lock: 64, forge: 48, press: 82, hill: 38, belfry: 118, ford: 64, bridge: 64, snow: 64 };
export function boutSound(c, where, { level = LEVEL, out = c.destination, ground = true } = {}) {
  const pl = PLACES[where], master = c.createGain(), ceil = c.createWaveShaper(), comp = c.createDynamicsCompressor(), dry = c.createGain(), wet = c.createGain(), air = c.createConvolver(), noise = noiseOf(c);
  const curve = new Float32Array(1025); for (let i = 0; i < 1025; i++) curve[i] = Math.tanh((i / 512 - 1) * 1.4); ceil.curve = curve; master.gain.value = level; comp.threshold.value = -18; comp.knee.value = 14; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.18; dry.gain.value = 0.85; wet.gain.value = pl.wet;
  if (!airs.has(where) || airs.get(where).sampleRate !== c.sampleRate) airs.set(where, airOf(c, where)); air.buffer = airs.get(where); dry.connect(comp); dry.connect(air); air.connect(wet); wet.connect(comp); comp.connect(ceil); ceil.connect(master); master.connect(out);
  let live = 0, at = 0, words = 0, dead = false; const long = new Set();
  const now = () => c.currentTime + 0.004;
  /* Up to a peak and down, by pairs of [time, level]. */
  const env = (t, pairs, to = dry) => { const e = c.createGain(); e.gain.setValueAtTime(0.0001, t); for (const [d, v] of pairs) e.gain.exponentialRampToValueAtTime(Math.max(0.0001, v), t + d); e.connect(to); return e; };
  const run = (s, t, ms) => { live++; s.start(t); s.stop(t + ms); long.add(s); s.onended = () => { live--; long.delete(s); }; };
  const room = (n = 1) => !dead && live + n <= VOICES;
  function tone(t, f0, ms, peak, { to = f0, wave = "sine", up = 0.004, out: o = dry, bend = 1 } = {}) { if (!room()) return; const s = c.createOscillator(); s.type = wave; s.frequency.setValueAtTime(f0, t); if (to !== f0) s.frequency.exponentialRampToValueAtTime(Math.max(18, to), t + ms * bend); s.connect(env(t, [[up, peak], [ms, 0.0001]], o)); run(s, t, ms + 0.02); }
  function hiss(t, ms, peak, { type = "bandpass", f = 1000, to = f, q = 0.8, up = 0.003, out: o = dry } = {}) { if (!room()) return; const s = c.createBufferSource(), l = c.createBiquadFilter(); s.buffer = noise; s.loop = true; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (to !== f) l.frequency.exponentialRampToValueAtTime(to, t + ms); s.connect(l); l.connect(env(t, [[up, peak], [ms, 0.0001]], o)); live++; s.start(t, Math.random() * 2); s.stop(t + ms + 0.02); long.add(s); s.onended = () => { live--; long.delete(s); }; }
  /* A great throat: two rough low notes through the shapes of a mouth. */
  function throat(t, ms, peak, { f0 = 60, f1 = 60, f2 = f1, open = 500, wide = 900, rough = 26, up = 0.08 } = {}) {
    if (!room(4)) return; peak *= 0.26; const e = c.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(peak, t + up); e.gain.setValueAtTime(peak, t + ms * 0.55); e.gain.exponentialRampToValueAtTime(0.0001, t + ms); e.connect(dry);
    const a = c.createBiquadFilter(), b = c.createBiquadFilter(), ga = c.createGain(), gb = c.createGain(); a.type = b.type = "bandpass"; a.Q.value = 2.2; b.Q.value = 3.4; a.frequency.setValueAtTime(open * 0.6, t); a.frequency.linearRampToValueAtTime(open, t + ms * 0.4); a.frequency.linearRampToValueAtTime(open * 0.7, t + ms); b.frequency.setValueAtTime(wide, t); ga.gain.value = 1; gb.gain.value = 0.5; a.connect(ga); b.connect(gb); ga.connect(e); gb.connect(e); const low = c.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = 240; low.connect(e);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = rough; lg.gain.value = f0 * 0.16; lfo.connect(lg); run(lfo, t, ms + 0.02);
    for (const [k, w] of [[1, "sawtooth"], [1.012, "sawtooth"], [0.5, "triangle"]]) { const s = c.createOscillator(); s.type = w; s.frequency.setValueAtTime(f0 * k, t); s.frequency.linearRampToValueAtTime(f1 * k, t + ms * 0.45); s.frequency.linearRampToValueAtTime(f2 * k, t + ms); lg.connect(s.frequency); s.connect(a); s.connect(b); s.connect(low); run(s, t, ms + 0.02); }
    hiss(t, ms, peak * 0.4, { f: open * 1.5, q: 0.7, up });
  }
  const metal = (t, f, ms, peak) => { [1, 2.76, 5.4, 8.9].forEach((k, i) => tone(t, f * k, ms * (1 - i * 0.2), peak / (1 + i * 1.3), { up: 0.002 })); hiss(t, 0.03, peak * 0.7, { type: "highpass", f: 3000 }); };
  const drop = (t, ms, peak) => { hiss(t, ms, peak, { type: "lowpass", f: 2400, to: 300, up: 0.01 }); hiss(t + 0.05, ms * 1.3, peak * 0.5, { f: 1300, to: 500, q: 0.6, up: 0.05 }); for (let i = 0; i < 4; i++) { const f = 280 + Math.random() * 500; tone(t + 0.16 + i * 0.07 + Math.random() * 0.05, f, 0.08, peak * 0.2, { to: f * 1.9 }); } };
  const chord = () => pl.chords[Math.floor(words / 2) % 4];

  /* ---- the ground ---- */
  let rush = null, anger = 0, timer = 0;
  if (ground) {
    const t = c.currentTime, bed = (f, q, type, v, hz, deep) => { const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(), o = c.createOscillator(), og = c.createGain(); s.buffer = noise; s.loop = true; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 1.6); o.frequency.value = hz; og.gain.value = v * deep; o.connect(og); og.connect(g.gain); s.connect(l); l.connect(g); g.connect(comp); s.start(t); o.start(t); long.add(s); long.add(o); return g; };
    if (where === "lock") { rush = bed(480, 0.5, "lowpass", 0.075, 0.13, 0.3); bed(1700, 0.7, "bandpass", 0.018, 0.31, 0.5); } else if (where === "forge") { rush = bed(150, 0.6, "lowpass", 0.2, 0.19, 0.35); bed(700, 0.5, "bandpass", 0.016, 0.7, 0.6); } else if (where === "press") { rush = bed(130, 0.6, "lowpass", 0.13, 0.11, 0.3); bed(900, 0.8, "bandpass", 0.008, 0.4, 0.6); } else if (where === "bridge" || where === "snow") { rush = bed(where === "snow" ? 620 : 360, 0.7, "bandpass", 0.05, 0.08, 0.7); } else if (where === "hill") { rush = bed(420, 0.5, "bandpass", 0.05, 0.09, 0.6); bed(4600, 9, "bandpass", 0.02, 1.1, 0.8); } else if (where === "belfry") { rush = bed(340, 0.6, "bandpass", 0.045, 0.12, 0.6); } else { rush = bed(760, 0.6, "bandpass", 0.05, 0.23, 0.4); bed(2100, 1.2, "bandpass", 0.018, 0.6, 0.6); }
    const near = (ms) => { timer = setTimeout(() => { if (dead) return; if (c.state === "running") { const q = now(); if (where === "lock") { const f = 700 + Math.random() * 900; tone(q, f, 0.09, 0.05, { to: f * 1.5 }); if (Math.random() < 0.4) tone(q + 0.13, f * 1.2, 0.07, 0.03, { to: f * 1.7 }); } else if (where === "press") { tone(q, 240 + Math.random() * 120, 0.12, 0.05, { to: 420 }); } else if (where === "belfry") { hiss(q, 0.02, 0.07, { f: 2200, q: 2 }); tone(q, 900, 0.03, 0.03); hiss(q + 0.5, 0.02, 0.05, { f: 1700, q: 2 }); } else if (where === "hill") { if (Math.random() < 0.3) { tone(q, 392, 0.5, 0.03, { to: 330, up: 0.08 }); tone(q + 0.6, 392, 0.6, 0.025, { to: 294, up: 0.08 }); } } else if (where === "forge") for (let i = 0; i < 4; i++) hiss(q + Math.random() * 0.5, 0.014, 0.05 + Math.random() * 0.07, { f: 1800 + Math.random() * 2600, q: 1.4 }); else if (where === "bridge" || where === "snow") { if (Math.random() < 0.14 && where === "bridge") tone(q, 1500, 0.7, 0.02, { to: 1050, up: 0.06 }); } else if (Math.random() < 0.6) { const f = 2300 + Math.random() * 900; for (let i = 0; i < 2 + Math.random() * 3; i++) tone(q + i * 0.13, f * (1 + (i % 2) * 0.12), 0.09, 0.014, { to: f * 1.25, up: 0.02 }); } } near(where === "belfry" ? 994 : 700 + Math.random() * 1900); }, ms); }; near(900);
  }

  return {
    /* ---- what the player does ---- */
    key(combo = 0) {
      const t = now(), ch = chord(), n = ch[pl.line[at++ % 16]] + (combo >= 7 ? 12 : 0), f = HZ(n), k = 0.12 + Math.min(combo, 10) * 0.004;
      if (where === "lock" || where === "belfry") { tone(t, f, 0.42, k, { wave: "sine" }); tone(t, f * 3.01, 0.12, k * 0.3); } else if (where === "forge") { tone(t, f, 0.26, k, { wave: "triangle" }); tone(t, f * 2.76, 0.1, k * 0.34); hiss(t, 0.02, k * 0.5, { type: "highpass", f: 2600 }); } else { tone(t, f, 0.24, k * 1.1, { wave: "triangle" }); tone(t, f * 4, 0.05, k * 0.3); }
      if (combo >= 4) tone(t + 0.01, f * 2, 0.3, k * 0.28);
    },
    wrong() { const t = now(); tone(t, 130, 0.1, 0.2, { to: 84 }); hiss(t, 0.05, 0.1, { type: "lowpass", f: 420 }); },
    word(n = 4, combo = 0) { words++; const t = now(), ch = chord(); tone(t, HZ(ch[0]), 0.7, 0.17, { wave: "triangle", up: 0.012 }); tone(t, HZ(ch[0] + 12), 0.5, 0.06); hiss(t, 0.2, 0.09 + 0.01 * Math.min(n, 8), { f: 500, to: 2200 + combo * 120, q: 1.4, up: 0.09 }); },
    /* ---- the beast ---- */
    hit(big = 0.3, last = true) { const t = now(); if (!last) { hiss(t, 0.03, 0.09, { f: 1900, q: 1.2 }); tone(t, 420, 0.04, 0.05, { to: 240 }); return; } tone(t, 150 + big * 30, 0.14 + big * 0.2, 0.26 + big * 0.24, { to: 46 }); hiss(t, 0.05 + big * 0.08, 0.2 + big * 0.2, { f: 1300, to: 500, q: 0.8 }); hiss(t, 0.02, 0.16, { type: "highpass", f: 2800 }); },
    hurt(big = 0.5) { if (big < 0.45) return; const f = VOICE[where] * 1.5; throat(now() + 0.03, 0.34 + big * 0.24, 0.13 + big * 0.1, { f0: f * 1.7, f1: f * 1.9, f2: f, open: 760, wide: 1500, rough: 31, up: 0.03 }); },
    broke() { const t = now(); for (let i = 0; i < 6; i++) hiss(t + i * 0.035 + Math.random() * 0.02, 0.05 + Math.random() * 0.08, 0.2 - i * 0.02, { f: 700 + Math.random() * 1500, to: 380, q: 1 }); tone(t, 92, 0.34, 0.32, { to: 38 }); if (where === "lock") drop(t + 0.55, 0.3, 0.13); },
    wind(sec = 1.4) { const f = VOICE[where] * 0.9; throat(now(), Math.min(3, sec), 0.2, { f0: f, f1: f * 1.15, f2: f * 1.8, open: 420, wide: 1000, rough: 21, up: 0.25 }); hiss(now(), Math.min(3, sec), 0.05, { f: 260, to: 1500, q: 1.2, up: sec * 0.9 }); },
    roar() { const f = VOICE[where] * 1.3; throat(now(), 0.85, 0.34, { f0: f * 1.9, f1: f * 1.5, f2: f * 0.8, open: 820, wide: 1500, rough: 33, up: 0.03 }); },
    slam() { const t = now(); tone(t, 86, 0.6, 0.6, { to: 27 }); hiss(t, 0.4, 0.34, { type: "lowpass", f: 700, to: 90 }); metal(t + 0.01, 190, 0.5, 0.08); },
    guard() { const t = now(); metal(t, 330, 0.7, 0.16); metal(t + 0.012, 494, 0.5, 0.08); tone(t, 120, 0.2, 0.3, { to: 52 }); },
    counter() { const t = now(), ch = chord(); metal(t, 262, 0.9, 0.15); tone(t, 110, 0.5, 0.42, { to: 34 }); [1, 2, 3, 5].forEach((i, j) => tone(t + 0.05 + j * 0.055, HZ(ch[i] + 12), 0.5, 0.09, { wave: "triangle" })); },
    heart() { const t = now(), ch = chord(); tone(t, HZ(ch[3]), 0.22, 0.17, { wave: "triangle" }); tone(t + 0.17, HZ(ch[1]) * 0.944, 0.5, 0.18, { wave: "triangle", to: HZ(ch[1]) * 0.86 }); },
    bite(eats) { const t = now(); hiss(t, 0.03, 0.26, { f: 1700, q: 1.4 }); tone(t, 210, 0.07, 0.22, { to: 90 }); hiss(t + 0.07, 0.04, 0.18, { f: 900, q: 1.2 }); if (eats) { tone(t + 0.26, 220, 0.12, 0.16, { to: 95 }); tone(t + 0.38, 130, 0.14, 0.12, { to: 240 }); } },
    heal() { const t = now(); tone(t, 180, 0.2, 0.08, { to: 260 }); },
    arrive() { const t = now(), f = VOICE[where]; if (where === "lock") drop(t + 0.1, 0.7, 0.2); throat(t + 0.35, 1.5, 0.26, { f0: f, f1: f * 1.7, f2: f * 0.9, open: 640, wide: 1300, rough: 25, up: 0.25 }); },
    fall() { const t = now(), f = VOICE[where] * 1.25; throat(t, 1.9, 0.26, { f0: f * 1.6, f1: f * 1.1, f2: f * 0.45, open: 560, wide: 1100, rough: 18, up: 0.06 }); if (where === "lock") { drop(t + 0.62, 0.9, 0.36); for (let i = 0; i < 9; i++) { const q = 160 + Math.random() * 300; tone(t + 1.3 + i * 0.12 + Math.random() * 0.06, q, 0.1, 0.07, { to: q * 1.8 }); } } else { tone(t + 0.55, 70, 0.8, 0.55, { to: 24 }); hiss(t + 0.55, 0.7, 0.3, { type: "lowpass", f: 600, to: 80 }); } },
    down() { const t = now(); tone(t, 196, 0.6, 0.15, { wave: "triangle", to: 110 }); }, rally() { const t = now(), ch = chord(); [1, 2, 3, 4, 5].forEach((i, j) => tone(t + j * 0.07, HZ(ch[i]), 0.35, 0.11, { wave: "triangle" })); },
    anger(k) { if (!rush || Math.abs(k - anger) < 0.05) return; anger = k; const v = { lock: 0.075, forge: 0.2, press: 0.13, hill: 0.05, belfry: 0.045 }[where] || 0.05; rush.gain.setTargetAtTime(v * (1 + k * 0.7), c.currentTime, 0.8); },
    /* ---- the rope ---- */
    drum(strong = true) { const t = now(); tone(t, 128, 0.42, strong ? 0.5 : 0.3, { to: 50 }); tone(t, 196, 0.12, 0.12, { to: 100, wave: "triangle" }); hiss(t, 0.05, 0.12, { type: "lowpass", f: 900 }); },
    /* So many pullers, one short breath together. */
    heave(n = 3, both = false) { const t = now(); for (let i = 0; i < Math.min(4, n); i++) throat(t + Math.random() * 0.03, 0.24 + (both ? 0.08 : 0), 0.055, { f0: 118 + i * 17, f1: 104 + i * 15, f2: 82 + i * 12, open: 560, wide: 1040, rough: 9, up: 0.03 }); },
    creak(k = 0.5) { const t = now(); if (!room(2)) return; const s = c.createOscillator(), l = c.createBiquadFilter(); s.type = "sawtooth"; s.frequency.setValueAtTime(34, t); s.frequency.linearRampToValueAtTime(52 + 20 * k, t + 0.22); s.frequency.linearRampToValueAtTime(30, t + 0.45); l.type = "bandpass"; l.frequency.value = 1150; l.Q.value = 7; s.connect(l); l.connect(env(t, [[0.06, 0.5 + 0.3 * k], [0.45, 0.0001]])); run(s, t, 0.47); },
    dig(big = 1) { const t = now(); hiss(t, 0.12, 0.12 + 0.06 * big, { type: "lowpass", f: 900, to: 260 }); tone(t, 96 + big * 14, 0.14, 0.16 + 0.07 * big, { to: 50 }); },
    slip() { const t = now(); hiss(t, 0.34, 0.16, { f: 1100, to: 380, q: 0.7, up: 0.03 }); tone(t, 330, 0.26, 0.07, { to: 170, wave: "triangle" }); },
    step() { const t = now(), ch = chord(); [1, 3, 5].forEach((i, j) => tone(t + j * 0.045, HZ(ch[i]), 0.5, 0.1, { wave: "triangle" })); },
    splash(k = 1) { if (where === "snow") { hiss(now(), 0.3, 0.26 * k, { type: "lowpass", f: 1100, to: 260, up: 0.02 }); return; } if (where === "bridge") { const t = now(); tone(t, 150, 0.4, 0.2 * k, { to: 74, wave: "triangle" }); tone(t + 0.16, 130, 0.3, 0.1 * k, { to: 80 }); return; } drop(now(), 0.34, 0.24 * k); },
    pull(ours) { const t = now(); (ours ? [67, 71, 74, 79] : [67, 64, 60, 55]).forEach((n, i) => { tone(t + i * 0.12, HZ(n), 0.5, 0.13, { wave: "triangle" }); tone(t + i * 0.12, HZ(n - 12), 0.5, 0.07); }); },
    /* ---- the ends ---- */
    win() { const t = now(), n = where === "lock" ? [62, 65, 69, 74, 77, 81, 86] : where === "forge" ? [64, 68, 71, 76, 80, 83, 88] : where === "belfry" ? [59, 63, 66, 71, 75, 78, 83] : [67, 71, 74, 79, 83, 86, 91]; n.forEach((v, i) => { tone(t + i * 0.13, HZ(v), 1.1, 0.12, { wave: "triangle" }); tone(t + i * 0.13, HZ(v) * 2, 0.5, 0.03); }); for (const v of [n[0] - 24, n[0] - 12, n[2] - 12]) tone(t + 0.9, HZ(v), 2.2, 0.13, { wave: "triangle", up: 0.05 }); },
    lose() { const t = now(), n = where === "ford" ? [67, 64, 60, 55] : [62, 60, 57, 50]; n.forEach((v, i) => tone(t + i * 0.24, HZ(v), 0.9, 0.13, { wave: "triangle" })); tone(t + 0.8, HZ(n[3] - 12), 2, 0.16, { wave: "triangle", up: 0.1 }); },
    set(on) { master.gain.setTargetAtTime(on ? level : 0, c.currentTime, 0.03); },
    get voices() { return live; },
    stop(fade = 0.4) { dead = true; clearTimeout(timer); const t = c.currentTime; master.gain.setTargetAtTime(0, t, fade / 4); setTimeout(() => { for (const s of long) { try { s.stop(); } catch {} } try { master.disconnect(); } catch {} }, fade * 1000 + 100); },
  };
}
