/* Everything in a section: one page for each, exhaustive and in order
   (the owner, December 11, 2026: "These pages should be exhaustive yet
   useable, offering easy and well organized choices"). The template is
   src/everything.njk; the phone's "Everything in <section>" row and the
   header panel's last row lead here.

   A page is groups under headings, the most used first. A group holds
   rows, each one place: an icon, the place's name on one line, and
   where the data can count what it holds, that count as a figure
   (computed here, never written by hand). A group may also hold
   choices: a label and a line of small round links, each a place inside
   the row above it (a test's lengths, the shelves, the drills'
   languages). A row's `tip` is the detail, shown as a tooltip where a
   pointer hovers and read by the page's filter; it is never printed on
   the page.

   Every name, address and icon the menus already hold is looked up in
   src/_data/navigation.js by its address, so the two cannot drift and
   the build stops if a menu loses a link this page names. Rows the
   menus do not hold (a shelf, a Settings page, the tongue twisters) are
   written here. A row marked `signedIn` shows only to someone signed in;
   rows of the build with accounts are not in the other build at all. */

import { withPlaceIcons } from "../../lib/icon-family.js";
import site from "./site.js";
import support from "./support.js";
import navigation from "./navigation.js";
import modeGroups from "./modeGroups.js";
import games from "./games.js";
import shelves from "./shelves.js";
import settingsGroups from "./settingsGroups.js";
import settingsCopy from "./settingsCopy.js";
import drillsByLanguage from "./drillsByLanguage.js";
import guideWiki from "./guideWiki.js";
import books from "./books.js";
import stories from "./stories.js";
import speeches from "./speeches.js";
import plays from "./plays.js";
import poemsAll from "./poemsAll.js";
import quotes from "./quotes.js";
import idioms from "./idioms.js";
import parables from "./parables.js";
import proverbs from "./proverbs.js";
import riddles from "./riddles.js";
import songs from "./songs.js";
import rhymes from "./rhymes.js";
import twisters from "./twisters.js";
import facts from "./facts.js";
import recipes from "./recipes.js";
import myths from "./myths.js";
import correspondence from "./correspondence.js";
import selfTalk from "./selfTalk.js";
import wordlistPages from "./wordlistPages.js";
import dictionaryAz from "./dictionaryAz.js";
import eb1911 from "./eb1911.js";
import authorIndex from "./authorIndex.js";
import lessons from "./lessons.js";
import drills from "./drills.js";
import challenges from "./challenges.js";
import rankedTests from "./rankedTests.js";

const ACCOUNTS = site.accounts.enabled;
const section = (id) => navigation.sections.find((s) => s.id === id);
const fig = (n) => Number(n).toLocaleString("en-US");

/* The icon of a place the menus name without one. */
const ICONS = {
  "/": "keyboard",
  "/dispatcher/": "radio",
  "/modes/": "layers",
  "/today/": "sun",
  "/shelves/": "library",
  "/site-book/": "book-open-check",
  "/wikipedia/": "globe",
  "/library/encyclopedia/": "landmark",
  "/first-lines/": "text-cursor",
  "/proverbs/": "sprout",
  "/self-talk/": "sparkles",
  "/songs/": "volume-2",
  "/rhymes/": "shell",
  "/riddles/": "circle-help",
  "/recipes/": "chef-hat",
  "/correspondence/": "notebook-pen",
  "/myths/": "castle",
  "/dialogue/": "message-square-quote",
  "/drills/": "blocks",
  "/challenges/": "flag",
  "/ranked/": "zap",
  "/rating/": "gauge",
  "/most-improved/": "sprout",
  "/leaderboards/games/": "gamepad-2",
  "/leaderboards/endless/": "infinity",
  "/board/": "message-square-quote",
  "/ranks/": "chevrons-up",
  "/you/progress-link/": "share-2",
  "/you/friends/discover/": "compass",
  "/you/books/": "book-open-check",
  "/you/page/": "badge-check",
  "/teams/": "flag",
  "/you/pinned/": "pin",
  "/you/collections/": "list-plus",
  "/highlights/": "highlighter",
  "/you/picture/": "image",
  "/keyboard/": "keyboard",
  "/lessons/layout/": "shuffle",
  "/settings/": "settings",
};

