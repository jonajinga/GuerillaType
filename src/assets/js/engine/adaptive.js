/* Adaptive model. Holds three sequence stores:
     perKey    — { ch:  {n, errors, sumMs} }
     perBigram — { ab:  {n, errors, sumMs} }
     perTrigram— { abc: {n, errors, sumMs} }
   Updated each keystroke via record(prev, ch, correct, keyMs, prev2).
   Derives weak() / weakBigram() rates that the wordpicker consumes.

   perTrigram is NOT consumed by the picker. It exists because the two
   aggregate maps above cannot answer "which bigrams chain into which
   trigrams": n('th')=50 and n('he')=40 says nothing about how many of
   those were 'the'. That is information the counts destroyed, and no
   amount of arithmetic on them brings it back — reconstructing it would
   mean assuming an English trigram distribution and calling the result
   the user's data. So the chain is recorded directly. */

import { bigramsOf } from "./bigrams.js";
import { laplaceRate, mean, stdev, clamp } from "../util/stats-math.js";
import { fingerForKey } from "./layouts.js";
import { rankWeakKeys, keyWeakness, MIN_SHOWN } from "./weak-keys.js";
import { HESITATION_EDGES, HESITATION_FIELDS } from "./limits.js";

const MAX_KEY_N = 200;
const MAX_BG_N = 100;
/* Deliberately below MAX_BG_N. Every trigram keystroke also increments
   the bigram it ends with, so a saturated trigram can never claim more
   samples than its own parent bigram and the chord diagram cannot draw
   a chain wider than the ribbon it hangs off. */
const MAX_TG_N = 60;

/* One keystroke added to an entry of a capped store (perKey, perBigram,
   perTrigram). Under the cap it is a plain count. At the cap, n, errors
   and sumMs are all scaled by (cap - 1) / cap before the new sample is
   added, so n stays at the cap while errors / n and sumMs / n stay true
   rates: a sliding window of about `cap` samples in which the newest
   counts most.

   Until 1 November 2026 only errors and sumMs were scaled (by 0.95) and
   n stayed put. Their steady state was 20 samples' worth over a count
   of 200, so a key past its cap showed a tenth of its real error rate
   and press time (a bigram a fifth), on the stats page and in weak()
   below, which then drilled the keys typed most the least. An entry
   saved under the old rule is still a valid count; its rates climb back
   to the truth over the next few hundred presses of that key.

   A press with no usable time (the first of a run, or one after a pause
   of two seconds or more) still counts as a sample, as perCharDetail
   counts it, and adds nothing to sumMs.

   So sumMs / n reads too fast, the flaw release 238 found in the key
   views. From release 256 every entry also keeps t, its timed presses,
   and tMs, their time, scaled with the rest at the cap, so a pair's
   press time is tMs / t (stats/key-numbers.js, pressTiming, which also
   says how an entry from before is read). */
function addSample(entry, cap, correct, keyMs) {
  const e = entry || { n: 0, errors: 0, sumMs: 0, t: 0, tMs: 0 };
  /* An entry from before keeps no t. Its sumMs is the time of most of its
     n presses, and which of them were untimed was never kept, so it is
     taken as n timed presses, as engine/weak-keys.js has read it; the
     window carries that guess out within a cap's worth of presses. */
  if (!Number.isFinite(e.t)) { e.t = e.sumMs > 0 ? e.n : 0; e.tMs = e.sumMs > 0 ? e.sumMs : 0; }
  if (e.n >= cap) {
    const f = (cap - 1) / e.n;
    e.n = cap - 1;
    e.errors *= f;
    e.sumMs *= f;
    if (e.t) { e.t *= f; e.tMs *= f; }
  }
  e.n++;
  if (!correct) e.errors++;
  if (timed(keyMs)) { e.sumMs += keyMs; e.t = (e.t || 0) + 1; e.tMs = (e.tMs || 0) + keyMs; }
  return e;
}

/* Key hesitation (release 256): each timed press of a key counts in one
   of six bands of its time, h0 to h5, kept in perCharDetail beside the
   sums and summed by sync like them (engine/limits.js, HESITATION_EDGES). */
