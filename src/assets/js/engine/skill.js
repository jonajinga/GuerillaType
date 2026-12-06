/* Skill: what XP and levels measure (notes/xp-model.md).

   XP and levels used to count practice: every run added points and
   nothing took them away. Since 8 November 2026 they measure skill (the
   owner's decisions of 7 November, notes/xp-model.md section 9). This
   file is the whole of that measure. It is pure: plain objects in and
   out, no storage, no DOM, no fetch and no clock but the times handed
   in, so scripts/check-skill.mjs can hold every rule to its numbers in
   Node. The recorder (session-recorder.js) feeds it, the results card,
   the stats page, the menu and the public summary read what it stores.

   The idea. For each keyboard layout and each kind of input (a keyboard,
   or a touch screen) the profile keeps a TRACK: a small table of the
   person's recent pace, and how much slower or faster, and how much more
   or less often missed, each key and each pair of keys is than that
   pace. From the table it predicts how fast the person would type a
   fixed reference text in their language, the language's 1k word list
   read as running text with common words weighted most, with every
   mistake charged the time it takes to fix. That is the EFFECTIVE SPEED.

     level  1 + floor(effective wpm / 5): level 13 is 60 up to 65 wpm. A
            level is kept until the speed falls under its floor by more
            than 2 wpm or 3% of the speed, whichever is larger.
     XP     100 x effective wpm
            + 10 x the average key's own effective wpm (letters 70%,
              digits 15%, punctuation 15%), each key counted for as much
              evidence as it has, at most 150 wpm a key
            + 10 x the average word's own effective wpm over the
              language's 1k list, the same way
            + 5 x consistency.

   It goes down as well as up: the pace is a window of the last few
   thousand presses, so a slowdown shows within days. One awful run is
   damped (it counts for about a third). Time away changes nothing,
   because nothing here reads the clock.

   The prototype this was ported from, with its tables and checks, is
   scripts/xp-model/. */

import { cleanKept, mergeKept, keptHasData } from "./rank.js";
import { INPUTS, SCRIPTS, LANG_SCRIPT, langScript, trackLang, trackId, parseTrackId, runTrack, mainTrack, daysSince, levelBand, masteryTarget, LEVEL_STEP } from "./skill-summary.js";
export { INPUTS, SCRIPTS, LANG_SCRIPT, langScript, trackLang, trackId, parseTrackId, runTrack, mainTrack, daysSince, levelBand, masteryTarget };

/* ------------------------------------------------------------------ */
/* Parameters. Each number the notes mention, with its reason. */

export const PARAMS = {
  /* Sliding windows, in presses. The pace is about ten one-minute runs
     at 60 wpm: short enough to follow a real change within a few days of
     practice, long enough that one run is a tenth of it. A key keeps
     about 200 presses, a pair about 100. */
  PACE_CAP: 3000,
  CAP_KEY: 200,
  CAP_BG: 100,
  /* Prior weight, in presses (misses are rare, so theirs weighs more). */
  N0: 4,
  N0_ERR: 40,
  /* Priors, as ratios to the level above. A key never typed is taken to
     be 50% slower than the pace and missed twice as often; a pair never
     typed, 10% slower than its key and missed 1.5 times as often.
     Cautious on purpose: typing only easy words cannot lift the rating. */
  KEY_PRIOR_T: 1.5,
  KEY_PRIOR_E: 2,
  PAIR_PRIOR_T: 1.1,
  PAIR_PRIOR_E: 1.5,
  /* Each mistake costs this many keystrokes of time: the wrong key, a
     backspace, the right key, and about one more to notice. */
  LAMBDA: 4,
  KEY_CV: 0.45,
  /* Damping: a run further from the table's prediction than HUBER_K
     spreads of RUN_SIGMA counts with weight HUBER_K / |z|. */
  RUN_SIGMA: 0.12,
  HUBER_K: 2,
  DAMP_AFTER_KEYS: 500,
  /* Runs shorter than this feed nothing; runs shorter than PACE_MIN
     teach which keys are hard but set no pace (owner's decision 8). */
  MIN_SECONDS: 10,
  PACE_MIN_SECONDS: 30,
  /* A key sets a run's pace only once the table knows how slow it is,
     from this many presses: a key never typed before (a brace in a code
     list, a capital in a list of acronyms, a letter with an accent) is
     learned against the pace, and does not drag it down. A track still
     without a level, and a run with fewer than PACE_KNOWN_MIN such
     presses, use them all. */
  PACE_KEY_N: 20,
  PACE_KNOWN_MIN: 50,
  /* Which language a track's reference is read in: the one with the
     most presses in about the last two thousand words on the track. */
  LANG_CAP: 10000,
  /* No level (and no XP) until the pace holds this many presses: about
     four one-minute runs at 40 wpm. */
  PROVISIONAL_KEYS: 800,
  LEVEL_STEP,
  /* The hold: a level is kept while the speed is within the larger of
     LEVEL_HOLD wpm and LEVEL_HOLD_SHARE of the speed under its floor
     (the owner's decision of 8 November). A reading wobbles by about 3%
     of the speed from run to run, about 4 wpm at 120 wpm, so 2 wpm alone
     let a fast typist's level flip back and forth. */
  LEVEL_HOLD: 2,
  LEVEL_HOLD_SHARE: 0.03,
  /* Mastery (owner's decision 7): a key or a word is mastered when it is
     solid at the speed of the next level and at 95% accuracy or better. */
  MASTERY_ACC: 0.95,
  SOLID_KEY_N: 20,
  WORD_MIN_N: 5,
  /* XP. */
  XP_PER_WPM: 100,
  XP_PER_KEY_WPM: 10,
  XP_PER_WORD_WPM: 10,
  XP_PER_CONS: 5,
  PART_CAP_WPM: 150,
  CONS_ALPHA: 0.1,
};

