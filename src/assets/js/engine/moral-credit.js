/* Who a parable's moral belongs to, when it is not the text's own.

   Every parable has a moral (src/data/parables.json). One its own
   edition prints carries no `moralSource`, and the text's source line
   already covers it. One taken from another edition carries that
   edition as `moralSource`; one written for the site carries
   SITE_MORAL. Either way the page has to say so, or the moral would
   read as the translator's words.

   The parable page, the practice page, the reader and the share page
   all ask this module, so they all say the same thing; the link-preview
   card (lib/og/card.js, which imports nothing from here) says it in
   fewer words, and scripts/check-parables.mjs holds the two together.
   No DOM: src/_data/parables.js imports it in node. */

export const SITE_MORAL = "GuerillaType";

/* The line shown with the moral, or "" when the moral is the text's
   own edition's. */
export function moralCredit(item) {
  if (!item || !item.moral || !item.moralSource) return "";
  if (item.moralSource === SITE_MORAL) return "Moral written for this site";
  return `Moral from ${item.moralSource}`;
}
