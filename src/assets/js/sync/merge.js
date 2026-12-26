/* Profile merge -- the rules that make more than one device work.

   Each device keeps the whole profile in its own browser and uploads one
   blob: what THIS device knows. Nothing on the server merges anything.
   A device that wants to catch up downloads the other devices' blobs and
   folds them into its local profile with the rules in this file.

   Four kinds of data, four rules. Every field of a profile is exactly one
   of them, and the tests in scripts/check-sync-merge.mjs hold each rule to
   the same three laws:

     idempotent    folding the same blobs in twice changes nothing
     commutative   the order the blobs arrive in does not matter
     convergent    devices that have all seen each other agree

   1. ADDITIVE  (daily and hourly activity, lifetime totals, per-finger and
      per-character counts). These are sums, and the total a person sees
      must be the sum over every device. The trap is counting something
      twice: once a device has folded another device's numbers into its
      own totals, uploading those totals as "mine" would hand the other
      device's work back as new work, and every round trip would inflate
      the account. So a device never uploads its totals. It uploads only
      its OWN contribution, which is (what it shows) minus (what it last
      folded in from everyone else). That second number is `sync.base`,
      kept beside the totals in the same stored object so the two can never
      be saved out of step. On a pull the base is recomputed from scratch
      from the other devices' contributions, and the totals become
      own + base.

   2. MODEL  (per-key, per-bigram and per-trigram timing). These are not
      sums. adaptive.js caps each at a few hundred samples and then lets
      old samples decay, so "add two devices together" has no meaning:
      it would exceed the cap and describe no keyboard that exists. For
      each key the fold takes ONE entry -- the one with the most samples
      behind it, and between equals the one typed most recently. A new
      device adopts the established model; two mature devices follow
      whichever was used last. Adopting and re-uploading cannot inflate
      anything, because nothing is added.

   3. BEST / UNION  (sessions, personal bests, achievements, lesson and
      book progress). A union by id, or the better of two records. Taking
      the whole better RECORD, never the better of each field: 80 wpm at
      97% and 70 wpm at 99% must not become a run that never happened.

   4. LAST WRITER, PER FIELD  (settings and preferences, the profile name,
      your collections). Each field carries the time it was last changed.
      Changing the theme on a laptop and the sound on a phone keeps both.

   And one cross-cutting rule: RESETS TRAVEL. Clearing a list on one
   device has to clear it on the others, or the next pull quietly brings
   it all back. A reset is recorded as a time against a path; on every
   fold, a record older than a reset that covers it is dropped. The
   adaptive model uses the same idea as an epoch: contributions from
   before the latest reset are ignored by everyone. */

import { cleanZenBests, zenBestsFromRuns } from "../engine/zen-bests.js";
import { SESSIONS_CAP, LESSON_RESULTS_CAP, SESSIONS_BY_LESSON_CAP, MISSED_WORDS_CAP, TRIGRAM_CAP } from "../engine/limits.js";
import { isTagId, cleanTags, isPresetSlot, cleanPreset, isQuoteId, isRating, FAVORITES_CAP, isItemKey } from "../engine/social.js";
import { isPinId, cleanPin, sharedPins, deviceOnly } from "../engine/pins.js";
import { mergeSkill, cleanSkill } from "../engine/skill.js";
import { clearOldXp } from "../storage.js";
import { upgradeCollection } from "../engine/collection-items.js";
import { mergeLetters } from "../engine/letters.js";
import { mergeDepot, emptyDepot, KITS_MAX } from "../engine/depot.js";
import { GAME_FIELDS } from "../engine/missions.js";
import { AIM_IDS } from "../engine/coach/kinds.js";
import { runQ4 } from "../engine/error-kinds.js";
import { cleanNote } from "../engine/run-note.js";
import { TALLY_FIELDS } from "../engine/run-counts.js";
import { DEEP_PREFERENCES, DROPPED_PARTS } from "../engine/pref-depth.js";
import { cleanKeyboard } from "../keyboards/build.js";
import { capWorks, mergePast, isWorkKey, parseChapterKey } from "../engine/work-stats.js";
import { mergeTextPast, mergeTextMissed, isTextId, isTextChKey, capChapters, TEXTS_PAST_CAP } from "../engine/text-stats.js";
import { KEYED_LISTS, listOf, wholeOf, mergeKeyedList } from "../engine/keyed-lists.js";
import { countsAsRun } from "../engine/run-counts.js";
import { localDayIso, localHourKey } from "../util/format.js";
import { isOneChar, trimTyped, cleanDays, keepDays, dayNumber } from "../engine/typed-instead.js";
import { slowScore } from "../engine/slow-words.js";
import { SLOW_WORDS_CAP } from "../engine/limits.js";
import { isWeekKey } from "../engine/service.js";
import { isBoardKey } from "../engine/board-time.js";
/* The cap of saved history filters, written out so the fold does not
   load the history page (stats/history.js PRESETS_MAX). */
const PRESETS_MAX = 8;
/* Presets of the whole set of settings (setting-presets.js), likewise. */
const SETTING_PRESETS_MAX = 8;

/* ---------------- small helpers ---------------- */

const num = (v) => (typeof v === "number" && isFinite(v) ? v : 0);
const str = (v) => (typeof v === "string" ? v : "");
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const arr = (v) => (Array.isArray(v) ? v : []);
const keysOf = (...maps) => { const s = new Set(); for (const m of maps) for (const k of Object.keys(obj(m))) s.add(k); return s; };
const laterStr = (a, b) => (str(a) >= str(b) ? str(a) : str(b));
const ms = (v) => (typeof v === "number" ? v : (Date.parse(str(v)) || 0));

export const max = (a, b) => (num(a) >= num(b) ? num(a) : num(b));

/* ---------------- which field is which ---------------- */

/* Additive families: a map of buckets, each bucket a few counters.
   `sum` fields add across devices; `max` fields take the latest.

   `sparse` lists sum fields that are left out of a bucket while they
   are zero, so a field added long after the buckets were does not
   grow a zero on every day of every profile: a day's games (the old
   XP, the one there was before them, was removed in schema 8,
   storage.js migrateV7ToV8, and a bucket folded here keeps only the
   fields listed, so an old device's `xp` cannot come back through it). */
export const ADDITIVE = {
  /* games, gameMs and gameChars: a game's rounds, for the daily goal
     (engine/daily-goal.js, games/shell.js), sparse, so a day without
     games has none of them. */
  /* ranked: a day's ranked runs, duels, and races, for the ranked
     missions, and short: its runs too short to count toward a mission
     or an achievement (engine/run-counts.js, release 206), sparse in the
     same way, in an hour as in a day. g_<game>: each game's rounds,
     for the missions of one game (engine/missions.js, GAME_FIELDS;
     release 223), sparse too. ws, as and wn: the day's speeds and
     accuracies added up, in tenths, and how many runs they are, for Stats' averages
     past the runs kept (release 242; stats/kept-range.js), sparse, so a
     day from before has none. pbs, perfect, dictation, missed and
     p_<mode>: the day's tallies (engine/run-counts.js, TALLY_FIELDS;
     release 243), sparse too. */
  daily:         { sum: ["sessions", "timeMs", "chars", "games", "gameMs", "gameChars", "ranked", "short", "ws", "as", "wn", ...GAME_FIELDS, ...TALLY_FIELDS], max: [], sparse: ["games", "gameMs", "gameChars", "ranked", "short", "ws", "as", "wn", ...GAME_FIELDS, ...TALLY_FIELDS] },
  hourly:        { sum: ["sessions", "timeMs", "chars", "short"], max: [], sparse: ["short"] },
  /* t and tMs: the timed presses and their time (release 238; a key's
     press time is tMs / t), sparse, so a key from before has none. */
  perFinger:     { sum: ["n", "errors", "sumMs", "t", "tMs"], max: [], sparse: ["t", "tMs"] },
  /* h0 to h5: a key's timed presses in each of six bands of time, its
     hesitation (release 256; engine/adaptive.js, HESITATION_EDGES),
     sparse, so a key from before has none. */
  perCharDetail: { sum: ["n", "errors", "sumMs", "t", "tMs", "h0", "h1", "h2", "h3", "h4", "h5"], max: ["lastSeen", "lastError"], sparse: ["t", "tMs", "h0", "h1", "h2", "h3", "h4", "h5"] },
  /* What you type instead (release 256; engine/typed-instead.js): under
     each key, a count for every key typed in its place. Its fields are
     the keys themselves (`any`), each one character (`key` checks both
     levels), and the summed map is trimmed (`trim`) to the keys typed
     most, the same on every device. Only the totals are trimmed, never
     the base, so what a device uploads as its own is never more than it
     typed. */
  typedInstead:  { sum: [], max: [], any: true, key: isOneChar, trim: trimTyped },
  /* The day each of those keys was last typed in the other's place
     (release 272; engine/typed-instead.js): the same keys, and every
     field a max (`anyMax`), a day number, so the latest any device saw
     wins and nothing is added. A max needs no base: a device uploads
     what it holds. The days are kept to the pairs typedInstead holds
     (keepDays, in the fold). An older build does not know the family:
     it neither sends nor folds it, and since a day only ever goes up
     here, a blob without it takes nothing away. */
  typedInsteadDay: { sum: [], max: [], any: true, anyMax: true, key: isOneChar, trim: cleanDays },
  /* Typing totals per work and per chapter of one (engine/work-stats.js):
     runs, time, characters, mistakes and the sums of speed and accuracy
     add; the best speed and the last day take the larger, and the first
     day the smaller (`min`). */
  works:         { sum: ["n", "ms", "ch", "er", "ws", "as"], max: ["b", "d1"], min: ["d0"] },
  workCh:        { sum: ["n", "ms", "ws", "as"], max: ["d1"] },
  /* The same for the texts of one's own (release 493; engine/text-stats.js):
     per text and per chapter of one, the live totals, each device
     uploading its own part. The runs kept before them are not a sum:
     `textPast`, below, is the record of more runs. A key that is not a
     text's is dropped, as a work's is. */
  textStats:     { sum: ["n", "ms", "ch", "er", "ws", "as"], max: ["b", "d1"], min: ["d0"], key: isTextId },
  textCh:        { sum: ["n", "ms", "ws", "as"], max: ["d1"], key: isTextChKey },
  /* Service (release 311; engine/service.js): each UTC week's service
     points, active time and runs, keyed by the week ("2026-W49"), so
     a week typed on two devices is the sum of both, and its milestones
     are counted from that sum. */
  service:       { sum: ["pts", "ms", "runs"], max: [], key: isWeekKey },
  /* The time typed on each keyboard (engine/board-time.js), a sum of
     what each device added. */
  boardTime:     { sum: ["ms"], max: [], key: isBoardKey },
};
/* Additive, but part of what "Reset adaptive model" clears, so they are
   only summed across devices that share the current model epoch. */
export const EPOCH_BOUND = ["perFinger", "perCharDetail", "typedInstead", "typedInsteadDay"];
/* The old XP was a lifetime sum here until schema 8 removed it; XP now
   comes from skill (engine/skill.js), which is folded by rule 2. */
/* runsStarted, runsFinished and restarts are the per-person totals of
   Stats (stats/accuracy-view.js); a profile from before has none of them. */
export const LIFETIME_SUMS = ["sessions", "chars", "correctChars", "totalMs", "runsStarted", "runsFinished", "restarts", "shortRuns"];
/* Lifetime sums left out while zero, for the reason `sparse` gives in
   ADDITIVE. None at the moment. */
export const LIFETIME_SPARSE = ["runsStarted", "runsFinished", "restarts", "shortRuns"];
const sparseLifetime = (lt) => { for (const k of LIFETIME_SPARSE) if (lt[k] === 0) delete lt[k]; return lt; };
export const MODEL_FAMILIES = ["perKey", "perBigram", "perTrigram"];

/* Settings that describe the machine, not the person: a keyboard layout,
   whether a keyboard is attached. They stay on the device and are never
   uploaded or overwritten. */
export const DEVICE_SETTINGS = ["layout"];
export const DEVICE_PREFERENCES = ["physicalKeyboard", "mobileKeyboard", "touchKeysSize", "touchKeysForm", "layoutEmulate",
  /* A frame-rate limit suits one screen and one machine. */
  "fpsLimit",
  /* M7a: the name of a font installed on this machine means nothing
     on another one. */
  "typingFontLocal",
  /* Text size and line width are chosen for a screen: 3 rem and a
     120-character line suit a desk monitor and swamp a phone. A preset
     that holds them still carries them anywhere, because applying one
     is a choice made on that device. */
  "fontSize", "maxLineWidth",
  /* The reader's text size (reader/reader.js), and its width
     (look.js), for the same reason. */
  "readerSize", "readerWidth",
  /* The on-screen keyboard's size, for the same reason: chosen for
     this screen (plans/options.md, section 1). */
  "keyboardSize",
  /* The voice for each language Spoken words reads in (a11y/speech.js):
     a voice is installed on a device, and another device may not have it. */
  "speechVoices"];