/* The detail of a place, for its tooltip and the page's filter. One
   plain sentence each, true in both builds. */
const TIPS = {
  "/": "The typing test, by time, by words, or a quote.",
  "/texts/": "Paste or upload a text of your own and type it.",
  "/dialogue/": "Spoken lines from the books and stories.",
  "/endurance/": "Long runs with a split for every minute.",
  "/dictation/": "The device reads, and you type what you hear.",
  "/dispatcher/": "Hear a made-up call and type its facts into the fields.",
  "/modes/": "The list of every mode, with what each one is.",
  "/today/": "The day's book, passage, fact, and speech.",
  "/shelves/": "Books and stories grouped by theme and by length.",
  "/site-book/": "The book everyone types together this season.",
  "/library/": "Public domain books, typed a page at a time.",
  "/stories/": "Short stories, typed a page at a time.",
  "/speeches/": "Speeches and addresses, typed a page at a time.",
  "/plays/": "Plays, typed scene by scene.",
  "/wikipedia/": "Type an article from Wikipedia.",
  "/library/encyclopedia/": "The encyclopedia of 1911, A to Z.",
  "/quotes/": "Quotes to browse by author and subject.",
  "/first-lines/": "How the books begin and how they end.",
  "/idioms/": "Sayings, each with its meaning.",
  "/proverbs/": "Old proverbs, by subject.",
  "/parables/": "Aesop's fables and other short tales with a moral.",
  "/self-talk/": "Lines of encouragement from the Stoics and others.",
  "/poetry/": "Poems, typed line by line.",
  "/songs/": "Folk songs, ballads, and shanties.",
  "/rhymes/": "Nursery rhymes, limericks, and nonsense verse.",
  "/riddles/": "Read a riddle and type its answer.",
  "/wordlists/": "The word lists a test draws from, by language.",
  "/library/dictionary/": "The dictionary of 1913, A to Z.",
  "/facts/": "Short facts, by subject.",
  "/recipes/": "Recipes from an old cookbook, with their measures.",
  "/correspondence/": "Famous letters, whole.",
  "/myths/": "Greek, Roman, Norse, and Arthurian myths.",
  "/lessons/": "The whole course, in order.",
  "/coach/": "Advice from your own stats, and what to practice next.",
  "/lessons/?view=training": "The letters course and what to train next.",
  "/lessons/layout/": "Another keyboard layout, a few letters at a time.",
  "/practice/?mode=letters": "One new letter at a time.",
  "/practice/?mode=adaptive": "Words built from the keys you miss.",
  "/first-keys/": "One key at a time, for a young child.",
  "/picture-stories/": "A story to type, with a picture that answers.",
  "/courses/": "A subject to type, with a check that comes back.",
  "/drills/": "Drills by row, key, finger, and reach.",
  "/challenges/": "Goals for speed, accuracy, and stamina.",
  "/ranked/": "Runs that count for the leaderboards.",
  "/leaderboards/": "Every board, by test and by period.",
  "/rating/": "Your rating and its seasons.",
  "/most-improved/": "Who gained the most speed this week.",
  "/leagues/": "A weekly board of people near your rating.",
  "/leaderboards/games/": "The best scores in every game.",
  "/leaderboards/endless/": "The longest endless runs.",
  "/race/": "Race people live, on the same text at the same time.",
  "/d/": "Race one person over the same text.",
  "/weekly-hour/": "One hour a week when everyone types the same text.",
  "/you/rival/": "A typist near your speed, paired with you for the week.",
  "/games/": "Every game, with your best in each.",
  "/you/inbox/": "Notices about your runs, duels, and friends.",
  "/you/messages/": "Messages you sent me, and my replies.",
  "/board/": "Ideas and problems, with votes.",
  "/stats/": "Your speed, accuracy, and time typed.",
  "/stats/#mode-bests": "Your best run in each test.",
  "/stats/#achievements": "What you have earned, and what is left.",
  "/ranks/": "Every rank and what it takes.",
  "/you/pay/": "Every coin earned and spent.",
  "/you/service/": "Every run's service points.",
  "/you/progress-link/": "A private link that shows your progress.",
  "/you/friends/": "The people you follow, and their runs.",
  "/you/friends/discover/": "People to add, each with a reason.",
  "/you/books/": "Type a book with a friend.",
  "/you/page/": "The page others see.",
  "/together/": "Your camps, classes, and families.",
  "/join/": "A code from a teacher or your family.",
  "/camps/": "Friends who keep a fire lit.",
  "/teams/": "Four teams by bandana color.",
  "/classes/": "A teacher's class, joined by a code.",
  "/families/": "A household, joined by a code.",
  "/who/": "A child's place on a shared computer.",
  "/you/pinned/": "The tests you pinned, and recent ones.",
  "/you/collections/": "Your own lists of quotes and poems.",
  "/highlights/": "Passages you marked while reading.",
  "/you/picture/": "Your picture, its face, and its colors.",
  "/keyboard/": "Build the keyboard under your typing text.",
  "/settings/": "Every setting, in groups.",
  "/you/account/": "Sign in, passkeys, and your codename.",
};

