/* Session recorder — merges a finished session into the active profile,
   updating lifetime totals, daily buckets, perKey/perBigram/perTrigram from the
   model, personal bests (one per test setup, engine/test-rules.js), and
   achievements. Returns the updated profile + a `meta` object with the
   best and achievement information so the results card can celebrate. */

import { packSplits, keptKeys } from "./endurance-analysis.js";
import { lessonPassed } from "./course.js";
import { updateActive, noteRun, takePendingRuns } from "../profiles.js";
import { modelChanges } from "./model-seen.js";
import { inChildRoom } from "../room.js";
import { localDayIso, localHourKey } from "../util/format.js";
import { newRunId } from "./held-runs.js";
import { evaluate as evaluateAchievements, passing as achievementsPassing, ALIASES as ACHIEVEMENT_ALIASES } from "./achievements.js";
import { SESSIONS_CAP, LESSON_RESULTS_CAP, SESSIONS_BY_LESSON_CAP, MISSED_WORDS_CAP, TRIGRAM_CAP, SESSIONS_SHRINK_STEPS, SLOW_WORDS_CAP } from "./limits.js";
import { addTyped, addDays, dayNumber } from "./typed-instead.js";
import { slowScore, SLOW_CLEAN_TO_RETIRE } from "./slow-words.js";
import { HESITATION_FIELDS } from "./limits.js";
import { isCustomBookSlug } from "./book-structure.js";
import { addRun as addWorkRun, ensureWorks } from "./work-stats.js";
import { ensureZenBests, applyZenRun } from "./zen-bests.js";
import { addTextRun, ensureTextStats, missesOf, addTextMisses } from "./text-stats.js";
import { feedRun, skipReason, newTrack, reading, curOf, runReport, reasonLine, regions, levelBand, trackId, cleanSkill, capSkill, emptySkill, parseTrackId, textScript, trackLang, SCRIPTS, PARAMS } from "./skill.js";
import { referenceFor } from "./skill-ref.js";
import { keptStep } from "./rank.js";
import { countsAsRun as countsForMissions, isLine, WHOLE_TEXT_MODES, tallyRun } from "./run-counts.js";
import { keyCellFor } from "./layouts.js";
import { bucket as quoteBucket } from "./quotes.js";
import { runWpm } from "../util/speed-unit.js";
import { cleanTags } from "./social.js";
import { PREF_MASK_MAX, linesUp } from "../share/codec.js";
/* The kinds of word practice a run may be marked as (entry.pk). "line" is a
   line of the welcome (pages/welcome-keep.js): marked, it ticks no step of
   the Coach's plan, which counts an unmarked one, and it is a run too short
   to count (engine/run-counts.js, isLine). */
export const PRACTICE_KINDS = ["missed", "slow", "mixups", "review", "line"];
import { noBestReason, TEST_MODES, RULE_WORDS, testKey, parseTestKey, setupOfRun, quoteBestKey, countsForQuoteBest, quoteOpening } from "./test-rules.js";

/* How many of each list a profile keeps is in limits.js, because the
   sync fold has to trim to the same numbers this file does. */

/* What a stored run needs to become a share link later, and nothing
   else. The rounded numbers above are for the page that draws them;
   these are what the link is built from.

   Two rules hold this to a small, boring shape:

     - It carries IDS and SETTINGS, never words. No title, no sentence,
       no typed text. `customId` is the exception that proves it: it is
       the private handle of a text of this browser's own, kept so the
       words can be looked up HERE, on this device, and never so they
       can be named in a link. share/result-link.js has refused to put
       a custom id in a `src` since the day it was written, and it is
       still the only thing that decides.
     - It stores the numbers UNROUNDED. A link built from a past run
       has to come out character-identical to the one the results card
       offered for the same run, and `round1(71.46)` is 71.5, which
       rounds up to 72 where the card said 71. Rounding twice is how
       two views of one run quietly disagree.

   Every field is optional. A record written before this existed has
   no `link` at all, and share/session-link.js shares it on its
   numbers and its date. */
function linkRecord(result, link) {
  const l = link || {};
  const out = {
    v: 1,
    exact: {
      /* The exact speeds where the practice page kept them beside the
         tenths (release 257), so the row's link is the card's link. */
      wpm: num4(Number.isFinite(result._wpmExact) ? result._wpmExact : result.wpm),
      raw: num4(Number.isFinite(result._rawExact) ? result._rawExact : result.raw),
      acc: num4(result.accuracy),
      con: num4(result.consistency),
      ms: num4(result.ms),
    },
  };
  const put = (key, value) => {
    if (value === undefined || value === null || value === "") return;
    out[key] = value;
  };
  put("mode", str(l.mode, 40));
  /* A mix of ten lists is ten ids long (engine/list-mix.js). */
  put("lang", str(l.language, 900));
  put("lay", str(l.layout, 40));
  put("words", intOrNull(l.words));
  put("dur", intOrNull(l.duration));
  put("bookSlug", str(l.bookSlug, 120));
  put("bookCh", intOrNull(l.bookCh));
  put("bookPage", intOrNull(l.bookPage));
  put("bookParaId", str(l.bookParaId, 80));
  put("lessonId", l.lessonId == null ? null : str(l.lessonId, 80));
  put("drillId", str(l.drillId, 80));
  put("customId", str(l.customId, 80));
  /* How a text of one's own was typed when it was not read as a book: a
     word test, a passage or Hard words (release 491). A setting, never
     words. */
  put("via", ["words", "passage", "hard"].includes(l.via) ? l.via : null);
  put("kind", str(l.kind, 40));
  put("sourceId", str(l.sourceId, 80));
  /* The book or story a dialogue passage is from, and its chapter, so
     the run counts toward that work (engine/work-stats.js). */
  put("workSlug", str(l.workSlug, 120));
  put("workCh", intOrNull(l.workCh));
  put("challengeId", str(l.challengeId, 80));
  if (l.challengeId && l.challengeOk != null) out.challengeOk = !!l.challengeOk;
  /* The seven settings that change what a keystroke MEANS, as the
     bitmask share/codec.js defines. Stored beside the run rather than
     read off today's preferences, because a run typed a month ago with
     stopOnError on is not replayable under whatever is set now. */
  const prefs = intOrNull(l.prefs);
  /* Held to the mask's own size: a fixed 127 here cut off the eighth bit
     (Quick end off, 128), and what was left read as the seven others all
     on. */
  if (prefs != null) out.prefs = prefs & PREF_MASK_MAX;
  /* A fingerprint of the target, so a text looked up later can be
     checked against the one that was actually typed. Not the text. */
  put("th", str(l.textHash, 60));
  return out;
}

function str(v, max) {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  return s ? s.slice(0, max) : null;
}
function numOrNull(n) {
  const v = Number(n);
  return Number.isFinite(v) ? v : null;
}
/* Four decimals. The point of keeping these at all is that rounding
   twice makes two views of one run disagree -- round1(71.46) is 71.5,
   which rounds up to 72 where the card said 71 -- and four decimals is
   far below the width of that mistake while keeping the record
   readable and about 50 bytes a session smaller than a raw double. */
function num4(n) {
  if (n === null || n === undefined) return null;
  const v = Number(n);
  return Number.isFinite(v) ? Math.round(v * 1e4) / 1e4 : null;
}
function intOrNull(n) {
  if (n === undefined || n === null || n === "") return null;
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? v : null;
}

/* One run into its track, and what the results card says about it:
   { track, layout, input, script, lang, fed, skipped, pending,
   provisional, xp, change, level, levelBefore, wpmBefore, langChanged,
   band, wpm, reason }. `wpmBefore` is the effective speed before the run,
   read as `levelBefore` is (release 346: the card's level bar slides from
   it). `change` is null for a first reading. Mutates `p.skill`,
   and marks the entry with its alphabet when that is not the Latin one;
   called inside the recorder's save.

   Every run feeds a track, whatever list or text it was typed from
   (notes/xp-all-lists.md): the layout's own for Latin letters, code,
   digits and signs, and one beside it for a run in Cyrillic or Greek.
   The reference it is read against is the language typed most on the
   track; `result.skillList` names the word list a run drew from, and a
   run that drew from none (a book, a quote, a lesson) leaves it be. */
