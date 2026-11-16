/* The characters of each chapter of a book file (src/data/books/*.json),
   counted as src/_data/books.js counts them for the book's page: every
   paragraph's text, with nothing between paragraphs. The site's book
   (release 64) is measured by it, in scripts/site-book-season.mjs and
   in the gate, scripts/check-site-book.mjs. */
export function chapterSizes(book) {
  return (book && Array.isArray(book.chapters) ? book.chapters : [])
    .map((c) => (Array.isArray(c.paragraphs) ? c.paragraphs : []).reduce((n, p) => n + String((p && p.text) || "").length, 0));
}
