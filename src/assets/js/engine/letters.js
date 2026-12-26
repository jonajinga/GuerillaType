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
          Every other letter follows in order of frequency weighed by
          its row, from the home row outward (reachWeight), so a common
          letter on the home row comes before one as common below it.
          A letter the layout has no key for is left out, when the
          layout types most of the language.

   LANGUAGE  Training follows the layout (release 32): a word list in a
          script the layout does not type (English on Arabic, Russian
          on QWERTY) gives way to the layout's own language, which
          scripts/build-layout-langs.mjs works out from the word lists
          into engine/layout-langs.js (trainingList).

   STAGES After the letters, four stages a person may switch off
          (release 32): capitals, punctuation, numbers, and symbols, in
          that order (STAGES). Each stage's keys come from the layout:
          the capitals of the letters it has keys for, in the letters'
          order; the
          prose marks the layout has (PUNCT, the most used first); its
          digits, and every other mark and sign on it, each from the
          home row outward and the strongest finger first (reachCost).
          They unlock one at a time by the same rule as the letters,
          and the focus key is in every word: a capital starts it, a
          mark ends, opens or wraps it, a number takes its place, a
          sign joins it to another word (a mark or a sign on every
          other word: focusOnWord).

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
          presses behind it. For the next unlock (release 247) only the
          newest open letter must reach the target speed; the others
          need the target accuracy, and a letter once ready stays ready
          while its confidence holds at READY_HOLD or more (the record's
          `ok`). When every open letter counts as ready, the next letter
          opens (one at a time). The focus letter is the open
          letter with the lowest confidence; a letter without enough
          presses yet counts as less than any letter that has them, the
          newest first.

   The progress record, one per language and layout, in profile.letters:
     { open: "etaoin",            the open letters, in the order opened
       keys: { e: [n, errors, timed, sumMs], ... },
       ok: "etao",                the open letters that count as ready
       at: "2026-11-09T...Z" }    the last time it changed
   A record is the person's own and is never sent anywhere but to their
   own devices through sync. */

import { oneOfMix } from "./list-mix.js";
import { isBlocked } from "./wordfilter.js";
import { keyCellFor, getLayout } from "./layouts.js";
import { LAYOUT_LANG, LANG_SCRIPT } from "./layout-langs.js";

export const START = 6;
/* 25 wpm since release 247 (the owner's decision of November 30, 2026):
   35 for every letter asked about 45 wpm overall, a long wait before a
   beginner's seventh letter. */
export const DEFAULT_WPM = 25;
/* A letter once ready stays ready while its confidence is at least this
   (release 247), so one unlucky window does not close the gate again. */
export const READY_HOLD = 0.9;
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
/* The stages after the letters, in the order they open (release 32),
   and the preference that switches each. All start on: the owner may
   change STAGE_DEFAULT (plans/adaptive-training.md, decision 4). */
