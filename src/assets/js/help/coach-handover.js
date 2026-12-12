/* Ask the guide hands a question about a person's own stats to the coach
   (release 433; plans/coach.md, section 5, "How this fits Ask the guide").
   The guide never receives stats: a question that is about the person's
   own numbers gets one link, "Ask the coach", to the Coach page's field.

   How a question is told apart is a plain test of its words, as the plan
   gives no other rule: it speaks of the person ("my", "I", "am I") and
   names something the stats hold (speed, accuracy, mistakes, keys, a
   plateau, progress). It runs in the page and sends nothing. Only the
   build with accounts loads the guide's panel, so only it loads this. */

const SELF = /\b(my|mine|i|i'm|i am|am i|i've|i have|do i|can i|should i|why am i|how am i)\b/i;
const STATS = /\b(speed|wpm|cpm|accuracy|accurate|mistakes?|errors?|typos?|keys?|stuck|plateau|slow|slower|slowest|fast|faster|improv\w*|progress|stats|score|streak|practice plan|weak|weakest|trend)\b/i;

/* Whether a question to the guide is about the person's own stats. */
export function aboutOwnStats(q) {
  const t = String(q == null ? "" : q);
  return SELF.test(t) && STATS.test(t);
}
