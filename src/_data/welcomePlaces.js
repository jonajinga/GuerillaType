/* The welcome's directory (src/welcome.njk; plans/home-page.md, W5): the
   places most people want, in five groups, each a link with its count where
   the data can count it.

   Nothing here is written by hand but the addresses. A name is the one the
   footer has for it, or the menus, or the page of everything in its section
   (navigation.js, everything.js). A count is that page's, or is taken from
   the same data. A name that is gone stops the build. */
import site from "./site.js";
import navigation from "./navigation.js";
import everything from "./everything.js";
import games from "./games.js";
import subjects from "./subjects.js";
import pictureStories from "./pictureStories.js";

const ACCOUNTS = site.accounts.enabled;
const rows = everything.pages.flatMap((p) => p.groups.flatMap((g) => g.rows));
const names = [
  ...navigation.directory.flatMap((g) => g.items),
  ...navigation.sections.flatMap((s) => s.groups.flatMap((g) => g.items)),
  ...rows,
];
/* Places no menu counts. */
const COUNTS = { "/games/": games.length, "/courses/": subjects.length, "/picture-stories/": pictureStories.length };

/* `named` is another address whose name this place has: the typing test's
   own is on its page of Settings. */
function place(href, named = href) {
  const name = names.find((x) => x.href === named), row = rows.find((x) => x.href === href && x.count);
  if (!name) throw new Error(`welcomePlaces: nothing names ${named}`);
  const count = COUNTS[href] ? COUNTS[href].toLocaleString("en-US") : row ? row.count : "";
  return { href, name: name.label, count };
}
const section = (id) => navigation.sections.find((s) => s.id === id).label;

export default [
  { id: "practice", name: section("practice"), places: [place("/practice/", "/settings/typing-test/"), place("/today/"), place("/drills/"), place("/challenges/"), place("/wordlists/")] },
  { id: "learn", name: section("learn"), places: [place("/lessons/"), place("/first-keys/"), place("/courses/"), place("/picture-stories/")] },
  { id: "library", name: section("library"), places: ["/library/", "/stories/", "/speeches/", "/poetry/", "/quotes/", "/songs/"].map((h) => place(h)) },
  { id: "play", name: "Play", places: [...(ACCOUNTS ? ["/classes/"] : []), "/games/", ...(ACCOUNTS ? ["/race/", "/d/", "/camps/", "/families/", "/leaderboards/"] : [])].map((h) => place(h)) },
  { id: "yours", name: "Yours", places: ["/stats/", "/you/shop/#keyboards", "/settings/look/", "/settings/"].map((h) => place(h)) },
];