/* A row for a place the menus hold, by its address. */
function nav(sectionId, href, extra = {}) {
  const s = section(sectionId);
  const item = s && s.groups.flatMap((g) => g.items).find((i) => i.href === href);
  if (!item) throw new Error(`everything: ${sectionId}'s menu holds no link to ${href}`);
  const icon = extra.icon || item.icon || ICONS[href];
  if (!icon) throw new Error(`everything: ${href} has no icon`);
  return {
    label: item.label, href, icon, tip: TIPS[href] || "", keywords: item.keywords || "",
    ...(item.signedIn ? { signedIn: true } : {}), ...(item.id ? { id: item.id } : {}), ...(item.note ? { note: item.note } : {}),
    ...extra,
  };
}
const row = (label, href, icon, tip, extra = {}) => ({ label, href, icon, tip: tip || "", keywords: "", ...extra });
/* An article of the guide, under the name the guide gives it. */
function guide(slug, icon, label) {
  const a = guideWiki.articles.find((x) => x.slug === slug);
  if (!a) throw new Error(`everything: the guide has no article "${slug}"`);
  return row(label || a.title, a.url, icon, "");
}
const group = (id, label, rows, choices) => ({ id, label, rows: rows.filter(Boolean), choices: (choices || []).filter(Boolean) });

/* A section's quick choices as the menus give them (a test's lengths). */
const quick = (sectionId) => (section(sectionId).quick || { rows: [] }).rows.map((r) => ({ label: r.label, unit: r.unit || "", chips: r.chips.map(([label, href, unranked, signedIn]) => ({ label, href, unranked: unranked || "", signedIn: !!signedIn })) }));

/* The mode groups whose links the old section page held keep the ids
   its anchors had, so /menu/practice/#endless and its siblings still land. */
const MODE_IDS = { numbers: "numbers", quizzes: "quizzes", "endless-runs": "endless", "words-and-sayings": "sayings" };

const pages = [];

/* ── Practice ─────────────────────────────────────────────────────── */
{
  const s = section("practice");
  const modeCount = modeGroups.reduce((n, g) => n + g.rows.length, 0);
  pages.push({
    id: "practice", section: s.label, title: s.everything, href: s.page.all, back: { label: s.label, href: s.page.href },
    find: "Find in Practice",
    description: "Every way to type a test here, in one list: the test and its lengths, your texts, dictation, endurance, every mode, and the settings a test reads.",
    groups: [
      group("type", "Start a test", [
        nav("practice", "/"),
        row(s.first.label, s.first.href, s.first.icon, "The day's tasks, and what each one earns."),
        nav("you", "/you/pinned/"),
        row("Zen", "/practice/?mode=zen", "infinity", "No timer and no end. Type until you stop."),
      ], quick("practice")),
      group("other", "Ways to type", [
        nav("practice", "/texts/"),
        nav("practice", "/dialogue/"),
        nav("practice", "/endurance/"),
        nav("practice", "/dictation/"),
        nav("practice", "/dispatcher/"),
        nav("practice", "/modes/", { count: fig(modeCount) }),
      ]),
      ...modeGroups.map((g) => group(MODE_IDS[g.id] || `modes-${g.id}`, g.title, g.rows.map((m) => row(m.name, m.href, m.icon, m.line, m.count ? { count: fig(m.count) } : {})))),
      group("settings", "Settings", [
        nav("library", "/wordlists/", { count: fig(wordlistPages.length) }),
        ...["typing-test", "while-you-type", "after-a-run", "keyboard", "sound"].map((id) => { const g = settingsGroups.groups.find((x) => x.id === id); return row(settingsCopy.title(id), g.href, g.icon, g.description); }),
      ]),
    ],
  });
}

