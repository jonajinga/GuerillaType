/* What a friend can send: a phrase from this list and nothing else,
   chosen by its place in it. Sent back from the inbox (release 35, R6)
   or from the sheet behind a friend's three dots on Friends (release
   39, F4). All fifteen of the social plan's phrases (F5), in the site's
   voice.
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
  "New best? Well done.",
  "Rematch?",
  "Your turn.",
  "Good luck today.",
  "See you tomorrow.",
  "Keep going.",
  "Same time tomorrow?",
  "I typed today. Did you?",
  "Finished the chapter.",
  "Want to type a book together?",
  "Welcome back.",
]);

export const isPhrase = (n) => Number.isInteger(n) && n >= 0 && n < PHRASES.length;

export default PHRASES;
