/* The sound of the course: made in the browser as it plays, low, and nothing
   downloads. Both games share one band of notes, so that fast typing makes a
   tune: each right key takes the next note of a chord, and the chord changes
   as the words go by. Under it lies the place itself: the sea and the wind,
   an engine that rises with the player's own speed, people near the line.

   on() starts it, from a press. Every other call may be made at any time. */
const N = (s) => 220 * 2 ** (s / 12);
/* D major, over its first, sixth, fourth, and fifth. */
const CHORDS = [[5, 9, 12, 17, 21, 24], [2, 5, 9, 14, 17, 21], [-2, 2, 5, 10, 14, 17], [0, 4, 7, 12, 16, 19]];
const RUN = [0, 2, 3, 1, 4, 3, 2, 5, 3, 4, 2, 1];

/* The noise and the echo, reckoned once while a round loads: made at the first
   key, they held it up. */
let made = null;
function raw() {
  if (made) return made; const RATE = 48000, hush = new Float32Array(RATE * 2); for (let i = 0; i < hush.length; i++) hush[i] = Math.random() * 2 - 1;
  const echo = [0, 1].map(() => { const d = new Float32Array(Math.floor(RATE * 1.3)); let low = 0; for (let i = 0; i < d.length; i++) { const t = i / RATE; low += (Math.random() * 2 - 1 - low) * (0.08 + 0.5 * Math.exp(-t * 4)); d[i] = low * Math.exp(-t * 4.4) * Math.min(1, t * 90); } return d; });
  return (made = { hush, echo });
}

/* `bus`: the shell's (games/sounds.js), which gives the context and where
   sounds go, under the site's switch and volume, or null while none may play.
   Left out, the sound has a context of its own, for a page by itself.
   `chordNow`: the chord the round's music is on (games/score/music.js), or null. */
