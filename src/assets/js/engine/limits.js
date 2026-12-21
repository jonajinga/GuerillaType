/* How much of each list a profile keeps.

   One place, because two things have to agree on these: the recorder that
   trims a list when it writes to it (session-recorder.js), and the sync
   fold that trims the same list after joining two devices' copies
   (sync/merge.js). When the numbers lived in both files they could drift,
   and a fold that kept more than the recorder does would have one device
   forever "restoring" rows the other had dropped.

   The whole profile lives in one localStorage value inside an origin-wide
   quota of about 5 MB, which is what these are sized against. */

/* Finished runs, newest first. About 440 characters each, of which the
   link record is about 175 and the four character counts added for the
   history table about 17. A thousand is roughly 440K characters, and
   browsers charge localStorage at two bytes a character, so that is
   about 880 KB of quota: about a sixth of WebKit's 5 MB (Safari, and
   every browser on an iPhone or iPad), for one profile, before its
   models and activity maps, which bring a well-used profile to nearer
   600K characters. It was 500 before the history table on the stats
   page existed; a thousand is what that table is built to page
   through without strain.

   The cap is per profile and the quota is per browser, so a cap alone
   cannot promise room: five well-used profiles at a thousand runs each
   do not fit in WebKit's quota. The two numbers below are the rest of
   the promise. */
export const SESSIONS_CAP = 1000;

/* The speed over which a run is flagged as faster than a person types
   (engine/typing-engine.js): it is kept in history, marked, and counts
   toward nothing, and a ranked run over it is refused (engine/verify.js,
   in the browser and in the Worker's replay). One number, for every
   place that names it; the owner raised it from 250 on November 22,
   2026. This is the default: the account service reads its own value
   from the JUDGE_FLAG_WPM setting (workers/api/src/judge.ts), which
   may differ. */
export const FLAG_WPM = 285;

/* Characters of profile data (every profile, as stored) above which
   the recorder stops keeping a thousand runs per profile and trims
   each profile back to the old 500 before it saves. Two million
   characters is about 3.8 MiB at two bytes each: it leaves WebKit's
   quota a fifth of itself for everything else the site keeps in
   localStorage, and is far below Chromium's. One profile, however
   heavy, never reaches it. */
export const PROFILES_SOFT_LIMIT = 2000000;

/* When the browser refuses the save of a finished run anyway (other
   data took the room, or a browser with a smaller quota), the recorder
   trims every profile's oldest runs to each of these in turn and tries
   again, before it gives up and tells the person the run was not
   saved. The run just typed is always the newest and is never the one
   trimmed. See engine/session-recorder.js makeRoom. */
export const SESSIONS_SHRINK_STEPS = [500, 250, 100];

/* One row per finished lesson run, for the per-lesson trend panels. */
export const LESSON_RESULTS_CAP = 1000;

/* Session ids indexed per lesson. */
export const SESSIONS_BY_LESSON_CAP = 200;

/* Most-missed words, ranked by a recency-weighted count. */
export const MISSED_WORDS_CAP = 500;

/* Slow words (release 256, engine/slow-words.js), ranked by their
   pauses, weighted by how recent they are. */
export const SLOW_WORDS_CAP = 300;

/* What you type instead (release 256): for each key, the keys typed in
   its place, the TYPED_INSTEAD_TOP most often kept (Stats shows four),
   for at most TYPED_INSTEAD_KEYS keys, those with the most first. Both
   the recorder and the sync fold trim to these. */
export const TYPED_INSTEAD_TOP = 6;
export const TYPED_INSTEAD_KEYS = 120;

/* Key hesitation (release 256; engine/adaptive.js, stats/key-hesitation.js):
   the upper edges, in ms, of the first five of the six bands a key's
   timed presses are counted in, h0 to h5; the last runs to the two
   seconds past which a press is not timed. */
export const HESITATION_EDGES = [100, 150, 225, 350, 500];
export const HESITATION_FIELDS = ["h0", "h1", "h2", "h3", "h4", "h5"];

/* Distinct trigrams. perKey and perBigram are naturally bounded (a
   keyboard has about ninety keys); the trigram map is not. */
export const TRIGRAM_CAP = 600;

/* XP and levels (engine/skill.js): at most 400 pairs of keys per track,
   12 tracks and 120 days of readings per profile. Those three live in
   skill.js (MAX_PAIRS, MAX_TRACKS, MAX_DAYS), because its own fold
   (mergeSkill), which the sync fold calls, is what trims to them, and
   skill.js imports only its own skill-summary.js. A well-used track is about
   20,000 characters. */

/* Typing totals per work (engine/work-stats.js; the owner, 23 November
   2026: "track accuracy, wpm and other stats per book/work"). Sums, never
   lists, so they outlast the thousand runs kept above. Three caps, each
   trimmed oldest last day first:

     WORKS_LONG_CAP     books, stories, speeches, plays and Wikipedia
                        articles: a text of chapters, typed over weeks.
     WORKS_SHORT_CAP    quotes, poems, idioms, parables, songs, rhymes,
                        tongue twisters, self-talk lines and facts: short
                        pieces, often typed once each. A cap of their own,
                        so a year of daily quotes never pushes a book out.
     WORK_CHAPTERS_CAP  the speed-by-chapter sums of the long ones,
                        across them all.

   A work's record is about 100 characters and a chapter's about 75, so
   the three together are at most about 120,000 characters, and the
   totals taken once from the runs kept before them (`worksPast`) at most
   as much again: together under a third of what the thousand runs take.
   A typical profile holds a few dozen works and a few hundred chapters. */
export const WORKS_LONG_CAP = 150;
export const WORKS_SHORT_CAP = 300;
export const WORK_CHAPTERS_CAP = 1000;

/* The speed-by-chapter sums of the texts of a person's own
   (engine/text-stats.js, release 487), across them all, the oldest last
   day going first. A chapter's record is about 75 characters, so the
   cap is about 225,000 characters on this device. The totals of a text
   itself (about 100 characters) need no cap: one for each text, and
   there are at most as many as the texts the browser holds. */
export const TEXT_CHAPTERS_CAP = 3000;

/* The words a person missed in a text of their own, kept for each text
   (engine/text-stats.js, textMissed; release 491), on this device only.
   At most TEXT_MISSED_PER_TEXT words for a text and TEXT_MISSED_TOTAL
   across all the texts: the least missed go first, and of those the
   oldest. A word is about 40 characters, so the total is about 120,000
   characters on this device. Hard words is a link from HARD_WORDS_MIN
   words on, and its drill holds the HARD_WORDS_DRILL most missed. */
export const TEXT_MISSED_PER_TEXT = 200;
export const TEXT_MISSED_TOTAL = 3000;
export const HARD_WORDS_MIN = 5;
export const HARD_WORDS_DRILL = 20;

/* How long a run of a text's own words lasts as a passage (release 491),
   and how many characters it is cut from: enough for a minute at 300 wpm. */
export const PASSAGE_SECONDS = 60;
export const PASSAGE_CHARS = 2000;
/* How much of a text of one's own a dictation reads and has typed
   (release 505): up to this many characters, in whole sentences or whole
   lines, as long as a long quote (engine/quotes.js, under 400 characters).
   A listening run is slower than a copying one, so it is a fifth of a
   passage. */
export const DICTATION_CHARS = 400;

/* How long a text a person has removed is kept in this browser before it
   is deleted for good (engine/custom-text.js, purgeRemoved; release 488).
   Thirty days, from plans/your-texts.md ("Edit, remove, export"). One
   number, for the engine that deletes, the page that says when, and the
   gate. */
export const REMOVED_KEEP_DAYS = 30;