export { HESITATION_EDGES, HESITATION_FIELDS };
export function hesitationBand(keyMs) {
  let i = 0;
  while (i < HESITATION_EDGES.length && keyMs >= HESITATION_EDGES[i]) i++;
  return i;
}

export class AdaptiveModel {
  constructor(state, opts = {}) {
    this.perKey = state?.perKey || {};
    this.perBigram = state?.perBigram || {};
    this.perTrigram = state?.perTrigram || {};
    // v2 stores — populated as the user types. Carry-forward existing
    // values so per-profile data accrues across sessions.
    this.perFinger = state?.perFinger || {};
    this.perCharDetail = state?.perCharDetail || {};
    this.layout = opts.layout || (state?.settings && state.settings.layout) || "qwerty";
    /* What the two uncapped stores held the last time they were saved.
       See serializeForSave(). */
    this._savedFinger = cloneCounts(this.perFinger);
    this._savedChar = cloneCounts(this.perCharDetail);
    /* The model epoch this instance was built in: the time of the last
       "Reset adaptive model". If the stored profile has moved to a
       later one by the time this is saved, what is in memory here is
       data from before a reset and must not be written back. */
    this.epoch = (state && state.modelEpoch) || null;
  }

  record(prev, ch, correct, keyMs, prev2) {
    if (typeof ch !== "string") return;
    if (!ch || ch === "" ) return;
    // Per-key
    this.perKey[ch] = addSample(this.perKey[ch], MAX_KEY_N, correct, keyMs);
    // Per-finger (v2). Maps the char to its 10-bucket finger via the
    // active layout. Skipped for unmapped chars (uppercase, accents,
    // unusual symbols) so the buckets stay clean.
    const finger = fingerForKey(ch, this.layout);
    if (finger) {
      const f = this.perFinger[finger] || { n: 0, errors: 0, sumMs: 0 };
      f.n++;
      if (!correct) f.errors++;
      if (timed(keyMs)) { f.sumMs += keyMs; f.t = (f.t || 0) + 1; f.tMs = (f.tMs || 0) + keyMs; }
      this.perFinger[finger] = f;
    }
    // Per-char detail (v2). Mirrors perKey but adds lastSeen + lastError
    // for the character report's "recently failed" surfacing.
    const d = this.perCharDetail[ch] || { n: 0, errors: 0, sumMs: 0, lastSeen: null, lastError: null };
    d.n++;
    /* n counts every press; sumMs only the timed ones (a run's first
       key has no time, and a press after a pause of 2 s or more is left
       out). So t counts the timed presses and tMs their time, from
       release 238 on, and a key's press time is tMs / t, not sumMs / n,
       which read too fast (stats/key-numbers.js, pressTiming). */
    if (timed(keyMs)) {
      d.sumMs += keyMs; d.t = (d.t || 0) + 1; d.tMs = (d.tMs || 0) + keyMs;
      const h = HESITATION_FIELDS[hesitationBand(keyMs)];
      d[h] = (d[h] || 0) + 1;
    }
    d.lastSeen = Date.now();
    if (!correct) { d.errors++; d.lastError = d.lastSeen; }
    this.perCharDetail[ch] = d;
    // Bigram
    if (prev && typeof prev === "string" && prev.length === 1) {
      const ab = prev + ch;
      this.perBigram[ab] = addSample(this.perBigram[ab], MAX_BG_N, correct, keyMs);

      /* Trigram — one more char of context. prev2 is threaded in from
         the engine's TARGET array rather than remembered here: the
         engine re-calls record() for a cursor position it has already
         visited when the user backspaces and retypes, so an
         internally-kept history would drift out of step with the text
         while the passed-in one stays correct. */
      if (prev2 && typeof prev2 === "string" && prev2.length === 1) {
        const abc = prev2 + ab;
        this.perTrigram[abc] = addSample(this.perTrigram[abc], MAX_TG_N, correct, keyMs);
      }
    }
  }

