/* The sound of the two sky games, made in the browser as it plays.

   ONE CHORD AT A TIME. The ground is a low chord that changes slowly. Every
   key is a note of it, climbing the word it is in, so fast typing makes a tune
   and any two notes agree. A word done sounds its own thing's break, tuned to
   the same chord. A streak adds a voice above; a wrong key is a dull knock with
   no pitch to clash.

   Two sets of voices: the city has mallets, bells, a crowd; space has glass
   and a long dark air. All of it goes through one compressor and one echo and
   is mixed low. */
const TABLES = {
  city: { chords: [[146.8, 174.6, 220, 261.6, 293.7, 349.2, 440, 523.3], [116.5, 174.6, 233.1, 261.6, 293.7, 349.2, 466.2, 523.3], [130.8, 174.6, 220, 261.6, 349.2, 392, 440, 523.3], [130.8, 196, 246.9, 261.6, 293.7, 392, 493.9, 523.3]], bass: [73.4, 58.3, 87.3, 65.4], echo: 1.5, dark: 4.6 },
  space: { chords: [[164.8, 185, 246.9, 277.2, 329.6, 370, 493.9, 554.4], [146.8, 220, 246.9, 293.7, 329.6, 440, 493.9, 587.3], [185, 220, 277.2, 329.6, 370, 440, 554.4, 659.3], [138.6, 207.7, 246.9, 277.2, 329.6, 415.3, 493.9, 554.4]], bass: [41.2, 55, 46.2, 34.6], echo: 2.8, dark: 2.1 },
};
let shared = null;
export function context() { if (shared && shared.state !== "closed") return shared; try { const C = window.AudioContext || window.webkitAudioContext; shared = C ? new C({ latencyHint: "interactive" }) : null; } catch { shared = null; } return shared; }