function skillStep(p, entry, result, now) {
  const script = textScript(result.skillPresses);
  const tid = trackId(entry.layout, result.touch ? "touch" : "keyboard", script);
  const { layout, input } = parseTrackId(tid);
  if (Object.hasOwn(SCRIPTS, script)) entry.scr = script;
  p.skill = p.skill && typeof p.skill === "object" ? cleanSkill(p.skill) : emptySkill();
  const before = p.skill.tracks[tid] || null;
  const run = {
    keys: result.skillPresses, seconds: (Number(result.ms) || 0) / 1000, at: now.getTime(),
    cons: result.consistency == null ? null : Number(result.consistency), lang: "skillList" in result ? result.skillList : result.lang, script,
    suspect: !!result.suspect, failed: result.failed, rule: result.rule, mods: result.mods,
  };
  const base = { track: tid, layout, input, script, fed: false, skipped: null, provisional: !(before && before.cur), xp: before && before.cur ? before.cur.x : null, change: null, level: before && before.cur ? before.cur.l : 0, levelBefore: before && before.cur ? before.cur.l : 0, wpmBefore: before && before.cur ? before.cur.w : null, langChanged: false, band: null, wpm: before && before.cur ? before.cur.w : null, reason: "" };
  /* A run recorded without its keys (a shared run typed again, from a
     page that does not collect them) is said as what it is when it
     would not have counted anyway, and otherwise as nothing at all. */
  if (!Array.isArray(run.keys)) return { ...base, skipped: skipReason({ ...run, seconds: Infinity, keys: new Array(20) }) || "none" };
  const fed = feedRun(before || newTrack(), run);
  if (!fed.used) return { ...base, skipped: fed.reason };
  let t = fed.track;
  const lang = trackLang(tid, t);
  const ref = referenceFor(lang);
  /* No reference yet (the practice page loads it before a run is
     recorded; offline on a first visit it may not have it): the table
     is fed, and the reading waits for the next run. */
  const out = { ...base, fed: true, pending: !ref, lang };
  if (ref) {
    const cellFor = (c) => keyCellFor(c, layout);
    /* The change is what this run did: the table before it and after it
       read by the same rule against the same reference, so a run never
       shows a gain or a loss that only a change of rule or of language
       made. When the language a track is read in changes (another list
       is now typed most on it), the level before is read in the new one
       too, and the card says so. */
    const langChanged = !!(before && before.cur && trackLang(tid, before) !== lang);
    let xpBefore = base.xp, levelBefore = base.levelBefore, wpmBefore = base.wpmBefore;
    if (before && before.cur) {
      const rb = reading(before, ref, undefined, { prevLevel: langChanged ? 0 : base.levelBefore });
      if (!rb.provisional) { xpBefore = rb.xp; if (langChanged) { levelBefore = rb.level; wpmBefore = curOf(rb, before.at).w; } }
    }
    const r = reading(t, ref, undefined, { prevLevel: levelBefore });
    /* No level yet: about how many more runs of 30 seconds, at the pace
       of this one, bring the presses it needs. */
    if (r.provisional) out.runsLeft = Math.max(1, Math.ceil((PARAMS.PROVISIONAL_KEYS - r.speed.keys) / Math.max(20, (Number(result.raw) || 0) * 2.5)));
    if (!r.provisional) {
      t = { ...t, cur: curOf(r, t.at) };
      const report = before ? runReport(before, run.keys, cellFor) : null;
      const change = xpBefore == null ? null : t.cur.x - xpBefore;
      Object.assign(out, {
        provisional: false, xp: t.cur.x, change, level: t.cur.l, levelBefore, wpmBefore, langChanged, band: levelBand(t.cur.l), wpm: t.cur.w, parts: t.cur.p,
        reason: change ? reasonLine(report, change > 0) : "",
      });
      p.skill.peak = Math.max(Number(p.skill.peak) || 0, t.cur.l);
      /* The kept rank (engine/rank.js): this run is a qualifying run,
         at the level its reading shows. */
      p.skill.kept = keptStep(p.skill.kept, t.cur.l);
      const day = localDayIso(now);
      p.skill.days[day] = { ...(p.skill.days[day] || {}), [tid]: [t.cur.x, t.cur.w, t.cur.l, t.cur.at, regions(t, ref, cellFor)] };
    }
  }
  p.skill.tracks[tid] = t;
  capSkill(p.skill);
  return out;
}

/* `link` is optional and additive: every caller that does not pass it
   keeps exactly the record it had before, minus the `link` key. */
/* `opts.before`: what the profile proved before the run's own records
   were written (engine/achievements.js, passing). The practice page
   reads it first, since it writes a book's paragraphs, a piece typed to
   its end, and the bests of an endurance run or a mode on More modes
   before it calls this; with none given, it is read here.
   `opts.profileId`: the profile the run was begun in, which it is saved
   to whichever profile is active by the end; `opts.modelOwner`: the
   profile the key model in memory was built from, which alone receives
   it (release 245).
   `opts.at` and `opts.id`: when the run ended and its id, for a run kept
   after its moment (a line of the welcome whose page was closed first,
   pages/welcome-keep.js): it counts on its own day. `opts.offer`: false
   where a finished run must not raise the offer to install (pwa.js). */
/* A best keeps the characters and time of the run that set it, as the
   run's own record does (release 241), so Stats, the card and Personal
   bests all show its exact speed, rounded once (release 257). A run
   without them leaves the record as it was, its tenth alone. */
function withChars(rec, entry) {
  for (const k of ["nc", "rk", "ms"]) if (entry[k] != null && Number.isFinite(Number(entry[k]))) rec[k] = entry[k];
  return rec;
}

