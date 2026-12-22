/* Case folding that survives languages other than English.

   The "ignore capitalization" preference used to compare
   a.toLowerCase() with b.toLowerCase(). That is correct for English and
   wrong for Turkish, which has FOUR letters where English has two:
   dotless ı / I and dotted i / İ. Default folding sends "I" to "i" and
   "İ" to "i" plus a combining dot (two code points), so on a Turkish
   list a correct capital was either accepted for the wrong letter or
   never accepted at all.

   The rule here: with a locale, fold with that locale's rules in both
   directions (lower and upper, because some pairs only meet one way);
   without one, fold the default way. Folding is per character, which
   is how the engine compares, so multi-letter expansions such as
   German sharp s -> "SS" simply do not match and fall back to an exact
   comparison. */

// Locales whose case rules differ from the default mapping: Turkish and
// Azerbaijani (dotted and dotless i), and Lithuanian (a dot kept above i
// under an accent). All three have word lists.
const SPECIAL = new Set(["tr", "az", "lt"]);

/* The locale to fold with for a word-list id ("tr-1k" -> "tr", and
   "tr-elements"), or
   undefined when default folding is right. Anything that is not a
   language list ("code-js", "numbers") is undefined. */
export function localeForList(id) {
  const m = /^([a-z]{2})-/.exec(String(id || ""));
  return m && SPECIAL.has(m[1]) ? m[1] : undefined;
}

export function sameIgnoringCase(a, b, locale) {
  if (a === b) return true;
  if (a == null || b == null) return false;
  if (locale) {
    return a.toLocaleLowerCase(locale) === b.toLocaleLowerCase(locale)
      || a.toLocaleUpperCase(locale) === b.toLocaleUpperCase(locale);
  }
  return a.toLowerCase() === b.toLowerCase();
}
