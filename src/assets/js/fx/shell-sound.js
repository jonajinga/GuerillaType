/* The sound of the shells, made in the browser as it plays: nothing is
   recorded and nothing downloads. It takes the picture's own events
   (fx/shell-sky.js), so a shell is heard where it is seen. A shell's `loud`,
   0 to 1, is its size to the ear.

     soundShow(context, plan)    a whole plan (fx/best-show.js)
     shellSounds(context)        a mixer: add(event, at) sounds one event at
                                 a time, for a show made as it goes

   A shell has five sounds, as a real one does: the thump of the tube; the
   lift, a breath of air that rises; the crack as it opens; the boom, which
   arrives a moment after the light, later for a small far shell than for a
   large near one; and for some a crackle at the end. All of it stands in
   open air: a short, dark echo made from noise.

   The booms are tuned, low notes of one chord, so that a finish sounds
   like an ending and not like a heap of noise.

   MIXED TO BE LOW. Every shell goes through one compressor and then a soft
   ceiling, so eight at once are fuller, not louder, and cannot clip. The
   whole show is set down on the sound card's own clock when it starts, so
   nothing is made while it runs. */

export const LEVEL = 0.34;
/* G, D, G, B and D, from the bottom. */
const NOTES = [49, 73.4, 98, 61.7, 73.4];

const noises = new WeakMap();
function noiseOf(c) {
  let b = noises.get(c);
  if (b) return b;
  b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  noises.set(c, b);
  return b;
}
const airs = new WeakMap();
function airOf(c) {
  let b = airs.get(c);
  if (b) return b;
  const n = Math.floor(c.sampleRate * 1.5);
  b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    let low = 0;
    for (let i = 0; i < n; i++) {
      const t = i / c.sampleRate;
      /* Darker as it dies, with two faint returns, as from a far hill. */
      const k = 0.5 * Math.exp(-t * 5) + 0.05;
      low += ((Math.random() * 2 - 1) - low) * k;
      const back = Math.exp(-(((t - 0.31 - ch * 0.03) / 0.05) ** 2)) * 0.5 + Math.exp(-(((t - 0.62 + ch * 0.04) / 0.08) ** 2)) * 0.28;
      d[i] = low * (Math.exp(-t * 4.2) + back) * Math.min(1, t * 60) * (1 - i / n);
    }
  }
  airs.set(c, b);
  return b;
}

/* A mixer in a context, live or offline. add(event, at) sets an event down
   at a moment of the context's clock; stop() ends all of it at once without
   a click. */