export function createTunes({ level = 0.32, bus = null, chordNow = () => null } = {}) {
  let c = null, due = 0, out, dry, wet, noise, ground = null, live = 0, on = true, n = 0, chord = 0, words = 0;
  raw();
  function make(early = false) {
    if (bus) { const to = bus(early); if (!to) return false; if (c === to.c) return true; c = to.c; lay(to.out, 1); return true; }
    if (c) return true; const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    try { c = new A({ latencyHint: "interactive" }); } catch { return false; }
    lay(c.destination, on ? level : 0); return true;
  }
  function lay(to, loud) {
    out = c.createGain(); out.gain.value = loud; const lim = c.createDynamicsCompressor(); lim.threshold.value = -16; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.16; lim.connect(out); out.connect(to);
    dry = c.createGain(); dry.connect(lim); wet = c.createGain(); wet.gain.value = 0.32;
    const { hush, echo } = raw(), len = Math.min(echo[0].length, Math.floor(c.sampleRate * 1.3)), air = c.createBuffer(2, len, c.sampleRate);
    noise = c.createBuffer(1, hush.length, c.sampleRate); noise.copyToChannel(hush, 0); for (const ch of [0, 1]) air.copyToChannel(echo[ch].subarray(0, len), ch);
    /* The echo joins a moment after the first note, so that note is not late. */
    const con = c.createConvolver(); con.connect(wet); wet.connect(lim); setTimeout(() => { con.buffer = air; dry.connect(con); }, 250);
  }
  const pan = (x) => { if (!x || !c.createStereoPanner) return dry; const p = c.createStereoPanner(); p.pan.value = Math.max(-0.8, Math.min(0.8, x)); p.connect(dry); return p; };
  const env = (at, a, d, peak, x) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), at + a); g.gain.exponentialRampToValueAtTime(0.0001, at + a + d); g.connect(pan(x)); return g; };
  const ready = () => (!bus || make()) && c && on && c.state === "running" && live < 26;
  const track = (s, at, ms) => { live++; s.onended = () => { live--; }; s.start(at); s.stop(at + ms); };
  function tone(f, { to = f, at = 0, a = 0.004, d = 0.2, peak = 0.1, wave = "sine", x = 0 } = {}) { if (!ready()) return; const t = c.currentTime + at, o = c.createOscillator(); o.type = wave; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + a + d); o.connect(env(t, a, d, peak, x)); track(o, t, a + d + 0.03); }
  function hiss({ at = 0, a = 0.004, d = 0.1, peak = 0.1, type = "bandpass", f = 1200, to = f, q = 0.8, x = 0 } = {}) { if (!ready()) return; const t = c.currentTime + at, s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to !== f) b.frequency.exponentialRampToValueAtTime(to, t + a + d); s.connect(b); b.connect(env(t, a, d, peak, x)); track(s, t, a + d + 0.03); }
  /* A struck bar of wood, warm and short. */
  const bar = (semi, peak, x = 0, at = 0) => { tone(N(semi), { d: 0.34, peak, x, at }); tone(N(semi) * 4, { d: 0.07, peak: peak * 0.3, x, at }); };
  const claps = (secs, much) => { for (let i = 0; i < secs * 9; i++) hiss({ at: 0.05 + Math.random() * secs, d: 0.03, f: 900 + Math.random() * 900, peak: much * (0.02 + Math.random() * 0.05), q: 1.6, x: Math.random() * 1.2 - 0.2 }); hiss({ a: 0.24, d: secs, f: 800, peak: 0.05 * much, q: 0.5, x: 0.2 }); };

  /* What goes on sounding: the sea and the air, and in the race an engine and
     the people at the rope. */
  function bed(kind) {
    if (!c || ground) return; const g = c.createGain(); g.gain.value = 0.0001; g.gain.exponentialRampToValueAtTime(1, c.currentTime + 0.8); g.connect(dry);
    const loop = (type, f, q, v) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), k = c.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; k.gain.value = v; s.connect(b); b.connect(k); k.connect(g); s.start(0, Math.random()); return { s, b, k }; };
    const surf = loop("lowpass", 460, 0.3, 0.05), wind = loop("bandpass", 950, 0.7, 0.008), slow = c.createOscillator(), deep = c.createGain(); slow.frequency.value = 0.13; deep.gain.value = 0.028; slow.connect(deep); deep.connect(surf.k.gain); slow.start();
    ground = { g, all: [surf.s, wind.s, slow], wind, surf };
    if (kind === "race") { const f = c.createBiquadFilter(), k = c.createGain(); f.type = "lowpass"; f.frequency.value = 220; k.gain.value = 0.0001; f.connect(k); k.connect(g); const os = [1, 1.5, 2.01].map((m, i) => { const o = c.createOscillator(), v = c.createGain(); o.type = i ? "triangle" : "sawtooth"; o.frequency.value = 46 * m; v.gain.value = [0.5, 0.42, 0.24][i]; o.connect(v); v.connect(f); o.start(); return [o, m]; }); const crowd = loop("bandpass", 720, 0.8, 0.0001); Object.assign(ground, { os, f, k, crowd }); ground.all.push(crowd.s, ...os.map(([o]) => o)); }
  }
  /* How much of it is left while the music plays (games/score/). */
  const UNDER = 0.6;
  return {
    on(kind) { if (!make()) return; const go = () => bed(kind); if (c.state === "running") go(); else c.resume().then(go, () => {}); n = 0; chord = 0; words = 0; },
    /* Lays the way from each sound to the ear while the round counts down, in
       silence: made under the first key, it held that key up. */
    lay() { if (bus) make("make"); },
    off() { due = 0; if (!ground) return; const old = ground; ground = null; old.g.gain.cancelScheduledValues(c.currentTime); old.g.gain.setTargetAtTime(0.0001, c.currentTime, 0.25); setTimeout(() => old.all.forEach((s) => { try { s.stop(); } catch { /* it had ended */ } }), 1400); },
    set(v) { on = v; if (c) out.gain.setTargetAtTime(v ? level : 0, c.currentTime, 0.03); }, get isOn() { return on; },
    /* Called as the round runs, with the shell's bus: it begins the ground a
       moment after the first key, which has enough to do, and lets it sound a little longer each time, so that when
       the frames stop, for a pause or the end, it dies away. */
    keep(kind) { if (!make()) return; if (!due) due = c.currentTime + 0.3; if (!ground && c.currentTime >= due) bed(kind); if (!ground) return; const t = c.currentTime; if (t - (ground.fed || 0) < 0.2) return; ground.fed = t; const v = ground.g.gain; v.cancelScheduledValues(t); v.setTargetAtTime(chordNow() === null ? 1 : UNDER, t, 0.4); v.setTargetAtTime(0.0001, t + 0.6, 0.2); },
    cheer(secs = 2.2, much = 1) { if (ready()) claps(secs, much); },
    hold(v) { if (c) (v ? c.suspend() : c.resume()).catch(() => {}); },
    /* the engine, 0 to 1; the people, 0 to 1 */
    drive(v, near = 0) { if (!ground || !ground.os) return; const t = c.currentTime, rev = v % 0.34 / 0.34; for (const [o, m] of ground.os) o.frequency.setTargetAtTime((44 + v * 52 + rev * 12) * m, t, 0.09); ground.f.frequency.setTargetAtTime(190 + v * 420, t, 0.1); ground.k.gain.setTargetAtTime(0.028 + v * 0.05, t, 0.12); ground.wind.k.gain.setTargetAtTime(0.006 + v * 0.03, t, 0.3); ground.crowd.k.gain.setTargetAtTime(0.0001 + near * near * 0.1, t, 0.25); },
    count(last) { tone(N(last ? 17 : 5), { d: last ? 0.4 : 0.14, peak: 0.1, wave: "triangle" }); if (!last) hiss({ d: 0.2, a: 0.05, type: "lowpass", f: 240, peak: 0.12 }); },
    /* the race */
    key(x = 0) { bar(CHORDS[chordNow() ?? chord][RUN[n++ % RUN.length]], 0.085, x * 0.4); },
    word(clean) { words++; if (words % 3 === 0) chord = (chord + 1) % 4; tone(N(CHORDS[chordNow() ?? chord][0] - 12), { d: 0.42, peak: 0.13, wave: "triangle" }); if (clean > 2) bar(CHORDS[chordNow() ?? chord][3] + 12, 0.03 + Math.min(0.03, clean * 0.003), 0.3, 0.05); },
    wrong() { hiss({ d: 0.16, f: 1500, to: 520, peak: 0.13, q: 3 }); tone(118, { to: 70, d: 0.16, peak: 0.16 }); },
    gull() { for (const at of [0, 0.17, 0.32]) tone(1250, { to: 900, at, a: 0.03, d: 0.1, peak: 0.02, wave: "triangle", x: -0.3 }); },
    horn(k = 1, x = 0) { for (const [f, at] of [[392 * k, 0], [494 * k, 0.13]]) for (const m of [1, 1.5]) tone(f * m, { at, a: 0.012, d: 0.12, peak: 0.045, wave: "sawtooth", x }); },
    won() { [0, 4, 7, 12, 16].forEach((s, i) => { bar(5 + s, 0.12, 0, i * 0.11); }); [5, 9, 12].forEach((s) => tone(N(s - 12), { at: 0.55, a: 0.05, d: 1.5, peak: 0.07, wave: "triangle" })); claps(2.4, 1); },
    lost() { [12, 9, 5].forEach((s, i) => bar(s, 0.1, 0, i * 0.2)); tone(N(-7), { at: 0.6, a: 0.05, d: 1.2, peak: 0.09, wave: "triangle" }); claps(1.4, 0.45); },
    shutter() { hiss({ d: 0.02, type: "highpass", f: 2600, peak: 0.12 }); hiss({ at: 0.07, d: 0.03, type: "highpass", f: 1800, peak: 0.1 }); },
    /* golf: a key sounds as high as its point of the flight stands */
    point(high, x = 0) { const scale = [5, 7, 9, 12, 14, 17, 19, 21, 24]; bar(scale[Math.round(Math.max(0, Math.min(1, high)) * 8)], 0.095, x); },
    space(high) { const scale = [-7, -5, -3, 0, 2, 5]; tone(N(scale[Math.round(Math.max(0, Math.min(1, high)) * 5)]), { d: 0.4, peak: 0.1, wave: "triangle" }); },
    knock() { tone(180, { to: 120, d: 0.09, peak: 0.2, wave: "triangle" }); hiss({ d: 0.05, f: 700, peak: 0.12, q: 1.4 }); },
    back() { hiss({ a: 0.03, d: 0.1, f: 500, to: 1300, peak: 0.07, q: 1.2 }); },
    swish() { hiss({ a: 0.08, d: 0.12, f: 500, to: 2600, peak: 0.16, q: 1.1 }); },
    crack() { hiss({ d: 0.03, type: "highpass", f: 2400, peak: 0.3 }); tone(1250, { to: 640, d: 0.06, peak: 0.16 }); hiss({ at: 0.04, a: 0.1, d: 0.55, f: 1500, to: 700, peak: 0.03, q: 2, x: 0.4 }); },
    cup() { tone(210, { to: 130, d: 0.08, peak: 0.14, x: 0.5 }); [0.24, 0.3, 0.345, 0.38].forEach((at, i) => tone(620 - i * 40, { at, d: 0.05, peak: 0.1 - i * 0.018, wave: "triangle", x: 0.5 })); [5, 12, 17, 21].forEach((s, i) => bar(s, 0.09, 0.2, 0.32 + i * 0.07)); claps(1.1, 0.8); },
    green() { tone(200, { to: 120, d: 0.09, peak: 0.15, x: 0.4 }); bar(5, 0.08, 0.2, 0.2); bar(9, 0.08, 0.2, 0.3); claps(0.7, 0.4); },
    sand() { hiss({ d: 0.26, f: 2100, to: 900, peak: 0.15, q: 0.6, x: 0.35 }); bar(2, 0.07, 0, 0.24); },
    sea() { hiss({ d: 0.42, type: "lowpass", f: 1500, to: 260, peak: 0.3, x: 0.2 }); [0.16, 0.25, 0.36].forEach((at) => tone(260, { to: 520, at, d: 0.07, peak: 0.05, x: 0.2 })); },
  };
}
