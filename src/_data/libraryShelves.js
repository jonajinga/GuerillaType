/* The Library's shelves of covers (src/library.njk; plans/apple-sitewide.md,
   phase 5): the front of /library/, the Apple way. Nothing here is new
   data: each shelf is one of the themed shelves (src/_data/shelves.js),
   in their order, with SHOWN of its texts as covers, and See all to the
   shelf's own page, which lists all of them. The starting books are
   libraryStarters.js, as Recommended for you has offered them since
   release 14.

   A shelf on this page is covers: its texts with a picture, one text for
   each picture (the stories of one collection share its cover, and a
   row of the same cover says nothing), SHOWN of them taken at even
   steps through the shelf's own order (by author), so a shelf is not
   one author's books. A shelf with fewer than MIN pictures (the sea's
   poems and songs, the stories under 15 minutes, of three collections)
   is left to the Shelves page, one press away under Browse. Each cover
   is the one AVIF of the book's page and an author's page
   (lib/covers.js), drawn at 140 by 210 and fetched only as it comes near
   the screen.

   The covers of the books for the shelves the browser fills (Continue
   reading, and Recommended for you once it is personal) are `files`,
   /data/library-covers.json (src/library-covers-data.njk): each book's
   AVIF under /assets/img/covers/, without the folder and the ending,
   asked for only when there is a shelf to draw.

   A DEFAULT EXPORT ONLY (see quotes.js). */
import books from "./books.js";
import stories from "./stories.js";
import shelves from "./shelves.js";
import starters from "./libraryStarters.js";
import { loadCovers, coverOf } from "../../lib/covers.js";
import { dataHref } from "../../lib/data-origin.js";
import { genericTitles } from "../../lib/book-title.js";

const SHOWN = 12;
const MIN = 6;

const covers = loadCovers();
const bookBy = new Map(books.map((b) => [b.slug, b]));
const storyBy = new Map(stories.map((s) => [s.slug, s]));
const avifOf = (it) => { const cv = it ? coverOf(it, covers) : null; return cv && !cv.art ? cv.avif : ""; };

/* A text on a shelf, as a card draws it. A book's title is set in
   italics, a story's, a speech's, a song's and a poem's in quotation
   marks (the Standard Ebooks rule, plans/copy.md). */
function card(it) {
  const src = it.kind === "book" ? bookBy.get(it.key) : it.kind === "story" ? storyBy.get(it.key) : null;
  return { id: it.id, kind: it.kind, title: it.title, by: it.by || "", href: it.href, work: it.kind === "book", cover: avifOf(src) };
}

/* A title several authors' books share ("Short Fiction", "Poems") says
   little on a shelf, so those come last, used only when a shelf has
   too few others. */
const GENERIC = genericTitles(books);
const plain = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const isGeneric = (c) => c.kind === "book" && [...GENERIC].some((g) => plain(g) === plain(c.title));

function pickFor(items) {
  const seen = new Set();
  const cards = items.map(card);
  const distinct = [...cards.filter((c) => !isGeneric(c)), ...cards.filter(isGeneric)].filter((c) => c.cover && !seen.has(c.cover) && seen.add(c.cover));
  if (distinct.length > SHOWN) {
    /* At even steps through the shelf's own order, generic titles only
       to fill. */
    const named = distinct.filter((c) => !isGeneric(c));
    const pool = named.length >= SHOWN ? named : distinct;
    const at = new Map(cards.map((c, i) => [c, i]));
    return Array.from({ length: SHOWN }, (_, i) => pool[Math.floor((i * pool.length) / SHOWN)]).sort((a, b) => at.get(a) - at.get(b));
  }
  return distinct;
}

const DIR = dataHref("/assets/img/covers/");
const files = {};
for (const b of books) {
  const a = avifOf(b);
  if (a.startsWith(DIR) && a.endsWith(".avif")) files[b.slug] = a.slice(DIR.length, -5);
}

export default {
  shown: SHOWN,
  files: { dir: DIR, ext: ".avif", books: files },
  shelves: shelves.all.map((s) => ({ id: s.id, name: s.name, href: s.permalink, cards: pickFor(s.items) })).filter((s) => s.cards.length >= MIN),
  starters: starters.map((slug) => bookBy.get(slug)).filter(Boolean).map((b) => ({
    id: b.slug, kind: "book", title: b.title, by: b.author, href: b.permalink, work: true, cover: avifOf(b), chars: b.charCount,
  })),
};
