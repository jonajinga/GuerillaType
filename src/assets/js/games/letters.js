/* Which key types a letter, in every game (the owner, December 25, 2026): its
   own, or the plain key that stands for it (engine/plain-keys.js, as library
   texts do). A capital shown is typed as a capital, unless the person has
   Ignore capitalization on (Settings); then either will do, everywhere.

   The shell sets `caps.ignore` from the person's setting as a round begins,
   and counts what it let pass (`used`), since a round it helped goes on no
   board. It stays off for a round among several people, and in the account
   service, which judges a round by its capitals.

   Pure: no page. */
import { typesAs, keyFor } from "../engine/plain-keys.js";
import { sameIgnoringCase } from "../engine/case-fold.js";

export const caps = { ignore: false, used: 0 };

export function typesLetter(typed, want) {
  if (typesAs(typed, want, true)) return true;
  if (!caps.ignore || typed == null || want == null) return false;
  if (!sameIgnoringCase(typed, want) && !sameIgnoringCase(typed, keyFor(want, true))) return false;
  caps.used++;
  return true;
}