  // Returns { keyScores, meanMs, stdevMs }
  keySnapshot() {
    const keys = Object.keys(this.perKey);
    const avgs = [];
    for (const k of keys) {
      const e = this.perKey[k];
      if (e.n >= 5 && e.sumMs > 0) avgs.push(perPress(e));
    }
    const m = mean(avgs);
    const sd = stdev(avgs) || 1;
    return { meanMs: m, stdevMs: sd };
  }

  /* A key's weakness on [0, 1], by the one ranking (engine/weak-keys.js,
     release 247): its error rate shrunk toward this person's own, then
     its speed against the other keys of its finger. */
  weak(ch) {
    return keyWeakness(this.perKey, ch, { layout: this.layout });
  }

  weakBigram(ab) {
    const e = this.perBigram[ab];
    if (!e || e.n < 5) return 0;
    const errRate = laplaceRate(e.errors, e.n);
    const avg = perPress(e);
    const { meanMs, stdevMs } = this.keySnapshot();
    const norm = clamp((avg - meanMs) / (stdevMs || 1), 0, 3) / 3;
    return 0.7 * errRate + 0.3 * norm;
  }

  /* The weakest keys, weakest first, as [ch, weight] for the word
     picker. `allowed` limits them to the keys the words can hold (a word
     list's own characters), so the picker never chases a key its list
     cannot give. The weight falls with the rank, from 0.4 to 0.1. */
  weakChars(k = 15, allowed = null) {
    const rows = rankWeakKeys(this.perKey, { layout: this.layout, allowed })
      .filter((r) => r.n >= MIN_SHOWN && (r.rate > r.pooled + 1e-9 || r.z > 0.5))
      .slice(0, k);
    return rows.map((r, i) => [r.ch, 0.4 - (0.3 * i) / Math.max(1, rows.length - 1 || 1)]);
  }

  weakBigrams(k = 30) {
    const out = [];
    for (const ab of Object.keys(this.perBigram)) {
      const w = this.weakBigram(ab);
      if (w > 0) out.push([ab, w]);
    }
    out.sort((a, b) => b[1] - a[1]);
    return out.slice(0, k);
  }

  /* ── Weighting within one lesson's key set ─────────────────────
     weakChars()/weakBigrams() rank the WHOLE keyboard and keep a
     global top-N. When the user's data is dominated by the keys they
     are currently drilling, that top-15 does contain the lesson's own
     keys and the whole-keyboard picker works fine on a restricted
     lesson — measured, it lifts lesson 5's worst key from 4.4% to 6.1%
     as errors climb.

     It fails when at least fifteen OUT-OF-SET keys are weaker than the
     lesson's weakest IN-SET key, which pushes every key the lesson
     actually uses out of the top-15. Then the weak map matches nothing
     in the filtered word list, every word scores only scoreWord()'s
     `0.05 * length` floor, and the draw collapses to length-weighted
     uniform. That is the normal state for anyone whose lifetime
     profile is dominated by digits and symbols — someone working the
     lessons out of order, or returning to the basics after the number
     drills.

     keyWeights()/bigramWeights() score every key in the set directly
     instead of ranking it against the keyboard, so a set of two keys
     and a set of twenty-six both get a signal, and out-of-set weakness
     can never crowd the lesson's own keys out. */
  keyWeights(keys) {
    const chars = Array.from(new Set(Array.from(keys || "")));
    return normalizeWeights(chars.map((c) => [c, this.weak(c)]));
  }

  bigramWeights(keys) {
    const set = new Set(Array.from(keys || ""));
    const entries = [];
    for (const ab of Object.keys(this.perBigram)) {
      if (ab.length !== 2) continue;
      if (!set.has(ab[0]) || !set.has(ab[1])) continue;
      entries.push([ab, this.weakBigram(ab)]);
    }
    return normalizeWeights(entries);
  }

  serialize() {
    return {
      perKey: this.perKey,
      perBigram: this.perBigram,
      perTrigram: this.perTrigram,
      perFinger: this.perFinger,
      perCharDetail: this.perCharDetail,
    };
  }