/* ── Compete (the build with accounts) ────────────────────────────── */
if (ACCOUNTS) {
  const s = section("compete");
  const rankedCount = rankedTests.reduce((n, g) => n + g.tests.length, 0);
  const boards = s.groups.flatMap((g) => g.items).filter((i) => i.panelOnly);
  pages.push({
    id: "compete", section: s.label, title: s.everything, href: s.page.all, back: { label: s.label, href: s.page.href },
    find: "Find in Compete",
    description: "Everything to compete in, in one list: ranked runs, every leaderboard, the rating, the weekly leagues, duels, the weekly hour, your rival, and the games.",
    groups: [
      group("ranked", "Ranked runs", [
        /* Play, the first step of Compete's page (navigation.js, `first`):
           its row here, since this page holds every link. nav.js writes
           the kind last typed ranked into it (data-play). */
        row(s.first.label, s.first.href, s.first.icon, "", { id: s.first.id, keywords: "play rated run ranked next text quote one press" }),
        nav("compete", "/ranked/", { count: fig(rankedCount) }),
      ], quick("compete")),
      group("leaderboards", "Leaderboards", [
        nav("compete", "/leaderboards/"),
        nav("compete", "/rating/"),
        /* The Flags board (plans/race-and-replay-polish.md, S3), under
           Leaderboards as the Service board is: Compete's menu rows stay
           the owner's (check-menu-coverage, G and J). */
        row("Flags", "/leaderboards/flags/", "flag", "The flags people fly, with their average rating.", { keywords: "flags flag board flown worn rating average people" }),
        nav("compete", "/leagues/"),
        nav("compete", "/most-improved/"),
        nav("compete", "/leaderboards/games/"),
        nav("compete", "/leaderboards/endless/"),
        row("Service board", "/leaderboards/service/", "medal", "Who earned the most service points."),
      ], [{ label: "Boards", unit: "", chips: boards.map((b) => ({ label: b.label, href: b.href, unranked: "", signedIn: false })) }]),
      group("duels", "Head to head", [
        nav("compete", "/race/"),
        nav("compete", "/d/"),
      ]),
      /* This week keeps its name and its anchor: the privacy page and the
         guide send a reader to Compete, This week, Your rival. */
      group("week", "This week", [
        nav("compete", "/weekly-hour/"),
        nav("compete", "/you/rival/"),
      ]),
      group("games", "Games", [
        /* Games once: the games page lists them, so this one does not grow
           with every game. Find still answers to each game's name. */
        nav("compete", "/games/", { count: fig(games.length), keywords: `games ${games.map((g) => g.title).join(" ")} A race of two` }),
      ]),
    ],
  });
}