export function recordSession(result, modelSerialized, link, opts = {}) {
  /* A failed run (difficulty, or a minimum it fell under) is not a
     session. It is not listed, sets no best, earns no achievement,
     feeds no streak and does not persist the adaptive model it was
     typed against. The practice page does not call this for one; the
     guard is here so no other caller can record one by accident. */
  if (result && result.failed) return { meta: {}, id: null, profile: null };
  /* `opts.id` and `opts.at`: a run that was kept until it could be recorded
     (engine/held-runs.js) has its number already, and counts on the day and at
     the time it was typed. */
  const id = opts.id || newRunId(), asked = opts.at ? new Date(opts.at) : null, late = !!asked && asked < new Date(), now = late ? asked : new Date();
  const entry = {
    id,
    at: now.toISOString(),
    mode: result.mode,
    duration: result.duration,
    /* The speeds to two decimals (release 346: the card shows 82.16, and
       the record kept 82.2, which a picture of the run then read as
       82.20); accuracy and consistency to one. A run saved before keeps
       its tenth. */
    wpm: round2(result.wpm),
    raw: round2(result.raw),
    acc: round1(result.accuracy),
    /* null for a run with fewer than two finished words (release 241). */
    cons: result.consistency == null ? null : round1(result.consistency),
    chars: result.chars,
    correctChars: result.correctChars,
    errors: result.errors,
    lang: result.lang || null,
    layout: result.layout || null,
    suspect: !!result.suspect,
    /* How long the run actually took. `duration` above is the setting
       (30 for a 30-second test, nothing for a words run); this is the
       elapsed time, which is what a share link reports and what the
       sessions list already tried to read. */
    ms: numOrNull(result.ms),
  };
  /* The net and raw characters behind the speeds (release 241), so
     history works out every unit from them and the time, as the card
     does, where the tenth kept in `wpm` would put cpm or wph one off.
     Kept only when they give back the run's own speeds; a run from
     before keeps the tenth alone (util/speed-unit.js runWpm). */
  const chars5 = (w) => (entry.ms > 0 && Number.isFinite(Number(w)) ? Math.round(Number(w) * entry.ms / 12000) : null);
  const fits = (n, w) => n != null && n >= 0 && Math.abs((n / 5) / (entry.ms / 60000) - Number(w)) < 0.001;
  /* From the run's exact speeds where the practice page kept them
     beside the tenths (_wpmExact, _rawExact): the tenth itself seldom
     gives back a whole count of characters, so before release 257 a
     run typed on the practice page kept none, and history showed its
     tenth where the card showed the exact speed. */
  const exW = Number.isFinite(result._wpmExact) ? result._wpmExact : result.wpm;
  const exR = Number.isFinite(result._rawExact) ? result._rawExact : result.raw;
  const nc = chars5(exW), rk = chars5(exR);
  if (fits(nc, exW)) entry.nc = nc;
  if (fits(rk, exR)) entry.rk = rk;
  /* Typed on a touch screen: the run belongs to that track of the
     layout's level (engine/skill.js), not to the keyboard's. Only when
     it was, so a keyboard run's record is the one it always was. */
  if (result.touch) entry.tch = 1;
  /* The tags chosen before the test (preferences.runTags; the owner,
     December 13, 2026), on the run from the start, stamped as a tag put
     on from the card is (personal.js setSessionTags). */
  {
    const tags = cleanTags(result.tags);
    if (tags.length) { entry.tags = tags; entry.tagsAt = entry.at; }
  }
  /* How long the text was, for the modes whose length is the text
     itself: "w:50" for fifty words, "q:long" for a long quote (the
     quotes page's own three lengths). The history table could not say
     either before, because only a share link carried the word count. */
  const len = lengthTag(result) || dialogueTag(result) || dictionaryTag(result);
  if (len) entry.len = len;
  /* An endurance run's splits (pages/endurance-run.js; release 25):
     each minute's speed and accuracy, [[wpm, acc], ...]. Past 240
     minutes, 5 or 15 minutes to a split (release 33), and `en.spm`
     says how many (engine/endurance-analysis.js, packSplits). */
  if (Array.isArray(result.splits) && result.splits.length) {
    const packed = packSplits(result.splits, { partial: !!result.splitsPartial });
    entry.sp = packed.sp;
    if (packed.spm > 1) entry.en = { spm: packed.spm };
    /* The last split holds less than its minutes (release 242): the
       run ended part way through it, so the best stretches of Stats'
       Endurance leave it out (endurance-analysis.js, speedByLength). */
    if (packed.partial) entry.en = { ...(entry.en || {}), pl: 1 };
  }
  /* What the run's page reads again (release 33, E6): the keys that
     tired first, [[key, early ms, late ms]], the minutes at each end
     they were read over, and the breaks and their time. Optional: a run
     recorded before has none, its page shows the rest from `sp`, and an
     older copy of the site carries it through sync untouched. */
  const er = result.enduranceRun;
  if (entry.sp && er && typeof er === "object") {
    const whole = (n) => Math.max(0, Math.round(Number(n) || 0));
    const en = entry.en || {};
    const tk = keptKeys(er);
    if (tk.length) { en.tk = tk.map((k) => [k[0], whole(k[1]), whole(k[2])]); en.tw = Math.min(10, whole(er.tw)); }
    if (whole(er.b)) { en.b = whole(er.b); en.bm = whole(er.bm); }
    if (Object.keys(en).length) entry.en = en;
  }
  /* A dictation (pages/dictation-run.js; release 26): "s" read a
     sentence at a time, "w" a few words or one word at a time (one
     word, release 227, is a dictation of words too). */
  if (result.dictation) entry.dict = result.dictation === "words" || result.dictation === "word" ? "w" : "s";
  /* Character counts as the text stood at the end: correct,
     incorrect, extra, missed, in that order (engine/metrics.js
     charStats). Four small integers in an array rather than four
     named fields, because a session record is uploaded whole by sync
     and every byte of it is paid for a thousand times over. A record
     written before this existed has no `cs`, and the history table
     shows a dash for it. */
  const cs = result.charStats;
  if (cs && typeof cs === "object") {
    const four = [cs.correct, cs.incorrect, cs.extra, cs.missed].map((n) => Math.max(0, Math.round(Number(n) || 0)));
    if (four.some((n) => n > 0)) entry.cs = four;
  }
  /* How many characters of a long text were skipped without typing
     (Skip sentence, Skip paragraph), when any were: they are in no
     count above. */
  /* The kinds of error (engine/error-kinds.js; release 30): the keys
     and wrong keys in each half of the run, on every run read at its
     end; the seven counts when there was a wrong key; and up to eight
     of the mistakes, as characters, never words. Optional, like `cs`:
     a run recorded before these existed has none, an older copy of the
     site carries them through sync untouched, and Stats counts kinds
     only from the runs that have them. */
  const kinds = result.errorKinds;
  if (kinds && typeof kinds === "object" && Array.isArray(kinds.eh) && kinds.eh.length === 4) {
    const whole = (n) => Math.max(0, Math.round(Number(n) || 0));
    entry.eh = kinds.eh.map(whole);
    /* The speed of each quarter of the run, wpm (release 498): four whole
       numbers, left out where the run was too short for them. An older
       run has none, and every reader takes that as not known. */
    if (Array.isArray(kinds.q4) && kinds.q4.length === 4) entry.q4 = kinds.q4.map((n) => Math.min(500, whole(n)));
    /* What the fixed mistakes cost (S2): ms to notice, ms to fix, wpm lost. */
    if (Array.isArray(kinds.mc) && kinds.mc.length === 3) entry.mc = [Math.min(36e5, whole(kinds.mc[0])), Math.min(36e5, whole(kinds.mc[1])), Math.min(500, Math.max(0, Math.round((Number(kinds.mc[2]) || 0) * 10) / 10))];
    if (Array.isArray(kinds.ek) && kinds.ek.length === 7) entry.ek = kinds.ek.map(whole);
    if (Array.isArray(kinds.ex) && kinds.ex.length) entry.ex = kinds.ex.slice(0, 8).map((x) => [Math.min(5, whole(x[0])), String(x[1] || "").slice(0, 2), String(x[2] || "").slice(0, 2)]);
  }
  const sk = result.skipped && Number(result.skipped.chars);
  if (sk > 0) entry.sk = Math.round(sk);
  if (link) entry.link = linkRecord(result, link);
  /* The rest of the setup (engine/test-rules.js): the rule level, one
     word, on every run, since every run is typed under some rules; and
     the extras, "p", "n" or "pn", and "b" after them for British
     spelling, on a timed or word run that had any, the only two that
     draw from the word list with them. The list and
     the layout are above. A run recorded before these existed has no
     `rule`, and the stats page says its setup was not kept. */
  if (RULE_WORDS.includes(result.rule)) entry.rule = result.rule;
  /* A slip spoiled only its own word (engine/word-line.js). Written on
     such a run alone, since the keys that would say so are not kept with
     every run and it cannot be worked out later. A run without it was
     read one place at a time. */
  if (linesUp(result.keylog)) entry.lu = 1;
  if ((entry.mode === "time" || entry.mode === "words") && /^p?n?b?$/.test(result.extras || "") && result.extras) entry.extras = result.extras;
  /* The test modifiers the run was typed under, as their code
     (engine/modifiers.js, encodeMods): "backward.mirror". Only when
     there were any, so a plain run's record is the one it always was.
     It labels the run in history and keeps it from every best and
     every speed achievement (achievements.js, fairSpeed). */
  if (typeof result.mods === "string" && /^[A-Za-z0-9._-]{1,400}$/.test(result.mods)) entry.mods = result.mods;
  /* Why this run sets no personal best, when it sets none
     (engine/test-rules.js): ended early, paused, idle at the end, a
     repeat, shorter than the floor, from a link, ranked, typed with
     modifiers, or practice.
     Kept on the run for a timed, word or quote run only: every other
     mode is practice by its name, and a session record is uploaded
     whole by sync, so the word it would carry is left off. */
  const noBest = noBestReason(result);
  if (noBest && TEST_MODES.has(entry.mode)) entry.noBest = noBest;
  /* Which word practice this was (release 497): practice on the words just
     missed, on slow words, on keys mixed up, or a lesson's review. All four
     run as a word test typed as practice, and without this the record
     could not tell them apart, so any of them ticked a step of the Coach's
     plan that asked for one. One word from a fixed list; a run from before
     this has none. */
  if (entry.mode === "words" && PRACTICE_KINDS.includes(result.practiceKind)) entry.pk = result.practiceKind;
  /* A whole text typed to its end (a quote, an idiom, a poem), so the
     run counts toward a mission however short (engine/missions.js,
     countsForMissions; release 206). */
  if (!result.stopped && WHOLE_TEXT_MODES.has(entry.mode)) entry.end = 1;
  /* Which picture story, or which unit of a subject, by its id, so
     History can name it (stats/history.js). */
  if ((entry.mode === "story" || entry.mode === "subject") && /^[a-z0-9-]{1,60}$/.test(String(result.storyId || ""))) entry.st = result.storyId;
  /* A ranked run's board, "daily", "weekly", "year", "time-60" (release
     235): the Ranked runs page shows your best run of the period on the
     board's card. Only a run typed to its end, the kind a board takes. */
  if (result.context === "ranked" && !result.stopped && !result.suspect && typeof result.rankedBoard === "string" && /^[a-z0-9-]{1,80}$/.test(result.rankedBoard)) entry.rb = result.rankedBoard;
  /* A live race or a duel (release 538): "live" or "duel", and "race"
     for a race one person ran with no other in it, so Stats
     shows races and duels as kinds of their own. Only on a run of the
     ranked context, which is the only kind a race or a duel is. */
  /* A ranked run that was not counted earns nothing (engine/paid.js). */
  if (result.context === "ranked" && result.uncounted) entry.un = 1;
  if (result.context === "ranked" && (result.vs === "live" || result.vs === "duel" || result.vs === "race")) entry.vs = result.vs;

  /* The time a run adds to the totals (release 311): its active time,
     by the site's one measure (engine/active-time.js: a gap between keys
     counts one second at most, a pause nothing), which the page works
     out from the run's keystroke log. A caller that has none (an older
     page) adds the run's whole length, as before. Its speed is still
     worked out from its whole length (`ms`), as the card shows it. */
  const typedMs = Number.isFinite(Number(result.activeMs)) && result.activeMs !== null ? Math.max(0, Math.round(Number(result.activeMs))) : (Number(result.ms) || 0);
  if (typedMs !== (Number(result.ms) || 0)) entry.am = typedMs;

  const meta = { newBest: false, bestKey: null, prevBest: null, noBest, quoteBestKey: null, quoteBest: null, newQuoteBest: false, achievementsEarned: [], achievementsQuiet: [], xp: null };

  const profile = updateActive((p) => {
    /* What the profile proved before this run: those achievements were
       earned by the history, and are added quietly below. */
    let before = null;
    if (!entry.suspect) {
      if (opts && opts.before instanceof Set) before = opts.before;
      else { try { before = achievementsPassing(p); } catch { before = null; } }
    }
    /* The runs kept from before the totals per work existed are
       counted toward them once, before this run joins them
       (engine/work-stats.js). */
    ensureWorks(p);
    /* The same for the texts of your own (engine/text-stats.js). */
    ensureTextStats(p);
    /* The zen bests (release 520; engine/zen-bests.js), taken once from
       the zen runs kept, before this run joins them, so this run alone
       can be the one that sets a new one. */
    ensureZenBests(p);
    p.sessions = p.sessions || [];
    /* Newest first; a run that was kept for a while goes to its own place. */
    const place = late ? p.sessions.findIndex((x) => !(x && x.at > entry.at)) : 0;
    p.sessions.splice(place < 0 ? p.sessions.length : place, 0, entry);
    if (p.sessions.length > SESSIONS_CAP) p.sessions.length = SESSIONS_CAP;

    p.lifetime = p.lifetime || { sessions: 0, chars: 0, correctChars: 0, totalMs: 0, bestTestWpm: 0, bestTestAcc: 0, streakDays: 0, lastDay: null };
    /* A flagged run (over FLAG_WPM, engine/limits.js) stays in the
       history, marked, and is left out of the lifetime totals: runs,
       characters, time and runs finished, and so out of Stats' totals
       and the achievements that read them (the owner, November 22,
       2026). */
    if (!entry.suspect) {
      p.lifetime.sessions += 1;
      p.lifetime.chars += entry.chars;
      p.lifetime.correctChars += entry.correctChars;
      p.lifetime.totalMs += typedMs;
      /* The runs too short to count toward the achievements of runs
         (engine/run-counts.js), from release 206 on. */
      if (!countsForMissions(entry)) p.lifetime.shortRuns = (Number(p.lifetime.shortRuns) || 0) + 1;
      if (!result.stopped) noteRun("runsFinished");
    }
    takePendingRuns(p.lifetime);

    /* Personal bests, one per setup (engine/test-rules.js, testKey).
       Only a test that counts sets one: never practice, an early end,
       a pause, an idle end, a repeat, a run from a link or a run under
       the floor, and never a flagged run. A faster run replaces the
       record; a tie stays with the earlier run, as sync/merge.js has
       it. The lifetime best is the fastest counted test of any setup,
       and the best accuracy of one (a flagged run sets neither, as it
       sets nothing else), under names of their own: the old
       bestWpm and bestAccuracy, which any run could set and the old
       mode bests beside them, were removed for everyone in schema 7
       (storage.js) and are not read here or anywhere. */
    p.testBests = p.testBests && typeof p.testBests === "object" ? p.testBests : {};
    if (!entry.suspect && !noBest) {
      const key = testKey(setupOfRun(entry));
      if (key) {
        const cur = p.testBests[key];
        meta.bestKey = key;
        /* The old best's exact speed where it keeps its characters
           (release 257), else its tenth: the card's "up 2.47 on 68.00"
           and "Your best here" show the same figure Stats shows. */
        meta.prevBest = cur && Number.isFinite(Number(cur.wpm)) ? runWpm(cur) : null;
        entry.pb = 0;
        /* Decided on the exact speeds the card shows, so a run that
           reads faster than the best is the best (release 257). */
        if (!cur || runWpm(entry) > runWpm(cur)) {
          p.testBests[key] = withChars({ wpm: entry.wpm, acc: entry.acc, raw: entry.raw, cons: entry.cons, at: entry.at, id: entry.id }, entry);
          meta.newBest = true;
          /* The run says so itself (release 242): 2 for the first best
             of its setup, 1 for one that beat an earlier best, and 0 (set
             above) for a test that could have set one and did not.
             Stats' timeline of records and Progress's rings read it, so
             a best is told right once the runs before it are no longer
             kept (stats/now-view.js, recordBests). */
          entry.pb = cur ? 1 : 2;
        }
      }
      /* The fastest of any kind before this run, and how many kinds have a
         best: how large the show for a new one is (fx/best-show.js). */
      meta.prevTop = Number(p.lifetime.bestTestWpm) || 0;
      meta.kinds = new Set(Object.keys(p.testBests).filter((k) => parseTestKey(k)).map((k) => k.split("|")[0])).size;
      if (entry.wpm > (Number(p.lifetime.bestTestWpm) || 0)) p.lifetime.bestTestWpm = entry.wpm;
      if (entry.acc > (Number(p.lifetime.bestTestAcc) || 0)) p.lifetime.bestTestAcc = entry.acc;
    }
    /* Zen's own bests (release 520): kept apart from the personal bests,
       which zen, being practice, never sets. A flagged run sets none
       (engine/zen-bests.js, isZenRun). */
    if (entry.mode === "zen") meta.zenBests = applyZenRun(p.zenBests, entry);
    /* The quote's own best (test-rules.js, quoteBestKey): a counted
       quote test, or a Repeat of one, which sets no length best but
       may beat its own quote. `quoteId` comes from the page that knew
       which of the site's quotes this was; the record keeps the
       quote's opening words and author to name it by. */
    /* The text of the year (engine/periodic.js): the year's best run of
       it, by the same rule as a quote's own best. */
    if (countsForQuoteBest(entry, noBest) && result.quoteId && /^\d{4}$/.test(String(result.yearText || ""))) {
      const y = String(result.yearText);
      p.yearText = p.yearText && typeof p.yearText === "object" ? p.yearText : {};
      const cur = p.yearText[y];
      if (!cur || runWpm(entry) > runWpm(cur)) {
        p.yearText[y] = withChars({ id: String(result.quoteId), wpm: entry.wpm, acc: entry.acc, at: entry.at }, entry);
        meta.newYearTextBest = true;
      }
    }
    if (countsForQuoteBest(entry, noBest) && result.quoteId) {
      const qkey = quoteBestKey({ id: String(result.quoteId), rule: entry.rule, layout: entry.layout });
      if (qkey) {
        const cur = p.testBests[qkey];
        meta.quoteBestKey = qkey;
        if (!cur || runWpm(entry) > runWpm(cur)) {
          const rec = withChars({ wpm: entry.wpm, acc: entry.acc, raw: entry.raw, cons: entry.cons, at: entry.at, id: entry.id, t: quoteOpening(result.target) }, entry);
          if (typeof result.quoteBy === "string" && result.quoteBy.trim()) rec.by = result.quoteBy.trim().slice(0, 80);
          p.testBests[qkey] = rec;
          meta.newQuoteBest = true;
          meta.quoteBest = runWpm(entry);
        } else {
          meta.quoteBest = runWpm(cur) || null;
        }
      }
    }

    /* The `pb` badge on a share card, decided here because this is
       where a best is decided. It has to be written INSIDE this
       callback: updateActive persists when the callback returns, so an
       entry mutated afterwards is only mutated in memory. One badge
       now, "New personal best", which share/result-link.js writes as
       2; a run stored before with 1 keeps it. */
    if (entry.link && meta.newBest) entry.link.pb = 2;

    /* Skill: XP and level (engine/skill.js). The run's keystrokes feed
       the table of its track (layout and kind of input) inside this
       same save, so a run the browser has no room for changes nothing
       and the card is never told about XP that was not kept. A flagged,
       failed, assisted or modified run, or one typed through an input
       method, feeds nothing (the owner's decisions of 7 November). */
    meta.xp = skillStep(p, entry, result, now);

    /* A suspect run (over FLAG_WPM, engine/limits.js) is listed, flagged, and counts toward
       nothing (owner's decision, 15 October): no XP, as above, and no
       day of activity, so no streak, since the streak is worked out from
       the days with runs in them (here, and in sync/merge.js). */
    const today = localDayIso(now);
    if (!entry.suspect) {
      // Daily bucket
      p.daily = p.daily || {};
      const day = p.daily[today] || { sessions: 0, timeMs: 0, chars: 0 };
      day.sessions++;
      day.timeMs += typedMs;
      day.chars += entry.chars;
      /* The day's speed and accuracy as sums (release 242): the runs'
         speeds added up, their accuracies added up, both in tenths so
         the sums stay whole numbers through sync, and how many runs that
         is, for a run Stats averages (a run that typed something, with a
         speed and an accuracy). Stats' summary and Progress read a day's
         average from these once its runs are no longer kept
         (stats/kept-range.js). Only on a day with such a run. */
      if (!isLine(entry) && entry.chars > 0 && Number.isFinite(Number(entry.wpm)) && Number.isFinite(Number(entry.acc))) {
        day.ws = (Number(day.ws) || 0) + Math.round(Number(entry.wpm) * 10);
        day.as = (Number(day.as) || 0) + Math.round(Number(entry.acc) * 10);
        day.wn = (Number(day.wn) || 0) + 1;
      }
      /* A ranked run, a duel or a race (the page's context "ranked",
         as noBest has it), counted for the ranked missions
         (engine/missions.js, release 206). Only when there is one, so a
         day without has no such field. */
      if (result.context === "ranked" && countsForMissions(entry)) day.ranked = (Number(day.ranked) || 0) + 1;
      /* A run too short to count toward a mission or an achievement
         (engine/run-counts.js: under 15 seconds and ten words, and no
         whole text), so a count of runs is the runs less these, past
         the runs a profile keeps. Only when there is one. */
      if (!countsForMissions(entry)) day.short = (Number(day.short) || 0) + 1;
      /* The day's tallies (engine/run-counts.js, release 243): a run
         that set a best, and the runs of the kinds an achievement
         counts, so neither depends on the runs a profile keeps. */
      tallyRun(day, entry, meta.newBest || meta.newQuoteBest);
      p.daily[today] = day;

      // Streak
      const yest = isoOffset(today, -1);
      /* A last day later than today is a run typed in a time zone ahead
         of this one, before flying west: it is today, already counted,
         and stays the last day (release 242). */
      if (p.lifetime.lastDay && p.lifetime.lastDay >= today) {
        /* already counted today */
      } else if (p.lifetime.lastDay === yest) {
        p.lifetime.streakDays = (p.lifetime.streakDays || 0) + 1;
        p.lifetime.lastDay = today;
      } else {
        p.lifetime.streakDays = 1;
        p.lifetime.lastDay = today;
      }
    }

    /* The work it was typed from (engine/work-stats.js): its runs, time,
       speed and accuracy, kept as sums that outlast the runs kept. The
       runs kept from before these totals were counted once, above. */
    addWorkRun(p, entry, link, now);
    /* And toward its text, when it was typed from a text of your own
       (engine/text-stats.js; these totals stay on this device). */
    addTextRun(p, entry, link, now);

    /* The model in memory was built before this run, possibly long
       before. If "Reset adaptive model" has happened since -- in
       another tab, or on another device and synced in -- what is in
       memory is the data that was reset, and writing it back would
       undo the reset. The run itself is still recorded. */
    const modelIsCurrent = !modelSerialized || !("epoch" in modelSerialized)
      || (modelSerialized.epoch || null) === (p.modelEpoch || null);
    /* A model built from another profile (the page was opened in one
       profile and the run saved to another, release 245) is not this
       profile's to write. */
    const modelIsOurs = !opts.modelOwner || opts.modelOwner === p.id;
    if (modelSerialized && modelIsCurrent && modelIsOurs) {
      /* Only the keys this page typed since it last saved are written
         (release 245): what another tab, or a sync, stored for the other
         keys meanwhile stays. A model the page never registered
         (noteModelLoaded) is written whole, as before. */
      p.perKey = modelChanges(p.perKey, modelSerialized.perKey);
      p.perBigram = modelChanges(p.perBigram, modelSerialized.perBigram);
      if (modelSerialized.perTrigram) p.perTrigram = capTrigrams(modelChanges(p.perTrigram, modelSerialized.perTrigram));
      if (modelSerialized.additive) {
        /* Sums, so ADD what this run counted to what is stored now
           rather than replace it: see serializeForSave() in adaptive.js. */
        p.perFinger = addCounts(p.perFinger, modelSerialized.additive.perFinger);
        p.perCharDetail = addCounts(p.perCharDetail, modelSerialized.additive.perCharDetail);
        /* What you type instead (release 256; engine/typed-instead.js):
           the keys this run typed in each key's place, from its log, added
           and trimmed. Part of the key model, so only when the model is
           this profile's and current. */
        const tx = result.errorKinds && Array.isArray(result.errorKinds.tx) ? result.errorKinds.tx : null;
        if (tx && tx.length) {
          p.typedInstead = addTyped(p.typedInstead, tx);
          /* And the day each of those slips was last made (release 272),
             so an old slip fades (engine/confusions.js). */
          p.typedInsteadDay = addDays(p.typedInsteadDay, tx, dayNumber(Date.parse(entry.at) || Date.now()), p.typedInstead);
        }
      } else {
        if (modelSerialized.perFinger) p.perFinger = modelSerialized.perFinger;
        if (modelSerialized.perCharDetail) p.perCharDetail = modelSerialized.perCharDetail;
      }
      // When this device last recorded keystrokes. Sync uses it to
      // decide which device's model is the fresher one.
      p.modelAt = late && p.modelAt > entry.at ? p.modelAt : entry.at;
    }

    // Per-word miss tracking. Prefer the engine's erroredCursors set
    // (positions where ANY wrong key landed during the session, even
    // if backspaced + corrected) since it survives retypes that the
    // typed[]-vs-target diff would miss. Falls back to the diff for
    // older code paths that don't pass erroredCursors.
    /* Mental math's text is its answers, and Number pad's its figures,
       numbers and not words, so nothing missed there goes to the missed
       words. */
    /* A text typed once from a file (release 12) is not kept, so no word of
       it is kept either: not as a missed word, and not as a slow one. */
    const typedOnce = !!(link && link.once);
    if (result.target != null && result.mode !== "math" && result.mode !== "numpad" && !typedOnce) {
      const missed = Array.isArray(result.erroredCursors) && result.erroredCursors.length
        ? collectMissedWordsFromCursors(result.target, result.erroredCursors)
        : (Array.isArray(result.typed)
            ? collectMissedWords(result.target, result.typed, result.endCursor || 0)
            : []);
      if (missed.length) {
        p.missedWords = p.missedWords || {};
        const now = Date.now();
        /* A word missed in a text of the person's own is a word of that
           text. It is remembered here, for practice, and marked so that
           sync never uploads it (sync/merge.js, toBlob): the promise
           that an imported text stays on the device covers its words.

           "Own" is decided the way sharing and analytics decide it
           (share/result-link.js isOwnText): custom mode, or a custom
           book read by chapter. Checking only for a custom-text id, as
           this did, missed the chapter reader (?book=custom:<id>) and
           the bare ?mode=custom the share page's Try it opens, and
           those words went into the sync blob. The caller may also say
           so outright with `own`.

           Missed later in a public text, the same word is public
           evidence and the mark comes off -- but not in the "my missed
           words" drill, whose words come from this very list: a word
           drawn from it is no more public for being typed again. */
        const own = !!(link && (link.own || link.customId || link.mode === "custom" || isCustomBookSlug(link.bookSlug)));
        const fromMissedList = !!(link && link.language === "missed");
        for (const word of missed) {
          // `since`: when this count started. A clear made on another device
          // after that drops the count when the two are merged (sync/merge.js).
          const cur = p.missedWords[word] || { n: 0, last: 0, since: now };
          cur.n += 1;
          cur.last = now;
          /* A new miss starts the clean typings again (release 247). */
          delete cur.k;
          if (own) cur.c = 1; else if (!fromMissedList) delete cur.c;
          p.missedWords[word] = cur;
        }
        // Cap at the top 500 most-missed (by recency-weighted count) so
        // the map doesn't grow unbounded across thousands of sessions.
        const entries = Object.entries(p.missedWords);
        if (entries.length > MISSED_WORDS_CAP) {
          entries.sort((a, b) => weightedMissScore(b[1], now) - weightedMissScore(a[1], now));
          p.missedWords = Object.fromEntries(entries.slice(0, MISSED_WORDS_CAP));
        }
      }
      /* A missed word typed cleanly three times leaves the list (release
         247): it is no longer hard. Each run that types it through with no
         wrong key counts one (`k`); a miss starts the count again. A word
         that leaves is kept in missedRetired with the time, so a device
         that still has it drops it when the two merge (sync/merge.js). */
      if (p.missedWords && Object.keys(p.missedWords).length) {
        const now = Date.now();
        for (const word of cleanWordsOf(result.target, result.erroredCursors, result.endCursor || 0)) {
          const cur = p.missedWords[word];
          if (!cur || missed.includes(word)) continue;
          cur.k = (Number(cur.k) || 0) + 1;
          if (cur.k >= MISSED_CLEAN_TO_RETIRE) {
            const own = !!cur.c;
            delete p.missedWords[word];
            /* A word of one's own text never goes on the wire, so it leaves
               no mark either (the promise of sync/merge.js, toBlob). */
            if (!own) {
              p.missedRetired = p.missedRetired && typeof p.missedRetired === "object" ? p.missedRetired : {};
              p.missedRetired[word] = now;
            }
          }
        }
        const gone = Object.entries(p.missedRetired || {});
        if (gone.length > MISSED_WORDS_CAP) p.missedRetired = Object.fromEntries(gone.sort((a, b) => b[1] - a[1]).slice(0, MISSED_WORDS_CAP));
      }
      /* The same words, for the text they are from (engine/text-stats.js,
         textMissed): Hard words on that text's page. It follows the rule
         above (a miss counts, a word typed cleanly MISSED_CLEAN_TO_RETIRE
         times leaves), and stays on this device. */
      const ownText = missesOf(link);
      if (ownText) {
        addTextMisses(p, ownText, missed, cleanWordsOf(result.target, result.erroredCursors, result.endCursor || 0), MISSED_CLEAN_TO_RETIRE, Date.now());
      }
      /* Slow words (release 256; engine/slow-words.js): the words this run
         paused before, read from its log against the run's own usual
         pause. Kept like the missed words, marked as a word of one's own
         text the same way, and a word typed quickly and cleanly three
         times leaves the list. A flagged run adds none. */
      const sw = !entry.suspect && !typedOnce && result.errorKinds && result.errorKinds.sw;
      if (sw && typeof sw === "object") {
        const own = !!(link && (link.own || link.customId || link.mode === "custom" || isCustomBookSlug(link.bookSlug)));
        const now = Date.now();
        const slow = Array.isArray(sw.slow) ? sw.slow.filter((x) => x && typeof x.word === "string" && x.word && Number(x.ratio) > 0) : [];
        if (slow.length) p.slowWords = p.slowWords && typeof p.slowWords === "object" ? p.slowWords : {};
        for (const { word, ratio } of slow) {
          const cur = p.slowWords[word] || { n: 0, s: 0, last: 0, since: now };
          cur.n += 1;
          cur.s = Math.round(((Number(cur.s) || 0) + Number(ratio)) * 10) / 10;
          cur.last = now;
          delete cur.k;
          if (own) cur.c = 1; else delete cur.c;
          p.slowWords[word] = cur;
        }
        if (p.slowWords && Object.keys(p.slowWords).length > SLOW_WORDS_CAP) {
          const entries = Object.entries(p.slowWords).sort((a, b) => (slowScore(b[1], now) - slowScore(a[1], now)) || (a[0] < b[0] ? -1 : 1));
          p.slowWords = Object.fromEntries(entries.slice(0, SLOW_WORDS_CAP));
        }
        const slowNow = new Set(slow.map((x) => x.word));
        if (p.slowWords && Array.isArray(sw.quick)) {
          for (const word of sw.quick) {
            const cur = typeof word === "string" ? p.slowWords[word] : null;
            if (!cur || slowNow.has(word)) continue;
            cur.k = (Number(cur.k) || 0) + 1;
            if (cur.k >= SLOW_CLEAN_TO_RETIRE) {
              const mine = !!cur.c;
              delete p.slowWords[word];
              if (!mine) {
                p.slowRetired = p.slowRetired && typeof p.slowRetired === "object" ? p.slowRetired : {};
                p.slowRetired[word] = now;
              }
            }
          }
          const gone = Object.entries(p.slowRetired || {});
          if (gone.length > SLOW_WORDS_CAP) p.slowRetired = Object.fromEntries(gone.sort((a, b) => b[1] - a[1]).slice(0, SLOW_WORDS_CAP));
        }
      }
    }

    // Hourly bucket — same shape as daily, keyed by local-tz
    // "YYYY-MM-DDTHH" so the contribution drill-down columns line up
    // with the user's actual clock (a 9 PM local session lands in the
    // 21:00 column, not 02:00 of the next day). Like the daily bucket,
    // it leaves a flagged run out: the day's hours should add up to the
    // day.
    if (!entry.suspect) {
      p.hourly = p.hourly || {};
      const hourKey = localHourKey(new Date(entry.at));
      const hr = p.hourly[hourKey] || { sessions: 0, timeMs: 0, chars: 0 };
      hr.sessions++;
      hr.timeMs += typedMs;
      hr.chars += entry.chars;
      if (!countsForMissions(entry)) hr.short = (Number(hr.short) || 0) + 1;
      p.hourly[hourKey] = hr;
    }

    // Lesson results — append a per-lesson trend entry when this session
    // came from a lesson. Index it for fast lookup by lessonId.
    if (result.lessonId != null) {
      const passed = lessonPassed(entry.wpm, entry.acc, result.lessonId);
      const lr = {
        lessonId: result.lessonId,
        sessionId: entry.id,
        at: entry.at,
        wpm: entry.wpm, acc: entry.acc,
        durMs: result.ms || 0,
        errors: entry.errors,
        passed,
      };
      p.lessonResults = p.lessonResults || [];
      p.lessonResults.unshift(lr);
      if (p.lessonResults.length > LESSON_RESULTS_CAP) p.lessonResults.length = LESSON_RESULTS_CAP;
      p.sessionsByLesson = p.sessionsByLesson || {};
      const ix = p.sessionsByLesson[result.lessonId] || [];
      ix.unshift(entry.id);
      if (ix.length > SESSIONS_BY_LESSON_CAP) ix.length = SESSIONS_BY_LESSON_CAP;
      p.sessionsByLesson[result.lessonId] = ix;
    }

    // Track all-time peak missed-word count so achievements that
    // require "list grew above N then dropped" can verify historical
    // state instead of just the current snapshot.
    p.missedWordsPeak = Math.max(
      p.missedWordsPeak || 0,
      Object.keys(p.missedWords || {}).length,
    );

    // Evaluate achievements after all stats are updated. Pass the
    // current session entry so context-sensitive achievements (time
    // of day, endurance, library, easter eggs, etc.) only celebrate
    // when this session is the actual qualifier -- otherwise they'd
    // fire retroactively on unrelated sessions whenever they're newly
    // added to the catalog.
    /* Never for a suspect run; and what evaluate() hands back always
       contains what the profile held before, so nothing is taken away.
       Nor for a run that earns nothing (engine/paid.js). */
    if (!entry.suspect && entry.un !== 1) {
      const ach = evaluateAchievements(p, judgedRun(entry, result), before);
      p.achievements = ach.unlocked;
      stampUnlocks(p, ach.added, now);
      meta.achievementsEarned = ach.earned;
      meta.achievementsQuiet = ach.quiet;
    }

    return p;
  }, { shrink: makeRoom, id: typeof opts.profileId === "string" && opts.profileId ? opts.profileId : undefined });

  /* The browser refused the save even after makeRoom gave up what it
     could. Nothing above happened as far as storage is concerned: no
     run, no best, no achievement. Say so, with `saved: false`, rather
     than hand back a profile and a celebration for a write that never
     landed. The caller tells the person, and files no replay under an
     id that no profile holds. */
  if (!profile) return { profile: null, meta: { newBest: false, bestKey: null, prevBest: null, noBest, quoteBestKey: null, quoteBest: null, newQuoteBest: false, achievementsEarned: [], achievementsQuiet: [], xp: null }, id: null, saved: false };

  /* In a child's place, how often each letter was hit and missed goes to
     this week's counts, which stay on this computer (key-weeks.js). */
  try {
    if (inChildRoom() && !entry.suspect && modelSerialized && modelSerialized.additive && localStorage.getItem("gt:key-weeks"))
      import("../key-weeks.js").then((m) => m.count(profile.id, modelSerialized.additive.perCharDetail)).catch(() => {});
  } catch { /* the run is kept without them */ }

  /* `id` is returned as well as stored on the entry: the caller needs
     it to file the keystroke log against this session in
     engine/replay-store.js, and digging it back out of p.sessions[0]
     would be guessing. */
  /* Announced, for whatever waits for a finished run (the install offer
     in pwa.js). Not in Node, where the gates call this directly. */
  try {
    if (typeof window !== "undefined" && typeof CustomEvent === "function") {
      /* `best` and `earned` are for the friends feed (social/feed-share.js,
         release 39): the speed of a new personal best, and the ids of
         the achievements this run earned. */
      window.dispatchEvent(new CustomEvent("gt:run-recorded", { detail: { id, mode: entry.mode, best: meta.newBest ? entry.wpm : null, earned: meta.achievementsEarned || [], offer: opts.offer !== false } }));
    }
  } catch { /* an announcement must never cost the run */ }
  return { profile, meta, id, saved: true };
}

