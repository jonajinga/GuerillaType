/* How much of each list a profile keeps.

   One place, because two things have to agree on these: the recorder that
   trims a list when it writes to it (session-recorder.js), and the sync
   fold that trims the same list after joining two devices' copies
   (sync/merge.js). When the numbers lived in both files they could drift,
   and a fold that kept more than the recorder does would have one device
   forever "restoring" rows the other had dropped.

   The whole profile lives in one localStorage value inside an origin-wide
   quota of about 5 MB, which is what these are sized against. */

/* Finished runs, newest first. About 430 bytes each (the four
   character counts added for the history table cost about twenty).
   A thousand is roughly 430 KB of the quota, which is what the history
   table on the stats page is built to page through without strain;
   it was 500 before that table existed. */
export const SESSIONS_CAP = 1000;

/* One row per finished lesson run, for the per-lesson trend panels. */
export const LESSON_RESULTS_CAP = 1000;

/* Session ids indexed per lesson. */
export const SESSIONS_BY_LESSON_CAP = 200;

/* Most-missed words, ranked by a recency-weighted count. */
export const MISSED_WORDS_CAP = 500;

/* Distinct trigrams. perKey and perBigram are naturally bounded (a
   keyboard has about ninety keys); the trigram map is not. */
export const TRIGRAM_CAP = 600;
