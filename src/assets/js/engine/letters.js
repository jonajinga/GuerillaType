/* Letter practice: start with a few letters, add one when they are all
   fast enough, and put the slowest letter in every word (the owner's
   request of 9 November 2026). Written from the idea alone; every line
   is this site's.

   Pure: plain data in and out, no storage, no DOM, no fetch, and no
   clock but the times handed in, so scripts/check-letters.mjs can hold
   every rule to its numbers in Node. pages/practice-boot.js draws the
   words and the letters, pages/settings-boot.js holds the targets, reset
   and unlock all, and sync/merge.js folds the progress across devices
   with mergeLetters below.

   The parts:

   ORDER  For a language and a layout, the letters in the order they
          open (letterOrder). Each letter's share of the language comes
          from its 1k list, each word weighted by its rank (the lists are
          ordered by frequency). The first START letters are the set,
          among the twelve most frequent, under which the most of the
          list's words can be typed, with a bonus for each letter on the
          layout's home row; they are then put in order of frequency.
          Every other letter follows in order of frequency.

   WORDS  makeWords draws a run's words from the open letters only. Each
          letter of a made-up word is chosen by the two before it, from
          how often the list's own words continue that way, so the words
          sound like the language; a context the open letters cannot
          continue falls back to the one letter before, and then to any
          open letter. The focus letter is in every word. Real words
          from the list are mixed in when enough of them use only the
          open letters and the focus letter. Every word goes through the
          word filter (engine/wordfilter.js), in the list's language, and
          a made-up word is also refused when a filtered word of four or
          more letters is hidden inside it.

   MODEL  The progress record keeps, per letter, a sliding window of its
          last presses, by the rule engine/adaptive.js keeps its per-key
          windows: n presses, the errors among them, and the time of the
          timed ones. Past LETTER_CAP the old presses are scaled down, so
          the newest count most and the rates stay true.

   RULES  A letter's speed is 12,000 / its average press time in ms (a
          word is five presses). Its confidence is how close it is to the
          target: its speed as a share of the target speed, held back
          when its accuracy is under the target accuracy, at most 1. A
          letter is ready at confidence 1 with at least MIN_PRESSES
          presses behind it. When every open letter is ready, the next
          letter opens (one at a time). The focus letter is the open
          letter with the lowest confidence; a letter without enough
          presses yet counts as less than any letter that has them, the
          newest first.

   The progress record, one per language and layout, in profile.letters:
     { open: "etaoin",            the open letters, in the order opened
       keys: { e: [n, errors, timed, sumMs], ... },
       at: "2026-11-09T...Z" }    the last time it changed
   A record is the person's own and is never sent anywhere but to their
   own devices through sync. */

import { isBlocked } from "./wordfilter.js";
import { keyCellFor } from "./layouts.js";

export const START = 6;
export const DEFAULT_WPM = 35;
export const DEFAULT_ACC = 95;
export const WPM_MIN = 10;
export const WPM_MAX = 150;
export const ACC_CHOICES = [90, 95, 97, 98, 100];
/* Presses a letter keeps, and how many it needs before it is judged. */
export const LETTER_CAP = 60;
export const MIN_PRESSES = 25;
/* Words in one run. */
export const RUN_WORDS = 25;
/* A training lesson's length (release 24; the owner's decision of 13
   November 2026: about 45 seconds), in seconds, and the choices. */
export const LESSON_SECONDS = [30, 45, 60, 90, 120];
export const DEFAULT_LESSON_SECONDS = 45;
export function lessonSeconds(prefs) {
  const v = Number(prefs && prefs.lettersSeconds);
  return LESSON_SECONDS.includes(v) ? v : DEFAULT_LESSON_SECONDS;
}
/* How many words fill `secs` at the person's speed on their open
   letters (their average, or 20 wpm before any is known), at least 10
   and at most 80. A word is five characters and a space, as in wpm. */
export function lessonWords(rows, secs = DEFAULT_LESSON_SECONDS) {
  const speeds = (rows || []).filter((r) => r.state !== "locked" && r.wpm != null).map((r) => r.wpm);
  const wpm = speeds.length ? speeds.reduce((a, b) => a + b, 0) / speeds.length : 20;
  /* Made-up words are short, about four letters and a space: five
     characters each, so a word here is near a wpm word. */
  return Math.max(10, Math.min(80, Math.round((wpm * secs) / 60)));
}
/* The letters whose confidence rose in a lesson, in whole points, the
   most first: [{ ch, points }]. A letter judged for the first time
   counts from zero. */
