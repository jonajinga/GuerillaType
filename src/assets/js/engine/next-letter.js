/* The next-unlock estimate, in lessons (release 40; plans/boards.md,
   P9): "Next letter in about 3 lessons." on Training's line on Learn
   and in the summary after each lesson, once there are five lessons to
   go on. Counted in lessons, not days, since a lesson is the unit the
   person controls and a day off moves nothing.

   Pure, for scripts/check-endurance-training.mjs. The next letter opens
   when every open letter is ready (engine/letters.js, unlockStep), so
   the open letters' lowest confidence is what holds it back. The
   estimate reads that lowest confidence at the end of each lesson since
   the last letter opened (oldest first; a letter not yet judged counts
   as 0), fits the rise per lesson with a straight line, and counts the
   lessons left to full confidence at that rate. With fewer than five
   lessons, or no rise, it says nothing.

   Not wired yet: the readings need a place in the training record
   (and in sync/merge.js, mergeLetters), and the line a place on Learn
   and in the lesson summary. */

/* Lessons needed before an estimate is given (P9). */
export const ESTIMATE_LESSONS = 5;
/* A rise per lesson below this is no rise: the estimate would be too
   far off to help. */
const MIN_RISE = 0.005;

/* The lessons left before the next letter opens, a whole number of at
   least 1, or null when there is too little to go on. */
export function lessonsToNextLetter(readings) {
  const ys = (Array.isArray(readings) ? readings : []).map((y) => {
    const v = Number(y);
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;
  });
  const n = ys.length;
  if (n < ESTIMATE_LESSONS) return null;
  const last = ys[n - 1];
  if (last >= 1) return 1;
  /* Least squares: the slope of confidence against the lesson's place. */
  const mx = (n - 1) / 2;
  const my = ys.reduce((a, y) => a + y, 0) / n;
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) { num += (i - mx) * (ys[i] - my); den += (i - mx) ** 2; }
  const rise = den > 0 ? num / den : 0;
  if (!(rise >= MIN_RISE)) return null;
  /* A hair under a whole number is that number (0.3 / 0.1 is not 3 in
     floating point). */
  return Math.max(1, Math.ceil((1 - last) / rise - 1e-9));
}

/* The words: "Next letter in about 3 lessons.", or "" with no estimate. */
export function nextLetterLine(lessons) {
  const n = Number(lessons);
  if (!Number.isInteger(n) || n < 1) return "";
  return n === 1 ? "Next letter in about 1 lesson." : `Next letter in about ${n} lessons.`;
}