/* ---------------- rule 1: additive ---------------- */

/* A sparse field (see ADDITIVE) that came out zero is not written; in a
   family of `any` fields, no zero is. */
function dropSparseZeros(out, spec) {
  for (const f of spec.any ? Object.keys(out) : spec.sparse || []) if (out[f] === 0 || (spec.anyMax && out[f] == null)) delete out[f];
  return out;
}
/* The fields a bucket sums: the family's own, or for `any`, every field
   either side holds that the family's `key` takes. */
function sumFields(spec, a, b) {
  if (!spec.any || spec.anyMax) return spec.sum;
  return [...keysOf(a, b)].filter((f) => !spec.key || spec.key(f));
}
/* The fields a bucket takes the larger of: the family's own, or for
   `anyMax`, every field either side holds that the family's `key` takes. */
function maxFields(spec, a, b) {
  if (!spec.anyMax) return spec.max;
  return [...keysOf(a, b)].filter((f) => !spec.key || spec.key(f));
}
function addBucket(a, b, spec) {
  const out = {};
  for (const f of sumFields(spec, a, b)) out[f] = num(a && a[f]) + num(b && b[f]);
  for (const f of maxFields(spec, a, b)) {
    const v = Math.max(num(a && a[f]), num(b && b[f]));
    // 0 means "never"; these fields are null until the first time.
    out[f] = v > 0 ? v : null;
  }
  for (const f of spec.min || []) out[f] = minOf(a && a[f], b && b[f]);
  return dropSparseZeros(out, spec);
}
/* The smaller of two fields that are null until the first time. */
function minOf(x, y) {
  const v = [num(x), num(y)].filter((n) => n > 0);
  return v.length ? Math.min(...v) : null;
}
function subBucket(a, b, spec) {
  const out = {};
  // Clamped: a contribution cannot be negative. It could only go below
  // zero if the totals were edited by hand, and a negative count uploaded
  // as "mine" would subtract from everybody else.
  for (const f of sumFields(spec, a)) out[f] = Math.max(0, num(a && a[f]) - num(b && b[f]));
  for (const f of [...maxFields(spec, a), ...(spec.min || [])]) { const v = num(a && a[f]); out[f] = v > 0 ? v : null; }
  return dropSparseZeros(out, spec);
}
function maxBucket(a, b, spec) {
  const out = {};
  const maxes = maxFields(spec, a, b);
  for (const f of [...sumFields(spec, a, b), ...maxes]) {
    const v = Math.max(num(a && a[f]), num(b && b[f]));
    out[f] = maxes.includes(f) && v <= 0 ? null : v;
  }
  for (const f of spec.min || []) out[f] = minOf(a && a[f], b && b[f]);
  return dropSparseZeros(out, spec);
}
const emptyBucket = (e, spec) => sumFields(spec, e).every((f) => num(e[f]) === 0)
  && (!spec.anyMax || maxFields(spec, e).every((f) => num(e[f]) <= 0));
/* The buckets of a map a family takes (its `key`, where it has one). */
const bucketKeys = (spec, ...maps) => [...keysOf(...maps)].filter((k) => !spec.key || spec.key(k));

export function addMaps(a, b, spec) {
  const out = {};
  for (const k of bucketKeys(spec, a, b)) {
    const e = addBucket(obj(a)[k], obj(b)[k], spec);
    if (!spec.any || !emptyBucket(e, spec)) out[k] = e;
  }
  return out;
}
/* The totals as shown: summed, then trimmed where the family is
   (typedInstead). */
const shownMap = (m, spec) => (spec.trim ? spec.trim(m) : m);
export function subMaps(a, b, spec) {
  const out = {};
  for (const k of bucketKeys(spec, a)) {
    const e = subBucket(a[k], obj(b)[k], spec);
    // A bucket this device added nothing to is not part of its
    // contribution. Leaving it in would be harmless to the sums and would
    // make every device's blob carry every other device's keys.
    if (!emptyBucket(e, spec)) out[k] = e;
  }
  return out;
}
function maxMaps(a, b, spec) {
  const out = {};
  for (const k of bucketKeys(spec, a, b)) {
    const e = maxBucket(obj(a)[k], obj(b)[k], spec);
    if (!spec.any || !emptyBucket(e, spec)) out[k] = e;
  }
  return out;
}

/* What THIS device has contributed: its totals minus what it folded in
   from everyone else. This, never the totals, is what gets uploaded. */
export function ownOf(profile) {
  const p = obj(profile);
  const base = obj(p.sync && p.sync.base);
  const own = {};
  for (const f of Object.keys(ADDITIVE)) own[f] = subMaps(obj(p[f]), obj(base[f]), ADDITIVE[f]);
  own.lifetime = {};
  for (const k of LIFETIME_SUMS) {
    own.lifetime[k] = Math.max(0, num(p.lifetime && p.lifetime[k]) - num(base.lifetime && base.lifetime[k]));
  }
  sparseLifetime(own.lifetime);
  return own;
}

/* ---------------- rule 2: model ---------------- */

/* sources: [{ id, at, maps: { perKey, perBigram, perTrigram } }]
   For each key, the entry with the most samples; between equals the one
   from the device that typed most recently; between those, the lower
   device id, so the answer never depends on the order blobs arrived in. */
function bestEvidence(sources, family) {
  const pick = {};
  for (const s of sources) {
    const map = obj(s.maps && s.maps[family]);
    for (const k of Object.keys(map)) {
      const e = map[k];
      if (!e || typeof e !== "object") continue;
      const cur = pick[k];
      if (!cur || better(e, s, cur.e, cur.s)) pick[k] = { e, s };
    }
  }
  const out = {};
  for (const k of Object.keys(pick)) {
    const e = pick[k].e;
    out[k] = { n: num(e.n), errors: num(e.errors), sumMs: num(e.sumMs) };
    /* The timed presses and their time (release 256; engine/adaptive.js,
       addSample), with the entry they belong to. */
    if (num(e.t) > 0) { out[k].t = num(e.t); out[k].tMs = num(e.tMs); }
  }
  return out;
}
function better(e, s, curE, curS) {
  if (num(e.n) !== num(curE.n)) return num(e.n) > num(curE.n);
  if (str(s.at) !== str(curS.at)) return str(s.at) > str(curS.at);
  return str(s.id) < str(curS.id);
}

function capTrigrams(map) {
  const ks = Object.keys(map);
  if (ks.length <= TRIGRAM_CAP) return map;
  // Same ranking session-recorder.js uses: by sample count, with the key
  // as a tiebreak so two devices trim to the same set.
  ks.sort((a, b) => (num(map[b].n) - num(map[a].n)) || (a < b ? -1 : 1));
  const out = {};
  for (const k of ks.slice(0, TRIGRAM_CAP)) out[k] = map[k];
  return out;
}

/* ---------------- rule 3: best / union ---------------- */

/* Union of records keyed by id. On a collision the later `at` wins, so a
   corrected record replaces the one it corrects. Newest first, capped. */
export function unionById(a, b, idKey = "id", cap = Infinity, sortKey = "at") {
  const byId = new Map();
  for (const r of [...arr(a), ...arr(b)]) {
    if (!r || typeof r !== "object" || r[idKey] == null) continue;
    const prev = byId.get(r[idKey]);
    if (!prev || str(r[sortKey]) > str(prev[sortKey])) byId.set(r[idKey], r);
  }
  const out = [...byId.values()];
  // The id is the tiebreak for records stamped in the same millisecond, so
  // the order (and therefore what a cap cuts off) is the same everywhere.
  out.sort((x, y) => str(y[sortKey]).localeCompare(str(x[sortKey])) || String(x[idKey]).localeCompare(String(y[idKey])));
  return cap === Infinity ? out : out.slice(0, cap);
}

/* The better whole record per key. Ties go to the earlier run (the one
   that set the best first), then to a stable comparison of the record,
   so the choice cannot depend on argument order. */
/* The daily and weekly challenges cleared, { d: { day: id }, w: { week:
   id } }: every day and week either side cleared. */
export function mergeDailies(a, b) {
  const out = { d: {}, w: {} };
  for (const k of ["d", "w"]) {
    const x = obj(obj(a)[k]), y = obj(obj(b)[k]);
    for (const day of keysOf(x, y)) out[k][day] = str(x[day]) && str(y[day]) ? (str(x[day]) <= str(y[day]) ? str(x[day]) : str(y[day])) : str(x[day]) || str(y[day]);
  }
  return out;
}
/* Two records of challenges tried, { id: { n, at } }: per id, the larger
   count and the later time. */
export function maxTries(a, b) {
  const out = {};
  for (const k of keysOf(a, b)) {
    const x = obj(obj(a)[k]), y = obj(obj(b)[k]);
    const at = [str(x.at), str(y.at)].filter(Boolean).sort().pop() || null;
    out[k] = { n: max(num(x.n), num(y.n)), at };
  }
  return out;
}
/* A best of a mode on /modes/: a typing mode's by its speed; a quiz's
   and Word chain's (puzzles/quizzes.js, puzzles/chain.js) by their
   score, which holds answers right or words and then time. */
/* The bests of the modes on /modes/: a quiz's by its score, mental
   math's by problems right a minute (pages/puzzle-run.js), Number
   pad's by keystrokes per hour, the rest by speed. */
export const puzzleRank = (r) => (r && r.score != null ? r.score : r && r.ppm != null ? r.ppm : r && r.kph != null ? r.kph : r && r.wpm);
export const mergePuzzleBests = (a, b) => maxByField(a, b, puzzleRank);
export function maxByField(a, b, field = "wpm") {
  const out = {};
  for (const k of keysOf(a, b)) {
    const x = obj(a)[k], y = obj(b)[k];
    const xOk = x && typeof x === "object", yOk = y && typeof y === "object";
    if (!xOk) { if (yOk) out[k] = y; continue; }
    if (!yOk) { out[k] = x; continue; }
    out[k] = betterRecord(y, x, field) ? y : x;
  }
  return out;
}
/* field: the name of the number that ranks two records, or a function
   that reads it from one. */
function betterRecord(y, x, field) {
  const v = typeof field === "function" ? (r) => num(field(r)) : (r) => num(r[field]);
  if (v(y) !== v(x)) return v(y) > v(x);
  if (str(y.at) !== str(x.at)) return !!str(y.at) && (!str(x.at) || str(y.at) < str(x.at));
  return JSON.stringify(y) < JSON.stringify(x);
}

export const unionSet = (a, b) => [...new Set([...arr(a), ...arr(b)])];

/* ---------------- rule 4: last writer, per field ---------------- */

/* `ts` maps field -> ISO time it was last changed. A field with no time
   on either side keeps the local value: with nothing to go on, the device
   the person is sitting at is the better guess. `skip` lists fields that
   never leave the device. `deep` lists maps of maps settled two levels
   down (mergeDeep below). Returns the values and the times together. */
