#!/usr/bin/env node
/* Choose the site's book for a season (release 64; plans/boards.md,
   "Release 64, a site-wide book"; engine/site-book.js).

   The owner picks a book each season. The choice is one setting, the
   file src/assets/js/engine/site-book-season.js, which this script
   writes from a book of the library: its slug, the season it is for,
   and the number of characters in each chapter, which the account
   service needs to say which chapter is open. Edit nothing there by
   hand; run this again instead.

   Usage:
     node scripts/site-book-season.mjs <slug> [season]
     npm run site-book-season -- alice-in-wonderland 2027-Q1

   <slug> is the name of a file in src/data/books/ (without .json), a
   book the library shows (not in src/_data/bookDrafts.js). [season] is
   a calendar quarter, "2027-Q1"; without it, the quarter of today, UTC.
   A new season, or a new book, starts its counting from nothing; the
   counts of an earlier season stay in the service, unused.

   Then build, run `npm run site-book`, and deploy both the site and the
   account service, so the page and the service name the same book. */

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chapterSizes } from "./lib/site-book.mjs";

const [slug, seasonArg] = process.argv.slice(2);
const quarter = (d) => `${d.getUTCFullYear()}-Q${Math.floor(d.getUTCMonth() / 3) + 1}`;
const season = seasonArg || quarter(new Date());
if (!slug || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(slug)) {
  console.error("Name a book of the library by its slug: node scripts/site-book-season.mjs alice-in-wonderland 2027-Q1");
  process.exit(1);
}
if (!/^\d{4}-Q[1-4]$/.test(season)) {
  console.error(`"${season}" is not a season. Write it as a calendar quarter, such as 2027-Q1.`);
  process.exit(1);
}
const file = resolve("src/data/books", `${slug}.json`);
if (!existsSync(file)) {
  console.error(`There is no book "${slug}" in src/data/books/. Choose one from the library.`);
  process.exit(1);
}
const drafts = (await import(pathToFileURL(resolve("src/_data/bookDrafts.js")).href)).default;
if (Object.hasOwn(drafts, slug)) {
  console.error(`"${slug}" is held back from the library (src/_data/bookDrafts.js). Choose a book the library shows.`);
  process.exit(1);
}
const book = JSON.parse(readFileSync(file, "utf8"));
const chapters = chapterSizes(book);

const out = `/* The site's book this season (release 64; engine/site-book.js). One
   setting: the owner changes it with scripts/site-book-season.mjs, which
   writes this file from the book's own text; edit nothing here by hand.
   "${(book.title || slug).replace(/\*\//g, "")}", by ${(book.author || "an unknown author").replace(/\*\//g, "")}. */
export default {
  season: ${JSON.stringify(season)},
  slug: ${JSON.stringify(slug)},
  /* The characters of each chapter, as the book's page counts them. */
  chapters: ${JSON.stringify(chapters)},
};
`;
writeFileSync(resolve("src/assets/js/engine/site-book-season.js"), out);
console.log(`The site's book for ${season} is "${book.title}", ${chapters.length} chapters, ${chapters.reduce((a, b) => a + b, 0).toLocaleString("en-US")} characters.`);
