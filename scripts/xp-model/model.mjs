/* A skill model for XP and levels: the prototype of notes/xp-model.md.

   Node only. Nothing on the site imports this file, and it changes no
   behavior. It holds the math the notes propose, so the numbers in the
   notes come from code that runs, and so the code the site would ship
   can be checked against it.

   The idea in one paragraph. Today XP counts practice: every run adds
   points and nothing takes them away. This model measures ability
   instead. It keeps, for each keyboard layout and each kind of input
   (a physical keyboard or a touch screen), a small table: the person's
   recent pace, and how much slower or faster, and how much more or
   less often missed, each key and each pair of keys is than that pace,
   over their recent presses of each. From that table it
   predicts how fast they would type a fixed reference text in their
   language (the language's 1k word list, common words weighted the
   most). That prediction is the "effective speed": speed with every
   mistake charged the time it takes to fix it. Levels are bands of
   effective speed. XP is effective speed plus key mastery, word list
   mastery and consistency, each with a stated weight. Because the
   table is a window of recent presses, it rises when the person gets
   faster and falls when they get slower, and because it is never
   touched by the clock, it does not fall while they are away.

   Pure: plain objects in and out, no storage, no DOM, no clock except
   the times handed in. The data shapes are small arrays so their stored
   size can be measured (see sizeOf). */

/* ------------------------------------------------------------------ */
/* Parameters. Every number the notes mention is here, with its reason. */

export const PARAMS = {
  /* How many recent presses each entry remembers. Past the cap, older
     presses fade by (cap - w) / n per new press of weight w, the same
     sliding window engine/adaptive.js uses since 1 November 2026. A
     pair of keys is typed far less often than a single key, so its
     window is shorter in presses but similar in days. */
  CAP_KEY: 200,
  CAP_BG: 100,
  /* The pace window: about seven one-minute runs at 60 wpm. Short
     enough that the rating follows a real change within a few days of
     practice, long enough that one run is a seventh of it. */
  PACE_CAP: 3000,

  /* Prior weight, in presses. An estimate with n presses behind it is
     (n * measured + N0 * prior) / (n + N0): a pair seen twice leans on
     what the key alone says, a pair seen a hundred times speaks for
     itself. */
  N0: 4,
  /* Misses are rare, so their prior weighs more: 40 presses. A pair
     missed once in its first ten presses is not yet a pair missed one
     time in ten. */
  N0_ERR: 40,

  /* Priors, as ratios to the level above. A key with no evidence is
     taken to be 50% slower than the person's pace and missed twice as
     often; a pair with none, 10% slower than its key and missed 1.5
     times as often. Cautious on purpose: typing only easy words cannot
     lift the rating, because the keys and pairs those words leave out
     stay at the cautious guess until they are shown. N0 presses of
     evidence weigh as much as the prior. */
  KEY_PRIOR_T: 1.5,
  KEY_PRIOR_E: 2,
  PAIR_PRIOR_T: 1.1,
  PAIR_PRIOR_E: 1.5,

  /* Each mistake is charged this many keystrokes of time: the wrong
     key, a backspace, the right key, and about one more to notice. */
  LAMBDA: 4,

  /* Keystroke intervals vary by about 45% around their mean; used only
     for the uncertainty band. */
  KEY_CV: 0.45,

  /* Damping. A run is compared with what the table predicts for that
     very text. Ordinary runs differ from the prediction by about 12%
     (on a log scale); a run further off than HUBER_K of those counts
     with weight HUBER_K / |z|. One awful run moves the table a little,
     three in a row move it a lot. Symmetric: a surprisingly good run
     is damped the same way. */
  RUN_SIGMA: 0.12,
  HUBER_K: 2,
  /* The table needs this many presses before it can judge a run. */
  DAMP_AFTER_KEYS: 500,

  /* Runs shorter than this many seconds of typing feed nothing. The
     site's own minimum to count a run is 20 keystrokes and 5 seconds
     (engine/typing-engine.js); a skill estimate wants a little more. */
  MIN_SECONDS: 10,
  /* The pace, which sets the speed, is measured only on runs of this
     many seconds or more. Shorter runs still teach the table which keys
     and pairs are hard (those are ratios within a run, and a sprint
     does not change them), but a ten-second sprint is faster than
     anyone can keep up, and a rating built from sprints alone was two
     levels above the same person's one-minute speed. */
  PACE_MIN_SECONDS: 30,

  /* Before this many presses in a track, the rating is provisional and
     no level is shown. About four one-minute tests at 40 wpm. */
  PROVISIONAL_KEYS: 800,

  /* Levels: one every 5 wpm of effective speed. Level 1 is 0 to 5 wpm,
     level 13 is 60 to 65. A level is lost only when the speed falls a
     full 1 wpm under its floor, so a level does not flicker. */
  LEVEL_STEP: 5,
  LEVEL_HYSTERESIS: 2,

  /* Mastery targets. A key is solid at TARGET_WPM when its time is at
     or under the time a key takes at that speed and it is missed 5% of
     the time or less, on 20 presses or more. A word is mastered when
     the table predicts it at TARGET_WPM or faster and at 95% accuracy
     or better (one key in twenty), with every pair in it seen
     WORD_MIN_N times. A stricter 97% made the share jump by a third
     from one run to the next for a typist whose misses sit near 3%. */
  TARGET_WPM: 40,
  SOLID_KEY_ERR: 0.05,
  SOLID_KEY_N: 20,
  WORD_ACC: 0.95,
  WORD_MIN_N: 5,

  /* XP = 100 x effective wpm + 1000 x key mastery + 1000 x list
     mastery + 5 x consistency. Speed dominates: 60 wpm is 6,000 XP,
     and the three others add up to 2,500 at most. */
  XP_PER_WPM: 100,
  XP_KEYS: 1000,
  XP_LIST: 1000,
  XP_PER_CONS: 5,

  /* Consistency is an average of counted runs, the newest weighted by
     this much. */
  CONS_ALPHA: 0.1,
};

