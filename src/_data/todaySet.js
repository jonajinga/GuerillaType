/* The table of the day's set, for the templates (the Today page, the
   guide): assets/js/today/set.js says what it is. A DEFAULT EXPORT ONLY
   (see quotes.js). */
import { SLOTS, KINDS, DEALT, SET_SIZE, SET_SENTENCE, EPOCH } from "../assets/js/today/set.js";

export default {
  slots: SLOTS,
  kinds: KINDS,
  size: SET_SIZE,
  sentence: SET_SENTENCE,
  epoch: EPOCH,
  /* The kinds of the Library a day's picks are drawn from: every kind
     of a dealt slot, counted from the table. */
  libraryKinds: new Set(DEALT.flatMap((s) => s.kinds)).size,
};