/* Making room for a finished run (profiles.js updateActive calls this).

   Step 0 comes before the save, when the stored profiles together are
   over PROFILES_SOFT_LIMIT, and later steps come after the browser has
   refused it. Each step trims every profile in this browser to the
   step's number of runs, oldest first: 500, the cap every profile
   lived with until the history table, then 250, then 100. The run just
   recorded is at the front of the active profile's list and is never
   the one trimmed, and a profile's bests, totals, streak and
   achievements are kept whole; what goes is the oldest rows of the
   history table and their lesson-trend rows.

   Why every profile and not only the one being typed in: the quota is
   the browser's, and on a shared browser the room is usually being
   taken by profiles nobody is using today. Trimming the old runs of
   all of them a little is fairer than refusing the newest run of one.
   Returns whether anything was removed, so the caller knows whether a
   retry can help. */
function makeRoom(list, activeIndex, step) {
  const keep = SESSIONS_SHRINK_STEPS[step];
  if (!keep) return false;
  let removed = false;
  for (const p of list) {
    if (!p || typeof p !== "object") continue;
    if (Array.isArray(p.sessions) && p.sessions.length > keep) {
      /* Their totals per work are taken first, so trimming the oldest
         runs takes nothing from them (engine/work-stats.js). */
      ensureWorks(p);
      ensureTextStats(p);
      p.sessions.length = keep;
      removed = true;
    }
    if (Array.isArray(p.lessonResults) && p.lessonResults.length > keep) {
      p.lessonResults.length = keep;
      removed = true;
    }
  }
  return removed;
}