/* ------------------------------------------------------------------ */
/* Which runs feed the model. */

/* Why a run feeds nothing, or null when it feeds. The same spirit as
   the rules for bests (engine/test-rules.js): a flagged run counts
   toward nothing; an assisted run's errors do not mean what errors
   mean; a modifier (backward, mirror) changes what a key is. Practice
   modes feed it: a lesson or a drill is real typing. */
export function skipReason(run, P = PARAMS) {
  if (!run) return "none";
  if (run.failed) return "failed";
  if (run.suspect) return "flagged";
  if (run.rule === "assisted") return "assisted";
  if (run.mods) return "modified";
  if (run.ime) return "ime";
  if (!(run.seconds >= P.MIN_SECONDS)) return "short";
  if (!Array.isArray(run.keys) || run.keys.length < 20) return "short";
  return null;
}

/* The track a run belongs to: one rating per layout and kind of input. */
export const trackId = (layout, input = "keyboard") => `${layout || "qwerty"}|${input === "touch" ? "touch" : "keyboard"}`;

/* ------------------------------------------------------------------ */
/* The table. */

/* The table has three levels, each a sliding window of recent presses:

     pace   the person's time for an average key, and their miss rate,
            over their last PACE_CAP presses in this track (a few days
            of practice);
     keys   each key's time RELATIVE to the run it was typed in, and
            its misses relative to the pace: "e" at 0.8 of your pace,
            "q" at 1.6;
     pairs  each pair's time and misses relative to its second key:
            "ed" at 0.9 of your "d", "ce" at 1.3 of your "e".

   Why relative. A pair like "xq" is typed a few times a month. Kept as
   a plain time, it would hold the speed the person had when they last
   typed it, and a learner's rating would trail their real speed by
   weeks (the first version of this file did: 5 wpm behind at day 60).
   Kept as a ratio, it keeps only what is particular to the pair, which
   changes slowly, and takes its speed from the pace, which follows the
   person within a few runs. The same for misses.

   An entry is [n, err, expErr, ms, expMs, at]: presses, misses, the
   misses the level above expected over the same presses, the time
   taken and the time the level above expected, and the time of the
   newest press in ms. The pace is [n, err, 0, ms, nMs, at]: its own
   time is a plain sum over nMs presses that had a usable time. */
export function newTrack() {
  return { pace: [0, 0, 0, 0, 0, 0], keys: {}, bg: {}, runs: [0, 0, 0], at: 0 };
}

