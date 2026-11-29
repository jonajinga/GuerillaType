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
   parable, a passage, a puzzle set of /modes/. A timed or word test, a text of your own and the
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
export const WHOLE_TEXT_MODES = new Set(["quote", "dialogue", "dictionary", "lesson", "book", "idiom", "poem", "parable", "wikipedia", "speech", "song", "fact", "rhyme", "twister", "proverb", "riddle", "numbers", "morse", "blank", "math"]);

export function countsAsRun(run) {
  if (!run || typeof run !== "object") return false;
  return (Number(run.ms) || 0) >= MIN_MS || (Number(run.chars) || 0) >= MIN_CHARS || (run.end === 1 && WHOLE_TEXT_MODES.has(String(run.mode || "")));
}