export const STAGES = ["capitals", "punctuation", "numbers", "symbols"];
export const STAGE_PREF = { capitals: "lettersCapitals", punctuation: "lettersPunctuation", numbers: "lettersNumbers", symbols: "lettersSymbols" };
export const STAGE_DEFAULT = true;
export const STAGE_NAMES = { letters: "Letters", capitals: "Capitals", punctuation: "Punctuation", numbers: "Numbers", symbols: "Symbols" };
/* The stages switched on, in their order. */
export function stagesOn(prefs) {
  const pr = prefs && typeof prefs === "object" ? prefs : {};
  return STAGES.filter((s) => (typeof pr[STAGE_PREF[s]] === "boolean" ? pr[STAGE_PREF[s]] : STAGE_DEFAULT));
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

/* The layout whose keys a run is judged on: the layout itself, or
   QWERTY for one with no letters (the numeric pad), as the finger
   lookup does. */
export function trainingLayout(layout) {
  const id = layout || "qwerty";
  return LAYOUT_LANG[id] ? id : "qwerty";
}
/* What a training run types on a layout, from the word list chosen:
   { list, lang, fellBack, switched }. A list that is not a language is
   English 1k (fellBack). A language in a script the layout does not
   type gives way to the layout's own language and its 1k list
   (switched): Arabic on the Arabic layout, Russian on Russian. */
export function trainingList(asked, layout) {
  /* A mix (engine/list-mix.js): its first list in a language. */
  const listId = oneOfMix(asked, letterLanguage);
  const own = letterLanguage(listId);
  const lang = own || "en";
  const list = own ? listId : "en-1k";
  const lay = LAYOUT_LANG[trainingLayout(layout)];
  if (!lay || (LANG_SCRIPT[lang] || "Latn") === lay.script) return { list, lang, fellBack: !own, switched: false };
  return { list: orderListFor(lay.lang), lang: lay.lang, fellBack: false, switched: true, from: lang };
}

/* Can the Course's lessons be typed on this layout? They are written
   in Latin letters, so not on a layout in another script (the owner's
   answer of 14 November 2026: such a layout is offered Training). */
export function courseTypes(layout) {
  const lay = LAYOUT_LANG[trainingLayout(layout)];
  return !lay || lay.script === "Latn";
}
/* The one sentence the Course says on such a layout. */
export const COURSE_LATIN = "The course is for Latin keyboards, so use Training.";

/* The script of a layout's letters ("Latn", "Cyrl", "Grek", "Arab",
   "Hebr"), from the letters on its base layer, or null for one with
   none (the numeric pad). */
const SCRIPT_TESTS = [["Latn", /\p{Script=Latin}/u], ["Cyrl", /\p{Script=Cyrillic}/u], ["Grek", /\p{Script=Greek}/u], ["Arab", /\p{Script=Arabic}/u], ["Hebr", /\p{Script=Hebrew}/u]];
export function layoutScript(layout) {
  const lay = getLayout(layout);
  if (!lay) return null;
  const n = {};
  for (const k of Object.values(lay.codes)) {
    for (const c of Array.from(k.base || "")) {
      if (!/\p{L}/u.test(c)) continue;
      for (const [sc, re] of SCRIPT_TESTS) if (re.test(c)) n[sc] = (n[sc] || 0) + 1;
    }
  }
  const best = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
  return best ? best[0] : null;
}
/* How much of a language's running text a layout can type: the share
   of its letters with a key (or a base letter's key) on the layout. */
export function layoutCover(words, layout) {
  let c = 0;
  for (const [ch, v] of letterShares(words)) if (keyCellFor(ch, layout)) c += v;
  return c;
}
/* A layout's own language, for scripts/build-layout-langs.mjs: among
   the languages in the layout's script, the one it types most of; on a
   tie, English, then the one with the fewest letters off the layout's
   base layer (a language's own layout puts each of its letters on a
   key of its own), then the one whose letters best match the layout's
   letter keys (the share of the two sets they have in common), then
   the first by code. `langs` is [{ code, script, words }]. */
export function layoutLanguage(layout, langs) {
  const script = layoutScript(layout);
  if (!script) return null;
  const lay = getLayout(layout);
  const keys = new Set();
  for (const k of Object.values(lay.codes)) for (const c of [k.base]) if (c && /^\p{L}$/u.test(c)) keys.add(c);
  const rows = langs.filter((l) => (l.script || "Latn") === script).map((l) => {
    const used = new Set(plainWords(l.words).flatMap(chars));
    const both = [...keys].filter((c) => used.has(c)).length;
    return { code: l.code, cover: Math.round(layoutCover(l.words, layout) * 1000) / 1000, off: used.size - both, uses: both / (keys.size + used.size - both) };
  });
  rows.sort((a, b) => (b.cover - a.cover) || ((b.code === "en") - (a.code === "en")) || (a.off - b.off) || (b.uses - a.uses) || (a.code < b.code ? -1 : 1));
  return rows.length ? { script, lang: rows[0].code } : null;
}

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
/* A letter's weight by its row, from the home row outward: the home
   row, then the row above, the row below, and the number row. */
const ROW_WEIGHT = [0.6, 0.85, 1, 0.75];
export function reachWeight(ch, layout) {
  const cell = keyCellFor(ch, layout || "qwerty");
  return cell && ROW_WEIGHT[cell.row] != null ? ROW_WEIGHT[cell.row] : ROW_WEIGHT[0];
}

/* The letters of a language in the order they open on a layout. */
export function letterOrder(words, layout = "qwerty") {
  layout = trainingLayout(layout);
  let plain = plainWords(words);
  let shares = letterShares(plain);
  /* Letters the layout has no key for are left out, and the words that
     use them, when the layout types most of the language (q, w, x and
     y on the Esperanto layout). A layout in another script keeps them
     all: trainingList has already chosen another language. */
  const missing = [...shares.keys()].filter((c) => !keyCellFor(c, layout));
  if (missing.length && layoutCover(plain, layout) >= 0.5) {
    const gone = new Set(missing);
    plain = plain.filter((w) => !chars(w).some((c) => gone.has(c)));
    shares = letterShares(plain);
  }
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
  const reach = (c) => shares.get(c) * reachWeight(c, layout);
  const rest = byFreq.filter((c) => !first.has(c)).sort((a, b) => (reach(b) - reach(a)) || (a < b ? -1 : 1));
  return [...byFreq.filter((c) => first.has(c)), ...rest];
}

/* ── Stages ────────────────────────────────────────────────────────── */

/* The prose marks, the most used first. A layout with the Arabic
   script's own comma, semicolon, question mark or (Urdu) full stop
   uses it in place of the Latin one. */
export const PUNCT = [",", ".", "'", "?", "-", "!", "\"", ":", ";", "(", ")", "¿", "¡", "«", "»", "„", "“", "”", "‘", "’", "،", "؛", "؟", "۔", "…"];
const PUNCT_SET = new Set(PUNCT);
const ARABIC_MARK = { ",": "،", ";": "؛", "?": "؟", ".": "۔" };

/* The stage a key belongs to. */
export function keyStage(ch) {
  const c = String(ch || "");
  if (/^[\p{Lu}\p{Lt}]$/u.test(c)) return "capitals";
  if (/^\p{L}$/u.test(c)) return "letters";
  if (/^\p{Nd}$/u.test(c)) return "numbers";
  if (PUNCT_SET.has(c)) return "punctuation";
  return "symbols";
}

/* How far a key is to reach: its row from the home row outward, its
   finger from the index outward, and Shift. */
const ROW_COST = [1.6, 1, 0, 1.2];
const FINGER_COST = [9, 0.75, 0.5, 0.25, 0, 0, 0.25, 0.5, 0.75, 0, 0];
export function reachCost(ch, layout) {
  const id = trainingLayout(layout);
  const cell = keyCellFor(ch, id);
  if (!cell) return 99;
  const k = (getLayout(id).codes || {})[cell.code];
  const shifted = !!(k && k.shift === ch && k.base !== ch);
  return (ROW_COST[cell.row] ?? 2) + (FINGER_COST[cell.finger] ?? 1) + (shifted ? 0.5 : 0) + 0.01 * (cell.col || 0);
}

/* Every character a layout's keys type alone, both layers: no dead
   key, no mark that only joins a letter, no key of two characters. */
function layoutChars(layout) {
  const lay = getLayout(trainingLayout(layout));
  const dead = new Set(Array.from(lay.dead || ""));
  const out = new Set();
  for (const table of [lay.codes, lay.extra]) {
    for (const k of Object.values(table || {})) {
      for (const c of [k.base, k.shift]) {
        if (!c || Array.from(c).length !== 1 || dead.has(c) || /[\s\p{M}\p{C}]/u.test(c)) continue;
        out.add(c);
      }
    }
  }
  return out;
}

/* The keys of each stage on a layout, for a language's letters in
   their order: { capitals, punctuation, numbers, symbols }. */
export function stageKeys(letters, layout, lang = "en") {
  const id = trainingLayout(layout);
  const on = layoutChars(id);
  const caps = [];
  for (const c of letters || []) {
    let up;
    try { up = c.toLocaleUpperCase(lang); } catch { up = c.toUpperCase(); }
    /* Only a capital the layout has on a key: É on AZERTY needs Caps
       Lock, and Greek's accented capitals a dead key. */
    if (Array.from(up).length !== 1 || up === c || caps.includes(up) || !on.has(up)) continue;
    caps.push(up);
  }
  const punct = PUNCT.filter((m) => on.has(m) && !(ARABIC_MARK[m] && on.has(ARABIC_MARK[m])));
  const byReach = (a, b) => (reachCost(a, id) - reachCost(b, id)) || (a < b ? -1 : 1);
  const numbers = [...on].filter((c) => /^\p{Nd}$/u.test(c)).sort(byReach);
  const symbols = [...on].filter((c) => !/[\p{L}\p{Nd}]/u.test(c) && !PUNCT_SET.has(c) && /[\p{P}\p{S}]/u.test(c)).sort(byReach);
  return { capitals: caps, punctuation: punct, numbers, symbols };
}

/* The whole order of a training run: the letters, then each stage
   switched on, in STAGES order. `all` is every stage, for keeping a
   record whole while a stage is off. */
export function trainingOrder(letters, keys, on = STAGES) {
  const out = [...(letters || [])];
  for (const s of STAGES) if (on.includes(s)) out.push(...((keys && keys[s]) || []));
  return out;
}

/* The stage the run is in: the stage of the focus key, else of the
   next key to unlock, else the last one open. */
export function currentStage(rec, order, target) {
  const f = focusLetter(rec, target, order);
  if (f) return keyStage(f);
  const n = nextLetter(rec, order);
  return n ? keyStage(n) : keyStage((order || [])[order.length - 1]);
}

/* What a person calls the keys of each stage, one and many. */
export const STAGE_NOUN = {
  letters: ["letter", "letters"], capitals: ["capital", "capitals"], punctuation: ["mark", "punctuation marks"],
  numbers: ["digit", "digits"], symbols: ["symbol", "symbols"],
};

/* Everything a training run, the Learn page and Settings read, from the
   language's 1k list, the layout, the preferences and the stored
   record: the letters, each stage's keys, the whole order (`full`,
   every stage) and the order of the stages switched on, the record
   made safe (keeping the keys of a stage switched off), the target and
   the focus key. */
export function trainingState(orderWords, layout, lang, prefs, stored, nowIso, letters = null) {
  const lets = letters || letterOrder(orderWords, layout);
  const keys = stageKeys(lets, layout, lang);
  const full = trainingOrder(lets, keys);
  const order = trainingOrder(lets, keys, stagesOn(prefs));
  const rec = cleanProgress(stored, order, nowIso, full);
  const target = lettersTarget(prefs);
  return { letters: lets, keys, full, order, rec, target, focus: focusLetter(rec, target, order) };
}

/* The rows of one stage. */
export const stageRows = (rows, stage) => (rows || []).filter((r) => keyStage(r.ch) === stage);

/* ── Progress ──────────────────────────────────────────────────────── */

export function newProgress(order, nowIso) {
  return { open: (order || []).slice(0, START).join(""), keys: {}, at: nowIso || new Date().toISOString() };
}

/* A stored record made safe to read: unknown shapes become a new one. */
export function cleanProgress(rec, order, nowIso, keep = null) {
  if (!rec || typeof rec !== "object" || typeof rec.open !== "string") return newProgress(order, nowIso);
  /* `keep`: the keys of the stages switched off, kept in the record so
     switching a stage back on finds them as they were. */
  const known = new Set([...(order || []), ...(keep || [])]);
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
  const out = { open: open.join(""), keys, at: typeof rec.at === "string" ? rec.at : (nowIso || new Date().toISOString()) };
  const r = cleanReadings(rec.r);
  if (r.length) out.r = r;
  const d = cleanDays(rec.d);
  if (d.length) out.d = d;
  return out;
}

/* ── Days, for Stats' Training report ──────────────────────────────
   Release 40 (plans/boards.md, P8; stats/training-view.js): each day
   with a lesson keeps one entry, [day, letters, hundredths], the open
   letters judged at that day's last lesson and the confidence of each.
   The day is the browser's own date, "2026-11-14". The last DAYS_KEPT
   days with a lesson are kept, oldest first; a letter that opens does
   not start them again, since they are the record's history. A record
   without any has no `d`, so it reads and syncs exactly as before, and
   it travels with the record, as the readings do. */
export const DAYS_KEPT = 60;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
export const dayOf = (iso) => {
  const t = new Date(iso);
  if (!Number.isFinite(t.getTime())) return "";
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
};
export function cleanDays(d) {
  const out = [];
  for (const e of Array.isArray(d) ? d : []) {
    if (!Array.isArray(e) || !DAY_RE.test(String(e[0])) || typeof e[1] !== "string" || !Array.isArray(e[2])) continue;
    const ls = chars(e[1]);
    if (!ls.length || ls.length !== e[2].length) continue;
    const vs = e[2].map((x) => Math.max(0, Math.min(100, Math.round(Number(x) || 0))));
    if (out.length && out[out.length - 1][0] >= e[0]) continue;
    out.push([e[0], ls.join(""), vs]);
  }
  return out.slice(-DAYS_KEPT);
}
/* Today's entry, from the record as it stands after a lesson: the open
   letters of the order that have been judged. */
export function addDay(d, rec, order, target, nowIso) {
  const day = dayOf(nowIso);
  const kept = cleanDays(d).filter((e) => e[0] !== day);
  if (!day) return kept;
  const judged = letterRows(rec, order, target).filter((x) => x.state !== "locked" && x.conf != null && keyStage(x.ch) === "letters");
  if (!judged.length) return kept;
  return cleanDays([...kept, [day, judged.map((x) => x.ch).join(""), judged.map((x) => Math.round(x.conf * 100))]]);
}

/* ── Readings, for the next-unlock estimate ─────────────────────────
   Release 40 (plans/boards.md, P9; engine/next-letter.js): at the end
   of each lesson, the open letters' lowest confidence, in hundredths,
   since the last letter opened (oldest first). A record without any
   has no `r`, so it reads and syncs exactly as before; the whole record
   travels together (betterProgress), readings and all. */
export const READINGS_KEPT = 12;
export function cleanReadings(r) {
  return (Array.isArray(r) ? r : [])
    .map((x) => Number(x))
    .filter((x) => Number.isFinite(x))
    .map((x) => r2(Math.max(0, Math.min(1, x))))
    .slice(-READINGS_KEPT);
}
/* The open letters' lowest confidence (a letter not yet judged is 0). */
export function lowestConfidence(rec, order, target) {
  const open = letterRows(rec, order, target).filter((x) => x.state !== "locked");
  if (!open.length) return 0;
  return Math.min(...open.map((x) => (x.conf == null ? 0 : x.conf)));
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
  return { n, wpm, acc, conf, accConf: Math.max(0, Math.min(1, accPart)), ready: conf >= 1 };
}

/* Lower is weaker: a letter not yet judged is below every judged one,
   the fewer its presses the lower. */
const weakness = (s) => (s.conf == null ? Math.min(s.n, MIN_PRESSES) / MIN_PRESSES - 1.0001 : s.conf);

/* The focus letter: the open letter with the lowest confidence; between
   equals, the one opened last. */
export function focusLetter(rec, target, order = null) {
  const inOrder = order ? new Set(order) : null;
  const open = chars((rec && rec.open) || "").filter((c) => !inOrder || inOrder.has(c));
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
  const focus = focusLetter(rec, target, order);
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

/* Does a letter count as ready for the next unlock (release 247)? The
   newest open letter is judged on its confidence, speed and accuracy
   both; every other open letter on its accuracy alone, since the speed
   check is for the letter being learned. A letter that was ready
   (`held`, the record's `ok`) stays so while that score is at least
   READY_HOLD. */
export function letterReady(entry, target, newest, held) {
  const s = letterStat(entry, target);
  if (s.conf == null) return false;
  const score = newest ? s.conf : s.accConf;
  return score >= 1 || (!!held && score >= READY_HOLD);
}
const openIn = (rec, order) => {
  const inOrder = order ? new Set(order) : null;
  return chars((rec && rec.open) || "").filter((c) => !inOrder || inOrder.has(c));
};
/* The open letters that count as ready now, in the order opened. */
export function readyLetters(rec, target, order = null) {
  const open = openIn(rec, order);
  const held = new Set(chars((rec && rec.ok) || ""));
  return open.filter((c, i) => letterReady(rec.keys && rec.keys[c], target, i === open.length - 1, held.has(c)));
}
/* Is every open letter ready? */
export function allReady(rec, target, order = null) {
  const open = openIn(rec, order);
  return open.length > 0 && readyLetters(rec, target, order).length === open.length;
}

/* Open the next letter when every open letter is ready. One letter at
   a time: the new one has no presses, so it is never ready at once. */
export function unlockStep(rec, order, target, nowIso) {
  const next = nextLetter(rec, order);
  if (!next || !allReady(rec, target, order)) return { rec, added: null };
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
    /* A capital is a key of its own once the capitals stage has it;
       before that it counts as its letter. */
    const raw = typeof (p && p.ch) === "string" ? p.ch : "";
    const ch = known.has(raw) ? raw : raw.toLowerCase();
    if (!known.has(ch)) continue;
    keys[ch] = addPress(keys[ch], !!p.ok, Number(p.ms));
    any = true;
  }
  const at = nowIso || new Date().toISOString();
  const next = { ...rec, keys, at: any ? at : rec.at };
  /* Which open letters are ready now, kept for the hold (READY_HOLD). */
  if (any) {
    const ok = readyLetters(next, target, order).join("");
    if (ok) next.ok = ok; else delete next.ok;
  }
  /* A lesson with presses leaves one reading; a letter that opens
     starts the readings again, since the estimate is for the next one. */
  if (any) next.r = cleanReadings([...cleanReadings(rec && rec.r), lowestConfidence(next, order, target)]);
  /* And the day's entry, for Stats' Training report (P8). */
  if (any) {
    const d = addDay(rec && rec.d, next, order, target, at);
    if (d.length) next.d = d; else delete next.d;
  }
  const step = unlockStep(next, order, target, at);
  if (step.added) delete step.rec.r;
  return step;
}

/* Unlock every key of `order` (Settings passes the letters), keeping
   any other key already open. */
export function unlockAll(rec, order, nowIso) {
  const open = chars((rec && rec.open) || "");
  const missing = (order || []).filter((c) => !open.includes(c));
  return { ...rec, open: [...(order || []).filter((c) => open.includes(c)), ...missing, ...open.filter((c) => !(order || []).includes(c))].join(""), at: nowIso || new Date().toISOString() };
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

/* `n` words for a run, every one with the focus key in it, none with a
   key that is not open, none the word filter removes.
     opts.blocked  (word) -> true for a word the filter removes; by
                   default the site's filter for English;
     opts.lang     the language, for its capitals (Turkish i and İ);
     opts.rng      a random source, for the gate.
   The words are drawn from the open letters; the keys of the later
   stages are then put on them (dress). */
export function makeWords(model, open, focus, n, opts = {}) {
  const rng = opts.rng || Math.random;
  const blocked = typeof opts.blocked === "function" ? opts.blocked : (w) => isBlocked(w);
  const all = chars(typeof open === "string" ? open : (open || []).join(""));
  if (focus && !all.includes(focus)) all.push(focus);
  const letters = all.filter((c) => keyStage(c) === "letters");
  const extra = all.filter((c) => keyStage(c) !== "letters");
  const letterFocus = focus && keyStage(focus) === "letters" ? focus : null;
  const words = letterWords(model, letters, letterFocus, n, rng, blocked);
  if (!extra.length) return words;
  return dress(words, model, new Set(letters), extra, letterFocus ? null : focus, letterFocus, { rng, blocked, lang: opts.lang || "en" });
}

function letterWords(model, letters, focus, n, rng, blocked) {
  const openSet = new Set(letters);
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

/* Marks that follow a word, that open one, that wrap one (with their
   partner), and signs that go before one or after it; any other sign
   joins two words. */
const TRAIL = new Set([",", ".", ";", ":", "!", "?", "،", "؛", "؟", "۔", "…", "%", "‰", "°"]);
const LEAD = new Set(["¿", "¡", "@", "#", "$", "€", "£", "¥", "₹", "﷼", "~", "§", "№"]);
const OPEN_CLOSE = { "(": ")", "[": "]", "{": "}", "<": ">", "«": "»", "„": "“", "“": "”", "‘": "’" };
const SAME = new Set(["'", "\""]);

/* A number of two to four digits from the open ones, with `must`. */
function numberWith(digits, must, rng) {
  const len = digits.length < 2 ? 1 : 2 + Math.floor(rng() * 3);
  const out = [];
  for (let i = 0; i < len; i++) out.push(digits[Math.floor(rng() * digits.length)]);
  if (must && !out.includes(must)) out[Math.floor(rng() * len)] = must;
  return out.join("");
}

/* The words with the later stages' keys on them. The focus key, when it
   is one of them, goes on every word, but a mark or a sign only on
   every other word, the first, the third and so on (the owner's answer
   of 14 November 2026: a run of "chance. quickly. window." reads as a
   drill, and the same words always get it, so a run is the same each
   time it is drawn); another open key goes on about a third of them,
   when it keeps the focus. */
const HALF_STAGES = new Set(["punctuation", "symbols"]);
export const focusOnWord = (focus, i) => !focus || !HALF_STAGES.has(keyStage(focus)) || i % 2 === 0;
function dress(words, model, letters, extra, stageFocus, letterFocus, { rng, blocked, lang }) {
  const has = new Set(extra);
  const digits = extra.filter((c) => keyStage(c) === "numbers");
  const lower = (c) => { try { return c.toLocaleLowerCase(lang); } catch { return c.toLowerCase(); } };
  const upper = (c) => { try { return c.toLocaleUpperCase(lang); } catch { return c.toUpperCase(); } };
  /* Real words that start with a letter, for a capital in focus. */
  const starts = new Map();
  const startingWith = (c) => {
    if (!starts.has(c)) starts.set(c, model.words.filter((w) => w.startsWith(c) && chars(w).length >= 2 && chars(w).every((x) => letters.has(x)) && !blocked(w)));
    return starts.get(c);
  };
  const another = () => words[Math.floor(rng() * words.length)];
  const capital = (w, K) => {
    const cs = chars(w);
    return cs.length && upper(cs[0]) === K ? K + cs.slice(1).join("") : null;
  };
  const put = (w, k) => {
    const st = keyStage(k);
    if (st === "capitals") {
      const got = capital(w, k);
      if (got) return got;
      const c = lower(k);
      const pool = startingWith(c);
      const base = pool.length ? pool[Math.floor(rng() * pool.length)] : c + w;
      return capital(base, k) || k + w;
    }
    if (st === "numbers") return numberWith(digits, k, rng);
    if (TRAIL.has(k)) return w + k;
    if (LEAD.has(k)) return k + w;
    if (SAME.has(k)) return k + w + k;
    if (OPEN_CLOSE[k]) return k + w + (has.has(OPEN_CLOSE[k]) ? OPEN_CLOSE[k] : "");
    const opener = Object.keys(OPEN_CLOSE).find((o) => OPEN_CLOSE[o] === k);
    if (opener) return (has.has(opener) ? opener : "") + w + k;
    return w + k + another();
  };
  return words.map((w, i) => {
    const focus = focusOnWord(stageFocus, i) ? stageFocus : null;
    let t = focus ? put(w, focus) : w;
    if (rng() < 0.35) {
      const k = extra[Math.floor(rng() * extra.length)];
      const st = keyStage(k);
      if (k === focus) return t;
      /* A number takes the word's place, so only on a number or a
         word whose focus is a mark; a capital only on a word that
         starts with its letter and keeps the focus letter after it. */
      if (st === "numbers") {
        if (!focus || keyStage(focus) === "capitals") return t;
        if (keyStage(focus) === "numbers") return t;
        const marked = put(numberWith(digits, k, rng), focus);
        return marked;
      }
      if (st === "capitals") {
        if (focus && keyStage(focus) !== "capitals" && !/^\p{L}/u.test(t)) return t;
        if (keyStage(focus || "") === "capitals") return t;
        const got = capital(t, k);
        if (!got) return t;
        if (letterFocus && !chars(got).slice(1).includes(letterFocus)) return t;
        return got;
      }
      return put(t, k);
    }
    return t;
  });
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