/* ── Library ──────────────────────────────────────────────────────── */
{
  const s = section("library");
  pages.push({
    id: "library", section: s.label, title: s.everything, href: s.page.all, back: { label: s.label, href: s.page.href },
    find: "Find in the Library",
    description: "Everything in the Library, in one list: today's picks, every shelf, books, stories, speeches, plays, quotes, poems, songs, the dictionary, word lists, and what you keep.",
    groups: [
      group("site", "Browse", [
        row(s.first.label, s.first.href, s.first.icon, TIPS["/today/"]),
        nav("library", "/shelves/", { count: fig(shelves.all.length) }),
        row("Authors", "/authors/", "users", "Everyone whose work is here, A to Z.", { count: fig(authorIndex.authors.length) }),
        ACCOUNTS ? nav("library", "/site-book/") : null,
        ACCOUNTS ? row("Site stats", "/totals/", "sigma", "What everyone has typed here, added up.") : null,
      ], [{ label: "Shelves", unit: "", chips: shelves.all.map((x) => ({ label: x.name, href: x.permalink, unranked: "", signedIn: false })) }]),
      group("long", "Long reads", [
        nav("library", "/library/", { count: fig(books.length) }),
        nav("library", "/stories/", { count: fig(stories.length) }),
        nav("library", "/speeches/", { count: fig(speeches.length) }),
        nav("library", "/plays/", { count: fig(plays.length) }),
        nav("library", "/wikipedia/"),
        nav("library", "/library/encyclopedia/", { icon: "landmark", count: fig(eb1911.total) }),
      ]),
      group("short", "Short reads", [
        nav("library", "/quotes/", { count: fig(quotes.length) }),
        nav("library", "/first-lines/"),
        nav("library", "/idioms/", { count: fig(idioms.length) }),
        nav("library", "/proverbs/", { count: fig(proverbs.items.length) }),
        nav("library", "/parables/", { count: fig(parables.length) }),
        nav("library", "/self-talk/", { count: fig(selfTalk.lines.length) }),
      ]),
      group("verse", "Verse", [
        nav("library", "/poetry/", { count: fig(poemsAll.total) }),
        nav("library", "/songs/", { count: fig(songs.length) }),
        nav("library", "/rhymes/", { count: fig(rhymes.length) }),
        row("Tongue twisters", "/tongue-twisters/", "shuffle", "Hard lines to say, and harder to type.", { count: fig(twisters.length) }),
        nav("library", "/riddles/", { count: fig(riddles.items.length) }),
      ]),
      group("words", "References", [
        nav("library", "/library/dictionary/", { count: fig(dictionaryAz.entries) }),
        nav("library", "/wordlists/", { count: fig(wordlistPages.length) }),
        nav("library", "/facts/", { count: fig(facts.list.length) }),
        nav("library", "/recipes/", { count: fig(recipes.items.length) }),
      ]),
      group("letters-myths", "Letters, myths, and dialogue", [
        nav("library", "/correspondence/", { count: fig(correspondence.items.length) }),
        nav("library", "/myths/", { count: fig(myths.items.length) }),
        nav("library", "/dialogue/"),
      ]),
      group("yours", "Yours", [
        nav("you", "/highlights/"),
        nav("you", "/you/collections/"),
        nav("practice", "/texts/"),
        ACCOUNTS ? nav("you", "/you/books/") : null,
        row("Reading settings", "/settings/reading/", "book-open", "The reader, highlights, and notes."),
      ]),
    ],
  });
}

/* ── Learn ────────────────────────────────────────────────────────── */
{
  const s = section("learn");
  const q = quick("learn");
  pages.push({
    id: "learn", section: s.label, title: s.everything, href: s.page.all, back: { label: s.label, href: s.page.href },
    find: "Find in Learn",
    description: "Everything to learn with, in one list: your next lesson, the whole course, training, every drill and its languages, the challenges, and the guide.",
    groups: [
      group("lessons", "Lessons", [
        nav("learn", s.first.href, { icon: "graduation-cap", tip: "The first lesson you have not passed." }),
        nav("learn", "/lessons/", { count: fig(lessons.length) }),
        nav("learn", "/lessons/?view=training"),
        /* Not in the menu, whose blocks hold four rows: the lessons page leads to it. */
        row("First keys", "/first-keys/", "firstkeys", TIPS["/first-keys/"], { keywords: "child children kids young letters of a name find a key bumps f j" }),
        nav("learn", "/picture-stories/"),
        nav("learn", "/courses/"),
      ]),
      group("training", "Weak spots", [
        nav("learn", "/coach/"),
        nav("learn", "/practice/?mode=adaptive"),
        nav("learn", "/practice/?mode=letters"),
        nav("learn", "/lessons/layout/"),
      ]),
      group("drills", "Drills", [
        nav("learn", "/drills/", { count: fig(drills.length) }),
      ], [
        { ...q.find((r) => r.label === "Drills"), label: "Rows", chips: q.find((r) => r.label === "Drills").chips.filter((c) => c.href !== "/drills/") },
        { label: "Languages", unit: "", chips: drillsByLanguage.map((l) => ({ label: l.name, href: `/drills/${l.code}/`, unranked: "", signedIn: false })) },
      ]),
      group("challenges", "Challenges", [
        nav("learn", "/challenges/", { count: fig(challenges.length) }),
      ], [{ label: "Kinds", unit: "", chips: s.groups.find((g) => g.id === "challenges").items.filter((i) => i.href !== "/challenges/").map((i) => ({ label: i.label, href: i.href, unranked: "", signedIn: false })) }]),
      group("help", "Help", [
        row("Guide", "/guide/", "compass", "How everything here works."),
        guide("where-to-start", "footprints"),
        guide("quick-start", "rocket"),
        guide("keyboard-shortcuts", "keyboard"),
      ]),
    ],
  });
}