export function createSkySound(set = "city", { on = true, level = 0.3, ctx = null } = {}) {
  const T = TABLES[set]; let c = ctx, bus, wet, master, noise, voices = 0, alive = on, bed = null, combo = 0, t0 = 0;
  function ready() {
    if (bus) return true; c = c || context(); if (!c) return false; if (c.state === "suspended" && c.resume) c.resume();
    master = c.createGain(); master.gain.value = alive ? level : 0; const squeeze = c.createDynamicsCompressor(); squeeze.threshold.value = -18; squeeze.knee.value = 12; squeeze.ratio.value = 7; squeeze.attack.value = 0.003; squeeze.release.value = 0.18; const lid = c.createWaveShaper(), curve = new Float32Array(1025); for (let i = 0; i < 1025; i++) curve[i] = Math.tanh((i / 512 - 1) * 1.4); lid.curve = curve;
    bus = c.createGain(); bus.connect(squeeze); const echo = c.createConvolver(), n = Math.floor(c.sampleRate * T.echo), b = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let low = 0; for (let i = 0; i < n; i++) { const s = i / c.sampleRate; low += (Math.random() * 2 - 1 - low) * (0.55 * Math.exp(-s * T.dark) + 0.04); d[i] = low * Math.exp((-s * 5) / T.echo) * Math.min(1, s * 80); } } echo.buffer = b; wet = c.createGain(); wet.gain.value = set === "city" ? 0.5 : 0.85; wet.connect(echo); echo.connect(squeeze); squeeze.connect(lid); lid.connect(master); master.connect(c.destination);
    noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; t0 = c.currentTime; return true;
  }
  const chordAt = (at) => Math.floor(Math.max(0, at - t0) / 6.4) % 4, chord = () => T.chords[chordAt(c.currentTime)];
  const env = (at, peak, attack, ms, pan, send) => { const e = c.createGain(); e.gain.setValueAtTime(0.0001, at); e.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), at + attack); e.gain.exponentialRampToValueAtTime(0.0001, at + ms); let out = e; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-0.8, Math.min(0.8, pan)); e.connect(p); out = p; } out.connect(bus); if (send) { const s = c.createGain(); s.gain.value = send; out.connect(s); s.connect(wet); } return e; };
  const track = (n, end) => { voices++; n.onended = () => { voices--; }; n.stop(end); };
  function tone(f, at, ms, peak, { to = f, wave = "sine", attack = 0.004, pan = 0, send = 0.3 } = {}) { const o = c.createOscillator(); o.type = wave; o.frequency.setValueAtTime(f, at); if (to !== f) o.frequency.exponentialRampToValueAtTime(Math.max(18, to), at + ms * 0.8); o.connect(env(at, peak, attack, ms, pan, send)); o.start(at); track(o, at + ms + 0.02); }
  function hiss(at, ms, peak, { type = "lowpass", f = 1200, to = f, q = 0.7, attack = 0.004, pan = 0, send = 0.2 } = {}) { const s = c.createBufferSource(), k = c.createBiquadFilter(); s.buffer = noise; s.loop = true; k.type = type; k.Q.value = q; k.frequency.setValueAtTime(f, at); if (to !== f) k.frequency.exponentialRampToValueAtTime(to, at + ms); s.connect(k); k.connect(env(at, peak, attack, ms, pan, send)); s.start(at, Math.random() * 1.6); track(s, at + ms + 0.02); }
  /* A bell: a tone with one that bends it. */
  function bell(f, at, ms, peak, { ratio = 3.5, bend = 1.6, pan = 0, send = 0.5 } = {}) { const o = c.createOscillator(), m = c.createOscillator(), g = c.createGain(); o.frequency.value = f; m.frequency.value = f * ratio; g.gain.setValueAtTime(f * bend, at); g.gain.exponentialRampToValueAtTime(f * 0.02, at + ms * 0.5); m.connect(g); g.connect(o.frequency); o.connect(env(at, peak, 0.003, ms, pan, send)); o.start(at); m.start(at); m.stop(at + ms + 0.02); track(o, at + ms + 0.02); }
  const play = (fn) => (...a) => { if (!alive || !ready() || voices > 34) return; fn(c.currentTime + 0.001, ...a); };
  /* The ground: two low tones that beat slowly, and for the city its far hum. */
  function ground() {
    if (bed || !alive || !ready()) return; const at = c.currentTime, out = c.createGain(); out.gain.setValueAtTime(0.0001, at); out.gain.exponentialRampToValueAtTime(0.17, at + 3); const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = set === "city" ? 420 : 520; f.connect(out); out.connect(bus); out.connect(wet); const os = [];
    for (const [k, d, v] of [[1, 0, 0.5], [2, 0.4, 0.34], [3, -0.5, 0.16], [4, 0.7, 0.1]]) { const o = c.createOscillator(), g = c.createGain(); o.type = k === 1 ? "sine" : "triangle"; o.detune.value = d * 14; g.gain.value = v; o.connect(g); g.connect(f); o.frequency.value = T.bass[0] * k; o.start(at); os.push([o, k]); }
    const s = c.createBufferSource(), sf = c.createBiquadFilter(), sg = c.createGain(); s.buffer = noise; s.loop = true; sf.type = set === "city" ? "lowpass" : "bandpass"; sf.frequency.value = set === "city" ? 260 : 190; sf.Q.value = 0.5; sg.gain.value = set === "city" ? 0.32 : 0.5; s.connect(sf); sf.connect(sg); sg.connect(out); s.start(at);
    const turn = () => { const now = c.currentTime, i = chordAt(now + 0.1); for (const [o, k] of os) o.frequency.setTargetAtTime(T.bass[i] * k, now, 0.5); }; const id = setInterval(turn, 400); bed = { out, f, stop() { clearInterval(id); const now = c.currentTime; out.gain.cancelScheduledValues(now); out.gain.setTargetAtTime(0.0001, now, 0.5); for (const [o] of os) o.stop(now + 2.5); s.stop(now + 2.5); } };
  }
  const city = set === "city";
  return {
    ground, quiet() { if (bed) { bed.stop(); bed = null; } }, get on() { return alive; }, set(v) { alive = v; if (master) master.gain.setTargetAtTime(v ? level : 0, c.currentTime, 0.03); if (!v && bed) { bed.stop(); bed = null; } }, get voices() { return voices; },
    streak(n) { combo = n; if (bed) bed.f.frequency.setTargetAtTime((city ? 420 : 520) + Math.min(20, n) * 46, c.currentTime, 0.6); },
    /* The key: the chord's notes, up the word. */
    key: play((at, i, n, streak, pan) => { const ch = chord(), f = ch[Math.min(7, Math.round((i / Math.max(1, n - 1)) * (n <= 4 ? 5 : 7)))] * (city ? 2 : 1); if (city) { tone(f, at, 0.2, 0.2, { wave: "triangle", pan: pan * 0.5, send: 0.24 }); tone(f * 4, at, 0.05, 0.06, { pan: pan * 0.5 }); } else { bell(f, at, 0.32, 0.15, { ratio: 2, bend: 1.1, pan: pan * 0.5, send: 0.5 }); hiss(at, 0.05, 0.12, { type: "bandpass", f: 2600, to: 900, q: 1, pan: pan * 0.5 }); tone(f * 0.5, at, 0.09, 0.16, { to: f * 0.25, wave: "triangle", pan: pan * 0.3 }); } if (streak >= 10) (city ? tone : bell)(f * 2, at + 0.03, 0.22, 0.045, { pan: -pan * 0.5, send: 0.6 }); if (streak >= 20) tone(f * 1.5, at + 0.055, 0.2, 0.04, { pan: pan * 0.7, send: 0.6 }); }),
    wrong: play((at) => { tone(98, at, 0.11, 0.34, { to: 62, wave: "triangle", send: 0.05 }); hiss(at, 0.06, 0.2, { f: 420, send: 0.05 }); }),
    fire: play((at) => { tone(150, at, 0.16, 0.42, { to: 46, send: 0.15 }); hiss(at, 0.17, 0.2, { type: "bandpass", f: 700, to: 2600, q: 1.4 }); }),
    burst: play((at, kind, { pan = 0, combo: n = 0 } = {}) => {
      const ch = chord(), low = T.bass[chordAt(at)], up = Math.min(3, Math.floor(n / 6));
      if (kind === "ice") { hiss(at, 0.16, 0.24, { type: "highpass", f: 3600, pan }); for (let i = 0; i < 6; i++) bell(ch[3 + ((i * 2 + up) % 5)] * 4, at + i * 0.034 + Math.random() * 0.012, 0.5, 0.05, { ratio: 1.41, bend: 0.7, pan: pan + (i % 2 ? 0.3 : -0.3) }); tone(low * 2, at, 0.24, 0.26, { to: low, pan }); }
      else if (kind === "copper" || kind === "crystal") { for (let i = 0; i < 5; i++) tone(ch[(i + up) % 8] * 2, at + i * 0.042, 0.42, 0.075, { wave: "sine", pan: pan + Math.sin(i * 2) * 0.4, send: 0.7 }); hiss(at, 0.5, 0.1, { type: "bandpass", f: 900, to: 4200, q: 3, attack: 0.05, pan, send: 0.6 }); tone(low * 2, at, 0.3, 0.3, { to: low, pan }); }
      else if (kind === "stone" || kind === "iron") { tone(low * 3, at, 0.75, 0.62, { to: low * 0.8, pan: pan * 0.6, send: 0.5 }); hiss(at, 0.6, 0.5, { f: 900, to: 120, pan, send: 0.5 }); hiss(at, 0.05, 0.3, { type: "highpass", f: 1400, pan }); for (let i = 0; i < 6; i++) hiss(at + 0.12 + i * 0.06 + Math.random() * 0.03, 0.05, 0.13 * (1 - i / 8), { type: "bandpass", f: 500 + Math.random() * 900, q: 2.5, pan: pan + (Math.random() - 0.5) * 0.7 }); if (kind === "iron") bell(ch[2] * 2, at, 0.9, 0.09, { ratio: 1.7, bend: 2.2, pan }); }
      else { tone(low * 3, at, 0.32, 0.42, { to: low, pan: pan * 0.7, send: 0.35 }); hiss(at, 0.2, 0.32, { f: 2400, to: 300, pan }); for (let i = 0; i < 7; i++) hiss(at + 0.09 + Math.random() * 0.4, 0.022, 0.12, { type: "bandpass", f: 2600 + Math.random() * 2600, q: 3, pan: pan + (Math.random() - 0.5) * 0.6 }); tone(ch[4 + up] * 2, at + 0.01, 0.4, 0.09, { wave: "triangle", pan, send: 0.6 }); }
    }),
    cheer: play((at, pan = 0) => { for (const [f, k] of [[640, 0.13], [1050, 0.1], [1900, 0.05]]) hiss(at + 0.1, 1.1, k, { type: "bandpass", f, to: f * 1.16, q: 2.4, attack: 0.22, pan: pan * 0.5, send: 0.6 }); const ch = chord(); [2, 4, 6].forEach((i, q) => bell(ch[i] * 2, at + 0.06 + q * 0.09, 0.8, 0.07, { pan })); }),
    lost: play((at, pan = 0) => { tone(92, at, 1.5, 0.6, { to: 26, pan: pan * 0.5, send: 0.6 }); hiss(at, 1.7, 0.5, { f: 700, to: 70, attack: 0.02, pan, send: 0.6 }); for (let i = 0; i < 12; i++) hiss(at + 0.12 + Math.random() * 1.05, 0.08, 0.15, { type: "bandpass", f: 240 + Math.random() * 620, q: 2, pan: pan + (Math.random() - 0.5) * 0.5 }); const ch = chord(); bell(ch[1] * 0.5, at + 0.75, 1.8, 0.14, { ratio: 2.4, bend: 1.3, send: 0.8 }); }),
    thud: play((at, pan = 0) => { tone(84, at, 0.3, 0.42, { to: 36, pan }); hiss(at, 0.3, 0.24, { f: 500, to: 120, pan }); }),
    rebuilt: play((at, pan = 0) => { const ch = chord(); for (let i = 0; i < 8; i++) { tone(ch[i], at + i * 0.13, 0.36, 0.11, { wave: "triangle", pan, send: 0.5 }); hiss(at + i * 0.13, 0.03, 0.12, { type: "bandpass", f: 1700, q: 4, pan }); } }),
    wave: play((at) => { const ch = chord(); if (city) for (const q of [0, 0.2]) bell(ch[6] * 2, at + q, 0.9, 0.12, { ratio: 2.76, bend: 1 }); [0, 2, 4].forEach((i) => tone(ch[i] * 2, at + 0.42, 1.3, 0.07, { wave: "triangle", attack: 0.05, send: 0.7 })); }),
    warn: play((at) => { const ch = chord(); tone(ch[0], at, 0.4, 0.13, { wave: "triangle", attack: 0.05 }); }),
    end: play((at, won) => { const ch = T.chords[won ? 2 : 0]; if (won) [0, 2, 4, 5, 6, 7].forEach((i, q) => { (city ? tone : bell)(ch[i] * 2, at + 0.1 + q * 0.14, 1.9 - q * 0.12, 0.1, { send: 0.8 }); tone(ch[i], at + 0.1 + q * 0.14, 1.9, 0.07, { wave: "triangle", send: 0.6 }); }); else [4, 2, 1, 0].forEach((i, q) => tone(ch[i], at + 0.3 + q * 0.34, 1.9, 0.12, { wave: "triangle", attack: 0.04, send: 0.8 })); }),
  };
}
