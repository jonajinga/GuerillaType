/* The ways into the library (src/library.njk): what its Filters offer,
   shared by the front and by the pages of all books (src/library-all.njk),
   and the rows of the pages of kinds and of lengths, with their counts.

   A DEFAULT EXPORT ONLY (see quotes.js). */
import books from "./books.js";
import { readFileSync } from "node:fs";
import bookGenres from "./bookGenres.js";
import shelves from "./shelves.js";
import libraryShelves from "./libraryShelves.js";
import { languageId } from "../assets/js/util/book-language.js";
import { LENGTHS, lengthOf } from "../assets/js/util/book-length.js";

/* The language each book was put into English from, by the book, with the
   words that say it and where they stand: the edition's colophon, the
   book's title page, preface or notes, or its catalog record. A book
   whose source does not say is not here, and is on no list of these. */
const languages = JSON.parse(readFileSync(new URL("./bookLanguages.json", import.meta.url), "utf8"));
const fromOf = (b) => (languages[b.slug] ? languages[b.slug].from : []);
const names = [...new Set(books.flatMap(fromOf))].sort((a, b) => a.localeCompare(b));

const count = (is) => books.filter(is).length;
const itemsOf = new Map(shelves.all.map((s) => [s.id, s.items.length]));

export default {
  filters: [
    { key: "genre", label: "Genre", all: "All genres", options: bookGenres.list },
    { key: "era", label: "Era", all: "All eras", options: [["ancient", "Before 1500"], ["early", "1500 to 1799"], ["1800s", "19th century"], ["1900s", "20th century"]] },
    { key: "by", label: "Author", all: "All authors", options: [] },
    { key: "translated", label: "Translated from", all: "Any language", options: names.map((n) => [languageId(n), n]) },
    { key: "length", label: "Length", all: "Any length", options: [["short", "Short, under 100k characters"], ["medium", "Medium, 100k to 400k"], ["long", "Long, 400k to 1M"], ["epic", "Epic, over 1M"]] },
    { key: "status", label: "How far you are", all: "Started or not", options: [["done", "Typed to the end"], ["started", "Started, not finished"], ["todo", "Not finished"], ["read", "Read in the reader"]] },
  ],
  sorts: [["", "Default order", 1], ["name", "Title, A to Z", 1], ["author", "Author, A to Z", 1], ["year", "Oldest first", 1], ["year-desc", "Newest first", -1], ["length", "Shortest first", 1], ["length-desc", "Longest first", -1], ["recent", "Recently typed", -1]],
  /* The pages of all books, a hundred to a page (src/library-all.njk). */
  pages: Array.from({ length: Math.ceil(books.length / 100) }, (_, i) => i + 1),
  kinds: bookGenres.list.map(([id, name]) => ({ id, name, count: count((b) => b.genre === id), href: `/library/?genre=${id}` })).filter((k) => k.count),
  lengths: LENGTHS.map(([id, name, under], i) => ({ id, name, from: i ? LENGTHS[i - 1][2] : 0, to: Number.isFinite(under) ? under : 0, count: count((b) => lengthOf(b.charCount) === id), href: `/library/?length=${id}` })).filter((l) => l.count),
  languages: names.map((name) => ({ name, count: count((b) => fromOf(b).includes(name)), href: `/library/?translated=${languageId(name)}` })),
  shelves: libraryShelves.shelves.map((s) => ({ id: s.id, name: s.name, href: s.href, count: itemsOf.get(s.id) })),
};