/* How much of a profile the skill data may take (limits.js names them;
   they live here so this file needs nothing from the site). */
export const MAX_PAIRS = 900;
export const MAX_DAYS = 120;
export const MAX_TRACKS = 12;

/* ------------------------------------------------------------------ */
/* Tracks. */

/* Why a run feeds nothing, or null when it feeds. A flagged or failed
   run counts toward nothing; an assisted run's misses do not mean what
   misses mean (all five assists, owner's decision 9); a modifier
   changes what a key is. A run in an alphabet the site has no word list
   in has no reference to be read against (`script`, from textScript).
   A run typed through an input method counts like any other since 8
   November 2026 (notes/xp-all-lists.md): a letter made with a dead key
   is timed as the presses it took, and a run in another alphabet has
   a track of its own, so nothing it does reaches a Latin level. */
export function skipReason(run, P = PARAMS) {
  if (!run) return "none";
  if (run.failed) return "failed";
  if (run.suspect) return "flagged";
  if (run.rule === "assisted") return "assisted";
  if (run.mods) return "modified";
  if (run.script && run.script !== "latn" && !Object.hasOwn(SCRIPTS, run.script)) return "script";
  if (!(run.seconds >= P.MIN_SECONDS)) return "short";
  if (!Array.isArray(run.keys) || run.keys.length < 20) return "short";
  return null;
}

/* The alphabet a run was typed in: "latn", "cyrl", "grek", or "other"
   for any other, by the letters most of its keys were. A run with no
   letters at all (a list of numbers) is Latin, the layout's own. */
export function textScript(keys) {
  const n = { latn: 0, cyrl: 0, grek: 0, other: 0 };
  for (const k of Array.isArray(keys) ? keys : []) {
    const c = k && k.ch;
    if (typeof c !== "string" || c.length !== 1 || !/\p{L}/u.test(c)) continue;
    if (/\p{Script=Latin}/u.test(c)) n.latn++;
    else if (/\p{Script=Cyrillic}/u.test(c)) n.cyrl++;
    else if (/\p{Script=Greek}/u.test(c)) n.grek++;
    else n.other++;
  }
  let best = "latn";
  for (const sc of ["cyrl", "grek", "other"]) if (n[sc] > n[best]) best = sc;
  return best;
}

/* The reference language for a word list id: "en" for "en-5k", null
   for a list that is not a language (code, capitals, numbers). */
export function listLanguage(listId) {
  const m = /^([a-z]{2})-(1k|5k|10k|20k|50k|advanced)$/.exec(String(listId || ""));
  return m ? m[1] : null;
}

/* A track: { pace, keys, bg, runs, at, lang, cur }.
     pace  [n, err, 0, ms, nMs, at]
     keys  { ch: [n, err, expErr, ms, expMs, at] }, likewise bg (pairs)
     runs  [n, consistency, at]
     at    newest press, in minutes since 1970
     lang  the reference language: the last natural language typed
     cur   the reading shown: { x, w, l, p: [speed, keys, words, cons], at }
           (absent while provisional). Stored, so every page can show
           XP and level without the word list. */
export function newTrack() {
  return { pace: [0, 0, 0, 0, 0, 0], keys: {}, bg: {}, runs: [0, 0, 0], at: 0 };
}

const usable = (ms) => Number.isFinite(ms) && ms > 0 && ms < 2000;

function addTo(e, cap, w, add) {
  const x = Array.isArray(e) && e.length === 6 ? e.slice() : [0, 0, 0, 0, 0, 0];
  if (x[0] + w > cap) {
    const f = Math.max(0, cap - w) / x[0];
    for (let i = 0; i < 5; i++) x[i] *= f;
  }
  x[0] += w;
  for (let i = 1; i < 5; i++) x[i] += w * (add[i] || 0);
  x[5] = Math.max(x[5], add[5] || 0);
  return x;
}