/* stored + counted, per key. The three counters add; the two times, where
   present, keep the later. Never mutates `stored`'s entries in place for
   keys that did not move. */
function addCounts(stored, counted) {
  const out = { ...(stored || {}) };
  for (const k of Object.keys(counted || {})) {
    const d = counted[k] || {}, was = out[k] || {};
    const e = { ...was, n: (was.n || 0) + (d.n || 0), errors: (was.errors || 0) + (d.errors || 0), sumMs: (was.sumMs || 0) + (d.sumMs || 0) };
    /* The timed presses and their time (release 238), where either side
       keeps them. */
    if ("t" in d || "t" in was) { e.t = (was.t || 0) + (d.t || 0); e.tMs = (was.tMs || 0) + (d.tMs || 0); }
    /* The six bands of key hesitation (release 256), where either side
       has one. */
    for (const h of HESITATION_FIELDS) if (h in d || h in was) e[h] = (was[h] || 0) + (d[h] || 0);
    if ("lastSeen" in d || "lastSeen" in was) e.lastSeen = Math.max(d.lastSeen || 0, was.lastSeen || 0) || null;
    if ("lastError" in d || "lastError" in was) e.lastError = Math.max(d.lastError || 0, was.lastError || 0) || null;
    out[k] = e;
  }
  return out;
}

