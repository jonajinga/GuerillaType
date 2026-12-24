/* The books of a child's place (decided in the owner's place, December
   24, 2026): the children's books of the library, and no others.

   `mine` are their slugs, and `at` where each stands in the library's
   list, whose places /data/library-similar.json counts by. `texts` are
   the short stories and speeches, which share the books' typing address
   (/practice/?book=<slug>) and are not books. Read by
   src/child-place-js.njk, which guards a child's place with them, and by
   src/child-place-css.njk, which hides the links to every other book.

   A DEFAULT EXPORT ONLY (see quotes.js). */
import books from "./books.js";
import stories from "./stories.js";
import speeches from "./speeches.js";

const at = [], mine = [];
books.forEach((b, i) => { if (b.genre === "children") { mine.push(b.slug); at.push(i); } });
const texts = [...stories, ...speeches].map((s) => s.slug).filter((s) => !mine.includes(s));

/* A link that names a book: its page, its typing, and its reader. */
const START = [`/library/`, `/practice/?book=`, `/read/?book=`];
const PARTS = ["dictionary", "encyclopedia"];
const others = [
  `a[href^="/library/"]:not([href="/library/"],[href^="/library/?"],[href^="/library/#"],${PARTS.map((s) => `[href^="/library/${s}/"]`).join(",")},${mine.map((s) => `[href^="/library/${s}/"]`).join(",")})`,
];

export default { mine, at, texts, parts: PARTS, starts: START, links: others.join(",") };
