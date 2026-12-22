# Notes on the library's authors

Written November 22, 2026, on `task/books-simple`, for the owner's request that each author get a short note in an information dialog on a book's page.

## What they are

`src/_data/authorNotes.json` holds one note for each of the 688 authors of the library's books, keyed by the author exactly as the book's data names them (so "Mark Twain" and "Mark Twain (Samuel Clemens)" each have one, and a pair such as "Karl Marx and Friedrich Engels" has one note for the two). Each note is two to four sentences of plain fact: when the author was born and died, their nationality, and what they are known for. The books of theirs in the library are not written into the note; the author's page lists them from the data. Since phase 1 of plans/apple-sitewide.md (22 November 2026) the note is prose at the head of the author's page (/authors/?a=<slug>, with a line of their dates and nationality read out of the note by `lib/author-lives.js`), or, for an author with no page of their own, at the foot of their book's page; the dialog on the book's page is gone.

`npm run author-notes` (`scripts/check-author-notes.mjs`) checks that every author has a note and no note is left over, the length, the site's typography (no em or en dash, no ampersand, no straight double quote), and that no note shares a run of eight words with a Standard Ebooks description the build holds, or a run of twelve words with another note. It also holds the life line to the note (G), and with a build in `_site` reads book pages for the description and the note as prose (F).

## How they were written

From general reference knowledge, in my own words, with no source text copied (Wikipedia's text is CC BY-SA and was not used). Wikidata (CC0) would be the right source to check dates against, but this machine cannot reach it.

## For the owner to check

These notes rest on facts I am less sure of than the rest. Each says little, and nothing I could not stand behind, but a date or a detail may be off:

- Archibald Alexander: the note is for the Princeton theologian (1772 to 1851), but the library's book, *A Day at a Time*, is dated 1916, so its author may be another man of that name.
- Ella Cheever Thayer: her dates (1849 to 1925).
- C. Kay Scott (Frederick Creighton Wellman): his year of birth.
- Fred M. White, George Dilnot, Geoffrey Dennis, Herman Whitaker, Herminie Templeton Kavanagh, Mary Weston Fordham: their dates, and for Mary Weston Fordham that Booker T. Washington wrote the foreword to *Magnolia Leaves*.
- Walter S. Masterman: that G. K. Chesterton praised *The Wrong Letter*.
- Robert Derby Holmes, S. M. Mitra, Mary P. Hamlin: no dates are given, as I could not be sure of them.
- Jack Black: his dates are given as approximate.
