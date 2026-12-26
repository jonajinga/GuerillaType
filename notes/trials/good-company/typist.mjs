/* The hand: a trial of the typist in plans/good-company.md, section 6.
 *
 * It turns a text, a speed, a manner, and a seed into a timeline: where
 * the cursor is at each moment. It is always the same for the same
 * inputs, on every machine: it uses whole-number mixing for its draws
 * and plain arithmetic for its times, and no function whose last digit
 * may differ between engines.
 *
 * What it gives out is `pace`: where the hand stands five times a
 * second, which is what a lane or a car needs and what a room passes on
 * about a person. It gives out no key and no time of a key, so nothing
 * it gives can be made into a keystroke log. It imports nothing.
 *
 * `type`, the keys themselves, is opened here for the trial to measure.
 * The site's module would keep it inside and give out `pace`, `where`,
 * and `finishMs` alone.
 *
 * A trial, kept out of the build. Written fresh for this plan. */

export const MODEL = 1;

/* Draws. A string becomes a number; a number becomes a stream. */
export function seedOf(text) {
  let h = 0x9e3779b1 | 0;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 0x85ebca6b);
    h ^= h >>> 15;
  }
  return h >>> 0;
}
function stream(seed) {
  let a = (seed ^ 0x6a09e667) >>> 0;
  let b = (Math.imul(seed, 0x2c1b3c6d) ^ 0xbb67ae85) >>> 0;
  const next = () => {
    a = (a + 0x9e3779b9) >>> 0;
    let x = a ^ b;
    x = Math.imul(x ^ (x >>> 16), 0x21f0aaad);
    x = Math.imul(x ^ (x >>> 15), 0x735a2d97);
    b = (b + (x ^ (x >>> 15))) >>> 0;
    return (x ^ (x >>> 15)) >>> 0;
  };
  for (let i = 0; i < 4; i++) next();
  return { u: () => next() / 4294967296, n: (k) => next() % k };
}

/* The spread of one gap about its mean, in thousandths: 32 steps of a
   skewed curve, written out so that no engine has to compute it. TIGHT
   is a practiced hand; LOOSE is a new one, with a long right side. */
const TIGHT = [668, 716, 748, 773, 795, 814, 832, 849, 865, 880, 895, 910, 925, 940, 955, 970, 986, 1002, 1018, 1036, 1054, 1074, 1095, 1118, 1143, 1172, 1206, 1246, 1297, 1368, 1480, 1740];
const LOOSE = [412, 478, 526, 566, 602, 636, 668, 699, 730, 761, 792, 824, 857, 891, 927, 965, 1005, 1048, 1094, 1145, 1201, 1264, 1335, 1418, 1516, 1636, 1789, 1994, 2290, 2770, 3700, 5400];

/* A plain board for the trial: which hand and finger takes each key.
   The site would ask its own layouts for this (engine/layouts.js). */
const ROWS = ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"];
const FINGERS = [[1, 1, 2, 3, 4, 4, 5, 5, 6, 7, 8, 8, 8], [1, 2, 3, 4, 4, 5, 5, 6, 7, 8, 8, 8, 8], [1, 2, 3, 4, 4, 5, 5, 6, 7, 8, 8], [1, 2, 3, 4, 4, 5, 5, 6, 7, 8]];
const SHIFTED = { "~": "`", "!": "1", "@": "2", "#": "3", $: "4", "%": "5", "^": "6", "&": "7", "*": "8", "(": "9", ")": "0", _: "-", "+": "=", "{": "[", "}": "]", "|": "\\", ":": ";", '"': "'", "<": ",", ">": ".", "?": "/" };
const KEYS = new Map();
ROWS.forEach((row, r) => [...row].forEach((ch, c) => KEYS.set(ch, { row: r, col: c, finger: FINGERS[r][c] })));
export function plainBoard(ch) {
  if (ch === " ") return { row: 4, col: 5, finger: 9, shift: false };
  const low = ch.toLowerCase();
  const base = SHIFTED[ch] || low;
  const k = KEYS.get(base);
  if (!k) return null;
  return { ...k, shift: ch !== low || !!SHIFTED[ch] };
}
const NEAR = (ch, board) => {
  const k = board(ch);
  if (!k || k.row > 3) return null;
  const row = ROWS[k.row];
  const side = [row[k.col - 1], row[k.col + 1]].filter(Boolean);
  return side.length ? side : null;
};

/* Letters from the commonest to the rarest, and words a practiced hand
   types as one movement. The site would take both from its own lists
   for each language. */
