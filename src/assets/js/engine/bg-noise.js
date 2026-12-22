/* The background sounds made in the browser (the owner's answers of
   7 November 2026, part C; notes/reading-features-plan.md, C2.1):
   white, pink and brown noise, and rain, a fan and waves made from them.
   Written fresh for this site; nothing here is copied from any project.

   How. Each sound is one stereo buffer that loops with no seam by
   construction. The noise is built in the frequency domain: every
   frequency gets its strength (flat for white, falling 3 dB an octave
   for pink, 6 dB for brown) and a random phase, and an inverse FFT turns
   that into sound. A signal made of whole cycles over the buffer joins
   its end to its start with no step, so it repeats with no click. The
   two ears get independent noise (one FFT makes both: one channel in the
   real part, the other in the imaginary part), so it sounds wide.

   The textures keep that property: the rain's drops are added round the
   buffer (a drop near the end finishes at the start), the fan's hum and
   slow wobble have whole cycles over the buffer, and the waves' swells
   are a sequence of swells whose lengths add up to the buffer exactly.

   Pure functions with no browser in them, so the build of a buffer runs
   in a worker (bg-noise-worker.js) and the gate (check-background-sound)
   measures the very same code in Node: the slope of each color, the
   join, the loudness. */

export const NOISE_IDS = ["white", "pink", "brown", "rain", "fan", "waves"];

/* Samples in a buffer: 2^20, about 22 seconds at 48 kHz (24 at 44.1);
   the waves get twice that, so the swells do not repeat too soon. */
export const NOISE_LENGTH = 1 << 20;
const LENGTH = { waves: 1 << 21 };
export const noiseLength = (id) => LENGTH[id] || NOISE_LENGTH;

/* The loudness of every sound, as the RMS of its samples, chosen by ear
   and by measure (ffmpeg's EBU R128 meter, scripts/make-bg-audio.mjs
   --noise) to sit at the same loudness as the recordings, which the
   cutting script evens to -20 LUFS. White noise has more of the
   frequencies the ear hears best, so the same loudness is a lower RMS. */
export const NOISE_RMS = { white: 0.049, pink: 0.0623, brown: 0.1147, rain: 0.0675, fan: 0.0948, waves: 0.0802 };

/* A small seeded random generator (mulberry32), so a sound is the same
   every time and the gate can measure it. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* An in-place radix-2 FFT of a complex signal (re, im), its length a
   power of two. `inverse` runs it backward, without the 1/n. */
export function fft(re, im, inverse = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let t = re[i]; re[i] = re[j]; re[j] = t;
      t = im[i]; im[i] = im[j]; im[j] = t;
    }
  }
  const sign = inverse ? 1 : -1;
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1;
    const ang = (sign * 2 * Math.PI) / len;
    const wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < half; k++) {
        const a = i + k, b = a + half;
        const xr = re[b] * cr - im[b] * ci;
        const xi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - xr; im[b] = im[a] - xi;
        re[a] += xr; im[a] += xi;
        const nr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = nr;
      }
    }
  }
}

/* Two independent noises of length n whose spectrum follows shape(f),
   an amplitude for each frequency in Hz. The two channels share the
   frequencies' strengths and differ in their phases. */
export function shapedPair(n, sr, shape, random) {
  const re = new Float64Array(n), im = new Float64Array(n);
  /* Channel A's spectrum is X, channel B's is Y, both Hermitian (so each
     is real). Their sum X + iY, inverted, gives A in the real part and
     B in the imaginary part. */
  for (let k = 1; k < n / 2; k++) {
    const amp = shape((k * sr) / n);
    if (!amp) continue;
    const pa = random() * 2 * Math.PI, pb = random() * 2 * Math.PI;
    const xr = amp * Math.cos(pa), xi = amp * Math.sin(pa);
    const yr = amp * Math.cos(pb), yi = amp * Math.sin(pb);
    /* Bin k holds X[k] + iY[k]; bin n-k holds conj(X[k]) + i conj(Y[k]). */
    re[k] = xr - yi; im[k] = xi + yr;
    re[n - k] = xr + yi; im[n - k] = -xi + yr;
  }
  fft(re, im, true);
  const a = new Float32Array(n), b = new Float32Array(n);
  for (let i = 0; i < n; i++) { a[i] = re[i]; b[i] = im[i]; }
  return [a, b];
}

/* Spectral shapes. A gentle high-pass at 20 Hz under every color, so no
   sound pushes a speaker with what nobody hears. */
const highpass = (f, fc = 20) => { const r = (f / fc) ** 2; return r / (1 + r); };
const lowpass = (f, fc) => 1 / Math.sqrt(1 + (f / fc) ** 4);
export const SHAPES = {
  white: (f) => highpass(f),
  pink: (f) => highpass(f) / Math.sqrt(f),
  brown: (f) => highpass(f) / f,
};

export function rms(chs) {
  let s = 0, n = 0;
  for (const c of chs) { for (let i = 0; i < c.length; i++) s += c[i] * c[i]; n += c.length; }
  return Math.sqrt(s / n);
}
/* Scale to an RMS; `clip` keeps the final samples inside [-1, 1]. */
function scaleTo(chs, target, clip = false) {
  const g = target / (rms(chs) || 1);
  for (const c of chs) for (let i = 0; i < c.length; i++) c[i] = clip ? Math.max(-1, Math.min(1, c[i] * g)) : c[i] * g;
  return chs;
}

/* A biquad band-pass (the cookbook's constant-peak form), run over a
   short buffer: the rain's drops. */
