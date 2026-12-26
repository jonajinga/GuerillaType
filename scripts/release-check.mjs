#!/usr/bin/env node
/* release-check: every gate, against this tree, as fast as the machine
 * allows. Run it before a merge to main.
 *
 *   npm run release-check                    the release run: both builds,
 *                                            every gate, check-upgrade last
 *   npm run release-check -- --changed       only the gates for files that
 *                                            differ from origin/main, plus a
 *                                            small core set (for iteration)
 *   npm run release-check -- --changed=HEAD~3   ...differ from another ref
 *
 * Options:
 *   --jobs=N        browser gates at once (default 6 on 4 cores; node-only
 *                   gates run beside them, two at a time)
 *   --only=a,b      just these gates (builds and servers as needed)
 *   --skip=a,b      leave these out (reported as skipped)
 *   --shard=2/3     the second of three shares of the gates chosen, dealt
 *                   out by how long each takes, so three machines can take
 *                   one share each (.github/workflows/checks.yml)
 *   --no-build      use the _site and accounts build already on disk
 *   --no-upgrade    leave out check-upgrade (never in a release run)
 *   --ports=A-B     the ports it may use (default 8800-8819, or the
 *                   RELEASE_CHECK_PORTS environment variable)
 *   --list          print the gates this run would take, and why, and
 *                   whether it draws the link-preview cards, and stop
 *
 * What one release run does, and why it is faster than the old script:
 *
 *  1. Two builds at once. _site is the normal build WITH every link-preview
 *     card, drawn through a card cache (OG_CACHE=.cache/og-cards, see
 *     scripts/gen-og-images.mjs), so only cards whose inputs changed are
 *     drawn. Both builds look pages up in a minifier cache
 *     (HTML_MIN_CACHE=.cache/html-min, scripts/lib/html-min-cache.mjs):
 *     minifying was three quarters of a build, and an unchanged page
 *     comes out the same bytes. The accounts-on build (GT_ACCOUNTS=1) is built in a copy of
 *     the tree under .cache/release-check/accounts, so both builds sit on
 *     disk together and both sets of gates run side by side. Before, there
 *     were six builds: one without cards, four accounts-on builds (one per
 *     worker port) and one with every card drawn from nothing.
 *  2. One accounts-on build serves every account gate. Each of them starts
 *     its own local Worker on the port the build names, so they run one
 *     after another, in one lane, beside the other gates.
 *  3. Every gate gets its own free port in PORT (gates that serve _site
 *     themselves read it), so none collides with another gate or another
 *     checkout's server.
 *  4. Longest first, from the timings of the last run on this machine
 *     (.cache/release-check/timings.json), or else from the seconds each
 *     gate took in the old release run (scripts/lib/gate-timings.json), so
 *     the run is not left waiting on one slow gate at the end. The account
 *     gates that start the Worker share one lane; the rest run side by side.
 *  5. A gate that fails is run once more, alone, after the rest.
 *     If it passes then it is reported as flaky, apart from real failures,
 *     with both logs kept. A gate that fails twice fails the run.
 *     A gate that times things may end with 75: nothing failed, and the
 *     machine was too slow to judge some of it (scripts/lib/yardstick.mjs).
 *     It is run again too. If the second run cannot judge it either, it is
 *     listed at the end as owed, never as passed, and the run ends with 75.
 *  6. check-typing-perf then runs alone (it times keystrokes), and
 *     check-upgrade runs last, alone, against the live site. Both required.
 *
 * Gates not run here: lighthouse (fetches Lighthouse with npx and measures
 * page speed, so it is run on its own: npm run lighthouse). Gates that need
 * the open internet (look: the optional fonts from fonts.bunny.net) are
 * run when Chromium can reach that host and otherwise reported as skipped,
 * with the reason, never as passed.
 *
 * Logs: .cache/release-check/logs/<gate>.log (and <gate>.retry.log), and a
 * summary in .cache/release-check/summary.json. */
