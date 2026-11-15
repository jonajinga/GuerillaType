/* Themed shelves (release 34; TODO.md, section 00, line 34;
   plans/content-modes.md, section 6). A shelf is a short list across
   the library's kinds, worked out here from what the texts carry, so it
   never claims more than the data says:

     a theme   the books whose Standard Ebooks edition carries one of the
               shelf's subject tags (books.js `tags`), and the short
               stories from an edition that carries that theme and no
               other (a collection tagged Mystery and Horror and Satire
               is mixed, so none of its stories is put on a shelf);
               songs by their kind, poems by their tags;
     a length  the short stories and speeches whose typing time at
               40 wpm (util/time-text.js) falls in the shelf's minutes;
     a period  the books, speeches and poems from before a year.

   Which shelves there are, their names and their order are the owner's
   (plans/boards.md, Release 34: the nine of the report, and Science
   fiction): SHELVES below is the only place they
   are written. /shelves/ lists them in GROUPS (src/shelves.njk), and
   each has a list page at /shelves/<id>/ (src/shelf.njk). Every count
   on those pages is the length of a shelf's `items`.

   A DEFAULT EXPORT ONLY (see quotes.js). */
import books from "./books.js";
import stories from "./stories.js";
import speeches from "./speeches.js";
import songs from "./songs.js";
import poems from "./poems.js";
import { typeMinutes, DEFAULT_WPM } from "../assets/js/util/time-text.js";

const GROUPS = [
  ["themes", "Themes"],
  ["length", "By length"],
  ["period", "By period"],
];

const SHELVES = [
  { id: "mysteries", name: "Mysteries", group: "themes", tags: ["Mystery"] },
  { id: "horror", name: "Horror", group: "themes", tags: ["Horror"] },
  { id: "adventure", name: "Adventure", group: "themes", tags: ["Adventure"] },
  { id: "science-fiction", name: "Science fiction", group: "themes", tags: ["Science Fiction"] },
  { id: "comedy", name: "Comedy and satire", group: "themes", tags: ["Comedy", "Satire"] },
  { id: "travel", name: "Travel", group: "themes", tags: ["Travel"] },
  { id: "sea", name: "The sea", group: "themes", songKinds: ["sea"], poemTags: ["sea"] },
  { id: "under-15-minutes", name: "Under 15 minutes", group: "length", minutes: [0, 15] },
  { id: "15-to-30-minutes", name: "15 to 30 minutes", group: "length", minutes: [15, 30] },
  { id: "ancient", name: "The ancient world", group: "period", before: 500 },
];

/* The kinds a shelf may hold, as its Kind filter and its rows name them. */
const KINDS = [
  ["book", "Books", "Book"],
  ["story", "Short stories", "Short story"],
  ["speech", "Speeches", "Speech"],
  ["song", "Songs", "Song"],
  ["poem", "Poems", "Poem"],
];

/* An edition's theme tags: the tags any theme shelf reads, and the
   other genres Standard Ebooks gives a story collection. */
const THEMED = new Set(["Mystery", "Horror", "Adventure", "Comedy", "Satire", "Travel", "Science Fiction", "Fantasy", "Children’s", "Children's"]);
const shelfOfTag = (tag) => SHELVES.find((s) => s.tags && s.tags.includes(tag));

const yearText = (n) => (n < 0 ? `${-n} BC` : String(n));
const firstYear = (y) => { const m = String(y == null ? "" : y).match(/-?\d{1,4}/); return m ? Number(m[0]) : 0; };
const chars = (chapters) => chapters.reduce((n, c) => n + (c.c != null ? c.c : c.paragraphs.reduce((m, p) => m + p.text.length, 0)), 0);

/* Every text a shelf may hold, as a row needs it. */
const ITEMS = [
  ...books.map((b) => ({ kind: "book", id: `book:${b.slug}`, title: b.title, by: b.author, year: b.pubYear || 0, href: b.permalink, chars: b.charCount, tags: b.tags || [], edition: b.source && b.source.url })),
  ...stories.map((s) => ({ kind: "story", id: `story:${s.slug}`, title: s.title, by: s.author, year: firstYear(s.year), href: s.permalink, chars: chars(s.chapters), source: s.sourceUrl })),
  ...speeches.map((s) => ({ kind: "speech", id: `speech:${s.slug}`, title: s.title, by: s.author, year: s.yearNum || firstYear(s.year), href: s.permalink, chars: chars(s.chapters) })),
  ...songs.map((s) => ({ kind: "song", id: `song:${s.id}`, title: s.title, by: s.writer, year: firstYear(s.year), href: `/practice/?book=song:${s.id}`, chars: s.chars, songKind: s.kind })),
  ...poems.map((p) => ({ kind: "poem", id: `poem:${p.id}`, title: p.title, by: p.author, year: firstYear(p.year), href: `/practice/?mode=poem&pid=${p.id}&from=poem`, chars: String(p.text).length, tags: p.tags || [] })),
];

/* A story takes its edition's theme only when the edition has one. */
const editionShelf = new Map();
for (const b of ITEMS) {
  if (b.kind !== "book" || !b.edition) continue;
  const shelves = new Set(b.tags.filter((t) => THEMED.has(t)).map((t) => (shelfOfTag(t) || { id: t }).id));
  if (shelves.size === 1) editionShelf.set(b.edition, [...shelves][0]);
}

function holds(shelf, it) {
  if (shelf.tags) {
    if (it.kind === "book") return it.tags.some((t) => shelf.tags.includes(t));
    if (it.kind === "story") return editionShelf.get(it.source) === shelf.id;
  }
  if (shelf.songKinds && it.kind === "song") return shelf.songKinds.includes(it.songKind);
  if (shelf.poemTags && it.kind === "poem") return it.tags.some((t) => shelf.poemTags.includes(t));
  if (shelf.minutes && (it.kind === "story" || it.kind === "speech")) {
    const m = typeMinutes(it.chars, DEFAULT_WPM);
    return m > shelf.minutes[0] && m <= shelf.minutes[1];
  }
  if (shelf.before && (it.kind === "book" || it.kind === "speech" || it.kind === "poem")) return it.year !== 0 && it.year < shelf.before;
  return false;
}

const sortKey = (t) => String(t || "").replace(/^[^A-Za-z0-9]+/, "").replace(/^(The|A|An) /, "");
const KIND_ONE = Object.fromEntries(KINDS.map(([k, , one]) => [k, one]));

const all = SHELVES.map((s) => {
  const items = ITEMS.filter((it) => holds(s, it))
    .sort((a, b) => (a.by || "").localeCompare(b.by || "") || sortKey(a.title).localeCompare(sortKey(b.title)))
    .map(({ kind, id, title, by, year, href, chars: c }) => ({ kind, kindOne: KIND_ONE[kind], id, key: id.slice(kind.length + 1), title, by, year, yearText: year ? yearText(year) : "", href, chars: c }));
  const kinds = KINDS.filter(([k]) => items.some((it) => it.kind === k)).map(([k, many]) => [k, many]);
  return { id: s.id, name: s.name, group: s.group, permalink: `/shelves/${s.id}/`, kinds, items };
}).filter((s) => s.items.length);

export default {
  all,
  groups: GROUPS.map(([id, label]) => ({ id, label, shelves: all.filter((s) => s.group === id) })).filter((g) => g.shelves.length),
};
