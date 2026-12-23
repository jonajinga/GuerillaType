/* Keep the Fire with the rules put aside: every creature's own voice at
   each of the eight moments, and music that follows the danger. A sketch,
   kept out of the build. Everything is made as it plays, from tone and
   noise, as the site's game sounds are; nothing is recorded.

   A creature's voice is a cry of its own kind and the pitch it sits at.
   Each moment uses the cry differently, so with eyes shut a person knows
   both which creature it was and what happened to it:
     take   the cry, short and rising        key    its own tick, a step higher each letter
     miss   the cry twice, mocking           near   a heart's beat under the cry
     beat   the cry falling away             clean  the same, and a bright fifth above
     chain  the same, and a run of notes     reach  the cry over the log's thud and a hiss */
(function () {
  const K = window.KTF2;
  let ac = null, bus = null, musicBus = null, on = false, musicOn = false, ends = [];
  function ctx() {
    if (ac) return ac;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    ac = new C(); bus = ac.createGain(); bus.gain.value = 0.34; musicBus = ac.createGain(); musicBus.gain.value = 0.0;
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -12; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.002; lim.release.value = 0.12;
    bus.connect(lim); musicBus.connect(lim); lim.connect(ac.destination);
    return ac;
  }
  function voices(c, out, t0, pan) {
    let dest = out;
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); p.connect(out); dest = p; }
    const env = (t, ms, peak, slow) => { const g = c.createGain(), end = t + ms / 1000; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + (slow ? ms / 3000 : Math.min(0.004, ms / 4000))); g.gain.exponentialRampToValueAtTime(0.0001, end); g.connect(dest); return g; };
    return {
      tone({ from, to = from, ms, peak = 0.2, wave = "sine", at = 0, slow = false, trem = 0 }) {
        const t = t0 + at / 1000, end = t + ms / 1000, o = c.createOscillator(); o.type = wave; o.frequency.setValueAtTime(from, t);
        if (to !== from) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), end);
        const e = env(t, ms, peak, slow);
        if (trem) { const l = c.createOscillator(), lg = c.createGain(), mid = c.createGain(); l.frequency.value = trem; lg.gain.value = 0.5; mid.gain.value = 0.5; l.connect(lg); lg.connect(mid.gain); o.connect(mid); mid.connect(e); l.start(t); l.stop(end); } else o.connect(e);
        o.start(t); o.stop(end);
      },
      noise({ ms, peak = 0.2, low = 0, band = 0, at = 0 }) {
        const t = t0 + at / 1000, n = c.createBufferSource(), buf = c.createBuffer(1, Math.max(1, Math.ceil((c.sampleRate * ms) / 1000)), c.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; n.buffer = buf;
        const f = c.createBiquadFilter(); f.type = band ? "bandpass" : "lowpass"; f.frequency.value = band || low || 1200; n.connect(f); f.connect(env(t, ms, peak)); n.start(t);
      },
    };
  }
  /* The cries. `d` is the bend: above 1 it rises, below 1 it falls; `len`
     stretches it; `at` delays it. */
  const CRY = {
    flutter: (v, f, d, len, at) => { for (let i = 0; i < Math.round(5 * len); i++) v.noise({ band: 3400, ms: 24, peak: 0.12, at: at + i * 36 }); v.tone({ from: f, to: f * d, ms: 180 * len, peak: 0.06, wave: "triangle", at }); },
    click: (v, f, d, len, at) => { v.tone({ from: f, to: f * 0.6, ms: 50, peak: 0.22, wave: "square", at }); for (let i = 0; i < Math.round(4 * len); i++) v.noise({ band: 1700, ms: 16, peak: 0.13, at: at + 70 + i * 34 * (d < 1 ? 1 + i * 0.25 : 1) }); },
    grunt: (v, f, d, len, at) => { v.tone({ from: f * 1.4, to: f * d * 0.9, ms: 190 * len, peak: 0.26, wave: "sawtooth", at }); v.noise({ low: 420, ms: 170 * len, peak: 0.14, at }); },
    hoot: (v, f, d, len, at) => { v.tone({ from: f, to: f * (d > 1 ? 1.08 : 0.97), ms: 200 * len, peak: 0.17, at, slow: true }); if (len >= 1) v.tone({ from: f * 0.84 * (d < 1 ? 0.8 : 1), to: f * 0.8 * d * (d < 1 ? 0.75 : 1), ms: 300 * len, peak: 0.18, at: at + 240 * len, slow: true }); },
    yip: (v, f, d, len, at) => { v.tone({ from: f * 0.75, to: f * 1.15, ms: 60, peak: 0.16, wave: "triangle", at }); v.tone({ from: f * 1.1, to: f * 0.6 * d, ms: 130 * len, peak: 0.16, wave: "triangle", at: at + 60 }); },
    croak: (v, f, d, len, at) => { v.tone({ from: f, to: f * d, ms: 260 * len, peak: 0.24, wave: "square", at, trem: 38 }); v.tone({ from: f * 2.02, to: f * 2 * d, ms: 220 * len, peak: 0.07, wave: "square", at, trem: 38 }); },
    chirp: (v, f, d, len, at) => { for (let i = 0; i < Math.round(2 * len) + 1; i++) v.tone({ from: f * (1 + i * 0.12 * (d - 1) * 4), to: f * 1.3 * d, ms: 38, peak: 0.08, at: at + i * 62 }); },
    rattle: (v, f, d, len, at) => { for (let i = 0; i < Math.round(9 * len); i++) v.noise({ band: 5200, ms: 12, peak: 0.12, at: at + i * 20 }); v.tone({ from: f, to: f * d, ms: 90, peak: 0.08, wave: "square", at }); },
    caw: (v, f, d, len, at) => { v.tone({ from: f * 1.1, to: f * 0.8 * d, ms: 170 * len, peak: 0.17, wave: "sawtooth", at, trem: 70 }); v.noise({ band: 1300, ms: 150 * len, peak: 0.12, at }); },
    glide: (v, f, d, len, at) => { v.tone({ from: f, to: f * d * 0.8, ms: 380 * len, peak: 0.16, at, slow: true }); v.noise({ band: 600, ms: 300 * len, peak: 0.05, at }); },
    bell: (v, f, d, len, at) => { v.tone({ from: f, ms: 420 * len, peak: 0.12, at }); v.tone({ from: f * (d < 1 ? 1.2 : 1.5), ms: 380 * len, peak: 0.09, at: at + 50 }); v.tone({ from: f * 2.76, ms: 160, peak: 0.03, at }); },
    horn: (v, f, d, len, at) => { v.tone({ from: f * 1.18, to: f * d, ms: 700 * len, peak: 0.28, wave: "triangle", at, slow: true }); v.tone({ from: f * 1.77, to: f * 1.5 * d, ms: 620 * len, peak: 0.12, wave: "triangle", at: at + 60, slow: true }); v.noise({ low: 260, ms: 600 * len, peak: 0.12, at }); },
  };
  /* A creature's own tick, for each key. */
  const TICK = {
    flutter: (v, f, s) => v.noise({ band: 3400 * s, ms: 30, peak: 0.13 }),
    click: (v, f, s) => { v.tone({ from: f * 2 * s, to: f * 1.4 * s, ms: 40, peak: 0.2, wave: "square" }); v.tone({ from: 2400 * s, ms: 70, peak: 0.05 }); },
    grunt: (v, f, s) => { v.noise({ low: 300, ms: 60, peak: 0.26 }); v.tone({ from: f * s, to: f * 0.7 * s, ms: 70, peak: 0.2 }); },
    hoot: (v, f, s) => v.tone({ from: f * 1.5 * s, ms: 70, peak: 0.12, slow: true }),
    yip: (v, f, s) => v.tone({ from: f * s, to: f * 1.2 * s, ms: 45, peak: 0.13, wave: "triangle" }),
    croak: (v, f, s) => { v.tone({ from: f * 2 * s, to: f * 3 * s, ms: 60, peak: 0.14 }); v.noise({ band: 900, ms: 30, peak: 0.08 }); },
    chirp: (v, f, s) => v.tone({ from: f * s, to: f * 1.2 * s, ms: 30, peak: 0.07 }),
    rattle: (v, f, s) => { for (let i = 0; i < 3; i++) v.noise({ band: 5200 * s, ms: 10, peak: 0.12, at: i * 16 }); },
    caw: (v, f, s) => { v.noise({ band: 1300 * s, ms: 40, peak: 0.14 }); v.tone({ from: f * s, ms: 40, peak: 0.07, wave: "sawtooth" }); },
    glide: (v, f, s) => { v.tone({ from: f * 3 * s, to: f * 2 * s, ms: 80, peak: 0.1 }); v.noise({ band: 700, ms: 50, peak: 0.05 }); },
    bell: (v, f, s) => v.tone({ from: f * s, ms: 130, peak: 0.08 }),
    horn: (v, f, s) => { v.tone({ from: f * 2 * s, to: f * 1.6 * s, ms: 110, peak: 0.2, wave: "triangle" }); v.noise({ band: 1900, ms: 40, peak: 0.16 }); },
  };
  const step = (n) => Math.pow(2, n / 12);
  function play(kind, what, { n = 0, pan = 0, force = false } = {}) {
    if (!on && !force) return;
    const c = ctx(); if (!c) return; if (c.state === "suspended") c.resume().catch(() => {});
    const now = c.currentTime; ends = ends.filter((x) => x > now); if (ends.length > 14) return; ends.push(now + 0.3);
    const v = voices(c, bus, now, pan);
    if (kind === "fire") {
      if (what === "crackle") for (const at of [0, 45, 130, 190]) v.noise({ band: 2600, ms: 24, peak: 0.1, at });
      if (what === "streak") { v.noise({ low: 700, ms: 380, peak: 0.2 }); v.tone({ from: 196, to: 392, ms: 360, peak: 0.13, wave: "triangle" }); }
      if (what === "flare") { v.noise({ band: 900, ms: 380, peak: 0.28 }); v.tone({ from: 210, to: 760, ms: 360, peak: 0.18 }); }
      if (what === "out") { v.noise({ band: 4200, ms: 1100, peak: 0.2 }); v.tone({ from: 196, to: 98, ms: 900, peak: 0.16, wave: "triangle" }); }
      if (what === "dawn") { [294, 370, 440, 587].forEach((from, i) => v.tone({ from, ms: 1500 - i * 220, peak: 0.13, at: i * 220, slow: true })); for (const [at, f] of [[900, 2400], [1010, 2900], [1150, 2500], [1560, 3100]]) v.tone({ from: f, to: f * 1.25, ms: 70, peak: 0.07, at }); }
      if (what === "gnat") v.tone({ from: 1150 * step(n), to: 860 * step(n), ms: 85, peak: 0.13, wave: "triangle" });
      if (what === "wave") { v.tone({ from: 392, ms: 160, peak: 0.16 }); v.tone({ from: 587, ms: 240, peak: 0.16, at: 120 }); }
      return;
    }
    const B = K.BEASTS[kind]; if (!B) return;
    const { f, cry } = B.voice, C = CRY[cry];
    if (what === "take") C(v, f, 1.25, 0.6, 0);
    else if (what === "key") TICK[cry](v, f, step(Math.min(11, n)));
    else if (what === "miss") { C(v, f * 1.12, 1.1, 0.5, 0); C(v, f * 1.12, 0.9, 0.5, 170); v.tone({ from: 190, to: 150, ms: 80, peak: 0.12 }); }
    else if (what === "near") { v.tone({ from: 62, to: 52, ms: 220, peak: 0.34 }); v.tone({ from: 62, to: 52, ms: 150, peak: 0.2, at: 200 }); v.noise({ band: 800, ms: 300, peak: 0.12 }); C(v, f, 0.55, 1, 120); }
    else if (what === "beat") { C(v, f, 0.55, 1, 0); v.noise({ low: 1500, ms: 160, peak: 0.14 }); }
    else if (what === "clean") { C(v, f, 0.55, 1, 0); v.tone({ from: 880, ms: 260, peak: 0.1, at: 60 }); v.tone({ from: 1320, ms: 300, peak: 0.09, at: 130 }); }
    else if (what === "chain") { C(v, f, 0.55, 1, 0); for (let i = 0; i <= Math.min(5, n); i++) v.tone({ from: 660 * step([0, 4, 7, 12, 16, 19][i]), ms: 110, peak: 0.1, wave: "triangle", at: 60 + i * 55 }); }
    else if (what === "reach") { C(v, f, 1.2, 1, 0); v.noise({ low: 480, ms: 330, peak: 0.34, at: 120 }); v.tone({ from: 175, to: 82, ms: 380, peak: 0.3, wave: "triangle", at: 120 }); if (B.reach === "sit" || B.reach === "douse") v.noise({ band: 5200, ms: 500, peak: 0.16, at: 160 }); }
  }

  /* ---- music that follows the danger ----
     Four bars in D, a slow pulse. Three layers come and go with how near
     the wood is to the fire: a low drone always; a plucked line when
     something is in the light; a quicker upper line and a drum when the
     fire is low or a great one walks. One log left drops the bass a
     step. Made of the same two voices; it stops with the game. */
  const SCALE = [146.83, 174.61, 196, 220, 261.63, 293.66, 349.23, 392];
  const LINE = [0, 3, 5, 3, 0, 4, 5, 7, 0, 3, 5, 3, 1, 4, 3, 2], HIGH = [5, 7, 5, 4, 7, 5, 4, 3];
  let beat = 0, nextAt = 0, timer = null, danger = 0;
  function tick() {
    const c = ctx(); if (!c || !musicOn) return;
    while (nextAt < c.currentTime + 0.25) {
      const v = voices(c, musicBus, nextAt, 0), i = beat % 16, low = danger > 0.85 ? 0.89 : 1;
      if (i % 8 === 0) v.tone({ from: SCALE[0] / 2 * low, ms: 2700, peak: 0.16, wave: "triangle", slow: true });
      if (i % 8 === 4) v.tone({ from: SCALE[3] / 2 * low, ms: 1300, peak: 0.08, wave: "triangle", slow: true });
      if (danger > 0.2 && i % 2 === 0) v.tone({ from: SCALE[LINE[i]] * low, ms: 380, peak: 0.07 + 0.05 * danger, wave: "triangle" });
      if (danger > 0.55) { v.tone({ from: SCALE[HIGH[i % 8]] * 2 * low, ms: 160, peak: 0.05 }); if (i % 4 === 0) { v.tone({ from: 70, to: 48, ms: 200, peak: 0.26 }); } if (i % 4 === 2) v.noise({ band: 2400, ms: 40, peak: 0.07 }); }
      if (danger <= 0.2 && i === 6) v.tone({ from: SCALE[5], ms: 900, peak: 0.05, slow: true });
      beat++; nextAt += 0.34;
    }
  }
  window.KTF2S = {
    play, CRY,
    on(v) { on = !!v; if (on) { const c = ctx(); if (c && c.state === "suspended") c.resume().catch(() => {}); } },
    isOn: () => on,
    music(v) { musicOn = !!v; const c = ctx(); if (!c) return; if (c.state === "suspended") c.resume().catch(() => {}); musicBus.gain.setTargetAtTime(musicOn ? 0.5 : 0, c.currentTime, 0.3); if (musicOn && !timer) { nextAt = c.currentTime + 0.1; timer = setInterval(tick, 80); } if (!musicOn && timer) { clearInterval(timer); timer = null; } },
    musicOn: () => musicOn,
    danger(x) { danger += (Math.max(0, Math.min(1, x)) - danger) * 0.08; },
  };
})();