export function confidenceGains(before, after) {
  const was = new Map((before || []).map((r) => [r.ch, r.conf == null ? 0 : r.conf]));
  return (after || [])
    .filter((r) => r.state !== "locked" && r.conf != null)
    .map((r) => ({ ch: r.ch, points: Math.round((r.conf - (was.get(r.ch) || 0)) * 100) }))
    .filter((g) => g.points >= 1)
    .sort((a, b) => b.points - a.points);
}
/* How many of the most frequent letters the first set is chosen from. */
const START_POOL = 12;
/* How much each home-row letter adds to a first set's score. */
const HOME_BONUS = 0.12;
/* How many of a list's words the first set is judged on. */
const COVER_WORDS = 2000;
/* A press slower than this is a pause, not the key. */
const PAUSE_MS = 2000;

/* The target every open letter must reach, from the profile's
   preferences (Settings > Typing test > Letter practice): a speed in
   wpm and an accuracy in percent. */
export function lettersTarget(prefs) {
  const pr = prefs && typeof prefs === "object" ? prefs : {};
  const wpm = Number(pr.lettersWpm);
  const acc = Number(pr.lettersAcc);
  return {
    wpm: Number.isFinite(wpm) && wpm >= WPM_MIN && wpm <= WPM_MAX ? wpm : DEFAULT_WPM,
    acc: ACC_CHOICES.includes(acc) ? acc : DEFAULT_ACC,
  };
}

/* ── Languages ─────────────────────────────────────────────────────── */

/* The language of a word list ("fr" for fr-5k), or null for a list that
   is not a language (code, numbers, the collections). */
export function letterLanguage(listId) {
  const m = /^([a-z]{2})-(1k|5k|10k|20k|50k)$/.exec(String(listId || ""));
  return m ? m[1] : null;
}
/* The list a language's letter order is read from: its 1k, which every
   language with a list has, so en-1k and en-10k share one order. */
export const orderListFor = (lang) => `${lang || "en"}-1k`;
/* One progress record per language and layout. */
export const progressKey = (lang, layout) => `${lang || "en"}:${layout || "qwerty"}`;

/* The words of a list that are letters only, lowercase, once each, in
   the list's order. */
export function plainWords(list) {
  const out = [];
  const seen = new Set();
  for (const raw of list || []) {
    const w = String(raw || "").normalize("NFC").toLowerCase();
    if (!w || seen.has(w) || !/^\p{L}+$/u.test(w)) continue;
    seen.add(w);
    out.push(w);
  }
  return out;
}
const chars = (w) => Array.from(w);
/* A word's weight by its rank: the lists are ordered by frequency, and
   a word's share of running text falls about as 1 / rank. */
const rankWeight = (i) => 1 / (i + 10);

/* ── Order ─────────────────────────────────────────────────────────── */

/* Each letter's share of the list's running text. */
export function letterShares(words) {
  const raw = new Map();
  let total = 0;
  plainWords(words).forEach((w, i) => {
    const wt = rankWeight(i);
    for (const c of chars(w)) { raw.set(c, (raw.get(c) || 0) + wt); total += wt; }
  });
  const out = new Map();
  for (const [c, v] of raw) out.set(c, total ? v / total : 0);
  return out;
}

export const onHomeRow = (ch, layout) => {
  const cell = keyCellFor(ch, layout || "qwerty");
  return !!(cell && cell.row === 2);
};

/* The letters of a language in the order they open on a layout. */
export function letterOrder(words, layout = "qwerty") {
  const plain = plainWords(words);
  const shares = letterShares(plain);
  const byFreq = [...shares.keys()].sort((a, b) => (shares.get(b) - shares.get(a)) || (a < b ? -1 : 1));
  if (byFreq.length <= START) return byFreq;
  const pool = byFreq.slice(0, Math.min(START_POOL, byFreq.length));
  const bit = new Map(pool.map((c, i) => [c, 1 << i]));
  /* Each word of the first COVER_WORDS that uses only pool letters, as
     a mask over the pool, with its weight. */
  const masks = new Map();
  plain.slice(0, COVER_WORDS).forEach((w, i) => {
    let m = 0;
    for (const c of chars(w)) {
      const b = bit.get(c);
      if (!b) { m = -1; break; }
      m |= b;
    }
    if (m > 0) masks.set(m, (masks.get(m) || 0) + rankWeight(i));
  });
  const entries = [...masks.entries()];
  const home = pool.map((c) => onHomeRow(c, layout));
  let best = null;
  const n = pool.length;
  /* Every set of START letters from the pool: at most 924 of them. */
  const visit = (start, chosen, mask) => {
    if (chosen.length === START) {
      let cover = 0;
      for (const [m, wt] of entries) if ((m & ~mask) === 0) cover += wt;
      let homes = 0, freq = 0;
      for (const i of chosen) { if (home[i]) homes++; freq += shares.get(pool[i]); }
      const score = cover * (1 + HOME_BONUS * homes) + 1e-6 * freq;
      if (!best || score > best.score + 1e-12) best = { score, chosen: chosen.slice() };
      return;
    }
    for (let i = start; i <= n - (START - chosen.length); i++) {
      chosen.push(i);
      visit(i + 1, chosen, mask | (1 << i));
      chosen.pop();
    }
  };
  visit(0, [], 0);
  const first = new Set(best.chosen.map((i) => pool[i]));
  return [...byFreq.filter((c) => first.has(c)), ...byFreq.filter((c) => !first.has(c))];
}