  /* What session-recorder.js needs to save a finished run.

     perKey, perBigram and perTrigram are capped and decaying, so the
     profile simply takes this instance's copy. perFinger and
     perCharDetail are not: they only ever count up, which makes them
     SUMS, and a sum written back wholesale is wrong as soon as anything
     else has added to the stored copy since this instance read it. Two
     tabs did that to each other (the second to finish erased the
     first's counts), and a sync that folds another device's counts in
     while a run is in progress would be erased the same way.

     So for those two, this hands over only what was counted SINCE THE
     LAST SAVE, and the recorder adds it to whatever is stored now. Call
     it once per recorded run: it moves the mark. serialize() above does
     not, and stays safe to call for a snapshot. */
  serializeForSave() {
    const additive = {
      perFinger: countsSince(this.perFinger, this._savedFinger),
      perCharDetail: countsSince(this.perCharDetail, this._savedChar),
    };
    this._savedFinger = cloneCounts(this.perFinger);
    this._savedChar = cloneCounts(this.perCharDetail);
    return { ...this.serialize(), additive, epoch: this.epoch };
  }
}

/* An entry's time a press: over its timed presses where it keeps them
   (release 256), else over every press, as before. */
function perPress(e) {
  return e.t > 0 && e.tMs > 0 ? e.tMs / e.t : e.sumMs / e.n;
}

/* A press with a time that counts toward a key's press time. */
function timed(keyMs) { return Number.isFinite(keyMs) && keyMs > 0 && keyMs < 2000; }

function cloneCounts(map) {
  const out = {};
  for (const k of Object.keys(map || {})) {
    const e = map[k] || {};
    out[k] = { n: e.n || 0, errors: e.errors || 0, sumMs: e.sumMs || 0, t: e.t || 0, tMs: e.tMs || 0 };
    for (const h of HESITATION_FIELDS) if (e[h]) out[k][h] = e[h];
  }
  return out;
}
/* now - then, per key. lastSeen / lastError ride along where the store
   has them (perCharDetail): they are times, not counts, and the recorder
   keeps the later one. Keys that did not move are left out. */
function countsSince(now, then) {
  const out = {};
  for (const k of Object.keys(now || {})) {
    const e = now[k] || {}, was = (then && then[k]) || {};
    const d = { n: (e.n || 0) - (was.n || 0), errors: (e.errors || 0) - (was.errors || 0), sumMs: (e.sumMs || 0) - (was.sumMs || 0) };
    const t = (e.t || 0) - (was.t || 0), tMs = (e.tMs || 0) - (was.tMs || 0);
    if (t > 0) { d.t = t; d.tMs = tMs; }
    /* The six bands of key hesitation (release 256), where they moved. */
    for (const h of HESITATION_FIELDS) { const v = (e[h] || 0) - (was[h] || 0); if (v > 0) d[h] = v; }
    if (d.n <= 0 && d.errors <= 0 && d.sumMs <= 0) continue;
    if ("lastSeen" in e) d.lastSeen = e.lastSeen || null;
    if ("lastError" in e) d.lastError = e.lastError || null;
    out[k] = d;
  }
  return out;
}

/* weight(c) = 1 + WEIGHT_GAIN * weak(c).

   Linear in ABSOLUTE weakness, deliberately. The obvious alternative —
   scaling each key against its own set's mean — was implemented first
   and is broken: rel = n*w/(w + S) tends to n as w grows, because the
   mean rises along with the key you are measuring. Measured on lesson
   5, weak(k) climbing 0.406 -> 0.700 moved rel only 10.32 -> 10.97, so
   the response was already pinned at its ceiling before the sweep even
   started and a key with 100 errors drilled no harder than one with 2.
   That is saturating by construction, not because of any clamp.

   The linear form also matches the whole-keyboard picker this
   generalises. scoreWord() scores a word `sum(weak) + 0.05*length`, so
   for a four-letter word carrying one weak char its edge over a clean
   word is (0.2 + w)/0.2 = 1 + 5w — the same shape, with the gain fixed
   by word length instead of stated outright. WEIGHT_GAIN = 6 keeps the
   response at or above that across the whole error range (see the
   sweep in the handoff) while being length-independent, which is what
   lets the synthetic drills use it too.

   Equal weakness across the set gives equal weights, so a set nobody
   has a problem with is drawn uniformly. */
