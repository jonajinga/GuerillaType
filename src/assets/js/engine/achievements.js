/* Achievements catalog and evaluator. Each achievement is a pure
   predicate against a profile snapshot. evaluate() returns the IDs that
   are now unlocked but weren't before, so callers can fire celebration
   toasts. */

import { bestYearTotal, allMonthsMet } from "./periodic.js";
import { isOutsideLibrarySlug } from "./book-structure.js";
import { quoteIdsOf } from "./collection-items.js";
import { CHALLENGE_ALIASES, CHALLENGE_FAMILIES, challengeFamilyOf, dayRuns, resolveDrillId, drillRecipe } from "./catalog.js";

const minutes = (p) => Math.floor((p.lifetime?.totalMs || 0) / 60_000);
const sessions = (p) => p.lifetime?.sessions || 0;
const chars = (p) => p.lifetime?.chars || 0;
const correct = (p) => p.lifetime?.correctChars || 0;
/* The fastest counted test of any setup (engine/test-rules.js): a run
   that is not a test, or a test ended early, paused, idle at the end or
   repeated, never reaches it, so it earns no "Hit N wpm" badge. Schema
   7 removed the old lifetime best, which any run could set; a badge it
   earned is kept, as every earned badge is. */
const bestWpm = (p) => Number(p.lifetime?.bestTestWpm) || 0;
/* Accuracy badges say "in any run", and mean it: any saved run but a
   flagged one, read from the runs themselves, since the old lifetime
   best accuracy is gone with the rest of the old bests. */
const accReached = (p, n) => (p.sessions || []).some((s) => s && !s.suspect && (Number(s.acc) || 0) >= n);
/* The LONGEST streak this profile has had, not the current one. An
   achievement is never taken away, and a missed day costs the streak but
   must not cost a badge earned on the way (owner's decision, 15 October).
   Worked out from the daily record, the same days sync recomputes the
   current streak from, so streaks from before this rule count too. */
const streak = (p) => Math.max(p.lifetime?.streakDays || 0, longestRun(p.daily));
function longestRun(daily) {
  const d = daily && typeof daily === "object" ? daily : {};
  const days = Object.keys(d).filter((k) => d[k] && Number(d[k].sessions) > 0).sort();
  let best = 0, run = 0, prev = null;
  for (const day of days) {
    run = prev && nextDay(prev) === day ? run + 1 : 1;
    if (run > best) best = run;
    prev = day;
  }
  return best;
}
function nextDay(iso) {
  const t = new Date(iso + "T00:00:00Z");
  if (isNaN(t)) return "";
  t.setUTCDate(t.getUTCDate() + 1);
  return t.toISOString().slice(0, 10);
}
/* The highest level ever shown on any track (engine/skill.js). */
const peakLevel = (p) => Number(p.skill && p.skill.peak) || 0;
const langs = (p) => new Set((p.sessions || []).map((s) => s.lang).filter(Boolean));
/* A run whose speed is no fair measure: a test ended early (a sprint of
   a few seconds can be very fast) or paused (two short runs with a rest
   between). It is saved and listed, and earns no speed achievement
   (the owner's decision of 1 November 2026; engine/test-rules.js). Runs
   from before the reason was kept have none, and count as before. */
/* A run typed with test modifiers (engine/modifiers.js) is no fair
   measure either: backward words or a hidden line make another test,
   and a modified run earns no speed achievement (the owner's decision
   of 1 November 2026). */
const fairSpeed = (s) => !!s && s.noBest !== "early" && s.noBest !== "paused" && !s.mods;
const speedRuns = (p) => (p.sessions || []).filter(fairSpeed);
/* How long a run lasted, in seconds: the time it took, which a run keeps
   as `ms`. `duration` is only the length a timed test was SET to (and,
   for the other modes, whatever the timed setting was at the time), so
   a 5-minute test ended after 20 seconds, or a zen run started while an
   hour was chosen, used to count as five minutes or an hour. A run from
   before `ms` was kept falls back to its timed length, as before. */
const ranFor = (s) => {
  if (!s) return 0;
  if (s.ms != null && Number.isFinite(Number(s.ms))) return Number(s.ms) / 1000;
  return s.mode === "time" ? Number(s.duration) || 0 : 0;
};
/* Is there a personal best for this kind and length of test, on any
   word list, extras, rules or layout? testBests keys begin "time:30|". */
const hasTestBest = (p, mode, length) => Object.keys(p.testBests || {}).some((k) => k.startsWith(`${mode}:${length}|`));
const CLASSIC_CHALLENGES = ["sprint", "marathon", "word-100", "word-500", "quote-chase", "mountain-climb", "pangram", "numbers", "punctuation", "code-mode"];
/* A challenge is cleared under its own id or an old id that opens it
   (engine/catalog.js, CHALLENGE_ALIASES): the achievements named for
   the first challenges read either. */
const FAMILY_NOUN = { nofix: "no-fixing", stop: "stop-on-error", second: "second-wind", language: "language", marks: "numbers, symbols or capitals", texts: "real-text", yours: "your-keys" };
const wonIds = (p) => new Set(Object.keys(p.challengeBests || {}).map((id) => CHALLENGE_ALIASES[id] || id));
const won = (p, old) => !!(p.challengeBests || {})[old] || !!(p.challengeBests || {})[CHALLENGE_ALIASES[old]];
const challengesWon = (p) => wonIds(p).size;
const familyWon = (p, fam) => [...wonIds(p)].some((id) => challengeFamilyOf(id) === fam);
const dailyRun = (p) => dayRuns(Object.keys(((p.dailyChallenges || {}).d) || {})).longest;
/* Drills done (95% over 20 keys, engine/challenge-runner.js): the
   drills drillBests holds, an old id counted as the drill it became. */
const drillsDone = (p) => new Set(Object.keys(p.drillBests || {}).map(resolveDrillId));
const drillFamilyDone = (p, fam) => [...drillsDone(p)].some((id) => { const r = drillRecipe(id); return r && r.family === fam; });
const weeksWon = (p) => Object.keys(((p.dailyChallenges || {}).w) || {}).length;
/* Lesson bests are in the profile since schema 6. They used to be one
   localStorage key per lesson, which every test below read directly --
   so an achievement was decided by whichever browser you were in, not
   by the profile being evaluated. */
const hasLesson = (p, i) => !!(p && p.lessonBests && p.lessonBests[i]);
/* How many numbered lessons are cleared. This counted lessons 1 to 24
   only, from when the curriculum was 24 long, which made "clear 80
   lessons" impossible to earn. */
const lessonClears = (p) => {
  let n = 0;
  for (let i = 1; i <= 500; i++) if (hasLesson(p, i)) n++;
  return n;
};

/* Every Library badge counts books from the PUBLIC-DOMAIN LIBRARY.

   profile.bookProgress is not only the library any more. A custom text
   read by chapter runs through the same reader, records its paragraphs
   the same way, and lands in the same map under "custom:<id>" -- so
   before this filter, importing your own PDF and typing one page
   unlocked "Type your first paragraph from a public-domain book", and
   five imports unlocked "Bookworm". The badge was not earned and
   nothing would ever have reported it.

   Both accessors are used by nine tests below; add the tenth through
   these, not through Object.values(p.bookProgress). */
function libraryProgress(p) {
  const bp = (p && p.bookProgress) || {};
  /* A Wikipedia article is not the library either (the owner's answers
     of 7 November 2026: no library badges). */
  return Object.keys(bp).filter((k) => !isOutsideLibrarySlug(k)).map((k) => bp[k]);
}

/* A game's modes in a profile, [key, record] pairs, filtered by key. */
const gameModes = (p, re) => Object.entries(((p && p.gameStats) || {}).byMode || {}).filter(([k, m]) => m && typeof m === "object" && (!re || re.test(k)));
/* A race is won when its record says so; a best speed is only ever
   kept from a win, which covers rounds from before wins were counted. */
const raceWon = (p, key) => gameModes(p, new RegExp("^" + key + "$")).some(([, m]) => (Number(m.wins) || 0) > 0 || (Number(m.highScore) || 0) > 0);
const fromGame = (s) => !!(s && s.game);