export function pace(t) {
  const p = (t && t.pace) || [0, 0, 0, 0, 0, 0];
  return { ms: p[4] > 0 ? p[3] / p[4] : 300, err: p[0] > 0 ? (p[1] + 0.5) / (p[0] + 10) : 0.05, n: p[0] };
}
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
export function keyEstimate(t, ch, P = PARAMS, pc = pace(t)) {
  return relative(t.keys[ch], pc, P.KEY_PRIOR_T, P.KEY_PRIOR_E, P);
}
export function pairEstimate(t, ab, P = PARAMS, pc = pace(t), keyCache = null) {
  const b = ab.slice(-1);
  let kb = keyCache && keyCache[b];
  if (!kb) { kb = keyEstimate(t, b, P, pc); if (keyCache) keyCache[b] = kb; }
  return relative(t.bg[ab], kb, P.PAIR_PRIOR_T, P.PAIR_PRIOR_E, P);
}

function predictedEffMs(t, presses, P) {
  const pc = pace(t), cache = {};
  let ms = 0, err = 0, n = 0;
  for (const k of presses) {
    const est = k.prev ? pairEstimate(t, k.prev + k.ch, P, pc, cache) : keyEstimate(t, k.ch, P, pc);
    ms += est.ms; err += est.err; n++;
  }
  return n ? (ms / n) * (1 + P.LAMBDA * (err / n)) : null;
}
function actualEffMs(presses, P) {
  let ms = 0, nMs = 0, miss = 0;
  for (const k of presses) {
    if (usable(k.ms)) { ms += k.ms; nMs++; }
    if (!k.ok) miss++;
  }
  return nMs ? (ms / nMs) * (1 + P.LAMBDA * (miss / presses.length)) : null;
}
export function runWeight(t, presses, P = PARAMS) {
  if (pace(t).n < P.DAMP_AFTER_KEYS) return { w: 1, z: 0 };
  const pred = predictedEffMs(t, presses, P), act = actualEffMs(presses, P);
  if (!pred || !act) return { w: 1, z: 0 };
  const z = Math.log(act / pred) / P.RUN_SIGMA;
  return { w: Math.abs(z) > P.HUBER_K ? P.HUBER_K / Math.abs(z) : 1, z };
}

/* The presses of a run that the table can use: one character each. */
const cleanPresses = (keys) => (Array.isArray(keys) ? keys : []).filter((k) => k && typeof k.ch === "string" && k.ch.length === 1)
  .map((k) => ({ prev: typeof k.prev === "string" && k.prev.length === 1 ? k.prev : null, ch: k.ch, ok: !!k.ok, ms: Number(k.ms) }));

/* Feed one finished run into a track. Returns { track, used, reason, w,
   z }; the track handed in is not changed. `run` is { keys: [{ prev,
   ch, ok, ms }], seconds, at (ms), cons, lang, suspect, failed, rule,
   mods, ime }.

   Three passes, top down. First the run's own pace, its time per key
   with each key's known slowness taken out, which feeds the pace window
   (a run of 30 seconds or more only). Then each key against the run's
   pace, and each pair against its key at the run's pace, so a fast or
   slow day moves the pace once and nothing else. */
