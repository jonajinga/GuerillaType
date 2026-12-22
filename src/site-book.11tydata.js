/* /site-book/, the site's book (release 64; engine/site-book.js), exists
   only in builds with accounts, as /totals/ does (src/totals.11tydata.js):
   its progress comes from the account service, and a build without
   accounts talks to no service.

   siteBook is the season's setting (engine/site-book-season.js);
   siteBookOutline the book as the library has it (src/_data/books.js):
   its title, author and each chapter's title and characters, which
   scripts/check-site-book.mjs holds to the setting. */
import site from "./_data/site.js";
import { SITE_BOOK } from "./assets/js/engine/site-book.js";

const on = !!site.accounts.enabled && !!SITE_BOOK;

export default {
  permalink: on ? "/site-book/" : false,
  eleventyExcludeFromCollections: !on,
  siteBook: SITE_BOOK,
  eleventyComputed: {
    siteBookOutline: (data) => {
      const b = SITE_BOOK && Array.isArray(data.books) ? data.books.find((x) => x.slug === SITE_BOOK.slug) : null;
      if (on && !b) throw new Error(`site-book: the season's book "${SITE_BOOK && SITE_BOOK.slug}" is not in the library (src/assets/js/engine/site-book-season.js).`);
      return b ? { slug: b.slug, title: b.title, author: b.author, chapters: b.chapters.map((c) => ({ title: c.title, c: c.c })) } : null;
    },
  },
};
