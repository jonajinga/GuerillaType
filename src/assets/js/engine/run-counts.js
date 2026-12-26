/* The one minimum of a run (the owner, November 29, 2026, release 206).
   MIN_SECONDS and MIN_WORDS are the shortest test that sets a personal
   best (engine/test-rules.js reads them from here, as MIN_BEST_SECONDS
   and MIN_BEST_WORDS: "at least 15 seconds or 10 words long, a quote
   any length"), and a run counts toward a mission's tasks and the
   achievements that count or test single runs by the same rule: one
   that lasted MIN_SECONDS, or typed MIN_WORDS (MIN_CHARS, at five
   characters a word), or finished a whole text at any length, as a
   quote sets a best at any length. So a one-word test or a two-second
   burst counts for nothing. A whole text is a run of one of WHOLE_TEXT_MODES typed to its
   end, which the run records as `end` (engine/session-recorder.js): a
   quote, an idiom, a proverb, a riddle, a dictionary entry, a poem, a
   parable, a passage, a puzzle set of /modes/, a letter or a myth. A timed or word test, a text of your own and the
   generated modes are not whole texts: they count by their time or
   their words. A run from before release 206 has no `end`, and counts
   by its time or its words.

   Pure and small, so engine/missions.js and engine/achievements.js
   both import it. scripts/check-missions.mjs and
   scripts/check-achievements.mjs test it. */
export const MIN_SECONDS = 15;
export const MIN_WORDS = 10;
export const MIN_MS = MIN_SECONDS * 1000;
export const MIN_CHARS = MIN_WORDS * 5;
export const WHOLE_TEXT_MODES = new Set(["quote", "dialogue", "dictionary", "lesson", "book", "idiom", "poem", "parable", "wikipedia", "speech", "song", "encyclopedia", "fact", "rhyme", "twister", "proverb", "riddle", "numbers", "morse", "blank", "math", "correspondence", "myth", "recipe"]);

/* A line of the welcome (pages/welcome-keep.js), marked by the recorder: a
   dozen words a newcomer types before anything else, and no test. It is a run
   too short to count, whatever its length, so it counts toward no mission,
   achievement, or coin that counts runs. No average, usual speed, or fastest
   run is worked out from it either (`counted`, in each of those files); its
   time, its characters, and its day count as any run's do. */
export const isLine = (run) => !!run && run.pk === "line";

export function countsAsRun(run) {
  if (!run || typeof run !== "object" || isLine(run)) return false;
  return (Number(run.ms) || 0) >= MIN_MS || (Number(run.chars) || 0) >= MIN_CHARS || (run.end === 1 && WHOLE_TEXT_MODES.has(String(run.mode || "")));
}

/* A run whose speed is fair to compare: not ended early, not paused,
   and typed with no modifier. The speed achievements, Stats' best and
   the field report's best run read it (release 243 moved it here from
   engine/achievements.js, so the field report shares it). */
export const fairSpeed = (s) => !!s && s.noBest !== "early" && s.noBest !== "paused" && !s.mods;

/* Each day's tallies of the runs that count (release 243), kept in
   profile.daily beside `short` and `ranked`, and summed by sync
   (sync/merge.js, ADDITIVE.daily), so an achievement that counts runs
   of one kind is no longer bounded by the 1,000 runs a profile keeps:
     pbs        runs that set a personal best (a test's or a quote's
                own), for the missions' "Set N personal bests"
     perfect    runs at 100% accuracy
     dictation  dictations (the run's `dict`)
     missed     runs of your missed words (word list "missed")
     p_<mode>   runs of a mode on /modes/ with an achievement of 25
   Each only when there is one, so a day without has no such field. */
export const TALLY_MODES = Object.freeze(["proverb", "riddle", "numbers", "morse", "blank", "math"]);
export const tallyField = (mode) => `p_${mode}`;
export const TALLY_FIELDS = Object.freeze(["pbs", "perfect", "dictation", "missed", ...TALLY_MODES.map(tallyField)]);
const bump = (day, k) => { day[k] = (Number(day[k]) || 0) + 1; };
/* Adds one run to its day's bucket. `best`: it set a personal best. */
export function tallyRun(day, run, best = false) {
  if (!day || !run) return day;
  if (best) bump(day, "pbs");
  if (!countsAsRun(run)) return day;
  if ((Number(run.acc) || 0) >= 100) bump(day, "perfect");
  if (run.dict) bump(day, "dictation");
  if (run.lang === "missed") bump(day, "missed");
  if (TALLY_MODES.includes(run.mode)) bump(day, tallyField(run.mode));
  return day;
}
/* One tally over every day the profile keeps. */
export function tallySum(profile, field) {
  const d = profile && profile.daily && typeof profile.daily === "object" ? profile.daily : {};
  let n = 0;
  for (const b of Object.values(d)) if (b && typeof b === "object") { const v = Number(b[field]); if (Number.isFinite(v) && v > 0) n += v; }
  return n;
}