const usable = (ms) => Number.isFinite(ms) && ms > 0 && ms < 2000;

/* One weighted press into a capped entry. At the cap, everything is
   scaled so the entry keeps `cap` presses' worth and its rates stay
   true: a sliding window in which the newest press counts most, the
   rule engine/adaptive.js uses since 1 November 2026. */
function addTo(e, cap, w, add) {
  const x = e ? e.slice() : [0, 0, 0, 0, 0, 0];
  if (x[0] + w > cap) {
    const f = Math.max(0, cap - w) / x[0];
    for (let i = 0; i < 5; i++) x[i] *= f;
  }
  x[0] += w;
  for (let i = 1; i < 5; i++) x[i] += w * (add[i] || 0);
  x[5] = Math.max(x[5], add[5] || 0);
  return x;
}

/* The pace: { ms, err, n }. A track with nothing in it reads as 300 ms a
   key (40 wpm) and 5% misses; nothing is shown until it has evidence. */
export function pace(t) {
  const p = t.pace;
  return { ms: p[4] > 0 ? p[3] / p[4] : 300, err: p[0] > 0 ? (p[1] + 0.5) / (p[0] + 10) : 0.05, n: p[0] };
}

/* A child's estimate from its parent's: time = parent x the child's
   ratio, shrunk toward `prior` with weight N0 presses; misses = the
   parent's rate x the child's observed-over-expected ratio, shrunk the
   same way. */
function rawRatio(e) {
  return e && e[4] > 0 ? e[3] / e[4] : 1;
}
function ratioT(e, priorT, P) {
  if (!e || e[0] <= 0) return priorT;
  const rT = e[4] > 0 ? e[3] / e[4] : priorT;
  return (e[0] * rT + P.N0 * priorT) / (e[0] + P.N0);
}
function relative(e, parent, priorT, priorE, P) {
  if (!e || e[0] <= 0) return { ms: parent.ms * priorT, err: Math.min(0.5, parent.err * priorE), n: 0 };
  const a = P.N0_ERR * parent.err;
  const ratioE = (e[1] + a * priorE) / (e[2] + a);
  return { ms: parent.ms * ratioT(e, priorT, P), err: Math.min(0.5, parent.err * ratioE), n: e[0] };
}

/* The estimate for one key: { ms, err, n }. */
export function keyEstimate(t, ch, P = PARAMS, pc = pace(t)) {
  return relative(t.keys[ch], pc, P.KEY_PRIOR_T, P.KEY_PRIOR_E, P);
}

/* The estimate for a pair "ab", from key b's. */
export function pairEstimate(t, ab, P = PARAMS, pc = pace(t), keyCache = null) {
  const b = ab.slice(-1);
  let kb = keyCache && keyCache[b];
  if (!kb) { kb = keyEstimate(t, b, P, pc); if (keyCache) keyCache[b] = kb; }
  return relative(t.bg[ab], kb, P.PAIR_PRIOR_T, P.PAIR_PRIOR_E, P);
}

/* What the table predicts for a list of presses, as an effective time
   per character. Used to judge a run against the table before it is
   fed in. */
function predictedEffMs(t, presses, P) {
  const pc = pace(t), cache = {};
  let ms = 0, err = 0, n = 0;
  for (const k of presses) {
    const est = k.prev ? pairEstimate(t, k.prev + k.ch, P, pc, cache) : keyEstimate(t, k.ch, P, pc);
    ms += est.ms; err += est.err; n++;
  }
  if (!n) return null;
  return (ms / n) * (1 + P.LAMBDA * (err / n));
}
function actualEffMs(presses, P) {
  let ms = 0, nMs = 0, miss = 0;
  for (const k of presses) {
    if (usable(k.ms)) { ms += k.ms; nMs++; }
    if (!k.ok) miss++;
  }
  if (!nMs) return null;
  return (ms / nMs) * (1 + P.LAMBDA * (miss / presses.length));
}

/* How much one run counts: 1 for an ordinary run, less for one far from
   what the table predicts (see RUN_SIGMA). Returns { w, z }. */