const WEIGHT_GAIN = 6;

/* weak() is 0.6*errRate + 0.4*normalisedSlowness, both of which are
   defined on [0, 1], so a legitimate weakness is always in range and
   this clamp is a no-op for it. It exists for CORRUPT persisted state:
   a NaN must read as "unknown" (neutral), and an Infinity as "as weak
   as it gets" (maximum). Letting either through unhandled used to give
   the key weight 1 — the MINIMUM — so the single worst key in the set
   became the least practised one. Degrade to neutral or to maximum,
   never to minimum. */
function sanitizeWeakness(w) {
  const n = Number(w);
  if (Number.isNaN(n)) return 0;
  if (n === Infinity) return 1;
  return clamp(n, 0, 1);
}

/* [key, rawWeakness][] → Map<key, weight>, every weight a finite
   number >= 1.

   The base of 1 is load-bearing twice over: every key in the set keeps
   appearing no matter how clean it is, and a model with no samples
   (all weaknesses 0) produces all-1s, i.e. a uniform draw.

   The spread is then capped so the strongest weight is at most
   `entries.length` times the weakest. Past that ratio one key takes
   over half the drill and the lesson stops being about its key set —
   the real risk on a two-key alternation drill, where the cap holds it
   to 2:1. It is scaled to set size because it is only ever meant to
   bind on tiny sets. Measured: it binds only for sets of six keys or
   fewer, and even then holds the worst key to at most 67% of a
   synthetic draw; from seven keys up the cap sits at or above the
   maximum weight 1 + WEIGHT_GAIN can produce, so it cannot bind at
   all. It does not bind anywhere in the measured sweep. */
function normalizeWeights(entries) {
  const out = new Map();
  if (!entries.length) return out;
  const scored = entries.map(([k, w]) => [k, 1 + WEIGHT_GAIN * sanitizeWeakness(w)]);
  let lo = Infinity;
  for (const [, w] of scored) if (w < lo) lo = w;
  const cap = lo * entries.length;
  for (const [k, w] of scored) out.set(k, Math.min(w, cap));
  return out;
}

/* Word score for the key-set picker: a base of 1 plus the EXCESS
   weight each char and bigram carries over the neutral 1.

   Summing the excess rather than the weights themselves is what keeps
   this length-neutral. A clean nine-letter word and a clean two-letter
   word both score exactly 1, so the lesson's word-length mix is left
   alone (shifting it is the job of the "short"/"long" speed builders).
   Averaging instead of summing was tried and is too blunt: it rewards
   words with a high *fraction* of weak keys, so words dense in one
   weak key crowd out the other weak keys in the same set, and the
   weak-key group as a whole barely gains any exposure.

   Because keyWeights is linear in weak(), this inherits its monotonic
   response: a word's score keeps climbing with the weakness of the
   keys in it rather than pinning at a ceiling. */
export function scoreInKeySet(word, keyMap, bgMap) {
  const chars = Array.from(String(word || ""));
  if (!chars.length) return 1;
  let s = 1;
  for (const c of chars) s += (keyMap.get(c) ?? 1) - 1;
  if (bgMap && bgMap.size) {
    for (const ab of bigramsOf(word)) s += (bgMap.get(ab) ?? 1) - 1;
  }
  return s;
}

export function scoreWord(word, weakMap, weakBgMap) {
  let s = 0;
  for (const c of word) {
    const v = weakMap.get(c);
    if (v) s += v;
  }
  for (const ab of bigramsOf(word)) {
    const v = weakBgMap.get(ab);
    if (v) s += 2 * v;
  }
  s += 0.05 * word.length;
  return s;
}
