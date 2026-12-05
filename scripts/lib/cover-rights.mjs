/* The words that say where a cover picture comes from and why it is free
   to use, as the picture viewer's i box shows them (the owner, December
   5, 2026: the credit is one line under the picture, the rights are in
   plain words behind the i button). One module for scripts/fetch-covers.mjs,
   which writes them into scripts/lib/covers.json as each picture's
   `license`, and for the gates that read them. How the build checks the
   rights (the repository's LICENSE.md and Uncopyright page) stays in
   fetch-covers.mjs; a reader has no use for it. */

/* Two artists the colophon parser took more words for than a name. */
const ARTIST_FIX = {
  "William Shakespeare, a painting completed in 1798 by Thomas Lawrence": "Thomas Lawrence",
  "Giovanni Bellini and modified in 1529 by Titian": "Giovanni Bellini and Titian",
};
export const tidyArtist = (a) => ARTIST_FIX[a] || a;

/* A range of years in words, since the site's own words have no dashes
   ("1919-1920" and "1905\u20137" become "1919 to 1920" and "1905 to 1907"). */
export const tidyYear = (y) => String(y || "").replace(/(\d{2,4})\s*[-\u2013]\s*(\d{1,4})/g, (m, a, b) => `${a} to ${b.length < a.length ? a.slice(0, a.length - b.length) + b : b}`);

/* "of 1921", "of about 1890", "of the 1860s"; "from before 1679",
   "from between 1436 and 1438", for a year that is not one date. */
function whenText(year) {
  const y = String(year || "").trim();
  if (!y) return "";
  return /^(?:(?:about|ca\.) )?\d{4}$|^the \d{4}s$|^the [\w -]*century$/i.test(y) ? ` of ${y}` : ` from ${y}`;
}

/* A name that can take 's: one person. */
const simple = (a) => a && !/ and |unknown|style of|,/i.test(a);
const lowerFirst = (s) => s.replace(/^An unknown/, "an unknown");

/* A Standard Ebooks cover: its makers dedicate the cover to the public
   domain, and the work it is adapted from is in the US public domain. */
export function standardEbooksRights(pic) {
  const form = pic.form || "picture";
  const artist = tidyArtist(pic.artist || "");
  const when = whenText(pic.year);
  const from = !artist ? `a ${form}${when}` : simple(artist) ? `${artist}'s ${form}${when}` : `the ${form}${when} by ${lowerFirst(artist)}`;
  return `Adapted for the Standard Ebooks cover from ${from}. The cover is dedicated to the public domain, and the ${form} is in the public domain in the United States.`;
}

/* A fable's picture, from a scanned edition (Project Gutenberg). */
export const GUTENBERG_RIGHTS = {
  "Arthur Rackham": "From Arthur Rackham's pictures for Aesop's Fables, published in 1912, and scanned by Project Gutenberg. The book is in the public domain in the United States, Rackham died in 1939, so it is in the public domain wherever the term is the artist's life plus 70 years, and the scan adds no copyright.",
  "Milo Winter": "From Milo Winter's pictures for The Aesop for Children, published in 1919, and scanned by Project Gutenberg. The book has been in the public domain in the United States since January 1, 2015. Winter died in 1956, so where the term is the artist's life plus 70 years it ends on January 1, 2027. The scan adds no copyright.",
};