/* When each achievement was first earned, as an ISO time. Kept beside
   the plain list of ids, which stays as it was for the public count and
   for sync; a date already there is never moved. Achievements earned
   before dates were kept have none. */
function stampUnlocks(p, ids, now) {
  if (!ids || !ids.length) return;
  p.achievementDates = p.achievementDates && typeof p.achievementDates === "object" ? p.achievementDates : {};
  const at = (now instanceof Date ? now : new Date()).toISOString();
  /* An id brought in by an old second name (ALIASES) takes that name's
     date, so it is not dated today for something earned long ago. */
  const aliasDate = (id) => { for (const [old, kept] of Object.entries(ACHIEVEMENT_ALIASES)) if (kept === id && p.achievementDates[old]) return p.achievementDates[old]; return null; };
  for (const id of ids) if (!p.achievementDates[id]) p.achievementDates[id] = aliasDate(id) || at;
}

/* The run as achievements judge it: the saved entry, and two things it
   does not keep, the text typed (to where the cursor stopped) and the
   presses of Backspace, read from the keystroke log. Neither is stored:
   a run carries no words (linkRecord, above). */
/* The keystroke log's marks for a Backspace and a word Backspace
   (share/codec.js, MARK_BACKSPACE and MARK_WORD_BACKSPACE), written out
   here so the recorder does not load the codec. */