/* ── You ──────────────────────────────────────────────────────────── */
{
  const s = section("you");
  /* No counts on You (the owner, December 20, 2026: "dont have any of
     the counts or subtext next to the links on the you page"): each row
     is its icon, its name and the chevron (partials/menu/rows.njk). */
  const fromMenu = s.page.groups.map((g) => ({ ...group(g.id, g.label, g.items.filter((i) => i.href !== "/settings/").map((i) => nav("you", i.href))), signedIn: g.signedIn }));
  pages.push({
    id: "you", section: s.label, title: s.everything, href: s.page.href, back: null,
    find: "Find in You",
    description: s.page.description,
    groups: [
      ...fromMenu.filter((g) => g.rows.length),
      group("settings", "Settings", [
        nav("you", "/settings/", { label: "All settings" }),
        ...settingsGroups.groups.map((g) => row(g.id === "account" ? "Account settings" : settingsCopy.title(g.id), g.href, g.icon, g.description)),
      ]),
    ],
  });
}

/* ── The site ─────────────────────────────────────────────────────── */
{
  const foot = (href) => { const i = navigation.footer.find((x) => x.href === href); if (!i) throw new Error(`everything: the footer holds no link to ${href}`); return i; };
  pages.push({
    id: "site", section: "The site", title: "Everything about the site", href: "/menu/site/", back: null,
    find: "Find on the site",
    description: "Everything about the site, in one list: the guide, what is new, the roadmap, feedback, contact, and the legal pages.",
    groups: [
      group("help", "Help", [
        row(foot("/guide/").label, "/guide/", "compass", "How everything here works."),
        guide("quick-start", "rocket"),
        guide("faq", "circle-help"),
        row("Guide, A to Z", "/guide/a-z/", "list-ordered", "Every article of the guide, by name."),
        guide("keyboard-shortcuts", "keyboard"),
        row("Search", "/search/", "search", "Search every page, book, and setting."),
      ]),
      group("news", "News", [
        row(foot("/changelog/").label, "/changelog/", "rss", "Every release, newest first."),
        row("Roadmap", "/roadmap/", "milestone", "What is planned, and what is being built."),
        row(foot("/board/").label, "/board/", "message-square-quote", TIPS["/board/"]),
      ]),
      group("reach", "Reach me", [
        row(foot("/contact/").label, "/contact/", "inbox", "Send me a message."),
        row("Reviews", "/reviews/", "star", "What people have said about the site."),
        row("Thanks wall", "/thanks-wall/", "sparkles", "Thanks from the people who type here."),
        support.on ? row(foot("/support/").label, "/support/", "heart", "") : null,
        row("Why contribute", "/why-contribute/", "sprout", "How to help the site grow."),
      ]),
      group("about", "About", [
        guide("who-it-is-for", "info"),
        row(foot("/privacy/").label, "/privacy/", "shield", "What the site keeps, and what it never does."),
        row("Terms", "/terms/", "scale", "The terms of use."),
        row("License", "/license/", "copy", "The licenses of the texts, pictures, and code."),
        row(foot("/sitemap/").label, "/sitemap/", "map-pin", "Every page on the site, in one index."),
      ]),
    ],
  });
}

for (const p of pages) {
  for (const g of p.groups) if (g.signedIn === undefined) g.signedIn = g.rows.every((r) => r.signedIn);
  for (const g of p.groups) if (g.rows.every((r) => r.signedIn)) g.signedIn = true;
  p.rows = p.groups.reduce((n, g) => n + g.rows.length, 0);
  p.links = p.groups.flatMap((g) => [...g.rows.map((r) => r.href), ...g.choices.flatMap((c) => c.chips.map((x) => x.href))]);
}

/* Each link takes the icon of its own address (lib/icon-family.js). */
export default withPlaceIcons({
  pages,
  /* The pages src/everything.njk builds: You's is src/menu.njk's own. */
  built: pages.filter((p) => p.id !== "you"),
  /* For the templates: a section's page of everything, by its id. */
  of: (id) => pages.find((p) => p.id === id) || null,
});