export function runWeight(t, presses, P = PARAMS) {
  if (pace(t).n < P.DAMP_AFTER_KEYS) return { w: 1, z: 0 };
  const pred = predictedEffMs(t, presses, P), act = actualEffMs(presses, P);
  if (!pred || !act) return { w: 1, z: 0 };
  const z = Math.log(act / pred) / P.RUN_SIGMA;
  return { w: Math.abs(z) > P.HUBER_K ? P.HUBER_K / Math.abs(z) : 1, z };
}

/* Feed one finished run into a track. Returns { track, used, reason,
   w, z }; the track handed in is not changed. `run.keys` is the list
   of presses: { prev, ch, ok, ms }, prev being the character before
   (null at the start of the run).

   Three passes, top down. First the run's own pace: its time per key
   with each key's known slowness taken out, so a run full of hard keys
   is not read as a slow run; that feeds the pace window. Then each key
   against the run's pace, and each pair against its key at the run's
   pace. Measuring keys against the run rather than against the long
   pace keeps a fast or slow day out of the ratios: the day moves the
   pace, once, and nothing else. */
export function feedRun(track, run, P = PARAMS) {
  const reason = skipReason(run, P);
  if (reason) return { track, used: false, reason, w: 0, z: 0 };
  const t = { pace: track.pace.slice(), keys: { ...track.keys }, bg: { ...track.bg }, runs: track.runs.slice(), at: track.at };
  const { w, z } = runWeight(track, run.keys, P);
  const at = Number(run.at) || 0;
  const presses = run.keys.filter((k) => typeof k.ch === "string" && k.ch.length === 1);
  /* Each key's measured ratio as the table stood before this run, with
     no prior in it: 1 for a key not yet seen. The cautious prior is for
     reading the table, never for writing it; a prior written into the
     ratios of a beginner's first weeks would stay in the rare keys'
     windows long after. */
  const before = {};
  const rk = (ch) => (before[ch] ??= rawRatio(track.keys[ch]));
  /* The run's own pace: its time per key, with each key's known
     slowness taken out (a run of hard keys is not a slow run). */
  let sumMs = 0, sumR = 0;
  for (const k of presses) if (usable(k.ms)) { sumMs += k.ms; sumR += rk(k.ch); }
  const runPace = sumR > 0 ? sumMs / sumR : pace(track).ms;
  if (run.seconds >= P.PACE_MIN_SECONDS) {
    for (const k of presses) {
      const ok = usable(k.ms);
      t.pace = addTo(t.pace, P.PACE_CAP, w, [0, k.ok ? 0 : 1, 0, ok ? k.ms / rk(k.ch) : 0, ok ? 1 : 0, at]);
    }
  }
  const pc = pace(t);
  for (const k of presses) {
    const ok = usable(k.ms);
    t.keys[k.ch] = addTo(t.keys[k.ch], P.CAP_KEY, w, [0, k.ok ? 0 : 1, pc.err, ok ? k.ms : 0, ok ? runPace : 0, at]);
  }
  const cache = {};
  for (const k of presses) {
    if (typeof k.prev !== "string" || k.prev.length !== 1) continue;
    let kb = cache[k.ch];
    if (!kb) kb = cache[k.ch] = keyEstimate(t, k.ch, P, { ...pc, ms: runPace });
    const ok = usable(k.ms), ab = k.prev + k.ch;
    t.bg[ab] = addTo(t.bg[ab], P.CAP_BG, w, [0, k.ok ? 0 : 1, kb.err, ok ? k.ms : 0, ok ? kb.ms : 0, at]);
  }
  if (Number.isFinite(run.cons)) {
    const [n, cons] = t.runs;
    const a = n === 0 ? 1 : Math.max(P.CONS_ALPHA, 1 / (n + 1)) * w;
    t.runs = [n + w, cons + a * (run.cons - cons), Math.max(t.runs[2], at)];
  }
  t.at = Math.max(t.at, at);
  return { track: t, used: true, reason: null, w, z };
}

/* ------------------------------------------------------------------ */
/* The reference text. */

/* A language's reference: the share of each pair of characters in its
   1k word list, read as running text ("the a to is ..."), with the word
   at rank r weighted 1 / r, which is roughly how often words of that
   rank turn up in real prose. Built once per language, at build time on
   the site. Returns { pairs: Map(ab -> p), chars: Map(ch -> p) }. */