/* ── Progress ──────────────────────────────────────────────────────── */

export function newProgress(order, nowIso) {
  return { open: (order || []).slice(0, START).join(""), keys: {}, at: nowIso || new Date().toISOString() };
}

/* A stored record made safe to read: unknown shapes become a new one. */
export function cleanProgress(rec, order, nowIso) {
  if (!rec || typeof rec !== "object" || typeof rec.open !== "string") return newProgress(order, nowIso);
  const known = new Set(order || []);
  const open = [];
  for (const c of chars(rec.open)) if (known.has(c) && !open.includes(c)) open.push(c);
  /* The first letters are always open, whatever the record says. */
  for (const c of (order || []).slice(0, START)) if (!open.includes(c)) open.push(c);
  const keys = {};
  const src = rec.keys && typeof rec.keys === "object" ? rec.keys : {};
  for (const c of Object.keys(src)) {
    const e = src[c];
    if (!Array.isArray(e) || e.length < 4) continue;
    const [n, err, t, ms] = e.map((x) => (Number.isFinite(Number(x)) && Number(x) >= 0 ? Number(x) : 0));
    keys[c] = [Math.min(n, LETTER_CAP), Math.min(err, n), Math.min(t, n), ms];
  }
  return { open: open.join(""), keys, at: typeof rec.at === "string" ? rec.at : (nowIso || new Date().toISOString()) };
}

const r2 = (x) => Math.round(x * 100) / 100;
/* One press of a letter into its window. */
export function addPress(entry, ok, ms) {
  let [n, err, t, sum] = Array.isArray(entry) ? entry : [0, 0, 0, 0];
  if (n >= LETTER_CAP) {
    const f = (LETTER_CAP - 1) / n;
    n = LETTER_CAP - 1;
    err *= f; t *= f; sum *= f;
  }
  n += 1;
  if (!ok) err += 1;
  if (Number.isFinite(ms) && ms > 0 && ms < PAUSE_MS) { t += 1; sum += ms; }
  return [r2(n), r2(err), r2(t), Math.round(sum)];
}

/* What one letter's window says, against a target. */
export function letterStat(entry, target = {}) {
  const wpmT = Number(target.wpm) || DEFAULT_WPM;
  const accT = Number.isFinite(Number(target.acc)) ? Number(target.acc) : DEFAULT_ACC;
  const [n, err, t, sum] = Array.isArray(entry) ? entry : [0, 0, 0, 0];
  const wpm = t > 0 && sum > 0 ? 12000 / (sum / t) : null;
  const acc = n > 0 ? Math.max(0, 100 * (1 - err / n)) : null;
  if (n < MIN_PRESSES || wpm == null) return { n, wpm, acc, conf: null, ready: false };
  const speedPart = wpm / wpmT;
  const accPart = acc >= accT ? 1 : Math.max(0, 1 - (accT - acc) / Math.max(5, 100 - accT));
  const conf = Math.max(0, Math.min(1, speedPart, accPart));
  return { n, wpm, acc, conf, ready: conf >= 1 };
}

/* Lower is weaker: a letter not yet judged is below every judged one,
   the fewer its presses the lower. */
const weakness = (s) => (s.conf == null ? Math.min(s.n, MIN_PRESSES) / MIN_PRESSES - 1.0001 : s.conf);

/* The focus letter: the open letter with the lowest confidence; between
   equals, the one opened last. */
export function focusLetter(rec, target) {
  const open = chars((rec && rec.open) || "");
  let best = null, bestW = Infinity;
  for (let i = open.length - 1; i >= 0; i--) {
    const w = weakness(letterStat(rec.keys && rec.keys[open[i]], target));
    if (w < bestW - 1e-9) { best = open[i]; bestW = w; }
  }
  return best;
}

