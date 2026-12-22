/* A book's title where it stands alone, without its author beside it.

   Standard Ebooks gives many collections a bare title: 67 books are
   called "Short Fiction" and 31 "Poetry". On the book's page, in the
   list and in search the author is printed with the title, so the title
   is kept as the edition gives it. Where the title stands alone (the
   practice page's way back and its heading, the browser tab, the
   reader's way back and tab, a shared run's card) "Short Fiction" says
   nothing, so there it is "Short Fiction, by Anton Chekhov".

   Which titles: any title two or more authors in the library share
   (computed, so a new book that shares a title is caught without anyone
   adding it), and a few names of a kind of writing that say nothing on
   their own even when one author has them. Nothing per book.

   Used by the build (scripts/lib/book-parts.mjs writes `alone` into a
   book's outline, /data/books/<slug>/index.json, when it differs from
   the title); the browser reads `alone` from the outline. */

/* A kind of writing, not a title. Lower case. */
export const FORM_TITLES = [
  "essays", "fables", "letters", "plays", "poems", "poetry", "short fiction",
  "short nonfiction", "short plays", "short science fiction", "short stories",
  "short works", "stories", "tales",
];

const key = (t) => String(t || "").trim().toLowerCase();

/* The set of titles (lower case) that need their author when alone,
   from every book in the library: [{ title, author }]. */
export function genericTitles(books) {
  const authors = new Map();
  for (const b of books || []) {
    if (!b || !b.title) continue;
    const k = key(b.title);
    if (!authors.has(k)) authors.set(k, new Set());
    authors.get(k).add(String(b.author || "").trim());
  }
  const out = new Set(FORM_TITLES);
  for (const [k, who] of authors) if (who.size > 1) out.add(k);
  return out;
}

/* "Poetry, by John Keats" for a title in the set; any other title as it is. */
export function titleAlone(title, author, generic) {
  const t = String(title || "");
  const a = String(author || "").trim();
  return a && generic && generic.has(key(t)) ? `${t}, by ${a}` : t;
}
