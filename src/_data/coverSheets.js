/* The cover thumbnail sheets (lib/cover-sheets.js) and the covers as
   background choices, for the templates:

     coverSheets.at("library", slug)   where a list draws a thumbnail,
     coverSheets.at("stories", slug)   or null for an item without a
     coverSheets.at("parables", id)    picture (partials/cover.njk)
     coverSheets.libraryList           every book of the library, with
                                       its thumbnail, for the rows the
                                       list draws from /data/library-list.json
     coverSheets.picker                every cover as a background, for
                                       /data/cover-backgrounds.json
     coverSheets.files                 key to file version, for
                                       /data/cover-files.json

   Made once per build, after the books, stories and parables are read
   (the same modules the pages use, so the order is the pages' order).
   The sheets are written into _site here, through .cache/cover-sheets
   (into .cache/r2-data in the production build, lib/data-origin.js).

   A DEFAULT EXPORT ONLY (see quotes.js). */
import path from "node:path";
import books from "./books.js";
import stories from "./stories.js";
import parables from "./parables.js";
import { loadCovers, keyOf } from "../../lib/covers.js";
import { COVER_GROUPS } from "../assets/js/engine/backgrounds.js";
import { planSheets, writeSheets } from "../../lib/cover-sheets.js";
import { outRoot } from "../../lib/data-origin.js";
import { smartQuotes } from "../assets/js/util/typeset.js";
import { readFileSync } from "node:fs";
import bookGenres from "./bookGenres.js";
import { languageId } from "../assets/js/util/book-language.js";

const covers = loadCovers();
const key = (it) => keyOf(it, covers);
const plan = planSheets({ books, stories, parables, covers, keyOf: key });
const t0 = Date.now();
const done = await writeSheets(plan, { root: path.resolve("."), outDir: outRoot(), cacheDir: path.resolve(".cache/cover-sheets") });
console.log(`[cover-sheets] ${plan.sheets.length} sheets (${done.made} made, ${done.copied} from the cache) in ${Date.now() - t0} ms`);

const sheetIndex = new Map(plan.sheets.map((s, i) => [s.id, i]));

/* The library's whole list, for src/library.njk: the HTML of a library
   page holds its own hundred books (the list without JavaScript, a page
   at a time), and the list controls draw every other book from this, in
   the same order (books.js), with the same words. Each book is
   [slug, title, author, year, genre, characters, paragraphs, sheet,
   column, row, words, and, for a book put into English from another
   language, the languages (src/_data/bookLanguages.json)]: year 0 when unknown (a year BC is negative), and sheet
   -1 for a book without a picture, whose row keeps the space empty, as
   the page's own rows do. `sheets` are the library's thumbnail sheets,
   a hundred books to a sheet, as [address, columns, rows]; `shown` a
   cell's size on the page. The titles and names are set with curly
   quotes, as the build sets the page's own words (eleventy.config.js). */
const libSheets = plan.sheets.filter((s) => s.id.startsWith("library-"));
const curly = (t) => (/['"]/.test(t || "") ? smartQuotes(" " + t).slice(1) : t || "");
const languages = JSON.parse(readFileSync(new URL("./bookLanguages.json", import.meta.url), "utf8"));
const libraryList = {
  shown: libSheets.length ? libSheets[0].shown : [32, 48],
  sheets: libSheets.map((s) => [s.url, s.cols, s.rows]),
  genres: bookGenres.one,
  books: books.map((b) => {
    const p = plan.at.library[b.slug];
    return [b.slug, curly(b.title), curly(b.author), b.pubYear || 0, b.genre || "", b.charCount, b.paragraphCount,
      p ? libSheets.findIndex((s) => s.id === p.sheet) : -1, p ? p.col : 0, p ? p.row : 0, b.wordCount || 0,
      ...(languages[b.slug] ? [languages[b.slug].from.map(languageId).join(" ")] : [])];
  }),
};

/* Every cover as a background (Settings, Look, Background). One choice
   a picture, in three groups: a book's cover, a story collection's
   cover (those the short stories come from), and a parable's picture.
   A choice is named by its book, collection or fable; `more` holds the
   other titles that show the picture, so a search finds it by any of
   them. Each row is read by coverChoice() (engine/backgrounds.js):
   [key, v, group, title, by, more, tone, sheet, col, row, picture
   title, artist, year, work], the last four for its credit. */
const groups = COVER_GROUPS;
const users = new Map();
const use = (k, kind, it) => { if (!k) return; if (!users.has(k)) users.set(k, []); users.get(k).push({ kind, it }); };
for (const b of books) use(key(b), "book", b);
for (const s of stories) use(key(s), "story", s);
for (const p of parables) use(key(p), "parable", p);
const rows = [];
for (const [k, list] of users) {
  const r = covers.images[k];
  const pos = plan.at.picker[k];
  if (!r || !pos) continue;
  const parable = list[0].kind === "parable";
  const story = !parable && list.some((u) => u.kind === "story");
  const group = parable ? "fable-pictures" : story ? "story-covers" : "book-covers";
  const head = list.find((u) => u.kind === "book") || list[0];
  const title = parable ? (r.picture.title || head.it.title) : head.it.title;
  const by = parable ? r.picture.artist : (head.it.author || "");
  const others = unique(list.map((u) => u.it.title).filter((t) => t && t !== title));
  const p = r.picture || {};
  rows.push({ order: [groups.findIndex((g) => g.id === group), sheetIndex.get(pos.sheet), pos.row, pos.col],
    row: [k, r.v, group, title, by, others.join(" · "), r.tone || "dark", sheetIndex.get(pos.sheet), pos.col, pos.row,
      p.title || (p.form ? p.form[0].toUpperCase() + p.form.slice(1) : ""), p.artist || "", p.year || "", parable || r.work === title ? "" : r.work] });
}
function unique(list) { return [...new Set(list)]; }
rows.sort((a, b) => a.order.reduce((d, v, i) => d || v - b.order[i], 0));
const pickerSheets = plan.sheets.map((s) => (s.size === "picker" ? [s.url, s.cols, s.rows, s.shown[0], s.shown[1]] : null));
const picker = { groups, sheets: pickerSheets, items: rows.map((x) => x.row) };
const files = Object.fromEntries([...users.keys()].filter((k) => covers.images[k]).sort().map((k) => [k, covers.images[k].v]));

export default {
  at: (list, id) => (plan.at[list] && plan.at[list][id]) || null,
  sheets: plan.sheets,
  libraryList,
  picker,
  files,
  /* Counts for the pages that say how many (computed, never written). */
  counts: Object.fromEntries(groups.map((g) => [g.id, rows.filter((x) => x.row[2] === g.id).length])),
  total: rows.length,
};