/* Every letter of the order, as the page shows it. */
export function letterRows(rec, order, target) {
  const open = new Set(chars((rec && rec.open) || ""));
  const focus = focusLetter(rec, target);
  return (order || []).map((ch) => {
    const s = letterStat(rec && rec.keys && rec.keys[ch], target);
    const state = ch === focus ? "focus" : open.has(ch) ? "open" : "locked";
    return { ch, state, ...s };
  });
}

/* The letter that opens next, or null when all are open. */
export function nextLetter(rec, order) {
  const open = new Set(chars((rec && rec.open) || ""));
  return (order || []).find((c) => !open.has(c)) || null;
}

/* Is every open letter ready? */
export function allReady(rec, target) {
  const open = chars((rec && rec.open) || "");
  return open.length > 0 && open.every((c) => letterStat(rec.keys && rec.keys[c], target).ready);
}

/* Open the next letter when every open letter is ready. One letter at
   a time: the new one has no presses, so it is never ready at once. */
export function unlockStep(rec, order, target, nowIso) {
  const next = nextLetter(rec, order);
  if (!next || !allReady(rec, target)) return { rec, added: null };
  return { rec: { ...rec, open: rec.open + next, at: nowIso || new Date().toISOString() }, added: next };
}

/* A finished run into the record: each press of a letter of the order,
   then one unlock step. `presses` is [{ ch, ok, ms }], the expected
   character of each key typed. */
export function applyRun(rec, presses, order, target, nowIso) {
  const known = new Set(order || []);
  const keys = { ...((rec && rec.keys) || {}) };
  let any = false;
  for (const p of presses || []) {
    const ch = typeof (p && p.ch) === "string" ? p.ch.toLowerCase() : "";
    if (!known.has(ch)) continue;
    keys[ch] = addPress(keys[ch], !!p.ok, Number(p.ms));
    any = true;
  }
  const at = nowIso || new Date().toISOString();
  const next = { ...rec, keys, at: any ? at : rec.at };
  return unlockStep(next, order, target, at);
}

export function unlockAll(rec, order, nowIso) {
  return { ...rec, open: (order || []).join(""), at: nowIso || new Date().toISOString() };
}

/* ── Words ─────────────────────────────────────────────────────────── */

const START_MARK = "^";
const END_MARK = "$";

/* What the made-up words are drawn from: for each two letters, the
   letters that follow them in the list's words, and how often; the
   same for one letter; and the real words. Made once per list. */
export function wordModel(list) {
  const words = plainWords(list);
  const tri = new Map();
  const bi = new Map();
  const add = (map, key, ch) => {
    let m = map.get(key);
    if (!m) map.set(key, (m = new Map()));
    m.set(ch, (m.get(ch) || 0) + 1);
  };
  for (const w of words) {
    let a = START_MARK, b = START_MARK;
    for (const ch of [...chars(w), END_MARK]) {
      add(tri, a + "\u0001" + b, ch);
      add(bi, b, ch);
      a = b;
      b = ch;
    }
  }
  const lengths = words.map((w) => chars(w).length).filter((n) => n >= 2 && n <= 10);
  return { words, real: new Set(words), tri, bi, lengths: lengths.length ? lengths : [3, 4, 5, 6] };
}

/* A made-up word of four or more letters that hides a filtered word. */
function hidesBlocked(word, blocked) {
  const cs = chars(word);
  for (let i = 0; i < cs.length; i++) {
    for (let j = i + 4; j <= cs.length; j++) {
      if (i === 0 && j === cs.length) continue;
      if (blocked(cs.slice(i, j).join(""))) return true;
    }
  }
  return false;
}

function pickWeighted(entries, rng) {
  let total = 0;
  for (const [, w] of entries) total += w;
  if (!(total > 0)) return null;
  let r = rng() * total;
  for (const [c, w] of entries) { r -= w; if (r <= 0) return c; }
  return entries[entries.length - 1][0];
}

/* One made-up word from the open letters. */
function madeUp(model, open, focus, rng) {
  const lens = model.lengths;
  const want = Math.max(2, Math.min(9, lens[Math.floor(rng() * lens.length)]));
  const out = [];
  let a = START_MARK, b = START_MARK;
  for (let guard = 0; guard < 12; guard++) {
    const len = out.length;
    const choices = (map, key) => {
      const m = map.get(key);
      if (!m) return [];
      const es = [];
      for (const [c, w] of m) {
        if (c === END_MARK) {
          if (len < 2) continue;
          /* Ending is likelier once the word is as long as wanted. */
          es.push([c, len >= want ? w * 4 : w * 0.25]);
        } else if (open.has(c) && len < 9) {
          es.push([c, c === focus && !out.includes(focus) ? w * 3 : w]);
        }
      }
      return es;
    };
    let es = choices(model.tri, a + "\u0001" + b);
    if (!es.length) es = choices(model.bi, b);
    let ch = pickWeighted(es, rng);
    if (ch == null) {
      if (len >= 2) break;
      const opts = [...open];
      ch = opts[Math.floor(rng() * opts.length)];
    }
    if (ch === END_MARK) break;
    out.push(ch);
    a = b;
    b = ch;
  }
  return out.join("");
}

