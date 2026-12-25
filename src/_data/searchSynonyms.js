/* Other words for the same thing: each pair is a word people type and
   the site's own word for it ("caret" is the cursor, "dashboard" is
   stats). Site search asks the rewritten query as well as the one typed
   (plans/search.md, section 4), and the table is never shown. The pairs
   that name something only the build with accounts has are written only
   in that build. Written into /data/search-pages.json by
   src/search-pages.njk. */
import site from "./site.js";

const ALL = [
  ["dark mode", "dark theme"],
  ["night mode", "dark theme"],
  ["light mode", "light theme"],
  ["caret", "cursor"],
  ["custom text", "your texts"],
  ["custom texts", "your texts"],
  ["my texts", "your texts"],
  ["dashboard", "stats"],
  ["insights", "stats"],
  ["statistics", "stats"],
  ["analytics", "stats"],
  ["pb", "personal best"],
  ["record", "personal best"],
  ["records", "personal bests"],
  ["wpm", "speed"],
  ["mute", "sound"],
  ["volume", "sound"],
  ["audio", "sound"],
  ["text size", "font size"],
  ["bigger text", "font size"],
  ["zoom", "font size"],
  ["poems", "poetry"],
  ["verse", "poetry"],
  ["novels", "books"],
  ["ebooks", "books"],
  ["faq", "questions"],
  ["help", "guide"],
  ["manual", "guide"],
  ["tutorial", "lessons"],
  ["course", "lessons"],
  ["ten key", "numpad"],
  ["10 key", "numpad"],
  ["number pad", "numpad"],
  ["colors", "theme"],
  ["colours", "theme"],
  ["skin", "theme"],
  ["session", "test"],
  ["exam", "test"],
  ["one minute", "60 second"],
  ["1 minute", "60 second"],
  ["two minutes", "120 second"],
  ["terrain", "sitemap"],
  ["site map", "sitemap"],
  ["supply depot", "shop"],
  ["depot", "shop"],
  ["store", "shop"],
  ["your cache", "your items"],
  ["cache", "items"],
  ["inventory", "your items"],
  ["feedback", "contact"],
  ["kids", "first keys"],
  ["kid", "first keys"],
  ["children", "first keys"],
  ["child", "first keys"],
  ["beginners", "lessons"],
  ["learn to type", "lessons"],
  ["teacher", "classes", true],
  ["teachers", "classes", true],
  ["pupils", "classes", true],
  ["students", "classes", true],
  ["classroom", "classes", true],
  ["school", "classes", true],
  ["login", "sign in", true],
  ["log in", "sign in", true],
  ["signup", "sign in", true],
  ["sign up", "sign in", true],
  ["register", "sign in", true],
  ["rankings", "leaderboards", true],
  ["ranking", "leaderboards", true],
  ["scoreboard", "leaderboards", true],
  ["everyone's totals", "site stats", true],
  ["everyones totals", "site stats", true],
  ["strength in numbers", "site stats", true],
  ["site totals", "site stats", true],
  ["trading post", "trades", true],
  ["trade", "trades", true],
];

/* Words for Your room, in only while it is shown (site.quarters.shown; put
   away on December 20, 2026). */
const ROOM = [
  ["your quarters", "your room"],
  ["quarters", "room"],
];

const accounts = process.env.GT_ACCOUNTS === "1";
export default [...ALL, ...(site.quarters.on ? ROOM : [])].filter((p) => accounts || !p[2]).map(([from, to]) => [from, to]);