export function feedRun(track, run, P = PARAMS) {
  const reason = skipReason(run, P);
  const base = track || newTrack();
  if (reason) return { track: base, used: false, reason, w: 0, z: 0 };
  const presses = cleanPresses(run.keys);
  const t = { ...base, pace: base.pace.slice(), keys: { ...base.keys }, bg: { ...base.bg }, runs: base.runs.slice() };
  /* The keys that set the pace: those the table already knows the
     slowness of, when the run has enough of them (PACE_KEY_N). */
  const known = (ch) => { const e = base.keys[ch]; return !!e && e[0] >= P.PACE_KEY_N; };
  let nKnown = 0;
  for (const k of presses) if (usable(k.ms) && known(k.ch)) nKnown++;
  const setsPace = base.pace[0] >= P.PROVISIONAL_KEYS && nKnown >= P.PACE_KNOWN_MIN ? (k) => known(k.ch) : () => true;
  const pacePresses = presses.filter(setsPace);
  const { w, z } = runWeight(base, pacePresses, P);
  const at = Math.floor((Number(run.at) || 0) / 60000);
  const before = {};
  const rk = (ch) => (before[ch] ??= rawRatio(base.keys[ch]));
  let sumMs = 0, sumR = 0;
  for (const k of pacePresses) if (usable(k.ms)) { sumMs += k.ms; sumR += rk(k.ch); }
  const runPace = sumR > 0 ? sumMs / sumR : pace(base).ms;
  if (run.seconds >= P.PACE_MIN_SECONDS) {
    for (const k of pacePresses) {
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
    if (!k.prev) continue;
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
  t.at = Math.max(t.at || 0, at);
  /* The reference language: the one typed most on this track lately
     (LANG_CAP presses), not the one typed last, so a run on another
     list does not change what the level is read against. A track from
     before this kept only `lang`, which starts the tally at a fifth. A
     list in another alphabet than the track's says nothing about it. */
  const lang = listLanguage(run.lang);
  if (lang && (!run.script || langScript(lang) === run.script)) {
    const lc = { ...(base.lc || {}) };
    if (base.lang && !Object.keys(lc).length) lc[base.lang] = P.LANG_CAP / 5;
    lc[lang] = (lc[lang] || 0) + presses.length;
    const total = Object.values(lc).reduce((a, b) => a + b, 0);
    if (total > P.LANG_CAP) for (const k of Object.keys(lc)) lc[k] *= P.LANG_CAP / total;
    let top = base.lang && lc[base.lang] ? base.lang : lang;
    for (const k of Object.keys(lc).sort()) if (lc[k] > lc[top]) top = k;
    t.lc = lc;
    t.lang = top;
  }
  return { track: tidy(t), used: true, reason: null, w, z };
}

/* Rounded to what the numbers mean, and the pairs capped: what a
   profile stores. The same function trims after a sync fold, so a
   device that folds keeps exactly what one that typed keeps. */
const r1 = (x) => Math.round(x * 10) / 10;
const r3 = (x) => Math.round(x * 1000) / 1000;
const roundEntry = (e) => [r1(e[0]), r3(e[1]), r3(e[2]), Math.round(e[3]), Math.round(e[4]), Math.floor(e[5])];
/* A pair of small letters and spaces, the kind a reference is made of:
   kept before pairs with capitals, digits or signs when a track has
   more pairs than it may keep, so typing code or a book never pushes
   out the pairs a level is read from. */
const plainChar = (c) => c === " " || c === "'" || (/\p{L}/u.test(c) && c === c.toLowerCase());
const pairClass = (ab) => ([...ab].every(plainChar) ? 0 : 1);
export function tidy(t) {
  const out = { ...t, pace: roundEntry(t.pace), keys: {}, bg: {}, runs: [r1(t.runs[0]), r1(t.runs[1]), Math.floor(t.runs[2])] };
  if (t.lc) {
    out.lc = {};
    for (const k of Object.keys(t.lc).sort()) if (t.lc[k] >= 1) out.lc[k] = Math.round(t.lc[k]);
  }
  for (const k of Object.keys(t.keys).sort()) out.keys[k] = roundEntry(t.keys[k]);
  let pairs = Object.keys(t.bg);
  if (pairs.length > MAX_PAIRS) {
    pairs.sort((a, b) => (pairClass(a) - pairClass(b)) || (t.bg[b][0] - t.bg[a][0]) || (t.bg[b][5] - t.bg[a][5]) || (a < b ? -1 : 1));
    pairs = pairs.slice(0, MAX_PAIRS);
  }
  for (const k of pairs.sort()) out.bg[k] = roundEntry(t.bg[k]);
  return out;
}

/* ------------------------------------------------------------------ */
/* The reference. */

/* A language's reference, from its 1k list: the share of each pair of
   characters, spaces included, the word at rank r weighted 1 / r. */
export function buildReference(words) {
  const list = (Array.isArray(words) ? words : []).map((w) => String(w).toLowerCase()).filter((w) => w && !/\s/.test(w));
  const pairs = new Map(), chars = new Map();
  let total = 0;
  list.forEach((w, i) => {
    const f = 1 / (i + 1);
    const s = " " + w;
    for (let j = 1; j < s.length; j++) {
      const ab = s[j - 1] + s[j];
      pairs.set(ab, (pairs.get(ab) || 0) + f);
      chars.set(s[j], (chars.get(s[j]) || 0) + f);
      total += f;
    }
    const end = s[s.length - 1] + " ";
    pairs.set(end, (pairs.get(end) || 0) + f);
    chars.set(" ", (chars.get(" ") || 0) + f);
    total += f;
  });
  if (total > 0) {
    for (const [k, v] of pairs) pairs.set(k, v / total);
    for (const [k, v] of chars) chars.set(k, v / total);
  }
  return { pairs, chars, words: list };
}

/* ------------------------------------------------------------------ */
/* Readings. */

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
  if (!(ms > 0)) return { wpm: 0, grossWpm: 0, acc: 0, se: 0, coverage: 0, keys: pc.n };
  const wpm = 12000 / (ms * (1 + P.LAMBDA * err));
  const se = wpm * Math.sqrt(varMs / (ms * ms) + (P.KEY_CV * P.KEY_CV) / Math.max(1, pc.n));
  return { wpm, grossWpm: 12000 / ms, acc: 1 - err, se, coverage: cov, keys: pc.n };
}

/* How far under a level's floor the level is kept, at this speed: the
   larger of LEVEL_HOLD wpm and LEVEL_HOLD_SHARE of the speed. */
export function levelHold(wpm, P = PARAMS) {
  return Math.max(P.LEVEL_HOLD, P.LEVEL_HOLD_SHARE * Math.max(0, Number(wpm) || 0));
}

/* Level from effective speed, with the hold: `prev` is the level shown
   before, kept while the speed is within levelHold() of its floor. */
export function levelFor(wpm, prev = 0, P = PARAMS) {
  const raw = 1 + Math.floor(Math.max(0, Number(wpm) || 0) / P.LEVEL_STEP);
  if (prev && raw < prev && wpm >= (prev - 1) * P.LEVEL_STEP - levelHold(wpm, P)) return prev;
  return raw;
}
export const DIGITS = [..."1234567890"];
export const PUNCT = [...".,;:'\"!?-()"];
export const KIND_WEIGHT = { letters: 0.7, digits: 0.15, punctuation: 0.15 };
export function keyKinds(ref) {
  const letters = [...ref.chars.keys()].filter((c) => c !== " " && /\p{L}/u.test(c)).sort();
  return { letters, digits: DIGITS, punctuation: PUNCT };
}

const effWpm = (ms, err, P) => 12000 / (ms * (1 + P.LAMBDA * err));

/* A key's speed and a word's speed are said the way a run's speed is:
   in words of five characters, the spaces between words included
   (notes/xp-all-lists.md, section 3). A key's time is taken with its
   share of the spaces that come between words in the reference, so a
   typist whose every letter is as fast as their level reads at their
   level; a word's time runs from the space before it to the space after
   it. Before 8 November 2026 the spaces were left out of both, which
   made every key and word read slower than the level it was measured
   against, and kept the counts of solid keys and mastered words low
   however much a person practiced. */
function spaceShare(ref) {
  const sp = (ref && ref.chars && ref.chars.get(" ")) || 0;
  return sp > 0 && sp < 1 ? sp / (1 - sp) : 0;
}
export function keySpeed(t, ch, ref, P = PARAMS, pc = pace(t), space = keyEstimate(t, " ", P, pc)) {
  const est = keyEstimate(t, ch, P, pc);
  const s = spaceShare(ref);
  const ms = (est.ms + s * space.ms) / (1 + s), err = (est.err + s * space.err) / (1 + s);
  return { wpm: effWpm(ms, err, P), acc: 1 - est.err, n: est.n };
}

/* Key mastery at a target speed: per kind, the keys solid at it (20
   presses or more, at least that fast, and that key itself pressed
   right 95% of the time or better), and the XP part, which does not
   depend on the target (so XP never dips at a level-up): each key's
   speed, at most 150 wpm, counted for as much evidence as it has,
   averaged by kind. `letters` lists every letter with its numbers, for
   the stats page to name them. */
export function keyMastery(t, ref, targetWpm, P = PARAMS) {
  const pc = pace(t);
  const space = keyEstimate(t, " ", P, pc);
  const kinds = keyKinds(ref);
  const out = { score: 0, kinds: {}, slowest: [], letters: [] };
  const all = [];
  for (const [kind, list] of Object.entries(kinds)) {
    let s = 0, solid = 0, seen = 0;
    const solidKeys = [];
    for (const ch of list) {
      const k = keySpeed(t, ch, ref, P, pc, space);
      const conf = k.n / (k.n + P.N0);
      s += conf * Math.min(P.PART_CAP_WPM, k.wpm);
      const isSolid = k.n >= P.SOLID_KEY_N && k.wpm >= targetWpm && k.acc >= P.MASTERY_ACC;
      if (k.n >= P.SOLID_KEY_N) {
        seen++;
        if (isSolid) { solid++; solidKeys.push(ch); }
        if (kind === "letters") all.push({ ch, wpm: k.wpm });
      }
      if (kind === "letters") out.letters.push({ ch, wpm: k.wpm, acc: k.acc, n: k.n, solid: isSolid });
    }
    const avg = list.length ? s / list.length : 0;
    out.kinds[kind] = { solid, seen, of: list.length, keys: solidKeys };
    out.score += KIND_WEIGHT[kind] * avg;
  }
  out.slowest = all.sort((a, b) => a.wpm - b.wpm || (a.ch < b.ch ? -1 : 1)).slice(0, 3).map((k) => k.ch);
  return out;
}

/* One word's predicted speed and accuracy, from the space before it to
   the space after it, and the fewest presses behind any of its pairs. */
export function wordSpeed(t, word, P = PARAMS, pc = pace(t), cache = {}) {
  const s = " " + String(word).toLowerCase() + " ";
  let ms = 0, err = 0, minN = Infinity;
  const chars = s.length - 1;
  for (let j = 1; j < s.length; j++) {
    const est = pairEstimate(t, s[j - 1] + s[j], P, pc, cache);
    ms += est.ms; err += est.err; minN = Math.min(minN, est.n);
  }
  const acc = 1 - err / chars;
  return { wpm: effWpm(ms / chars, 1 - acc, P), acc, minN };
}

/* Word list mastery at a target speed: the share of the list's words the
   table predicts at that speed or faster and at 95% accuracy or better,
   with every pair in the word, the spaces around it included, seen five
   times. A miss is already in the accuracy of the pairs it was made in,
   so a word is not also struck off for having been missed lately (it
   was, until 8 November 2026, which took the commonest words off the
   list first: they are typed most, so they are missed most often).
   `score` is the XP part, which does not depend on the target. */
export function listMastery(t, words, targetWpm, P = PARAMS) {
  const pc = pace(t), cache = {};
  let score = 0, mastered = 0, n = 0;
  const seen = new Set();
  for (const raw of words || []) {
    const w = String(raw).toLowerCase();
    if (!w || seen.has(w)) continue;
    seen.add(w);
    n++;
    const ws = wordSpeed(t, w, P, pc, cache);
    score += (ws.minN / (ws.minN + P.N0)) * Math.min(P.PART_CAP_WPM, ws.wpm);
    if (ws.wpm >= targetWpm && ws.acc >= P.MASTERY_ACC && ws.minN >= P.WORD_MIN_N) mastered++;
  }
  return { score: n ? score / n : 0, mastered, of: n, share: n ? mastered / n : 0 };
}

/* The whole reading of one track: XP and its parts, the level, the
   speed. `prevLevel` carries the hold. Provisional (no level, no XP)
   until the pace holds PROVISIONAL_KEYS presses. */
export function reading(t, ref, P = PARAMS, { prevLevel = 0 } = {}) {
  const sp = effectiveSpeed(t, ref, P);
  const provisional = sp.keys < P.PROVISIONAL_KEYS;
  const level = provisional ? 0 : levelFor(sp.wpm, prevLevel, P);
  const km = keyMastery(t, ref, masteryTarget(level || levelFor(sp.wpm), P), P);
  const lm = listMastery(t, ref.words, masteryTarget(level || levelFor(sp.wpm), P), P);
  const cons = t.runs[0] > 0 ? t.runs[1] : 0;
  const parts = [P.XP_PER_WPM * sp.wpm, P.XP_PER_KEY_WPM * km.score, P.XP_PER_WORD_WPM * lm.score, P.XP_PER_CONS * cons];
  return { provisional, level, speed: sp, parts, xp: Math.round(parts.reduce((a, b) => a + b, 0)), keys: km, list: lm, consistency: cons };
}

/* The stored form of a reading: what the card, the menu and the public
   summary read. The four parts are rounded so they add up to the total
   (the largest remainder takes the odd point). */
export function curOf(r, atMin) {
  const floors = r.parts.map(Math.floor);
  let left = r.xp - floors.reduce((a, b) => a + b, 0);
  const order = r.parts.map((p, i) => [p - Math.floor(p), i]).sort((a, b) => b[0] - a[0]);
  for (let i = 0; i < order.length && left > 0; i++, left--) floors[order[i][1]]++;
  /* The speed to the tenth below, never above: 64.96 wpm is level 13
     and shows as 64.9, not as 65.0 beside "60 up to 65 wpm". */
  return { x: r.xp, w: Math.floor(r.speed.wpm * 10 + 1e-9) / 10, l: r.level, p: floors, at: atMin };
}

/* ------------------------------------------------------------------ */
/* What changed, in words. */

const ROW = ["number row", "top row", "home row", "bottom row"];
const HAND = (f) => (f >= 1 && f <= 4 ? "left" : f >= 5 && f <= 8 ? "right" : null);
export const REGION_KEYS = ["left 0", "left 1", "left 2", "left 3", "right 0", "right 1", "right 2", "right 3"];
export const regionName = (key) => {
  const [hand, row] = key.split(" ");
  return `${hand} hand's ${ROW[Number(row)]}`;
};
function regionOf(ch, cellFor) {
  const cell = cellFor ? cellFor(ch) : null;
  if (!cell) return null;
  const hand = HAND(cell.finger);
  return hand && ROW[cell.row] ? `${hand} ${cell.row}` : null;
}

/* Average key time per hand and row, weighted by how often the
   reference uses each key: [8 numbers or null], in REGION_KEYS order. */
export function regions(t, ref, cellFor, P = PARAMS) {
  const pc = pace(t);
  const acc = {};
  for (const ch of new Set([...ref.chars.keys(), ...DIGITS])) {
    if (ch === " ") continue;
    const key = regionOf(ch, cellFor);
    if (!key) continue;
    const est = keyEstimate(t, ch, P, pc);
    if (est.n < 10) continue;
    const p = ref.chars.get(ch) || 0.002;
    const a = acc[key] || (acc[key] = { w: 0, ms: 0 });
    a.w += p; a.ms += p * est.ms;
  }
  return REGION_KEYS.map((k) => (acc[k] ? Math.round(acc[k].ms / acc[k].w) : null));
}

/* Sentences comparing two region readings: the biggest changes first,
   past a noise floor of 5%. */
export function describeChanges(before, after, max = 3) {
  const lines = [];
  REGION_KEYS.forEach((k, i) => {
    const b = before && before[i], a = after && after[i];
    if (!(b > 0) || !(a > 0)) return;
    const change = (a - b) / b;
    if (Math.abs(change) < 0.05) return;
    lines.push({ size: Math.abs(change), text: `Your ${regionName(k)} is getting ${change < 0 ? "faster" : "slower"}: ${b} ms to ${a} ms a key.` });
  });
  lines.sort((x, y) => y.size - x.size);
  return lines.slice(0, max).map((l) => l.text);
}

/* Why one run moved XP, measured against the table as it stood before
   the run: the run as a whole, each hand and row, and its misses. The
   results card picks the line that agrees with the change. */
export function runReport(t, keys, cellFor, P = PARAMS) {
  const presses = cleanPresses(keys);
  const pc = pace(t), cache = {};
  let act = 0, pred = 0, miss = 0, expMiss = 0;
  const reg = {};
  for (const k of presses) {
    const est = k.prev ? pairEstimate(t, k.prev + k.ch, P, pc, cache) : keyEstimate(t, k.ch, P, pc);
    if (!k.ok) miss++;
    expMiss += est.err;
    if (!usable(k.ms)) continue;
    act += k.ms; pred += est.ms;
    const key = regionOf(k.ch, cellFor);
    if (!key) continue;
    const r = reg[key] || (reg[key] = { act: 0, pred: 0, n: 0 });
    r.act += k.ms; r.pred += est.ms; r.n++;
  }
  const out = { pace: pred > 0 ? act / pred - 1 : 0, regions: {}, miss: presses.length ? miss / presses.length : 0, expMiss: presses.length ? expMiss / presses.length : 0 };
  for (const [k, r] of Object.entries(reg)) if (r.n >= 12 && r.pred > 0) out.regions[k] = r.act / r.pred - 1;
  return out;
}

/* The one plain line for a change in XP, or "" when no reason is clear.
   `report` is runReport's; `up` is whether XP rose. */
export function reasonLine(report, up) {
  if (!report || up == null) return "";
  const dir = up ? -1 : 1; // slower is positive
  const pace = report.pace * dir;
  let best = null;
  for (const [k, d] of Object.entries(report.regions || {})) {
    const v = d * dir;
    if (v >= 0.08 && v >= 1.5 * Math.max(0, pace) && (!best || v > best.v)) best = { k, v };
  }
  if (best) return `Your ${regionName(best.k)} was ${up ? "faster" : "slower"} than usual in this run.`;
  if (!up && report.miss >= 0.03 && report.miss >= 2 * report.expMiss) {
    return `You missed ${Math.round(report.miss * 100)}% of keys in this run, against about ${Math.max(1, Math.round(report.expMiss * 100))}% usually.`;
  }
  if (up && report.expMiss >= 0.02 && report.miss <= report.expMiss / 2) return "You missed fewer keys than usual in this run.";
  if (pace >= 0.03) return `This run was ${Math.round(pace * 100)}% ${up ? "faster" : "slower"} than your usual pace.`;
  return "";
}

/* ------------------------------------------------------------------ */
/* The profile's skill object: { tracks, days, peak, kept? }.
     days  { "YYYY-MM-DD": { trackId: [xp, wpm, level, at, regions] } }:
           the last reading of each day per track, for the stats page
     peak  the highest level ever shown, on any track: the level
           achievements read it, so a level that falls costs no badge
     kept  the kept rank, { n, held } (engine/rank.js): earned by ten
           qualifying runs at a rank's first level or above, and never
           lost. Absent until a first reading; the larger of two copies
           wins when devices fold. */

export function emptySkill() {
  return { tracks: {}, days: {}, peak: 0 };
}
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

/* Is this a track this file can read? Anything else is dropped. */
function isEntry(e) { return Array.isArray(e) && e.length === 6 && e.every((x) => typeof x === "number" && Number.isFinite(x) && x >= 0); }
export function cleanTrack(t) {
  if (!t || typeof t !== "object" || !isEntry(t.pace)) return null;
  const out = { pace: t.pace.slice(), keys: {}, bg: {}, runs: Array.isArray(t.runs) && t.runs.length === 3 ? t.runs.map(num) : [0, 0, 0], at: num(t.at) };
  for (const [k, e] of Object.entries(obj(t.keys))) if (typeof k === "string" && [...k].length === 1 && isEntry(e)) out.keys[k] = e.slice();
  for (const [k, e] of Object.entries(obj(t.bg))) if (typeof k === "string" && [...k].length === 2 && isEntry(e)) out.bg[k] = e.slice();
  if (typeof t.lang === "string" && /^[a-z]{2}$/.test(t.lang)) out.lang = t.lang;
  if (t.lc && typeof t.lc === "object" && !Array.isArray(t.lc)) {
    const lc = {};
    for (const [k, v] of Object.entries(t.lc)) if (/^[a-z]{2}$/.test(k) && typeof v === "number" && Number.isFinite(v) && v >= 1) lc[k] = Math.round(v);
    if (Object.keys(lc).length) out.lc = lc;
  }
  const c = t.cur;
  if (c && typeof c === "object" && Number.isFinite(c.x) && Number.isFinite(c.w) && Number.isInteger(c.l) && c.l >= 1 && Array.isArray(c.p) && c.p.length === 4) {
    out.cur = { x: Math.max(0, Math.round(c.x)), w: num(c.w), l: c.l, p: c.p.map(num), at: num(c.at) };
  }
  return out;
}
export function cleanSkill(s) {
  const out = emptySkill();
  const src = obj(s);
  for (const [id, t] of Object.entries(obj(src.tracks))) {
    if (!parseTrackId(id)) continue;
    const c = cleanTrack(t);
    if (c) out.tracks[id] = c;
  }
  for (const [day, m] of Object.entries(obj(src.days))) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
    const d = {};
    for (const [id, e] of Object.entries(obj(m))) if (parseTrackId(id) && Array.isArray(e) && e.length >= 4) d[id] = e;
    if (Object.keys(d).length) out.days[day] = d;
  }
  out.peak = Math.max(0, Math.round(num(src.peak)));
  const kept = cleanKept(src.kept);
  if (keptHasData(kept)) out.kept = kept;
  return capSkill(out);
}
export function capSkill(s) {
  const ids = Object.keys(s.tracks);
  if (ids.length > MAX_TRACKS) {
    ids.sort((a, b) => (s.tracks[b].at - s.tracks[a].at) || (a < b ? -1 : 1));
    for (const id of ids.slice(MAX_TRACKS)) delete s.tracks[id];
  }
  const days = Object.keys(s.days).sort();
  for (const d of days.slice(0, Math.max(0, days.length - MAX_DAYS))) delete s.days[d];
  return s;
}

