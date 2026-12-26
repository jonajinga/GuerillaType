/* What a child's place leaves out (plans/families.md, "Safety"; the
   owner's yes of December 23, 2026): boards, strangers, friends, chat and
   messages, sharing, anything a model answers, a public page, the comparison pages, giving,
   and the pages an adult runs a household or an account from.

   The one list. The layout's first script turns a child away from these
   addresses, and /assets/css/rooms/child.css hides every link to them,
   wherever it stands. A name covers its page and all below it; a name
   ending in "$" covers that page alone. */
const AWAY = [
  "leaderboards", "ranked", "rating", "leagues", "most-improved", "weekly-hour",
  "d", "race", "games/together", "u", "p", "f",
  "menu/compete",
  "camps", "camp-boss", "camp-league", "bracket", "relay", "teams", "together$",
  "classes$", "classes/class", "families$", "families/family",
  "you/friends", "you/books", "you/rival", "you/page", "you/inbox", "you/messages",
  "you/trades", "you/exchange", "you/wishlist", "you/account", "you/progress-link",
  /* The adult's account, and what holds for every place on the computer. */
  "settings/profile-and-data", "settings/account",
  /* Books that are no children's books (childBooks.js guards the rest):
     the plays, the shelves by theme, lines of dialogue out of novels, the
     book the site types together, the first and last lines of books, and
     the pages of all books and of the ways into them. */
  "plays", "shelves", "dialogue", "site-book", "first-lines", "last-lines", "library/page", "library/kinds", "library/lengths", "library/translated",
  /* Written for grown people, whole: every speech, the 1911 encyclopedia,
     and Wikipedia. */
  "speeches", "library/encyclopedia", "wikipedia",
  /* A link somebody shared can hold a stranger's words. */
  "s", "r",
  "contact", "contact-thanks", "board", "reviews", "thanks", "compare", "support", "desk",
];
/* (Only the default is exported: the build takes a file with more as a
   whole module.) A page a child may have, asked to do something a child may not. */
const QUERIES = ["duel", "open", "live", "room", "ranked", "grouprace", "relay", "bracket", "match"];
/* The buttons that share. A run's link carries the words typed and every
   key pressed, so a child's place has none, and share/share.js opens for
   nobody there. */
const SHARES = ["[data-share]", "[data-gx-match]", "#tt-share", "#tt-share-test", "#tt-share-setup", "#tt-seq-share", "#tt-quiz-share", "#tt-reshare", "#today-share"];

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const all = AWAY.filter((a) => !a.endsWith("$")), one = AWAY.filter((a) => a.endsWith("$")).map((a) => a.slice(0, -1));
const links = [...all.map((a) => `a[href^="/${a}/"]`), ...one.flatMap((a) => [`a[href="/${a}/"]`, `a[href^="/${a}/?"]`, `a[href^="/${a}/#"]`])];

export default {
  away: AWAY,
  pattern: `/^\\/(?:(?:${all.map((a) => esc(a).replace(/\//g, "\\/")).join("|")})(?:\\/|$)|(?:${one.map((a) => esc(a).replace(/\//g, "\\/")).join("|")})\\/?$)/`,
  queries: QUERIES.join("|"),
  links: links.join(","),
  shares: SHARES.join(","),
};
