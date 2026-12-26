/* The welcome's Everything (src/welcome.njk; plans/home-page.md, W5): the
   places the page has not shown yet, each a link with the icon of its
   address, its name, and its count where the data can count it. What the six
   doors, the shelf, and the games lead to is left out, so that no place is
   there twice.

   Nothing here is written by hand but the addresses. A name is the one the
   footer has for it, or the menus, or the page of everything in its section
   (navigation.js, everything.js). An icon is its address's
   (lib/icon-family.js). A count is that page's, or is taken from the same
   data. A name or an icon that is gone stops the build. */
import { placeIcon } from "../../lib/icon-family.js";
import site from "./site.js";
import navigation from "./navigation.js";
import everything from "./everything.js";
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
const COUNTS = { "/courses/": subjects.length, "/picture-stories/": pictureStories.length };

function place(href) {
  const name = names.find((x) => x.href === href), row = rows.find((x) => x.href === href && x.count), icon = placeIcon(href);
  if (!name || !icon) throw new Error(`welcomePlaces: nothing ${name ? "draws" : "names"} ${href}`);
  return { href, name: name.label, icon, count: COUNTS[href] ? COUNTS[href].toLocaleString("en-US") : row ? row.count : "" };
}

/* To practice, to learn, to read, to play with others, and one's own. Without
   accounts the picture stories are a door. */
export default [
  "/today/", "/drills/", "/challenges/", "/wordlists/",
  "/courses/", ...(ACCOUNTS ? ["/picture-stories/", "/classes/"] : []),
  "/stories/", "/speeches/", "/poetry/", "/quotes/", "/songs/",
  ...(ACCOUNTS ? ["/d/", "/camps/", "/families/", "/leaderboards/"] : []),
  "/stats/", "/you/shop/#keyboards", "/settings/look/", "/settings/",
].map(place);