const ORDER = "etaoinshrdlcumwfgypbvkjxqz";
const COMMON = new Set("the of and to a in is it you that he was for on are with as his they be at one have this from or had by but what all were we when your can said there use an each which she do how their if will up other about out many then them so some her would make like him into time has look two more go see no way could my than first been who its now find long down day did get come made may".split(" "));

/* The manners. `shape` is the gap's size from the first key to the
   last; above 1 is slow. `care` is the share of keys struck right. */
export const MANNERS = {
  steady: { shape: [1, 1, 1], care: 0.985, wander: 0.5, pause: 0.4, form: 0 },
  lead: { shape: [1.03, 1, 0.98], care: 0.975, wander: 0.8, pause: 0.6, form: 0.01 },
  careful: { shape: [1.08, 1, 0.94], care: 0.995, wander: 0.7, pause: 0.8, form: 0.015 },
  quick: { shape: [0.86, 1.02, 1.14], care: 0.94, wander: 1.3, pause: 1.2, form: 0.03 },
  late: { shape: [1.2, 0.98, 0.84], care: 0.965, wander: 1.4, pause: 1.6, form: 0.025, burst: 1.6, wait: 9 },
  new: { shape: [1.1, 1, 0.97], care: 0.95, wander: 1.2, pause: 1.6, form: 0.03 },
};

const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
const lerp = (a, b, t) => a + (b - a) * t;

/* The time the whole text takes, before the timeline is made: a
   formula, so that a service can place a pacer without running it. */
export function finishMs(chars, wpm, manner, seed) {
  const m = MANNERS[manner] || MANNERS.steady;
  const swing = m.form ? (stream(seed ^ 0x51ed).u() * 2 - 1) * m.form : 0;
  const ms = (12000 * chars / wpm) * (1 + swing);
  return Math.max(1, Math.round(ms));
}

/* The timeline. Returns { ms, events, keys, wrong, acc }.
   An event is [t, kind, pos]: kind 0 a right key, 1 a wrong key,
   2 a backspace; pos is how many letters stand in the field after it,
   and `good` letters of those are right (the fourth entry). */
