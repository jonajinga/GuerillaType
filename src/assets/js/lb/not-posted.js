/* "Not posted: why. Your next run can post.", for a ranked run, a quote,
   a game round and an endless run. Each reason is said once here, so the
   four say it alike and a translator meets it once. No imports. */

export const NEXT_RUN = " Your next run can post.";
export const NEXT_ROUND = " Your next round can post.";

/* The reasons a run and a round share, by the service's code. */
export const WHY = {
  bot: "the timing between keys did not look like a person typing.",
  too_fast: "it is faster than a person types.",
  mismatch: "the server's count differs from the card's.",
  too_quick: "it took longer than the time since it began.",
  short: "it had fewer than 10 right keys.",
  bad_log: "its record could not be read.",
  no_answer: "the server did not answer.",
  offline: "the server could not be reached.",
  no_ticket: "it began without a ticket from the server.",
  rate_limited: "too many requests just now.",
  refused: "the server would not take it.",
};
export const notPosted = (why, next = NEXT_RUN) => `Not posted: ${why}${next}`;