export function buildReference(words) {
  const pairs = new Map(), chars = new Map();
  let total = 0;
  words.forEach((w, i) => {
    const f = 1 / (i + 1);
    const s = " " + String(w).toLowerCase();
    for (let j = 1; j < s.length; j++) {
      const ab = s[j - 1] + s[j];
      pairs.set(ab, (pairs.get(ab) || 0) + f);
      chars.set(s[j], (chars.get(s[j]) || 0) + f);
      total += f;
    }
    // The space after the word.
    const end = s[s.length - 1] + " ";
    pairs.set(end, (pairs.get(end) || 0) + f);
    chars.set(" ", (chars.get(" ") || 0) + f);
    total += f;
  });
  for (const [k, v] of pairs) pairs.set(k, v / total);
  for (const [k, v] of chars) chars.set(k, v / total);
  return { pairs, chars };
}

/* ------------------------------------------------------------------ */
/* The estimates. */

/* Effective speed on the reference text, with its parts and an
   uncertainty band. { wpm, grossWpm, acc, se, coverage, keys }. */
export function effectiveSpeed(t, ref, P = PARAMS) {
  const pc = pace(t), cache = {};
  let ms = 0, err = 0, varMs = 0, cov = 0;
  for (const [ab, p] of ref.pairs) {
    const est = pairEstimate(t, ab, P, pc, cache);
    ms += p * est.ms;
    err += p * est.err;
    const sd = P.KEY_CV * est.ms;
    varMs += p * p * (sd * sd) / (est.n + P.N0);
    cov += p * Math.min(1, est.n / 20);
  }
  const eff = ms * (1 + P.LAMBDA * err);
  const wpm = 12000 / eff;
  /* Delta method on wpm = 12000 / (ms (1 + L err)), timing part only:
     the pace's own spread over its window, and each pair's ratio. */
  const se = wpm * Math.sqrt(varMs / (ms * ms) + (P.KEY_CV * P.KEY_CV) / Math.max(1, pc.n));
  return { wpm, grossWpm: 12000 / ms, acc: 1 - err, se, coverage: cov, keys: pc.n };
}

/* Level from effective speed, with the hysteresis: `prev` is the level
   shown before, so a speed just under a floor keeps it. */
export function levelFor(wpm, prev = 0, P = PARAMS) {
  const raw = 1 + Math.floor(Math.max(0, wpm) / P.LEVEL_STEP);
  if (prev && raw < prev && wpm >= (prev - 1) * P.LEVEL_STEP - P.LEVEL_HYSTERESIS) return prev;
  return raw;
}

/* The keys a layout's mastery is judged on, by kind. Letters come from
   the reference (the letters the language uses); digits and the common
   punctuation are the same everywhere. Capitals are left to a later
   pass: the site stores them as their own characters, so they would
   slot in as a fourth kind. */
export const DIGITS = [..."1234567890"];
export const PUNCT = [...".,;:'\"!?-()"];
export const KIND_WEIGHT = { letters: 0.7, digits: 0.15, punctuation: 0.15 };

export function keyKinds(ref) {
  const letters = [...ref.chars.keys()].filter((c) => c !== " " && /\p{L}/u.test(c)).sort();
  return { letters, digits: DIGITS, punctuation: PUNCT };
}

/* Key mastery, 0..1, and the keys that are solid. A key scores
   confidence x (target time / its time, at most 1) x (1 - misses / 20%),
   so a slow key or a sloppy one counts for part, and a key with little
   evidence counts for little. */
export function keyMastery(t, ref, P = PARAMS) {
  const pc = pace(t);
  const tgt = 12000 / P.TARGET_WPM;
  const kinds = keyKinds(ref);
  const out = { score: 0, kinds: {}, solid: [], weak: [] };
  for (const [kind, list] of Object.entries(kinds)) {
    let s = 0, solid = 0;
    for (const ch of list) {
      const est = keyEstimate(t, ch, P, pc);
      const conf = est.n / (est.n + P.N0);
      s += conf * Math.min(1, tgt / est.ms) * Math.max(0, 1 - est.err / 0.2);
      const isSolid = est.n >= P.SOLID_KEY_N && est.ms <= tgt && est.err <= P.SOLID_KEY_ERR;
      if (isSolid) { solid++; out.solid.push(ch); } else if (est.n >= P.SOLID_KEY_N) out.weak.push(ch);
    }
    out.kinds[kind] = { score: list.length ? s / list.length : 0, solid, of: list.length };
    out.score += KIND_WEIGHT[kind] * (list.length ? s / list.length : 0);
  }
  return out;
}

