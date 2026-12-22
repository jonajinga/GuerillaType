/* Books withdrawn from the library, by slug, each with what a page needs
   to name it still.

   Nothing of a withdrawn book is on the site: no page, no text, no
   cover, no passage. What a person did in it stays theirs. Their marks
   are untouched in the profile, the paragraphs and the book still count
   in the Library report, and the report says the book is gone. An old
   link says so too: the book's own address goes to the library
   (src/_redirects), and the practice page, the reader and a shared run
   each show GONE_BOOK.

   To put a book back, revert the commit that withdrew it: that brings
   back its text, its cover and its rows, and takes it off this list. */

export const GONE_BOOKS = Object.freeze({
  "uller-uprising": Object.freeze({ title: "Uller Uprising", author: "H. Beam Piper", paras: 1173, words: 50133 }),
});

export const GONE_BOOK = "This book is no longer in the library.";

/* The book by its slug, or null. */
export const goneBook = (slug) => (typeof slug === "string" && Object.hasOwn(GONE_BOOKS, slug) ? GONE_BOOKS[slug] : null);
