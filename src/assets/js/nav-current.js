/* Which of the sections holds a page (plans/navigation.md, section
   7, "Marked current on"). One answer for the header's section buttons,
   the bottom bar's tabs and the phone menu, at build time and in the
   browser alike: the build marks what the path alone can tell, and the
   browser corrects it for the practice addresses whose query decides
   (a lesson, drill or challenge run is Learn; a ranked run is Compete).

   No imports, so src/_data/navigation.js and the browser read the same
   file, as engine/course.js is read. Pages about the site (About, the
   guide, the legal pages) and a person's public page mark no section.

   The games are Play's since release 119 (plans/menus.md, answer 2;
   Learn's from 1 November until then): /games/ and every page under
   /practice/ but the practice page itself, which are the games
   (/practice/race/, /practice/storm/ and the rest). Since release 125
   (the owner, 22 November 2026) Play holds the games alone, and
   Compete, a section of the build with accounts, is back: the boards,
   the ranked runs, the rating, the weekly hour and leagues, your
   rival and the open duels. Groups, teams, classes and families went
   to Learn the same day, and to You, beside People, at the owner's
   answer to the menu review (22 November 2026).

   A section's own page, /menu/<section>/ (plans/quiet.md, N7), is in
   its section, and so is every page its list names (decision 6: a
   section page and every page in that section mark its tab): Endurance
   and Dictation are Practice's, Today, the shelves, the site's book, First and last lines,
   the authors and, since release 76 (N.1), the site totals are Library's,
   Highlights and notes is You's. The group pages of release 119 are
   gone since release 125: their addresses redirect to the section's
   page. Letter practice and adaptive practice are Learn's since
   release 76 (N.2), in its Training group. The Dictionary mode is the
   Library's since 22 November 2026 (the owner: "Words and facts should
   include Dictionary"), and so are the proverbs' and the riddles' lists
   (release 215), the letters' and the myths' (release 262), and the
   dialogue page (release 267), which Practice's Type a test links as
   well. Since release 185 Practice names every mode
   (art/more-modes/plan.md, decisions 16 and 17): its list, /modes/, is
   Practice's, and so is each mode, at /practice/?mode=<id>, which the
   practice page's rule below already gives Practice. */

const PRACTICE = /^\/(texts|endurance|dictation|dispatcher|modes)\//;
const LEARN = /^\/(lessons|first-keys|drills|challenges|picture-stories|courses)\//;
const LIBRARY = /^\/(today|shelves|site-book|totals|library|stories|speeches|plays|collections|songs|rhymes|tongue-twisters|self-talk|facts|quotes|poetry|idioms|parables|proverbs|riddles|dialogue|correspondence|myths|recipes|wikipedia|wordlists|first-lines|last-lines|authors)\//;
const YOU = /^\/(stats|settings|highlights|camps|camp-boss|camp-league|groups|group-boss|teams|classes|families)\//;
/* Missions are You's, in Progress (the owner, December 10, 2026;
   plans/menu-overhaul.md, section 15): /you/missions/ is no game. */
const PLAY = /^\/games\//;
const COMPETE = /^\/(leaderboards|ranked|rating|most-improved|leagues|weekly-hour|d|race)\/|^\/you\/rival\/$/;
const TRAINING = new Set(["letters", "adaptive"]);
/* A section's page, and since release 436 its Everything page under it
   (You's page is its own; The site's, /menu/site/, is in no section). */
const SECTION_PAGE = /^\/menu\/(?:(practice|learn|library|compete)\/(?:all\/)?|(play|you)\/)$/;

export function sectionOf(pathname, search) {
  const p = String(pathname || "/");
  const q = new URLSearchParams(search || "");
  if (p === "/" || p === "/practice/" || p === "/index.html") {
    if (q.has("ranked")) return "compete";
    if (q.has("lesson") || q.has("drill") || q.has("challenge") || TRAINING.has(q.get("mode"))) return "learn";
    if (q.get("mode") === "dictionary") return "library";
    return "practice";
  }
  const own = SECTION_PAGE.exec(p);
  if (own) return own[1] || own[2];
  if (p.startsWith("/practice/")) return "play";
  if (PRACTICE.test(p)) return "practice";
  if (LEARN.test(p)) return "learn";
  if (LIBRARY.test(p)) return "library";
  if (PLAY.test(p)) return "play";
  if (COMPETE.test(p)) return "compete";
  if (YOU.test(p)) return "you";
  return null;
}

/* The address a link names, as a path plus query, with no "#part". Two
   addresses are the same page when these match. */
export function pageKey(href, base) {
  try {
    const u = new URL(href, base || (typeof location !== "undefined" ? location.origin + "/" : "https://guerillatype.com/"));
    return u.pathname + u.search;
  } catch { return String(href || ""); }
}

/* Play (plans/competing.md, release 1): the address of a rated text of
   the kind this browser last typed rated, a medium quote before there is
   one. Signed out it is the same kind of text, unranked. pages/
   ranked-run.js writes the kind under PLAY_KEY when a ranked run that
   draws a new text each time is made; a board the site does not know
   is ignored by the practice page, so a stale kind does no harm. */
export const PLAY_KEY = "gt:play";
export const PLAY_UNRANKED = "/practice/?mode=quote&quote=medium";
export function playAddress(signedIn) {
  if (!signedIn) return PLAY_UNRANKED;
  let b = "";
  try { b = localStorage.getItem(PLAY_KEY) || ""; } catch { /* no storage */ }
  return `/practice/?ranked=${/^[a-z0-9-]{1,40}$/.test(b) ? b : "quote-medium"}`;
}
