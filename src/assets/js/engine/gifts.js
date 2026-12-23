/* Gifts between friends (the owner, December 22, 2026): one set of
   figures and words for the browser and the account service
   (workers/api/src/social/gifts.ts). */
/* What may be said with a gift: one of these, or nothing. A gift keeps
   its place in the list, so the order never changes once released, and
   a new one goes at the end. */
export const GIFT_NOTES = Object.freeze([
  "Enjoy it.",
  "For you.",
  "Thank you.",
  "Well done.",
  "Happy birthday.",
  "Happy holidays.",
  "Merry Christmas.",
  "Happy New Year.",
  "Congratulations.",
  "Just because.",
]);
export const isGiftNote = (n) => Number.isInteger(n) && n >= 0 && n < GIFT_NOTES.length;
export const noteText = (n) => (isGiftNote(n) ? GIFT_NOTES[n] : "");
/* A day: how many a person may give, and be given. */
export const GIVE_DAY = 3;
export const GET_DAY = 5;
/* The account must be this old to give, and the friendship this old. */
export const GIVE_AGE_DAYS = 7;
export const FRIEND_DAYS = 1;
/* In NEW_DAYS days, things one person may be given by accounts younger
   than that; their worth counts with the coins (NEW_COINS). */
export const NEW_GIFTS = 3;
/* A present never opened is put with their things after this long. */
export const WAIT_DAYS = 25;