const BACKSPACE_MARKS = new Set([String.fromCharCode(0x01), String.fromCharCode(0x02)]);
function judgedRun(entry, result) {
  const out = { ...entry };
  const t = typeof result.target === "string" ? result.target : Array.isArray(result.target) ? result.target.join("") : "";
  const end = Number(result.endCursor);
  out.typedText = Number.isFinite(end) && end >= 0 ? t.slice(0, end) : t;
  if (Array.isArray(result.keylog)) out.backspaces = result.keylog.reduce((n, k) => n + (Array.isArray(k) && BACKSPACE_MARKS.has(k[0]) ? 1 : 0), 0);
  return out;
}

/* Judge achievements again, after a page has written what a run earned
   outside recordSession: a challenge's best and a lesson's best are
   written after it returns, so their achievements arrived a run late
   (achievements survey, 2026-10-15). Returns what to celebrate. */
export function recheckAchievements(currentSession) {
  return settleAchievements(currentSession, null).earned;
}

/* Judge achievements for a run or a game's round saved outside
   recordSession (games/shell.js), with `before`, what the profile proved
   before it was saved (engine/achievements.js, passing). Returns
   { earned, quiet }: what this one earned, to celebrate, and what the
   history had already earned, added quietly. */
export function settleAchievements(currentSession, before) {
  let earned = [], quiet = [];
  updateActive((p) => {
    const ach = evaluateAchievements(p, currentSession || null, before || null);
    p.achievements = ach.unlocked;
    stampUnlocks(p, ach.added, new Date());
    earned = ach.earned;
    quiet = ach.quiet;
    return p;
  });
  return { earned, quiet };
}