/* Put the focus letter into a word that lacks it, where the list's
   words most often have it between the letters on either side. */
function withFocus(word, focus, model) {
  const cs = chars(word);
  let best = cs.length, bestS = -1;
  for (let i = 0; i <= cs.length; i++) {
    const before = i ? cs[i - 1] : START_MARK;
    const after = i < cs.length ? cs[i] : END_MARK;
    const s = ((model.bi.get(before) || new Map()).get(focus) || 0) * ((model.bi.get(focus) || new Map()).get(after) || 0);
    if (s > bestS) { bestS = s; best = i; }
  }
  cs.splice(best, 0, focus);
  return cs.join("");
}

/* `n` words for a run, every one with the focus letter in it, none with
   a letter that is not open, none the word filter removes.
     opts.blocked  (word) -> true for a word the filter removes; by
                   default the site's filter for English;
     opts.rng      a random source, for the gate. */
export function makeWords(model, open, focus, n, opts = {}) {
  const rng = opts.rng || Math.random;
  const blocked = typeof opts.blocked === "function" ? opts.blocked : (w) => isBlocked(w);
  const openSet = new Set(chars(typeof open === "string" ? open : (open || []).join("")));
  if (focus) openSet.add(focus);
  const usable = (w) => chars(w).every((c) => openSet.has(c));
  const real = model.words.filter((w) => chars(w).length >= 2 && usable(w) && (!focus || w.includes(focus)) && !blocked(w));
  /* Real words take a share that grows with how many there are, to at
     most half; with fewer than eight there are none. */
  const realShare = real.length >= 8 ? Math.min(0.5, real.length / 60) : 0;
  const out = [];
  for (let i = 0; i < n; i++) {
    let w = null;
    for (let t = 0; t < 30 && w == null; t++) {
      let cand;
      if (rng() < realShare) cand = real[Math.floor(rng() * real.length)];
      else {
        cand = madeUp(model, openSet, focus, rng);
        if (focus && !cand.includes(focus)) cand = t < 20 ? null : withFocus(cand, focus, model);
        if (cand && (blocked(cand) || hidesBlocked(cand, blocked))) cand = null;
      }
      if (!cand || !usable(cand) || cand === out[out.length - 1]) continue;
      w = cand;
    }
    /* Nothing passed in thirty tries (a set of letters so small the
       chain cannot move): the focus letter on its own, doubled. */
    if (w == null) w = focus ? focus + focus : [...openSet].slice(0, 2).join("");
    out.push(w);
  }
  return out;
}

/* ── Sync ──────────────────────────────────────────────────────────── */

const msOf = (v) => (typeof v === "number" ? v : (Date.parse(typeof v === "string" ? v : "") || 0));

/* The better of two records of one language and layout: more letters
   open, then the later change, then (for a fold that must not depend on
   the order it is given its sides) the larger JSON. The whole record is
   taken, never a mix of the two. */
export function betterProgress(a, b) {
  const okA = a && typeof a === "object" && typeof a.open === "string";
  const okB = b && typeof b === "object" && typeof b.open === "string";
  if (!okA) return okB ? b : null;
  if (!okB) return a;
  const la = chars(a.open).length, lb = chars(b.open).length;
  if (la !== lb) return la > lb ? a : b;
  const ta = msOf(a.at), tb = msOf(b.at);
  if (ta !== tb) return ta > tb ? a : b;
  return JSON.stringify(a) >= JSON.stringify(b) ? a : b;
}

/* Fold two devices' letter progress: per language and layout, the
   better record, and none at all where a reset ("letters:<key>", or
   "letters" for every one) is later than the record. */
export function mergeLetters(a, b, resets = {}) {
  const out = {};
  const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
  const resetAt = (k) => Math.max(msOf((resets || {})[`letters:${k}`]), msOf((resets || {}).letters));
  for (const k of [...keys].sort()) {
    const r = resetAt(k);
    const keep = (x) => (x && typeof x === "object" && msOf(x.at) > r ? x : null);
    const got = betterProgress(keep((a || {})[k]), keep((b || {})[k]));
    if (got) out[k] = got;
  }
  return out;
}
