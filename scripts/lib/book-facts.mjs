/* A library book's year and genre, one rule for every place that shows
   or filters by them: the book list (src/library.njk, through
   src/_data/books.js), each book's page, and /data/library.json, which
   search and the list's filters read.

   The curated row in src/_data/bookMeta.js comes first (the owner's
   years and genres for the books we started with); then what the book
   itself carries, which for a Standard Ebooks edition is read from the
   edition (scripts/import-standard-ebooks.mjs: the year from its
   colophon, the genre from its schema:genre tags); then nothing for the
   year and Fiction for the genre. */

/* The genres the list filters by, in the order its menu shows them:
   [id, the menu's plural, a row's singular]. */
export const GENRES = [
  ["fiction", "Fiction", "Fiction"],
  ["adventure", "Adventure", "Adventure"],
  ["mystery", "Mystery", "Mystery"],
  ["scifi", "Science fiction", "Science fiction"],
  ["fantasy", "Fantasy", "Fantasy"],
  ["gothic", "Gothic and horror", "Gothic"],
  ["children", "Children's", "Children's"],
  ["stories", "Short stories", "Short stories"],
  ["poetry", "Poetry", "Poetry"],
  ["play", "Plays", "Play"],
  ["essay", "Essays", "Essay"],
  ["nonfiction", "Nonfiction", "Nonfiction"],
  ["philosophy", "Philosophy", "Philosophy"],
  ["autobiography", "Lives and memoirs", "Autobiography"],
  ["travel", "Travel", "Travel"],
  ["science", "Science", "Science"],
  ["fables", "Fables", "Fables"],
];

/* Standard Ebooks' schema:genre tags (https://standardebooks.org/vocab/subjects)
   onto those, the first that a book carries winning: a book tagged
   Poetry is poetry whatever else it is, a play a play, and so on. */
const FROM_SE = [
  /* Three that only the books from Project Gutenberg carry
     (scripts/lib/gutenberg-books.json). */
  ["Fables", "fables"], ["Science", "science"], ["Essays", "essay"],
  ["Poetry", "poetry"], ["Drama", "play"], ["Children's", "children"], ["Children’s", "children"],
  ["Science Fiction", "scifi"], ["Fantasy", "fantasy"], ["Horror", "gothic"], ["Mystery", "mystery"],
  ["Shorts", "stories"], ["Adventure", "adventure"],
  ["Autobiography", "autobiography"], ["Memoir", "autobiography"], ["Biography", "autobiography"],
  ["Travel", "travel"], ["Philosophy", "philosophy"], ["Spirituality", "philosophy"],
  ["Nonfiction", "nonfiction"],
];
export function genreFromSE(tags) {
  const set = new Set((tags || []).map((t) => String(t).replace(/'/g, "’")));
  for (const [tag, id] of FROM_SE) if (set.has(tag.replace(/'/g, "’"))) return id;
  return "fiction";
}

/* "1815", "441 BCE", "c. 1600" as a number for the era filter; 0 for none. */
export function yearNumber(y) {
  const m = String(y == null ? "" : y).match(/^(?:c\. )?(\d{1,4})( B?CE| BC)?$/);
  if (!m) return 0;
  return m[2] && /B/.test(m[2]) ? -Number(m[1]) : Number(m[1]);
}

export function bookFacts(book, meta) {
  const m = meta || {};
  return {
    pubYear: m.pubYear || book.pubYear || yearNumber(book.year) || 0,
    genre: m.genre || book.genre || "fiction",
  };
}