/* Word list mastery: what share of a list's words the table predicts at
   TARGET_WPM or faster and at WORD_ACC accuracy or better, with every
   pair in the word seen WORD_MIN_N times or more. A word missed lately
   (the profile's missedWords, last 14 days) is not mastered, whatever
   the table says. `score` is the smooth version XP uses; `share` is the
   plain count the page shows. */
export function listMastery(t, words, P = PARAMS, recentlyMissed = new Set()) {
  const pc = pace(t), cache = {};
  const tgt = 12000 / P.TARGET_WPM;
  let score = 0, mastered = 0;
  for (const raw of words) {
    const w = String(raw).toLowerCase();
    const s = " " + w;
    let ms = 0, err = 0, minN = Infinity;
    for (let j = 1; j < s.length; j++) {
      const est = pairEstimate(t, s[j - 1] + s[j], P, pc, cache);
      ms += est.ms; err += est.err; minN = Math.min(minN, est.n);
    }
    const perChar = ms / w.length, acc = 1 - err / w.length;
    if (recentlyMissed.has(w)) continue;
    const conf = minN / (minN + P.N0);
    score += conf * Math.min(1, tgt / perChar) * Math.max(0, 1 - (1 - acc) / 0.2);
    if (perChar <= tgt && acc >= P.WORD_ACC && minN >= P.WORD_MIN_N) mastered++;
  }
  return { score: words.length ? score / words.length : 0, mastered, of: words.length, share: words.length ? mastered / words.length : 0 };
}

/* ------------------------------------------------------------------ */
/* XP. */

/* The whole skill reading for one track: XP, its four parts, the level
   and what the page would say. `prevLevel` carries the hysteresis. */
export function skill(t, ref, listWords, P = PARAMS, { prevLevel = 0, recentlyMissed } = {}) {
  const sp = effectiveSpeed(t, ref, P);
  const km = keyMastery(t, ref, P);
  const lm = listMastery(t, listWords, P, recentlyMissed);
  const cons = t.runs[0] > 0 ? t.runs[1] : 0;
  const parts = {
    speed: P.XP_PER_WPM * sp.wpm,
    keys: P.XP_KEYS * km.score,
    list: P.XP_LIST * lm.score,
    consistency: P.XP_PER_CONS * cons,
  };
  const xp = Math.round(parts.speed + parts.keys + parts.list + parts.consistency);
  const provisional = sp.keys < P.PROVISIONAL_KEYS;
  return {
    xp, parts, provisional,
    level: provisional ? 0 : levelFor(sp.wpm, prevLevel, P),
    speed: sp, keyMastery: km, listMastery: lm, consistency: cons,
  };
}

/* ------------------------------------------------------------------ */
/* The breakdown a person reads. */

const HAND = (f) => (f >= 1 && f <= 4 ? "left" : f >= 5 && f <= 8 ? "right" : null);
const ROW = ["number row", "top row", "home row", "bottom row"];

/* Average key time per hand and row, from the key table, weighted by
   how often the reference uses each key. `cellFor(ch)` is the layout's
   lookup (engine/layouts.js keyCellFor), handed in so this file needs
   nothing from the site. */
export function regions(t, ref, cellFor, P = PARAMS) {
  const pc = pace(t);
  const acc = {};
  const consider = new Set([...ref.chars.keys(), ...DIGITS]);
  for (const ch of consider) {
    if (ch === " ") continue;
    const cell = cellFor(ch);
    if (!cell) continue;
    const hand = HAND(cell.finger);
    if (!hand || !ROW[cell.row]) continue;
    const est = keyEstimate(t, ch, P, pc);
    if (est.n < 10) continue;
    const key = `${hand} ${cell.row}`;
    const p = ref.chars.get(ch) || 0.002;
    const a = acc[key] || (acc[key] = { hand, row: cell.row, w: 0, ms: 0, err: 0, n: 0 });
    a.w += p; a.ms += p * est.ms; a.err += p * est.err; a.n += est.n;
  }
  const out = {};
  for (const [k, a] of Object.entries(acc)) out[k] = { hand: a.hand, row: a.row, ms: a.ms / a.w, err: a.err / a.w, n: a.n };
  return out;
}