import { spawn, spawnSync, execFileSync } from "node:child_process";
import { codeOf, outcome, telling } from "./lib/gate-outcome.mjs";
import { OWED } from "./lib/yardstick.mjs";
import {
  existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync, statSync,
  copyFileSync, utimesSync, lstatSync, symlinkSync, realpathSync, linkSync, statfsSync,
} from "node:fs";
import { join, resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:net";
import { get as httpGet } from "node:http";
import { availableParallelism } from "node:os";
import { createPicker, gatesOfPackage } from "./lib/pick-gates.mjs";
import { syncTree, linkModules as linkMirrorModules } from "./lib/tree-mirror.mjs";
import { TEST_API_ORIGIN_OFF, testApiOriginOn, testBuildEnv } from "./lib/test-identity.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const STATE = join(ROOT, ".cache", "release-check");
const LOGS = join(STATE, "logs");
const MIRROR = join(STATE, "accounts");
const TIMINGS = join(STATE, "timings.json");
const SEED_TIMINGS = join(ROOT, "scripts", "lib", "gate-timings.json");
const PIDS = join(STATE, "servers.pid");
const T0 = Date.now();

/* ── options ──────────────────────────────────────────────────────── */
const args = process.argv.slice(2);
const opt = (name) => {
  const a = args.find((x) => x === `--${name}` || x.startsWith(`--${name}=`));
  if (!a) return undefined;
  return a.includes("=") ? a.slice(a.indexOf("=") + 1) : true;
};
for (const a of args) {
  if (!/^--(changed|jobs|only|skip|shard|no-build|no-upgrade|ports|list|help)(=.*)?$/.test(a)) {
    console.error(`release-check: unknown option ${a}. See the top of scripts/release-check.mjs.`);
    process.exit(2);
  }
}
if (opt("help")) {
  console.log(readFileSync(fileURLToPath(import.meta.url), "utf8").split("*/")[0]);
  process.exit(0);
}
const CHANGED = opt("changed");
const RELEASE = !CHANGED && !opt("only");
const CORES = availableParallelism();
const JOBS = Math.max(1, Number(opt("jobs")) || Math.max(2, Math.round(CORES * 1.5)));
const NODE_JOBS = 2;
const NO_BUILD = !!opt("no-build");
const list = (v) => (typeof v === "string" ? v.split(",").map((s) => s.trim()).filter(Boolean) : []);
const SKIP = new Set(list(opt("skip")));
const [PORT_LO, PORT_HI] = String(opt("ports") || process.env.RELEASE_CHECK_PORTS || "8800-8819").split("-").map(Number);
if (!(PORT_HI - PORT_LO >= 9)) { console.error("release-check: --ports needs a range of at least 10 ports, such as 8800-8819."); process.exit(2); }
const PORT_OFF = PORT_LO;          // python http.server for _site
const PORT_ON = PORT_LO + 1;       // python http.server for the accounts-on build
const PORT_API = PORT_LO + 2;      // the local Worker each account gate starts
const gatePorts = [];
for (let p = PORT_LO + 3; p <= PORT_HI; p++) gatePorts.push(p);

/* ── the gates ────────────────────────────────────────────────────── */
const ALL = readdirSync(join(ROOT, "scripts"))
  .map((f) => /^check-(.+)\.mjs$/.exec(f)?.[1]).filter(Boolean).sort();
const src = (g) => readFileSync(join(ROOT, "scripts", `check-${g}.mjs`), "utf8");
/* A gate kept in parts opens the browser in its part (results-card). */
const libOf = (g) => [...src(g).matchAll(/import\s*\(\s*["']\.\/([\w./-]+)["']/g)].map((m) => { try { return readFileSync(join(ROOT, "scripts", m[1]), "utf8"); } catch { return ""; } }).join("\n");
const usesBrowser = (g) => /playwright|gate-browser\.mjs/.test(src(g) + (/^await import\(/m.test(src(g)) ? libOf(g) : ""));

/* Accounts on only: each starts the Worker (wrangler dev) on PORT_API. */
const ACCOUNTS_ONLY = ["together-music", "sync-e2e", "account-card", "public-profile", "leaderboards", "social", "inbox", "group-race", "suggest-handicap", "rival", "family-lock", "one-button-signed", "rooms", "competition"];
/* Run against both builds, and with accounts on in the accounts lane, since
   that half starts the Worker on PORT_API too (release 41b's you-picture). */
/* And release 46's messages: the accounts-off half checks the form, the
   fallback and Messages against a stand-in; the accounts-on half starts
   the Worker with an owner and drives the desk. */
/* And release 47's board: the accounts-off half checks the page against
   a stand-in and the service unreachable; the accounts-on half starts
   the Worker with an owner and publishes from the desk. */
/* And release 48's votes: both halves drive a post's page against a
   stand-in service. */
/* And release 435's first-second: the accounts-off half holds the
   header, the bar, You, the myths and Pinned still; the accounts-on half
   also starts the Worker, signs in, and holds the boards, Ranked, Your
   cache and Your page still with the service answering late. */
/* And release 479's live duel: the accounts-off half holds that the build
   has no live code, link or sentence; the accounts-on half starts the
   Worker with live races on and drives two signed-in browsers. */
/* And mode-switch (December 22, 2026): both halves switch a test every way
   and type at once; the accounts-on half also starts the Worker, signs in,
   and does it with the account's settings on their way. */
const LANE_BOTH = ["you-picture", "messages", "board", "votes", "first-second", "live", "mode-switch"];
/* Run against both builds: their sentences differ with accounts on, or
   (bottom-bar, signin-button, nav-scroll, keyboard-paths) the header
   and the bar hold Compete with accounts on; calm keeps a ceiling for
   each build (plans/quiet.md), anchors a list of ids for each, and
   settings-copy reads each build's Settings page against the words;
   changelog lists the entries about accounts only in the build with
   them (release 42); typical-typist, not-alone and missed-words hold
   that the ghost, the card's line, and the drill and the word of the
   day are there only with accounts, answering for the service
   themselves (releases 51 to 53); daily-result draws the Daily's
   picture in each, and holds that the build without accounts has no
   Daily to draw it on (release 56); roadmap reads each build's copy
   and draws the groups from a stand-in service (release 49);
   similar-posts reads each build's contact page and the index of the
   board's copy it carries (release 50); most-improved holds that the
   build without accounts has no page, row or word of it, and drives
   the page with accounts against a stand-in service (release 54);
   ghost-crowd types the daily text in each, against a stand-in daily
   board with accounts and with no crowd without them (release 59);
   people-like-you holds that the report is only in the build with
   accounts, and draws it there from a stand-in service (release 61);
   shared-achievements holds that the build without accounts has no
   Together section or word of it, and draws the section and the
   inbox's notice with accounts against a stand-in service (release
   62);
   leagues holds that the build without accounts has no page, row or
   word of them, and drives the page with accounts against a stand-in
   service (release 55);
   typing-hour holds that the build without accounts has no page, row
   or word of the weekly hour, and drives the page, the Compete row and
   the hour's runs with accounts against a stand-in service (release 63);
   site-book holds that the build without accounts has no page, row or
   record of the site's book, and drives the page and a run of the book
   with accounts against a stand-in service (release 64);
   teams holds that the build without accounts has no page, row or word
   of it, and drives the page and Compete's row with accounts against a
   stand-in service (release 65);
   reading-schedules holds that the build without accounts has no
   Reading together page or word of it, and drives the page with
   accounts against a stand-in service (release 66);
   group-vs-group holds that the build without accounts has no page or
   word of the group league, and drives the page and Groups' row with
   accounts against a stand-in service (release 67);
   brackets holds that the build without accounts has no page or word
   of a bracket or a relay, and drives both pages, Groups' rows and the
   inbox's notices with accounts against a stand-in service
   (release 68);
   shared-boss holds that the build without accounts has no boss page
   and no Groups, and drives a group's boss and Groups' Boss row with
   accounts against a stand-in service (release 69);
   ticker holds that the build without accounts has no line and sends
   nothing, and draws the line with accounts from a stand-in service
   (release 72);
   progress-link holds that a build without accounts has no page, row
   or word of a progress link, and makes, reads, updates and withdraws
   one with accounts against a stand-in service (release 73);
   popular-passages holds that a build without accounts has no switch
   or section and sends nothing, and shows a book's three passages and
   sends a highlight's numbers once with accounts against a stand-in
   service (release 74);
   classes holds that a build without accounts has no page, row or word
   of a class or the age question, and drives the age question, making a
   class, a pupil joining with no account, the teacher's view, the work
   and the card on Practice with accounts against a stand-in service
   (release 75);
   families holds that a build without accounts has no page, row or
   word of a family, and drives making a family, the maker's view, a
   child joining with no account and a member with one, and the card on
   Practice with accounts against a stand-in service (release 70);
   desk holds that no page but /desk/ holds a word of the desk in either
   build, drives the desk designed again (three columns, one Save, the
   archive, Take it down's typed word, chips on one line at 390 px)
   against a stand-in service in each, and with accounts the Desk row
   under You for the owner alone (release 77);
   push holds that a build without accounts has no offer, no Settings
   rows, no handler in the service worker and no word of notifications,
   and drives the inbox's offer, Not now, Settings' rows and the iPhone
   steps with accounts against a stand-in service (release 78);
   leaderboards-hub holds that a build without accounts has no page,
   and drives the hub with accounts against a stand-in service: every
   board in its group with its leader, count and your place, rows that
   do not move when the figures arrive, the language, an older service
   that does not know the hub, and a press to a board with All
   leaderboards as its first link (release 81);
   dialogue holds Dialogue mode's passages to their rules (books of
   fiction and stories only, the edition's own words, their source, the
   lengths, no headings or footnote marks, no duplicates), and runs the
   mode in each build: it runs, credits and links its work, Next brings
   another, nothing shifts, and the menu's row is there (release 82);
   dialogue-finder (node) holds the finder of every exchange to its
   hand-marked sample (a precision of 99% for each rule), every stored
   location to real paragraphs, the fair pick, and the ids of release
   82 (release 266);
   dialogue-page holds the dialogue page's list to the finder's works and
   their counts, the opening sentence whole, the menus' Dialogue and Back
   to dialogue, and in each build opens a work, its exchanges in order,
   Show more, Type and the way back, Chapters and All works (release 267);
   add-friend holds that a build without accounts has no page with Add
   friend and no word of a friend request, and with accounts drives the
   button against a stand-in service on a profile, a leaderboard row's
   sheet, the inbox, Friends and Groups: one press sends one request,
   and Request sent, Friends and nothing for someone blocked (release
   83);
   header-keys holds the header's buttons as keys when touched: quiet at
   rest, up under the pointer or the focus, down from the press, with
   nothing moved round them;
   start-key holds the button that starts typing as the one key always up,
   and the results card's other actions, choices side by side, the mode
   bar's, and a run's tools as keys when touched;
   quiet-header holds the quieter test header at 320, 390 and 1440 px:
   the phone's full label, Restart only once typing begins, no More,
   the header and the bar fading on a computer with the run's own line
   left, what brings them back, sound in reach, the short label under
   360 px, and no layout shift; in each build, since Suggest to a friend
   is on the card with accounts and nowhere without (release 80);
   qualifying-runs holds the rule that offers a main-page test to the
   ranked board whose setup it has exactly against every board, and
   drives with accounts against a stand-in service a qualifying 15-second
   test (the ticket's text, Submit, the submission), a slow ticket's
   ordinary run, and nothing signed out; with accounts off it holds that
   neither the guide nor What's new says a word of it (release 87);
   time-skill-boards holds the rules of Time typed and Skill against the
   site's own numbers, and with accounts drives the hub's two rows and
   both boards (Filters, your own line, an older service) against a
   stand-in service; with accounts off it holds that no page, guide or
   What's new says a word of them (release 88); dictionary holds the
   import of Webster's dictionary of 1913 to its source and its rules
   (every entry's shape, the lengths, no pronunciation mark, no word the
   filter or the skip list holds back, the word lists' tiers), and runs
   Dictionary mode in each build: it runs, credits the dictionary, Next
   word, today's word, a missed word comes back, and the new word lists
   load in a test (release 90); friend-invites holds the codes' rules,
   the account service's routes and tables, the /f/ page and People's
   four groups, and that /f/ is built only with accounts (release 96);
   open-duels holds a best of three's rules, the account service's ghost,
   preview and rematch routes and migration 0058, the /d/ link preview,
   and, with accounts against a stand-in service, the maker's run as a
   second cursor; and that a build without accounts says none of it;
   daily-duel holds the duel of the day (release 418): the account
   service's choice and its rules, the row on Duels, the run against the
   opponent's log with a stand-in service, and, without accounts, that no
   page names it or its switch;
   live (a lane gate since release 479, in LANE_BOTH above) holds live
   races: the race room's wiring in the account service, B12's message
   types, B11's numbers, that no page's first load holds live code, and
   with accounts, two signed-in browsers against wrangler dev;
   live-2 is the second half of that gate's races (what is raced against
   recordings), split off on December 26, 2026, when the
   one gate took over half an hour. It runs beside live and beside
   anything else. Without accounts it has nothing to drive and says so. */
/* child-start is first here since December 26, 2026: its checks of a child's page and of what a child may read run only with accounts, and most children come to that build. */
const BOTH_BUILDS = ["child-start", "play", "touch-keyboard", "child-settings", "boot-recovery", "keyboard-one-for-one", "page-marks", "small-details", "share-page", "race-first-frame", "pd-year", "texts-remove", "texts-organize", "text-edit", "text-edit-chapter", "text-send", "text-rtl", "text-share", "scan-read", "text-ways", "text-kinds", "early-paint", "first-load", "coach", "equal-height", "ribbons", "workbench", "keyboard-morph", "key-jobs", "layout-bridge", "free-board", "own-layout", "keyboard-wear", "keyboard-real", "keyboard-together", "keyboard-tune", "any-hand", "panels", "page-meta", "seo", "agent-search", "markdown", "agent-discovery", "indexnow", "llms", "ranks", "missions", "depot", "books", "book-speed", "library-speed", "poems", "service", "layouts", "picture-menu", "search", "site-totals", "text-page", "typing-golf", "service-mark", "menu-subtext", "menu-coverage", "share-copy", "xp-levels", "online",
  "bottom-bar", "footer", "header-keys", "start-key", "signin-button", "nav-scroll", "custom-lengths", "zen-bests", "keyboard-paths", "calm", "one-button", "words", "welcome", "no-cut", "targets", "anchors", "settings-copy", "settings-pages", "results-settings", "results-verdict", "results-faults", "results-details", "results-modes", "results-layout", "results-ranked", "changelog", "pinned",
  "shop-previews", "typical-typist", "not-alone", "missed-words", "daily-result", "roadmap", "similar-posts", "most-improved", "ghost-crowd", "people-like-you", "shared-achievements", "leagues", "rating", "speaks", "typing-hour", "site-book", "teams", "reading-schedules", "group-vs-group", "brackets", "shared-boss", "fixed-votes", "ticker", "progress-link", "popular-passages", "classes", "families", "class-lesson", "picture-story", "story-keys", "courses", "your-groups", "desk", "push", "leaderboards-hub", "dialogue", "dialogue-page", "add-friend", "quiet-header", "qualifying-runs", "time-skill-boards", "dictionary", "dictionary-page", "friend-invites", "account-invite", "announcements", "open-duels", "daily-duel",
  /* The second half of the live gate (see `live` below): no lane gate, since it serves the site itself and starts a service of its own on free ports. */
  "live-2",
  /* Giving (plans/support.md): off, nothing of it is in the build; on, in a
     copy it builds itself, every place and rule. */
  "support",
  /* The reading data's one base (lib/data-origin.js): each build names it
     on every page and holds its version to its own data files. */
  "r2-data",
  /* The information buttons of the pages only the build with accounts has
     (/race/, the leaderboards), and the guide's sections for them. */
  "info-sheets",
  /* The tour has steps only with accounts (release 120). */
  "tour",
  /* Ask the guide (plans/live-help.md, L1): the button, the panel and
     the index with accounts, and none of it without. */
  "guide",
  /* The guide's pictures, charts, flow charts and tabs (plans/guide-wiki.md):
     a picture shows the page of the build it was made from, so each build
     compares its own fingerprints. */
  "guide-media",
  /* Which of the site's features an article of the guide covers, from the
     source (plans/guide-wiki.md, 4.2): the keys differ by build. */
  "guide-coverage",
  /* The questions the guide must answer (4.3): the build with accounts holds
     the index; the other build says so and passes. */
  "guide-questions",
  /* The results card holds still when late answers come (state F of
     practice-shift): the answers come only with accounts. */
  "practice-shift",
  /* The Library's front (phase 5 of the Apple way): its parts are the
     menu's Library links, which differ by build. */
  "library-shelves",
  /* The endless show of Fireworks, whose Stats and guide differ by build. */
  "fireworks-endless",
  /* Skyline Guard (release 127) is checked in both builds, as asked. */
  "skyline-guard",
  /* The record, Typing Race's ghost: a race against a stand-in service with
     accounts, and nothing of it without them. */
  "race-record",
  /* Ciphers (plans/guerrilla-theme.md, item 9), in both builds, as asked. */
  "ciphers",
  /* All Hands (plans/crew-game.md), in both builds, as asked. */
  "crew",
  /* Boss raid and Tug of War's page, and Star by Star's board, are only in
     the build with accounts; the other half holds the rules. */
  "together", "star-by-star",
  /* The single games in one build, and the two played together in the other. */
  "games-sharp",
  /* Typing Golf (plans/games.md, G9): the game in both builds, and the
     camp's card only with accounts, against a stand-in service. */
  "typing-golf",
  /* A slip is put right the same way in every game; the two played
     together only with accounts. */
  "game-typing",
  /* The Trading Post (plans/guerrilla-theme.md), as teams and open
     duels are: with accounts against a stand-in service, and without
     them that nothing of it is built or said. */
  "trading-post",
  /* The Wishlist: in both builds, with a service to answer in one. */
  "wishlist",
  /* Gifts: with accounts against a stand-in service, and none without. */
  "gifts",
  /* The gift exchange: the same. */
  "exchange",
  /* Country flags (release flags): the flag beside a codename and its
     switch are built only with accounts, the flags on sale in both. */
  "flags",
  /* Camps (plans/guerrilla-theme.md, item 7): with accounts the page
     against a stand-in service, and without them nothing of it. */
  "camps",
  /* The quiz modes and Word chain (release quizzes): every page is in
     both builds, and Word chain's board only in the one with accounts. */
  "quizzes",
  /* Word ladder and Recipes (release 263): the mode in both builds, the
     ladder's board only with accounts. */
  "ladders", "recipes",
  /* The race chart (plans/race-results.md, RR4): drawn from a made-up race. */
  "race-chart",
  /* The chart of a run, its Show list, and its table. */
  "chart",
  /* A note on a run: private, and the privacy page says so in both builds. */
  "run-note",
  /* Endless runs (plans/boards.md, "Endless runs"): the page in both
     builds, its boards only with accounts. */
  "sequences",
  /* A book's page and an author's, the Apple way (plans/apple-sitewide.md,
     phase 1): every sentence on them must be true in both builds. */
  "book-page",
  /* The Apple way on every page (plans/apple-sitewide.md, "Every page"):
     the build with accounts has pages of its own to hold to the parts. */
  "apple",
  /* Your typing on a work's page and By work in Stats (the owner, 23
     November 2026): the totals travel by sync, so both builds. */
  "book-stats",
  /* One insignia for each person (release 252): You's head, Stats and
     the Ranks page in both builds, the account places with accounts. */
  "one-insignia",
  /* The Ranked runs page's cards (release 235): with accounts the page
     against a stand-in service, and without them no page. */
  "ranked-cards",
  /* A picture's gear never covers words (release 220): the picture menu,
     the results card's who typed it and a public profile only with
     accounts. */
  "gear-room",
  /* The numbers of progress, rewards and competition add up (release
     243): its Ranks page half reads a page built in both. */
  "progress-math",
  /* Wide windows (release 237): the column, the header, the
     announcement and the bar of Stats and Settings over a page share
     one pair of edges; with accounts it adds the pages only that build
     has. */
  "wide-alignment",
  /* Every thing quarters can hold, drawn, in its place and moving
     (release 240): the page and its stand-in service differ by build. */
  "quarters-items",
  /* The arithmetic of Stats (release 242): the page it reads is built
     in both, with People like you only in the one with accounts. */
  "stats-math",
  /* Every chart of Stats reached by keyboard and read as text (release
     255): the page is built in both. */
  "stats-a11y",
  /* The stats additions and the new measures (release 256): the card and
     Stats in both builds, as asked. */
  "stats-additions",
  /* Drills from your own mistakes (release 260): Stats' two offers and
     the results card's, in both builds. */
  "confusions",
  /* The 1911 encyclopedia (release 264): its page, the reader and the
     typing of it are built in both, and the menu that leads to it
     differs by build. */
  "encyclopedia",
  /* Where the test bar's controls sit (release 281): two clusters on every
     page and mode, a long text with no Mode button, in both builds. */
  "bar-layout",
  /* Nothing moves while a main page loads (release 285): the page of
     You is checked only in the build with accounts. */
  "cls",
  /* The Shop's portraits (plans/shop-items.md): the cards that show them
     are drawn in both builds, and the Trading Post only with accounts. */
  "shop-art",
  /* The Motion switch (release 431): the switch in Settings, its note
     and the quiet it brings differ with accounts on (the picture menu). */
  "motion"];
/* keystroke and frame timings: nothing else running (games-frames: the games at a slowed processor; fireworks: its scene has 4 ms; crew times a scripted typist; quarters-perf slows the CPU four times and times the picture's draw) */
const ALONE = ["typing-perf", "quarters-perf", "games-frames", "games-sharp", "game-music", "game-music-keys", "fireworks", "race-road", "golf-links", "boss", "sky-stage", "footer", "crew", "first-load", "welcome", "touch-keyboard", "together", "child-start"];
const LAST = "upgrade";
const NOT_RUN = {
  "crew-flash": "not part of this run: it counts flashes in sixteen cases in two themes and takes about an hour; run `npm run crew-flash` on its own after a change to the game's drawing",
  lighthouse: "not part of this run: it fetches Lighthouse with npx and times pages; run `npm run lighthouse` on its own",
};
const NETWORK = {
  look: { url: "https://fonts.bunny.net/css?family=inter:400", host: "fonts.bunny.net", why: "it loads the optional typing fonts" },
};
/* The core set a --changed run always adds: the course and its keys
   (release 247), the screen reader
   tour, the menus, the results card, the copy rules, and calm (the whole
   site held to its ceilings: plans/quiet.md). */
const CORE = ["course", "lesson-keys", "screen-reader", "menu-coverage", "results-card", "results-card-screens", "results-card-layout", "results-card-best", "results-card-whole", "results-card-back", "voice", "calm"];

/* ── choosing gates for --changed ─────────────────────────────────── */
const git = (...a) => spawnSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });
function changedFiles(ref) {
  const base = git("merge-base", ref, "HEAD");
  if (base.status !== 0) { console.error(`release-check: git does not know ${ref}.`); process.exit(2); }
  const out = new Set();
  for (const r of [
    git("diff", "--name-only", base.stdout.trim()),
    git("ls-files", "--others", "--exclude-standard"),
  ]) for (const l of r.stdout.split("\n")) if (l.trim()) out.add(l.trim());
  return [...out];
}

/* `at` reads a file as it was where the branch left the other ref. */
function gatesFor(files, at = () => "") {
  const picked = new Set(CORE);
  const why = new Map();
  const add = (g, reason) => { if (ALL.includes(g)) { picked.add(g); if (!why.has(g)) why.set(g, reason); } };
  const picker = createPicker(ROOT);
  for (const f of files) {
    let m;
    if ((m = /^scripts\/check-(.+)\.mjs$/.exec(f))) { add(m[1], f); for (const [g, reason] of picker.forFile(f)) add(g, `${f}: ${reason}`); continue; }
    /* calm's pages, measure and ceilings are calm's alone (a ceilings
       file named settings.json is not every gate that names settings). */
    if (/^scripts\/lib\/calm\//.test(f)) { add("calm", f); continue; }
    /* Whole-site inputs: every gate. */
    if (f === "package.json") {
      /* Only its commands changed: the gates they run. */
      let mine = null;
      try { mine = gatesOfPackage(JSON.parse(at(f)), JSON.parse(readFileSync(join(ROOT, f), "utf8"))); } catch { /* no older copy to compare: every gate, below */ }
      if (mine) { for (const g of mine) add(g, f); continue; }
    }
    if (/^(eleventy\.config\.js|package(-lock)?\.json|src\/_includes\/layouts\/|src\/_data\/site\.js|scripts\/lib\/gate-browser\.mjs)/.test(f)) {
      for (const g of ALL) add(g, f);
      continue;
    }
    if (/^(workers\/|functions\/)/.test(f)) for (const g of [...ACCOUNTS_ONLY, ...LANE_BOTH, ...BOTH_BUILDS, "short-links", "auth-session"]) add(g, f);
    if (/^(lib\/og\/|scripts\/gen-og|scripts\/lib\/og-|src\/assets\/fonts\/og\/)/.test(f)) {
      for (const g of ALL.filter((x) => /^og-|^share-|stats-share|item-pages|short-links/.test(x))) add(g, f);
    }
    /* What comes from others, and its notices (check-licenses). */
    if (/^(src\/assets\/vendor\/|src\/data\/words\/|src\/data\/quiz\/|lib\/wordlist-registry\.js|src\/assets\/js\/engine\/(sounds|bg-catalog|bg-running|bg-hosted|backgrounds|space-backgrounds)\.js|workers\/api\/package-lock\.json|THIRD-PARTY-NOTICES\.md|LICENSES\.md)/.test(f)) add("licenses", f);
    if (/^(src\/data\/|src\/_data\/|src\/assets\/js\/engine\/wordfilter)/.test(f)) {
      for (const g of ["word-filter", "word-lists", "quotes", "idioms", "poetry", "poems", "parables", "book-chapters", "typeable-census", "og-images"]) add(g, f);
    }
    /* The Shop's portraits: their drawings and their generated copies. */
    if (/^(art\/shop\/|src\/assets\/js\/shop-art\/|scripts\/shop-art\.mjs$|scripts\/lib\/shop-art-)/.test(f)) add("shop-art", f);
    if (/^(src\/assets\/support\/|src\/support[^/]*\.njk$|src\/_data\/support\.js$|src\/_includes\/partials\/support-banner\.njk$|scripts\/lib\/tree-mirror\.mjs$)/.test(f)) add("support", f);
    if (/^(scripts\/lib\/guide\/|scripts\/guide-shots\.mjs|src\/assets\/guide\/|src\/assets\/css\/partials\/pages\/guide-(?:media|wiki)\.css|src\/assets\/js\/guide-(?:tabs|find)\.js|src\/guide-[a-z-]+-data\.njk|src\/_includes\/partials\/guide\/|src\/guide(?:-[a-z-]+)?\.(?:md|11tydata\.js)|src\/_data\/guideWiki\.js)/.test(f)) for (const g of ["guide-media", "guide-coverage", "guide-questions"]) add(g, f);
    if (/^(scripts\/lib\/guide-index\.mjs|scripts\/guide-index\.mjs|src\/assets\/js\/help\/terms\.js|src\/_data\/searchSynonyms\.js)/.test(f)) add("guide-questions", f);
    /* The front page's table of old addresses, the ids it holds, and the sheets' addresses. */
    if (/^(src\/guide(?:-front)?\.md|src\/_data\/guideWiki\.js|scripts\/lib\/(?:guide\/addresses|guide-sheets)\.mjs|src\/guide-(?:find|articles)-data\.njk|src\/assets\/js\/guide-find\.js)/.test(f)) for (const g of ["anchors", "info-sheets", "guide", "tour"]) add(g, f);
    if (/\.(njk|md|html)$/.test(f) || /^src\/.*copy/.test(f)) add("voice", f);
    /* Every script and stylesheet must minify (release-check gate "minify"). */
    if (/^(scripts\/minify-js\.mjs|src\/assets\/(js|css)\/)/.test(f)) add("minify", f);
    /* What is new for visitors: its own gate and the voice (above). */
    if (/^(src\/changelog\/|CHANGELOG\.md$)/.test(f)) add("changelog", f);
    /* Everything else: the gates that open the page the file builds, or
       name the file by its path (scripts/lib/pick-gates.mjs). */
    for (const [g, reason] of picker.forFile(f)) add(g, `${f}: ${reason}`);
  }
  return { picked, why };
}

/* ── small helpers ────────────────────────────────────────────────── */
const secs = (ms) => Math.round(ms / 1000);
const clock = (ms) => { const s = secs(ms); return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`; };
const stamp = (msg) => console.log(`[${clock(Date.now() - T0)}] ${msg}`);
const children = new Set();

function portFree(port) {
  return new Promise((ok) => {
    const s = createServer();
    s.once("error", () => ok(false));
    s.listen(port, "127.0.0.1", () => s.close(() => ok(true)));
  });
}

function run(cmd, argv, { cwd = ROOT, env = {}, log } = {}) {
  return new Promise((done) => {
    const child = spawn(cmd, argv, { cwd, env: { ...process.env, ...env }, detached: true });
    children.add(child);
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("close", (code) => {
      children.delete(child);
      if (log) writeFileSync(log, out);
      done({ code, out });
    });
  });
}

function killTree(child) {
  try { process.kill(-child.pid, "SIGKILL"); } catch { try { child.kill("SIGKILL"); } catch {} }
}

/* Servers started by an earlier run that died without cleaning up: stop
   them only if the pid still runs the very command this script started. */
function stopOldServers() {
  if (!existsSync(PIDS)) return;
  for (const line of readFileSync(PIDS, "utf8").split("\n")) {
    const [pid, ...cmd] = line.split(" ");
    if (!pid) continue;
    try {
      const now = readFileSync(`/proc/${pid}/cmdline`, "utf8").split("\0").join(" ").trim();
      if (now === cmd.join(" ").trim()) process.kill(Number(pid), "SIGTERM");
    } catch { /* gone, or not Linux */ }
  }
  rmSync(PIDS, { force: true });
}

/* node:http, not fetch: an unread fetch body on a socket the server then
   closes trips an assertion inside Node 22's fetch and kills the process. */
function answers(port) {
  return new Promise((ok) => {
    const req = httpGet({ host: "127.0.0.1", port, path: "/", timeout: 2000 }, (res) => { res.resume(); ok(res.statusCode === 200); });
    req.on("error", () => ok(false));
    req.on("timeout", () => { req.destroy(); ok(false); });
  });
}

const servers = [];
async function serve(dir, port) {
  if (!(await portFree(port))) {
    throw new Error(`port ${port} is taken. Free it, or pick other ports with --ports=A-B.`);
  }
  const argv = ["-m", "http.server", String(port), "-d", dir, "--bind", "127.0.0.1"];
  const child = spawn("python3", argv, { stdio: "ignore", detached: true });
  servers.push(child);
  writeFileSync(PIDS, servers.map((s) => `${s.pid} ${s.spawnargs.join(" ")}`).join("\n") + "\n");
  for (let i = 0; i < 100; i++) {
    if (await answers(port)) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`the server for ${dir} did not come up on ${port}`);
}

function cleanup() {
  for (const c of children) killTree(c);
  children.clear();
  for (const s of servers.splice(0)) { try { process.kill(-s.pid, "SIGTERM"); } catch {} }
  rmSync(PIDS, { force: true });
  try { if (readFileSync(join(STATE, "lock"), "utf8") === String(process.pid)) rmSync(join(STATE, "lock"), { force: true }); } catch {}
}

/* ── the accounts-on copy of the tree ─────────────────────────────── */
/* A copy (the books hard-linked, see below; the rest copied, since a
   build writes in its own tree, src/data/custom-sample.json included), kept
   between runs and brought up to date by size and time, so a second run
   copies only what changed. Times are kept, because share-copy compares
   the build's time with its sources'. */
const linkModules = (rel) => linkMirrorModules(MIRROR, rel);

/* ── builds ───────────────────────────────────────────────────────── */
async function build(cwd, env, label) {
  const t = Date.now();
  rmSync(join(cwd, "_site"), { recursive: true, force: true });
  const r = await run("npm", ["run", "build"], { cwd, env, log: join(LOGS, `build-${label}.log`) });
  const og = (r.out.match(/\[og\] \d+ rendered[^\n]*/) || [""])[0];
  stamp(`build ${label}: ${r.code === 0 ? "done" : "FAILED"} in ${clock(Date.now() - t)}${og ? `  ${og.replace(/\s+\(.*$/, "")}` : ""}`);
  /* The build itself never fails over the cards (a deploy without them
     beats no deploy), but a release check does. */
  const cards = /\[11ty:og\] card generator (exited|failed)[^\n]*/.exec(r.out);
  if (r.code !== 0 || cards) {
    throw new Error(`the ${label} build failed${cards ? ` (${cards[0]})` : ""}; see ${relative(ROOT, join(LOGS, `build-${label}.log`))}`);
  }
}

/* ── running one gate ─────────────────────────────────────────────── */
function tallyOf(out) {
  const lines = out.split(/\r?\n/);
  const tally = lines.filter((l) => /\d+ passed, \d+ failed|^ℹ (pass|fail) /.test(l)).join(" | ");
  const fails = lines.filter((l) => /^\s*(FAIL|not ok|✖)/.test(l) || /^\w*Error\b/.test(l)).slice(0, 6).map((l) => l.trim().slice(0, 200));
  const owes = lines.filter((l) => /^\s*NOT JUDGED/.test(l)).map((l) => l.trim().slice(0, 300));
  return { tally, fails, owes };
}

/* How each outcome is marked, a line a gate. */
const WORD = { passed: "ok  ", late: "ok  ", flaky: "ok? ", owed: "OWED", failed: "FAIL" };

async function runGate(g, { cwd = ROOT, env = {}, suffix = "" } = {}) {
  const port = gatePorts.shift();
  const t = Date.now();
  const log = join(LOGS, `${g}${suffix}.log`);
  const child = spawn(process.execPath, [join("scripts", `check-${g}.mjs`)], {
    cwd, env: { ...process.env, ...env, PORT: String(port) }, detached: true,
  });
  children.add(child);
  let out = "";
  child.stdout.on("data", (d) => (out += d));
  child.stderr.on("data", (d) => (out += d));
  /* 15 minutes a gate; quarters gets 20. Its sections M and M2 (the outsides, a page each) run four pages at a time since December 10,
     2026: alone it takes about 700 s, where it took 1,085 s one page at a time (it timed out twice at 1,200 s on a loaded machine). */
  /* results-card, which ran an hour's allowance until December 22, 2026,
     is six gates now, and each fits the 15 minutes. */
  /* guide-media visits every guide article at two widths since the guide became a wiki (release 506): about 17 minutes alone. */
  /* shop-previews opens about 2,350 Shop sheets in four views at once (release 531): 735 s alone without accounts, under 25 minutes with. */
  /* results-card-whole types whole long facts key by key, and had passed every part it reached when it was stopped at 15 minutes
     (December 22, 2026). games, which grew past 15 beside other gates, is four gates since then, each under five side by side. */
  /* cursor-fit (every shape in 100 fonts) and combinations (every display option at six widths) had failed nothing when they were
     stopped at 15 minutes beside two other gates (December 23, 2026); the day before they had passed in 894 and 744 s. */
  /* poems opens a dozen pages and reads the 24,000 poems' files: under a minute alone, so 15 is ample. */
  /* sync-e2e takes 770 to 870 seconds on a quiet machine; beside other gates it was stopped at 15 minutes with nothing failed
     (December 24, 2026). */
  /* fireworks-flash draws each frame of eleven shows, however long that takes: nine were stopped at 15 minutes beside other gates
     and passed alone (December 25, 2026). */
  /* live was one gate of 560 checks and took over half an hour alone; since December 26, 2026 it is live and live-2, which took 504 and 640 seconds beside each other and a third gate. */
  const LONG = { "sync-e2e": 25, "fireworks-flash": 30, "results-card-whole": 25, "cursor-fit": 25, combinations: 25, quarters: 20, "guide-media": 25, "shop-previews": 25, welcome: 30, live: 20, "live-2": 20 };
  const mins = LONG[g] || 15;
  const timer = setTimeout(() => { out += `\n[release-check] stopped after ${mins} minutes\n`; killTree(child); }, mins * 60 * 1000);
  const code = await new Promise((r) => child.on("close", (c) => r(c)));
  clearTimeout(timer);
  children.delete(child);
  /* A gate that exits leaves Chromium's helpers behind only if it was
     killed; take the group either way, then give the port back. */
  try { process.kill(-child.pid, "SIGKILL"); } catch {}
  gatePorts.push(port);
  writeFileSync(log, out);
  const { tally, fails, owes } = tallyOf(out);
  return { gate: g, code, ms: Date.now() - t, tally, fails, owes, log: relative(ROOT, log) };
}

/* ── main ─────────────────────────────────────────────────────────── */

let selected;
let reasons = new Map();
if (CHANGED) {
  const ref = CHANGED === true ? "origin/main" : CHANGED;
  const files = changedFiles(ref);
  const { picked, why } = gatesFor(files, (f) => git("show", `${git("merge-base", ref, "HEAD").stdout.trim()}:${f}`).stdout);
  selected = [...picked];
  reasons = why;
  stamp(`--changed: ${files.length} files differ from ${ref}; ${selected.length} gates chosen`);
} else if (opt("only")) {
  selected = list(opt("only"));
  for (const g of selected) if (!ALL.includes(g)) { console.error(`release-check: no gate named ${g}.`); process.exit(2); }
} else {
  selected = [...ALL];
}
/* --shard: longest first, each to the share with the least so far, so the
   shares end close together. The same gates give the same shares on every
   machine, and together the shares are the whole. */
if (opt("shard")) {
  const m = /^([1-9]\d*)\/([1-9]\d*)$/.exec(String(opt("shard")));
  if (!m || Number(m[1]) > Number(m[2])) { console.error("release-check: --shard is a share of the gates, such as 2/3."); process.exit(2); }
  let took = {};
  try { took = JSON.parse(readFileSync(SEED_TIMINGS, "utf8")); } catch { /* no timings: twenty seconds each */ }
  const shares = Array.from({ length: Number(m[2]) }, () => ({ s: 0, gates: [] }));
  for (const g of [...selected].sort((a, b) => (took[b] ?? 20) - (took[a] ?? 20) || (a < b ? -1 : 1))) {
    const least = shares.reduce((a, b) => (b.s < a.s ? b : a));
    least.gates.push(g);
    least.s += took[g] ?? 20;
  }
  selected = shares[Number(m[1]) - 1].gates;
  stamp(`--shard=${m[0]}: ${selected.length} of the gates chosen`);
}
const skipped = [];
for (const g of [...selected]) {
  let reason = null;
  if (SKIP.has(g)) reason = "left out with --skip";
  else if (NOT_RUN[g] && !opt("only")) reason = NOT_RUN[g];
  else if (g === LAST && (opt("no-upgrade") || (CHANGED && !opt("only")))) reason = CHANGED ? "not in a --changed run (the release run always has it)" : "left out with --no-upgrade";
  if (reason) { skipped.push({ gate: g, reason }); selected = selected.filter((x) => x !== g); }
}
/* The link-preview cards (38 since release 218) are drawn for the build without
   accounts only when a run needs them: always in the release run, and
   otherwise only when a chosen gate reads them, in its own file or in a
   scripts/lib module it imports. Drawing them took most of a chosen run
   in a fresh container, whose card cache is empty, for gates that never
   look at a card. Without them the build runs with OG_SKIP=1, which
   keeps any cards already in _site/og. Reading too wide only draws
   cards a run did not need; reading too narrow would fail a gate, so
   the test is a broad one. */
const CARD_WORDS = /_site\/og|\/og\/|og-cards|og:image|og-image|lib\/og/;
const readsCards = (g) => {
  const text = src(g);
  if (CARD_WORDS.test(text)) return true;
  for (const m of text.matchAll(/from\s+["']\.\/lib\/([\w./-]+)["']/g)) {
    try { if (CARD_WORDS.test(readFileSync(join(ROOT, "scripts", "lib", m[1]), "utf8"))) return true; } catch { /* not a file we can read */ }
  }
  return false;
};
const needCards = RELEASE || selected.some(readsCards);
if (opt("list")) {
  for (const g of selected) console.log(`${g.padEnd(26)} ${usesBrowser(g) ? "browser" : "node   "}  ${reasons.get(g) || (CORE.includes(g) && CHANGED ? "core set" : "")}`);
  for (const s of skipped) console.log(`${s.gate.padEnd(26)} skipped  ${s.reason}`);
  console.log(`link-preview cards: ${needCards ? "drawn" : "not drawn (no chosen gate reads them)"}`);
  process.exit(0);
}
if (RELEASE && skipped.some((s) => s.gate === LAST)) console.log("release-check: NOTE this run leaves out check-upgrade, so it is not a release run.");

const needOn = selected.some((g) => ACCOUNTS_ONLY.includes(g) || LANE_BOTH.includes(g) || BOTH_BUILDS.includes(g));
const needOff = selected.some((g) => !ACCOUNTS_ONLY.includes(g));

let seed = {};
try { seed = JSON.parse(readFileSync(SEED_TIMINGS, "utf8")); } catch {}
let last = {};
try { last = JSON.parse(readFileSync(TIMINGS, "utf8")); } catch {}
const est = (g) => last[g] ?? seed[g] ?? 20;

console.log(`release-check: ${RELEASE ? "release run" : CHANGED ? "changed-only run" : "chosen gates"}, ${selected.length} gates, ` +
  `${JOBS} browser gates at a time on ${CORES} cores, ports ${PORT_LO}-${PORT_HI}`);

/* A full disk makes a build drop files without failing, and the gates
   then fail for no reason in the code (7 November 2026). A run needs
   about 1.5 GB; refuse below 1 GB, warn below 3. */
try {
  const fs = statfsSync(ROOT);
  const free = (fs.bavail * fs.bsize) / 2 ** 30;
  if (free < 1) { console.error(`release-check: only ${free.toFixed(1)} GB free on this disk; a run needs about 1.5 GB.`); process.exit(2); }
  if (free < 3) console.log(`release-check: NOTE only ${free.toFixed(1)} GB free on this disk.`);
} catch { /* statfs is not everywhere */ }

/* One run per tree at a time: a second would clear the first one's logs
   and stop its servers. */
const LOCK = join(STATE, "lock");
mkdirSync(STATE, { recursive: true });
try {
  const holder = Number(readFileSync(LOCK, "utf8"));
  if (holder && holder !== process.pid) { process.kill(holder, 0); console.error(`release-check: another run (pid ${holder}) is using this tree. Wait for it, or stop it.`); process.exit(2); }
} catch { /* no lock, or its process is gone */ }
writeFileSync(LOCK, String(process.pid));
process.on("SIGINT", () => { console.log("\nrelease-check: stopped."); cleanup(); process.exit(130); });
process.on("exit", cleanup);
process.on("uncaughtException", (e) => { console.error(e); cleanup(); process.exit(1); });
process.on("SIGTERM", () => { cleanup(); process.exit(143); });
mkdirSync(LOGS, { recursive: true });
for (const f of readdirSync(LOGS)) rmSync(join(LOGS, f), { force: true });
stopOldServers();

const results = [];
let failedEarly = null;
try {
  for (const p of [PORT_OFF, PORT_ON, PORT_API]) {
    if (!(await portFree(p))) throw new Error(`port ${p} is taken. Free it, or pick other ports with --ports=A-B.`);
  }

  /* 1. builds, side by side */
  /* A plain build reports to no one and claims to be no one, so each
     build is given the made-up identity the gates expect: an analytics
     id, an owner handle and an account service origin (scripts/lib/test-identity.mjs).
     The gates are given the same values, so none repeats them. */
  const offIdentity = testBuildEnv(TEST_API_ORIGIN_OFF);
  const onEnv = { GT_ACCOUNTS: "1", ...testBuildEnv(testApiOriginOn(PORT_API)), OG_SKIP: "1" };
  const HTML_CACHE = join(ROOT, ".cache", "html-min");
  let offBuilt = Promise.resolve(), onBuilt = Promise.resolve();
  if (!NO_BUILD) {
    if (needOff) {
      if (!needCards) stamp("link-preview cards: not drawn, since no chosen gate reads them (OG_SKIP=1)");
      offBuilt = build(ROOT, { OG_CACHE: ".cache/og-cards", HTML_MIN_CACHE: HTML_CACHE, OG_SKIP: needCards ? "" : "1", GT_ACCOUNTS: "", ...offIdentity }, "site");
    }
    if (needOn) {
      const t = Date.now();
      syncTree(ROOT, MIRROR);
      linkModules("node_modules");
      linkModules(join("workers", "api", "node_modules"));
      stamp(`accounts copy of the tree: up to date in ${clock(Date.now() - t)}`);
      /* GT_SERIAL_BUILDS=1 builds the accounts copy after the other, for a
         machine short of memory: side by side, the two builds and the
         world bake were killed on December 11, 2026. */
      const onBuild = () => build(MIRROR, { ...onEnv, HTML_MIN_CACHE: HTML_CACHE }, "accounts");
      onBuilt = process.env.GT_SERIAL_BUILDS ? offBuilt.then(onBuild, onBuild) : onBuild();
    }
  } else {
    if (needOn && !existsSync(join(MIRROR, "_site", "index.html"))) throw new Error("--no-build, but there is no accounts build yet. Run once without it.");
  }
  /* Catch now, report when awaited, so one failing build does not leave
     an unhandled rejection while the other is still running. */
  const offOk = offBuilt.then(() => null, (e) => e);
  const onOk = onBuilt.then(() => null, (e) => e);
  const offErr = await offOk;
  if (offErr) throw offErr;
  if (needOff) await serve(join(ROOT, "_site"), PORT_OFF);
  const offEnv = { BASE_URL: `http://127.0.0.1:${PORT_OFF}`, GT_ACCOUNTS: "", ...offIdentity };
  const onRunEnv = { GT_ACCOUNTS: onEnv.GT_ACCOUNTS, GT_UMAMI_ID: onEnv.GT_UMAMI_ID, GT_OWNER_HANDLE: onEnv.GT_OWNER_HANDLE, GT_API_ORIGIN: onEnv.GT_API_ORIGIN, BASE_URL: `http://localhost:${PORT_ON}` };

  /* network-dependent gates: can Chromium reach the host? */
  for (const g of selected.filter((x) => NETWORK[x])) {
    const n = NETWORK[g];
    let reached = false;
    try {
      const { chromium } = await import("playwright");
      const b = await chromium.launch();
      try {
        const r = await (await b.newPage()).goto(n.url, { timeout: 10000 });
        reached = !!r && r.ok();
      } finally { await b.close(); }
    } catch { reached = false; }
    if (!reached) {
      skipped.push({ gate: g, reason: `needs the open internet (${n.why} from ${n.host}), and Chromium on this machine cannot load ${n.host}; it runs on a machine that can` });
      selected = selected.filter((x) => x !== g);
    }
  }

  /* 2. the pool */
  let poke = () => {};
  const tasks = [];
  const offGates = selected.filter((g) => !ACCOUNTS_ONLY.includes(g) && !ALONE.includes(g) && g !== LAST);
  for (const g of offGates) {
    const browser = usesBrowser(g);
    tasks.push({ name: g, browser, est: est(g), ready: true, gates: [{ gate: g, cwd: ROOT, env: offEnv, browser }] });
  }
  /* The accounts-on build: the account gates in one lane, one after
     another (each starts the Worker on PORT_API), and the gates that only
     read that build as tasks of their own. All wait for the build. */
  const onTasks = [];
  const laneGates = [...ACCOUNTS_ONLY, ...LANE_BOTH].filter((g) => selected.includes(g));
  const onSpec = (g, label) => ({ gate: g, label, cwd: MIRROR, env: onRunEnv, browser: true, suffix: label === g ? "" : "@accounts" });
  if (laneGates.length) {
    onTasks.push({ name: "accounts lane", browser: true, est: laneGates.reduce((s, g) => s + est(g), 0), ready: false,
      gates: laneGates.map((g) => onSpec(g, LANE_BOTH.includes(g) ? `${g}@accounts` : g)) });
  }
  /* A gate that runs alone runs alone in this build too (4, below). */
  const aloneOn = ALONE.filter((g) => selected.includes(g) && BOTH_BUILDS.includes(g));
  let onServed = false, onReady = null;
  for (const g of BOTH_BUILDS.filter((x) => selected.includes(x) && !ALONE.includes(x))) {
    onTasks.push({ name: `${g}@accounts`, browser: usesBrowser(g), est: est(`${g}@accounts`), ready: false, gates: [{ ...onSpec(g, `${g}@accounts`), browser: usesBrowser(g) }] });
  }
  tasks.push(...onTasks);
  if (onTasks.length || aloneOn.length) {
    onReady = onOk.then(async (err) => {
      if (!err) { try { await serve(join(MIRROR, "_site"), PORT_ON); onServed = true; } catch (e) { err = e; } }
      for (const t of onTasks) { if (err) t.buildError = err; t.ready = true; }
      poke();
    });
  }
  tasks.sort((a, b) => b.est - a.est);

  const running = { browser: 0, node: 0 };
  await new Promise((allDone) => {
    let left = tasks.length;
    if (!left) return allDone();
    const start = (task) => {
      const kind = task.browser ? "browser" : "node";
      running[kind]++;
      task.started = true;
      (async () => {
        if (task.buildError) {
          for (const x of task.gates) results.push({ gate: x.label || x.gate, code: 1, ms: 0, tally: "", fails: [String(task.buildError.message)], log: "", browser: x.browser });
        } else {
          for (const x of task.gates) {
            const r = await runGate(x.gate, { cwd: x.cwd, env: x.env, suffix: x.suffix || "" });
            r.gate = x.label || x.gate;
            r.browser = x.browser;
            r.spec = x;
            results.push(r);
            console.log(`${r.code === 0 ? "ok  " : "FAIL"} ${r.gate.padEnd(28)} ${String(secs(r.ms)).padStart(4)}s  ${r.tally}`);
            for (const f of r.code === 0 ? [] : r.fails) console.log(`       ${f}`);
          }
        }
        running[kind]--;
        left--;
        if (!left) allDone(); else poke();
      })();
    };
    poke = () => {
      for (const task of tasks) {
        if (task.started || !task.ready) continue;
        if (task.browser ? running.browser < JOBS : running.node < NODE_JOBS) start(task);
      }
    };
    poke();
  });

  /* 3. a second chance, alone, for a gate that failed. Node-only gates
     too: some time themselves (verify holds a replay to 5 ms). */
  for (const r of results.filter((x) => x.code !== 0 && x.spec)) {
    stamp(`retrying ${r.gate} alone`);
    const again = await runGate(r.spec.gate, { cwd: r.spec.cwd, env: r.spec.env, suffix: `${r.spec.suffix || ""}.retry` });
    r.retry = { code: again.code, ms: again.ms, tally: again.tally, fails: again.fails, owes: again.owes, log: again.log };
    console.log(`${WORD[outcome(again)]} ${r.gate} (retry) ${secs(again.ms)}s  ${again.tally}`);
  }

  /* 4. alone, then last */
  await onReady;
  const alone = [...ALONE.filter((x) => selected.includes(x)), ...(selected.includes(LAST) ? [LAST] : [])].flatMap((g) => [{ g, label: g, cwd: ROOT, env: offEnv, suffix: "" }, ...(aloneOn.includes(g) ? [{ g, label: `${g}@accounts`, cwd: MIRROR, env: onRunEnv, suffix: "@accounts" }] : [])]);
  for (const { g, label, cwd, env, suffix } of alone) {
    stamp(`${label}, alone`);
    let r = suffix && !onServed ? { gate: label, code: 1, ms: 0, tally: "the accounts build was not served", fails: [], log: "" } : await runGate(g, { cwd, env, suffix });
    r.gate = label; r.browser = true;
    if (r.code !== 0 && (!suffix || onServed)) {
      const again = await runGate(g, { cwd, env, suffix: `${suffix}.retry` });
      r.retry = { code: again.code, ms: again.ms, tally: again.tally, fails: again.fails, owes: again.owes, log: again.log };
    }
    results.push(r);
    console.log(`${WORD[outcome(r)]} ${label.padEnd(28)} ${String(secs(r.ms)).padStart(4)}s  ${r.tally}`);
  }
} catch (e) {
  failedEarly = e;
} finally {
  cleanup();
}

/* ── the report ───────────────────────────────────────────────────── */
const of = (...kinds) => results.filter((r) => kinds.includes(outcome(r)));
const passed = of("passed", "late"), late = of("late"), flaky = of("flaky"), failed = of("failed"), owed = of("owed");
const total = Date.now() - T0;

const timings = { ...last };
for (const r of results) if (r.ms) timings[r.gate] = secs(r.ms);
writeFileSync(TIMINGS, JSON.stringify(timings, null, 1));
writeFileSync(join(STATE, "summary.json"), JSON.stringify({
  mode: RELEASE ? "release" : CHANGED ? "changed" : "only",
  started: new Date(T0).toISOString(), seconds: secs(total), jobs: JOBS,
  results: results.map(({ spec, ...r }) => ({ ...r, outcome: outcome(r), s: secs(r.ms) })),
  skipped, reasons: Object.fromEntries(reasons),
}, null, 1));

console.log(`\nrelease-check: ${results.length} gate runs in ${clock(total)}`);
console.log(`  passed                 ${passed.length}${late.length ? ` (judged on the second run: ${late.map((r) => r.gate).join(", ")})` : ""}`);
if (flaky.length) {
  console.log(`  flaky, passed on retry ${flaky.length}: ${flaky.map((r) => r.gate).join(", ")}`);
  for (const r of flaky) console.log(`      ${r.gate}: first run ${r.tally || `exit ${r.code}`} (${r.log})`);
}
console.log(`  failed                 ${failed.length}${failed.length ? ": " + failed.map((r) => r.gate).join(", ") : ""}`);
for (const r of failed) {
  const it = telling(r);
  console.log(`      ${r.gate}: ${it.tally || `exit ${it.code}`}  ${it.log}`);
  for (const f of it.fails) console.log(`        ${f}`);
}
if (skipped.length) {
  console.log(`  skipped                ${skipped.length}`);
  for (const s of skipped) console.log(`      ${s.gate}: ${s.reason}`);
}
if (owed.length) {
  console.log(`  OWED, not judged       ${owed.length}: ${owed.map((r) => r.gate).join(", ")}`);
  for (const r of owed) {
    const it = telling(r);
    console.log(`      ${r.gate}: ${it.tally}  ${it.log}`);
    for (const f of it.owes || []) console.log(`        ${f}`);
  }
}
if (failedEarly) console.log(`\nrelease-check: STOPPED: ${failedEarly.message}`);
const code = failedEarly ? 1 : codeOf(results);
console.log(code === 0 ? (RELEASE ? "\nRelease run passed." : "\nPassed.") : code === OWED ? "\nNothing failed, and this machine was too slow to judge the whole. Not a pass until what is owed has been run again." : "\nNot clean.");
process.exit(code);
