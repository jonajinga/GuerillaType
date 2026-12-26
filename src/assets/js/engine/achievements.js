/* Achievements catalog and evaluator. Each achievement is a pure
   predicate against a profile snapshot. evaluate() returns the IDs that
   are now unlocked but weren't before, so callers can fire celebration
   toasts. */

import { bestYearTotal, allMonthsMet } from "./periodic.js";
import { isOutsideLibrarySlug } from "./book-structure.js";
import { quoteIdsOf, entriesOf } from "./collection-items.js";
import { CHALLENGE_ALIASES, CHALLENGE_FAMILIES, challengeFamilyOf, dayRuns, resolveDrillId, drillRecipe } from "./catalog.js";
import { STAGES, COURSE_STAGES, stageIds, RETIRED_LESSONS } from "./course.js";
import { KINDS as PUZZLE_KIND_MAP } from "../puzzles/kinds.js";
import { quoteAuthor } from "./quote-authors.js";
import { countsAsRun, fairSpeed, tallySum, tallyField } from "./run-counts.js";
import { paidView } from "./paid.js";

const minutes = (p) => Math.floor((p.lifetime?.totalMs || 0) / 60_000);
/* Runs completed, for the run-count tiers: the runs less those too
   short to count (engine/run-counts.js; lifetime.shortRuns, kept from
   release 206 on, so the count a profile held then stands). */
const sessions = (p) => Math.max(0, (Number(p.lifetime?.sessions) || 0) - (Number(p.lifetime?.shortRuns) || 0));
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
const accReached = (p, n) => runList(p).some((s) => s && !s.suspect && (Number(s.acc) || 0) >= n);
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
/* The word lists typed. A mix (engine/list-mix.js) is no list of its
   own, and typing one word from each of ten is not typing ten lists. */
const langs = (p) => new Set(runList(p).map((s) => s.lang).filter((l) => l && !/^mix\./.test(l)));
/* A run whose speed is no fair measure: a test ended early (a sprint of
   a few seconds can be very fast) or paused (two short runs with a rest
   between). It is saved and listed, and earns no speed achievement
   (the owner's decision of 1 November 2026; engine/test-rules.js). Runs
   from before the reason was kept have none, and count as before. */
/* A run typed with test modifiers (engine/modifiers.js) is no fair
   measure either: backward words or a hidden line make another test,
   and a modified run earns no speed achievement (the owner's decision
   of 1 November 2026). */
/* fairSpeed (engine/run-counts.js): not ended early, not paused, no modifier.
   A speed achievement also needs a run of SPEED_CHARS characters or
   more, the minimum the clean-run ones always had (release 243), so a
   burst of a few words earns none; each one's description says so. */
const SPEED_CHARS = 100;
const fastRun = (s) => fairSpeed(s) && (Number(s && s.chars) || 0) >= SPEED_CHARS;
const speedRuns = (p) => allRuns(p).filter(fastRun);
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
/* The course's lessons, and every numbered lesson a pass can be saved
   under: the course's and the retired ones (engine/course.js), whose
   passes stay passed (release 247). */
const COURSE_IDS = STAGES.flatMap((s) => stageIds(s));
const LESSON_IDS = [...COURSE_IDS, ...Object.keys(RETIRED_LESSONS).map(Number)];
const lessonClears = (p) => {
  let n = 0;
  for (const i of LESSON_IDS) if (hasLesson(p, i)) n++;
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

/* ── What the catalog of November 22, 2026 reads ──────────────────────
   The owner asked for many more achievements, and for no group to hold
   only one (November 22, 2026). Every one below is judged from what a
   profile already keeps, so each unlocks for whatever the profile
   proves, on the next run or round after the catalog grew:

     sessions        the runs kept (up to SESSIONS_CAP, newest first):
                     mode, list, layout, rules, modifiers, speed,
                     accuracy, consistency, touch, script, dictation,
                     the reason a test set no best ("ranked")
     daily, hourly   every day and every local hour with runs in it,
                     never trimmed, added up across devices by sync
     gameStats       each game mode's rounds, wins, best count, combo
     puzzleBests     the best of each mode on /modes/
     enduranceBests  the best of each endurance length ("t:1800")
     testBests       a personal best per setup, and per quote ("qid:")
     corpusProgress  the quotes, poems, idioms, parables, dialogue
                     passages and dictionary entries typed to the end
     bookProgress    the library's paragraphs typed, by chapter
     lessonBests, drillBests, challengeBests, dailyChallenges
     letters, collections, pins

   No new counter was needed. A flagged run counts toward none of them. */
const allRuns = (p) => (Array.isArray(p && p.sessions) ? p.sessions : []).filter((s) => s && typeof s === "object" && !s.suspect);
/* The runs that count toward an achievement of runs (the owner,
   November 29, 2026, release 206): 15 seconds, ten words, or a whole
   text (engine/run-counts.js), so a one-word perfect test earns
   nothing. The speed achievements read allRuns through speedRuns
   (fairSpeed) and the achievements of characters and time keep their
   own minimums, as they had. */
const runList = (p) => allRuns(p).filter(countsAsRun);
const modeCount = (p, mode) => runList(p).filter((s) => s.mode === mode).length;
/* A count of runs that is not bounded by the runs a profile keeps
   (release 243): the larger of the kept runs that pass and the day's
   tally of them (engine/run-counts.js, tallyRun), which every day from
   release 243 on keeps and sync adds up. The kept runs count the days
   from before; the tallies the runs that have left the kept list.
   An achievement once earned stays earned whatever this says. */
const keptOrTally = (p, ok, field) => Math.max(runList(p).filter(ok).length, tallySum(p, field));
const isMode = (mode) => (s) => !!s && s.mode === mode;
const kindsTyped = (p) => new Set(runList(p).map((s) => s.mode).filter((m) => typeof m === "string" && m));
/* A word list's language is the two letters its id begins with
   ("es-1k", "en-field-law"); a code list ("code-js") has none. */
const realLang = (id) => { const m = /^([a-z]{2})-/.exec(String(id || "")); return m ? m[1] : null; };
const realLangs = (p) => new Set(runList(p).map((s) => realLang(s.lang)).filter(Boolean));
const codeLists = (p) => new Set(runList(p).map((s) => String(s.lang || "")).filter((l) => /^code-[a-z]+$/.test(l)));
/* The lists written right to left (src/_data/languages.js, RTL_SCRIPTS):
   Arabic, Persian, Urdu and Hebrew. */
const RTL_LANGS = new Set(["ar", "fa", "ur", "he"]);
const layoutsTyped = (p) => new Set(runList(p).map((s) => s.layout).filter((l) => typeof l === "string" && l));
/* A run's modifiers by id: "hideAhead_3.mirror" is hideAhead and mirror. */
const modsOf = (s) => (typeof (s && s.mods) === "string" && s.mods ? s.mods.split(".").map((x) => x.split("_")[0]).filter(Boolean) : []);
const modsTried = (p) => new Set(runList(p).flatMap(modsOf));
const ranked = (s) => !!s && s.noBest === "ranked";
/* A live race's run and a duel's (release 538, `vs`). */
const liveRace = (s) => !!s && s.vs === "live";
const duelRun = (s) => !!s && s.vs === "duel";
/* Fast and clean in one fair run of 100 characters or more. */
const cleanAt = (p, wpm, acc) => speedRuns(p).some((s) => !s.suspect && (Number(s.wpm) || 0) >= wpm && (Number(s.acc) || 0) >= acc && (Number(s.chars) || 0) >= 100);
const cleanAtRun = (wpm, acc) => (s) => fairSpeed(s) && (Number(s.wpm) || 0) >= wpm && (Number(s.acc) || 0) >= acc && (Number(s.chars) || 0) >= 100;
/* The most runs in a row, in the order they were typed, that pass. */
function inARow(p, ok, runs = runList(p)) {
  const list = runs.slice().sort((a, b) => String(a.at || "").localeCompare(String(b.at || "")));
  let best = 0, run = 0;
  for (const s of list) { run = ok(s) ? run + 1 : 0; if (run > best) best = run; }
  return best;
}

/* Days with runs in them, as "YYYY-MM-DD", oldest first (a day with
   only game rounds has none, as the streak has it). */
function practiceDays(p) {
  const d = p && p.daily && typeof p.daily === "object" ? p.daily : {};
  return Object.keys(d).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && d[k] && Number(d[k].sessions) > 0).sort();
}
const dayNum = (iso) => Math.round(Date.parse(iso + "T00:00:00Z") / 86400000);
const weekdayOf = (iso) => new Date(iso + "T00:00:00Z").getUTCDay();
/* A week runs Monday to Sunday; day 0 of the count was a Thursday. */
const weekOf = (iso) => Math.floor((dayNum(iso) + 3) / 7);
/* The longest stretch of days with no run, between two days with runs. */
function longestGap(p) {
  const days = practiceDays(p);
  let gap = 0;
  for (let i = 1; i < days.length; i++) gap = Math.max(gap, dayNum(days[i]) - dayNum(days[i - 1]) - 1);
  return gap;
}
/* How many separate streaks reached `len` days. */
function streaksOf(p, len) {
  const days = practiceDays(p);
  let n = 0, run = 0;
  for (let i = 0; i < days.length; i++) {
    run = i > 0 && dayNum(days[i]) - dayNum(days[i - 1]) === 1 ? run + 1 : 1;
    if (run === len) n++;
  }
  return n;
}
const dayMax = (p, field) => { const d = (p && p.daily) || {}; return practiceDays(p).reduce((m, k) => Math.max(m, Number(d[k][field]) || 0), 0); };
/* A day's runs that count: its runs less its short ones (`short`,
   engine/run-counts.js, from release 206 on). */
const dayRunsMax = (p) => { const d = (p && p.daily) || {}; return practiceDays(p).reduce((m, k) => Math.max(m, (Number(d[k].sessions) || 0) - (Number(d[k].short) || 0)), 0); };
/* Runs by the local hour they were typed in (profile.hourly). */
function hourRuns(p, counted = false) {
  const out = new Array(24).fill(0);
  for (const [k, v] of Object.entries((p && p.hourly) || {})) {
    const m = /T(\d{2})$/.exec(k);
    /* `counted`: the runs less the short ones (engine/run-counts.js). */
    if (m && v && Number(v.sessions) > 0 && Number(m[1]) < 24) out[Number(m[1])] += Math.max(0, Number(v.sessions) - (counted ? Number(v.short) || 0 : 0));
  }
  return out;
}
/* Runs from the hour `from` up to the hour `to`, across midnight when
   `to` is the smaller. */
const runsBetween = (p, from, to) => hourRuns(p, true).reduce((n, c, h) => n + ((from < to ? h >= from && h < to : h >= from || h < to) ? c : 0), 0);
const hourOfRun = (s) => { const d = new Date(s && s.at); return isNaN(d) ? -1 : d.getHours(); };
const runIn = (from, to) => (s) => { const h = hourOfRun(s); return h >= 0 && (from < to ? h >= from && h < to : h >= from || h < to); };

/* The games' modes, as games/shell.js keeps them in gameStats.byMode
   (src/_data/games.js, `key`; check-achievements holds the two in step). */
export const GAME_KEYS = {
  catch: ["catch-classic-90", "catch-sprint", "catch-defuse-90", "catch-classic", "catch-defuse"],
  race: ["race-easy", "race-medium", "race-hard", "race-pro", "race-best"],
  boss: ["boss-battle", "boss-calm"],
  storm: ["storm-mixed-90", "storm-prose-90", "storm-code-90", "storm-numbers", "storm", "storm-prose", "storm-code"],
  stars: ["stars-classic", "stars-sprint"],
  golf: ["golf-short", "golf-long", "golf-daily"],
  skyline: ["skyline-classic", "skyline-sprint"],
  ciphers: ["ciphers-classic", "ciphers-sprint", "ciphers-daily"],
  fireworks: ["fireworks-show", "fireworks-endless"],
  fire: ["fire-short", "fire-long", "fire-calm", "fire-tonight", "fire-watch"],
  starbystar: ["starbystar-figure", "starbystar-daily", "starbystar-north", "starbystar-south"],
  worldbyworld: ["worldbyworld-world"],
  offtheearth: ["offtheearth-chapter"],
  crew: ["crew-mail"],
  comingtolight: ["comingtolight-picture", "comingtolight-daily"],
};
/* Catch the Word's three modes, Classic and Defuse in either length. */
export const CATCH_MODES = [["catch-classic-90", "catch-classic"], ["catch-sprint"], ["catch-defuse-90", "catch-defuse"]];
/* Punctuation Storm's four modes, each in either length: 90 seconds, or
   endless, as every storm was until December 22, 2026. */
export const STORM_MODES = [["storm", "storm-mixed-90"], ["storm-prose", "storm-prose-90"], ["storm-code", "storm-code-90"], ["storm-numbers"]];
/* Fireworks' two: a show, which took the place of three, and Endless. */
export const FIREWORKS_MODES = [["fireworks-show", "fireworks-square", "fireworks-harbor", "fireworks-fair"], ["fireworks-endless"]];
const ALL_GAME_KEYS = Object.values(GAME_KEYS).flat();
/* Every mode of every game, a mode of two lengths being one. */
export const ALL_MODES = Object.entries(GAME_KEYS).flatMap(([g, keys]) => (g === "catch" ? CATCH_MODES : g === "storm" ? STORM_MODES : g === "fireworks" ? FIREWORKS_MODES : keys.map((k) => [k])));
/* One sentence for every game: the number of its modes, and its name. */
const allModes = (n, game) => `Finish a round in each of the ${n} modes of ${game}.`;

/* The modes of the games that were retired (Word Stack and Word Snake,
   release 127). Their bests stay in a profile as they were saved; their
   achievements stay in the catalog, marked `retired` (below). */
export const RETIRED_GAME_KEYS = {
  stack: ["stack-classic", "stack-sprint"],
  snake: ["snake-classic", "snake-calm"],
};
/* A mode that was retired while its game stayed: Star Shooter's Survival,
   which gave way to Keep the Fire, and Boss Battle's Normal and Hard, which
   its rebuilding replaced. What was done in one still counts toward its
   game's bests and totals; no achievement asks for it. */
export const RETIRED_MODE_KEYS = { stars: ["stars-survival"], boss: ["boss-normal", "boss-hard"], fireworks: ["fireworks-square", "fireworks-harbor", "fireworks-fair"] };
/* Fireworks' Show took the place of a show in each of three places, and a
   round in any of those was one in it (games/kept.js). */
const placesOf = (p) => { const f = ((p && p.gameStats) || {}).fireworks; return new Set([...(f && Array.isArray(f.places) ? f.places : []), ...RETIRED_MODE_KEYS.fireworks.filter((k) => gameSum(p, [k], "rounds") > 0).map((k) => k.slice(10))]).size; };
/* The record, Typing Race's ghost that is the fastest run posted on a text.
   Only the build with accounts has it, so it stands apart: no achievement
   asks for it, and a round or a win there counts toward Typing Race's. */
export const RECORD_KEY = "race-record";
const RACE_EVER = [...GAME_KEYS.race, RECORD_KEY];
const keysOfGame = (id) => id === "race" ? RACE_EVER : [...GAME_KEYS[id], ...(RETIRED_MODE_KEYS[id] || [])];
const STARS_EVER = [...GAME_KEYS.stars, ...RETIRED_MODE_KEYS.stars];
const GAME_KEYS_EVER = [...ALL_GAME_KEYS, RECORD_KEY, ...Object.values(RETIRED_MODE_KEYS).flat()];
/* A count in a sentence: a word under ten, figures from ten. */
const countWord = (n) => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][n] || n.toLocaleString("en-US");
const keysRe = (keys) => new RegExp(`^(?:${keys.join("|")})$`);
const gameSum = (p, keys, field) => gameModes(p, keysRe(keys)).reduce((t, [, m]) => t + (Number(m[field]) || 0), 0);
const gameMax = (p, keys, field) => gameModes(p, keysRe(keys)).reduce((t, [, m]) => Math.max(t, Number(m[field]) || 0), 0);
const shellCount = (p) => { const f = ((p && p.gameStats) || {}).fireworks; return f && Array.isArray(f.shells) ? new Set(f.shells).size : 0; };
const figuresFound = (p, game = "starbystar") => { const f = ((p && p.gameStats) || {})[game]; return f && f.figures && typeof f.figures === "object" ? Object.values(f.figures).filter((v) => v && Number(v.n) > 0).length : 0; };
/* Off the Earth: how many lines of a chapter can be clear, which is all but the
   line for the dead (npm run off-the-earth holds it to the chapters). */
export const CHAPTER_LINES = Object.freeze({ first: 16, moon: 16 });
/* A round in each mode, in either of its lengths. */
const playedEach = (p, modes) => modes.every((keys) => gameSum(p, keys, "rounds") > 0);
const playedAll = (p, keys) => keys.every((k) => gameSum(p, [k], "rounds") > 0);
const gameDays = (p) => Object.values((p && p.daily) || {}).filter((b) => b && Number(b.games) > 0).length;
const gameHours = (p) => Object.values((p && p.daily) || {}).reduce((t, b) => t + (Number(b && b.gameMs) || 0), 0) / 3600000;

