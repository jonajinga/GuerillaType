/* The score, written and rendered. Nothing here touches a page or an audio
   context: it turns a theme into loops of samples, so it runs in a worker
   before a round begins, and in Node where they are measured.

   A LOOP is sixteen bars at most, in four chords. Every layer of a theme is the
   same length to the sample, so all of them run together from one start and a
   layer is let in or out by its loudness alone. That is why the beat never
   lurches: nothing changes speed. "Quicker" is more notes on the same beat.

   What rings past the end of a loop is laid over its beginning, so the seam
   cannot be heard.

   THE LAYERS
     calm    the ground: a held chord and a few far notes
     beat, more, most   drums, one for each part of the way, where a game has them
     near    the pulse of danger
     last    the quicker beat and the brighter line
   and two endings, win and loss, which are not loops. */

const HZ = (n) => 440 * 2 ** ((n - 69) / 12);
/* A sine looked up, by turns and not by angle: a third of the time. */
const ROUND = 16384, SINE = Float32Array.from({ length: ROUND }, (_, i) => Math.sin((i / ROUND) * Math.PI * 2)), sin = (turns) => SINE[(turns * ROUND) & (ROUND - 1)];
function dice(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* A sheet of sound to write on. Times are in beats. `x` is left to right,
   -1 to 1; a sheet of one channel does not hear it. */
function sheet(rate, beat, beats, channels, tail = 3) {
  const size = Math.round(beats * beat * rate), extra = Math.round(tail * rate), out = [], wet = [];
  for (let c = 0; c < channels; c++) { out.push(new Float32Array(size + extra)); wet.push(new Float32Array(size + extra)); }
  const rand = dice(7);
  const sides = (x) => (channels === 1 ? [1] : [Math.cos((x + 1) * Math.PI / 4) * 1.414, Math.sin((x + 1) * Math.PI / 4) * 1.414]);
  /* `wave(i, t)` is one voice's sample; it is spread, and sent to the room. */
  function put(at, secs, x, room, wave) {
    const from = Math.round(at * beat * rate), n = Math.min(Math.round(secs * rate), size + extra - from), g = sides(x);
    for (let i = 0; i < n; i++) { const v = wave(i / rate, i); for (let c = 0; c < channels; c++) { out[c][from + i] += v * g[c]; if (room) wet[c][from + i] += v * g[c] * room; } }
  }
  /* In over `a`, then away by half each `h`, with the last hundredth closed. */
  const env = (t, a, h, secs) => (t < a ? 0.5 - 0.5 * Math.cos(Math.PI * t / a) : 0.5 ** ((t - a) / h)) * Math.min(1, (secs - t) * 100);
  return {
    rand,
    /* A held note: two soft voices a hair apart, in and out slowly. */
    hold(at, len, midi, peak, x = 0) {
      const secs = len * beat + 1.1, f = HZ(midi), a = Math.min(1.1, len * beat * 0.4);
      put(at, secs, x, 0.5, (t) => { const e = Math.min(1, t / a, (secs - t) / 1.3), s = e * e * (3 - 2 * e); let v = 0; for (const d of [0.9985, 1.0015]) { const p = f * d * t; v += sin(p) + 0.22 * sin(2 * p) + 0.09 * sin(3 * p); } return v * 0.5 * peak * s; });
    },
    /* A plucked note, warm. */
    pluck(at, midi, peak, { x = 0, half = 0.16, room = 0.4 } = {}) {
      const f = HZ(midi), secs = Math.min(2.4, half * 7);
      put(at, secs, x, room, (t) => { const p = f * t; return peak * env(t, 0.006, half, secs) * (sin(p) + 0.26 * sin(2 * p) * 0.5 ** (t / 0.05) + 0.12 * sin(3 * p) * 0.5 ** (t / 0.03)); });
    },
    /* A low string. Its second and third parts carry it on a phone, whose
       speaker has nothing under about 200 Hz. */
    low(at, midi, peak, { half = 0.2, a = 0.014 } = {}) {
      const f = HZ(midi), secs = Math.min(2, half * 7);
      put(at, secs, 0, 0.08, (t) => { const p = f * t; return peak * env(t, a, half, secs) * (0.62 * sin(p) + 0.5 * sin(2 * p) + 0.26 * sin(3 * p) + 0.12 * sin(4 * p)); });
    },
    /* A skin struck with a soft stick. */
    drum(at, f, peak, { half = 0.07, x = 0, tap = 0.1 } = {}) {
      const secs = half * 7; let ph = 0, soft = 0;
      put(at, secs, x, 0.16, (t) => { ph += f * (1 + 0.7 * 0.5 ** (t / 0.018)) / rate; soft += (rand() * 2 - 1 - soft) * 0.22; return peak * (env(t, 0.005, half, secs) * (sin(ph) + 0.24 * sin(ph * 1.59)) + tap * soft * env(t, 0.003, 0.014, secs)); });
    },
    /* A brush, or a shaken seed. */
    brush(at, peak, { half = 0.018, a = 0.006, dark = 0.5, x = 0 } = {}) {
      const secs = half * 8 + a; let l = 0, h = 0;
      put(at, secs, x, 0.1, (t) => { const n = rand() * 2 - 1; l += (n - l) * dark; h += (l - h) * 0.22; return peak * (l - h) * env(t, a, half, secs); });
    },
    /* The room, then the tail laid over the beginning. `loop` false keeps it. */
    done(loop = true) {
      const line = (s) => Math.round(s * rate);
      for (let c = 0; c < channels; c++) {
        const src = wet[c], sum = new Float32Array(src.length);
        for (const [d, k] of [[0.0297, 0.8], [0.0371, 0.78], [0.0411, 0.765], [0.0437, 0.75]]) { const n = line(d + c * 0.0009), b = new Float32Array(n); let j = 0, low = 0; for (let i = 0; i < src.length; i++) { const y = b[j]; low += (y - low) * 0.42; b[j] = src[i] + low * k; sum[i] += y * 0.25; if (++j === n) j = 0; } }
        for (const d of [0.005, 0.0017]) { const n = line(d), b = new Float32Array(n); let j = 0; for (let i = 0; i < sum.length; i++) { const z = b[j], y = z - 0.6 * sum[i]; b[j] = sum[i] + 0.6 * y; sum[i] = y; if (++j === n) j = 0; } }
        for (let i = 0; i < sum.length; i++) out[c][i] += sum[i];
      }
      if (!loop) { for (const d of out) for (let i = 0, n = line(0.3); i < n; i++) d[d.length - 1 - i] *= i / n; return out; }
      return out.map((d) => { const r = d.slice(0, size); for (let i = 0; i < extra && i < size; i++) r[i] += d[size + i]; return r; });
    },
  };
}

/* ---- the themes ----
   `chords` are in the form of games/bout/sound.js: a root, then five tones.
   `lines` are read as steps of a chord's five tones, by sixteenths of a bar;
   a dot is a rest. Eight bars, two for each chord. */
const BARS = 8, BAR = 4;
const at16 = (line, then) => { const a = line.replace(/ /g, ""); for (let i = 0; i < a.length; i++) if (a[i] !== ".") then(i / 4, a[i], i); };

/* Keep the Fire: D minor, slow, and the A major of it, which its cards sing. */
const FIRE = {
  bpm: 66, level: 0.46, push: 0.8, heart: true,
  chords: [[38, 62, 65, 69, 74, 77], [34, 62, 65, 70, 74, 77], [43, 62, 67, 70, 74, 79], [45, 61, 64, 69, 73, 76]],
  far: ["4 . . . . . . . . . 3 . . . . .", ". . . . 5 . . . . . . . . . . .", ". . . . . . 3 . . . . . 4 . . .", ". . . . . . . . . . . . . . . ."],
  pulse: "9 . . . 5 . . . 7 . . . 5 . . .",
  bright: ["3 . 5 . 4 . 3 . 5 . 4 . 3 . 4 .", "3 . 4 . 5 . 4 . 3 . 5 . 4 . . ."], brush: "4 2 3 2 5 2 3 2 4 2 3 2 5 2 3 3",
};
/* Typing Race: D major, over the four chords its keys already play. */
const RACE = {
  bpm: 112, level: 0.48, push: 0.78,
  chords: [[38, 62, 66, 69, 74, 78], [35, 62, 66, 71, 74, 78], [43, 62, 67, 71, 74, 79], [45, 61, 64, 69, 73, 76]],
  far: ["1 . . 3 . . 2 . . . 3 . . . . .", "1 . . 2 . . 3 . . . 4 . . . 2 ."],
  walk: "7 . . . . . 4 . 6 . . . . . 4 .",
  pulse: "9 . 4 . 6 . 4 . 8 . 4 . 6 . 5 .",
  bright: ["3 . 4 5 . 4 . 3 4 . 5 . 4 . 3 .", "5 . 4 3 . 4 . 5 4 . 3 . 5 . 4 ."], brush: "6 2 3 2 7 2 3 2 6 2 3 2 7 2 4 3",
};
/* Boss Battle: each lair keeps its own chords (games/bout/sound.js), and has a
   gait of its own and three drums of its own, one for each third of a beast. */
const LAIRS = {
  press: { bpm: 96, beat: "9 . . . . . . . 7 . . . . . . .", more: ". . . . 6 . . 4 . . . . 7 . . .", most: "4 . 3 . 4 . 3 3 4 . 3 . 4 . 3 3" },
  hill: { bpm: 76, beat: "9 . . . . . 5 . 7 . . . . . . .", more: ". . . . 6 . . . . . 4 . 6 . . .", most: "4 . 2 3 4 . 2 . 4 . 2 3 4 . 3 ." },
  forge: { bpm: 84, beat: "9 . . . 5 . . . 8 . . . 5 . . .", more: ". . 5 . . . 7 . . . 5 . . . 7 4", most: "3 . 5 . 3 . 5 . 3 . 5 . 3 3 5 ." },
  lock: { bpm: 80, beat: "9 . . . . . . 5 . . 7 . . . . .", more: ". . . . 7 . . . . . . . 6 . 4 .", most: "4 . 3 . 5 . 3 . 4 . 3 3 5 . 3 ." },
  /* The clock of the belfry ticks on this beat. */
  belfry: { bpm: 120, beat: "9 . . . . . . . 6 . . . . . . .", more: ". . . . 7 . . . . . . . 7 . . 4", most: "5 . 3 . 5 . 3 . 5 . 3 . 5 . 3 3" },
};
export const LAIR_NAMES = Object.keys(LAIRS);
export function themeOf(name, places) {
  if (name === "fire") return FIRE; if (name === "race") return RACE;
  return { ...LAIRS[name], level: 0.6, sing: 1.4, chords: places[name].chords,
    far: ["2 . . . . . . . . . . . . . . .", ". . . . . . . . 3 . . . . . . ."], pulse: "9 . 4 . 6 . 4 . 7 . 4 . 6 . 4 .",
    bright: ["3 . . 4 . . 5 . 4 . . 3 . . 4 .", "5 . . 4 . . 3 . 4 . . 5 . . 3 ."], brush: null };
}

const num = (c) => Number(c) / 9;
/* A theme's layers and its two ends, as arrays of samples. */
export function compose(theme, rate = 24000) {
  const beat = 60 / theme.bpm, beats = BARS * BAR, layers = {};
  const make = (channels, write) => { const s = sheet(rate, beat, beats, channels); for (let bar = 0; bar < BARS; bar++) write(s, bar * BAR, theme.chords[Math.floor(bar / 2)], bar); return s.done(); };
  /* A root, put where a small speaker can say it. */
  const root = (ch) => { let r = ch[0]; while (r < 43) r += 12; return r; };
  layers.calm = make(2, (s, b, ch, bar) => {
    if (bar % 2 === 0) { s.hold(b, 8, root(ch), 0.036); s.hold(b, 8, ch[1] - 12, 0.023, -0.5); s.hold(b, 8, ch[2] - 12, 0.02, 0.5); s.hold(b, 8, ch[3] - 12, 0.015, 0); }
    at16(theme.far[bar % theme.far.length], (o, v, i) => s.pluck(b + o, ch[+v], 0.026, { half: 0.3, room: 0.8, x: i % 8 < 4 ? -0.4 : 0.4 }));
    if (theme.walk) at16(theme.walk, (o, v) => s.low(b + o, root(ch), 0.07 * num(v), { half: 0.12 }));
  });
  if (theme.beat) {
    layers.beat = make(1, (s, b) => at16(theme.beat, (o, v) => s.drum(b + o, 92, 0.13 * num(v), { half: 0.085 })));
    layers.more = make(1, (s, b) => at16(theme.more, (o, v) => s.drum(b + o, 168, 0.12 * num(v), { half: 0.06, tap: 0.16 })));
    layers.most = make(1, (s, b) => at16(theme.most, (o, v, i) => { s.brush(b + o, 0.22 * num(v), { dark: 0.6 }); if (i % 8 === 6) s.drum(b + o, 262, 0.04, { half: 0.04 }); }));
  }
  layers.near = make(1, (s, b, ch) => at16(theme.pulse, (o, v) => s.low(b + o, root(ch), 0.17 * (theme.push || 1) * num(v), { half: 0.075, a: 0.02 })));
  layers.last = make(2, (s, b, ch, bar) => {
    at16(theme.bright[bar % 2], (o, v, i) => s.pluck(b + o, ch[+v] + 12, 0.05 * (theme.sing || 1), { half: 0.11, room: 0.5, x: i % 4 < 2 ? -0.35 : 0.35 }));
    if (theme.brush) at16(theme.brush, (o, v, i) => s.brush(b + o, 0.24 * num(v), { x: i % 2 ? 0.3 : -0.3 }));
    /* A heart: two soft thumps on every beat. */
    if (theme.heart) for (let q = 0; q < 4; q++) { s.drum(b + q, 74, 0.15, { half: 0.06, tap: 0.03 }); s.drum(b + q + 0.27, 62, 0.1, { half: 0.07, tap: 0.02 }); }
    if (theme.beat) for (let q = 0; q < 8; q++) s.brush(b + q / 2 + 0.25, 0.12, { x: 0.3 });
  });
  const end = (write) => { const s = sheet(rate, 0.15, 8, 2, 3); write(s, root(theme.chords[0])); return s.done(false); };
  const win = end((s, r) => { [12, 19, 24, 28, 31, 36].forEach((n, i) => s.pluck(i, r + n - (r > 48 ? 12 : 0), 0.11, { half: 0.3, room: 0.6, x: (i % 2 - 0.5) * 0.6 })); s.low(0, r, 0.14, { half: 0.3 }); for (const [n, x] of [[0, 0], [7, -0.4], [12, 0.4], [16, 0]]) s.hold(5, 10, r + n, 0.06, x); });
  const loss = end((s, r) => { [19, 17, 15, 12].forEach((n, i) => s.pluck(i * 1.7, r + n, 0.11, { half: 0.26, room: 0.6 })); for (const [n, x] of [[0, 0], [7, -0.3], [15, 0.3]]) s.hold(5, 9, r + n - (n === 15 ? 12 : 0), 0.055, x); });
  return { layers, win, loss, rate, beat, beats, bpm: theme.bpm, level: theme.level, chords: theme.chords, secs: beats * beat };
}