export const ACHIEVEMENTS = [
  // ── First steps ─────────────────────────────────────────────
  { id: "first-session", name: "First keystroke", desc: "Complete your first run.", group: "First steps",
    test: (p) => sessions(p) >= 1 },
  { id: "first-1k-chars", name: "First thousand", desc: "Type 1,000 characters total.", group: "First steps",
    test: (p) => chars(p) >= 1000 },
  { id: "ten-k-chars", name: "Ten thousand", desc: "Type 10,000 characters total.", group: "First steps",
    test: (p) => chars(p) >= 10000 },
  { id: "fifty-k-chars", name: "Fifty thousand", desc: "Type 50,000 characters total.", group: "First steps",
    test: (p) => chars(p) >= 50000 },
  { id: "hundred-k-chars", name: "Six-figure typist", desc: "Type 100,000 characters total.", group: "First steps",
    test: (p) => chars(p) >= 100000 },
  { id: "half-million-chars", name: "Half a million", desc: "Type 500,000 characters total.", group: "First steps",
    test: (p) => chars(p) >= 500000 },
  { id: "million-chars", name: "Millionaire", desc: "Type 1,000,000 characters total.", group: "First steps",
    test: (p) => chars(p) >= 1000000 },

  // ── Speed ──────────────────────────────────────────────────
  { id: "wpm-20", name: "Above water", desc: "Hit 20 wpm in a test.", group: "Speed",
    test: (p) => bestWpm(p) >= 20 },
  { id: "wpm-30", name: "Crossing 30", desc: "Hit 30 wpm in a test.", group: "Speed",
    test: (p) => bestWpm(p) >= 30 },
  { id: "wpm-40", name: "Faster than handwriting", desc: "Hit 40 wpm in a test.", group: "Speed",
    test: (p) => bestWpm(p) >= 40 },
  { id: "wpm-50", name: "50 wpm", desc: "Hit 50 wpm in a test.", group: "Speed",
    test: (p) => bestWpm(p) >= 50 },
  { id: "wpm-60", name: "Above average", desc: "Hit 60 wpm: comfortable typing.", group: "Speed",
    test: (p) => bestWpm(p) >= 60 },
  { id: "wpm-70", name: "70 wpm", desc: "Hit 70 wpm in a test.", group: "Speed",
    test: (p) => bestWpm(p) >= 70 },
  { id: "wpm-80", name: "80 wpm", desc: "Hit 80 wpm: a professional pace.", group: "Speed",
    test: (p) => bestWpm(p) >= 80 },
  { id: "wpm-90", name: "90 wpm", desc: "Hit 90 wpm in a test.", group: "Speed",
    test: (p) => bestWpm(p) >= 90 },
  { id: "wpm-100", name: "Triple digits", desc: "Hit 100 wpm in a test.", group: "Speed",
    test: (p) => bestWpm(p) >= 100 },
  { id: "wpm-120", name: "120 wpm", desc: "Sustained 120 wpm. Welcome to the upper deck.", group: "Speed",
    test: (p) => bestWpm(p) >= 120 },
  { id: "wpm-140", name: "Sonic speed", desc: "Hit 140 wpm. Few people get here.", group: "Speed",
    test: (p) => bestWpm(p) >= 140 },
  { id: "wpm-160", name: "Lightning", desc: "Hit 160 wpm. Almost no one gets here.", group: "Speed",
    test: (p) => bestWpm(p) >= 160 },

  // ── Accuracy ───────────────────────────────────────────────
  { id: "acc-90", name: "Reliable", desc: "Reach 90% accuracy in any run.", group: "Accuracy",
    test: (p) => accReached(p, 90) },
  { id: "acc-95", name: "Steady hand", desc: "Reach 95% accuracy in any run.", group: "Accuracy",
    test: (p) => accReached(p, 95) },
  { id: "acc-98", name: "Surgical", desc: "Reach 98% accuracy in any run.", group: "Accuracy",
    test: (p) => accReached(p, 98) },
  { id: "acc-100", name: "Perfect run", desc: "Finish a run at 100% accuracy.", group: "Accuracy",
    test: (p) => accReached(p, 100) },
  { id: "acc-100-long", name: "Spotless marathon", desc: "Finish a run of 100 words or more at 100% accuracy.", group: "Accuracy",
    test: (p) => (p.sessions || []).some((s) => s.acc >= 100 && s.chars >= 500),
    requires: (s) => s.acc >= 100 && s.chars >= 500 },

  // ── Volume ─────────────────────────────────────────────────
  { id: "sessions-5", name: "Getting going", desc: "Complete five runs.", group: "Volume",
    test: (p) => sessions(p) >= 5 },
  { id: "sessions-10", name: "Ten runs", desc: "Complete ten runs.", group: "Volume",
    test: (p) => sessions(p) >= 10 },
  { id: "sessions-25", name: "Twenty-five runs", desc: "Complete twenty-five runs.", group: "Volume",
    test: (p) => sessions(p) >= 25 },
  { id: "sessions-50", name: "Fifty runs", desc: "Complete fifty runs.", group: "Volume",
    test: (p) => sessions(p) >= 50 },
  { id: "sessions-100", name: "Centurion", desc: "Complete one hundred runs.", group: "Volume",
    test: (p) => sessions(p) >= 100 },
  { id: "sessions-200", name: "Two hundred", desc: "Complete two hundred runs.", group: "Volume",
    test: (p) => sessions(p) >= 200 },
  { id: "sessions-500", name: "Dedicated", desc: "Complete five hundred runs.", group: "Volume",
    test: (p) => sessions(p) >= 500 },

  // ── Time invested ──────────────────────────────────────────
  { id: "time-30min", name: "Half hour", desc: "Type for 30 minutes total.", group: "Time invested",
    test: (p) => minutes(p) >= 30 },
  { id: "time-2h", name: "Two hours in", desc: "Type for 2 hours total.", group: "Time invested",
    test: (p) => minutes(p) >= 120 },
  { id: "time-10h", name: "Ten hours", desc: "Type for 10 hours total.", group: "Time invested",
    test: (p) => minutes(p) >= 600 },
  { id: "time-50h", name: "Fifty hours", desc: "Type for 50 hours total. Real practice.", group: "Time invested",
    test: (p) => minutes(p) >= 3000 },

  // ── Levels ─────────────────────────────────────────────────
  /* A ladder on the highest level ever reached, on any layout or kind
     of input (engine/skill.js keeps it as skill.peak): a level can fall,
     and an achievement is never taken away (plans/achievements.md). */
  { id: "level-3", name: "Level 3", desc: "Reach level 3 on any keyboard layout: an effective speed of 10 wpm or more.", group: "Levels",
    test: (p) => peakLevel(p) >= 3 },
  { id: "level-5", name: "Level 5", desc: "Reach level 5 on any keyboard layout: an effective speed of 20 wpm or more.", group: "Levels",
    test: (p) => peakLevel(p) >= 5 },
  { id: "level-9", name: "Level 9", desc: "Reach level 9 on any keyboard layout: an effective speed of 40 wpm or more.", group: "Levels",
    test: (p) => peakLevel(p) >= 9 },
  { id: "level-13", name: "Level 13", desc: "Reach level 13 on any keyboard layout: an effective speed of 60 wpm or more.", group: "Levels",
    test: (p) => peakLevel(p) >= 13 },
  { id: "level-17", name: "Level 17", desc: "Reach level 17 on any keyboard layout: an effective speed of 80 wpm or more.", group: "Levels",
    test: (p) => peakLevel(p) >= 17 },
  { id: "level-21", name: "Level 21", desc: "Reach level 21 on any keyboard layout: an effective speed of 100 wpm or more.", group: "Levels",
    test: (p) => peakLevel(p) >= 21 },
  { id: "level-25", name: "Level 25", desc: "Reach level 25 on any keyboard layout: an effective speed of 120 wpm or more.", group: "Levels",
    test: (p) => peakLevel(p) >= 25 },
  { id: "level-31", name: "Level 31", desc: "Reach level 31 on any keyboard layout: an effective speed of 150 wpm or more.", group: "Levels",
    test: (p) => peakLevel(p) >= 31 },

  // ── Streaks ────────────────────────────────────────────────
  { id: "streak-2", name: "Day two", desc: "Practice on two consecutive days.", group: "Streaks",
    test: (p) => streak(p) >= 2 },
  { id: "streak-3", name: "Three-day streak", desc: "Practice on three consecutive days.", group: "Streaks",
    test: (p) => streak(p) >= 3 },
  { id: "streak-7", name: "One-week streak", desc: "Practice on seven consecutive days.", group: "Streaks",
    test: (p) => streak(p) >= 7 },
  { id: "streak-14", name: "Two-week streak", desc: "Practice on fourteen consecutive days.", group: "Streaks",
    test: (p) => streak(p) >= 14 },
  { id: "streak-30", name: "Month streak", desc: "Thirty consecutive days. The keyboard is part of you now.", group: "Streaks",
    test: (p) => streak(p) >= 30 },
  { id: "streak-60", name: "Two-month streak", desc: "Sixty consecutive days.", group: "Streaks",
    test: (p) => streak(p) >= 60 },
  { id: "streak-100", name: "Hundred-day streak", desc: "One hundred consecutive days.", group: "Streaks",
    test: (p) => streak(p) >= 100 },

  // ── Lessons ────────────────────────────────────────────────
  { id: "lesson-first", name: "First lesson", desc: "Clear lesson 1.", group: "Lessons",
    test: (p) => { try { return !!hasLesson(p, 1); } catch { return false; } } },
  { id: "lesson-stage-1", name: "Home row complete", desc: "Clear all home-row lessons (1 to 7).", group: "Lessons",
    test: (p) => {
      try { for (let i = 1; i <= 7; i++) if (!hasLesson(p, i)) return false; return true; }
      catch { return false; }
    } },
  { id: "lesson-half", name: "Halfway through", desc: "Clear 12 lessons.", group: "Lessons",
    test: (p) => lessonClears(p) >= 12 },
  { id: "lesson-graduate", name: "Lesson graduate", desc: "Clear a lesson of the final stage.", group: "Lessons",
    test: (p) => {
      try { for (let i = 20; i <= 24; i++) if (hasLesson(p, i)) return true; }
      catch {}
      return false;
    } },
  { id: "lesson-all", name: "Curriculum complete", desc: "Clear 80 lessons.", group: "Lessons",
    test: (p) => lessonClears(p) >= 80 },

  // ── Modes & languages ──────────────────────────────────────
  { id: "polyglot", name: "Polyglot", desc: "Practice in three or more languages.", group: "Modes",
    test: (p) => langs(p).size >= 3 },
  { id: "five-modes", name: "Mode explorer", desc: "Use five different modes.", group: "Modes",
    test: (p) => new Set((p.sessions || []).map((s) => s.mode)).size >= 5 },
  { id: "code-mode-50", name: "Code monkey", desc: "Hit 50 wpm in code mode.", group: "Modes",
    test: (p) => speedRuns(p).some((s) => /code/.test(s.lang || "") && s.wpm >= 50) },
  { id: "code-mode-80", name: "Code maestro", desc: "Hit 80 wpm in code mode.", group: "Modes",
    test: (p) => speedRuns(p).some((s) => /code/.test(s.lang || "") && s.wpm >= 80) },
  { id: "numbers-master", name: "Numbers master", desc: "Hit 50 wpm on the numbers gauntlet.", group: "Modes",
    test: (p) => speedRuns(p).some((s) => /numbers/.test(s.lang || "") && s.wpm >= 50) },
  { id: "punctuation-master", name: "Punctuation master", desc: "Hit 60 wpm on the punctuation gauntlet.", group: "Modes",
    test: (p) => speedRuns(p).some((s) => /punctuation/.test(s.lang || "") && s.wpm >= 60) },
  { id: "zen-1k", name: "Zen mile", desc: "Type 1,000 characters in a single Zen run.", group: "Modes",
    test: (p) => (p.sessions || []).some((s) => s.mode === "zen" && s.chars >= 1000) },

  // ── Challenges ─────────────────────────────────────────────
  { id: "challenge-first", name: "Challenge victor", desc: "Beat any challenge's goal.", group: "Challenges",
    test: (p) => challengesWon(p) >= 1 },
  { id: "challenge-five", name: "Five challenges down", desc: "Beat five different challenges.", group: "Challenges",
    test: (p) => challengesWon(p) >= 5 },
  /* Until 8 November 2026 "every challenge" meant the eleven there were;
     with the catalog (plans/challenges-drills.md) it asks for 25. Whoever
     earned it keeps it. */
  { id: "challenge-all", name: "Challenge sweep", desc: "Beat 25 different challenges.", group: "Challenges",
    test: (p) => challengesWon(p) >= 25 },
  { id: "challenge-100", name: "A hundred goals", desc: "Beat 100 different challenges.", group: "Challenges",
    test: (p) => challengesWon(p) >= 100 },
  { id: "challenge-250", name: "Goal keeper", desc: "Beat 250 different challenges.", group: "Challenges",
    test: (p) => challengesWon(p) >= 250 },
  /* One for each family: the first tier cleared on any of its ladders. */
  ...CHALLENGE_FAMILIES.filter(([f]) => f !== "special").map(([f, name]) => ({
    id: `challenge-family-${f}`, name: `${name}: a first tier`, desc: `Clear any tier of a ${FAMILY_NOUN[f] || name.toLowerCase()} challenge.`, group: "Challenges",
    test: (p) => familyWon(p, f),
  })),
  { id: "daily-3", name: "Three days running", desc: "Clear the daily challenge three days in a row.", group: "Challenges",
    test: (p) => dailyRun(p) >= 3 },
  { id: "daily-7", name: "A week of dailies", desc: "Clear the daily challenge seven days in a row.", group: "Challenges",
    test: (p) => dailyRun(p) >= 7 },
  { id: "daily-30", name: "A month of dailies", desc: "Clear the daily challenge 30 days in a row.", group: "Challenges",
    test: (p) => dailyRun(p) >= 30 },
  // ── Drills (plans/challenges-drills.md, phase 3)
  { id: "drills-10", name: "Ten drills done", desc: "Finish 10 different drills at 95% accuracy or better.", group: "Drills",
    test: (p) => drillsDone(p).size >= 10 },
  { id: "drills-50", name: "Fifty drills done", desc: "Finish 50 different drills at 95% accuracy or better.", group: "Drills",
    test: (p) => drillsDone(p).size >= 50 },
  { id: "drills-100", name: "A hundred drills done", desc: "Finish 100 different drills at 95% accuracy or better.", group: "Drills",
    test: (p) => drillsDone(p).size >= 100 },
  { id: "drills-250", name: "Drill hall", desc: "Finish 250 different drills at 95% accuracy or better.", group: "Drills",
    test: (p) => drillsDone(p).size >= 250 },
  { id: "drill-places", name: "Under the fingers", desc: "Finish a drill of a key, a row or a finger, on your own layout.", group: "Drills",
    test: (p) => drillFamilyDone(p, "places") },
  { id: "drill-pairs", name: "Pairs and groups", desc: "Finish a drill of a letter pair or group.", group: "Drills",
    test: (p) => drillFamilyDone(p, "pairs") },
  { id: "drill-yours", name: "Your own keys", desc: "Finish a drill made from your own weakest keys, pairs or missed words.", group: "Drills",
    test: (p) => drillFamilyDone(p, "yours") },
  /* The month's goal and the year's ladders (engine/periodic.js), added
     up from the day buckets, so any calendar year counts. */
  { id: "monthly-1", name: "A month's goal", desc: "Meet the month's goal on the challenges page.", group: "Challenges",
    test: (p) => allMonthsMet(p) >= 1 },
  { id: "monthly-6", name: "Six months' goals", desc: "Meet the month's goal in six different months.", group: "Challenges",
    test: (p) => allMonthsMet(p) >= 6 },
  { id: "monthly-12", name: "Twelve months' goals", desc: "Meet the month's goal in twelve different months.", group: "Challenges",
    test: (p) => allMonthsMet(p) >= 12 },
  { id: "year-words-100k", name: "A hundred thousand words", desc: "Type 100,000 words in one calendar year.", group: "Challenges",
    test: (p) => bestYearTotal(p, "words") >= 100000 },
  { id: "year-words-500k", name: "Half a million words", desc: "Type 500,000 words in one calendar year.", group: "Challenges",
    test: (p) => bestYearTotal(p, "words") >= 500000 },
  { id: "year-words-1m", name: "A million words", desc: "Type 1,000,000 words in one calendar year.", group: "Challenges",
    test: (p) => bestYearTotal(p, "words") >= 1000000 },
  { id: "year-hours-25", name: "Twenty-five hours", desc: "Type for 25 hours in one calendar year.", group: "Challenges",
    test: (p) => bestYearTotal(p, "hours") >= 25 },
  { id: "year-hours-100", name: "A hundred hours", desc: "Type for 100 hours in one calendar year.", group: "Challenges",
    test: (p) => bestYearTotal(p, "hours") >= 100 },
  { id: "year-hours-250", name: "Two hundred fifty hours", desc: "Type for 250 hours in one calendar year.", group: "Challenges",
    test: (p) => bestYearTotal(p, "hours") >= 250 },
  { id: "year-days-100", name: "A hundred days", desc: "Practice on 100 days in one calendar year.", group: "Challenges",
    test: (p) => bestYearTotal(p, "days") >= 100 },
  { id: "year-days-200", name: "Two hundred days", desc: "Practice on 200 days in one calendar year.", group: "Challenges",
    test: (p) => bestYearTotal(p, "days") >= 200 },
  { id: "year-days-300", name: "Three hundred days", desc: "Practice on 300 days in one calendar year.", group: "Challenges",
    test: (p) => bestYearTotal(p, "days") >= 300 },
  { id: "weekly-4", name: "Four weeklies", desc: "Clear the weekly challenge in four different weeks.", group: "Challenges",
    test: (p) => weeksWon(p) >= 4 },

  // ── Personal-best moments ──────────────────────────────────
  { id: "pr-time-30", name: "30-second best", desc: "Set a personal best at the 30-second test.", group: "Bests",
    test: (p) => hasTestBest(p, "time", 30) },
  { id: "pr-time-60", name: "Minute best", desc: "Set a personal best at the 60-second test.", group: "Bests",
    test: (p) => hasTestBest(p, "time", 60) },
  { id: "pr-time-300", name: "Five-minute best", desc: "Set a personal best at the 5-minute test.", group: "Bests",
    test: (p) => hasTestBest(p, "time", 300) },
  { id: "pr-words-25", name: "25-word best", desc: "Set a personal best at 25 words.", group: "Bests",
    test: (p) => hasTestBest(p, "words", 25) },
  { id: "pr-words-100", name: "100-word best", desc: "Set a personal best at 100 words.", group: "Bests",
    test: (p) => hasTestBest(p, "words", 100) },
  { id: "all-time-prs", name: "Time-mode collector", desc: "Set a personal best at every time duration.", group: "Bests",
    test: (p) => [15, 30, 60, 120, 300].every((n) => hasTestBest(p, "time", n)) },

  // ── Special / hidden ───────────────────────────────────────
  { id: "comeback", name: "Comeback", desc: "Practice again after 7 days or more away.", group: "Special",
    test: (p) => {
      const days = (p.sessions || []).map((s) => s.at).filter(Boolean).sort();
      if (days.length < 2) return false;
      for (let i = 1; i < days.length; i++) {
        const a = new Date(days[i - 1]).getTime();
        const b = new Date(days[i]).getTime();
        if (b - a > 7 * 86400000) return true;
      }
      return false;
    } },
  { id: "consistency-90", name: "Metronome", desc: "Hit 90% consistency in any run.", group: "Special",
    test: (p) => (p.sessions || []).some((s) => s.cons >= 90) },
  { id: "consistency-95", name: "Tempo lord", desc: "Hit 95% consistency in any run.", group: "Special",
    test: (p) => (p.sessions || []).some((s) => s.cons >= 95) },
  { id: "custom-text", name: "Bring your own", desc: "Type one of your texts.", group: "Special",
    test: (p) => (p.sessions || []).some((s) => s.mode === "custom") },
  { id: "library-reader", name: "Library reader", desc: "Type a passage from the public-domain library.", group: "Special",
    test: () => { try { return JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").some((t) => /passage/.test(t.title || "")); } catch { return false; } } },
  // (night-owl + early-bird previously here; canonical entries with
  // requires-hooks live in the Time of day group below.)
  { id: "speed-and-acc", name: "Speed and grace", desc: "Hit 80 wpm at 98% accuracy in the same run.", group: "Special",
    test: (p) => speedRuns(p).some((s) => s.wpm >= 80 && s.acc >= 98),
    requires: (s) => fairSpeed(s) && s.wpm >= 80 && s.acc >= 98 },
  { id: "epic-quote", name: "Epic-quote tamer", desc: "Type a quote of 500 characters or more.", group: "Special",
    test: (p) => (p.sessions || []).some((s) => s.mode === "quote" && s.chars >= 500),
    requires: (s) => s.mode === "quote" && s.chars >= 500 },
  { id: "quote-collector", name: "Quote collector", desc: "Build a collection with at least 5 quotes.", group: "Special",
    /* Quotes only, as it says, whatever else the collection holds
       (engine/collection-items.js; schema 9). */
    test: (p) => (Array.isArray(p.collections) ? p.collections : []).some((c) => quoteIdsOf(c).length >= 5) },

  // ── Phase 4.3 — additional achievement set ─────────────────────
  // Speed milestones (every 5 wpm)
  { id: "wpm-35", name: "Climbing: 35 wpm", desc: "Hit 35 wpm in a test.", group: "Speed", test: (p) => bestWpm(p) >= 35 },
  { id: "wpm-45", name: "Building speed: 45 wpm", desc: "Hit 45 wpm in a test.", group: "Speed", test: (p) => bestWpm(p) >= 45 },
  { id: "wpm-55", name: "Cruising: 55 wpm", desc: "Hit 55 wpm in a test.", group: "Speed", test: (p) => bestWpm(p) >= 55 },
  { id: "wpm-65", name: "Highway: 65 wpm", desc: "Hit 65 wpm in a test.", group: "Speed", test: (p) => bestWpm(p) >= 65 },
  { id: "wpm-75", name: "Sprint: 75 wpm", desc: "Hit 75 wpm in a test.", group: "Speed", test: (p) => bestWpm(p) >= 75 },
  { id: "wpm-85", name: "Above average: 85 wpm", desc: "Hit 85 wpm in a test.", group: "Speed", test: (p) => bestWpm(p) >= 85 },
  { id: "wpm-95", name: "Fast: 95 wpm", desc: "Hit 95 wpm in a test.", group: "Speed", test: (p) => bestWpm(p) >= 95 },
  { id: "wpm-110", name: "Very fast: 110 wpm", desc: "Hit 110 wpm in a test.", group: "Speed", test: (p) => bestWpm(p) >= 110 },
  { id: "wpm-130", name: "Racing: 130 wpm", desc: "Hit 130 wpm in a test.", group: "Speed", test: (p) => bestWpm(p) >= 130 },
  { id: "wpm-150", name: "Inhuman: 150 wpm", desc: "Hit 150 wpm in a test.", group: "Speed", test: (p) => bestWpm(p) >= 150 },

  // Volume milestones
  { id: "vol-1k", name: "1,000 characters typed", desc: "Type 1,000 characters in all.", group: "Volume", test: (p) => (p.lifetime?.chars || 0) >= 1000 },
  { id: "vol-10k", name: "10,000 characters typed", desc: "Type 10,000 characters in all.", group: "Volume", test: (p) => (p.lifetime?.chars || 0) >= 10000 },
  { id: "vol-100k", name: "100,000 characters typed", desc: "Type 100,000 characters in all.", group: "Volume", test: (p) => (p.lifetime?.chars || 0) >= 100000 },
  { id: "vol-1m", name: "A million characters typed", desc: "Type 1,000,000 characters in all.", group: "Volume", test: (p) => (p.lifetime?.chars || 0) >= 1_000_000 },

  // Accuracy
  { id: "acc-99", name: "Three-nines: 99%", desc: "Finish a run at 99% accuracy or better.", group: "Accuracy",
    test: (p) => (p.sessions || []).some((s) => s.acc >= 99),
    requires: (s) => s.acc >= 99 },
  { id: "acc-995", name: "Surgical: 99.5%", desc: "Finish a run at 99.5% accuracy or better.", group: "Accuracy",
    test: (p) => (p.sessions || []).some((s) => s.acc >= 99.5),
    requires: (s) => s.acc >= 99.5 },

  // Streak milestones beyond the basic set above. (streak-30/60/100
   // were duplicated here previously -- removed; they live in the
   // original Streaks block.)
  { id: "streak-365", name: "Year of practice", desc: "Maintain a 365-day streak.", group: "Streaks",
    test: (p) => streak(p) >= 365 },

  // (Time-of-day, endurance, and variety achievements moved into the
  // Phase 4.3 expansion block below where they have proper `requires`
  // hooks so the celebration toast doesn't fire retroactively on
  // unrelated sessions.)

  // Recovery -- celebration only fires on the comeback session.
  { id: "recover-bad-session", name: "Comeback", desc: "After a run at 60% accuracy or less, reach 95% within 3 runs.", group: "Recovery",
    test: (p) => {
      const s = p.sessions || [];
      for (let i = 0; i < s.length - 1; i++) {
        if (s[i].acc <= 60) {
          for (let j = i + 1; j < Math.min(s.length, i + 4); j++) if (s[j].acc >= 95) return true;
        }
      }
      return false;
    },
    // The session list is unshifted (newest first), so the current
    // session is at index 0. Comeback fires when the current session
    // is the high-accuracy follow-up to a recent bad-accuracy run.
    requires: (s, p) => {
      if ((s.acc || 0) < 95) return false;
      const arr = p.sessions || [];
      // Look at the next 3 entries (index 1..3, i.e., the 3 sessions
      // before this one in time) for a ≤60% acc session.
      for (let i = 1; i <= 3 && i < arr.length; i++) {
        if ((arr[i].acc || 0) <= 60) return true;
      }
      return false;
    } },

  // Lessons
  { id: "lesson-3-passed", name: "Three down", desc: "Pass 3 lessons.", group: "Lessons",
    test: (p) => new Set((p.lessonResults || []).filter((r) => r.passed).map((r) => r.lessonId)).size >= 3 },
  { id: "lesson-10-passed", name: "Ten down", desc: "Pass 10 lessons.", group: "Lessons",
    test: (p) => new Set((p.lessonResults || []).filter((r) => r.passed).map((r) => r.lessonId)).size >= 10 },
  { id: "lesson-25-passed", name: "Quarter way", desc: "Pass 25 lessons.", group: "Lessons",
    test: (p) => new Set((p.lessonResults || []).filter((r) => r.passed).map((r) => r.lessonId)).size >= 25 },
  { id: "lesson-50-passed", name: "Halfway there", desc: "Pass 50 lessons.", group: "Lessons",
    test: (p) => new Set((p.lessonResults || []).filter((r) => r.passed).map((r) => r.lessonId)).size >= 50 },

  // Easter eggs -- celebrate only when the CURRENT session is the
  // qualifier. Without `requires`, these fire on whatever session
  // the catalog first sees a matching prior session, even if THIS
  // session was unrelated.
  { id: "fox-pangram", name: "Quick brown fox", desc: "Type a complete pangram (every letter A to Z).", group: "Special", secret: true,
    test: (p) => (p.sessions || []).some((s) => {
      const t = (s.target || "").toLowerCase();
      const letters = new Set(t.replace(/[^a-z]/g, ""));
      return letters.size === 26;
    }),
    requires: (s) => {
      const t = (s.target || "").toLowerCase();
      return new Set(t.replace(/[^a-z]/g, "")).size === 26;
    } },
  { id: "no-mistakes", name: "Untouchable", desc: "Finish a 100+ char run with zero errors.", group: "Special", secret: true,
    test: (p) => (p.sessions || []).some((s) => s.errors === 0 && s.chars >= 100),
    requires: (s) => s.errors === 0 && s.chars >= 100 },

  // ── Phase 4.3 expansion -- bringing total to ~120 ─────────────
  // Each of these has a `requires(session)` hook so the celebration
  // toast only fires when the CURRENT session is the qualifier --
  // otherwise newly-added or grandfathered achievements would all
  // pop on the next unrelated session.
  //
  // Time-of-day. Use local time on the actual session that just
  // finished; profile-level `test` still passes if any prior session
  // matches (so the achievement appears unlocked retroactively in
  // the grid), but the toast only fires when THIS session matched.
  { id: "early-bird", name: "Early bird", desc: "Finish a run before 7 AM local time.", group: "Time of day",
    test: (p) => (p.sessions || []).some((s) => {
      const d = new Date(s.at); return !isNaN(d) && d.getHours() < 7;
    }),
    requires: (s) => { const d = new Date(s.at); return !isNaN(d) && d.getHours() < 7; } },
  { id: "night-owl", name: "Night owl", desc: "Finish a run after midnight (between 12 AM and 4 AM).", group: "Time of day",
    test: (p) => (p.sessions || []).some((s) => {
      const d = new Date(s.at); const h = d.getHours();
      return !isNaN(d) && h >= 0 && h < 4;
    }),
    requires: (s) => { const d = new Date(s.at); const h = d.getHours(); return !isNaN(d) && h >= 0 && h < 4; } },
  { id: "lunch-break", name: "Lunch break", desc: "Finish a run between noon and 1 PM.", group: "Time of day",
    test: (p) => (p.sessions || []).some((s) => {
      const d = new Date(s.at); const h = d.getHours();
      return !isNaN(d) && h === 12;
    }),
    requires: (s) => { const d = new Date(s.at); return !isNaN(d) && d.getHours() === 12; } },
  { id: "weekend-warrior", name: "Weekend warrior", desc: "Type at least one run on a Saturday and one on a Sunday.", group: "Time of day",
    test: (p) => {
      const days = new Set((p.sessions || []).map((s) => {
        const d = new Date(s.at); return isNaN(d) ? -1 : d.getDay();
      }));
      return days.has(0) && days.has(6);
    },
    // Only celebrate on the session that completed the pair (Sat or Sun).
    requires: (s) => { const d = new Date(s.at); const dy = d.getDay(); return dy === 0 || dy === 6; } },

  // Endurance: a single long session without bail. Celebrate only on
  // the session that crosses the threshold for the first time.
  { id: "endurance-5", name: "Five-minute mile", desc: "Complete a single run lasting 5 minutes.", group: "Endurance",
    test: (p) => (p.sessions || []).some((s) => ranFor(s) >= 300),
    requires: (s) => ranFor(s) >= 300 },
  { id: "endurance-15", name: "Quarter hour", desc: "Complete a single run lasting 15 minutes.", group: "Endurance",
    test: (p) => (p.sessions || []).some((s) => ranFor(s) >= 900),
    requires: (s) => ranFor(s) >= 900 },
  { id: "endurance-30", name: "Half hour", desc: "Complete a single run lasting 30 minutes.", group: "Endurance",
    test: (p) => (p.sessions || []).some((s) => ranFor(s) >= 1800),
    requires: (s) => ranFor(s) >= 1800 },

  // Missed-words mastery. "Cleaning house" now uses the persistent
  // missedWordsPeak counter (recorded in session-recorder) so it
  // can't fire from a profile that never grew the list above 25.
  { id: "missed-curated", name: "Self-aware", desc: "Track at least 25 different missed words.", group: "Practice",
    test: (p) => Object.keys(p.missedWords || {}).length >= 25 },
  { id: "missed-cleared", name: "Cleaning house", desc: "Reduce your missed-words list below 10 after it grew above 25.", group: "Practice",
    secret: true,
    test: (p) => {
      const cur = Object.keys(p.missedWords || {}).length;
      const peak = p.missedWordsPeak || 0;
      return peak >= 25 && cur < 10;
    } },

  // Library reading. All three require the current session to be a
  // book session so they don't fire during unrelated drills.
  { id: "library-first-paragraph", name: "First paragraph", desc: "Type your first paragraph from a public-domain book.", group: "Library",
    test: (p) => libraryProgress(p).some((b) => b.typed && Object.keys(b.typed).length > 0),
    requires: (s) => s.mode === "book" },
  { id: "library-first-chapter", name: "Chapter complete", desc: "Type at least 10 paragraphs in a single book.", group: "Library",
    test: (p) => libraryProgress(p).some((b) => b.typed && Object.keys(b.typed).length >= 10),
    requires: (s) => s.mode === "book" },
  { id: "library-bookworm", name: "Bookworm", desc: "Have typed paragraphs across 5 different books.", group: "Library",
    test: (p) => libraryProgress(p).filter((b) => b.typed && Object.keys(b.typed).length > 0).length >= 5,
    requires: (s) => s.mode === "book" },

  // Variety. The "Sampler" achievement naturally only triggers when
  // the user JUST completed the missing mode -- the requires hook
  // confirms the current session adds to the set.
  { id: "variety-modes", name: "Sampler", desc: "Try all six modes: time, words, quote, zen, custom, adaptive.", group: "Variety",
    test: (p) => {
      const used = new Set((p.sessions || []).map((s) => s.mode));
      return ["time", "words", "quote", "zen", "custom", "adaptive"].every((m) => used.has(m));
    },
    requires: (s) => ["time", "words", "quote", "zen", "custom", "adaptive"].includes(s.mode) },
  { id: "variety-langs", name: "Polyglot typist", desc: "Practice from 10 different word lists.", group: "Variety",
    test: (p) => langs(p).size >= 10,
    requires: (s) => !!s.lang },

  // Easter eggs / specials -- celebrate only on the qualifying session.
  { id: "alphabet-word", name: "Whole alphabet", desc: "Type the whole alphabet a-z in a single run's text.", group: "Special", secret: true,
    test: (p) => (p.sessions || []).some((s) => /a.*b.*c.*d.*e.*f.*g.*h.*i.*j.*k.*l.*m.*n.*o.*p.*q.*r.*s.*t.*u.*v.*w.*x.*y.*z/i.test(s.target || "")),
    requires: (s) => /a.*b.*c.*d.*e.*f.*g.*h.*i.*j.*k.*l.*m.*n.*o.*p.*q.*r.*s.*t.*u.*v.*w.*x.*y.*z/i.test(s.target || "") },
  { id: "speed-300-chars", name: "Sprint demon", desc: "Reach 100 wpm in a run of 300 characters or more.", group: "Speed",
    test: (p) => speedRuns(p).some((s) => (s.wpm || 0) >= 100 && (s.chars || 0) >= 300),
    requires: (s) => fairSpeed(s) && (s.wpm || 0) >= 100 && (s.chars || 0) >= 300 },

  // ── Speed milestones (5-wpm increments)
  { id: "wpm-25", name: "25 wpm",  desc: "Hit 25 wpm.",  group: "Speed", test: (p) => bestWpm(p) >= 25 },
  { id: "wpm-170", name: "Mach 1",  desc: "Hit 170 wpm. Almost too fast to read.", group: "Speed", test: (p) => bestWpm(p) >= 170 },
  { id: "wpm-180", name: "180 wpm", desc: "Hit 180 wpm. Record-book territory.", group: "Speed", test: (p) => bestWpm(p) >= 180 },
  { id: "wpm-200", name: "Two hundred",  desc: "Hit 200 wpm. The ceiling.", group: "Speed", test: (p) => bestWpm(p) >= 200 },

  // ── Sustained-speed milestones (require N+ chars for credit)
  { id: "sustain-60-500", name: "Sustained 60", desc: "Reach 60 wpm in a run of 500 characters or more.", group: "Speed",
    test: (p) => speedRuns(p).some((s) => (s.wpm || 0) >= 60 && (s.chars || 0) >= 500),
    requires: (s) => fairSpeed(s) && (s.wpm || 0) >= 60 && (s.chars || 0) >= 500 },
  { id: "sustain-80-500", name: "Sustained 80", desc: "Reach 80 wpm in a run of 500 characters or more.", group: "Speed",
    test: (p) => speedRuns(p).some((s) => (s.wpm || 0) >= 80 && (s.chars || 0) >= 500),
    requires: (s) => fairSpeed(s) && (s.wpm || 0) >= 80 && (s.chars || 0) >= 500 },
  { id: "sustain-100-1000", name: "Sustained 100", desc: "Reach 100 wpm in a run of 1,000 characters or more.", group: "Speed",
    test: (p) => speedRuns(p).some((s) => (s.wpm || 0) >= 100 && (s.chars || 0) >= 1000),
    requires: (s) => fairSpeed(s) && (s.wpm || 0) >= 100 && (s.chars || 0) >= 1000 },
  { id: "sustain-120-2000", name: "Sustained 120", desc: "Reach 120 wpm in a run of 2,000 characters or more.", group: "Speed",
    test: (p) => speedRuns(p).some((s) => (s.wpm || 0) >= 120 && (s.chars || 0) >= 2000),
    requires: (s) => fairSpeed(s) && (s.wpm || 0) >= 120 && (s.chars || 0) >= 2000 },

  // ── Streak extensions
  { id: "streak-180", name: "Half year",         desc: "180-day streak.", group: "Streaks",  test: (p) => streak(p) >= 180 },

  // ── Volume tiers (sessions)
  { id: "sessions-250",  name: "250 runs", desc: "Complete 250 runs.", group: "Volume", test: (p) => sessions(p) >= 250 },
  { id: "sessions-1000", name: "1,000 runs", desc: "Complete a thousand runs.", group: "Volume", test: (p) => sessions(p) >= 1000 },

  // ── Volume tiers (characters)
  { id: "chars-2m", name: "Two million characters",   desc: "Type 2,000,000 characters.",  group: "Volume", test: (p) => chars(p) >= 2_000_000 },
  { id: "chars-5m", name: "Five million characters",  desc: "Type 5,000,000 characters.",  group: "Volume", test: (p) => chars(p) >= 5_000_000 },
  { id: "chars-10m", name: "Ten million characters",  desc: "Type 10,000,000 characters.", group: "Volume", test: (p) => chars(p) >= 10_000_000 },

  // ── Time-spent tiers
  { id: "time-1h",   name: "One hour",     desc: "Spend a total of one hour typing.",      group: "Time", test: (p) => minutes(p) >= 60 },
  { id: "time-5h",   name: "Five hours",   desc: "Spend five hours typing.",               group: "Time", test: (p) => minutes(p) >= 300 },
  { id: "time-25h",  name: "Twenty-five hours", desc: "Type for 25 hours in all.", group: "Time", test: (p) => minutes(p) >= 25 * 60 },
  { id: "time-100h", name: "One hundred hours", desc: "Spend 100 hours typing.",            group: "Time", test: (p) => minutes(p) >= 100 * 60 },
  { id: "time-500h", name: "Five hundred hours", desc: "Spend 500 hours typing. Expert territory.", group: "Time", test: (p) => minutes(p) >= 500 * 60 },

  // ── Single-session endurance (consecutive minutes typing)
  { id: "endurance-10", name: "Ten-minute focus",    desc: "Type for 10 minutes in a single run.", group: "Endurance",
    test: (p) => (p.sessions || []).some((s) => ranFor(s) >= 600),
    requires: (s) => ranFor(s) >= 600 },
  { id: "endurance-60", name: "Hour of typing",      desc: "Type for an entire hour in one run.",  group: "Endurance",
    test: (p) => (p.sessions || []).some((s) => ranFor(s) >= 3600),
    requires: (s) => ranFor(s) >= 3600 },

  // ── Time-of-day flavor
  { id: "time-day-weekend", name: "Weekend typist", desc: "Complete a run on a Saturday or Sunday.", group: "Time of day",
    test: (p) => (p.sessions || []).some((s) => {
      try { const d = new Date(s.at).getDay(); return d === 0 || d === 6; } catch { return false; }
    }),
    requires: (s) => { try { const d = new Date(s.at).getDay(); return d === 0 || d === 6; } catch { return false; } } },

  // ── Accuracy tiers
  { id: "acc-99-medium",   name: "Steady at 99",   desc: "Reach 99% accuracy in a run of 200 characters or more.", group: "Accuracy",
    test: (p) => (p.sessions || []).some((s) => (s.acc || 0) >= 99 && (s.chars || 0) >= 200),
    requires: (s) => (s.acc || 0) >= 99 && (s.chars || 0) >= 200 },
  { id: "acc-100-1000",    name: "Spotless thousand", desc: "Reach 100% accuracy in a run of 1,000 characters or more.", group: "Accuracy",
    test: (p) => (p.sessions || []).some((s) => (s.acc || 0) >= 100 && (s.chars || 0) >= 1000),
    requires: (s) => (s.acc || 0) >= 100 && (s.chars || 0) >= 1000 },

  // ── Speed-tier challenge clears (matching the new tiered challenges)
  { id: "tier-bronze",   name: "Bronze tier",   desc: "Clear the Bronze speed challenge.",   group: "Challenges", test: (p) => won(p, "speed-tier-bronze") },
  { id: "tier-silver",   name: "Silver tier",   desc: "Clear the Silver speed challenge.",   group: "Challenges", test: (p) => won(p, "speed-tier-silver") },
  { id: "tier-gold",     name: "Gold tier",     desc: "Clear the Gold speed challenge.",     group: "Challenges", test: (p) => won(p, "speed-tier-gold") },
  { id: "tier-platinum", name: "Platinum tier", desc: "Clear the Platinum speed challenge.", group: "Challenges", test: (p) => won(p, "speed-tier-platinum") },
  { id: "tier-diamond",  name: "Diamond tier",  desc: "Clear the Diamond speed challenge.",  group: "Challenges", test: (p) => won(p, "speed-tier-diamond") },

  // ── Challenge clears (specific named challenges)
  { id: "challenge-perfect-100",  name: "Perfect hundred",  desc: "Clear Perfect 100 (100 words at 100%).", group: "Challenges", test: (p) => won(p, "perfect-100") },
  { id: "challenge-precision-50", name: "Precision keeper", desc: "Clear the Precision run.",              group: "Challenges", test: (p) => won(p, "precision-50") },
  { id: "challenge-stop-error",   name: "No mistakes",      desc: "Clear the Stop on error challenge.",    group: "Challenges", test: (p) => won(p, "stop-on-error") },
  { id: "challenge-no-backspace", name: "Forward only",     desc: "Clear the No backspace challenge.",     group: "Challenges", test: (p) => won(p, "no-backspace") },
  { id: "challenge-hour",         name: "An hour straight", desc: "Clear the Hour of power challenge.",    group: "Challenges", test: (p) => won(p, "hour-of-power") },
  { id: "challenge-1000-words",   name: "Word marathon",    desc: "Clear the 1,000 words challenge.",       group: "Challenges", test: (p) => won(p, "word-1000") },
  { id: "challenge-lightning",    name: "Faster than thought", desc: "Clear the Lightning 15s challenge.", group: "Challenges", test: (p) => won(p, "lightning-15") },
  { id: "challenge-alphabet",     name: "Alphabet master",  desc: "Clear the Alphabet sprint.",            group: "Challenges", test: (p) => won(p, "alphabet-sprint") },
  { id: "challenge-poetry",       name: "Poet typist",      desc: "Clear the Poetry run.",                 group: "Challenges", test: (p) => won(p, "poetry-run") },
  { id: "challenge-speech",       name: "Orator",           desc: "Clear the Famous speech challenge.",    group: "Challenges", test: (p) => won(p, "speech-run") },
  /* Zen was one of the first challenges and left them on 8 November
     2026 (it is a mode, and any run cleared it); the achievement asks
     for the others. Whoever earned it keeps it. */
  { id: "challenges-all-classic", name: "Classic complete", desc: `Clear all ${CLASSIC_CHALLENGES.length} original challenges.`, group: "Challenges",
    test: (p) => CLASSIC_CHALLENGES.every((id) => won(p, id)) },
  { id: "challenges-all-tiers",   name: "Tier ladder",      desc: "Clear every speed tier (Bronze through Diamond).", group: "Challenges",
    test: (p) => ["speed-tier-bronze","speed-tier-silver","speed-tier-gold","speed-tier-platinum","speed-tier-diamond"].every((id) => won(p, id)) },

  // ── Lesson-progress milestones (lesson IDs 1..500)
  { id: "lesson-foundation", name: "Foundation cleared",   desc: "Clear the home-row foundation lessons (1 to 9).", group: "Lessons",
    test: (p) => { try { for (let i = 1; i <= 9; i++) if (!hasLesson(p, i)) return false; return true; } catch { return false; } } },
  { id: "lesson-50",  name: "First fifty",   desc: "Clear 50 lessons.",  group: "Lessons",
    test: (p) => { try { let n=0; for (let i=1; i<=500; i++) if (hasLesson(p, i)) n++; return n>=50; } catch { return false; } } },
  { id: "lesson-100", name: "First hundred", desc: "Clear 100 lessons.", group: "Lessons",
    test: (p) => { try { let n=0; for (let i=1; i<=500; i++) if (hasLesson(p, i)) n++; return n>=100; } catch { return false; } } },
  { id: "lesson-250", name: "Halfway there", desc: "Clear 250 lessons.", group: "Lessons",
    test: (p) => { try { let n=0; for (let i=1; i<=500; i++) if (hasLesson(p, i)) n++; return n>=250; } catch { return false; } } },
  { id: "lesson-500", name: "Curriculum master", desc: "Clear all 500 lessons.", group: "Lessons",
    test: (p) => { try { for (let i=1; i<=500; i++) if (!hasLesson(p, i)) return false; return true; } catch { return false; } } },

  // ── Variety / coverage
  { id: "variety-langs-3",    name: "Multi-list", desc: "Practice from 3 different word lists.",  group: "Variety",
    test: (p) => langs(p).size >= 3, requires: (s) => !!s.lang },
  { id: "variety-langs-5",    name: "Diverse drills", desc: "Practice from 5 different word lists.", group: "Variety",
    test: (p) => langs(p).size >= 5, requires: (s) => !!s.lang },
  { id: "variety-langs-20",   name: "Curriculum tourist", desc: "Practice from 20 different word lists.", group: "Variety",
    test: (p) => langs(p).size >= 20, requires: (s) => !!s.lang },
  { id: "variety-drills-half", name: "Drill explorer", desc: "Practice with 35 different drills or more.", group: "Variety",
    test: (p) => {
      const drills = new Set((p.sessions || []).map((s) => s.drill).filter(Boolean));
      return drills.size >= 35;
    } },
  { id: "variety-fingers", name: "All ten fingers", desc: "Have samples on all 10 fingers in your per-finger map.", group: "Variety",
    test: (p) => {
      const pf = p.perFinger || {};
      const required = ["L_pinky","L_ring","L_middle","L_index","L_thumb","R_thumb","R_index","R_middle","R_ring","R_pinky"];
      return required.every((f) => (pf[f]?.n || 0) > 0);
    } },

  // ── Library-content tiers
  { id: "library-chars-10k", name: "First chapter",  desc: "Type 10,000 characters from the public-domain library.", group: "Library",
    test: (p) => libraryProgress(p).reduce((sum, b) => sum + (b.chars || 0), 0) >= 10000,
    requires: (s) => s.mode === "book" },
  { id: "library-chars-50k", name: "Bound volume",   desc: "Type 50,000 characters from the library.", group: "Library",
    test: (p) => libraryProgress(p).reduce((sum, b) => sum + (b.chars || 0), 0) >= 50000,
    requires: (s) => s.mode === "book" },
  { id: "library-chars-200k", name: "Full novel",    desc: "Type 200,000 characters from the library.", group: "Library",
    test: (p) => libraryProgress(p).reduce((sum, b) => sum + (b.chars || 0), 0) >= 200000,
    requires: (s) => s.mode === "book" },
  { id: "library-books-10",  name: "Ten authors",    desc: "Have typed paragraphs across 10 different books.", group: "Library",
    test: (p) => libraryProgress(p).filter((b) => b.typed && Object.keys(b.typed).length > 0).length >= 10,
    requires: (s) => s.mode === "book" },

  // ── Easter eggs / specials (secret)
  { id: "easter-fox", name: "Quick brown fox", desc: "Type the classic pangram in one run.", group: "Special", secret: true,
    test: (p) => (p.sessions || []).some((s) => /quick brown fox jumps over the lazy dog/i.test(s.target || "")),
    requires: (s) => /quick brown fox jumps over the lazy dog/i.test(s.target || "") },
  { id: "easter-pangram-2", name: "Sphinx of quartz", desc: "Type the 'Sphinx of black quartz' pangram.", group: "Special", secret: true,
    test: (p) => (p.sessions || []).some((s) => /sphinx of black quartz/i.test(s.target || "")),
    requires: (s) => /sphinx of black quartz/i.test(s.target || "") },
  { id: "easter-100-on-fox", name: "Fox runner", desc: "Hit 100 wpm on a pangram run.", group: "Special", secret: true,
    test: (p) => speedRuns(p).some((s) => (s.wpm || 0) >= 100 && /quick brown fox jumps over the lazy dog/i.test(s.target || "")),
    requires: (s) => fairSpeed(s) && (s.wpm || 0) >= 100 && /quick brown fox jumps over the lazy dog/i.test(s.target || "") },
  { id: "easter-leetspeak", name: "Pi mind", desc: "Type a run whose target contains the first 50 digits of pi.", group: "Special", secret: true,
    test: (p) => (p.sessions || []).some((s) => /3\.14159265358979323846264338327950288419716939937510/.test(s.target || "")),
    requires: (s) => /3\.14159265358979323846264338327950288419716939937510/.test(s.target || "") },
  { id: "easter-call-me-ishmael", name: "Call me Ishmael", desc: "Type the opening of Moby-Dick.", group: "Special", secret: true,
    test: (p) => (p.sessions || []).some((s) => /^Call me Ishmael/.test(s.target || "")),
    requires: (s) => /^Call me Ishmael/.test(s.target || "") },
  { id: "easter-zen-master", name: "Zen master", desc: "Complete a 30+ minute Zen run.", group: "Special", secret: true,
    test: (p) => (p.sessions || []).some((s) => s.mode === "zen" && ranFor(s) >= 1800),
    requires: (s) => s.mode === "zen" && ranFor(s) >= 1800 },
  { id: "easter-no-mistakes-1k", name: "Untouchable", desc: "1,000 or more characters at 100% accuracy with no backspace.", group: "Special", secret: true,
    test: (p) => (p.sessions || []).some((s) => (s.acc || 0) >= 100 && (s.chars || 0) >= 1000 && (s.backspaces || 0) === 0),
    requires: (s) => (s.acc || 0) >= 100 && (s.chars || 0) >= 1000 && (s.backspaces || 0) === 0 },
  { id: "easter-three-in-row", name: "Hat trick", desc: "Three runs in a row at 90+ wpm and 95+ accuracy.", group: "Special", secret: true,
    test: (p) => {
      const recent = (p.sessions || []).slice(0, 3);
      return recent.length === 3 && recent.every((s) => fairSpeed(s) && (s.wpm || 0) >= 90 && (s.acc || 0) >= 95);
    },
    requires: (s, p) => {
      const recent = (p.sessions || []).slice(0, 3);
      return recent.length === 3 && recent.every((x) => fairSpeed(x) && (x.wpm || 0) >= 90 && (x.acc || 0) >= 95);
    } },

  // ── Phase 2 expansion — 56 → ~120 ──────────────────────────────
  // New categories: extended streaks, big volume tiers, fine-grain
  // speed milestones, dawn/dusk hours, mode mastery, endurance,
  // streak recovery, social-ish, easter eggs. All predicates
  // operate on the existing profile shape (sessions[], lifetime,
  // daily, perKey, etc.) -- no new fields required.

  // ── Volume tiers (extended) ─────────────────────────────────────
  { id: "five-million-chars", name: "Five million", desc: "Type five million characters lifetime.", group: "Volume",
    test: (p) => (p.lifetime && p.lifetime.totalChars || 0) >= 5_000_000 },
  { id: "ten-million-chars", name: "Ten million", desc: "Type ten million characters lifetime.", group: "Volume",
    test: (p) => (p.lifetime && p.lifetime.totalChars || 0) >= 10_000_000 },
  { id: "hours-10", name: "Ten hours", desc: "Spend ten hours actively typing.", group: "Volume",
    test: (p) => (p.lifetime && p.lifetime.totalMs || 0) >= 10 * 3600 * 1000 },
  { id: "hours-50", name: "Fifty hours", desc: "Spend fifty hours actively typing.", group: "Volume",
    test: (p) => (p.lifetime && p.lifetime.totalMs || 0) >= 50 * 3600 * 1000 },
  { id: "hours-100", name: "Hundred hours", desc: "A hundred hours of focused typing.", group: "Volume",
    test: (p) => (p.lifetime && p.lifetime.totalMs || 0) >= 100 * 3600 * 1000 },

  // ── Accuracy tiers (extended) ───────────────────────────────────
  { id: "acc-99-5", name: "Razor-sharp", desc: "Reach 99.5% accuracy in a run of 50 words or more.", group: "Accuracy",
    test: (p) => (p.sessions || []).some((s) => (s.acc || 0) >= 99.5 && (s.chars || 0) >= 250) },
  { id: "acc-100-marathon", name: "Spotless long run", desc: "Reach 100% accuracy in a run of 500 characters or more.", group: "Accuracy",
    test: (p) => (p.sessions || []).some((s) => (s.acc || 0) >= 100 && (s.chars || 0) >= 500) },
  { id: "no-backspace-100", name: "First take", desc: "Finish a run of 100 characters or more without pressing Backspace.", group: "Accuracy",
    test: (p) => (p.sessions || []).some((s) => (s.chars || 0) >= 100 && (s.backspaces || 0) === 0) },

  // ── Time-of-day badges ──────────────────────────────────────────
  { id: "monday-morning", name: "Monday momentum", desc: "Practice on a Monday before 9 AM.", group: "Rituals",
    test: (p) => (p.sessions || []).some((s) => { try { const d = new Date(s.at); return d.getDay() === 1 && d.getHours() < 9; } catch { return false; } }) },

  // ── Endurance ───────────────────────────────────────────────────
  { id: "endurance-5min", name: "Five-minute push", desc: "Type for 5 minutes or more in one run.", group: "Endurance",
    test: (p) => (p.sessions || []).some((s) => (s.ms || 0) >= 5 * 60 * 1000) },
  { id: "endurance-15min", name: "Fifteen-minute push", desc: "Type for 15 minutes or more in one run.", group: "Endurance",
    test: (p) => (p.sessions || []).some((s) => (s.ms || 0) >= 15 * 60 * 1000) },
  { id: "endurance-30min", name: "Half-hour push", desc: "Type for 30 minutes or more in one run.", group: "Endurance",
    test: (p) => (p.sessions || []).some((s) => (s.ms || 0) >= 30 * 60 * 1000) },
  { id: "endurance-60min", name: "Hour-long push", desc: "Type for 60 minutes or more in one run.", group: "Endurance",
    test: (p) => (p.sessions || []).some((s) => (s.ms || 0) >= 60 * 60 * 1000) },

  // ── Variety ─────────────────────────────────────────────────────
  { id: "modes-5", name: "Mode explorer", desc: "Use five different practice modes.", group: "Variety",
    test: (p) => new Set((p.sessions || []).map((s) => s.mode).filter(Boolean)).size >= 5 },
  { id: "modes-all", name: "Mode collector", desc: "Use every practice mode at least once.", group: "Variety",
    test: (p) => {
      const modes = new Set((p.sessions || []).map((s) => s.mode).filter(Boolean));
      const required = ["time","words","quote","zen","custom","adaptive","idiom","poem"];
      return required.every((m) => modes.has(m));
    } },
  { id: "langs-3", name: "Polyglot starter", desc: "Practice in three different word sources.", group: "Variety",
    test: (p) => new Set((p.sessions || []).map((s) => s.lang).filter(Boolean)).size >= 3 },
  { id: "authors-5", name: "Curator", desc: "Type quotes from five different authors.", group: "Variety",
    test: (p) => {
      const authors = new Set();
      (p.corpusProgress && p.corpusProgress.quote ? Object.keys(p.corpusProgress.quote) : []).forEach((id) => authors.add(id.split("-")[1] || id));
      return authors.size >= 5;
    } },

  // ── Mode mastery ────────────────────────────────────────────────
  { id: "quote-25", name: "Quote collector", desc: "Complete twenty-five different quotes.", group: "Mastery",
    test: (p) => Object.keys((p.corpusProgress && p.corpusProgress.quote) || {}).length >= 25 },
  { id: "quote-100", name: "Quote scholar", desc: "Complete one hundred different quotes.", group: "Mastery",
    test: (p) => Object.keys((p.corpusProgress && p.corpusProgress.quote) || {}).length >= 100 },
  { id: "idiom-25", name: "Phrase keeper", desc: "Complete twenty-five different idioms.", group: "Mastery",
    test: (p) => Object.keys((p.corpusProgress && p.corpusProgress.idiom) || {}).length >= 25 },
  { id: "poem-10", name: "Verse keeper", desc: "Complete ten public-domain poems.", group: "Mastery",
    test: (p) => Object.keys((p.corpusProgress && p.corpusProgress.poem) || {}).length >= 10 },
  { id: "poem-25", name: "Verse scholar", desc: "Complete twenty-five public-domain poems.", group: "Mastery",
    test: (p) => Object.keys((p.corpusProgress && p.corpusProgress.poem) || {}).length >= 25 },
  { id: "books-1", name: "First chapter", desc: "Start typing a book from the library.", group: "Mastery",
    test: (p) => libraryProgress(p).length >= 1 },
  { id: "books-5", name: "Five-book shelf", desc: "Begin five different books.", group: "Mastery",
    test: (p) => libraryProgress(p).length >= 5 },

  // ── Streak recovery + comebacks ────────────────────────────────
  { id: "from-the-pit", name: "From the pit", desc: "After a run under 60% accuracy, reach 90% within three runs.", group: "Growth",
    test: (p) => {
      const sessions = [...(p.sessions || [])].sort((a, b) => new Date(a.at) - new Date(b.at));
      for (let i = 0; i < sessions.length; i++) {
        if ((sessions[i].acc || 100) < 60) {
          for (let j = i + 1; j < Math.min(sessions.length, i + 4); j++) {
            if ((sessions[j].acc || 0) >= 90) return true;
          }
        }
      }
      return false;
    } },

  // ── Easter eggs (revealed only when unlocked) ───────────────────
  { id: "easter-alphabet", name: "Full alphabet", desc: "Type a run containing every letter of the alphabet.", group: "Special", secret: true,
    test: (p) => (p.sessions || []).some((s) => {
      const target = (s.target || "").toLowerCase();
      return /a/.test(target) && /b/.test(target) && /c/.test(target) && /d/.test(target) && /e/.test(target) &&
             /f/.test(target) && /g/.test(target) && /h/.test(target) && /i/.test(target) && /j/.test(target) &&
             /k/.test(target) && /l/.test(target) && /m/.test(target) && /n/.test(target) && /o/.test(target) &&
             /p/.test(target) && /q/.test(target) && /r/.test(target) && /s/.test(target) && /t/.test(target) &&
             /u/.test(target) && /v/.test(target) && /w/.test(target) && /x/.test(target) && /y/.test(target) && /z/.test(target);
    }) },
  { id: "easter-leap", name: "Leap day", desc: "Practice on February 29.", group: "Special", secret: true,
    test: (p) => (p.sessions || []).some((s) => { try { const d = new Date(s.at); return d.getMonth() === 1 && d.getDate() === 29; } catch { return false; } }) },
  { id: "easter-pi", name: "Pi day", desc: "Practice on March 14.", group: "Special", secret: true,
    test: (p) => (p.sessions || []).some((s) => { try { const d = new Date(s.at); return d.getMonth() === 2 && d.getDate() === 14; } catch { return false; } }) },
  { id: "easter-newyear", name: "Resolution kept", desc: "Practice on January 1.", group: "Special", secret: true,
    test: (p) => (p.sessions || []).some((s) => { try { const d = new Date(s.at); return d.getMonth() === 0 && d.getDate() === 1; } catch { return false; } }) },
  { id: "easter-friday-13", name: "Unlucky day", desc: "Practice on Friday the 13th.", group: "Special", secret: true,
    test: (p) => (p.sessions || []).some((s) => { try { const d = new Date(s.at); return d.getDay() === 5 && d.getDate() === 13; } catch { return false; } }) },

  // ── Games ──────────────────────────────────────────────────
  /* From each game's own results, gameStats.byMode (games/shell.js),
     a modest set per game (plans/achievements.md, phase 4). Celebrated
     only at the end of a game's round; a practice run that finds one
     already true adds it quietly. */
  { id: "game-first-round", name: "First round", desc: "Finish a round of any game.", group: "Games",
    test: (p) => gameModes(p).some(([, m]) => (Number(m.rounds) || 0) > 0), requires: fromGame },
  { id: "game-catch-25", name: "Steady hands", desc: "Catch 25 words in a row in Catch the Word.", group: "Games",
    test: (p) => gameModes(p, /^catch-/).some(([, m]) => (Number(m.bestStreak) || 0) >= 25), requires: fromGame },
  { id: "game-catch-50", name: "Word catcher", desc: "Catch 50 words in one round of Catch the Word.", group: "Games",
    test: (p) => gameModes(p, /^catch-/).some(([, m]) => (Number(m.bestCount) || 0) >= 50), requires: fromGame },
  { id: "game-race-60", name: "Ghost at 60", desc: "Beat the 60 wpm ghost in Typing Race.", group: "Games",
    test: (p) => raceWon(p, "race-medium"), requires: fromGame },
  { id: "game-race-100", name: "Ghost at 100", desc: "Beat the 100 wpm ghost in Typing Race.", group: "Games",
    test: (p) => raceWon(p, "race-pro"), requires: fromGame },
  { id: "game-boss-win", name: "Gauntlet", desc: "Defeat all five bosses in Boss Battle.", group: "Games",
    test: (p) => gameModes(p, /^boss-/).some(([, m]) => (Number(m.wins) || 0) > 0), requires: fromGame },
  { id: "game-boss-hard", name: "Hard gauntlet", desc: "Defeat all five bosses in Boss Battle on Hard.", group: "Games",
    test: (p) => gameModes(p, /^boss-hard$/).some(([, m]) => (Number(m.wins) || 0) > 0), requires: fromGame },
  { id: "game-storm-30", name: "Storm chaser", desc: "Clear 30 fragments in one round of Punctuation Storm.", group: "Games",
    test: (p) => gameModes(p, /^storm/).some(([, m]) => (Number(m.bestCount) || 0) >= 30), requires: fromGame },
  /* Star Shooter (release 110): the pieces of a split asteroid count. */
  { id: "game-stars-40", name: "Clear skies", desc: "Destroy 40 asteroids in one round of Star Shooter.", group: "Games",
    test: (p) => gameModes(p, /^stars-/).some(([, m]) => (Number(m.bestCount) || 0) >= 40), requires: fromGame },
  /* Word Tetris (release 121): rows cleared in one round. */
  { id: "game-tetris-10", name: "Full rows", desc: "Clear 10 rows in one round of Word Tetris.", group: "Games",
    test: (p) => gameModes(p, /^tetris-/).some(([, m]) => (Number(m.bestCount) || 0) >= 10), requires: fromGame },
  /* Word Snake (release 122): words eaten in one round. */
  { id: "game-snake-25", name: "Long snake", desc: "Eat 25 words in one round of Word Snake.", group: "Games",
    test: (p) => gameModes(p, /^snake-/).some(([, m]) => (Number(m.bestCount) || 0) >= 25), requires: fromGame },
  /* Typing Golf (release 123): every hole of a round at par. */
  { id: "game-golf-clean", name: "Clean card", desc: "Play all nine holes of Typing Golf at par.", group: "Games",
    test: (p) => gameModes(p, /^golf-/).some(([, m]) => (Number(m.bestCount) || 0) >= 9), requires: fromGame },
];

/* Evaluate a profile snapshot. Returns { unlocked, earned }.
   `unlocked` reflects every achievement whose state predicate passes
   (used to paint the grid). `earned` is the subset that just newly
   unlocked AND -- when the achievement has a `requires(session)`
   predicate -- whose qualifying activity happened in THIS session.
   That second filter prevents new or retro-applied achievements from
   firing celebration toasts during unrelated sessions (e.g., a
   "First paragraph" book achievement spawning during a word-list
   drill just because the user happened to type a book paragraph
   weeks ago). */
/* `unlocked` is everything this profile holds: what it held before, and
   whatever passes now. An achievement, once earned, is never taken away.
   This used to return only what passed at this moment, and the caller
   stored that, so a broken streak, a cleared list or a run falling out
   of the history removed badges people had earned, and the next sync
   brought them back again (achievements survey, 2026-10-15).
   `added` is what is new in this pass, celebrated or not, so the caller
   can date it; `earned` is the part of it to celebrate. */
export function evaluate(profile, currentSession) {
  const have = new Set((profile.achievements || []).filter((id) => typeof id === "string"));
  const unlockedSet = new Set(have);
  const addedSet = new Set();
  const earnedSet = new Set();
  const seen = new Set();
  /* An id that was a second name for another (ALIASES) brings the one
     kept with it, quietly: it was earned, and only its name has gone. */
  for (const [old, kept] of Object.entries(ALIASES)) {
    if (have.has(old) && !unlockedSet.has(kept)) { unlockedSet.add(kept); addedSet.add(kept); have.add(kept); }
  }
  for (const a of ACHIEVEMENTS) {
    // Defensive dedupe: the catalog has grown over time and some
    // ids ended up defined more than once. Skip any id we've
    // already processed this pass so the celebration panel can
    // never show the same achievement three times.
    if (seen.has(a.id) || have.has(a.id)) continue;
    let pass = false;
    try { pass = !!a.test(profile); } catch { pass = false; }
    if (!pass) continue;
    seen.add(a.id);
    unlockedSet.add(a.id);
    addedSet.add(a.id);
    // Newly unlocked. Decide whether to celebrate it or absorb it
    // silently. If the achievement specifies a `requires` predicate
    // and we have a current session, the session must match.
    let celebrate = true;
    if (a.requires && currentSession) {
      try { celebrate = !!a.requires(currentSession, profile); }
      catch { celebrate = false; }
    } else if (a.requires && !currentSession) {
      // Evaluation outside a session context (e.g., page load) --
      // suppress the celebration; the achievement still goes into
      // unlocked so the grid shows it as earned.
      celebrate = false;
    }
    if (celebrate) earnedSet.add(a.id);
  }
  return { unlocked: [...unlockedSet], added: [...addedSet], earned: [...earnedSet] };
}

/* Ids that were second names for an achievement kept under another id
   (achievements plan, phase 2, item 1; 1 November 2026). Each tested
   the same thing as the one it points to, or within an hour of it, and
   was shown as a second tile with the same name. A profile that holds
   one keeps it, and evaluate() adds the kept id beside it. */
export const ALIASES = {
  "time-day-early-bird": "early-bird",
  "time-day-lunch": "lunch-break",
  "time-day-night-owl": "night-owl",
};

export function byId(id) { return ACHIEVEMENTS.find((a) => a.id === id) || null; }
