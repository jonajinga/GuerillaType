/* Keep the Fire, design boards: the sounds (plans/keep-the-fire.md,
   section 5). A sketch for the owner to hear, kept out of the build.

   Every sound is made as it plays, with the two voices of the site's
   games/sounds.js, tone and noise, and is written in that file's form:
   { ms, make(v) }, `long: true` for an ending or a rare event. So a sound
   approved here is copied into games/fire-sounds.js as it stands, and the
   game-sounds gate holds it to its length and its loudness.

   The bed is not a loop. It is made of short grains, each a sound like
   any other, which the game sends at its own times: the fire's crackle by
   how high it burns, the crickets by how quiet the wood is. Nothing
   sounds before the first key, and everything stops with a pause. */
(function () {
  const note = (s) => Math.pow(2, s / 12);
  const SOUNDS = {
    /* ---- typing ---- */
    key: { group: "Typing", says: "A right key: a small spark. Each letter of a word is a step higher, so a word is a short rising phrase.", ms: 120, make: (v) => { v.noise({ band: 2600, ms: 40, peak: 0.07 }); v.tone({ from: 620, to: 560, ms: 100, peak: 0.11, wave: "triangle" }); } },
    slip: { group: "Typing", says: "A wrong key: the fire spits. Soft and low, never a buzzer.", ms: 150, make: (v) => { v.noise({ band: 3800, ms: 130, peak: 0.07 }); v.tone({ from: 190, to: 150, ms: 80, peak: 0.16 }); } },
    streak: { group: "Typing", says: "A streak reaches 5, 10 or 20: the fire takes a breath and burns higher.", ms: 390, make: (v) => { v.noise({ low: 700, ms: 380, peak: 0.2 }); v.tone({ from: 196, to: 392, ms: 360, peak: 0.13, wave: "triangle" }); } },
    /* ---- the creatures ---- */
    moth: { group: "Creatures", says: "A moth scattered: a flutter of dry wings.", ms: 240, make: (v) => { for (const at of [0, 38, 76, 114, 152]) v.noise({ band: 3200, ms: 26, peak: 0.13, at }); v.tone({ from: 660, to: 420, ms: 200, peak: 0.09, wave: "triangle" }); } },
    beetle: { group: "Creatures", says: "A beetle scattered: a click, and a quick scuttle away.", ms: 280, make: (v) => { v.tone({ from: 300, to: 180, ms: 60, peak: 0.24 }); for (const at of [80, 120, 160, 200, 235]) v.noise({ band: 1700, ms: 18, peak: 0.14, at }); } },
    boar: { group: "Creatures", says: "A boar scattered: a grunt, then hooves.", ms: 390, make: (v) => { v.tone({ from: 150, to: 92, ms: 170, peak: 0.3, wave: "triangle" }); v.noise({ low: 420, ms: 170, peak: 0.16 }); for (const at of [190, 250, 310]) v.noise({ low: 260, ms: 46, peak: 0.24, at }); } },
    gnat: { group: "Creatures", says: "A gnat popped. Several on one key climb a step each.", ms: 110, make: (v) => { v.tone({ from: 1150, to: 860, ms: 85, peak: 0.13, wave: "triangle" }); } },
    owlCome: { group: "Creatures", says: "The owl arrives: two soft notes from the trees.", ms: 700, long: true, make: (v) => { v.tone({ from: 392, to: 380, ms: 240, peak: 0.16 }); v.tone({ from: 330, to: 316, ms: 380, peak: 0.18, at: 300 }); } },
    owlVeer: { group: "Creatures", says: "A wrong key in the owl's word: it veers away on the wind.", ms: 320, make: (v) => { v.noise({ band: 900, ms: 300, peak: 0.2 }); v.noise({ band: 1800, ms: 180, peak: 0.08, at: 60 }); } },
    owl: { group: "Creatures", says: "The owl scattered: one note, falling, and wings.", ms: 380, make: (v) => { v.tone({ from: 360, to: 240, ms: 240, peak: 0.16 }); v.noise({ band: 1000, ms: 260, peak: 0.14, at: 100 }); } },
    foxCome: { group: "Creatures", says: "The fox arrives: a short bark.", ms: 260, make: (v) => { v.tone({ from: 520, to: 780, ms: 70, peak: 0.16, wave: "triangle" }); v.tone({ from: 760, to: 430, ms: 150, peak: 0.16, wave: "triangle", at: 70 }); } },
    foxLeap: { group: "Creatures", says: "Half its word typed: the fox springs to another side.", ms: 240, make: (v) => { v.noise({ band: 1400, ms: 200, peak: 0.16 }); v.tone({ from: 300, to: 620, ms: 160, peak: 0.1, wave: "triangle" }); } },
    fox: { group: "Creatures", says: "The fox scattered: a yip, going away.", ms: 300, make: (v) => { v.tone({ from: 820, to: 560, ms: 110, peak: 0.15, wave: "triangle" }); v.tone({ from: 700, to: 380, ms: 150, peak: 0.1, wave: "triangle", at: 130 }); } },
    firefly: { group: "Creatures", says: "A firefly caught: a clear fifth, the one bright sound in the wood.", ms: 390, make: (v) => { v.tone({ from: 880, ms: 300, peak: 0.13 }); v.tone({ from: 1320, ms: 330, peak: 0.11, at: 60 }); } },
    elder: { group: "Creatures", says: "The Elder comes: two low notes a fifth apart, and the ground.", ms: 1100, long: true, make: (v) => { v.tone({ from: 116, to: 98, ms: 1000, peak: 0.3, wave: "triangle" }); v.tone({ from: 174, to: 147, ms: 900, peak: 0.14, wave: "triangle", at: 90 }); v.noise({ low: 260, ms: 900, peak: 0.16 }); } },
    elderStep: { group: "Creatures", says: "The Elder's step, about one a second while it walks, louder as it nears.", ms: 300, make: (v) => { v.tone({ from: 74, to: 52, ms: 260, peak: 0.34 }); v.noise({ low: 180, ms: 140, peak: 0.2 }); } },
    elderWord: { group: "Creatures", says: "A word of its phrase done: wood cracks, and it gives ground.", ms: 300, make: (v) => { v.noise({ band: 1900, ms: 50, peak: 0.26 }); v.tone({ from: 220, to: 165, ms: 260, peak: 0.2, wave: "triangle" }); } },
    elderGone: { group: "Creatures", says: "The Elder turned: a long groan down, and the trees after it.", ms: 1300, long: true, make: (v) => { v.tone({ from: 147, to: 62, ms: 1100, peak: 0.3, wave: "triangle" }); v.noise({ low: 600, ms: 900, peak: 0.16, at: 300 }); } },
    /* ---- the fire ---- */
    logLost: { group: "The fire", says: "A log taken: a thud, and the fire drops.", ms: 395, make: (v) => { v.noise({ low: 480, ms: 330, peak: 0.36 }); v.tone({ from: 175, to: 82, ms: 380, peak: 0.32, wave: "triangle" }); } },
    low: { group: "The fire", says: "One log left: a slow low beat, once in two seconds, under everything.", ms: 380, make: (v) => { v.tone({ from: 62, to: 55, ms: 240, peak: 0.34 }); v.tone({ from: 62, to: 55, ms: 150, peak: 0.2, at: 220 }); } },
    flare: { group: "The fire", says: "The flare: a rush outward.", ms: 395, make: (v) => { v.noise({ band: 900, ms: 380, peak: 0.28 }); v.tone({ from: 210, to: 760, ms: 360, peak: 0.18 }); } },
    kindle: { group: "The fire", says: "A card that feeds the fire: a log set down, and it catches.", ms: 390, make: (v) => { v.tone({ from: 140, to: 110, ms: 90, peak: 0.3 }); v.noise({ low: 900, ms: 280, peak: 0.2, at: 90 }); v.tone({ from: 262, to: 392, ms: 260, peak: 0.1, wave: "triangle", at: 110 }); } },
    card: { group: "The fire", says: "Any other card taken: three notes up.", ms: 380, make: (v) => { [440, 554, 659].forEach((from, i) => v.tone({ from, ms: 190, peak: 0.16, wave: "triangle", at: i * 85 })); } },
    restIn: { group: "The fire", says: "A wave is over: the fire burns up, and the wood is still.", ms: 900, long: true, make: (v) => { v.noise({ low: 520, ms: 800, peak: 0.16 }); v.tone({ from: 196, ms: 700, peak: 0.1 }); v.tone({ from: 294, ms: 600, peak: 0.08, at: 160 }); } },
    out: { group: "The fire", says: "The fire is out: a long hiss, then nothing at all.", ms: 1200, long: true, make: (v) => { v.noise({ band: 4200, ms: 1100, peak: 0.2 }); v.tone({ from: 196, to: 98, ms: 900, peak: 0.16, wave: "triangle" }); } },
    dawn: { group: "The fire", says: "Dawn: four notes that stay, and the first birds.", ms: 1900, long: true, make: (v) => { [294, 370, 440, 587].forEach((from, i) => v.tone({ from, ms: 1500 - i * 220 - 40, peak: 0.13, at: i * 220 })); for (const [at, f] of [[900, 2400], [1010, 2900], [1150, 2500], [1560, 3100], [1650, 2700]]) v.tone({ from: f, to: f * 1.25, ms: 70, peak: 0.07, at }); } },
    /* ---- the bed: grains the game sends ---- */
    crackle: { group: "The bed", says: "The fire's crackle: every few seconds, more often the higher it burns.", ms: 240, make: (v) => { for (const at of [0, 45, 130, 190]) v.noise({ band: 2600, ms: 24, peak: 0.2, at }); } },
    hum: { group: "The bed", says: "The fire's breath: a very low rustle under the crackle, one grain overlapping the next.", ms: 400, make: (v) => { v.noise({ low: 220, ms: 400, peak: 0.1 }); } },
    cricket: { group: "The bed", says: "A cricket, out in the dark. They stop when the Elder comes, and that silence is the warning.", ms: 300, make: (v) => { for (const at of [0, 90, 180]) { v.tone({ from: 4300, ms: 46, peak: 0.035, at }); v.tone({ from: 4420, ms: 46, peak: 0.025, at: at + 12 }); } } },
    wind: { group: "The bed", says: "Wind in the pines, on a windy night and when one log is left.", ms: 400, make: (v) => { v.noise({ band: 420, ms: 400, peak: 0.1 }); } },
    bird: { group: "The bed", says: "A bird, in the last wave as the sky pales.", ms: 260, make: (v) => { v.tone({ from: 2600, to: 3200, ms: 70, peak: 0.07 }); v.tone({ from: 3000, to: 2500, ms: 90, peak: 0.06, at: 110 }); } },
    /* ---- together ---- */
    theirs: { group: "Together", says: "A partner scatters a creature: the same spark, softer, from their side.", ms: 160, make: (v) => { v.noise({ band: 2000, ms: 60, peak: 0.06 }); v.tone({ from: 440, to: 330, ms: 140, peak: 0.08, wave: "triangle" }); } },
    help: { group: "Together", says: "A partner takes a creature inside your side of the ring: two notes, thanks owed.", ms: 300, make: (v) => { v.tone({ from: 523, ms: 120, peak: 0.12, wave: "triangle" }); v.tone({ from: 784, ms: 170, peak: 0.12, wave: "triangle", at: 110 }); } },
    say: { group: "Together", says: "A set phrase arrives.", ms: 140, make: (v) => { v.tone({ from: 700, ms: 60, peak: 0.1 }); v.tone({ from: 940, ms: 70, peak: 0.1, at: 60 }); } },
    watch: { group: "Together", says: "The watch passes to the next person.", ms: 390, make: (v) => { v.tone({ from: 392, ms: 150, peak: 0.14, wave: "triangle" }); v.tone({ from: 494, ms: 150, peak: 0.14, wave: "triangle", at: 110 }); v.tone({ from: 587, ms: 170, peak: 0.14, wave: "triangle", at: 220 }); } },
  };

  let ac = null, bus = null, level = null, on = false, ends = [];
  const VOLUME = 0.3, MAX = 12;
  function context() {
    if (ac) return ac;
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ac = new C();
    bus = ac.createGain(); level = ac.createGain(); level.gain.value = VOLUME;
    const lim = ac.createDynamicsCompressor();
    lim.threshold.value = -12; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.002; lim.release.value = 0.12;
    bus.connect(lim); lim.connect(level); level.connect(ac.destination);
    return ac;
  }
  function voices(c, out, t0, scale, pitch) {
    const env = (t, ms, peak) => {
      const g = c.createGain(), end = t + ms / 1000;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * scale), t + Math.min(0.004, ms / 4000));
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      g.connect(out); return g;
    };
    return {
      tone({ from, to = from, ms, peak = 0.3, wave = "sine", at = 0 }) {
        const t = t0 + at / 1000, end = t + ms / 1000, o = c.createOscillator();
        o.type = wave; o.frequency.setValueAtTime(from * pitch, t);
        if (to !== from) o.frequency.exponentialRampToValueAtTime(Math.max(20, to * pitch), end);
        o.connect(env(t, ms, peak)); o.start(t); o.stop(end);
      },
      noise({ ms, peak = 0.3, low = 0, band = 0, at = 0 }) {
        const t = t0 + at / 1000, n = c.createBufferSource(), buf = c.createBuffer(1, Math.max(1, Math.ceil((c.sampleRate * ms) / 1000)), c.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        n.buffer = buf;
        const f = c.createBiquadFilter(); f.type = band ? "bandpass" : "lowpass"; f.frequency.value = (band || low || 1200) * pitch;
        n.connect(f); f.connect(env(t, ms, peak)); n.start(t);
      },
    };
  }
  /* play(name, { step, soft, pan }): `step` raises it by semitones. */
  function play(name, { step = 0, soft = 1, pan = 0, force = false } = {}) {
    const spec = SOUNDS[name];
    if (!spec || (!on && !force)) return false;
    const c = context(); if (!c) return false;
    if (c.state === "suspended") c.resume().catch(() => {});
    const now = c.currentTime; ends = ends.filter((x) => x > now);
    if (ends.length >= MAX) return false;
    ends.push(now + spec.ms / 1000);
    let out = bus;
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); p.connect(bus); out = p; }
    spec.make(voices(c, out, now, Math.max(0, Math.min(1, soft)), note(Math.min(12, Math.max(-12, step)) + (Math.random() - 0.5) * 0.5)));
    return true;
  }
  window.KTF = Object.assign(window.KTF || {}, { SOUNDS, sound: play, soundOn(v) { on = !!v; if (on) { const c = context(); if (c && c.state === "suspended") c.resume().catch(() => {}); } }, sounding: () => on });
})();