function bandpass(x, sr, f0, q) {
  const w = (2 * Math.PI * f0) / sr, al = Math.sin(w) / (2 * q), cw = Math.cos(w);
  const a0 = 1 + al, b0 = al / a0, b2 = -al / a0, a1 = (-2 * cw) / a0, a2 = (1 - al) / a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) {
    const v = b0 * x[i] + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}

/* Rain: a soft pink bed, darker above 7 kHz; a faint high hiss; and many
   drops, each a short burst of noise rung through a narrow band at a
   random pitch, at random times and places between the ears. */
function rain(n, sr, random) {
  const [l, r] = shapedPair(n, sr, (f) => SHAPES.pink(f) * lowpass(f, 7000), random);
  const [hl, hr] = shapedPair(n, sr, (f) => (f > 5000 ? highpass(f) * lowpass(f, 12000) : 0), random);
  scaleTo([l, r], 1);
  scaleTo([hl, hr], 0.18);
  for (let i = 0; i < n; i++) { l[i] += hl[i]; r[i] += hr[i]; }
  const drops = Math.round((n / sr) * 38);
  const len = Math.round(0.035 * sr);
  for (let d = 0; d < drops; d++) {
    const burst = new Float32Array(len);
    const tau = (0.004 + random() * 0.008) * sr;
    for (let i = 0; i < len; i++) burst[i] = (random() * 2 - 1) * Math.exp(-i / tau);
    const rung = bandpass(burst, sr, 1800 + random() * 4200, 3 + random() * 6);
    const at = Math.floor(random() * n);
    /* Most drops are faint and a few are near: a level spread over
       about 20 dB. */
    const level = 2.2 * Math.pow(10, -random() * 1.0);
    const pan = random();
    const gl = level * Math.cos(pan * Math.PI / 2), gr = level * Math.sin(pan * Math.PI / 2);
    for (let i = 0; i < len; i++) {
      const j = (at + i) % n;
      l[j] += rung[i] * gl; r[j] += rung[i] * gr;
    }
  }
  return [l, r];
}

/* A fan: brown noise with little above 900 Hz, a faint hum at the blade
   rate and its double, and a very slow wobble in level. The hum and the
   wobble are whole cycles over the buffer, so they join too. */
function fan(n, sr, random) {
  const [l, r] = shapedPair(n, sr, (f) => SHAPES.brown(f) * lowpass(f, 900) * (f < 40 ? highpass(f, 40) : 1), random);
  scaleTo([l, r], 1);
  const cycles = (hz) => Math.round((hz * n) / sr);
  const hum = cycles(47), hum2 = cycles(94), wob = Math.max(1, cycles(1 / 7));
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const h = 0.05 * Math.sin(2 * Math.PI * hum * t) + 0.025 * Math.sin(2 * Math.PI * hum2 * t + 1);
    const g = 1 + 0.07 * Math.sin(2 * Math.PI * wob * t);
    l[i] = (l[i] + h) * g; r[i] = (r[i] + h) * g;
  }
  return [l, r];
}

/* Waves: the same noise in two shades, bright (pink) and dark (brown,
   with little above 1.2 kHz), made with the same phases so that mixing
   them moves the brightness smoothly. A swell of 6 to 12 seconds rises
   for two fifths of its length and falls for the rest, louder and
   brighter at its top; the swells' lengths are scaled to fill the buffer
   exactly. */
function waves(n, sr, random) {
  const seed = Math.floor(random() * 2 ** 32);
  const [bl, br] = shapedPair(n, sr, (f) => SHAPES.pink(f) * lowpass(f, 9000), rng(seed));
  const [dl, dr] = shapedPair(n, sr, (f) => SHAPES.brown(f) * lowpass(f, 1200), rng(seed));
  scaleTo([bl, br], 1);
  scaleTo([dl, dr], 1);
  const total = n / sr;
  const lens = [];
  let sum = 0;
  while (sum < total - 6) { const d = 6 + random() * 6; lens.push(d); sum += d; }
  const k = total / sum;
  const peaks = lens.map(() => 0.65 + random() * 0.35);
  const env = new Float32Array(n);
  let at = 0;
  for (let s = 0; s < lens.length; s++) {
    const len = Math.round(lens[s] * k * sr);
    const end = s === lens.length - 1 ? n : Math.min(n, at + len);
    const span = end - at, rise = span * 0.4;
    for (let i = at; i < end; i++) {
      const p = i - at;
      /* A raised cosine up, and a longer one down, from 0.22 of the top. */
      const u = p < rise ? 0.5 - 0.5 * Math.cos(Math.PI * p / rise) : 0.5 + 0.5 * Math.cos(Math.PI * (p - rise) / (span - rise));
      env[i] = 0.22 + (peaks[s] - 0.22) * u;
    }
    at = end;
  }
  const l = new Float32Array(n), r = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const e = env[i], b = Math.min(1, Math.max(0, (e - 0.22) / 0.78)) ** 1.5;
    l[i] = e * (b * bl[i] + (1 - b) * dl[i]);
    r[i] = e * (b * br[i] + (1 - b) * dr[i]);
  }
  return [l, r];
}

/* One sound's two channels, at the sample rate given, its loudness set. */
export function buildNoise(id, sr, seed = 0x6754) {
  const n = noiseLength(id);
  const random = rng(seed + NOISE_IDS.indexOf(id) * 7919);
  let chs;
  if (id === "rain") chs = rain(n, sr, random);
  else if (id === "fan") chs = fan(n, sr, random);
  else if (id === "waves") chs = waves(n, sr, random);
  else if (SHAPES[id]) chs = shapedPair(n, sr, SHAPES[id], random);
  else throw new Error(`No such sound: ${id}`);
  return scaleTo(chs, NOISE_RMS[id], true);
}