/* The best of a mode on /modes/, any choice and rules (pages/puzzle-run.js,
   "proverb:standard"), or -1 for none. */
const puzzleBest = (p, kind) => Object.entries((p && p.puzzleBests) || {}).reduce((t, [k, v]) => ((k === kind || k.startsWith(kind + ":")) && v && typeof v === "object" ? Math.max(t, Number(v.wpm) || 0) : t), -1);
/* Mental math's best, any choice and rules: problems right a minute,
   or -1 for none. */
const mathBest = (p) => Object.entries((p && p.puzzleBests) || {}).reduce((t, [k, v]) => (k.startsWith("math:") && v && typeof v === "object" ? Math.max(t, Number(v.ppm) || 0) : t), -1);
/* The best of an endurance length (pages/endurance-run.js), or -1. */
const enduranceBest = (p, secs) => { const b = ((p && p.enduranceBests) || {})[`t:${secs}`]; return b && typeof b === "object" ? Number(b.wpm) || 0 : -1; };
/* Personal bests: the setups of timed and word tests that hold one, and
   the quotes that hold their own. */
const setupBests = (p) => Object.keys((p && p.testBests) || {}).filter((k) => /^(?:time|words):/.test(k)).length;
const quoteBests = (p) => new Set(Object.keys((p && p.testBests) || {}).filter((k) => k.startsWith("qid:")).map((k) => k.split("|")[0])).size;
const hasKindBest = (p, mode) => Object.keys((p && p.testBests) || {}).some((k) => k.startsWith(`${mode}:`));
/* Every mode on More modes counts each of them; a mode marked
   badges: false (Number pad, release 217) has no achievements of its
   own yet. */
const PUZZLE_KINDS = Object.keys(PUZZLE_KIND_MAP);
const corpusCount = (p, kind) => Object.keys(((p && p.corpusProgress) || {})[kind] || {}).length;

/* The library's paragraphs typed: in all, in one book, and the chapters
   with any typed ("<chapter>:<paragraph>" keys). */
const libKeys = (p) => libraryProgress(p).map((b) => Object.keys((b && b.typed) || {}));
const libParagraphs = (p) => libKeys(p).reduce((t, k) => t + k.length, 0);
const libMostInBook = (p) => libKeys(p).reduce((m, k) => Math.max(m, k.length), 0);
const libChapters = (p) => libKeys(p).reduce((t, k) => t + new Set(k.map((x) => x.split(":")[0])).size, 0);
const libBooks = (p) => libKeys(p).filter((k) => k.length > 0).length;
/* A run of a book of the library (a speech is one), by the book its
   link names (session-recorder.js keeps it), or of the mode "book". */
const libSlug = (s) => !!(s && s.link && typeof s.link.bookSlug === "string" && s.link.bookSlug && !isOutsideLibrarySlug(s.link.bookSlug));
const fromBook = (s) => !!s && (s.mode === "book" || libSlug(s));
/* The characters typed from the library, from the runs kept: a book's
   record keeps paragraphs, not characters. */
const libChars = (p) => allRuns(p).filter(libSlug).reduce((t, s) => t + (Number(s.chars) || 0), 0);

/* After a run whose accuracy `bad` accepts, one at `good`% or better
   within the next three runs, in the order they were typed. */
function afterBad(p, bad, good) {
  const list = runList(p).slice().sort((a, b) => String(a.at || "").localeCompare(String(b.at || "")));
  for (let i = 0; i < list.length; i++) {
    if (!bad(Number(list[i].acc) || 0)) continue;
    for (let j = i + 1; j < Math.min(list.length, i + 4); j++) if ((Number(list[j].acc) || 0) >= good) return true;
  }
  return false;
}

/* The numbered lessons passed: those with a best (a best is kept only
   for a pass) and those the lesson record shows passed. The record
   keeps the latest results only, and holds a text of your own pinned as
   a lesson too, which is no lesson of the course. */
function lessonsPassed(p) {
  const ids = new Set(Object.keys((p && p.lessonBests) || {}).filter((k) => /^\d+$/.test(k) && p.lessonBests[k]));
  for (const r of (Array.isArray(p && p.lessonResults) ? p.lessonResults : [])) if (r && r.passed && /^\d+$/.test(String(r.lessonId))) ids.add(String(r.lessonId));
  return ids.size;
}

/* What a run typed and how it typed it, which a saved run does not keep
   (session-recorder.js gives them to the run being judged, and stores
   neither): the text typed, to where the cursor stopped, and the
   presses of Backspace. An achievement with `run` is judged on them. */
const typedOf = (s) => (s && typeof s.typedText === "string" ? s.typedText : "");
const noBackspace = (s) => !!s && Number.isFinite(s.backspaces) && s.backspaces === 0;
const PI_50 = "3.14159265358979323846264338327950288419716939937510";
/* The site's pangrams, as src/data/pangrams.json lists them
   (check-achievements holds the two in step), and a text squashed to
   its letters, so case, spaces and punctuation do not matter. */
export const PANGRAMS = [
  "the quick brown fox jumps over the lazy dog",
  "pack my box with five dozen liquor jugs",
  "how vexingly quick daft zebras jump",
  "sphinx of black quartz, judge my vow",
  "the five boxing wizards jump quickly",
  "amazingly few discotheques provide jukeboxes",
  "jackdaws love my big sphinx of quartz",
  "the job requires extra pluck and zeal from every young wage earner",
  "we promptly judged antique ivory buckles for the next prize",
  "a quick movement of the enemy will jeopardize six gunboats",
];
const squash = (t) => String(t || "").toLowerCase().replace(/[^a-z]/g, "");

/* Lessons: the stage cleared when every lesson of it is (engine/course.js). */
const stageLessons = (stage) => stage.ranges.reduce((t, [lo, hi]) => t + hi - lo + 1, 0);
const stageCleared = (p, stage) => stage.ranges.every(([lo, hi]) => { for (let i = lo; i <= hi; i++) if (!hasLesson(p, i)) return false; return true; });
const lessonBestWpm = (p) => Object.entries((p && p.lessonBests) || {}).reduce((m, [k, v]) => (/^\d+$/.test(k) && v ? Math.max(m, Number(v.wpm) || 0) : m), 0);

const liveCollections = (p) => (Array.isArray(p && p.collections) ? p.collections : []).filter((c) => c && typeof c === "object" && !c.deleted);
const livePins = (p) => Object.values((p && p.pins) || {}).filter((x) => x && typeof x === "object" && !x.deleted).length;

/* Every achievement there is, in both builds. ACHIEVEMENTS, below, is
   the catalog of the build this page came from. */