/* Sentences comparing two readings of the regions: the biggest changes
   first, only those past a noise floor of 5%, at most `max` of them.
   Plain words, no dashes, a number with each. */
export function describeChanges(before, after, max = 3) {
  const lines = [];
  for (const [k, a] of Object.entries(after)) {
    const b = before[k];
    if (!b || b.n < 20 || a.n < 20) continue;
    const change = (a.ms - b.ms) / b.ms;
    if (Math.abs(change) < 0.05) continue;
    const name = `Your ${a.hand} hand's ${ROW[a.row]}`;
    const verb = change < 0 ? "is getting faster" : "is getting slower";
    lines.push({ size: Math.abs(change), text: `${name} ${verb}: ${Math.round(b.ms)} ms to ${Math.round(a.ms)} ms a key.` });
  }
  lines.sort((x, y) => y.size - x.size);
  return lines.slice(0, max).map((l) => l.text);
}

/* The results card's one line about a run, from the run's own weight
   reading (runWeight): how much slower or faster it was than the table
   expected for that very text. Under 3% says nothing. */
export function runLine(z, P = PARAMS) {
  const d = Math.exp(z * P.RUN_SIGMA) - 1;
  if (!Number.isFinite(d) || Math.abs(d) < 0.03) return "";
  const pct = Math.round(Math.abs(d) * 100);
  return d > 0 ? `This run was ${pct}% slower than your recent pace.` : `This run was ${pct}% faster than your recent pace.`;
}

/* ------------------------------------------------------------------ */
/* Sync. */

/* Two devices' copies of a track, folded into one, by the rule
   sync/merge.js already uses for the adaptive model: for each key and
   each pair, the entry with more presses behind it, then the one typed
   later, then the smaller as text, so the answer does not depend on
   which copy came first. The run summary follows the same rule. The
   result is idempotent, commutative and associative, so devices that
   have seen each other hold the same table and show the same XP. */
function betterEntry(x, y) {
  if (!x) return y;
  if (!y) return x;
  const nx = Math.round(x[0] * 100), ny = Math.round(y[0] * 100);
  if (nx !== ny) return nx > ny ? x : y;
  const ax = x[x.length - 1], ay = y[y.length - 1];
  if (ax !== ay) return ax > ay ? x : y;
  return JSON.stringify(x) <= JSON.stringify(y) ? x : y;
}
function mergeMap(a, b) {
  const out = {};
  for (const k of [...new Set([...Object.keys(a || {}), ...Object.keys(b || {})])].sort()) out[k] = betterEntry((a || {})[k], (b || {})[k]);
  return out;
}
export function mergeTrack(a, b) {
  if (!a) return b;
  if (!b) return a;
  return {
    pace: betterEntry(a.pace, b.pace),
    keys: mergeMap(a.keys, b.keys),
    bg: mergeMap(a.bg, b.bg),
    runs: betterEntry(a.runs, b.runs),
    at: Math.max(a.at, b.at),
  };
}
export function mergeTracks(A = {}, B = {}) {
  const out = {};
  for (const id of [...new Set([...Object.keys(A), ...Object.keys(B)])].sort()) out[id] = mergeTrack(A[id], B[id]);
  return out;
}

/* The stored form: numbers rounded to what they mean, times in whole
   minutes. Its JSON length is what a profile would carry. */
export function compact(t) {
  const r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;
  const r = (e) => [r1(e[0]), r2(e[1]), r2(e[2]), Math.round(e[3]), Math.round(e[4]), Math.floor(e[5] / 60000)];
  const map = (m) => Object.fromEntries(Object.entries(m).map(([k, e]) => [k, r(e)]));
  return { pace: r(t.pace), keys: map(t.keys), bg: map(t.bg), runs: [r1(t.runs[0]), r1(t.runs[1]), Math.floor(t.runs[2] / 60000)], at: Math.floor(t.at / 60000) };
}
export const sizeOf = (t) => JSON.stringify(compact(t)).length;