export function type(text, { wpm = 40, manner = "steady", seed = 1, board = plainBoard } = {}) {
  const m = MANNERS[manner] || MANNERS.steady;
  const r = stream(seedOf(text) ^ Math.imul(seed, 0x9e3779b1) ^ (wpm << 8) ^ MODEL);
  const e = clamp((wpm - 15) / 65, 0, 1); // how practiced the hand is
  const n = text.length;
  const gaps = []; // [units, kind, pos, good]
  let drift = 0;
  let after = 0; // keys left of the slowing that follows a mistake
  let prev = null;
  let wordStart = 0;
  let word = "";
  const wordAt = (i) => {
    let j = i;
    while (j < n && text[j] !== " ") j++;
    return text.slice(i, j).toLowerCase().replace(/[^a-z']/g, "");
  };
  const gapFor = (i, ch, first) => {
    const k = board(ch);
    let g = 1;
    if (!k) g = 1.6;
    else {
      if (prev && k.finger < 9 && prev.finger < 9) {
        const sameHand = (k.finger <= 4) === (prev.finger <= 4);
        let c = 1;
        if (!sameHand) c = 0.88;
        else if (k.finger !== prev.finger) c = 1 + 0.05 * Math.abs(k.row - prev.row);
        else if (k.row === prev.row && k.col === prev.col) c = 1.08;
        else c = 1.3 + 0.06 * Math.abs(k.row - prev.row);
        g *= 1 + e * (c - 1);
      }
      if (k.finger === 1 || k.finger === 8) g *= 1 + 0.06 * e;
      if (k.row === 0) g *= 1.25;
      if (k.shift) g *= 1.45;
      if (k.finger === 9) g *= 0.95;
      const rank = ORDER.indexOf(ch.toLowerCase());
      if (rank >= 0) g += (1 - e) * 1.2 * (rank / 25); // looking for the key
    }
    if (first) {
      const hard = clamp((word.length - 5) / 6, 0, 1);
      g *= 1.14 + (1 - e) * 0.3 + hard * 0.3;
      if (r.u() < (0.015 + 0.04 * (1 - e)) * m.pause) g += 1.5 + r.u() * 4;
    } else if (COMMON.has(word)) g *= 1 - 0.15 * e * (m.burst || 1);
    else if (m.burst) g *= 1 + 0.12 * (m.burst - 1);
    drift = drift * 0.97 + (r.u() - 0.5) * 0.11 * m.wander;
    g *= 1 + clamp(drift, -0.3, 0.3);
    const q = r.n(32);
    g *= lerp(TIGHT[q], LOOSE[q], (1 - e) * 0.6) / 1000;
    if (i < 6) g *= 1 + 0.25 * (6 - i) / 6; // a start that is not a sprint
    if (after > 0) { g *= 1.15; after--; }
    const x = n > 1 ? i / (n - 1) : 0;
    g *= x < 0.5 ? lerp(m.shape[0], m.shape[1], x * 2) : lerp(m.shape[1], m.shape[2], x * 2 - 1);
    prev = k;
    return { g, fast: q < 8 };
  };
  let i = 0;
  let wrong = 0;
  while (i < n) {
    const ch = text[i];
    const first = i === wordStart;
    if (first) word = wordAt(i);
    const before = prev;
    let { g, fast } = gapFor(i, ch, first);
    if (i === 1 && m.wait) g += m.wait; // a late start
    const k = board(ch);
    let risk = 1 - (m.care + (1 - m.care) * 0.5 * e);
    if (fast) risk *= 1.5;
    if (k && before && k.finger === before.finger) risk *= 1.3;
    const slip = i > 0 && ch !== " " && NEAR(ch, board) && r.u() < risk;
    if (!slip) {
      gaps.push([g, 0, i + 1, i + 1]);
      if (ch === " ") wordStart = i + 1;
      i++;
      continue;
    }
    /* A mistake and its mending: a wrong key, perhaps a few more keys
       before it is seen, a stop, backspaces at an even beat, and the
       letters again, a little slower. */
    wrong++;
    const d = r.u();
    let more = d < 0.55 ? 0 : d < 0.8 ? 1 : d < 0.95 ? 2 : 3;
    more = Math.min(more, n - i - 1);
    gaps.push([g, 1, i + 1, i]);
    for (let j = 1; j <= more; j++) gaps.push([gapFor(i + j, text[i + j], false).g, 1, i + 1 + j, i]);
    gaps.push([1.2 + r.u() * 1.6 + (1 - e), 2, i + more, i]);
    for (let j = more - 1; j >= 0; j--) gaps.push([0.62, 2, i + j, i]);
    after = 3;
    prev = null;
    // the letter is typed again on the next turn of the loop
    const again = gapFor(i, ch, false).g;
    gaps.push([again, 0, i + 1, i + 1]);
    if (ch === " ") wordStart = i + 1;
    i++;
  }
  /* Scale to the promised time, in whole milliseconds. The
     first key falls at 0: a pacer's clock starts with its first key,
     as a person's does. */
  const total = finishMs(n, wpm, manner, seedOf(text) ^ seed);
  let sum = 0;
  for (let j = 1; j < gaps.length; j++) sum += gaps[j][0];
  const events = [];
  let acc = 0;
  let last = -1;
  for (let j = 0; j < gaps.length; j++) {
    if (j > 0) acc += gaps[j][0];
    let t = sum ? Math.round((acc / sum) * total) : 0;
    if (t <= last) t = last + 1;
    last = t;
    events.push([t, gaps[j][1], gaps[j][2], gaps[j][3]]);
  }
  const keys = events.filter((ev) => ev[1] !== 2).length;
  return { ms: last, promised: total, events, keys, wrong, acc: keys ? (keys - events.filter((ev) => ev[1] === 1).length) / keys : 1 };
}

/* What the site's module gives out: where the hand stands every EVERY
   milliseconds, as [ms, letters right, letters in the field], and at
   its last moment. */
export const EVERY = 200;
export function pace(text, opts = {}) {
  const run = type(text, opts);
  const samples = [];
  let k = 0;
  for (let t = 0; t < run.ms; t += EVERY) {
    while (k < run.events.length && run.events[k][0] <= t) k++;
    samples.push(k ? [t, run.events[k - 1][3], run.events[k - 1][2]] : [t, 0, 0]);
  }
  samples.push([run.ms, text.length, text.length]);
  return { ms: run.ms, samples };
}
/* Where a pace stands at a moment, between two of its samples: `good`
   letters right, as a lane draws it, and `slip`, whether a wrong letter
   stands in the field. */
export function where(samples, t) {
  let lo = 0, hi = samples.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (samples[mid][0] <= t) lo = mid + 1; else hi = mid; }
  if (!lo) return { good: 0, slip: false };
  const a = samples[lo - 1], b = samples[lo];
  if (!b) return { good: a[1], slip: false };
  const f = (t - a[0]) / (b[0] - a[0]);
  return { good: a[1] + Math.max(0, b[1] - a[1]) * f, slip: a[2] > a[1] };
}

/* For the trial: where the keys themselves stand at a moment. */
export function at(events, t) {
  let lo = 0, hi = events.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (events[mid][0] <= t) lo = mid + 1; else hi = mid; }
  if (!lo) return { good: 0, pos: 0 };
  return { good: events[lo - 1][3], pos: events[lo - 1][2] };
}