export const ALL_ACHIEVEMENTS = [
  // ── First steps ─────────────────────────────────────────────
  { id: "first-session", name: "First keystroke", desc: "Complete your first run.", group: "First steps",
    test: (p) => sessions(p) >= 1 },
  { id: "first-1k-chars", name: "First thousand", desc: "Type 1,000 characters in all.", group: "First steps", retired: true, sameAs: "vol-1k",
    test: (p) => chars(p) >= 1000 },
  { id: "ten-k-chars", name: "Ten thousand", desc: "Type 10,000 characters in all.", group: "First steps", retired: true, sameAs: "vol-10k",
    test: (p) => chars(p) >= 10000 },
  { id: "fifty-k-chars", name: "Fifty thousand", desc: "Type 50,000 characters in all.", group: "First steps",
    test: (p) => chars(p) >= 50000 },
  { id: "hundred-k-chars", name: "Six-figure typist", desc: "Type 100,000 characters in all.", group: "First steps", retired: true, sameAs: "vol-100k",
    test: (p) => chars(p) >= 100000 },
  { id: "half-million-chars", name: "Half a million", desc: "Type 500,000 characters in all.", group: "First steps",
    test: (p) => chars(p) >= 500000 },
  { id: "million-chars", name: "Millionaire", desc: "Type 1,000,000 characters in all.", group: "First steps", retired: true, sameAs: "vol-1m",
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
  { id: "wpm-60", name: "Above average", desc: "Hit 60 wpm in a test.", group: "Speed",
    test: (p) => bestWpm(p) >= 60 },
  { id: "wpm-70", name: "70 wpm", desc: "Hit 70 wpm in a test.", group: "Speed",
    test: (p) => bestWpm(p) >= 70 },
  { id: "wpm-80", name: "80 wpm", desc: "Hit 80 wpm in a test.", group: "Speed",
    test: (p) => bestWpm(p) >= 80 },
  { id: "wpm-90", name: "90 wpm", desc: "Hit 90 wpm in a test.", group: "Speed",
    test: (p) => bestWpm(p) >= 90 },
  { id: "wpm-100", name: "Triple digits", desc: "Hit 100 wpm in a test.", group: "Speed",
    test: (p) => bestWpm(p) >= 100 },
  { id: "wpm-120", name: "120 wpm", desc: "Hit 120 wpm in a test.", group: "Speed",
    test: (p) => bestWpm(p) >= 120 },
  { id: "wpm-140", name: "Sonic speed", desc: "Hit 140 wpm in a test.", group: "Speed",
    test: (p) => bestWpm(p) >= 140 },
  { id: "wpm-160", name: "Lightning", desc: "Hit 160 wpm in a test.", group: "Speed",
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
  { id: "acc-100-long", name: "Spotless marathon", desc: "Finish a run of 100 words or more at 100% accuracy.", group: "Accuracy", retired: true, sameAs: "acc-100-marathon",
    test: (p) => runList(p).some((s) => s.acc >= 100 && s.chars >= 500),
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
  { id: "time-30min", name: "Half hour", desc: "Type for 30 minutes in all.", group: "Time invested",
    test: (p) => minutes(p) >= 30 },
  { id: "time-2h", name: "Two hours in", desc: "Type for 2 hours in all.", group: "Time invested",
    test: (p) => minutes(p) >= 120 },
  { id: "time-10h", name: "Ten hours", desc: "Type for 10 hours in all.", group: "Time invested", retired: true, sameAs: "hours-10",
    test: (p) => minutes(p) >= 600 },
  { id: "time-50h", name: "Fifty hours", desc: "Type for 50 hours in all.", group: "Time invested", retired: true, sameAs: "hours-50",
    test: (p) => minutes(p) >= 3000 },

  // ── Levels ─────────────────────────────────────────────────
  /* A ladder on the highest level ever reached, on any layout or kind
     of input (engine/skill.js keeps it as skill.peak): a level can fall,
     and an achievement is never taken away (plans/achievements.md). */
  { id: "level-3", name: "Level 3", desc: "Reach level 3 on any keyboard layout: a measured speed of 10 wpm or more.", group: "Levels",
    test: (p) => peakLevel(p) >= 3 },
  { id: "level-5", name: "Level 5", desc: "Reach level 5 on any keyboard layout: a measured speed of 20 wpm or more.", group: "Levels",
    test: (p) => peakLevel(p) >= 5 },
  { id: "level-9", name: "Level 9", desc: "Reach level 9 on any keyboard layout: a measured speed of 40 wpm or more.", group: "Levels",
    test: (p) => peakLevel(p) >= 9 },
  { id: "level-13", name: "Level 13", desc: "Reach level 13 on any keyboard layout: a measured speed of 60 wpm or more.", group: "Levels",
    test: (p) => peakLevel(p) >= 13 },
  { id: "level-17", name: "Level 17", desc: "Reach level 17 on any keyboard layout: a measured speed of 80 wpm or more.", group: "Levels",
    test: (p) => peakLevel(p) >= 17 },
  { id: "level-21", name: "Level 21", desc: "Reach level 21 on any keyboard layout: a measured speed of 100 wpm or more.", group: "Levels",
    test: (p) => peakLevel(p) >= 21 },
  { id: "level-25", name: "Level 25", desc: "Reach level 25 on any keyboard layout: a measured speed of 120 wpm or more.", group: "Levels",
    test: (p) => peakLevel(p) >= 25 },
  { id: "level-31", name: "Level 31", desc: "Reach level 31 on any keyboard layout: a measured speed of 150 wpm or more.", group: "Levels",
    test: (p) => peakLevel(p) >= 31 },

  // ── Streaks ────────────────────────────────────────────────
  { id: "streak-2", name: "Day two", desc: "Practice 2 days in a row.", group: "Streaks",
    test: (p) => streak(p) >= 2 },
  { id: "streak-3", name: "Three-day streak", desc: "Practice 3 days in a row.", group: "Streaks",
    test: (p) => streak(p) >= 3 },
  { id: "streak-7", name: "One-week streak", desc: "Practice 7 days in a row.", group: "Streaks",
    test: (p) => streak(p) >= 7 },
  { id: "streak-14", name: "Two-week streak", desc: "Practice 14 days in a row.", group: "Streaks",
    test: (p) => streak(p) >= 14 },
  { id: "streak-30", name: "Month streak", desc: "Practice 30 days in a row.", group: "Streaks",
    test: (p) => streak(p) >= 30 },
  { id: "streak-60", name: "Two-month streak", desc: "Practice 60 days in a row.", group: "Streaks",
    test: (p) => streak(p) >= 60 },
  { id: "streak-100", name: "Hundred-day streak", desc: "Practice 100 days in a row.", group: "Streaks",
    test: (p) => streak(p) >= 100 },

  // ── Lessons ────────────────────────────────────────────────
  { id: "lesson-first", name: "First lesson", desc: "Clear lesson 1.", group: "Lessons",
    test: (p) => { try { return !!hasLesson(p, 1); } catch { return false; } } },
  { id: "lesson-stage-1", name: "Home row complete", desc: `Clear all ${countWord(stageLessons(STAGES[0]))} lessons of stage 1, ${STAGES[0].name}.`, group: "Lessons",
    test: (p) => { try { return stageCleared(p, STAGES[0]); } catch { return false; } } },
  { id: "lesson-half", name: "Halfway through", desc: "Clear 12 lessons.", group: "Lessons",
    test: (p) => lessonClears(p) >= 12 },
  /* The final stage is the course's last (engine/course.js); this read
     lessons 20 to 24, the last stage of the course of 24 lessons, which
     is now stage 12. */
  { id: "lesson-graduate", name: "Lesson graduate", desc: "Clear a lesson of the final stage.", group: "Lessons",
    test: (p) => COURSE_STAGES[COURSE_STAGES.length - 1].ranges.some(([lo, hi]) => { for (let i = lo; i <= hi; i++) if (hasLesson(p, i)) return true; return false; }) },
  { id: "lesson-all", name: "Curriculum complete", desc: "Clear 80 lessons.", group: "Lessons",
    test: (p) => lessonClears(p) >= 80 },

  // ── Modes & languages ──────────────────────────────────────
  /* Languages, as it says: it counted word lists, so English 1k and
     English 5k were two languages. */
  { id: "polyglot", name: "Polyglot", desc: "Practice in three or more languages.", group: "Modes",
    test: (p) => realLangs(p).size >= 3 },
  { id: "five-modes", name: "Mode explorer", desc: "Use 5 different modes.", group: "Modes", retired: true, sameAs: "modes-5",
    test: (p) => new Set(runList(p).map((s) => s.mode)).size >= 5 },
  /* The code lists ("code-js") and the Numbers and Punctuation lists;
     there is no code mode or gauntlet any more. */
  { id: "code-mode-50", name: "Code monkey", desc: "Hit 50 wpm on a code list in 100 characters or more.", group: "Modes",
    test: (p) => speedRuns(p).some((s) => /^code-/.test(s.lang || "") && s.wpm >= 50) },
  { id: "code-mode-80", name: "Code maestro", desc: "Hit 80 wpm on a code list in 100 characters or more.", group: "Modes",
    test: (p) => speedRuns(p).some((s) => /^code-/.test(s.lang || "") && s.wpm >= 80) },
  { id: "numbers-master", name: "Numbers master", desc: "Hit 50 wpm on the Numbers word list in 100 characters or more.", group: "Modes",
    test: (p) => speedRuns(p).some((s) => s.lang === "numbers" && s.wpm >= 50) },
  { id: "punctuation-master", name: "Punctuation master", desc: "Hit 60 wpm on the Punctuation word list in 100 characters or more.", group: "Modes",
    test: (p) => speedRuns(p).some((s) => s.lang === "punctuation" && s.wpm >= 60) },
  { id: "zen-1k", name: "Zen mile", desc: "Type 1,000 characters in a single Zen run.", group: "Modes",
    test: (p) => runList(p).some((s) => s.mode === "zen" && s.chars >= 1000) },

  // ── Challenges ─────────────────────────────────────────────
  { id: "challenge-first", name: "Challenge victor", desc: "Beat any challenge's goal.", group: "Challenges",
    test: (p) => challengesWon(p) >= 1 },
  { id: "challenge-five", name: "Five challenges down", desc: "Beat 5 different challenges.", group: "Challenges",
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
    id: `challenge-family-${f}`, name: `${f === "marks" ? "Marks" : name}: a first tier`, desc: `Clear any tier of ${/^[aeiou]/.test(FAMILY_NOUN[f] || name.toLowerCase()) ? "an" : "a"} ${FAMILY_NOUN[f] || name.toLowerCase()} challenge.`, group: "Challenges",
    test: (p) => familyWon(p, f),
  })),
  { id: "daily-3", name: "Three days running", desc: "Clear the daily challenge 3 days in a row.", group: "Challenges",
    test: (p) => dailyRun(p) >= 3 },
  { id: "daily-7", name: "A week of dailies", desc: "Clear the daily challenge 7 days in a row.", group: "Challenges",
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
     up from the day buckets, so any calendar year counts. A game's round
     counts toward them, as it does toward the goal itself (`games`). */
  { id: "monthly-1", name: "A month's goal", desc: "Meet the month's goal.", group: "Challenges", games: true,
    test: (p) => allMonthsMet(p) >= 1 },
  { id: "monthly-6", name: "Six months' goals", desc: "Meet the month's goal in 6 months.", group: "Challenges", games: true,
    test: (p) => allMonthsMet(p) >= 6 },
  { id: "monthly-12", name: "Twelve months' goals", desc: "Meet the month's goal in 12 months.", group: "Challenges", games: true,
    test: (p) => allMonthsMet(p) >= 12 },
  { id: "year-words-100k", name: "A hundred thousand words", desc: "Type 100,000 words in runs or games in one calendar year.", group: "Challenges", games: true,
    test: (p) => bestYearTotal(p, "words") >= 100000 },
  { id: "year-words-500k", name: "Half a million words", desc: "Type 500,000 words in runs or games in one calendar year.", group: "Challenges", games: true,
    test: (p) => bestYearTotal(p, "words") >= 500000 },
  { id: "year-words-1m", name: "A million words", desc: "Type 1,000,000 words in runs or games in one calendar year.", group: "Challenges", games: true,
    test: (p) => bestYearTotal(p, "words") >= 1000000 },
  { id: "year-hours-25", name: "Twenty-five hours", desc: "Type or play for 25 hours in one calendar year.", group: "Challenges", games: true,
    test: (p) => bestYearTotal(p, "hours") >= 25 },
  { id: "year-hours-100", name: "A hundred hours", desc: "Type or play for 100 hours in one calendar year.", group: "Challenges", games: true,
    test: (p) => bestYearTotal(p, "hours") >= 100 },
  { id: "year-hours-250", name: "Two hundred fifty hours", desc: "Type or play for 250 hours in one calendar year.", group: "Challenges", games: true,
    test: (p) => bestYearTotal(p, "hours") >= 250 },
  { id: "year-days-100", name: "A hundred days", desc: "Type on 100 days in one calendar year.", group: "Challenges",
    test: (p) => bestYearTotal(p, "days") >= 100 },
  { id: "year-days-200", name: "Two hundred days", desc: "Type on 200 days in one calendar year.", group: "Challenges",
    test: (p) => bestYearTotal(p, "days") >= 200 },
  { id: "year-days-300", name: "Three hundred days", desc: "Type on 300 days in one calendar year.", group: "Challenges",
    test: (p) => bestYearTotal(p, "days") >= 300 },
  { id: "weekly-4", name: "Four weeklies", desc: "Clear the weekly challenge in 4 weeks.", group: "Challenges",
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
  /* Seven days or more with no run, between two days with runs, as
     "Back after a month" counts them, from the days kept whole; it read
     the times of the last runs kept, more than a week apart. */
  { id: "comeback", name: "Comeback", desc: "Practice again after 7 days or more away.", group: "Special",
    test: (p) => longestGap(p) >= 7 },
  { id: "consistency-90", name: "Metronome", desc: "Hit 90% consistency in any run.", group: "Consistency",
    test: (p) => runList(p).some((s) => s.cons >= 90) },
  { id: "consistency-95", name: "Tempo lord", desc: "Hit 95% consistency in any run.", group: "Consistency",
    test: (p) => runList(p).some((s) => s.cons >= 95) },
  { id: "custom-text", name: "Bring your own", desc: "Type one of your texts.", group: "Special",
    test: (p) => runList(p).some((s) => s.mode === "custom") },
  { id: "library-reader", name: "Library reader", desc: "Type a passage from the public-domain library.", group: "Special",
    /* A paragraph of the library typed. It read this browser's texts
       for a title with "passage" in it, so it was decided by the
       browser and by a text of your own, not by the library. */
    test: (p) => libParagraphs(p) >= 1, requires: (s) => fromBook(s) },
  // (night-owl + early-bird previously here; canonical entries with
  // requires-hooks live in the Time of day group below.)
  { id: "speed-and-acc", name: "Speed and grace", desc: "Hit 80 wpm at 98% accuracy in 100 characters or more.", group: "Special",
    test: (p) => speedRuns(p).some((s) => s.wpm >= 80 && s.acc >= 98),
    requires: (s) => fastRun(s) && s.wpm >= 80 && s.acc >= 98 },
  { id: "epic-quote", name: "Epic-quote tamer", desc: "Type a quote of 500 characters or more.", group: "Special",
    test: (p) => runList(p).some((s) => s.mode === "quote" && s.chars >= 500),
    requires: (s) => s.mode === "quote" && s.chars >= 500 },
  { id: "quote-collector", name: "Quote collector", desc: "Build a collection with at least 5 quotes.", group: "Collections and pins",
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
    test: (p) => runList(p).some((s) => s.acc >= 99),
    requires: (s) => s.acc >= 99 },
  { id: "acc-995", name: "Surgical: 99.5%", desc: "Finish a run at 99.5% accuracy or better.", group: "Accuracy",
    test: (p) => runList(p).some((s) => s.acc >= 99.5),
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
  { id: "recover-bad-session", name: "Back on track", desc: "After a run at 80% accuracy or less, reach 95% within 3 runs.", group: "Recovery",
    /* In the order typed. The runs are kept newest first, and this
       looked at the three runs BEFORE the bad one. */
    test: (p) => afterBad(p, (a) => a <= 80, 95),
    // The session list is unshifted (newest first), so the current
    // session is at index 0. Comeback fires when the current session
    // is the high-accuracy follow-up to a recent bad-accuracy run.
    requires: (s, p) => {
      if ((s.acc || 0) < 95) return false;
      const arr = runList(p);
      // Look at the next 3 entries (index 1..3, i.e., the 3 sessions
      // before this one in time) for a run at 80% or
      // less (60% until typing lined up at each space: one slip no longer
      // spoils a whole run, so few runs fall that low).
      for (let i = 1; i <= 3 && i < arr.length; i++) {
        if ((arr[i].acc || 0) <= 80) return true;
      }
      return false;
    } },

  // Lessons
  { id: "lesson-3-passed", name: "Three down", desc: "Pass 3 lessons.", group: "Lessons",
    test: (p) => lessonsPassed(p) >= 3 },
  { id: "lesson-10-passed", name: "Ten down", desc: "Pass 10 lessons.", group: "Lessons",
    test: (p) => lessonsPassed(p) >= 10 },
  { id: "lesson-25-passed", name: "Quarter way", desc: "Pass 25 lessons.", group: "Lessons",
    test: (p) => lessonsPassed(p) >= 25 },
  { id: "lesson-50-passed", name: "Halfway there", desc: "Pass 50 lessons.", group: "Lessons", retired: true, sameAs: "lesson-50",
    test: (p) => lessonsPassed(p) >= 50 },

  // Easter eggs -- celebrate only when the CURRENT session is the
  // qualifier. Without `requires`, these fire on whatever session
  // the catalog first sees a matching prior session, even if THIS
  // session was unrelated.
  /* A pangram of the site's list (src/data/pangrams.json, PANGRAMS
     below), typed whole with no error in the run (the owner, November
     22, 2026). It asked for every letter anywhere in the text, which the
     words of any long test nearly always hold. */
  { id: "fox-pangram", name: "Quick brown fox", desc: "Type a pangram from the site's list with no errors.", group: "Special", secret: true,
    test: () => false,
    run: (s) => (Number(s && s.errors) || 0) === 0 && PANGRAMS.some((g) => squash(typedOf(s)).includes(squash(g))) },
  { id: "no-mistakes", name: "Untouchable", desc: "Type 100 characters or more with no errors.", group: "Special", secret: true,
    test: (p) => runList(p).some((s) => s.errors === 0 && s.chars >= 100),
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
  { id: "early-bird", name: "Early bird", desc: "Finish a run before 7 AM.", group: "Time of day",
    test: (p) => runList(p).some((s) => {
      const d = new Date(s.at); return !isNaN(d) && d.getHours() < 7;
    }),
    requires: (s) => { const d = new Date(s.at); return !isNaN(d) && d.getHours() < 7; } },
  { id: "night-owl", name: "Night owl", desc: "Finish a run between midnight and 4 AM.", group: "Time of day",
    test: (p) => runList(p).some((s) => {
      const d = new Date(s.at); const h = d.getHours();
      return !isNaN(d) && h >= 0 && h < 4;
    }),
    requires: (s) => { const d = new Date(s.at); const h = d.getHours(); return !isNaN(d) && h >= 0 && h < 4; } },
  { id: "lunch-break", name: "Lunch break", desc: "Finish a run between noon and 1 PM.", group: "Time of day",
    test: (p) => runList(p).some((s) => {
      const d = new Date(s.at); const h = d.getHours();
      return !isNaN(d) && h === 12;
    }),
    requires: (s) => { const d = new Date(s.at); return !isNaN(d) && d.getHours() === 12; } },
  { id: "weekend-warrior", name: "Weekend warrior", desc: "Finish a run on a Saturday and one on a Sunday.", group: "Time of day",
    test: (p) => {
      const days = new Set(runList(p).map((s) => {
        const d = new Date(s.at); return isNaN(d) ? -1 : d.getDay();
      }));
      return days.has(0) && days.has(6);
    },
    // Only celebrate on the session that completed the pair (Sat or Sun).
    requires: (s) => { const d = new Date(s.at); const dy = d.getDay(); return dy === 0 || dy === 6; } },

  // Endurance: a single long session without bail. Celebrate only on
  // the session that crosses the threshold for the first time.
  { id: "endurance-5", name: "Five-minute mile", desc: "Type for 5 minutes or more in one run.", group: "Endurance",
    test: (p) => runList(p).some((s) => ranFor(s) >= 300),
    requires: (s) => ranFor(s) >= 300 },
  { id: "endurance-15", name: "Quarter hour", desc: "Complete a single run lasting 15 minutes.", group: "Endurance",
    test: (p) => runList(p).some((s) => ranFor(s) >= 900),
    requires: (s) => ranFor(s) >= 900 },
  { id: "endurance-30", name: "Half an hour in one run", desc: "Complete a single run lasting 30 minutes.", group: "Endurance",
    test: (p) => runList(p).some((s) => ranFor(s) >= 1800),
    requires: (s) => ranFor(s) >= 1800 },

  // Missed-words mastery. "Cleaning house" now uses the persistent
  // missedWordsPeak counter (recorded in session-recorder) so it
  // can't fire from a profile that never grew the list above 25.
  { id: "missed-curated", name: "Self-aware", desc: "Track at least 25 different missed words.", group: "Practice",
    test: (p) => Object.keys(p.missedWords || {}).length >= 25 },
  { id: "missed-cleared", name: "Cleaning house", desc: "Bring your missed words from over 25 to under 10.", group: "Practice",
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
    requires: fromBook },
  { id: "library-first-chapter", name: "Chapter complete", desc: "Type 10 paragraphs of one book from the library.", group: "Library",
    test: (p) => libraryProgress(p).some((b) => b.typed && Object.keys(b.typed).length >= 10),
    requires: fromBook },
  { id: "library-bookworm", name: "Bookworm", desc: "Type paragraphs from 5 different books.", group: "Library",
    test: (p) => libraryProgress(p).filter((b) => b.typed && Object.keys(b.typed).length > 0).length >= 5,
    requires: fromBook },

  // Variety. The "Sampler" achievement naturally only triggers when
  // the user JUST completed the missing mode -- the requires hook
  // confirms the current session adds to the set.
  { id: "variety-modes", name: "Sampler", desc: "Try all six modes: time, words, quote, zen, your texts, and adaptive.", group: "Variety",
    test: (p) => {
      const used = new Set(runList(p).map((s) => s.mode));
      return ["time", "words", "quote", "zen", "custom", "adaptive"].every((m) => used.has(m));
    },
    requires: (s) => ["time", "words", "quote", "zen", "custom", "adaptive"].includes(s.mode) },
  { id: "variety-langs", name: "Polyglot typist", desc: "Practice from 10 different word lists.", group: "Variety",
    test: (p) => langs(p).size >= 10,
    requires: (s) => !!s.lang },

  // Easter eggs / specials -- celebrate only on the qualifying session.
  /* The alphabet itself, a to z in a row (spaces between allowed), as the
     Alphabet sprint has it. It asked for the 26 letters in order anywhere
     in the text, with any letters between, which any long text holds. */
  { id: "alphabet-word", name: "Whole alphabet", desc: "Type the alphabet from a to z, in order, in one run.", group: "Special", secret: true,
    test: () => false,
    run: (s) => typedOf(s).toLowerCase().replace(/\s+/g, "").includes("abcdefghijklmnopqrstuvwxyz") },
  { id: "speed-300-chars", name: "Sprint demon", desc: "Reach 100 wpm in 300 characters or more.", group: "Speed",
    test: (p) => speedRuns(p).some((s) => (s.wpm || 0) >= 100 && (s.chars || 0) >= 300),
    requires: (s) => fairSpeed(s) && (s.wpm || 0) >= 100 && (s.chars || 0) >= 300 },

  // ── Speed milestones (5-wpm increments)
  { id: "wpm-25", name: "25 wpm",  desc: "Hit 25 wpm in a test.",  group: "Speed", test: (p) => bestWpm(p) >= 25 },
  { id: "wpm-170", name: "Mach 1",  desc: "Hit 170 wpm in a test.", group: "Speed", test: (p) => bestWpm(p) >= 170 },
  { id: "wpm-180", name: "180 wpm", desc: "Hit 180 wpm in a test.", group: "Speed", test: (p) => bestWpm(p) >= 180 },
  { id: "wpm-200", name: "200 wpm",  desc: "Hit 200 wpm in a test.", group: "Speed", test: (p) => bestWpm(p) >= 200 },

  // ── Sustained-speed milestones (require N+ chars for credit)
  { id: "sustain-60-500", name: "Sustained 60", desc: "Reach 60 wpm in 500 characters or more.", group: "Speed",
    test: (p) => speedRuns(p).some((s) => (s.wpm || 0) >= 60 && (s.chars || 0) >= 500),
    requires: (s) => fairSpeed(s) && (s.wpm || 0) >= 60 && (s.chars || 0) >= 500 },
  { id: "sustain-80-500", name: "Sustained 80", desc: "Reach 80 wpm in 500 characters or more.", group: "Speed",
    test: (p) => speedRuns(p).some((s) => (s.wpm || 0) >= 80 && (s.chars || 0) >= 500),
    requires: (s) => fairSpeed(s) && (s.wpm || 0) >= 80 && (s.chars || 0) >= 500 },
  { id: "sustain-100-1000", name: "Sustained 100", desc: "Reach 100 wpm in 1,000 characters or more.", group: "Speed",
    test: (p) => speedRuns(p).some((s) => (s.wpm || 0) >= 100 && (s.chars || 0) >= 1000),
    requires: (s) => fairSpeed(s) && (s.wpm || 0) >= 100 && (s.chars || 0) >= 1000 },
  { id: "sustain-120-2000", name: "Sustained 120", desc: "Reach 120 wpm in 2,000 characters or more.", group: "Speed",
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
  { id: "time-1h",   name: "One hour",     desc: "Type for 1 hour in all.",      group: "Time", test: (p) => minutes(p) >= 60 },
  { id: "time-5h",   name: "Five hours",   desc: "Type for 5 hours in all.",               group: "Time", test: (p) => minutes(p) >= 300 },
  { id: "time-25h",  name: "Twenty-five hours in all", desc: "Type for 25 hours in all.", group: "Time", test: (p) => minutes(p) >= 25 * 60 },
  { id: "time-100h", name: "One hundred hours", desc: "Type for 100 hours in all.",            group: "Time", test: (p) => minutes(p) >= 100 * 60 },
  { id: "time-500h", name: "Five hundred hours", desc: "Type for 500 hours in all.", group: "Time", test: (p) => minutes(p) >= 500 * 60 },

  // ── Single-session endurance (consecutive minutes typing)
  { id: "endurance-10", name: "Ten-minute focus",    desc: "Type for 10 minutes or more in one run.", group: "Endurance",
    test: (p) => runList(p).some((s) => ranFor(s) >= 600),
    requires: (s) => ranFor(s) >= 600 },
  { id: "endurance-60", name: "Hour of typing",      desc: "Type for an hour in one run.",  group: "Endurance",
    test: (p) => runList(p).some((s) => ranFor(s) >= 3600),
    requires: (s) => ranFor(s) >= 3600 },

  // ── Time-of-day flavor
  { id: "time-day-weekend", name: "Weekend typist", desc: "Complete a run on a Saturday or Sunday.", group: "Time of day",
    test: (p) => runList(p).some((s) => {
      try { const d = new Date(s.at).getDay(); return d === 0 || d === 6; } catch { return false; }
    }),
    requires: (s) => { try { const d = new Date(s.at).getDay(); return d === 0 || d === 6; } catch { return false; } } },

  // ── Accuracy tiers
  { id: "acc-99-medium",   name: "Steady at 99",   desc: "Reach 99% accuracy in 200 characters or more.", group: "Accuracy",
    test: (p) => runList(p).some((s) => (s.acc || 0) >= 99 && (s.chars || 0) >= 200),
    requires: (s) => (s.acc || 0) >= 99 && (s.chars || 0) >= 200 },
  { id: "acc-100-1000",    name: "Spotless thousand", desc: "Reach 100% accuracy in 1,000 characters or more.", group: "Accuracy",
    test: (p) => runList(p).some((s) => (s.acc || 0) >= 100 && (s.chars || 0) >= 1000),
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
  { id: "lesson-foundation", name: "Foundation cleared",   desc: "Clear lessons 1 to 9: the home row, then the top and bottom rows.", group: "Lessons",
    test: (p) => { try { for (let i = 1; i <= 9; i++) if (!hasLesson(p, i)) return false; return true; } catch { return false; } } },
  { id: "lesson-50",  name: "First fifty",   desc: "Clear 50 lessons.",  group: "Lessons",
    test: (p) => { try { let n=0; for (let i=1; i<=500; i++) if (hasLesson(p, i)) n++; return n>=50; } catch { return false; } } },
  { id: "lesson-100", name: "First hundred", desc: "Clear 100 lessons.", group: "Lessons",
    test: (p) => { try { return lessonClears(p) >= 100; } catch { return false; } } },
  { id: "lesson-250", name: "Half the lessons", desc: "Clear 250 lessons.", group: "Lessons",
    test: (p) => { try { return lessonClears(p) >= 250; } catch { return false; } } },
  { id: "lesson-500", name: "Curriculum master", desc: `Clear all ${COURSE_IDS.length.toLocaleString("en-US")} lessons of the course.`, group: "Lessons",
    test: (p) => { try { return COURSE_IDS.every((i) => hasLesson(p, i)); } catch { return false; } } },

  // ── Variety / coverage
  { id: "variety-langs-3",    name: "Multi-list", desc: "Practice from 3 different word lists.",  group: "Variety",
    test: (p) => langs(p).size >= 3, requires: (s) => !!s.lang },
  { id: "variety-langs-5",    name: "Diverse drills", desc: "Practice from 5 different word lists.", group: "Variety",
    test: (p) => langs(p).size >= 5, requires: (s) => !!s.lang },
  { id: "variety-langs-20",   name: "Curriculum tourist", desc: "Practice from 20 different word lists.", group: "Variety",
    test: (p) => langs(p).size >= 20, requires: (s) => !!s.lang },
  { id: "variety-drills-half", name: "Drill explorer", desc: "Practice with 35 different drills or more.", group: "Variety",
    test: (p) => {
      /* A run keeps its drill in its link (session-recorder.js); there
         was never a `drill` on a run, so this could not be earned. */
      const drills = new Set([...runList(p).map((s) => s.link && s.link.drillId).filter(Boolean).map(resolveDrillId), ...drillsDone(p)]);
      return drills.size >= 35;
    } },
  /* No key of any layout is typed with the left thumb (engine/layouts.js:
     the space bar is the right thumb's), so "all 10 fingers" could
     never be earned. */
  { id: "variety-fingers", name: "Every finger", desc: "Type with all eight fingers and a thumb on the space bar.", group: "Variety",
    test: (p) => {
      const pf = p.perFinger || {};
      const required = ["L_pinky","L_ring","L_middle","L_index","R_thumb","R_index","R_middle","R_ring","R_pinky"];
      return required.every((f) => (pf[f]?.n || 0) > 0);
    } },

  // ── Library-content tiers
  { id: "library-chars-10k", name: "First chapter",  desc: "Type 10,000 characters from the public-domain library.", group: "Library",
    test: (p) => libChars(p) >= 10000, requires: fromBook },
  { id: "library-chars-50k", name: "Bound volume",   desc: "Type 50,000 characters from the library.", group: "Library",
    test: (p) => libChars(p) >= 50000, requires: fromBook },
  { id: "library-chars-200k", name: "Full novel",    desc: "Type 200,000 characters from the library.", group: "Library",
    test: (p) => libChars(p) >= 200000, requires: fromBook },
  { id: "library-books-10",  name: "Ten authors",    desc: "Type paragraphs from 10 different books.", group: "Library",
    test: (p) => libraryProgress(p).filter((b) => b.typed && Object.keys(b.typed).length > 0).length >= 10,
    requires: fromBook },

  // ── Easter eggs / specials (secret)
  { id: "easter-fox", name: "The lazy dog", desc: "Type the classic pangram in one run.", group: "Special", secret: true,
    test: () => false,
    run: (s) => /quick brown fox jumps over the lazy dog/i.test(typedOf(s)) },
  { id: "easter-pangram-2", name: "Sphinx of quartz", desc: "Type the 'Sphinx of black quartz' pangram.", group: "Special", secret: true,
    test: () => false,
    run: (s) => /sphinx of black quartz/i.test(typedOf(s)) },
  { id: "easter-100-on-fox", name: "Fox runner", desc: "Hit 100 wpm on a pangram run.", group: "Special", secret: true,
    test: () => false,
    run: (s) => fairSpeed(s) && (s.wpm || 0) >= 100 && /quick brown fox jumps over the lazy dog/i.test(typedOf(s)) },
  { id: "easter-leetspeak", name: "Pi mind", desc: "Type a run whose target contains the first 50 digits of pi.", group: "Special", secret: true,
    test: () => false,
    run: (s) => typedOf(s).includes(PI_50) },
  { id: "easter-call-me-ishmael", name: "Call me Ishmael", desc: "Type the opening of Moby-Dick.", group: "Special", secret: true,
    test: () => false,
    run: (s) => /^Call me Ishmael/.test(typedOf(s)) },
  { id: "easter-zen-master", name: "Zen master", desc: "Complete a 30+ minute Zen run.", group: "Special", secret: true,
    test: (p) => runList(p).some((s) => s.mode === "zen" && ranFor(s) >= 1800),
    requires: (s) => s.mode === "zen" && ranFor(s) >= 1800 },
  { id: "easter-no-mistakes-1k", name: "Untouchable thousand", desc: "Type 1,000 characters or more at 100% accuracy without Backspace.", group: "Special", secret: true,
    test: () => false,
    run: (s) => (s.acc || 0) >= 100 && (s.chars || 0) >= 1000 && noBackspace(s) },
  { id: "easter-three-in-row", name: "Hat trick", desc: "Finish three runs in a row of 100 characters or more, at 90 wpm and 95% or better.", group: "Special", secret: true,
    test: (p) => inARow(p, (s) => fastRun(s) && (s.wpm || 0) >= 90 && (s.acc || 0) >= 95, allRuns(p)) >= 3,
    requires: (s, p) => {
      const recent = allRuns(p).slice(0, 3);
      return fastRun(s) && recent.length === 3 && recent.every((x) => fastRun(x) && (x.wpm || 0) >= 90 && (x.acc || 0) >= 95);
    } },

  // ── Phase 2 expansion — 56 → ~120 ──────────────────────────────
  // New categories: extended streaks, big volume tiers, fine-grain
  // speed milestones, dawn/dusk hours, mode mastery, endurance,
  // streak recovery, social-ish, easter eggs. All predicates
  // operate on the existing profile shape (sessions[], lifetime,
  // daily, perKey, etc.) -- no new fields required.

  // ── Volume tiers (extended) ─────────────────────────────────────
  { id: "five-million-chars", name: "Five million", desc: "Type 5,000,000 characters in all.", group: "Volume", retired: true, sameAs: "chars-5m",
    test: (p) => chars(p) >= 5_000_000 },
  { id: "ten-million-chars", name: "Ten million", desc: "Type 10,000,000 characters in all.", group: "Volume", retired: true, sameAs: "chars-10m",
    test: (p) => chars(p) >= 10_000_000 },
  { id: "hours-10", name: "Ten hours typed", desc: "Type for 10 hours in all.", group: "Volume",
    test: (p) => (p.lifetime && p.lifetime.totalMs || 0) >= 10 * 3600 * 1000 },
  { id: "hours-50", name: "Fifty hours typed", desc: "Type for 50 hours in all.", group: "Volume",
    test: (p) => (p.lifetime && p.lifetime.totalMs || 0) >= 50 * 3600 * 1000 },
  { id: "hours-100", name: "Hundred hours", desc: "Type for 100 hours in all.", group: "Volume", retired: true, sameAs: "time-100h",
    test: (p) => (p.lifetime && p.lifetime.totalMs || 0) >= 100 * 3600 * 1000 },

  // ── Accuracy tiers (extended) ───────────────────────────────────
  { id: "acc-99-5", name: "Razor-sharp", desc: "Reach 99.5% accuracy in 50 words or more.", group: "Accuracy",
    test: (p) => runList(p).some((s) => (s.acc || 0) >= 99.5 && (s.chars || 0) >= 250) },
  { id: "acc-100-marathon", name: "Spotless long run", desc: "Reach 100% accuracy in 500 characters or more.", group: "Accuracy",
    test: (p) => runList(p).some((s) => (s.acc || 0) >= 100 && (s.chars || 0) >= 500) },
  { id: "no-backspace-100", name: "First take", desc: "Finish a run of 100 characters or more without pressing Backspace.", group: "Accuracy",
    test: () => false,
    run: (s) => (s.chars || 0) >= 100 && noBackspace(s) },

  // ── Time-of-day badges ──────────────────────────────────────────
  { id: "monday-morning", name: "Monday momentum", desc: "Practice on a Monday before 9 AM.", group: "Rituals",
    test: (p) => runList(p).some((s) => { try { const d = new Date(s.at); return d.getDay() === 1 && d.getHours() < 9; } catch { return false; } }) },

  // ── Endurance ───────────────────────────────────────────────────
  { id: "endurance-5min", name: "Five-minute push", desc: "Type for 5 minutes or more in one run.", group: "Endurance", retired: true, sameAs: "endurance-5",
    test: (p) => runList(p).some((s) => (s.ms || 0) >= 5 * 60 * 1000) },
  { id: "endurance-15min", name: "Fifteen-minute push", desc: "Type for 15 minutes or more in one run.", group: "Endurance", retired: true, sameAs: "endurance-15",
    test: (p) => runList(p).some((s) => (s.ms || 0) >= 15 * 60 * 1000) },
  { id: "endurance-30min", name: "Half-hour push", desc: "Type for 30 minutes or more in one run.", group: "Endurance", retired: true, sameAs: "endurance-30",
    test: (p) => runList(p).some((s) => (s.ms || 0) >= 30 * 60 * 1000) },
  { id: "endurance-60min", name: "Hour-long push", desc: "Type for 60 minutes or more in one run.", group: "Endurance", retired: true, sameAs: "endurance-60",
    test: (p) => runList(p).some((s) => (s.ms || 0) >= 60 * 60 * 1000) },

  // ── Variety ─────────────────────────────────────────────────────
  { id: "modes-5", name: "Five modes", desc: "Use 5 different modes.", group: "Variety",
    test: (p) => new Set(runList(p).map((s) => s.mode).filter(Boolean)).size >= 5 },
  /* Eight modes, named: "every practice mode" was untrue once the site
     had more than these. */
  { id: "modes-all", name: "Mode collector", desc: "Use eight modes: time, words, quote, zen, your texts, adaptive, idiom, and poem.", group: "Variety",
    test: (p) => {
      const modes = new Set(runList(p).map((s) => s.mode).filter(Boolean));
      const required = ["time","words","quote","zen","custom","adaptive","idiom","poem"];
      return required.every((m) => modes.has(m));
    } },
  { id: "langs-3", name: "Polyglot starter", desc: "Practice in three different word sources.", group: "Variety", retired: true, sameAs: "variety-langs-3",
    test: (p) => langs(p).size >= 3 },
  /* Authors by full name (engine/quote-authors.js; the owner, November
     22, 2026): it went by the word a quote's id begins with, so John
     Adams and John Quincy Adams were one author, and William Blake and
     William Shakespeare were too. */
  { id: "authors-5", name: "Curator", desc: "Type quotes from five different authors.", group: "Variety",
    test: (p) => new Set(Object.keys((p.corpusProgress && p.corpusProgress.quote) || {}).map(quoteAuthor).filter(Boolean)).size >= 5 },

  // ── Mode mastery ────────────────────────────────────────────────
  { id: "quote-25", name: "Twenty-five quotes", desc: "Complete 25 different quotes.", group: "Mastery",
    test: (p) => Object.keys((p.corpusProgress && p.corpusProgress.quote) || {}).length >= 25 },
  { id: "quote-100", name: "Quote scholar", desc: "Complete 100 different quotes.", group: "Mastery",
    test: (p) => Object.keys((p.corpusProgress && p.corpusProgress.quote) || {}).length >= 100 },
  { id: "idiom-25", name: "Phrase keeper", desc: "Complete 25 different idioms.", group: "Mastery",
    test: (p) => Object.keys((p.corpusProgress && p.corpusProgress.idiom) || {}).length >= 25 },
  { id: "poem-10", name: "Verse keeper", desc: "Complete ten public-domain poems.", group: "Mastery",
    test: (p) => Object.keys((p.corpusProgress && p.corpusProgress.poem) || {}).length >= 10 },
  { id: "poem-25", name: "Verse scholar", desc: "Complete twenty-five public-domain poems.", group: "Mastery",
    test: (p) => Object.keys((p.corpusProgress && p.corpusProgress.poem) || {}).length >= 25 },
  { id: "books-1", name: "A first book", desc: "Start typing a book from the library.", group: "Mastery",
    test: (p) => libraryProgress(p).length >= 1 },
  { id: "books-5", name: "Five-book shelf", desc: "Begin 5 different books.", group: "Mastery",
    test: (p) => libraryProgress(p).length >= 5 },

  // ── Streak recovery + comebacks ────────────────────────────────
  { id: "from-the-pit", name: "From the pit", desc: "After a run under 80% accuracy, reach 90% within three runs.", group: "Recovery",
    test: (p) => {
      return afterBad(p, (a) => a < 80, 90);
    } },

  // ── Easter eggs (revealed only when unlocked) ───────────────────
  { id: "easter-alphabet", name: "Full alphabet", desc: "Type a run containing every letter of the alphabet.", group: "Special", retired: true, sameAs: "fox-pangram", secret: true,
    test: () => false,
    run: (s) => new Set(typedOf(s).toLowerCase().replace(/[^a-z]/g, "")).size === 26 },
  { id: "easter-leap", name: "Leap day", desc: "Practice on February 29.", group: "Special", secret: true,
    test: (p) => runList(p).some((s) => { try { const d = new Date(s.at); return d.getMonth() === 1 && d.getDate() === 29; } catch { return false; } }) },
  { id: "easter-pi", name: "Pi day", desc: "Practice on March 14.", group: "Special", secret: true,
    test: (p) => runList(p).some((s) => { try { const d = new Date(s.at); return d.getMonth() === 2 && d.getDate() === 14; } catch { return false; } }) },
  { id: "easter-newyear", name: "Resolution kept", desc: "Practice on January 1.", group: "Special", secret: true,
    test: (p) => runList(p).some((s) => { try { const d = new Date(s.at); return d.getMonth() === 0 && d.getDate() === 1; } catch { return false; } }) },
  { id: "easter-friday-13", name: "Unlucky day", desc: "Practice on Friday the 13th.", group: "Special", secret: true,
    test: (p) => runList(p).some((s) => { try { const d = new Date(s.at); return d.getDay() === 5 && d.getDate() === 13; } catch { return false; } }) },

  // ── Games ──────────────────────────────────────────────────
  /* From each game's own results, gameStats.byMode (games/shell.js),
     a modest set per game (plans/achievements.md, phase 4). Celebrated
     only at the end of a game's round; a practice run that finds one
     already true adds it quietly. */
  { id: "game-first-round", name: "First round", desc: "Finish a round of any game.", group: "Games",
    test: (p) => gameModes(p).some(([, m]) => (Number(m.rounds) || 0) > 0), requires: fromGame },
  { id: "game-catch-25", name: "Steady hands", desc: "Catch 25 words in a row in Catch the Word.", group: "Catch the Word",
    test: (p) => gameModes(p, /^catch-/).some(([, m]) => (Number(m.bestStreak) || 0) >= 25), requires: fromGame },
  { id: "game-catch-50", name: "Word catcher", desc: "Catch 50 words in one round of Catch the Word.", group: "Catch the Word",
    test: (p) => gameModes(p, /^catch-/).some(([, m]) => (Number(m.bestCount) || 0) >= 50), requires: fromGame },
  { id: "game-race-60", name: "Past the boar", desc: "Beat the boar, at 60 wpm, in Typing Race.", group: "Typing Race",
    test: (p) => raceWon(p, "race-medium"), requires: fromGame },
  { id: "game-race-100", name: "Past the fox", desc: "Beat the fox, at 100 wpm, in Typing Race.", group: "Typing Race",
    test: (p) => raceWon(p, "race-pro"), requires: fromGame },
  { id: "game-boss-win", name: "Gauntlet", desc: "Defeat all five bosses in Boss Battle.", group: "Boss Battle",
    test: (p) => gameModes(p, /^boss-/).some(([, m]) => (Number(m.wins) || 0) > 0), requires: fromGame },
  { id: "game-boss-hard", name: "Hard gauntlet", desc: "Defeat all five bosses in Boss Battle at pace 70 or higher.", group: "Boss Battle",
    /* A win on Hard, before the pace took its place, is one too. */
    test: (p) => gameSum(p, ["boss-hard"], "wins") > 0 || gameMax(p, ["boss-battle"], "topPace") >= 70, requires: fromGame },
  { id: "game-storm-30", name: "Storm chaser", desc: "Clear 30 fragments in one round of Punctuation Storm.", group: "Punctuation Storm",
    test: (p) => gameModes(p, /^storm/).some(([, m]) => (Number(m.bestCount) || 0) >= 30), requires: fromGame },
  /* Star Shooter (release 110): the pieces of a split asteroid count. */
  { id: "game-stars-40", name: "Clear skies", desc: "Destroy 40 asteroids in one round of Star Shooter.", group: "Star Shooter",
    test: (p) => gameModes(p, /^stars-/).some(([, m]) => (Number(m.bestCount) || 0) >= 40), requires: fromGame },
  /* Word Stack (release 121) and Word Snake (release 122) were retired
     in release 127: their achievements are kept for the profiles that
     earned them, and no longer offered (`retired`, below). */
  { id: "game-stack-10", name: "Full rows", desc: "Clear 10 rows in one round of Word Stack.", group: "Word Stack", retired: true,
    test: (p) => gameModes(p, /^stack-/).some(([, m]) => (Number(m.bestCount) || 0) >= 10), requires: fromGame },
  { id: "game-snake-25", name: "Long snake", desc: "Eat 25 words in one round of Word Snake.", group: "Word Snake", retired: true,
    test: (p) => gameModes(p, /^snake-/).some(([, m]) => (Number(m.bestCount) || 0) >= 25), requires: fromGame },
  /* Typing Golf (release 123): every hole of a round at par. */
  { id: "game-golf-clean", name: "Clean card", desc: "Play all nine holes of Typing Golf at par.", group: "Typing Golf",
    test: (p) => gameModes(p, /^golf-/).some(([, m]) => (Number(m.bestCount) || 0) >= 9), requires: fromGame },

  // ── The catalog of November 22, 2026 ─────────────────────────────
  /* The owner's request of November 22, 2026: many more achievements,
     and no group with only one. Each is judged from what the profile
     keeps (the helpers above), so it unlocks for what that proves. */

  // Streaks
  { id: "streak-5", name: "Five-day streak", desc: "Practice 5 days in a row.", group: "Streaks", test: (p) => streak(p) >= 5 },
  { id: "streak-10", name: "Ten-day streak", desc: "Practice 10 days in a row.", group: "Streaks", test: (p) => streak(p) >= 10 },
  { id: "streak-21", name: "Three-week streak", desc: "Practice 21 days in a row.", group: "Streaks", test: (p) => streak(p) >= 21 },
  { id: "streak-45", name: "Forty-five-day streak", desc: "Practice 45 days in a row.", group: "Streaks", test: (p) => streak(p) >= 45 },
  { id: "streak-90", name: "Ninety-day streak", desc: "Practice 90 days in a row.", group: "Streaks", test: (p) => streak(p) >= 90 },
  { id: "streak-250", name: "250-day streak", desc: "Practice 250 days in a row.", group: "Streaks", test: (p) => streak(p) >= 250 },
  { id: "streak-500", name: "500-day streak", desc: "Practice 500 days in a row.", group: "Streaks", test: (p) => streak(p) >= 500 },

  // Recovery
  { id: "return-30", name: "Back after a month", desc: "Practice again after 30 days or more without a run.", group: "Recovery", test: (p) => longestGap(p) >= 30 },
  { id: "return-90", name: "Back after a season", desc: "Practice again after 90 days or more without a run.", group: "Recovery", test: (p) => longestGap(p) >= 90 },
  { id: "streak-rebuilt", name: "Streak rebuilt", desc: "Reach a seven-day streak a second time.", group: "Recovery", test: (p) => streaksOf(p, 7) >= 2 },

  // Rituals: the days and weeks you practice on
  { id: "days-10", name: "Ten days of practice", desc: "Practice on 10 days.", group: "Rituals", test: (p) => practiceDays(p).length >= 10 },
  { id: "days-30", name: "Thirty days of practice", desc: "Practice on 30 days.", group: "Rituals", test: (p) => practiceDays(p).length >= 30 },
  { id: "days-100", name: "A hundred days of practice", desc: "Practice on 100 days.", group: "Rituals", test: (p) => practiceDays(p).length >= 100 },
  { id: "days-250", name: "250 days of practice", desc: "Practice on 250 days.", group: "Rituals", test: (p) => practiceDays(p).length >= 250 },
  { id: "days-500", name: "500 days of practice", desc: "Practice on 500 days.", group: "Rituals", test: (p) => practiceDays(p).length >= 500 },
  { id: "days-1000", name: "A thousand days of practice", desc: "Practice on 1,000 days.", group: "Rituals", test: (p) => practiceDays(p).length >= 1000 },
  { id: "weekdays-all", name: "Every day of the week", desc: "Practice on every day of the week.", group: "Rituals",
    test: (p) => new Set(practiceDays(p).map(weekdayOf)).size === 7 },
  { id: "weeks-10", name: "Ten weeks", desc: "Practice in 10 weeks.", group: "Rituals", test: (p) => new Set(practiceDays(p).map(weekOf)).size >= 10 },
  { id: "weeks-52", name: "Fifty-two weeks", desc: "Practice in 52 weeks.", group: "Rituals", test: (p) => new Set(practiceDays(p).map(weekOf)).size >= 52 },
  { id: "weekends-10", name: "Ten weekends", desc: "Practice on 10 weekends.", group: "Rituals",
    test: (p) => new Set(practiceDays(p).filter((d) => weekdayOf(d) === 0 || weekdayOf(d) === 6).map(weekOf)).size >= 10 },
  { id: "months-12", name: "Twelve months", desc: "Practice in 12 calendar months.", group: "Rituals", test: (p) => new Set(practiceDays(p).map((d) => d.slice(0, 7))).size >= 12 },

  // Time of day, from the local hour each run was typed in
  { id: "hours-12-of-day", name: "Day and night", desc: "Practice in 12 different hours of the day.", group: "Time of day", test: (p) => hourRuns(p).filter((n) => n > 0).length >= 12 },
  { id: "hours-24-of-day", name: "Around the clock", desc: "Practice in all 24 hours of the day.", group: "Time of day", test: (p) => hourRuns(p).every((n) => n > 0) },
  { id: "runs-morning-50", name: "Morning habit", desc: "Finish 50 runs between 5 AM and noon.", group: "Time of day", test: (p) => runsBetween(p, 5, 12) >= 50, requires: runIn(5, 12) },
  { id: "runs-afternoon-50", name: "Afternoon habit", desc: "Finish 50 runs between noon and 5 PM.", group: "Time of day", test: (p) => runsBetween(p, 12, 17) >= 50, requires: runIn(12, 17) },
  { id: "runs-evening-50", name: "Evening habit", desc: "Finish 50 runs between 5 PM and 10 PM.", group: "Time of day", test: (p) => runsBetween(p, 17, 22) >= 50, requires: runIn(17, 22) },
  { id: "runs-night-50", name: "Night habit", desc: "Finish 50 runs between 10 PM and 5 AM.", group: "Time of day", test: (p) => runsBetween(p, 22, 5) >= 50, requires: runIn(22, 5) },

  // Volume and time
  { id: "sessions-2000", name: "2,000 runs", desc: "Complete 2,000 runs.", group: "Volume", test: (p) => sessions(p) >= 2000 },
  { id: "sessions-5000", name: "5,000 runs", desc: "Complete 5,000 runs.", group: "Volume", test: (p) => sessions(p) >= 5000 },
  { id: "sessions-10000", name: "10,000 runs", desc: "Complete 10,000 runs.", group: "Volume", test: (p) => sessions(p) >= 10000 },
  { id: "chars-25m", name: "Twenty-five million characters", desc: "Type 25,000,000 characters.", group: "Volume", test: (p) => chars(p) >= 25_000_000 },
  { id: "chars-50m", name: "Fifty million characters", desc: "Type 50,000,000 characters.", group: "Volume", test: (p) => chars(p) >= 50_000_000 },
  { id: "time-250h", name: "Two hundred fifty hours in all", desc: "Type for 250 hours in all.", group: "Time", test: (p) => minutes(p) >= 250 * 60 },
  { id: "time-1000h", name: "A thousand hours", desc: "Type for 1,000 hours in all.", group: "Time", test: (p) => minutes(p) >= 1000 * 60 },
  { id: "day-hour", name: "An hour in a day", desc: "Type for an hour in one day.", group: "Time", test: (p) => dayMax(p, "timeMs") >= 3600000 },
  { id: "day-3h", name: "Three hours in a day", desc: "Type for three hours in one day.", group: "Time", test: (p) => dayMax(p, "timeMs") >= 3 * 3600000 },
  { id: "day-runs-25", name: "Twenty-five runs in a day", desc: "Finish 25 runs in one day.", group: "Time", test: (p) => dayRunsMax(p) >= 25 },
  { id: "day-runs-100", name: "A hundred runs in a day", desc: "Finish 100 runs in one day.", group: "Time", test: (p) => dayRunsMax(p) >= 100 },
  { id: "day-chars-50k", name: "Fifty thousand in a day", desc: "Type 50,000 characters in one day.", group: "Time", test: (p) => dayMax(p, "chars") >= 50000 },

  // Speed held over a long run
  { id: "sustain-40-1000", name: "Sustained 40", desc: "Reach 40 wpm in 1,000 characters or more.", group: "Speed",
    test: (p) => speedRuns(p).some((s) => (s.wpm || 0) >= 40 && (s.chars || 0) >= 1000), requires: (s) => fairSpeed(s) && (s.wpm || 0) >= 40 && (s.chars || 0) >= 1000 },
  { id: "sustain-140-2000", name: "Sustained 140", desc: "Reach 140 wpm in 2,000 characters or more.", group: "Speed",
    test: (p) => speedRuns(p).some((s) => (s.wpm || 0) >= 140 && (s.chars || 0) >= 2000), requires: (s) => fairSpeed(s) && (s.wpm || 0) >= 140 && (s.chars || 0) >= 2000 },

  // Levels
  ...[[7, 30], [11, 50], [15, 70], [19, 90], [23, 110], [27, 130], [35, 170]].map(([lv, w]) => ({
    id: `level-${lv}`, name: `Level ${lv}`, desc: `Reach level ${lv} on any keyboard layout: a measured speed of ${w} wpm or more.`, group: "Levels",
    test: (p) => peakLevel(p) >= lv,
  })),

  // Accuracy at speed, and accuracy kept up
  ...[[40, 100], [60, 100], [80, 100], [100, 100], [120, 100], [90, 99], [120, 99]].map(([w, a]) => ({
    id: `clean-${w}-${a}`, name: a === 100 ? `Spotless at ${w} wpm` : `${a}% at ${w} wpm`,
    desc: `Reach ${w} wpm at ${a}% accuracy in a run of 100 characters or more.`, group: "Accuracy",
    test: (p) => cleanAt(p, w, a), requires: cleanAtRun(w, a),
  })),
  { id: "acc100-runs-10", name: "Ten perfect runs", desc: "Finish 10 runs at 100% accuracy.", group: "Accuracy",
    test: (p) => runList(p).filter((s) => (Number(s.acc) || 0) >= 100).length >= 10, requires: (s) => (Number(s.acc) || 0) >= 100 },
  { id: "acc100-runs-50", name: "Fifty perfect runs", desc: "Finish 50 runs at 100% accuracy.", group: "Accuracy",
    test: (p) => keptOrTally(p, (s) => (Number(s.acc) || 0) >= 100, "perfect") >= 50, requires: (s) => (Number(s.acc) || 0) >= 100 },
  { id: "acc95-row-10", name: "Ten steady runs", desc: "Finish 10 runs in a row at 95% accuracy or better.", group: "Accuracy",
    test: (p) => inARow(p, (s) => (Number(s.acc) || 0) >= 95) >= 10, requires: (s) => (Number(s.acc) || 0) >= 95 },
  { id: "acc98-row-10", name: "Ten sharp runs", desc: "Finish 10 runs in a row at 98% accuracy or better.", group: "Accuracy",
    test: (p) => inARow(p, (s) => (Number(s.acc) || 0) >= 98) >= 10, requires: (s) => (Number(s.acc) || 0) >= 98 },

  // Consistency
  { id: "cons-80-500", name: "Even pace", desc: "Reach 80% consistency in 500 characters or more.", group: "Consistency",
    test: (p) => runList(p).some((s) => (Number(s.cons) || 0) >= 80 && (Number(s.chars) || 0) >= 500), requires: (s) => (Number(s.cons) || 0) >= 80 && (Number(s.chars) || 0) >= 500 },
  { id: "cons-85-60", name: "Steady at 60 wpm", desc: "Reach 85% consistency at 60 wpm or faster in 100 characters or more.", group: "Consistency",
    test: (p) => speedRuns(p).some((s) => (Number(s.cons) || 0) >= 85 && (Number(s.wpm) || 0) >= 60), requires: (s) => fastRun(s) && (Number(s.cons) || 0) >= 85 && (Number(s.wpm) || 0) >= 60 },
  { id: "cons-90-80", name: "Steady at 80 wpm", desc: "Reach 90% consistency at 80 wpm or faster in 100 characters or more.", group: "Consistency",
    test: (p) => speedRuns(p).some((s) => (Number(s.cons) || 0) >= 90 && (Number(s.wpm) || 0) >= 80), requires: (s) => fastRun(s) && (Number(s.cons) || 0) >= 90 && (Number(s.wpm) || 0) >= 80 },
  { id: "cons-85-runs-10", name: "Ten even runs", desc: "Finish 10 runs at 85% consistency or better.", group: "Consistency",
    test: (p) => runList(p).filter((s) => (Number(s.cons) || 0) >= 85).length >= 10, requires: (s) => (Number(s.cons) || 0) >= 85 },

  // Personal bests
  { id: "pr-time-15", name: "15-second best", desc: "Set a personal best at the 15-second test.", group: "Bests", test: (p) => hasTestBest(p, "time", 15) },
  { id: "pr-time-120", name: "Two-minute best", desc: "Set a personal best at the 2-minute test.", group: "Bests", test: (p) => hasTestBest(p, "time", 120) },
  { id: "pr-words-10", name: "10-word best", desc: "Set a personal best at 10 words.", group: "Bests", test: (p) => hasTestBest(p, "words", 10) },
  { id: "pr-words-50", name: "50-word best", desc: "Set a personal best at 50 words.", group: "Bests", test: (p) => hasTestBest(p, "words", 50) },
  { id: "all-word-prs", name: "Word-count collector", desc: "Set a personal best at 10, 25, 50, and 100 words.", group: "Bests",
    test: (p) => [10, 25, 50, 100].every((n) => hasTestBest(p, "words", n)) },
  { id: "pr-quote", name: "Quote best", desc: "Set a personal best at a quote test.", group: "Bests", test: (p) => hasKindBest(p, "quote") },
  { id: "pr-dialogue", name: "Dialogue best", desc: "Set a personal best at a dialogue test.", group: "Bests", test: (p) => hasKindBest(p, "dialogue") },
  { id: "bests-10", name: "Ten setups", desc: "Hold personal bests on 10 different setups of timed and word tests.", group: "Bests", test: (p) => setupBests(p) >= 10 },
  { id: "quote-bests-10", name: "Ten quotes of your own", desc: "Hold your own best on 10 different quotes.", group: "Bests", test: (p) => quoteBests(p) >= 10 },

  // Endurance, from the endurance page's records
  ...[[1800, "Thirty minutes"], [3600, "One hour"], [7200, "Two hours"], [14400, "Four hours"], [28800, "Eight hours"]].map(([secs, label]) => ({
    id: `endurance-run-${secs / 60}`, name: `${label}, start to end`,
    desc: `Finish an endurance run of ${secs < 3600 ? `${secs / 60} minutes` : secs === 3600 ? "one hour" : `${secs / 3600} hours`} to its end.`, group: "Endurance",
    test: (p) => enduranceBest(p, secs) >= 0,
  })),
  { id: "endurance-40-30", name: "Forty for half an hour", desc: "Finish a 30-minute endurance run at 40 wpm or faster.", group: "Endurance", test: (p) => enduranceBest(p, 1800) >= 40 },
  { id: "endurance-80-30", name: "Eighty for half an hour", desc: "Finish a 30-minute endurance run at 80 wpm or faster.", group: "Endurance", test: (p) => enduranceBest(p, 1800) >= 80 },
  { id: "endurance-60-60", name: "Sixty for an hour", desc: "Finish a one-hour endurance run at 60 wpm or faster.", group: "Endurance", test: (p) => enduranceBest(p, 3600) >= 60 },

  // Lessons
  { id: "lesson-wpm-40", name: "A lesson at 40 wpm", desc: "Clear a lesson at 40 wpm or faster.", group: "Lessons", test: (p) => lessonBestWpm(p) >= 40 },
  { id: "lesson-wpm-60", name: "A lesson at 60 wpm", desc: "Clear a lesson at 60 wpm or faster.", group: "Lessons", test: (p) => lessonBestWpm(p) >= 60 },
  { id: "lesson-wpm-80", name: "A lesson at 80 wpm", desc: "Clear a lesson at 80 wpm or faster.", group: "Lessons", test: (p) => lessonBestWpm(p) >= 80 },
  /* One for each stage of the course but the first, which "Home row
     complete" already asks for. */
  /* Each id is the stage's permanent place in STAGES (course-stage-2 is
     STAGES[1]), so a stage added later gets a new id; they are listed,
     named and numbered in teaching order (engine/course.js, SEQUENCE). */
  ...COURSE_STAGES.filter((stage) => stage.index !== 0).map((stage) => ({
    id: `course-stage-${stage.index + 1}`, name: `Stage ${stage.num} cleared`,
    desc: `Clear ${stageLessons(stage) === 2 ? "both lessons" : `all ${countWord(stageLessons(stage))} lessons`} of stage ${stage.num}, ${stage.name}.`, group: "Course stages",
    test: (p) => stageCleared(p, stage),
  })),

  // Challenges and drills
  { id: "challenge-10", name: "Ten challenges down", desc: "Beat 10 different challenges.", group: "Challenges", test: (p) => challengesWon(p) >= 10 },
  { id: "challenge-50", name: "Fifty challenges down", desc: "Beat 50 different challenges.", group: "Challenges", test: (p) => challengesWon(p) >= 50 },
  { id: "challenge-500", name: "Five hundred goals", desc: "Beat 500 different challenges.", group: "Challenges", test: (p) => challengesWon(p) >= 500 },
  { id: "daily-14", name: "Two weeks of dailies", desc: "Clear the daily challenge 14 days in a row.", group: "Challenges", test: (p) => dailyRun(p) >= 14 },
  { id: "daily-100", name: "A hundred dailies in a row", desc: "Clear the daily challenge 100 days in a row.", group: "Challenges", test: (p) => dailyRun(p) >= 100 },
  { id: "dailies-50", name: "Fifty dailies", desc: "Clear the daily challenge on 50 days.", group: "Challenges", test: (p) => Object.keys(((p.dailyChallenges || {}).d) || {}).length >= 50 },
  { id: "weekly-12", name: "Twelve weeklies", desc: "Clear the weekly challenge in 12 weeks.", group: "Challenges", test: (p) => weeksWon(p) >= 12 },
  { id: "weekly-52", name: "A year of weeklies", desc: "Clear the weekly challenge in 52 weeks.", group: "Challenges", test: (p) => weeksWon(p) >= 52 },
  { id: "drills-25", name: "Twenty-five drills done", desc: "Finish 25 different drills at 95% accuracy or better.", group: "Drills", test: (p) => drillsDone(p).size >= 25 },
  { id: "drill-bands", name: "Word bands", desc: "Finish a drill of a band of a word list, such as its words 100 to 200.", group: "Drills", test: (p) => drillFamilyDone(p, "bands") },
  { id: "drill-numbers", name: "Number drill", desc: "Finish a drill of numbers.", group: "Drills", test: (p) => drillFamilyDone(p, "numbers") },
  { id: "drill-symbols", name: "Symbol drill", desc: "Finish a drill of a symbol.", group: "Drills", test: (p) => drillFamilyDone(p, "symbols") },
  { id: "drill-code", name: "Code drill", desc: "Finish a drill of a code list's keywords, symbols, or brackets.", group: "Drills", test: (p) => drillFamilyDone(p, "code") },
  /* The words everyone misses come from the account service, and the
     drill is on /drills/ only in the build with accounts. */
  { id: "drill-everyone", name: "Everyone's missed words", desc: "Finish the drill of the words everyone misses this week.", group: "Drills", accounts: true, test: (p) => drillFamilyDone(p, "everyone") },

  // Practice
  { id: "missed-drill-1", name: "Your missed words", desc: "Practice your missed words.", group: "Practice",
    test: (p) => runList(p).some((s) => s.lang === "missed"), requires: (s) => !!s && s.lang === "missed" },
  { id: "missed-drill-25", name: "Twenty-five missed-word runs", desc: "Practice your missed words 25 times.", group: "Practice",
    test: (p) => keptOrTally(p, (s) => s.lang === "missed", "missed") >= 25, requires: (s) => !!s && s.lang === "missed" },

  // Library
  { id: "library-paragraphs-100", name: "A hundred paragraphs", desc: "Type 100 paragraphs from the public-domain library.", group: "Library", test: (p) => libParagraphs(p) >= 100, requires: fromBook },
  { id: "library-paragraphs-500", name: "Five hundred paragraphs", desc: "Type 500 paragraphs from the library.", group: "Library", test: (p) => libParagraphs(p) >= 500, requires: fromBook },
  { id: "library-paragraphs-2000", name: "Two thousand paragraphs", desc: "Type 2,000 paragraphs from the library.", group: "Library", test: (p) => libParagraphs(p) >= 2000, requires: fromBook },
  { id: "library-book-100", name: "Deep in one book", desc: "Type 100 paragraphs of one book from the library.", group: "Library", test: (p) => libMostInBook(p) >= 100, requires: fromBook },
  { id: "library-book-500", name: "Lost in one book", desc: "Type 500 paragraphs of one book from the library.", group: "Library", test: (p) => libMostInBook(p) >= 500, requires: fromBook },
  { id: "library-chapters-10", name: "Ten chapters", desc: "Type paragraphs in 10 different chapters of the library's books.", group: "Library", test: (p) => libChapters(p) >= 10, requires: fromBook },
  { id: "library-books-25", name: "Twenty-five books", desc: "Type paragraphs from 25 different books.", group: "Library", test: (p) => libBooks(p) >= 25, requires: fromBook },
  { id: "library-books-50", name: "Fifty books", desc: "Type paragraphs from 50 different books.", group: "Library", test: (p) => libBooks(p) >= 50, requires: fromBook },

  // Mastery: pieces typed to their end
  { id: "quote-250", name: "Quote keeper", desc: "Complete 250 different quotes.", group: "Mastery", test: (p) => corpusCount(p, "quote") >= 250 },
  { id: "quote-500", name: "Quote library", desc: "Complete 500 different quotes.", group: "Mastery", test: (p) => corpusCount(p, "quote") >= 500 },
  { id: "idiom-100", name: "Phrase scholar", desc: "Complete 100 different idioms.", group: "Mastery", test: (p) => corpusCount(p, "idiom") >= 100 },
  { id: "idiom-250", name: "Phrase book", desc: "Complete 250 different idioms.", group: "Mastery", test: (p) => corpusCount(p, "idiom") >= 250 },
  { id: "poem-50", name: "Verse book", desc: "Complete 50 public-domain poems.", group: "Mastery", test: (p) => corpusCount(p, "poem") >= 50 },
  { id: "parable-10", name: "Parable keeper", desc: "Complete 10 different parables.", group: "Mastery", test: (p) => corpusCount(p, "parable") >= 10 },
  { id: "parable-50", name: "Parable scholar", desc: "Complete 50 different parables.", group: "Mastery", test: (p) => corpusCount(p, "parable") >= 50 },
  { id: "dialogue-10", name: "Ten conversations", desc: "Complete 10 different dialogue passages.", group: "Mastery", test: (p) => corpusCount(p, "dialogue") >= 10 },
  { id: "dictionary-25", name: "Twenty-five entries", desc: "Complete 25 different dictionary entries.", group: "Mastery", test: (p) => corpusCount(p, "dictionary") >= 25 },
  { id: "dictionary-100", name: "A hundred entries", desc: "Complete 100 different dictionary entries.", group: "Mastery", test: (p) => corpusCount(p, "dictionary") >= 100 },

  // Kinds of typing: a first run of each
  ...[
    ["poem", "First poem", "Type a poem."],
    ["idiom", "First idiom", "Type an idiom."],
    ["parable", "First parable", "Type a parable."],
    ["speech", "First speech", "Type from a speech."],
    ["song", "First song", "Type from a song."],
    ["selftalk", "First self-talk line", "Type a self-talk line."],
    ["fact", "First fact", "Type a fact."],
    ["rhyme", "First rhyme", "Type a rhyme."],
    ["twister", "First tongue twister", "Type a tongue twister."],
    ["wikipedia", "First article", "Type from a Wikipedia article."],
    ["letters", "First letter practice", "Finish a run of letter practice."],
    ["dialogue", "First dialogue", "Type a dialogue passage."],
    ["dictionary", "First dictionary entry", "Type a dictionary entry."],
    ["adaptive", "First adaptive run", "Finish an adaptive run."],
    ["drill", "First drill", "Finish a run of a drill."],
  ].map(([mode, name, desc]) => ({
    id: `kind-${mode}`, name, desc, group: "Kinds of typing",
    test: (p) => modeCount(p, mode) >= 1, requires: isMode(mode),
  })),
  { id: "kind-dictation", name: "First dictation", desc: "Finish a dictation.", group: "Kinds of typing",
    test: (p) => runList(p).some((s) => !!s.dict), requires: (s) => !!s && !!s.dict },
  { id: "dictation-25", name: "Twenty-five dictations", desc: "Finish 25 dictations.", group: "Kinds of typing",
    test: (p) => keptOrTally(p, (s) => !!s.dict, "dictation") >= 25, requires: (s) => !!s && !!s.dict },
  { id: "dictation-both", name: "Words and sentences", desc: "Finish a dictation of words and one of sentences.", group: "Kinds of typing",
    test: (p) => { const k = new Set(runList(p).map((s) => s.dict).filter(Boolean)); return k.has("w") && k.has("s"); }, requires: (s) => !!s && !!s.dict },
  { id: "kinds-10", name: "Ten kinds of typing", desc: "Finish runs of 10 different kinds.", group: "Kinds of typing", test: (p) => kindsTyped(p).size >= 10 },
  { id: "kinds-20", name: "Twenty kinds of typing", desc: "Finish runs of 20 different kinds.", group: "Kinds of typing", test: (p) => kindsTyped(p).size >= 20 },

  // More modes (/modes/): a first run, 25 runs and a best of each
  ...[
    ["proverb", "proverbs", "Proverbs", 50],
    ["riddle", "riddles", "Riddles", 40],
    ["numbers", "numbers and dates", "Numbers and dates", 40],
    ["morse", "Morse code", "Morse code", 30],
    ["blank", "Fill in the blank", "Fill in the blank", 50],
  ].flatMap(([kind, nouns, title, wpm]) => [
    { id: `puzzle-${kind}-1`, name: `${title}: a first run`, desc: `Finish a run of ${nouns}.`, group: "More modes",
      test: (p) => modeCount(p, kind) >= 1, requires: isMode(kind) },
    { id: `puzzle-${kind}-25`, name: `${title}: 25 runs`, desc: `Finish 25 runs of ${nouns}.`, group: "More modes",
      test: (p) => keptOrTally(p, isMode(kind), tallyField(kind)) >= 25, requires: isMode(kind) },
    { id: `puzzle-${kind}-best`, name: `${title} at ${wpm} wpm`, desc: `Set a best of ${wpm} wpm or more for ${nouns}.`, group: "More modes",
      test: (p) => puzzleBest(p, kind) >= wpm, requires: isMode(kind) },
  ]),
  /* Mental math's best is problems right a minute, not a speed. */
  { id: "puzzle-math-1", name: "Mental math: a first run", desc: "Finish a run of mental math.", group: "More modes",
    test: (p) => modeCount(p, "math") >= 1, requires: isMode("math") },
  { id: "puzzle-math-25", name: "Mental math: 25 runs", desc: "Finish 25 runs of mental math.", group: "More modes",
    test: (p) => keptOrTally(p, isMode("math"), tallyField("math")) >= 25, requires: isMode("math") },
  { id: "puzzle-math-best", name: "Mental math at 20 a minute", desc: "Set a best of 20 problems right a minute or more in mental math.", group: "More modes",
    test: (p) => mathBest(p) >= 20, requires: isMode("math") },
  { id: "puzzle-all", name: "Every mode on More modes", desc: `Finish a run of each of the ${countWord(PUZZLE_KINDS.length)} modes on More modes.`, group: "More modes",
    test: (p) => PUZZLE_KINDS.every((k) => modeCount(p, k) >= 1) },

  // Languages and layouts
  { id: "lang-2", name: "A second language", desc: "Type word lists in 2 languages.", group: "Languages and layouts", test: (p) => realLangs(p).size >= 2 },
  { id: "lang-3", name: "Three languages", desc: "Type word lists in 3 languages.", group: "Languages and layouts", test: (p) => realLangs(p).size >= 3 },
  { id: "lang-5", name: "Five languages", desc: "Type word lists in 5 languages.", group: "Languages and layouts", test: (p) => realLangs(p).size >= 5 },
  { id: "lang-10", name: "Ten languages", desc: "Type word lists in 10 languages.", group: "Languages and layouts", test: (p) => realLangs(p).size >= 10 },
  { id: "script-cyrillic", name: "Cyrillic", desc: "Finish a run in the Cyrillic alphabet.", group: "Languages and layouts",
    test: (p) => runList(p).some((s) => s.scr === "cyrl"), requires: (s) => !!s && s.scr === "cyrl" },
  { id: "script-greek", name: "Greek", desc: "Finish a run in the Greek alphabet.", group: "Languages and layouts",
    test: (p) => runList(p).some((s) => s.scr === "grek"), requires: (s) => !!s && s.scr === "grek" },
  { id: "lang-rtl", name: "Right to left", desc: "Type from the word list of a language written right to left.", group: "Languages and layouts",
    test: (p) => runList(p).some((s) => RTL_LANGS.has(realLang(s.lang))), requires: (s) => !!s && RTL_LANGS.has(realLang(s.lang)) },
  { id: "code-3", name: "Three programming languages", desc: "Type code lists in 3 programming languages.", group: "Languages and layouts", test: (p) => codeLists(p).size >= 3 },
  { id: "code-10", name: "Ten programming languages", desc: "Type code lists in 10 programming languages.", group: "Languages and layouts", test: (p) => codeLists(p).size >= 10 },
  { id: "layout-2", name: "A second layout", desc: "Type on 2 keyboard layouts.", group: "Languages and layouts", test: (p) => layoutsTyped(p).size >= 2 },
  { id: "layout-3", name: "Three layouts", desc: "Type on 3 keyboard layouts.", group: "Languages and layouts", test: (p) => layoutsTyped(p).size >= 3 },
  { id: "touch-run", name: "On a touch screen", desc: "Finish a run on a touch screen.", group: "Languages and layouts",
    test: (p) => runList(p).some((s) => !!s.tch), requires: (s) => !!s && !!s.tch },

  // Rules and modifiers
  { id: "rule-strict", name: "Strict rules", desc: "Finish a run under the Strict rules.", group: "Rules and modifiers",
    test: (p) => runList(p).some((s) => s.rule === "strict"), requires: (s) => !!s && s.rule === "strict" },
  { id: "rule-expert", name: "Expert rules", desc: "Finish a run under the Expert rules.", group: "Rules and modifiers",
    test: (p) => runList(p).some((s) => s.rule === "expert"), requires: (s) => !!s && s.rule === "expert" },
  { id: "rule-master", name: "Master rules", desc: "Finish a run under the Master rules.", group: "Rules and modifiers",
    test: (p) => runList(p).some((s) => s.rule === "master"), requires: (s) => !!s && s.rule === "master" },
  { id: "master-60", name: "Master at 60 wpm", desc: "Reach 60 wpm in 100 characters or more under the Master rules.", group: "Rules and modifiers",
    test: (p) => speedRuns(p).some((s) => s.rule === "master" && (Number(s.wpm) || 0) >= 60), requires: (s) => fastRun(s) && s.rule === "master" && (Number(s.wpm) || 0) >= 60 },
  { id: "extras-both", name: "Punctuation and numbers", desc: "Finish a test with both Punctuation and Numbers on.", group: "Rules and modifiers",
    test: (p) => runList(p).some((s) => /p/.test(s.extras || "") && /n/.test(s.extras || "")) },
  { id: "mods-1", name: "First modifier", desc: "Finish a run with a test modifier on.", group: "Rules and modifiers",
    test: (p) => modsTried(p).size >= 1, requires: (s) => modsOf(s).length > 0 },
  { id: "mods-5", name: "Five modifiers", desc: "Finish runs with 5 different test modifiers.", group: "Rules and modifiers",
    test: (p) => modsTried(p).size >= 5, requires: (s) => modsOf(s).length > 0 },
  { id: "mods-15", name: "Fifteen modifiers", desc: "Finish runs with 15 different test modifiers.", group: "Rules and modifiers",
    test: (p) => modsTried(p).size >= 15, requires: (s) => modsOf(s).length > 0 },

  // Collections and pins
  { id: "collection-first", name: "A first collection", desc: "Make a collection.", group: "Collections and pins", test: (p) => liveCollections(p).length >= 1 },
  { id: "collections-5", name: "Five collections", desc: "Keep five collections.", group: "Collections and pins", test: (p) => liveCollections(p).length >= 5 },
  { id: "collection-25", name: "A full collection", desc: "Put 25 texts in one collection.", group: "Collections and pins", test: (p) => liveCollections(p).some((c) => entriesOf(c).length >= 25) },
  { id: "collection-kinds", name: "Every kind of text", desc: "Put a quote, a poem, an idiom, and a parable in one collection.", group: "Collections and pins",
    test: (p) => liveCollections(p).some((c) => { const k = new Set(entriesOf(c).map((e) => e.kind)); return ["quote", "poem", "idiom", "parable"].every((x) => k.has(x)); }) },
  { id: "pin-first", name: "A first pin", desc: "Pin a test, a game, or a book.", group: "Collections and pins", test: (p) => livePins(p) >= 1 },
  { id: "pins-5", name: "Five pins", desc: "Keep five pins at once.", group: "Collections and pins", test: (p) => livePins(p) >= 5 },

  // Ranked runs, only in the build with accounts
  { id: "ranked-1", name: "First ranked run", desc: "Finish a ranked run, a duel, or a race.", group: "Ranked", accounts: true,
    test: (p) => runList(p).some(ranked), requires: ranked },
  { id: "ranked-10", name: "Ten ranked runs", desc: "Finish 10 ranked runs, duels, or races.", group: "Ranked", accounts: true,
    test: (p) => keptOrTally(p, ranked, "ranked") >= 10, requires: ranked },
  { id: "ranked-50", name: "Fifty ranked runs", desc: "Finish 50 ranked runs, duels, or races.", group: "Ranked", accounts: true,
    test: (p) => keptOrTally(p, ranked, "ranked") >= 50, requires: ranked },
  { id: "ranked-100", name: "A hundred ranked runs", desc: "Finish 100 ranked runs, duels, or races.", group: "Ranked", accounts: true,
    test: (p) => keptOrTally(p, ranked, "ranked") >= 100, requires: ranked },
  { id: "ranked-clean", name: "A clean ranked run", desc: "Finish a ranked run, a duel, or a race at 100% accuracy.", group: "Ranked", accounts: true,
    test: (p) => runList(p).some((s) => ranked(s) && (Number(s.acc) || 0) >= 100), requires: (s) => ranked(s) && (Number(s.acc) || 0) >= 100 },
  { id: "ranked-80", name: "Ranked at 80 wpm", desc: "Reach 80 wpm in a ranked run, a duel, or a race of 100 characters or more.", group: "Ranked", accounts: true,
    test: (p) => runList(p).some((s) => ranked(s) && fastRun(s) && (Number(s.wpm) || 0) >= 80), requires: (s) => ranked(s) && fastRun(s) && (Number(s.wpm) || 0) >= 80 },

  // Duels and races (release 545), only in the build with accounts: a
  // saved run of a live race carries vs "live", of a recorded duel "duel"
  // (engine/session-recorder.js, release 538).
  { id: "live-race-1", name: "First live race", desc: "Finish a live race.", group: "Duels and races", accounts: true,
    test: (p) => runList(p).some(liveRace), requires: liveRace },
  { id: "live-race-10", name: "Ten live races", desc: "Finish 10 live races.", group: "Duels and races", accounts: true,
    test: (p) => runList(p).filter(liveRace).length >= 10, requires: liveRace },
  { id: "live-race-50", name: "Fifty live races", desc: "Finish 50 live races.", group: "Duels and races", accounts: true,
    test: (p) => runList(p).filter(liveRace).length >= 50, requires: liveRace },
  { id: "live-race-100", name: "A hundred live races", desc: "Finish 100 live races.", group: "Duels and races", accounts: true,
    test: (p) => runList(p).filter(liveRace).length >= 100, requires: liveRace },
  { id: "live-race-500", name: "Five hundred live races", desc: "Finish 500 live races.", group: "Duels and races", accounts: true,
    test: (p) => runList(p).filter(liveRace).length >= 500, requires: liveRace },
  { id: "live-race-clean", name: "A clean live race", desc: "Finish a live race at 100% accuracy.", group: "Duels and races", accounts: true,
    test: (p) => runList(p).some((s) => liveRace(s) && (Number(s.acc) || 0) >= 100), requires: (s) => liveRace(s) && (Number(s.acc) || 0) >= 100 },
  { id: "duel-typed-1", name: "First duel", desc: "Finish a duel.", group: "Duels and races", accounts: true,
    test: (p) => runList(p).some(duelRun), requires: duelRun },
  { id: "duel-typed-10", name: "Ten duels", desc: "Finish 10 duels.", group: "Duels and races", accounts: true,
    test: (p) => runList(p).filter(duelRun).length >= 10, requires: duelRun },
  { id: "duel-typed-50", name: "Fifty duels", desc: "Finish 50 duels.", group: "Duels and races", accounts: true,
    test: (p) => runList(p).filter(duelRun).length >= 50, requires: duelRun },
  { id: "duel-typed-100", name: "A hundred duels", desc: "Finish 100 duels.", group: "Duels and races", accounts: true,
    test: (p) => runList(p).filter(duelRun).length >= 100, requires: duelRun },

  // Games
  { id: "games-rounds-10", name: "Ten rounds", desc: "Finish 10 rounds of the games.", group: "Games", test: (p) => gameSum(p, GAME_KEYS_EVER, "rounds") >= 10, requires: fromGame },
  { id: "games-rounds-50", name: "Fifty rounds", desc: "Finish 50 rounds of the games.", group: "Games", test: (p) => gameSum(p, GAME_KEYS_EVER, "rounds") >= 50, requires: fromGame },
  { id: "games-rounds-250", name: "Two hundred fifty rounds", desc: "Finish 250 rounds of the games.", group: "Games", test: (p) => gameSum(p, GAME_KEYS_EVER, "rounds") >= 250, requires: fromGame },
  { id: "games-every-game", name: "Every game", desc: `Finish a round of each of the ${countWord(Object.keys(GAME_KEYS).length)} games.`, group: "Games",
    test: (p) => Object.keys(GAME_KEYS).every((id) => gameSum(p, keysOfGame(id), "rounds") > 0), requires: fromGame },
  { id: "games-every-mode", name: "Every mode of every game", desc: allModes(ALL_MODES.length, "the games"), group: "Games",
    test: (p) => playedEach(p, ALL_MODES), requires: fromGame },
  { id: "games-days-7", name: "A week of games", desc: "Play the games on 7 days.", group: "Games", test: (p) => gameDays(p) >= 7, requires: fromGame },
  { id: "games-days-30", name: "A month of games", desc: "Play the games on 30 days.", group: "Games", test: (p) => gameDays(p) >= 30, requires: fromGame },
  { id: "games-hour", name: "An hour of games", desc: "Type for an hour in all in the games.", group: "Games", test: (p) => gameHours(p) >= 1, requires: fromGame },
  { id: "games-10h", name: "Ten hours of games", desc: "Type for 10 hours in all in the games.", group: "Games", test: (p) => gameHours(p) >= 10, requires: fromGame },

  { id: "catch-rounds-25", name: "Twenty-five catches", desc: "Finish 25 rounds of Catch the Word.", group: "Catch the Word", test: (p) => gameSum(p, GAME_KEYS.catch, "rounds") >= 25, requires: fromGame },
  { id: "catch-100", name: "A hundred caught", desc: "Catch 100 words in one round of Catch the Word.", group: "Catch the Word", test: (p) => gameMax(p, GAME_KEYS.catch, "bestCount") >= 100, requires: fromGame },
  { id: "catch-combo-50", name: "Fifty in a row", desc: "Catch 50 words in a row in Catch the Word.", group: "Catch the Word", test: (p) => gameMax(p, GAME_KEYS.catch, "bestStreak") >= 50, requires: fromGame },
  { id: "catch-sprint-40", name: "Sprint catcher", desc: "Catch 40 words in one Sprint round of Catch the Word.", group: "Catch the Word", test: (p) => gameMax(p, ["catch-sprint"], "bestCount") >= 40, requires: fromGame },
  { id: "catch-defuse-30", name: "Defuser", desc: "Catch 30 words in one Defuse round of Catch the Word.", group: "Catch the Word", test: (p) => gameMax(p, CATCH_MODES[2], "bestCount") >= 30, requires: fromGame },
  { id: "catch-total-1000", name: "A thousand caught", desc: "Catch 1,000 words in all in Catch the Word.", group: "Catch the Word", test: (p) => gameSum(p, GAME_KEYS.catch, "totalCaught") >= 1000, requires: fromGame },
  { id: "catch-all-modes", name: "Every way to catch", desc: allModes(countWord(CATCH_MODES.length), "Catch the Word"), group: "Catch the Word", test: (p) => playedEach(p, CATCH_MODES), requires: fromGame },

  { id: "race-40", name: "Past the toad", desc: "Beat the toad, at 40 wpm, in Typing Race.", group: "Typing Race", test: (p) => raceWon(p, "race-easy"), requires: fromGame },
  { id: "race-80", name: "Past the wolf", desc: "Beat the wolf, at 80 wpm, in Typing Race.", group: "Typing Race", test: (p) => raceWon(p, "race-hard"), requires: fromGame },
  { id: "race-best", name: "Faster than yourself", desc: "Beat your own fastest win in Typing Race.", group: "Typing Race", test: (p) => raceWon(p, "race-best"), requires: fromGame },
  { id: "race-120", name: "A win at 120 wpm", desc: "Win a race in Typing Race at 120 wpm or faster.", group: "Typing Race", test: (p) => gameMax(p, RACE_EVER, "highScore") >= 120, requires: fromGame },
  { id: "race-wins-10", name: "Ten wins", desc: "Win 10 races in Typing Race.", group: "Typing Race", test: (p) => gameSum(p, RACE_EVER, "wins") >= 10, requires: fromGame },
  { id: "race-wins-50", name: "Fifty wins", desc: "Win 50 races in Typing Race.", group: "Typing Race", test: (p) => gameSum(p, RACE_EVER, "wins") >= 50, requires: fromGame },
  { id: "race-rounds-25", name: "Twenty-five races", desc: "Finish 25 races in Typing Race.", group: "Typing Race", test: (p) => gameSum(p, RACE_EVER, "rounds") >= 25, requires: fromGame },

  { id: "boss-first", name: "First boss down", desc: "Defeat a boss in Boss Battle.", group: "Boss Battle", test: (p) => gameMax(p, keysOfGame("boss"), "bestCount") >= 1, requires: fromGame },
  { id: "boss-three", name: "Three bosses down", desc: "Defeat three bosses in one round of Boss Battle.", group: "Boss Battle", test: (p) => gameMax(p, keysOfGame("boss"), "bestCount") >= 3, requires: fromGame },
  { id: "boss-wins-5", name: "Five gauntlets", desc: "Defeat all five bosses in five rounds of Boss Battle.", group: "Boss Battle", test: (p) => gameSum(p, keysOfGame("boss"), "wins") >= 5, requires: fromGame },
  { id: "boss-hard-5", name: "Five hard gauntlets", desc: "Defeat all five bosses at pace 70 or higher in five rounds of Boss Battle.", group: "Boss Battle",
    /* A win on Hard, as Boss Battle was until its rebuilding, counts too. */
    test: (p) => gameSum(p, ["boss-hard"], "wins") + gameSum(p, ["boss-battle"], "hardWins") >= 5, requires: fromGame },
  { id: "boss-combo-30", name: "Combo of 30", desc: "Reach a combo of 30 in Boss Battle.", group: "Boss Battle", test: (p) => gameMax(p, keysOfGame("boss"), "bestStreak") >= 30, requires: fromGame },
  { id: "boss-rounds-25", name: "Twenty-five battles", desc: "Finish 25 rounds of Boss Battle.", group: "Boss Battle", test: (p) => gameSum(p, keysOfGame("boss"), "rounds") >= 25, requires: fromGame },

  { id: "storm-15", name: "First squall", desc: "Clear 15 fragments in one round of Punctuation Storm.", group: "Punctuation Storm", test: (p) => gameMax(p, GAME_KEYS.storm, "bestCount") >= 15, requires: fromGame },
  { id: "storm-60", name: "Storm rider", desc: "Clear 60 fragments in one round of Punctuation Storm.", group: "Punctuation Storm", test: (p) => gameMax(p, GAME_KEYS.storm, "bestCount") >= 60, requires: fromGame },
  { id: "storm-prose-30", name: "Prose storm", desc: "Clear 30 fragments in one Prose round of Punctuation Storm.", group: "Punctuation Storm", test: (p) => gameMax(p, STORM_MODES[1], "bestCount") >= 30, requires: fromGame },
  { id: "storm-code-30", name: "Code storm", desc: "Clear 30 fragments in one Code round of Punctuation Storm.", group: "Punctuation Storm", test: (p) => gameMax(p, STORM_MODES[2], "bestCount") >= 30, requires: fromGame },
  { id: "storm-combo-25", name: "Storm combo", desc: "Reach a combo of 25 in Punctuation Storm.", group: "Punctuation Storm", test: (p) => gameMax(p, GAME_KEYS.storm, "bestStreak") >= 25, requires: fromGame },
  { id: "storm-total-500", name: "Five hundred fragments", desc: "Clear 500 fragments in all in Punctuation Storm.", group: "Punctuation Storm", test: (p) => gameSum(p, GAME_KEYS.storm, "totalCaught") >= 500, requires: fromGame },
  { id: "storm-all-modes", name: "Every storm", desc: allModes(countWord(STORM_MODES.length), "Punctuation Storm"), group: "Punctuation Storm", test: (p) => playedEach(p, STORM_MODES), requires: fromGame },

  { id: "stars-20", name: "First volley", desc: "Destroy 20 asteroids in one round of Star Shooter.", group: "Star Shooter", test: (p) => gameMax(p, STARS_EVER, "bestCount") >= 20, requires: fromGame },
  { id: "stars-80", name: "Asteroid field", desc: "Destroy 80 asteroids in one round of Star Shooter.", group: "Star Shooter", test: (p) => gameMax(p, STARS_EVER, "bestCount") >= 80, requires: fromGame },
  { id: "stars-sprint-50", name: "Sprint shooter", desc: "Destroy 50 asteroids in one Sprint round of Star Shooter.", group: "Star Shooter", test: (p) => gameMax(p, ["stars-sprint"], "bestCount") >= 50, requires: fromGame },
  { id: "stars-survival-60", name: "Survivor", desc: "Destroy 60 asteroids in one Survival round of Star Shooter.", group: "Star Shooter", retired: true, test: (p) => gameMax(p, RETIRED_MODE_KEYS.stars, "bestCount") >= 60, requires: fromGame },
  { id: "stars-combo-30", name: "Steady aim", desc: "Reach a combo of 30 in Star Shooter.", group: "Star Shooter", test: (p) => gameMax(p, STARS_EVER, "bestStreak") >= 30, requires: fromGame },
  { id: "stars-total-1000", name: "A thousand asteroids", desc: "Destroy 1,000 asteroids in all in Star Shooter.", group: "Star Shooter", test: (p) => gameSum(p, STARS_EVER, "totalCaught") >= 1000, requires: fromGame },
  { id: "stars-all-modes", name: "Every flight", desc: allModes(countWord(GAME_KEYS.stars.length), "Star Shooter"), group: "Star Shooter", test: (p) => playedAll(p, GAME_KEYS.stars), requires: fromGame },
  /* Word Stack, Word Snake and Typing Golf (releases 121 to 123): a
     group each, as every game has. bestCount is rows cleared, words
     eaten and holes at par; totalCaught their sum over all rounds.
     Word Stack and Word Snake were retired in release 127, and their
     groups with them. */
  { id: "stack-rows-3", name: "First rows", desc: "Clear three rows in one round of Word Stack.", group: "Word Stack", retired: true, test: (p) => gameMax(p, RETIRED_GAME_KEYS.stack, "bestCount") >= 3, requires: fromGame },
  { id: "stack-rows-25", name: "Deep well", desc: "Clear 25 rows in one round of Word Stack.", group: "Word Stack", retired: true, test: (p) => gameMax(p, RETIRED_GAME_KEYS.stack, "bestCount") >= 25, requires: fromGame },
  { id: "stack-total-200", name: "Two hundred rows", desc: "Clear 200 rows in all in Word Stack.", group: "Word Stack", retired: true, test: (p) => gameSum(p, RETIRED_GAME_KEYS.stack, "totalCaught") >= 200, requires: fromGame },
  { id: "stack-all-modes", name: "Both wells", desc: allModes(countWord(RETIRED_GAME_KEYS.stack.length), "Word Stack"), group: "Word Stack", retired: true, test: (p) => playedAll(p, RETIRED_GAME_KEYS.stack), requires: fromGame },
  { id: "snake-words-10", name: "Growing", desc: "Eat 10 words in one round of Word Snake.", group: "Word Snake", retired: true, test: (p) => gameMax(p, RETIRED_GAME_KEYS.snake, "bestCount") >= 10, requires: fromGame },
  { id: "snake-words-50", name: "Very long snake", desc: "Eat 50 words in one round of Word Snake.", group: "Word Snake", retired: true, test: (p) => gameMax(p, RETIRED_GAME_KEYS.snake, "bestCount") >= 50, requires: fromGame },
  { id: "snake-total-500", name: "Five hundred words", desc: "Eat 500 words in all in Word Snake.", group: "Word Snake", retired: true, test: (p) => gameSum(p, RETIRED_GAME_KEYS.snake, "totalCaught") >= 500, requires: fromGame },
  { id: "snake-all-modes", name: "Both gardens", desc: allModes(countWord(RETIRED_GAME_KEYS.snake.length), "Word Snake"), group: "Word Snake", retired: true, test: (p) => playedAll(p, RETIRED_GAME_KEYS.snake), requires: fromGame },
  { id: "golf-par-5", name: "Five at par", desc: "Play five holes of one round of Typing Golf at par.", group: "Typing Golf", test: (p) => gameMax(p, GAME_KEYS.golf, "bestCount") >= 5, requires: fromGame },
  { id: "golf-total-100", name: "A hundred at par", desc: "Play 100 holes at par in all in Typing Golf.", group: "Typing Golf", test: (p) => gameSum(p, GAME_KEYS.golf, "totalCaught") >= 100, requires: fromGame },
  /* The two it has always named: the daily course came later, and
     nobody part of the way there loses ground to it. */
  { id: "golf-all-modes", name: "Both courses", desc: "Finish a round on each course of Typing Golf.", group: "Typing Golf", test: (p) => playedAll(p, ["golf-short", "golf-long"]), requires: fromGame },
  /* Skyline Guard (release 127): bestCount is the words shot down in a
     round, totalCaught their sum over all rounds. */
  { id: "skyline-20", name: "First defense", desc: "Shoot down 20 words in one round of Skyline Guard.", group: "Skyline Guard", test: (p) => gameMax(p, GAME_KEYS.skyline, "bestCount") >= 20, requires: fromGame },
  { id: "skyline-80", name: "Night watch", desc: "Shoot down 80 words in one round of Skyline Guard.", group: "Skyline Guard", test: (p) => gameMax(p, GAME_KEYS.skyline, "bestCount") >= 80, requires: fromGame },
  { id: "skyline-sprint-60", name: "Sprint guard", desc: "Shoot down 60 words in one Sprint round of Skyline Guard.", group: "Skyline Guard", test: (p) => gameMax(p, ["skyline-sprint"], "bestCount") >= 60, requires: fromGame },
  { id: "skyline-combo-30", name: "Unbroken watch", desc: "Reach a combo of 30 in Skyline Guard.", group: "Skyline Guard", test: (p) => gameMax(p, GAME_KEYS.skyline, "bestStreak") >= 30, requires: fromGame },
  { id: "skyline-total-1000", name: "A thousand words shot down", desc: "Shoot down 1,000 words in all in Skyline Guard.", group: "Skyline Guard", test: (p) => gameSum(p, GAME_KEYS.skyline, "totalCaught") >= 1000, requires: fromGame },
  { id: "skyline-all-modes", name: "Both watches", desc: allModes(countWord(GAME_KEYS.skyline.length), "Skyline Guard"), group: "Skyline Guard", test: (p) => playedAll(p, GAME_KEYS.skyline), requires: fromGame },
  /* Ciphers (plans/guerrilla-theme.md, item 9): bestCount is the
     dispatches decoded in a round, totalCaught their sum over all rounds. */
  { id: "ciphers-sprint-4", name: "Quick decoder", desc: "Decode four dispatches in one Sprint round of Ciphers.", group: "Ciphers", test: (p) => gameMax(p, ["ciphers-sprint"], "bestCount") >= 4, requires: fromGame },
  { id: "ciphers-total-50", name: "Fifty dispatches", desc: "Decode 50 dispatches in all in Ciphers.", group: "Ciphers", test: (p) => gameSum(p, GAME_KEYS.ciphers, "totalCaught") >= 50, requires: fromGame },
  { id: "ciphers-all-modes", name: "Every channel", desc: allModes(countWord(GAME_KEYS.ciphers.length), "Ciphers"), group: "Ciphers", test: (p) => playedAll(p, GAME_KEYS.ciphers), requires: fromGame },
  /* Fireworks: the shells a profile has earned (games/fireworks-rules.js),
     kept in gameStats.fireworks. */
  { id: "fireworks-shells-4", name: "Four shells", desc: "Earn four of the twelve shells of Fireworks.", group: "Fireworks", test: (p) => shellCount(p) >= 4, requires: fromGame },
  { id: "fireworks-shells-12", name: "The full box", desc: "Earn all twelve shells of Fireworks.", group: "Fireworks", test: (p) => shellCount(p) >= 12, requires: fromGame },
  { id: "fireworks-all-modes", name: "Every sky", desc: "Finish a show in three places of Fireworks.", group: "Fireworks", test: (p) => placesOf(p) >= 3, requires: fromGame },
  { id: "fire-dawn", name: "Still burning", desc: "Keep the fire until dawn in a short or long night.", group: "Keep the Fire", test: (p) => gameSum(p, GAME_KEYS.fire, "wins") >= 1, requires: fromGame },
  { id: "fire-dawn-10", name: "Ten dawns", desc: "Keep the fire until dawn on ten nights.", group: "Keep the Fire", test: (p) => gameSum(p, GAME_KEYS.fire, "wins") >= 10, requires: fromGame },
  { id: "fire-all-modes", name: "Every night", desc: `Finish a night in each of the ${countWord(GAME_KEYS.fire.length)} modes of Keep the Fire.`, group: "Keep the Fire", test: (p) => playedAll(p, GAME_KEYS.fire), requires: fromGame },
  { id: "starbystar-first", name: "First light", desc: "Type a whole constellation.", group: "Star by Star", test: (p) => figuresFound(p) >= 1, requires: fromGame },
  { id: "starbystar-8", name: "Eight lights", desc: "Find eight constellations.", group: "Star by Star", test: (p) => figuresFound(p) >= 8, requires: fromGame },
  { id: "starbystar-dawn", name: "Until dawn", desc: "Type through a night of Star by Star.", group: "Star by Star", test: (p) => gameSum(p, GAME_KEYS.starbystar, "wins") >= 1, requires: fromGame },
  { id: "worldbyworld-first", name: "Out of the dark", desc: "Type a whole world.", group: "World by World", test: (p) => figuresFound(p, "worldbyworld") >= 1, requires: fromGame },
  { id: "worldbyworld-5", name: "Five worlds", desc: "Type five worlds.", group: "World by World", test: (p) => figuresFound(p, "worldbyworld") >= 5, requires: fromGame },
  { id: "worldbyworld-outward", name: "Five and a half hours", desc: "Type The long way out.", group: "World by World", test: (p) => !!(((((p && p.gameStats) || {}).worldbyworld || {}).figures || {}).outward || {}).n, requires: fromGame },
  { id: "offtheearth-first", name: "The first ones", desc: "Type the first chapter of Off the Earth.", group: "Off the Earth", test: (p) => !!((((((p && p.gameStats) || {}).offtheearth || {}).figures || {}).first || {}).n), requires: fromGame },
  { id: "offtheearth-moon", name: "On the Moon", desc: "Type the second chapter of Off the Earth.", group: "Off the Earth", test: (p) => !!((((((p && p.gameStats) || {}).offtheearth || {}).figures || {}).moon || {}).n), requires: fromGame },
  { id: "offtheearth-clear", name: "A clear view", desc: "Type a chapter of Off the Earth, every line clear.", group: "Off the Earth", test: (p) => Object.entries(CHAPTER_LINES).some(([id, n]) => Number((((((p && p.gameStats) || {}).offtheearth || {}).figures || {})[id] || {}).c) >= n), requires: fromGame },
  { id: "crew-leg", name: "First leg", desc: "Make a leg of All Hands.", group: "All Hands", test: (p) => gameMax(p, GAME_KEYS.crew, "bestCount") >= 1, requires: fromGame },
  { id: "crew-mail", name: "The mail is in", desc: "Bring the mail in on a run of All Hands.", group: "All Hands", test: (p) => gameSum(p, GAME_KEYS.crew, "wins") >= 1, requires: fromGame },
  { id: "crew-clean", name: "Every word heard", desc: "Finish a run of All Hands with a leg made and every call of yours clean.", group: "All Hands", test: (p) => gameSum(p, GAME_KEYS.crew, "cleanRuns") >= 1, requires: fromGame },
  { id: "crew-early", name: "Ahead of the call", desc: "Work ten controls in All Hands before their calls are finished.", group: "All Hands", test: (p) => gameSum(p, GAME_KEYS.crew, "early") >= 10, requires: fromGame },
  { id: "comingtolight-first", name: "First print", desc: "Bring up a whole picture in Coming to Light.", group: "Coming to Light", test: (p) => figuresFound(p, "comingtolight") >= 1, requires: fromGame },
  { id: "comingtolight-10", name: "Ten prints", desc: "Bring up ten pictures in Coming to Light.", group: "Coming to Light", test: (p) => figuresFound(p, "comingtolight") >= 10, requires: fromGame },
];

/* An achievement marked `accounts` is about a part of the site that only
   the build with accounts has (a ranked run, a duel, the words everyone
   misses), so it is in the catalog of that build alone, and every
   sentence about the catalog is true in both (CLAUDE.md). That build
   writes <meta name="gt-api"> on every page (layouts/base.njk). In Node,
   with no page, the catalog is the one without accounts; a gate asks for
   either with catalogFor(). */
export const accountsBuild = () => {
  try { return typeof document !== "undefined" && !!document.querySelector('meta[name="gt-api"]'); } catch { return false; }
};
export const catalogFor = (accounts) => ALL_ACHIEVEMENTS.filter((a) => !a.accounts || !!accounts);
export const ACHIEVEMENTS = catalogFor(accountsBuild());

/* The figures a ladder counts, read from the profile the way the tests
   above read them (engine/achievement-families.js: a ladder's card says
   "68 of 70 wpm"). Display only; nothing here decides what is earned. */
export const FIGURES = {
  wpm: bestWpm,
  runs: sessions,
  streak,
  level: peakLevel,
  chars,
  hours: (p) => Math.floor(((Number(p.lifetime?.totalMs) || 0) / 3600000) * 10) / 10,
  days: (p) => practiceDays(p).length,
  weeks: (p) => new Set(practiceDays(p).map(weekOf)).size,
};

/* A retired achievement belongs to a game the site no longer has (Word
   Stack and Word Snake, release 127) or to a mode it no longer has (Star
   Shooter's Survival), or was one of a pair that asked
   the same thing (`sameAs`, the one kept; the owner, November 22, 2026:
   eighteen pairs, one of each retired). Every id ever shipped stays in the
   catalog, since a profile that earned one keeps it: it is shown, with
   its group, only to a profile that holds it, and it is never earned
   anew (evaluate, below). `offered` is the catalog a profile can still
   earn, which the guide counts; `shownTo` is what Stats draws for one
   profile: the offered ones and the retired ones it holds. */
export const offered = (list = ACHIEVEMENTS) => list.filter((a) => !a.retired);
export function shownTo(list, profile) {
  const have = new Set((profile && profile.achievements) || []);
  return list.filter((a) => !a.retired || have.has(a.id));
}
/* How many achievements a profile has earned, as Stats counts them
   ("214 of 300 earned", stats/achievements-view.js) and the results
   card's Earned section with it (release 346): each id of the catalog
   once, among those shown to the profile, that it holds. Ids the catalog
   has dropped are kept in a profile but not counted. */
export function earnedCount(list, profile) {
  const have = new Set((profile && profile.achievements) || []);
  const ids = new Set(shownTo(list, profile).map((a) => a.id));
  let n = 0;
  for (const id of ids) if (have.has(id)) n++;
  return n;
}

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
export function evaluate(whole, currentSession, before = null) {
  /* Without the runs that earn nothing (engine/paid.js). */
  const profile = paidView(whole);
  const have = new Set((profile.achievements || []).filter((id) => typeof id === "string"));
  const unlockedSet = new Set(have);
  const addedSet = new Set();
  const earnedSet = new Set();
  const quietSet = new Set();
  const seen = new Set();
  const prior = before instanceof Set ? before : Array.isArray(before) ? new Set(before) : null;
  /* A game's round counts toward the games' achievements and toward
     the month's goal and the year's ladders, which add up game rounds
     (engine/periodic.js), and toward nothing else (November 22, 2026). */
  const round = fromGame(currentSession);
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
    /* A retired achievement is kept by a profile that holds it, and
       never earned anew. */
    if (a.retired) continue;
    /* What the profile proved before this run or round was saved
       (`before`, from passing()) was earned by the history, not by this
       run: it is added quietly, and counted, so the card can say so in
       one line instead of listing it (the owner's report of November
       22, 2026: seventeen at once on a Star Shooter round). */
    if (prior && prior.has(a.id)) {
      seen.add(a.id);
      unlockedSet.add(a.id);
      addedSet.add(a.id);
      quietSet.add(a.id);
      continue;
    }
    let pass = false;
    try { pass = !!a.test(profile) || (!!a.run && !!currentSession && !round && !!a.run(currentSession)); } catch { pass = false; }
    if (!pass) continue;
    seen.add(a.id);
    unlockedSet.add(a.id);
    addedSet.add(a.id);
    // Newly unlocked. Decide whether to celebrate it or absorb it
    // silently. If the achievement specifies a `requires` predicate
    // and we have a current session, the session must match.
    let celebrate = true;
    if (round && a.requires !== fromGame && !a.games) {
      celebrate = false;
    } else if (a.run && currentSession) {
      try { celebrate = !!a.run(currentSession); } catch { celebrate = false; }
    } else if (a.requires && currentSession) {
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
  return { unlocked: [...unlockedSet], added: [...addedSet], earned: [...earnedSet], quiet: [...quietSet] };
}

/* The achievements a profile already proves and does not yet hold, read
   just before a run or a round is saved and handed to evaluate() as
   `before`. Whatever is in it was earned by the history: by runs typed
   before the catalog grew, or by a pin made between two runs. */
export function passing(whole) {
  const profile = paidView(whole);
  const have = new Set(((profile && profile.achievements) || []).filter((id) => typeof id === "string"));
  for (const [old, kept] of Object.entries(ALIASES)) if (have.has(old)) have.add(kept);
  const out = new Set();
  for (const a of ACHIEVEMENTS) {
    if (a.retired || have.has(a.id) || out.has(a.id)) continue;
    try { if (a.test(profile)) out.add(a.id); } catch { /* not proved */ }
  }
  return out;
}

/* The one line a results card gives the achievements added quietly,
   as text and as HTML with its link (both cards, the practice page's
   and a game's). */
export function quietLine(n) {
  return n === 1 ? "You had already earned one achievement. See it in Achievements." : `You had already earned ${countWord(n)} achievements. See them in Achievements.`;
}
export function quietHtml(n) {
  return quietLine(n).replace(/Achievements\.$/, '<a href="/stats/#achievements">Achievements</a>.');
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