export function shellSounds(c, { level = LEVEL, out = c.destination, width = 1000 } = {}) {
  const master = c.createGain(); master.gain.value = level;
  const ceiling = c.createWaveShaper();
  const curve = new Float32Array(1025);
  for (let i = 0; i < 1025; i++) { const x = (i / 512 - 1) * 1.5; curve[i] = Math.tanh(x); }
  ceiling.curve = curve;
  const mix = c.createDynamicsCompressor();
  mix.threshold.value = -20; mix.knee.value = 14; mix.ratio.value = 6; mix.attack.value = 0.004; mix.release.value = 0.2;
  const dry = c.createGain(); dry.gain.value = 0.8;
  const air = c.createConvolver(); air.buffer = airOf(c);
  const wet = c.createGain(); wet.gain.value = 0.5;
  dry.connect(mix); dry.connect(air); air.connect(wet); wet.connect(mix); mix.connect(ceiling); ceiling.connect(master); master.connect(out);
  const noise = noiseOf(c), sources = [];
  let turn = 0;

  const place = (x) => {
    if (!c.createStereoPanner) return dry;
    const p = c.createStereoPanner(); p.pan.value = Math.max(-0.7, Math.min(0.7, (x / width) * 1.4 - 0.7)); p.connect(dry); return p;
  };
  /* A swell and a fall: [time, level] pairs from the sound's start. */
  const shape = (to, at, pairs) => {
    const e = c.createGain(); e.gain.setValueAtTime(0.0001, at);
    for (const [t, v] of pairs) e.gain.exponentialRampToValueAtTime(Math.max(0.0001, v), at + t);
    e.connect(to); return e;
  };
  const hiss = (to, at, ms, pairs, type, f0, f1 = f0, q = 0.7) => {
    const s = c.createBufferSource(), f = c.createBiquadFilter();
    s.buffer = noise; s.loop = true; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, at); if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, at + ms);
    s.connect(f); f.connect(shape(to, at, pairs));
    s.start(at, Math.random() * 1.8); s.stop(at + ms + 0.02); sources.push(s); s.onended = () => { const i = sources.indexOf(s); if (i >= 0) sources.splice(i, 1); };
  };
  const tone = (to, at, ms, pairs, f0, f1, wave = "sine") => {
    const o = c.createOscillator(); o.type = wave;
    o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + ms * 0.6);
    o.connect(shape(to, at, pairs)); o.start(at); o.stop(at + ms + 0.02); sources.push(o); o.onended = () => { const i = sources.indexOf(o); if (i >= 0) sources.splice(i, 1); };
  };

  const lift = (to, at, s, k) => {
    tone(to, at, 0.16, [[0.005, 0.42 * k], [0.16, 0.0001]], 128, 52);
    hiss(to, at, 0.1, [[0.004, 0.24 * k], [0.1, 0.0001]], "lowpass", 700);
    hiss(to, at + 0.03, s, [[s * 0.35, 0.075 * k], [s * 0.85, 0.05 * k], [s, 0.0001]], "bandpass", 620, 2300, 2.4);
  };
  const open = (to, at, k) => {
    /* The crack goes with the light, the boom a moment behind it. */
    hiss(to, at, 0.05, [[0.001, 0.34 * k], [0.05, 0.0001]], "highpass", 1900);
    hiss(to, at + 0.004, 0.16, [[0.003, 0.3 * k], [0.16, 0.0001]], "bandpass", 900, 380, 0.8);
    const late = 0.07 + (1 - k) * 0.16, n = NOTES[turn++ % NOTES.length], long = 0.42 + 0.5 * k;
    tone(to, at + late, long, [[0.006, 0.85 * k], [long, 0.0001]], n * 2.6, n);
    tone(to, at + late, long * 0.6, [[0.005, 0.32 * k], [long * 0.6, 0.0001]], n * 4.4, n * 2, "triangle");
    hiss(to, at + late, long * 0.9, [[0.006, 0.6 * k], [0.09, 0.24 * k], [long * 0.9, 0.0001]], "lowpass", 520, 110);
  };
  const crackle = (at, x, s, k) => {
    /* Thick at first, then thinning out. */
    for (let i = 0; i < 34; i++) {
      const t = at + s * (Math.random() ** 1.5), v = k * (0.05 + Math.random() * 0.13), to = i % 6 ? places[i % places.length] : place(x + (Math.random() - 0.5) * width * 0.5);
      if (i % 6 === 0) places.push(to);
      hiss(to, t, 0.013, [[0.0008, v], [0.013, 0.0001]], "bandpass", 2600 + Math.random() * 3200, undefined, 1.2);
    }
    places.length = 1;
  };
  const places = [place(width / 2)];

  const add = (e, at) => {
    if (e.kind === "shell") {
      const to = place(e.x);
      lift(to, at, e.lift, 0.35 + 0.65 * e.loud);
      open(to, at + e.lift, e.loud);
      if (e.crackle) crackle(at + e.lift + e.life * 0.62, e.x, 0.9, 0.8);
    } else if (e.kind === "mine") {
      hiss(place(e.x), at, 0.3, [[0.006, 0.16], [0.3, 0.0001]], "bandpass", 700, 2400, 1);
    } else if (e.kind === "write") {
      /* One soft pop for each sign as it is written, stepping up. */
      const to = place(e.x + e.w / 2);
      [...String(e.text)].forEach((_, i) => {
        const t = at + i * 0.09, f = 392 * [1, 1.25, 1.5, 2, 2.5, 3][Math.min(5, i)];
        tone(to, t, 0.5, [[0.004, 0.09], [0.5, 0.0001]], f, f, "triangle");
        hiss(to, t, 0.05, [[0.002, 0.13], [0.05, 0.0001]], "bandpass", 1500);
      });
    }
  };
  return {
    add,
    stop(fade = 0.03) {
      const t = c.currentTime;
      try { master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0, t + fade); } catch {}
      for (const s of [...sources]) { try { s.stop(t + fade + 0.01); } catch {} }
      setTimeout(() => { try { master.disconnect(); } catch {} }, fade * 1000 + 60);
    },
    master,
  };
}

/* A plan into a context, from the time `t0`. A plan taken up late has a `t0`
   already past: what is over by now is left out. */
export function soundShow(c, plan, { t0 = c.currentTime + 0.02, ...o } = {}) {
  const m = shellSounds(c, o);
  for (const e of plan.events) {
    const at = t0 + e.t;
    if (at >= c.currentTime) m.add(e, at);
    else if (at + (e.lift || 0) >= c.currentTime) m.add({ ...e, lift: at + e.lift - c.currentTime }, c.currentTime);
  }
  return m;
}
