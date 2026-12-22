/* The books held back from the live site until their text is clean (the
   owner's request of 2 November 2026: "Do not put live any book that isn't
   ready"). Each key is a book's slug, the name of its file in
   src/data/books/; the value says in a line what is wrong. The full
   reasons, the fix each book needs and the readiness criteria are in
   notes/books-readiness.md, from notes/scripts/audit-books.mjs.

   A book listed here is off the site entirely: no page at
   /library/<slug>/ (the old address gets the not-found page), no row on
   /library/, no entry in search, the sitemaps or /data/library.json, no
   /data/books/ files and no link-preview card. src/_data/books.js leaves
   it out of every list and count, eleventy.config.js leaves its files
   out of _site/data and removes any left from an earlier build, and
   scripts/gen-og-images.mjs draws no card for it.
   scripts/check-book-drafts.mjs checks all of that.

   Its files stay where they are, and a person's saved progress on it stays
   in their profile untouched. Take a book off this list when it is
   fixed: it comes back everywhere at the next build. A book that comes
   back with the same chapters and paragraph counts keeps the marks
   people made in it; one that was split again starts over, by the rule
   in library-detail.njk.

   On 7 November 2026 every draft that Standard Ebooks publishes came off
   this list: those books now read from their proofread editions
   (notes/standard-ebooks.md, scripts/sync-standard-ebooks.mjs). The
   nineteen left are books Standard Ebooks does not have; they still need
   the ingest fixes.

   In the small build (GT_SMALL=1, lib/small.js) every book outside its
   sample is listed first, so it is held back the same way. lib/authors.js
   reads the keys below as text, so it adds that sample itself. */
import { outsideSample } from "../../lib/small.js";
export default {
  ...outsideSample(),
  "caesar-cleopatra": "Four entries for a play with a prologue and five acts, one of them 90% of the play; 302 underscores mark stage directions.",
  "descent-of-man": "Ten chapter titles are numbered off from their text, and three chapters are merged.",
  "faust": "The dedication and prologues are missing; 46 [Illustration] tags; 40 tiny entries split at speakers' names; the verse lines run together.",
  "following-the-equator": "The dedication is the first entry; 78 chapter titles are off and 54 chapters merged.",
  "hans-brinker": "One section, titled \"Or the Silver Skates\", for a book of 48 chapters.",
  "john-barleycorn": "The file holds \"His Little World\" by Samuel Merwin (Gutenberg #54103), not John Barleycorn.",
  "life-on-mississippi": "The chapter summaries became titles, the first line of 8 chapters went into the title, and 60 titles are off.",
  "mysterious-stranger": "The other stories of the collection are merged into the last entry, \"Hunting the Deceitful Turkey\", and a fable's moral is an entry of its own.",
  "penrod": "The file holds \"A Discourse on Method\" by Descartes (Gutenberg #59), not Penrod.",
  "plutarchs-lives": "376 footnote markers with the translator's notes (442 paragraphs).",
  "poetics": "A transcriber's note, and the first line of 22 of 27 chapters went into the title.",
  "red-and-black": "13 footnote markers with the translator's notes; six chapter titles off and three chapters lost.",
  "seventeen": "The file holds \"Floor Games\" by H. G. Wells (Gutenberg #3690), not Seventeen.",
  "six-records": "The file holds \"Locrine\" by Swinburne (Gutenberg #3325), not Six Records of a Floating Life.",
  "star-rover": "A stray split in chapter 19 numbers the last three chapters one too high, and its first line went into the title.",
  "tales-from-shakespeare": "Its 20 tales are in 17 entries: the preface holds The Tempest, a \"Song\" is an entry, and four tales are merged.",
  "therese-raquin": "32 chapter titles are numbered one off from their text (the translator's preface took chapter 1's place).",
  "tom-sawyer-abroad": "Chapter 1 is missing: the book starts in chapter 2; 24 [Illustration] tags.",
  "what-maisie-knew": "The title page is the opening, and the first line of 28 of 32 chapters went into the title.",
};
