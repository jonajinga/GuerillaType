/* Who a parable's moral belongs to, when it is not the text's own.

   A parable has a moral only where an edition prints one (the owner,
   8 November 2026; src/data/parables.json). One its own edition prints
   carries no `moralSource`, and the text's source line already covers
   it. One taken from another edition carries that edition as
   `moralSource`, and the page has to say so, or the moral would read as
   the translator's words. A parable with no moral says nothing.

   The parable page, the practice page, the reader and the share page
   all ask this module, so they all say the same thing; the link-preview
   card (lib/og/card.js, which imports nothing from here) says it in
   fewer words, and scripts/check-parables.mjs holds the two together.
   No DOM: src/_data/parables.js imports it in node. */

/* The line shown with the moral, or "" when the moral is the text's
   own edition's, or there is none. */
export function moralCredit(item) {
  if (!item || !item.moral || !item.moralSource) return "";
  return `Moral from ${item.moralSource}`;
}
