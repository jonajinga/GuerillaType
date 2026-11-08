/* No text begins with "/" (the owner's request of 8 November 2026).
   "/" opens search whenever no run is going (shortcuts.js), on the
   typing test too, so the key that starts a test must never be one.

   The texts the site carries are written that way (the lessons'
   own texts included; scripts/check-first-key.mjs holds them). Two
   kinds of text can still begin with one, and these put them right:

     - Words drawn in a random order (a word list such as Lua's, a
       drill of paths or comments, a lesson's drill of keys): the first
       word that does not begin with "/" changes places with the first
       word. Nothing is lost, and the order was chance anyway.
     - A text typed as itself (one of your texts, or a book from a spot
       in it): the slashes at its start, and the spaces after them, are
       left out of the run's text, as a spot to come back to leaves out
       what comes before it (pages/practice-boot.js, dropLeadSlashes), so
       the test starts at the first other character. They are not a
       skip: the person skipped nothing, so the card, the stats and the
       replay know nothing of them. */

/* A string of words: the same words, none of them first that begins
   with "/". Unchanged when it does not begin with one, or when every
   word does. */
export function firstNotSlash(text) {
  if (typeof text !== "string" || text[0] !== "/") return text;
  const words = text.split(" ");
  const i = words.findIndex((w) => w && w[0] !== "/");
  if (i <= 0) return text;
  [words[0], words[i]] = [words[i], words[0]];
  return words.join(" ");
}

/* How many characters at the start of a text (an array of its
   characters, as the engine keeps it) are slashes and the spaces after
   them. 0 when it does not begin with "/", and when nothing else is in
   it, since a skip to the end would end the run untyped. */
export function leadingSlashes(chars) {
  if (!chars || chars[0] !== "/") return 0;
  let n = 0;
  while (n < chars.length && (chars[n] === "/" || /\s/.test(chars[n]))) n++;
  return n >= chars.length ? 0 : n;
}
