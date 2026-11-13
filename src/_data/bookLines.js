/* The first and last lines of the books (scripts/lib/book-lines.mjs;
   release 27), as the two lists at /first-lines/ and /last-lines/ show
   them: one row for each book that has such a line, in the library's
   order (by author, then title).

   A DEFAULT EXPORT ONLY (see quotes.js). */

import books from "./books.js";
import { GENRES } from "../../scripts/lib/book-facts.mjs";

const row = (b, l) => ({ slug: b.slug, title: b.title, author: b.author, pubYear: b.pubYear || 0, genre: b.genre, text: l.text, words: l.words, ch: l.ch, p: l.p });
const first = books.filter((b) => b.firstLine).map((b) => row(b, b.firstLine));
const last = books.filter((b) => b.lastLine).map((b) => row(b, b.lastLine));

/* The genres a list has a line in, in the library's order. */
const genres = (rows) => GENRES.filter(([id]) => rows.some((r) => r.genre === id)).map(([id, many]) => [id, many]);

export default [
  { which: "first", rows: first, genres: genres(first) },
  { which: "last", rows: last, genres: genres(last) },
];