export function lwwFields(a, b, tsA, tsB, skip = [], deep = []) {
  const out = { ...obj(a) };
  const ts = { ...obj(tsA) };
  for (const k of keysOf(a, b)) {
    if (skip.includes(k)) continue;
    const ta = str(obj(tsA)[k]), tb = str(obj(tsB)[k]);
    const inA = k in obj(a), inB = k in obj(b);
    /* A map of switches (auto-advance per mode) whose parts are stamped
       (profiles.js stampChanges) is settled part by part: the same rule,
       one level down. A part with no stamp of its own falls back to the
       whole value's stamp, which is how a device that predates part
       stamps is read. */
    const va = obj(a)[k], vb = obj(b)[k];
    const isMap = (v) => v && typeof v === "object" && !Array.isArray(v);
    if (deep.includes(k) && (inA || inB) && (isMap(va) || !inA) && (isMap(vb) || !inB)) {
      out[k] = mergeDeep(k, va, vb, tsA, tsB, ts);
      continue;
    }
    const hasParts = (t) => Object.keys(obj(t)).some((x) => x.startsWith(k + "."));
    if (inA && inB && isMap(va) && isMap(vb) && (hasParts(tsA) || hasParts(tsB))) {
      const merged = { ...va };
      // A side that stamps parts but has no stamp for this one never
      // changed it: it is older than any stamped change.
      const partsA = hasParts(tsA), partsB = hasParts(tsB);
      for (const sub of keysOf(va, vb)) {
        const pa = str(obj(tsA)[k + "." + sub]) || (partsA ? "" : ta);
        const pb = str(obj(tsB)[k + "." + sub]) || (partsB ? "" : tb);
        const sa = sub in va, sb = sub in vb;
        if (sb && (pb > pa || (!sa && pb >= pa))) {
          merged[sub] = vb[sub];
          if (str(obj(tsB)[k + "." + sub])) ts[k + "." + sub] = str(obj(tsB)[k + "." + sub]);
        }
      }
      out[k] = merged;
      if (tb > ta) ts[k] = tb;
      continue;
    }
    if (inB && (tb > ta || (!inA && tb >= ta))) {
      out[k] = b[k];
      if (tb) ts[k] = tb;
      /* The value is B's, so its parts' times are B's too (release 248).
         Kept only the whole value's time, a device that took a map this
         way uploaded it with no part times, and the next part changed
         elsewhere was weighed against the whole map instead. */
      for (const x of Object.keys(ts)) if (x.startsWith(k + ".")) delete ts[x];
      for (const [x, t] of Object.entries(obj(tsB))) if (x.startsWith(k + ".") && str(t)) ts[x] = str(t);
    }
  }
  return { values: out, ts };
}

/* Your quarters (engine/pref-depth.js, release 248): settled place by
   place and step by step, not as one map. Each part, and each part of a
   part ("quarters.places.desk", "quarters.style.2", "quarters.kind"),
   goes to whichever device changed it last, so a lantern hung on the
   desktop and a rug laid on the phone, while the two were apart, both
   stay. A place that was cleared carries the time it was cleared, so
   the clearing travels too.

   A part with no time of its own is as old as the map it sits in when
   it holds something, and has never been set when it holds nothing.
   That is how a device from before these times is read: a place it
   left empty is not a clearing, so it cannot empty a place another
   device filled. Every time used is written back, so devices that have
   seen each other end with the same times. Between equal times a part
   that holds something beats one that does not, and between two values
   the one that sorts first, so the order blobs arrive in never matters. */
const later2 = (x, y) => (x >= y ? x : y);
function choosePart(inA, va, ta, inB, vb, tb) {
  if (ta !== tb) return ta > tb ? { has: inA, v: va } : { has: inB, v: vb };
  if (inA && inB) return JSON.stringify(va) <= JSON.stringify(vb) ? { has: true, v: va } : { has: true, v: vb };
  if (inA) return { has: true, v: va };
  if (inB) return { has: true, v: vb };
  return { has: false };
}
export function mergeDeep(k, va, vb, tsA, tsB, ts) {
  const isMap = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  const A = isMap(va) ? va : {}, B = isMap(vb) ? vb : {};
  const SA = obj(tsA), SB = obj(tsB);
  const ta = str(SA[k]), tb = str(SB[k]);
  const out = {};
  for (const sub of keysOf(A, B)) {
    const p1 = k + "." + sub;
    /* a part the site no longer has (engine/pref-depth.js DROPPED_PARTS, the arrangement of the old room) is not carried, and
       its times go with it */
    if (DROPPED_PARTS.includes(p1)) { for (const x of Object.keys(ts)) if (x === p1 || x.startsWith(p1 + ".")) delete ts[x]; continue; }
    const sa = sub in A, sb = sub in B;
    const ea = str(SA[p1]), eb = str(SB[p1]);
    const fa = ea || (sa ? ta : ""), fb = eb || (sb ? tb : "");
    const deep = (isMap(A[sub]) || !sa) && (isMap(B[sub]) || !sb);
    if (deep) {
      const la = isMap(A[sub]) ? A[sub] : {}, lb = isMap(B[sub]) ? B[sub] : {};
      const m = {};
      for (const leaf of keysOf(la, lb)) {
        const p2 = p1 + "." + leaf;
        const xa = leaf in la, xb = leaf in lb;
        const ga = str(SA[p2]) || (xa ? fa : ""), gb = str(SB[p2]) || (xb ? fb : "");
        const pick = choosePart(xa, la[leaf], ga, xb, lb[leaf], gb);
        if (pick.has) m[leaf] = pick.v;
        const t = later2(ga, gb);
        if (t) ts[p2] = t; else delete ts[p2];
      }
      /* The time of a place that is empty on both sides travels too (a clearing, as the fresh start of December 11, 2026
         stamps every place, engine/pref-depth.js freshQuarters): otherwise a device that never held it would forget when
         it was cleared, and a third device with an older copy could bring it back. */
      for (const x of new Set([...Object.keys(SA), ...Object.keys(SB)])) {
        if (!x.startsWith(p1 + ".")) continue;
        const leaf = x.slice(p1.length + 1);
        if (leaf.includes(".") || leaf in la || leaf in lb) continue;
        const t = later2(str(SA[x]), str(SB[x]));
        if (t) ts[x] = t;
      }
      out[sub] = m;
      const t = later2(fa, fb);
      if (t) ts[p1] = t;
    } else {
      const pick = choosePart(sa, A[sub], fa, sb, B[sub], fb);
      if (pick.has) out[sub] = pick.v;
      const t = later2(fa, fb);
      if (t) ts[p1] = t;
    }
  }
  const t = later2(ta, tb);
  if (t) ts[k] = t;
  return out;
}

/* ---------------- resets ---------------- */

const mergeResets = (...maps) => {
  const out = {};
  for (const m of maps) for (const k of Object.keys(obj(m))) out[k] = laterStr(out[k], m[k]);
  return out;
};
/* Is a record stamped `at` wiped out by a reset on any of these paths? */
const resetCovers = (resets, at, ...paths) => paths.some((p) => resets[p] && ms(at) <= ms(resets[p]));

/* ---------------- derived state ---------------- */

/* The streak is RECOMPUTED, never merged. The live writer increments it
   from lifetime.lastDay, which diverges the moment a second device is in
   play: practise on a laptop Monday and a phone Tuesday and each device
   alone thinks the streak is one day. From the union of active days it is
   simply correct. */