function lengthTag(result) {
  const t = typeof result.target === "string" ? result.target : "";
  if (!t) return null;
  if (result.mode === "words") {
    const w = t.split(/\s+/).filter(Boolean).length;
    return w ? `w:${w}` : null;
  }
  if (result.mode === "quote") return `q:${quoteBucket({ text: t })}`;
  return null;
}
/* A dialogue passage is typed as paragraphs, so its length is the one
   the page worked out from them (engine/dialogue.js, dialogueBucket). */
function dialogueTag(result) {
  return result.mode === "dialogue" && /^(short|medium|long)$/.test(result.dialogueLen || "") ? `g:${result.dialogueLen}` : null;
}
/* A dictionary entry's length (release 90, engine/dictionary.js,
   dictionaryBucket), as the page worked it out from the line typed. */
function dictionaryTag(result) {
  return result.mode === "dictionary" && /^(short|medium|long)$/.test(result.dictionaryLen || "") ? `e:${result.dictionaryLen}` : null;
}

/* Keep the TRIGRAM_CAP most-sampled trigrams. Ranked by sample count
   rather than by a recency decay (which is what missedWords uses)
   because n IS the quantity the chord diagram draws -- ranking by
   anything else would trim away the very chains the chart is about.
   The tradeoff is that an established set ossifies slightly: a
   brand-new trigram at n=1 loses to a settled one at n=60. At 600
   entries against a chart that shows the busiest dozen keys, that
   never reaches the drawing. */
function capTrigrams(map) {
  const keys = Object.keys(map || {});
  if (keys.length <= TRIGRAM_CAP) return map;
  const entries = keys.map((k) => [k, map[k]]);
  entries.sort((a, b) => (b[1] && b[1].n || 0) - (a[1] && a[1].n || 0));
  return Object.fromEntries(entries.slice(0, TRIGRAM_CAP));
}

function round1(n) { return Math.round((Number(n) || 0) * 10) / 10; }
function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
function isoOffset(iso, days) {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/* Map each cursor position in `erroredCursors` to its containing
   word in `target`, returning the de-duplicated, lowercased,
   punctuation-stripped word list. This is the preferred path because
   it survives backspace+retype -- the engine logs the position of
   every wrong keystroke whether or not it was later corrected. */
/* Typed cleanly this many times, a missed word leaves the list. */
export const MISSED_CLEAN_TO_RETIRE = 3;

/* The words of a run's text typed through to their end with no wrong key
   anywhere in them, in the form the missed words keep (lowercase, the
   marks at either end gone). Each word once. */
export function cleanWordsOf(target, erroredCursors, endCursor) {
  const text = Array.isArray(target) ? target.join(" ") : String(target || "");
  const bad = new Set(Array.isArray(erroredCursors) ? erroredCursors : []);
  const limit = endCursor > 0 ? Math.min(endCursor, text.length) : 0;
  const out = new Set();
  let start = 0;
  for (let i = 0; i <= text.length; i++) {
    if (i === text.length || text[i] === " ") {
      if (i > start && i <= limit) {
        let ok = true;
        for (let j = start; j <= i && ok; j++) if (bad.has(j)) ok = false;
        const w = text.slice(start, i).replace(/^[^\p{L}\p{N}_'-]+|[^\p{L}\p{N}_'-]+$/gu, "").toLowerCase();
        if (ok && w.length >= 2) out.add(w);
      }
      start = i + 1;
    }
  }
  return [...out];
}

function collectMissedWordsFromCursors(target, erroredCursors) {
  const targetStr = Array.isArray(target) ? target.join(" ") : String(target || "");
  if (!targetStr) return [];
  const words = new Set();
  for (const pos of erroredCursors) {
    if (typeof pos !== "number" || pos < 0 || pos >= targetStr.length) continue;
    // If the error was on the space char, credit the word that just
    // ended (i.e., walk left).
    let end = pos;
    while (end < targetStr.length && targetStr[end] !== " ") end++;
    let start = pos;
    if (targetStr[start] === " ") start = pos - 1;
    while (start > 0 && targetStr[start - 1] !== " ") start--;
    if (start < 0) start = 0;
    if (start >= end) continue;
    const raw = targetStr.slice(start, end).trim();
    const cleaned = raw.replace(/^[^\p{L}\p{N}_'-]+|[^\p{L}\p{N}_'-]+$/gu, "");
    if (cleaned.length >= 2) words.add(cleaned.toLowerCase());
  }
  return Array.from(words);
}

/* Walk the target string and the parallel typed-char array. For each
   space-delimited word in the target, if the user typed at least one
   char wrong (or skipped a char), count that word as missed. Only
   considers words the user actually reached -- early Esc partial
   sessions don't get credited for words they never touched. */
function collectMissedWords(target, typed, endCursor) {
  const targetStr = Array.isArray(target) ? target.join(" ") : String(target || "");
  if (!targetStr) return [];
  const limit = endCursor > 0 ? Math.min(endCursor, targetStr.length) : targetStr.length;
  const out = [];
  let wordStart = 0;
  let wordHasError = false;
  for (let i = 0; i <= limit; i++) {
    const tch = targetStr[i];
    const yped = typed[i];
    const isBoundary = i === limit || tch === " ";
    if (isBoundary) {
      if (i > wordStart) {
        const word = targetStr.slice(wordStart, i).trim();
        // Strip trailing punctuation so "the." and "the" map together.
        const cleaned = word.replace(/^[^\p{L}\p{N}_'-]+|[^\p{L}\p{N}_'-]+$/gu, "");
        if (cleaned.length >= 2 && wordHasError) out.push(cleaned.toLowerCase());
      }
      wordStart = i + 1;
      wordHasError = false;
    } else if (i < limit && tch !== " ") {
      // Char position the user reached. If typed entry exists and is
      // marked incorrect (or the user skipped past without typing it),
      // flag the word. We treat "no typed entry" as a miss only if
      // the cursor moved past it -- which it always has by definition
      // since i < endCursor.
      if (!yped || yped === "" || (typeof yped === "string" && yped !== tch)) {
        wordHasError = true;
      }
    }
  }
  // Dedupe within the session -- repeating the same missed word in
  // one session shouldn't bump the count by 5x.
  return Array.from(new Set(out));
}

/* Recency-weighted miss score for ranking. Each miss decays at half-
   life ~2 weeks so old struggles fade out gradually as the user
   improves. Newer misses always rank above ancient ones. */
function weightedMissScore(entry, nowMs) {
  const ageMs = Math.max(0, nowMs - (entry.last || 0));
  const halfLifeMs = 14 * 24 * 60 * 60 * 1000;
  const decay = Math.pow(0.5, ageMs / halfLifeMs);
  return (entry.n || 0) * decay;
}
