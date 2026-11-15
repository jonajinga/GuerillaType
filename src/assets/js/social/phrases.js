/* What a friend can send back from the inbox (release 35, R6): a
   phrase from this list and nothing else, chosen by its place in it.
   Shared, unchanged, by the account service (workers/api, which checks
   the place) and the Inbox page (which shows the words). The order
   never changes once released: a notice stores the place, not the
   words. New phrases go at the end.

   The site's voice: short, kind, and never an exclamation mark
   (plans/boards.md, release 35). */
export const PHRASES = Object.freeze([
  "Nice run.",
  "Good game.",
  "That was close.",
  "Thank you.",
]);

export const isPhrase = (n) => Number.isInteger(n) && n >= 0 && n < PHRASES.length;

export default PHRASES;
