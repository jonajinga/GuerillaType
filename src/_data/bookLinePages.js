/* The pages of the first and last lines (src/book-lines.njk): a hundred
   and fifty rows to a page, as the quotes have, so that every line is in
   the HTML of one of them. `pages` are a list's addresses, in order, and
   `at` is the page's place among them.

   A DEFAULT EXPORT ONLY (see quotes.js). */

import bookLines from "./bookLines.js";

const SIZE = 150;
export default bookLines.flatMap(({ which, rows, genres }) => {
  const home = `/${which}-lines/`;
  const pages = Array.from({ length: Math.ceil(rows.length / SIZE) }, (_, i) => (i ? `${home}page/${i + 1}/` : home));
  return pages.map((url, at) => ({ which, genres, total: rows.length, pages, at, url, from: at * SIZE, rows: rows.slice(at * SIZE, (at + 1) * SIZE) }));
});