/* Two devices' copies, folded into one: for the pace, each key and each
   pair, the entry with more presses, then the newer, then the smaller as
   text; the reading shown and the language follow the copy typed last;
   a day's reading per track, the later one; the peak, the higher. Every
   choice is between whole entries by one total order, so the fold is
   idempotent, commutative and associative. */
function better(x, y) {
  if (!x) return y;
  if (!y) return x;
  const nx = Math.round(x[0] * 10), ny = Math.round(y[0] * 10);
  if (nx !== ny) return nx > ny ? x : y;
  const ax = x[x.length - 1], ay = y[y.length - 1];
  if (ax !== ay) return ax > ay ? x : y;
  return JSON.stringify(x) <= JSON.stringify(y) ? x : y;
}
function mergeMap(a, b) {
  const out = {};
  for (const k of [...new Set([...Object.keys(a || {}), ...Object.keys(b || {})])].sort()) out[k] = better((a || {})[k], (b || {})[k]);
  return out;
}
function laterTrack(a, b) {
  const ca = a.cur ? a.cur.at : -1, cb = b.cur ? b.cur.at : -1;
  if (ca !== cb) return ca > cb ? a : b;
  if (a.at !== b.at) return a.at > b.at ? a : b;
  return JSON.stringify(a.cur || null) <= JSON.stringify(b.cur || null) ? a : b;
}
export function mergeTrack(a, b) {
  if (!a) return b;
  if (!b) return a;
  const last = laterTrack(a, b);
  const out = { pace: better(a.pace, b.pace), keys: mergeMap(a.keys, b.keys), bg: mergeMap(a.bg, b.bg), runs: better(a.runs, b.runs), at: Math.max(a.at, b.at) };
  const lang = last.lang || a.lang || b.lang;
  if (lang) out.lang = lang;
  const lc = last.lc || a.lc || b.lc;
  if (lc) out.lc = { ...lc };
  if (last.cur) out.cur = last.cur;
  return tidy(out);
}
export function mergeSkill(a, b) {
  const A = cleanSkill(a), B = cleanSkill(b);
  const out = emptySkill();
  for (const id of [...new Set([...Object.keys(A.tracks), ...Object.keys(B.tracks)])].sort()) out.tracks[id] = mergeTrack(A.tracks[id], B.tracks[id]);
  for (const day of [...new Set([...Object.keys(A.days), ...Object.keys(B.days)])].sort()) {
    const da = A.days[day] || {}, db = B.days[day] || {};
    const d = {};
    for (const id of [...new Set([...Object.keys(da), ...Object.keys(db)])].sort()) {
      const x = da[id], y = db[id];
      d[id] = !x ? y : !y ? x : (x[3] !== y[3] ? (x[3] > y[3] ? x : y) : (JSON.stringify(x) <= JSON.stringify(y) ? x : y));
    }
    out.days[day] = d;
  }
  out.peak = Math.max(A.peak, B.peak);
  const kept = mergeKept(A.kept, B.kept);
  if (keptHasData(kept)) out.kept = kept;
  return capSkill(out);
}