export function recomputeStreak(daily) {
  const d = obj(daily);
  const days = Object.keys(d).filter((k) => d[k] && num(d[k].sessions) > 0).sort();
  if (!days.length) return { streakDays: 0, lastDay: null };
  let streak = 1;
  for (let i = days.length - 1; i > 0; i--) {
    if (dayBefore(days[i]) === days[i - 1]) streak++;
    else break;
  }
  return { streakDays: streak, lastDay: days[days.length - 1] };
}
/* Unlock dates: per achievement, the earlier of two ISO dates. */
function earliestDates(a, b) {
  const out = { ...a };
  for (const [id, at] of Object.entries(b)) {
    if (typeof at !== "string" || !at) continue;
    if (typeof out[id] !== "string" || !out[id] || at < out[id]) out[id] = at;
  }
  return out;
}
function dayBefore(iso) {
  const d = new Date(iso + "T00:00:00Z");
  if (isNaN(d)) return "";
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/* Same recency-weighted ranking session-recorder.js uses, so a merged
   list trims to the same words a local one would. */
function weightedMissScore(entry, nowMs) {
  const ageMs = Math.max(0, nowMs - num(entry.last));
  return num(entry.n) * Math.pow(0.5, ageMs / (14 * 24 * 60 * 60 * 1000));
}

/* ---------------- the blob a device uploads ---------------- */

const without = (o, skip) => { const out = {}; for (const k of Object.keys(obj(o))) if (!skip.includes(k)) out[k] = o[k]; return out; };

/* Missed words that came from a text of the person's own are marked
   `c` by session-recorder.js and never leave the device: an imported
   text stays where it was imported, and so do its words. */
function publicMissed(map) {
  const out = {};
  for (const [w, e] of Object.entries(obj(map))) if (e && typeof e === "object" && !e.c) out[w] = e;
  return out;
}

/* Everything this device knows about one profile, in the shape the fold
   below reads. `sync` (this device's bookkeeping), the device-only
   settings and the words of the person's own texts never leave. */
export function toBlob(profile, deviceId, nowIso) {
  const p = obj(profile);
  return {
    v: 2,
    deviceId,
    pushedAt: nowIso || new Date().toISOString(),

    id: p.id,
    name: p.name,
    nameAt: p.nameAt || null,
    createdAt: p.createdAt || null,
    version: p.version || 0,

    settings: without(p.settings, DEVICE_SETTINGS),
    settingsAt: without(p.settingsAt, DEVICE_SETTINGS),
    preferences: without(p.preferences, DEVICE_PREFERENCES),
    preferencesAt: without(p.preferencesAt, DEVICE_PREFERENCES),

    own: ownOf(p),
    /* The lifetime best of counted tests (engine/test-rules.js). The
       old `best` (bestWpm, bestAccuracy, set by any run) is no longer
       sent, and a blob that still carries it is not read: schema 7
       removed those bests for everyone. */
    testBest: { wpm: num(p.lifetime && p.lifetime.bestTestWpm), acc: num(p.lifetime && p.lifetime.bestTestAcc) },

    modelEpoch: p.modelEpoch || null,
    modelAt: p.modelAt || null,
    model: { perKey: obj(p.perKey), perBigram: obj(p.perBigram), perTrigram: obj(p.perTrigram) },
    /* XP and levels (engine/skill.js): per track, a table of evidence,
       folded like the model, entry by entry. */
    skill: cleanSkill(p.skill),

    missedWords: publicMissed(p.missedWords),
    missedRetired: obj(p.missedRetired),
    missedWordsPeak: num(p.missedWordsPeak),
    /* Slow words (release 256), kept off the wire for a word of one's own
       text, as the missed words are. */
    slowWords: publicMissed(p.slowWords),
    slowRetired: obj(p.slowRetired),

    sessions: arr(p.sessions),
    testBests: obj(p.testBests),
    challengeBests: obj(p.challengeBests),
    challengeTries: obj(p.challengeTries),
    dailyChallenges: obj(p.dailyChallenges),
    yearText: obj(p.yearText),
    enduranceBests: obj(p.enduranceBests),
    /* Zen's own bests (release 520), { long: { v, id, at }, ... }; left
       out for a profile that has not taken them yet, so the fold fills
       them from its runs (zenOf, below). */
    zenBests: p.zenBests && typeof p.zenBests === "object" && !Array.isArray(p.zenBests) ? obj(p.zenBests) : undefined,
    /* The marks of the day's picks (today/marks.js): the speed of the
       fastest run of each pick typed, by its day and slot. */
    todayPicks: obj(p.todayPicks),
    puzzleBests: obj(p.puzzleBests),
    sequenceBests: obj(p.sequenceBests),
    drillBests: obj(p.drillBests),
    lessonBests: obj(p.lessonBests),
    storiesDone: obj(p.storiesDone),
    /* Units of subjects. The words missed in a check (courseTerms) are
       left out on purpose: they never leave the browser. */
    courseUnits: obj(p.courseUnits),
    achievements: arr(p.achievements),
    achievementDates: obj(p.achievementDates),
    lessonResults: arr(p.lessonResults),
    bookProgress: obj(p.bookProgress),
    corpusProgress: obj(p.corpusProgress),
    resume: obj(p.resume),
    /* What was read, apart from what was typed (engine/reading.js). */
    reading: obj(p.reading),
    /* The Wikipedia articles opened: title, name and the revision read
       (wikipedia/store.js). Their text stays on the device. */
    wikipedia: obj(p.wikipedia),
    gameStats: obj(p.gameStats),
    /* The typing totals per work taken once from the runs kept before
       they existed (engine/work-stats.js). The live totals travel in
       `own` above, as sums. */
    worksPast: p.worksPast && typeof p.worksPast === "object" ? obj(p.worksPast) : null,
    /* The same for the texts of one's own (release 493); their live totals
       travel in `own`. The words missed in them, and the time the past
       was taken, stay on the device. */
    textPast: p.textPast && typeof p.textPast === "object" ? obj(p.textPast) : null,
    /* Letter practice (engine/letters.js): per language and layout, the
       letters unlocked and each letter's recent presses. */
    letters: obj(p.letters),
    /* GuerillaCoin (engine/depot.js): the items bought, the missions
       seen done and swapped, and the supply drops, folded as a union. */
    depot: obj(p.depot),

    collections: arr(p.collections),
    collectionsAt: p.collectionsAt || null,
    /* Per item of each list settled item by item (engine/keyed-lists.js). */
    ...(p.listStamps && typeof p.listStamps === "object" ? { listStamps: obj(p.listStamps) } : {}),

    /* Social-lite (M9). Every one is a choice the person made, never
       words they typed (engine/social.js), and each carries its own
       times, so they travel as they are. */
    tagDefs: obj(p.tagDefs),
    presets: obj(p.presets),
    favorites: arr(p.favorites),
    ratings: obj(p.ratings),
    /* The same for a poem, an idiom, or a parable (14 November 2026),
       under keys of their own; an older build ignores them. */
    itemFavorites: arr(p.itemFavorites),
    itemRatings: obj(p.itemRatings),
    /* Pins (release 43, engine/pins.js): each an address on this site
       and the name the page gave it. A pin of the person's own text
       stays on the device, as the text does. */
    pins: sharedPins(p.pins),

    /* Release 249. The dictionary's spaced schedule of missed words
       (dictionary-review.js), one record per word with the time of its
       last review, a word learned kept as a record of that; and the
       profile's place in a class and in a family (social/places.js),
       each with the time it was joined or left. */
    dictionaryReview: obj(p.dictionaryReview),
    memberships: obj(p.memberships),

    /* The Coach (release C2, engine/coach/plan.js): the aim, the week's
       plan and the log of past weeks. Left out while it holds nothing. */
    ...(emptyCoach(p.coach) ? {} : { coach: obj(p.coach) }),

    resets: obj(p.resets),
  };
}

/* ---------------- the fold ---------------- */

/* Blobs worth folding: objects with a device id that is not ours, in a
   fixed order so nothing below can depend on arrival order. */
function usable(blobs, deviceId) {
  return arr(blobs)
    .filter((b) => b && typeof b === "object" && !Array.isArray(b) && typeof b.deviceId === "string" && b.deviceId && b.deviceId !== deviceId)
    .sort((a, b) => a.deviceId.localeCompare(b.deviceId));
}

/* Fold other devices' blobs into the local profile and return the new
   local profile. Pure: nothing is read or written here.

   `blobs` is every OTHER device's current blob for this profile -- all of
   them, not just the ones that changed, because the base is recomputed
   from scratch each time (that is what makes it idempotent and lets a
   device that disappeared drop out). Our own blob is ignored if it is in
   the list. */
export function mergeRemote(local, blobs, opts = {}) {
  const deviceId = opts.deviceId || "";
  const nowMs = num(opts.now) || Date.now();
  /* No change can have been made after its copy reached the account,
     or, for this copy, after now (release 245): a device whose clock
     runs fast stamps its changes in the future, and they would beat
     every later change made elsewhere. Each blob's stamps are held to
     the time the account service received it (`serverAt`, from the
     manifest, by the service's own clock), and this copy's to now. */
  const remotes = usable(blobs, deviceId).map((r) => clampStamps(r, Math.min(nowMs, Date.parse(str(r.serverAt)) || nowMs)));
  const L = clampStamps(obj(local), nowMs);
  const epoch = latestEpoch(L, remotes);
  const localStale = str(L.modelEpoch) < epoch;
  const current = (r) => str(r.modelEpoch) === epoch;

  /* ---- 1. additive ---- */
  // What everyone else contributed, from scratch.
  const base = {};
  for (const f of Object.keys(ADDITIVE)) {
    const bound = EPOCH_BOUND.includes(f);
    let folded = {};
    for (const r of remotes) {
      if (bound && !current(r)) continue;
      folded = addMaps(folded, obj(obj(r.own)[f]), ADDITIVE[f]);
    }
    base[f] = folded;
  }
  base.lifetime = {};
  for (const k of LIFETIME_SUMS) base.lifetime[k] = remotes.reduce((n, r) => n + num(obj(obj(r.own).lifetime)[k]), 0);
  sparseLifetime(base.lifetime);

  /* What this device contributed. Normally: what it shows, minus what it
     folded in last time (the stored base).

     `joining` is for a local copy that is the same profile but has never
     synced with these devices -- a backup restored on a new machine,
     which then signs in. It has no stored base, and its totals are not
     this device's work: they are a snapshot that already holds most of
     what the others uploaded. Counted as a contribution, they would
     double the account. So a joining profile contributes only what it
     shows BEYOND what the others have, counter by counter, which makes
     each total the larger of the two sides -- the rule a backup import
     uses (mergeSnapshot), for the same reason. From then on it has a
     base like any other device and syncs normally. */
  const own = ownOf(opts.joining ? { ...L, sync: { base } } : L);
  /* The larger of the two sides is right for the counters both hold,
     and wrong for runs typed here that the others never saw: a backup
     restored on this device and typed in before it signed in, or a
     profile kept on this device only for a while. Those runs are in
     the list of runs, so their part of each total is known, and a
     joining copy contributes at least that (release 245). */
  if (opts.joining) {
    const mine = uniqueRunTotals(L, remotes);
    for (const f of ["daily", "hourly"]) own[f] = maxMaps(own[f], mine[f], ADDITIVE[f]);
    for (const k of Object.keys(mine.lifetime)) own.lifetime[k] = Math.max(num(own.lifetime[k]), mine.lifetime[k]);
  }
  const P = { ...L };
  for (const f of Object.keys(ADDITIVE)) {
    const bound = EPOCH_BOUND.includes(f);
    P[f] = shownMap(addMaps(bound && localStale ? {} : own[f], base[f], ADDITIVE[f]), ADDITIVE[f]);
  }
  /* The days only of the pairs the counts still hold (release 272). */
  P.typedInsteadDay = keepDays(P.typedInsteadDay, P.typedInstead);
  const lifetime = { ...obj(L.lifetime) };
  for (const k of LIFETIME_SUMS) lifetime[k] = num(own.lifetime[k]) + num(base.lifetime[k]);
  P.lifetime = sparseLifetime(lifetime);

  const out = foldShared(P, L, remotes, { deviceId, now: nowMs, epoch, localStale });
  out.sync = { ...obj(L.sync), base };
  return out;
}

/* A copy with every time it carries held to `limitMs` at the latest.
   Returns the same object when nothing was later, else a copy; never
   changes what it is given. */
export function clampStamps(side, limitMs) {
  if (!side || typeof side !== "object" || !Number.isFinite(limitMs)) return side;
  const lim = new Date(limitMs).toISOString();
  const late = (v) => typeof v === "string" && v > lim;
  const isoMap = (m) => {
    if (!m || typeof m !== "object" || Array.isArray(m) || !Object.values(m).some(late)) return m;
    return Object.fromEntries(Object.entries(m).map(([k, v]) => [k, late(v) ? lim : v]));
  };
  const atMap = (m) => {
    if (!m || typeof m !== "object" || Array.isArray(m) || !Object.values(m).some((e) => e && late(e.at))) return m;
    return Object.fromEntries(Object.entries(m).map(([k, e]) => [k, e && late(e.at) ? { ...e, at: lim } : e]));
  };
  const atList = (l) => (Array.isArray(l) && l.some((e) => e && late(e.at)) ? l.map((e) => (e && late(e.at) ? { ...e, at: lim } : e)) : l);
  const out = { ...side };
  for (const f of ["settingsAt", "preferencesAt", "resets"]) if (f in out) out[f] = isoMap(out[f]);
  for (const f of ["nameAt", "collectionsAt"]) if (late(out[f])) out[f] = lim;
  for (const f of ["tagDefs", "presets", "pins", "ratings", "itemRatings", "dictionaryReview", "memberships"]) if (f in out) out[f] = atMap(out[f]);
  for (const f of ["favorites", "itemFavorites"]) if (f in out) out[f] = atList(out[f]);
  if (out.listStamps && typeof out.listStamps === "object") {
    const ls = {};
    for (const [path, m] of Object.entries(out.listStamps)) ls[path] = atMap(m);
    out.listStamps = ls;
  }
  for (const at of ["tagsAt", "noteAt"]) if (Array.isArray(out.sessions) && out.sessions.some((r) => r && late(r[at]))) {
    out.sessions = out.sessions.map((r) => (r && late(r[at]) ? { ...r, [at]: lim } : r));
  }
  /* The days of what you type instead (release 272): a day after the
     limit's day is that day. */
  const dayLim = dayNumber(limitMs);
  const dayMap = (m) => {
    if (!m || typeof m !== "object" || Array.isArray(m)) return m;
    if (!Object.values(m).some((r) => r && typeof r === "object" && Object.values(r).some((v) => num(v) > dayLim))) return m;
    return Object.fromEntries(Object.entries(m).map(([k, r]) => [k, r && typeof r === "object"
      ? Object.fromEntries(Object.entries(r).map(([b, v]) => [b, num(v) > dayLim ? dayLim : v])) : r]));
  };
  if ("typedInsteadDay" in out) out.typedInsteadDay = dayMap(out.typedInsteadDay);
  if (out.own && typeof out.own === "object" && !Array.isArray(out.own) && out.own.typedInsteadDay) out.own = { ...out.own, typedInsteadDay: dayMap(out.own.typedInsteadDay) };
  for (const f of ["missedWords", "slowWords"]) {
    if (out[f] && typeof out[f] === "object" && Object.values(out[f]).some((e) => e && (num(e.last) > limitMs || num(e.since) > limitMs))) {
      out[f] = Object.fromEntries(Object.entries(out[f]).map(([w, e]) => [w, e && (num(e.last) > limitMs || num(e.since) > limitMs)
        ? { ...e, last: Math.min(num(e.last), limitMs), since: Math.min(num(e.since), limitMs) } : e]));
    }
  }
  return out;
}

/* What the runs only this copy holds add to the totals, worked out
   the way engine/session-recorder.js adds each run: a flagged run adds
   nothing, and a run too short to count adds to `short` too. A run
   older than the oldest a full list of another copy keeps may be one
   that copy dropped at its cap rather than one it never saw, so it is
   left out. */
function uniqueRunTotals(L, remotes) {
  const known = new Set();
  let cutoff = "";
  for (const r of remotes) {
    const list = arr(r.sessions);
    for (const s of list) if (s && s.id != null) known.add(s.id);
    if (list.length >= SESSIONS_CAP) {
      const oldest = list.reduce((t, s) => (s && str(s.at) && (!t || str(s.at) < t) ? str(s.at) : t), "");
      if (oldest > cutoff) cutoff = oldest;
    }
  }
  const out = { daily: {}, hourly: {}, lifetime: {} };
  const add = (map, key, run, short) => {
    const b = map[key] || (map[key] = { sessions: 0, timeMs: 0, chars: 0 });
    b.sessions += 1; b.timeMs += num(run.am ?? run.ms); b.chars += num(run.chars);
    if (short) b.short = num(b.short) + 1;
  };
  const lt = out.lifetime;
  for (const run of arr(L.sessions)) {
    if (!run || run.id == null || known.has(run.id) || run.suspect || !str(run.at)) continue;
    if (cutoff && str(run.at) < cutoff) continue;
    const d = new Date(run.at);
    if (isNaN(d)) continue;
    const short = !countsAsRun(run);
    add(out.daily, localDayIso(d), run, short);
    add(out.hourly, localHourKey(d), run, short);
    lt.sessions = num(lt.sessions) + 1;
    lt.chars = num(lt.chars) + num(run.chars);
    lt.correctChars = num(lt.correctChars) + num(run.correctChars);
    lt.totalMs = num(lt.totalMs) + num(run.am ?? run.ms);
    if (short) lt.shortRuns = num(lt.shortRuns) + 1;
  }
  return out;
}

/* Fold a BACKUP FILE of the same profile into the local profile.

   A backup is not another device. It is a snapshot of this same profile
   at some other moment, so its totals overlap the local ones almost
   entirely, and adding them would double everything. Each additive
   counter therefore takes the larger of the two sides: for two snapshots
   of one history, the larger is the later.

   `keepTotals` is for a profile that is syncing. Its totals are the sum
   of what its devices have uploaded, and raising them here would make
   this device upload the difference as new work of its own. */
export function mergeSnapshot(local, imported, opts = {}) {
  const limit = num(opts.now) || Date.now();
  const L = clampStamps(obj(local), limit), I = clampStamps(obj(imported), limit);
  /* A backup is the person's own file, so its missed words come whole:
     toBlob() leaves out the ones from their own texts, which is right for
     a blob that goes to the server but drops them from a restore. */
  const snapshot = { ...toBlob({ ...I, sync: undefined }, "(backup file)"), missedWords: obj(I.missedWords), slowWords: obj(I.slowWords), pins: obj(I.pins) };
  const remotes = [snapshot];
  const epoch = latestEpoch(L, remotes);
  const localStale = str(L.modelEpoch) < epoch;

  const P = { ...L };
  if (!opts.keepTotals) {
    for (const f of Object.keys(ADDITIVE)) {
      const mine = EPOCH_BOUND.includes(f) && localStale ? {} : obj(L[f]);
      const theirs = EPOCH_BOUND.includes(f) && str(I.modelEpoch) !== epoch ? {} : obj(I[f]);
      P[f] = shownMap(maxMaps(mine, theirs, ADDITIVE[f]), ADDITIVE[f]);
    }
    P.typedInsteadDay = keepDays(P.typedInsteadDay, P.typedInstead);
  } else if (localStale) {
    /* A syncing profile keeps its totals, but the model counts are not
       totals: when this copy is on an older model, a newer reset in the
       file clears them here, as it does for everything else. Otherwise
       the pre-reset per-finger and per-character counts come back. */
    for (const f of EPOCH_BOUND) P[f] = {};
  }
  if (!opts.keepTotals) {
    const lifetime = { ...obj(L.lifetime) };
    for (const k of LIFETIME_SUMS) lifetime[k] = Math.max(num(lifetime[k]), num(obj(I.lifetime)[k]));
    P.lifetime = sparseLifetime(lifetime);
  }
  const out = foldShared(P, L, remotes, { deviceId: "", now: opts.now, epoch, localStale });
  /* The totals of the person's own texts (engine/text-stats.js) are sums
     like the works', so the fold above has them; only the time the past
     was taken stays this device's. */
  if (str(L.textStatsAt) || str(I.textStatsAt)) out.textStatsAt = str(L.textStatsAt) || str(I.textStatsAt);
  /* The words missed in each text (release 491) are theirs alone too. */
  { const m = mergeTextMissed(L.textMissed, I.textMissed); if (Object.keys(m).length) out.textMissed = m; else delete out.textMissed; }
  if (L.sync) out.sync = L.sync; else delete out.sync;
  return out;
}

function latestEpoch(L, remotes) {
  let epoch = str(L.modelEpoch);
  for (const r of remotes) epoch = laterStr(epoch, r.modelEpoch);
  return epoch;
}

/* A rolling list of words, { word: { n, last, since, k, c, ...also } },
   folded from every copy: per word the highest count and the latest
   sighting, never a sum (the missed words since release 53, the slow
   words since release 256). `also` names more counts taken the same way
   as n (the slow words' sum of pauses). A clear at `reset` drops what
   was last seen before it and the counts begun before it; a word retired
   (typed cleanly three times, release 247) is dropped where its last
   sighting is no later than the latest retirement any copy knows. The
   list is trimmed to `cap` by `score`, the word as the tiebreak, so
   every device keeps the same words. */
function foldWords(L, remotes, resets, { field, retired: retiredField, reset, cap, score, also = [] }) {
  const out = {};
  for (const src of [obj(L[field]), ...remotes.map((r) => obj(r[field]))]) {
    for (const w of Object.keys(src)) {
      const e = src[w];
      if (!e || typeof e !== "object") continue;
      if (resetCovers(resets, num(e.last), reset)) continue;
      /* The count only holds sightings made since the latest clear. An
         entry that started before it (a device that has not heard about
         the clear yet) has its count dropped, and keeps only what came
         after the clear. Entries from before `since` existed count as
         started before any clear. */
      const clearedAt = ms(resets[reset]);
      const started = num(e.since);
      const before = clearedAt && started <= clearedAt;
      const n = before ? 0 : num(e.n);
      if (n <= 0) continue;
      const cur = out[w];
      out[w] = cur
        ? { n: max(cur.n, n), last: max(cur.last, e.last), since: cur.since && started ? Math.min(cur.since, started) : started }
        : { n, last: num(e.last), since: started };
      for (const f of also) {
        const v = max(cur && cur[f], before ? 0 : e[f]);
        if (v > 0) out[w][f] = v;
      }
      // The mark that keeps a word of one's own text off the wire
      // survives the fold; only a public sighting removes it, and
      // that happens in the recorder, not here.
      if (e.c || (cur && cur.c)) out[w].c = 1;
      /* Clean typings since the latest sighting (release 247): kept from
         a copy that saw that sighting, the higher of them. */
      const k = max(cur && num(cur.last) >= num(e.last) ? num(cur.k) : 0, num(e.last) >= num(out[w].last) ? num(e.k) : 0);
      if (k > 0) out[w].k = k;
    }
  }
  /* A word that left the list on some device: the latest such time from
     every copy, and a word last seen before it stays gone. */
  const retired = {};
  for (const src of [obj(L[retiredField]), ...remotes.map((r) => obj(r[retiredField]))]) {
    for (const [w, t] of Object.entries(src)) if (num(t) > 0) retired[w] = max(retired[w] || 0, num(t));
  }
  for (const w of Object.keys(out)) if (retired[w] && num(out[w].last) <= retired[w]) delete out[w];
  const gone = Object.entries(retired);
  const keptRetired = Object.fromEntries(gone.sort((a, b) => b[1] - a[1]).slice(0, cap));
  const ws = Object.keys(out);
  if (ws.length <= cap) return { words: out, retired: keptRetired };
  ws.sort((a, b) => (score(out[b]) - score(out[a])) || (a < b ? -1 : 1));
  return { words: Object.fromEntries(ws.slice(0, cap).map((w) => [w, out[w]])), retired: keptRetired };
}

/* Rules 2, 3 and 4, and the resets. `P` already has its additive fields
   and lifetime sums settled by the caller; `L` is the untouched local
   profile the other rules read from. */
function foldShared(P, L, remotes, { deviceId, now, epoch, localStale }) {
  const nowMs = num(now) || Date.now();
  const resets = mergeResets(L.resets, ...remotes.map((r) => r.resets));
  const current = (r) => str(r.modelEpoch) === epoch;

  /* lifetime: the bests of counted tests are the best anywhere; the
     streak is recomputed. The old lifetime bests (bestWpm and
     bestAccuracy, which any run could set) were removed for everyone in
     schema 7 (storage.js): a device still on an older build may send
     them in `best`, or have written them here itself, and the fold
     drops them rather than bring them back. */
  const lifetime = { ...obj(P.lifetime) };
  for (const r of remotes) {
    lifetime.bestTestWpm = max(lifetime.bestTestWpm, obj(r.testBest).wpm);
    lifetime.bestTestAcc = max(lifetime.bestTestAcc, obj(r.testBest).acc);
  }
  lifetime.bestTestWpm = num(lifetime.bestTestWpm);
  lifetime.bestTestAcc = num(lifetime.bestTestAcc);
  delete lifetime.bestWpm;
  delete lifetime.bestAccuracy;
  Object.assign(lifetime, recomputeStreak(P.daily));
  P.lifetime = lifetime;

  /* Typing totals per work (engine/work-stats.js): the sums were added
     by the caller; here only a work's key is checked and the caps are
     kept, the oldest by last day going first, the same on every device.
     The backfill of each copy is not a sum: per work, the record of more
     runs. A copy that has not taken one yet leaves it to be taken. */
  {
    const works = {}, workCh = {};
    for (const [k, v] of Object.entries(obj(P.works))) if (isWorkKey(k)) works[k] = v;
    for (const [k, v] of Object.entries(obj(P.workCh))) if (parseChapterKey(k)) workCh[k] = v;
    const capped = capWorks(works, workCh);
    P.works = capped.works;
    P.workCh = capped.workCh;
    const pasts = [L.worksPast, ...remotes.map((r) => r.worksPast)].filter((x) => x && typeof x === "object" && !Array.isArray(x));
    if (pasts.length) P.worksPast = pasts.reduce((a, b) => mergePast(a, b), {});
  }
  /* The totals of the person's own texts (release 493): the sums were
     added by the caller; here a key is checked and the chapters are held
     to their cap, the same on every device. The past is, per text, the
     record of more runs. */
  {
    const textStats = {}, textCh = {};
    for (const [k, v] of Object.entries(obj(P.textStats))) if (isTextId(k)) textStats[k] = v;
    for (const [k, v] of Object.entries(obj(P.textCh))) if (isTextChKey(k)) textCh[k] = v;
    const ids = Object.keys(textStats);
    if (ids.length > TEXTS_PAST_CAP) {
      const keep = new Set(ids.sort((a, b) => num(obj(textStats[b]).d1) - num(obj(textStats[a]).d1) || (a < b ? -1 : 1)).slice(0, TEXTS_PAST_CAP));
      for (const k of Object.keys(textStats)) if (!keep.has(k)) delete textStats[k];
    }
    P.textStats = textStats;
    P.textCh = capChapters(textCh);
    const pasts = [L.textPast, ...remotes.map((r) => r.textPast)].filter((x) => x && typeof x === "object" && !Array.isArray(x));
    if (pasts.length) P.textPast = pasts.reduce((a, b) => mergeTextPast(a, b), {});
  }
  /* The old XP (removed in schema 8): a local copy that has not
     migrated, or a lifetime carried over from it, loses it here, so no
     fold can bring it back. */
  clearOldXp(P);

  /* ---- 2. model ---- */
  const sources = [];
  if (!localStale) {
    sources.push({ id: deviceId, at: L.modelAt, maps: { perKey: L.perKey, perBigram: L.perBigram, perTrigram: L.perTrigram } });
  }
  for (const r of remotes) if (current(r)) sources.push({ id: r.deviceId, at: r.modelAt, maps: obj(r.model) });
  P.perKey = bestEvidence(sources, "perKey");
  P.perBigram = bestEvidence(sources, "perBigram");
  P.perTrigram = capTrigrams(bestEvidence(sources, "perTrigram"));
  P.modelEpoch = epoch || null;
  // Adopting somebody else's entries is not typing: modelAt stays the
  // time THIS device last recorded keystrokes (or nothing, if its own
  // data was wiped by a reset it has only now heard about).
  P.modelAt = localStale ? null : (L.modelAt || null);

  /* Skill (engine/skill.js): for each track's pace, key and pair, the
     entry with more evidence, then the newer; the reading shown follows
     the copy typed last; each day's reading, the later; the peak level,
     the higher. Not tied to the model's epoch: "Reset adaptive model"
     resets what practice drills, not a person's level. */
  {
    let sk = cleanSkill(L.skill);
    for (const r of remotes) sk = mergeSkill(sk, r.skill);
    P.skill = sk;
  }

  /* Missed words: a rolling list of what is currently hard, so the same
     reasoning as the model -- the highest count and the latest sighting,
     never a sum. A "clear the list" on any device removes everything
     last missed before it. Slow words (release 256, engine/
     slow-words.js) are folded by the same rule, with their sum of pauses
     taken like the count, and their own clear ("slow"). */
  {
    const missed = foldWords(L, remotes, resets, { field: "missedWords", retired: "missedRetired", reset: "missed", cap: MISSED_WORDS_CAP, score: (e) => weightedMissScore(e, nowMs) });
    P.missedWords = missed.words;
    P.missedRetired = missed.retired;
    P.missedWordsPeak = remotes.reduce((n, r) => max(n, r.missedWordsPeak), num(L.missedWordsPeak));
    const slow = foldWords(L, remotes, resets, { field: "slowWords", retired: "slowRetired", reset: "slow", cap: SLOW_WORDS_CAP, score: (e) => slowScore(e, nowMs), also: ["s"] });
    if (Object.keys(slow.words).length || "slowWords" in L) P.slowWords = slow.words;
    if (Object.keys(slow.retired).length || "slowRetired" in L) P.slowRetired = slow.retired;
  }

  /* ---- 3. best / union ---- */
  let sessions = arr(L.sessions);
  let lessonResults = arr(L.lessonResults);
  let testBests = obj(L.testBests), challengeBests = obj(L.challengeBests), lessonBests = obj(L.lessonBests);
  /* Picture stories finished, { "crow": { wpm, acc, at } }: the best run of each. */
  let storiesDone = obj(L.storiesDone);
  /* Units of subjects, { "biology-cell": { typed, at, right, of, round, due } }: the newer of each, since
     its due day follows from its last check. */
  let courseUnits = obj(L.courseUnits);
  let challengeTries = obj(L.challengeTries), drillBests = obj(L.drillBests), dailies = obj(L.dailyChallenges);
  /* The best run of each year's text, { year: { id, wpm, acc, at } }
     (engine/periodic.js): the faster per year. */
  let yearText = obj(L.yearText);
  /* Endurance bests by length, { "t:1800": { wpm, acc, at } }: the faster. */
  let enduranceBests = obj(L.enduranceBests);
  /* Zen's own bests (release 520; engine/zen-bests.js): the higher value
     of each, a tie to the earlier run. A side that has not taken them yet
     (a device on an older build) brings those its own runs hold. */
  const zenOf = (x) => (x && x.zenBests && typeof x.zenBests === "object" && !Array.isArray(x.zenBests) ? cleanZenBests(x.zenBests) : zenBestsFromRuns(x && x.sessions));
  let zenBests = zenOf(L);
  /* The day's picks typed, { "2026-12-12.short": { wpm, at } }
     (today/marks.js): a pick typed on any device is marked, with the
     faster of its runs. */
  let todayPicks = obj(L.todayPicks);
  /* The bests of the modes on /modes/ (release 114), likewise; mental
     math's (keys "math:...") by problems right a minute, its `ppm`. */
  let puzzleBests = obj(L.puzzleBests);
  /* The endless runs' bests: the one ranked higher (more items, then
     the faster), by its `rank`. */
  let sequenceBests = obj(L.sequenceBests);
  let achievements = arr(L.achievements);
  let achievementDates = obj(L.achievementDates);
  /* Resets are applied to EACH side before the better record is chosen,
     not to the winner afterwards. Otherwise a faster record from before
     a reset, still on a device that has not heard of it, beat the
     slower one typed after the reset, and was then dropped as older
     than the reset: the run typed after the reset vanished. */
  let corpus = dropResetCorpus(obj(L.corpusProgress), resets);
  let books = dropResetBooks(obj(L.bookProgress), resets);
  let resume = obj(L.resume);
  let reading = dropResetReading(obj(L.reading), resets);
  let wiki = dropResetWiki(obj(L.wikipedia), resets);
  let games = obj(L.gameStats);
  let createdAt = str(L.createdAt), version = num(L.version);
  for (const r of remotes) {
    sessions = unionById(sessions, r.sessions, "id", Infinity);
    lessonResults = unionById(lessonResults, r.lessonResults, "sessionId", Infinity);
    /* Personal bests per setup: the faster whole run per key. An old
       device's modeBests are not read (schema 7 removed them). */
    testBests = maxByField(testBests, r.testBests);
    challengeBests = maxByField(challengeBests, r.challengeBests);
    drillBests = maxByField(drillBests, r.drillBests);
    /* Tries: the larger count and the later time, each device's own
       count being what it saw; the two never add up twice. */
    challengeTries = maxTries(challengeTries, r.challengeTries);
    dailies = mergeDailies(dailies, r.dailyChallenges);
    yearText = maxByField(yearText, r.yearText);
    enduranceBests = maxByField(enduranceBests, r.enduranceBests);
    zenBests = maxByField(zenBests, zenOf(r), "v");
    todayPicks = maxByField(todayPicks, r.todayPicks);
    puzzleBests = maxByField(puzzleBests, r.puzzleBests, puzzleRank);
    sequenceBests = maxByField(sequenceBests, r.sequenceBests, "rank");
    lessonBests = maxByField(lessonBests, r.lessonBests);
    storiesDone = maxByField(storiesDone, r.storiesDone);
    courseUnits = maxByField(courseUnits, r.courseUnits, (u) => Math.max(Date.parse(u.at) || 0, Date.parse(u.typed) || 0));
    achievements = unionSet(achievements, r.achievements);
    achievementDates = earliestDates(achievementDates, obj(r.achievementDates));
    corpus = mergeCorpus(corpus, dropResetCorpus(obj(r.corpusProgress), resets));
    books = mergeBooks(books, dropResetBooks(obj(r.bookProgress), resets));
    resume = mergeResume(resume, obj(r.resume));
    reading = mergeReading(reading, dropResetReading(obj(r.reading), resets));
    wiki = mergeWiki(wiki, dropResetWiki(obj(r.wikipedia), resets));
    games = mergeGameStats(games, obj(r.gameStats));
    if (str(r.createdAt) && (!createdAt || str(r.createdAt) < createdAt)) createdAt = str(r.createdAt);
    version = max(version, r.version);
  }
  P.sessions = unionById(sessions, [], "id", SESSIONS_CAP).map(cleanRun);
  P.lessonResults = unionById(lessonResults, [], "sessionId", LESSON_RESULTS_CAP);
  P.sessionsByLesson = indexByLesson(P.lessonResults);
  P.testBests = testBests;
  delete P.modeBests;
  P.challengeBests = challengeBests;
  P.challengeTries = challengeTries;
  P.dailyChallenges = dailies;
  P.yearText = yearText;
  P.enduranceBests = enduranceBests;
  P.zenBests = zenBests;
  P.todayPicks = todayPicks;
  P.puzzleBests = puzzleBests;
  P.sequenceBests = sequenceBests;
  P.drillBests = drillBests;
  P.lessonBests = lessonBests;
  P.storiesDone = storiesDone;
  P.courseUnits = courseUnits;
  P.achievements = achievements.filter((a) => typeof a === "string").sort();
  /* When each was first earned, on whichever device earned it first. */
  P.achievementDates = Object.fromEntries(Object.entries(achievementDates).filter(([id]) => P.achievements.includes(id)));
  P.corpusProgress = dropResetCorpus(corpus, resets);
  P.bookProgress = dropResetBooks(books, resets);
  P.resume = dropResetResume(resume, resets);
  /* Optional, like the social-lite fields below: a profile that has
     read nothing has no `reading`, folded or not. */
  if (Object.keys(reading).length) P.reading = reading; else delete P.reading;
  wiki = capWiki(wiki);
  if (Object.keys(wiki).length) P.wikipedia = wiki; else delete P.wikipedia;
  /* Letter practice (engine/letters.js, mergeLetters): per language and
     layout, the whole record with more letters unlocked, then the one
     changed last; a reset ("letters:<language>:<layout>") drops every
     record from before it. Optional, like `reading`. */
  {
    let letters = mergeLetters(obj(L.letters), {}, resets);
    for (const r of remotes) letters = mergeLetters(letters, obj(r.letters), resets);
    if (Object.keys(letters).length) P.letters = letters; else delete P.letters;
  }
  /* GuerillaCoin (engine/depot.js, mergeDepot): a union of what each
     device bought, banked and found in a drop. Optional, like `letters`. */
  {
    let depot = mergeDepot(obj(L.depot), {});
    for (const r of remotes) depot = mergeDepot(depot, obj(r.depot));
    if (!emptyDepot(depot)) P.depot = depot; else delete P.depot;
  }
  P.gameStats = games;
  // The account is as old as its oldest device.
  if (createdAt) P.createdAt = createdAt;
  P.version = version;

  /* ---- 4. last writer, per field ---- */
  let settings = { values: obj(L.settings), ts: obj(L.settingsAt) };
  let prefs = { values: obj(L.preferences), ts: obj(L.preferencesAt) };
  let name = L.name, nameAt = str(L.nameAt);
  let collections = arr(L.collections), collectionsAt = str(L.collectionsAt);
  for (const r of remotes) {
    settings = lwwFields(settings.values, r.settings, settings.ts, r.settingsAt, DEVICE_SETTINGS);
    prefs = lwwFields(prefs.values, r.preferences, prefs.ts, r.preferencesAt, DEVICE_PREFERENCES, DEEP_PREFERENCES);
    if (str(r.nameAt) > nameAt && typeof r.name === "string" && r.name) { name = r.name; nameAt = str(r.nameAt); }
    // A collection is one small list; the whole list goes to
    // whoever changed it last, which is also how a deleted collection
    // stays deleted.
    if (str(r.collectionsAt) > collectionsAt) { collections = arr(r.collections); collectionsAt = str(r.collectionsAt); }
  }
  P.settings = settings.values;
  P.settingsAt = settings.ts;
  P.preferences = prefs.values;
  P.preferencesAt = prefs.ts;
  /* The keyboard's builds (keyboards/build.js, release K3): `active` and
     `builds` were each settled to the device that changed them last, so
     they may disagree (a build deleted on one device, picked on another).
     The fold ends with at most six builds, none twice, and an active
     build that exists. */
  if (P.preferences.keyboard !== undefined && P.preferences.keyboard !== null) {
    const kept = cleanKeyboard(P.preferences.keyboard);
    if (kept) P.preferences = { ...P.preferences, keyboard: kept };
  }
  P.name = name;
  P.nameAt = nameAt || null;
  /* In the schema 9 shape whoever sent it: a device on an older build
     still sends its quotes as `ids`, which move over unchanged
     (engine/collection-items.js). */
  P.collections = collections.map(upgradeCollection);
  P.collectionsAt = collectionsAt || null;

  /* Lists settled item by item (engine/keyed-lists.js, release 245): your
     collections, saved outfits, saved themes and saved history filters.
     The whole-list rule above is what an older build does and what its
     copy still says; here each item goes to the copy that changed it
     last, and an item taken out stays out. */
  {
    const all = [L, ...remotes];
    const stamps = {};
    for (const [path, spec] of Object.entries(KEYED_LISTS)) {
      const sides = all.map((s) => ({
        list: path === "collections" ? arr(s.collections).map(upgradeCollection) : listOf(s, path),
        stamps: s.listStamps && typeof s.listStamps === "object" ? obj(s.listStamps[path]) : null,
        whole: wholeOf(s, path),
      }));
      /* While no copy stamps its items (every copy from before release
         245, until a list is next changed), the whole-list rule above
         stands as it always did, deletions included. */
      if (!sides.some((x) => x.stamps && Object.keys(x.stamps).length)) continue;
      const cap = path === "preferences.kits" ? KITS_MAX : path === "preferences.historyPresets" ? PRESETS_MAX : path === "preferences.settingPresets" ? SETTING_PRESETS_MAX : Infinity;
      const m = mergeKeyedList(sides, spec.key, cap, new Date(nowMs).toISOString());
      if (Object.keys(m.stamps).length) stamps[path] = m.stamps;
      if (path === "collections") P.collections = m.list;
      else if (m.list.length || listOf(P, path).length) P.preferences = { ...P.preferences, [spec.pref]: m.list };
    }
    if (Object.keys(stamps).length) P.listStamps = stamps; else delete P.listStamps;
  }

  /* ---- social-lite (M9) ---- */
  foldSocial(P, L, remotes, resets);

  P.resets = resets;
  return P;
}

/* ---------------- social-lite (M9) ----------------

   Five small things a person chooses, each settled by the rule that
   fits it. None of them is a sum and none of them is free text: every
   value is checked against engine/social.js before it is folded, so an
   old build, a hand-edited backup or a damaged blob cannot put words
   (or garbage) into somebody's profile through sync.

     tagDefs      which result tags are switched on. LAST WRITER PER TAG:
                  { id: { on, at } }, the later `at` wins. Switching a
                  tag off is a write like switching it on, so it travels.
     presets      settings presets in slots A..H. LAST WRITER PER SLOT.
                  Deleting writes { at, deleted: true } into the slot,
                  which beats the older preset on every device that has
                  it; the stamp is the deletion that travels.
     ratings      a quote's 1..5. LAST WRITER PER QUOTE. Clearing writes
                  r: 0 with a time, for the same reason.
     favorites    UNION BY QUOTE with resets: un-favouriting leaves a
                  reset note "fav:<id>" (profiles.js markReset), and a
                  favourite made at or before a note that covers it is
                  dropped here, on each side, before the union. Newest
                  first, capped at FAVORITES_CAP, the id breaking ties so
                  every device cuts the same ones.
     itemRatings, itemFavorites   a poem's, an idiom's or a parable's,
                  each entry "<kind>:<id>", by the same two rules
                  (14 November 2026). Un-favouriting leaves the note
                  "fav:<kind>:<id>".
     pins         pins (release 43, engine/pins.js). LAST WRITER PER
                  PIN, as a preset's slot: unpinning writes { at,
                  deleted: true }, and a move restamps each pin it
                  reorders. A pin of the person's own text never comes
                  from another device (toBlob leaves it out), and the
                  local one is kept.
     inboxReadAt  gone with the inbox (8 November 2026): dropped from
                  the folded profile, so a device still on an older
                  build cannot bring the read mark back.

   And two that ride on a record of their own: a run's tags, and its note
   (engine/run-note.js), by the same rule, each by its own time. A session is
   unioned by id (rule 3) and the copies of one run are the same run, so
   which copy unionById keeps does not matter except for its tags, which
   a person may have changed on either device after the run. Each copy's
   tags carry `tagsAt`; the latest wins, and its tags are put on the
   kept copy. Taking a tag off is a write with a time, so it travels.

   A field that comes out empty is left out of the profile rather than
   written as {} or []. Profiles from before M9 have none of these, and
   a fold must not make two devices disagree about a profile only
   because one of them wrote an empty field and the other never had it. */

/* Later `at` wins; between equals, the larger record as JSON, so the
   answer never depends on which side is which. */
const laterRecord = (x, y) => (!x ? y : !y ? x : str(y.at) > str(x.at) ? y : str(y.at) < str(x.at) ? x : JSON.stringify(y) > JSON.stringify(x) ? y : x);

function lwwById(maps, keyOk, clean) {
  const out = {};
  for (const m of maps) {
    for (const k of Object.keys(obj(m))) {
      if (!keyOk(k)) continue;
      const v = clean(m[k]);
      if (v) out[k] = laterRecord(out[k], v);
    }
  }
  return out;
}
/* Release 249: a missed word's place in the dictionary's schedule
   (engine/dictionary.js recordReview), or a word learned. */
const isReviewId = (k) => typeof k === "string" && k.length > 0 && k.length <= 120;
function cleanReview(e) {
  if (!e || typeof e !== "object" || !str(e.at)) return null;
  if (e.done === true) return { at: str(e.at), done: true };
  if (!Number.isFinite(e.due) || !Number.isInteger(e.step) || e.step < 0 || typeof e.len !== "string") return null;
  return { step: e.step, due: e.due, len: e.len.slice(0, 20), at: str(e.at) };
}
/* Release 249: a place in a class (social/class-place.js) or a family
   (social/family-place.js), kept as the service handed it, or left. */
const isRoomKind = (k) => k === "class" || k === "family";
function cleanRoom(e) {
  if (!e || typeof e !== "object" || Array.isArray(e) || !str(e.at)) return null;
  if (e.left === true) return { at: str(e.at), left: true };
  if (!e.place || typeof e.place !== "object" || Array.isArray(e.place)) return null;
  return { place: e.place, at: str(e.at) };
}
const cleanTagDef = (d) => (d && typeof d === "object" && str(d.at) ? { on: d.on === true, at: str(d.at) } : null);
const cleanRating = (e) => (e && typeof e === "object" && str(e.at) && isRating(e.r) ? { r: e.r, at: str(e.at) } : null);
const cleanFavorite = (f) => (f && typeof f === "object" && isQuoteId(f.id) && str(f.at) ? { id: f.id, at: str(f.at) } : null);
const cleanItemFavorite = (f) => (f && typeof f === "object" && isItemKey(f.id) && str(f.at) ? { id: f.id, at: str(f.at) } : null);

/* The Coach's stored state (release C2): { aim, plan, log }. The plan
   with the newer week is kept, then the newer `made`, and the aim of the
   side that holds it; the log is the union by week, newest first, 12 at
   most. Nothing here is words a person typed: the shape is checked and
   what does not fit is left out. */
const COACH_LOG_WEEKS = 12;
const isWeek = (w) => typeof w === "string" && /^\d{4}-\d{2}-\d{2}$/.test(w);
const cleanCoachPlan = (x) => (x && typeof x === "object" && !Array.isArray(x) && isWeek(x.week) && Number.isFinite(x.made) && Array.isArray(x.steps) && x.steps.length >= 1 && x.steps.length <= 3 ? x : null);
const cleanCoachLog = (x) => (x && typeof x === "object" && !Array.isArray(x) && isWeek(x.week) ? x : null);
const cleanCoach = (c) => {
  const o = c && typeof c === "object" && !Array.isArray(c) ? c : {};
  return { aim: AIM_IDS.includes(o.aim) ? o.aim : "auto", plan: cleanCoachPlan(o.plan), log: arr(o.log).map(cleanCoachLog).filter(Boolean) };
};
function emptyCoach(c) {
  if (!c || typeof c !== "object") return true;
  const k = cleanCoach(c);
  return k.aim === "auto" && !k.plan && !k.log.length;
}
const jsonOf = (x) => JSON.stringify(x);
function foldCoach(sides) {
  const all = sides.map(cleanCoach);
  let best = null;
  for (const c of all) {
    if (!c.plan) continue;
    if (!best) { best = c; continue; }
    const a = best.plan, b = c.plan;
    if (b.week > a.week || (b.week === a.week && (b.made > a.made || (b.made === a.made && jsonOf(c) > jsonOf(best))))) best = c;
  }
  /* With no plan anywhere, an aim somebody chose beats "auto"; between
     two choices, the same one on every device. */
  const aim = best ? best.aim : all.map((c) => c.aim).filter((x) => x !== "auto").sort()[0] || "auto";
  const byWeek = new Map();
  for (const c of all) for (const e of c.log) {
    const have = byWeek.get(e.week);
    if (!have || jsonOf(e) > jsonOf(have)) byWeek.set(e.week, e);
  }
  const log = [...byWeek.values()].sort((x, y) => y.week.localeCompare(x.week)).slice(0, COACH_LOG_WEEKS);
  return { aim, plan: best ? best.plan : null, log };
}

function foldSocial(P, L, remotes, resets) {
  const all = [L, ...remotes];
  const put = (key, value, empty) => { if (empty) delete P[key]; else P[key] = value; };

  const coach = foldCoach(all.map((s) => s.coach));
  put("coach", coach, emptyCoach(coach));

  const tagDefs = lwwById(all.map((s) => s.tagDefs), isTagId, cleanTagDef);
  put("tagDefs", tagDefs, !Object.keys(tagDefs).length);

  const presets = lwwById(all.map((s) => s.presets), isPresetSlot, cleanPreset);
  put("presets", presets, !Object.keys(presets).length);

  const pins = lwwById(all.map((s) => s.pins), isPinId, cleanPin);
  put("pins", pins, !Object.keys(pins).length);

  const ratings = lwwById(all.map((s) => s.ratings), isQuoteId, cleanRating);
  put("ratings", ratings, !Object.keys(ratings).length);

  /* Release 249. The dictionary's schedule: LAST REVIEW PER WORD, a
     union of the words, a word learned (done) kept as the record of it,
     so another device cannot bring it back. */
  const review = lwwById(all.map((s) => s.dictionaryReview), isReviewId, cleanReview);
  put("dictionaryReview", review, !Object.keys(review).length);
  /* A place in a class or a family: LAST WRITER PER KIND, a place left
     kept as the record of it, so leaving travels. */
  const rooms = lwwById(all.map((s) => s.memberships), isRoomKind, cleanRoom);
  put("memberships", rooms, !Object.keys(rooms).length);

  /* Favourites: resets applied to each side first, as for corpus marks
     above, then one record per quote (the later), newest first. */
  const favs = new Map();
  for (const s of all) {
    for (const raw of arr(s.favorites)) {
      const f = cleanFavorite(raw);
      if (!f || resetCovers(resets, f.at, "fav:" + f.id)) continue;
      favs.set(f.id, laterRecord(favs.get(f.id), f));
    }
  }
  const favorites = [...favs.values()]
    .sort((x, y) => y.at.localeCompare(x.at) || x.id.localeCompare(y.id))
    .slice(0, FAVORITES_CAP);
  put("favorites", favorites, !favorites.length);

  /* A poem's, an idiom's or a parable's: the same two rules. */
  const itemRatings = lwwById(all.map((s) => s.itemRatings), isItemKey, cleanRating);
  put("itemRatings", itemRatings, !Object.keys(itemRatings).length);
  const ifavs = new Map();
  for (const s of all) {
    for (const raw of arr(s.itemFavorites)) {
      const f = cleanItemFavorite(raw);
      if (!f || resetCovers(resets, f.at, "fav:" + f.id)) continue;
      ifavs.set(f.id, laterRecord(ifavs.get(f.id), f));
    }
  }
  const itemFavorites = [...ifavs.values()]
    .sort((x, y) => y.at.localeCompare(x.at) || x.id.localeCompare(y.id))
    .slice(0, FAVORITES_CAP);
  put("itemFavorites", itemFavorites, !itemFavorites.length);

  put("inboxReadAt", null, true);

  /* A run's tags: the latest stamped copy anywhere. */
  const tagged = new Map();
  for (const s of all) {
    for (const r of arr(s.sessions)) {
      if (!r || typeof r !== "object" || r.id == null || !str(r.tagsAt)) continue;
      const t = { tags: cleanTags(r.tags), at: str(r.tagsAt) };
      tagged.set(r.id, laterRecord(tagged.get(r.id), t));
    }
  }
  if (tagged.size) {
    P.sessions = P.sessions.map((r) => {
      const t = r && tagged.get(r.id);
      if (!t) return r;
      if (r.tagsAt === t.at && JSON.stringify(r.tags) === JSON.stringify(t.tags)) return r;
      return { ...r, tags: t.tags, tagsAt: t.at };
    });
  }
  /* A run's note: the same. An emptied note is one too, and wins by its time. */
  const noted = new Map();
  for (const s of all) {
    for (const r of arr(s.sessions)) {
      if (r && typeof r === "object" && r.id != null && str(r.noteAt)) noted.set(r.id, laterRecord(noted.get(r.id), { note: cleanNote(r.note), at: str(r.noteAt) }));
    }
  }
  if (noted.size) {
    P.sessions = P.sessions.map((r) => {
      const t = r && noted.get(r.id);
      return !t || (r.noteAt === t.at && r.note === t.note) ? r : { ...r, note: t.note, noteAt: t.at };
    });
  }
}

/* A run from another device, cleaned (release 498): `q4`, the speed of
   each quarter of the run, stays only as an array of four whole numbers
   from 0 to 500 (engine/error-kinds.js, runQ4); anything else is left
   off, and the run is read as not knowing it, like a run from before. */
export function cleanRun(r) {
  if (!r || typeof r !== "object" || !("q4" in r) || runQ4(r)) return r;
  const { q4, ...rest } = r;
  return rest;
}

/* sessionsByLesson is an index into lessonResults, so it is rebuilt from
   the merged list rather than merged: newest first, capped per lesson. */
function indexByLesson(lessonResults) {
  const out = {};
  for (const r of lessonResults) {
    if (!r || r.lessonId == null || r.sessionId == null) continue;
    const list = out[r.lessonId] || (out[r.lessonId] = []);
    if (list.length < SESSIONS_BY_LESSON_CAP) list.push(r.sessionId);
  }
  return out;
}

/* Where a long text was left (engine/resume-spot.js): per text, the
   spot saved last wins, a cleared one (offset 0) included, so a spot
   cleared on one device is not brought back by another. A reset of the
   book, or of the poems or parables, takes its spots with it. */
function mergeResume(a, b) {
  const out = { ...a };
  for (const k of Object.keys(b)) {
    const y = b[k];
    if (!y || typeof y !== "object") continue;
    const x = out[k];
    if (!x || typeof x !== "object" || str(y.at) > str(x.at)) out[k] = y;
  }
  return out;
}
function dropResetResume(map, resets) {
  const out = {};
  for (const k of Object.keys(map)) {
    const e = map[k];
    if (!e || typeof e !== "object") continue;
    /* "b:<slug>:<chapter>:<page or paragraph>"; a slug of your own
       ("custom:c_9f3a") holds a colon, so it is what lies between. */
    const book = k.startsWith("b:") ? k.slice(2, k.lastIndexOf(":", k.lastIndexOf(":") - 1)) : null;
    const kind = /^(poem|parable):(.+)$/.exec(k);
    if (book && resetCovers(resets, e.at, "book:" + book)) continue;
    if (kind && resetCovers(resets, e.at, "corpus:" + kind[1], "corpus:" + kind[1] + ":" + kind[2])) continue;
    out[k] = e;
  }
  return out;
}

/* What was read (engine/reading.js): per text, { at, ch, para, sig,
   done }. The place comes from the record saved last (rule 4, last
   writer, for one record); the read mark is the later of the two, so a
   text read to its end on either device is read on both (rule 3, a
   union). `done` is never later than `at`, and the merged record keeps
   that. A reset ("read:<kind>" or "read:<kind>:<id>") is applied to
   each side before the fold, as for the typed marks: a record whose
   place is from before it goes whole, and a read mark from before it
   goes on its own. Every field is checked, so a damaged blob cannot put
   anything else into a profile. */
const cleanReading = (r) => {
  if (!r || typeof r !== "object" || !str(r.at) || Number.isNaN(Date.parse(r.at))) return null;
  const out = { at: r.at };
  if (Number.isInteger(r.ch) && r.ch >= 0) out.ch = r.ch;
  if (Number.isInteger(r.para) && r.para >= 0) out.para = r.para;
  if (str(r.sig) && r.sig.length <= 16) out.sig = r.sig;
  if (str(r.done) && !Number.isNaN(Date.parse(r.done)) && r.done <= r.at) out.done = r.done;
  return out;
};
const READ_KEY = /^(?:(quote|idiom|parable|poem|myth|recipe|correspondence|book):[A-Za-z0-9._-]{1,120}|wiki:[a-z]{2,3}:[1-9]\d{0,11}|(?:song|rhyme|twister|selftalk|fact):[a-z0-9-]{1,80}|eb:[a-z0-9-]{1,120})$/;
function mergeReading(a, b) {
  const out = {};
  for (const k of keysOf(a, b)) {
    const x = cleanReading(a[k]), y = cleanReading(b[k]);
    const place = laterRecord(x, y);
    if (!place) continue;
    const rec = { ...place };
    delete rec.done;
    const done = laterStr(x && x.done, y && y.done);
    if (done) rec.done = done;
    out[k] = rec;
  }
  return out;
}
function dropResetReading(map, resets) {
  const out = {};
  for (const k of Object.keys(map)) {
    if (!READ_KEY.test(k)) continue;
    const r = cleanReading(map[k]);
    if (!r) continue;
    const kind = k.slice(0, k.indexOf(":"));
    const paths = ["read:" + kind, "read:" + k];
    if (resetCovers(resets, r.at, ...paths)) continue;
    if (r.done && resetCovers(resets, r.done, ...paths)) delete r.done;
    out[k] = r;
  }
  return out;
}

/* The Wikipedia articles opened (wikipedia/store.js): per article, the
   record opened last wins, title, name and revision together, so both
   devices read the same revision. A Delete leaves "wiki:<lang>:<id>",
   which takes an older record with it on every side. The most recent 50
   are kept, as on a device. */
const WIKI_KEY = /^[a-z]{2,3}:[1-9]\d{0,11}$/;
const cleanWiki = (r) => {
  if (!r || typeof r !== "object" || !str(r.at) || Number.isNaN(Date.parse(r.at))) return null;
  if (!Number.isInteger(r.rev) || r.rev <= 0) return null;
  const out = { at: r.at, title: str(r.title).slice(0, 200), key: str(r.key).slice(0, 300), rev: r.rev };
  /* The paragraph count of each page, for the progress figure: whole
     numbers only, at most 500 pages. */
  if (Array.isArray(r.paras) && r.paras.length && r.paras.length <= 500 && r.paras.every((n) => Number.isInteger(n) && n >= 0 && n <= 100000)) out.paras = r.paras.slice();
  /* Its length in characters, for its typing time on /wikipedia/. */
  if (Number.isInteger(r.chars) && r.chars > 0 && r.chars <= 50000000) out.chars = r.chars;
  return out;
};
function mergeWiki(a, b) {
  const out = {};
  for (const k of keysOf(a, b)) {
    const rec = laterRecord(cleanWiki(a[k]), cleanWiki(b[k]));
    if (rec) out[k] = rec;
  }
  return out;
}
function dropResetWiki(map, resets) {
  const out = {};
  for (const k of Object.keys(map)) {
    if (!WIKI_KEY.test(k)) continue;
    const r = cleanWiki(map[k]);
    if (!r || resetCovers(resets, r.at, "wiki:" + k)) continue;
    out[k] = r;
  }
  return out;
}
function capWiki(map) {
  const keys = Object.keys(map).sort((x, y) => (str(map[y].at) > str(map[x].at) ? 1 : str(map[y].at) < str(map[x].at) ? -1 : x < y ? -1 : 1));
  return Object.fromEntries(keys.slice(0, 50).map((k) => [k, map[k]]));
}

function mergeCorpus(a, b) {
  const out = {};
  for (const kind of keysOf(a, b)) out[kind] = maxByField(obj(a[kind]), obj(b[kind]));
  return out;
}
function dropResetCorpus(corpus, resets) {
  const out = {};
  for (const kind of Object.keys(corpus)) {
    out[kind] = {};
    for (const id of Object.keys(obj(corpus[kind]))) {
      const e = corpus[kind][id];
      if (e && resetCovers(resets, e.at, "corpus:" + kind, "corpus:" + kind + ":" + id)) continue;
      out[kind][id] = e;
    }
  }
  return out;
}

/* A book's marks are only meaningful against the chapter structure they
   were made for (`sig`, see engine/book-structure.js). If the two sides
   disagree, one of them is on an older build of the site; keep the local
   marks whole rather than mixing marks that point at different text. The
   bookmark comes from whichever side typed in the book most recently, not
   from the larger numbers: somebody who went back to re-read chapter 2
   is in chapter 2. */
function mergeBooks(a, b) {
  const out = {};
  for (const slug of keysOf(a, b)) {
    const x = a[slug], y = b[slug];
    const xOk = x && typeof x === "object", yOk = y && typeof y === "object";
    if (!xOk) { if (yOk) out[slug] = y; continue; }
    if (!yOk) { out[slug] = x; continue; }
    if (x.sig && y.sig && x.sig !== y.sig) { out[slug] = x; continue; }
    /* A mark saved before chapter fingerprints existed has no idea what
       structure it points into. Folding it into fingerprinted progress
       mixes marks that point at different text, so the fingerprinted side
       stands alone. */
    if (!!x.sig !== !!y.sig) { out[slug] = x.sig ? x : y; continue; }
    const typed = maxByField(obj(x.typed), obj(y.typed));
    const lead = latestMark(y) > latestMark(x) ? y : x;
    const merged = {
      ...x,
      typed,
      lastChapter: lead.lastChapter ?? x.lastChapter ?? 0,
      lastParagraphId: lead.lastParagraphId ?? x.lastParagraphId ?? null,
    };
    if ("lastPage" in lead) merged.lastPage = lead.lastPage;
    if (x.sig || y.sig) merged.sig = x.sig || y.sig;
    out[slug] = merged;
  }
  return out;
}
const latestMark = (bp) => Object.values(obj(bp.typed)).reduce((t, e) => laterStr(t, e && e.at), "");
function dropResetBooks(books, resets) {
  const out = {};
  for (const slug of Object.keys(books)) {
    const bp = books[slug];
    if (!bp || typeof bp !== "object") continue;
    const typed = {};
    for (const k of Object.keys(obj(bp.typed))) {
      const e = bp.typed[k];
      if (e && resetCovers(resets, e.at, "book:" + slug, "book:" + slug + ":" + k)) continue;
      typed[k] = e;
    }
    const rec = { ...bp, typed };
    /* A bookmark has no time of its own. If the reset covers everything this
       record typed, the bookmark is from before the reset too, and it goes;
       otherwise an old bookmark from another device comes back after
       "Reset progress". */
    if (resetCovers(resets, latestMark(bp), "book:" + slug)) {
      rec.lastChapter = 0;
      rec.lastParagraphId = null;
      delete rec.lastPage;
    }
    out[slug] = rec;
  }
  return out;
}

/* Game tallies are kept as the largest any one device has seen rather
   than a sum. Rounds and catches are counts and a sum would be truer, but
   they are written wholesale by nine different game pages; treating them
   as high-water marks costs a little under-counting and can never
   inflate. */
function mergeGameStats(a, b) {
  const byMode = {};
  for (const m of keysOf(a.byMode, b.byMode)) {
    const x = obj(obj(a.byMode)[m]), y = obj(obj(b.byMode)[m]);
    const e = {
      ...x, ...y,
      highScore: max(x.highScore, y.highScore),
      bestStreak: max(x.bestStreak, y.bestStreak),
      rounds: max(x.rounds, y.rounds),
      totalCaught: max(x.totalCaught, y.totalCaught),
    };
    /* The games' shell (games/shell.js) keeps three more: a round's best
       count, the rounds won and the best accuracy of a round. */
    if (x.bestCount != null || y.bestCount != null) e.bestCount = max(x.bestCount, y.bestCount);
    if (x.wins != null || y.wins != null) e.wins = max(x.wins, y.wins);
    if (x.bestAcc != null || y.bestAcc != null) e.bestAcc = max(x.bestAcc, y.bestAcc);
    /* The longest round, in seconds, of a mode that keeps one. */
    if (x.bestSeconds != null || y.bestSeconds != null) e.bestSeconds = max(x.bestSeconds, y.bestSeconds);
    /* The highest pace won (games/pace.js). */
    if (x.topPace != null || y.topPace != null) e.topPace = max(x.topPace, y.topPace);
    /* And the rounds won at a hard pace. */
    if (x.hardWins != null || y.hardWins != null) e.hardWins = max(x.hardWins, y.hardWins);
    /* All Hands: runs with every call clean, and controls worked early. */
    if (x.cleanRuns != null || y.cleanRuns != null) e.cleanRuns = max(x.cleanRuns, y.cleanRuns);
    if (x.early != null || y.early != null) e.early = max(x.early, y.early);
    const lp = laterStr(x.lastPlayedAt, y.lastPlayedAt);
    if (lp) e.lastPlayedAt = lp; else delete e.lastPlayedAt;
    byMode[m] = e;
  }
  return {
    rounds: max(a.rounds, b.rounds),
    totalCaught: max(a.totalCaught, b.totalCaught),
    highScore: max(a.highScore, b.highScore),
    bestStreak: max(a.bestStreak, b.bestStreak),
    byMode,
    ...(a.fireworks || b.fireworks ? { fireworks: mergeFireworks(a.fireworks, b.fireworks) } : {}),
    ...(a.starbystar || b.starbystar ? { starbystar: mergeFound(a.starbystar, b.starbystar) } : {}),
    ...(a.worldbyworld || b.worldbyworld ? { worldbyworld: mergeFound(a.worldbyworld, b.worldbyworld) } : {}),
    ...(a.offtheearth || b.offtheearth ? { offtheearth: mergeFound(a.offtheearth, b.offtheearth) } : {}),
    ...(a.comingtolight || b.comingtolight ? { comingtolight: mergeFound(a.comingtolight, b.comingtolight) } : {}),
  };
}
/* The constellations found in Star by Star and the worlds and pictures
   typed in World by World and Coming to Light (games/constellations-rules.js):
   one found on either device is found, with the better speed, the more lines clear and the higher count of the two. */
function mergeFound(a, b) {
  const x = obj(obj(a).figures), y = obj(obj(b).figures), figures = {};
  for (const k of keysOf(x, y).sort()) { const m = obj(x[k]), n = obj(y[k]); figures[k] = { w: max(m.w, n.w), c: max(m.c, n.c), n: max(m.n, n.n) }; }
  return { figures };
}
/* Fireworks' shells and what counts toward them (games/
   fireworks-rules.js, cleanCareer): a shell earned on either device is
   earned, and so is a place or a pace played; the two counts take the
   higher, so nothing is counted twice. */
function mergeFireworks(a, b) {
  const x = obj(a), y = obj(b);
  const both = (k) => [...new Set([...(Array.isArray(x[k]) ? x[k] : []), ...(Array.isArray(y[k]) ? y[k] : [])])].sort((m, n) => (m < n ? -1 : m > n ? 1 : 0));
  return { shells: both("shells"), clean: max(x.clean, y.clean), beat: max(x.beat, y.beat), places: both("places"), paces: both("paces") };
}

/* What a person would call "their profile": everything except this
   device's own bookkeeping and the settings that never leave it. Two
   devices that have seen each other must agree on this, and the tests
   compare it. */
export function comparable(profile) {
  const p = { ...obj(profile) };
  delete p.sync;
  // Not shared by design: when THIS device last recorded keystrokes.
  delete p.modelAt;
  /* The totals of the person's own texts travel (release 493), as the
     works' do. The time the past was taken, and the words missed in them,
     stay on the device. */
  delete p.textStatsAt;
  delete p.textMissed;
  p.settings = without(p.settings, DEVICE_SETTINGS);
  p.settingsAt = without(p.settingsAt, DEVICE_SETTINGS);
  p.preferences = without(p.preferences, DEVICE_PREFERENCES);
  p.preferencesAt = without(p.preferencesAt, DEVICE_PREFERENCES);
  if (emptyCoach(p.coach)) delete p.coach;
  /* A pin of the person's own text stays on its device. */
  if (p.pins && typeof p.pins === "object") {
    const pins = {};
    for (const [k, v] of Object.entries(p.pins)) if (!deviceOnly(cleanPin(v))) pins[k] = v;
    if (Object.keys(pins).length) p.pins = pins; else delete p.pins;
  }
  return p;
}
