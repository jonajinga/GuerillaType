/* The navigation: four sections and the footer, in one place
   (plans/navigation.md, sections 4 and 6; the owner's decisions of 31
   October in plans/app.md, 9 to 12 and 40 to 44).

   Everything that lists the site's places reads this file, so they
   cannot drift apart: the header's section panels (from 768 px), the
   phone menu, the bottom bar's tabs, the footer, and the site search's
   section names and old description words (/data/nav-index.json, from
   src/nav-index-data.njk). The gates read it too (check-menu-coverage,
   check-menu-subtext, check-voice, check-bottom-bar), each run with the
   same GT_ACCOUNTS as the build it checks.

   For each section: its label, its id, the Lucide icon its tab uses,
   its main page (`href`), and its groups of links. Which section a
   page belongs to is assets/js/nav-current.js, shared with the browser.

   A section's `page` is its section page (plans/quiet.md, decisions 5
   and 6, and N1 to N7): a page of its own at `page.href`, a short
   grouped list of the section's places. Its tab in the phone's bar is
   a plain link to it: no tab opens a sheet. `page.list` says which
   links it lists: "all" lists every link under its group's name
   (Library); "groups" lists each group's own page under the group's
   name, so "All lessons" reads "Lessons" (N2). A link
   marked pagePrimary is the filled button above the list and not a row
   (N1: Start typing, Next lesson); a link marked pageBreak begins a new
   group of rows (Settings, on You). The template (src/menu.njk) and the
   gate (scripts/check-menu-coverage.mjs, J) read what is worked out at the
   end of this file: `page.primary`, `page.groups` and `page.links`.
   `page.description` is the page's description for search engines and
   link previews; the page itself shows no explanation.

   A section with `tool` is not in the header's row of section buttons:
   from 768 px it is an icon button at the right, among the tools, with
   its section's icon and the same panel (You, beside Settings: the
   owner's request of 7 November 2026). The bottom bar shows it as it
   shows the others.

   For each link:
     label     the link's text, and nothing else (check-menu-subtext);
     href      where it goes;
     keywords  the old description words, for the site search only;
     pagePrimary
               the filled button above the list on its section's page
               (Start typing, Next lesson), and so not one of its rows;
     pageBreak a link that begins a new group of rows on its section's
               page (Settings);
     pageRow   on a section page that lists its groups' own pages
               ("groups"), a link listed there too, after its group's
               page (Training, after Lessons);
     note      plain text the browser writes beside the link, never in
               it: "you" (streak, level and best speed), "account" (who
               is signed in), "inbox" (how many notices are new);
     id        a hook for the browser: "next-lesson" has its address
               worked out from this browser's progress;
     headerButton
               the Lucide icon of a button of its own in the header's
               tools from 768 px (Settings), so that section's panel
               leaves the link out: one address once in the header;
     only      "group": shown, in the panel and on the section's page,
               only to someone signed in who is in a group (Group race,
               release 41e; [data-group-only], components/social.css).
   Links only in builds with accounts are not in the list at all
   without them, so no page, menu or count can mention them. */

import site from "./site.js";
import lessons from "./lessons.js";
import { courseOrder } from "../assets/js/engine/course.js";
import { sectionOf } from "../assets/js/nav-current.js";

const ACCOUNTS = site.accounts.enabled;
const ORDER = courseOrder(lessons.map((l) => l.id));

const sections = [
  {
    id: "practice",
    label: "Practice",
    icon: "keyboard",
    href: "/",
    page: {
      href: "/menu/practice/",
      list: "all",
      description: "Every way to practice typing here, in one list: the typing test, today's quote, letter practice, adaptive practice, endurance, dictation, and your texts.",
    },
    /* One group since Games moved to Learn (the owner's decision of 1
       November, evening; plans/parity.md, section 11, item 2), so it
       goes without a name, as Library's and You's do. */
    groups: [
      {
        id: "type",
        label: null,
        items: [
          { label: "Start typing", href: "/", pagePrimary: true, keywords: "test typing test start begin timed words quote zen tape" },
          { label: "Today's quote", href: "/practice/?mode=quote&quote=daily", keywords: "daily quote one quote per day shared" },
          { label: "Letter practice", href: "/practice/?mode=letters", keywords: "letters unlock new letter focus letter one at a time beginner learn guided lessons" },
          { label: "Adaptive practice", href: "/practice/?mode=adaptive", keywords: "weak keys letter pairs personalized adaptive" },
          /* Endurance (release 25): long runs with splits. */
          { label: "Endurance", href: "/endurance/", keywords: "endurance long run stamina hour minutes splits marathon" },
          /* Dictation (release 26): the device reads, the text stays hidden. */
          { label: "Dictation", href: "/dictation/", keywords: "dictation listen hear voice spoken read aloud hidden text spelling" },
          { label: "Your texts", href: "/custom/", keywords: "paste upload file chapter your own text" },
        ],
      },
    ],
  },
  {
    id: "learn",
    label: "Learn",
    icon: "graduation-cap",
    href: "/lessons/",
    page: {
      href: "/menu/learn/",
      list: "groups",
      description: "Your next lesson, and the lessons, training, drills, challenges, and games, in one list.",
    },
    groups: [
      {
        id: "lessons",
        label: "Lessons",
        items: [
          /* The first lesson not yet passed, in teaching order. Until the
             browser has looked (and with nothing passed) that is the first
             lesson of the course; once every lesson is passed the link is
             hidden. Worked out from this browser's progress, storing
             nothing (decision 43). It reads Start lessons until a lesson
             is passed, then Next lesson (NEXT_LESSON in nav.js; the
             owner's look-round of 15 November 2026). */
          { label: "Start lessons", href: `/practice/?lesson=${ORDER[0]}`, id: "next-lesson", pagePrimary: true, keywords: "continue course next lesson start lessons begin" },
          { label: "All lessons", href: "/lessons/", keywords: "course curriculum home row lessons in order" },
          /* Training (release 24), the lessons page's other view: a row
             of its own on Learn's page too (pageRow), beside Lessons (the
             owner's look-round of 15 November 2026). */
          { label: "Training", href: "/lessons/?view=training", pageRow: true, keywords: "training adaptive letters unlock focus letter target speed accuracy" },
        ],
      },
      {
        id: "drills",
        label: "Drills",
        items: [
          { label: "Home row", href: "/practice/?drill=home-row", keywords: "a s d f j k l home row drill" },
          { label: "Top row", href: "/practice/?drill=top-row", keywords: "q w e r t y u i o p top row drill" },
          { label: "Bottom row", href: "/practice/?drill=bottom-row", keywords: "z x c v b n m bottom row drill" },
          { label: "All drills", href: "/drills/", keywords: "finger row key cluster code numpad drills" },
        ],
      },
      {
        id: "challenges",
        label: "Challenges",
        items: [
          { label: "Sprint", href: "/practice/?mode=time&duration=60&challenge=sp-60-60", keywords: "sprint challenge 60 seconds" },
          { label: "All challenges", href: "/challenges/", keywords: "goals speed accuracy stamina challenges" },
        ],
      },
      /* Moved here from Practice on 1 November (plans/parity.md, section
         11, item 2): games teach the same keys in another form. */
      {
        id: "games",
        label: "Games",
        items: [
          { label: "Catch the Word", href: "/practice/game/", keywords: "falling words game" },
          { label: "Typing Race", href: "/practice/race/", keywords: "race ghost game" },
          { label: "Boss Battle", href: "/practice/boss/", keywords: "boss battle hp game" },
          { label: "All games", href: "/games/", keywords: "every game mini-games play" },
        ],
      },
    ],
  },
  {
    id: "library",
    label: "Library",
    icon: "library",
    href: "/library/",
    page: {
      href: "/menu/library/",
      list: "all",
      description: "Everything in the library to read and type, in one list: today's picks, themed shelves, books, stories, speeches, quotes, poems, songs, word lists, and facts.",
    },
    /* Four groups since Speeches and Songs came (8 November 2026): a
       panel holds at most eight links in one group, or fourteen in four
       of at most five (scripts/check-menu-coverage.mjs). Wikipedia's
       articles are typed a page at a time, as books and speeches are, so
       they sit with the long texts; songs sit with the poems they are
       most like. Self-talk joined the short texts and Facts the word
       lists on 8 November 2026 (the owner: both in Library, the link
       limit raised as needed; plans/navigation.md, section 17). Today,
       the day's book, passage, fact and speech, is a group of one
       without a name at the top since 14 November 2026, when it left
       the home page for a page of its own (plans/quiet.md, section 7). */
    groups: [
      {
        id: "today",
        label: null,
        items: [
          { label: "Today", href: "/today/", keywords: "today's picks daily book passage fact speech of the day same for everyone" },
          /* Themed shelves (release 34): one row, which opens the list of
             shelves (src/shelves.njk; plans/content-modes.md, Quiet
             standard). */
          { label: "Shelves", href: "/shelves/", keywords: "themed shelves themes mysteries horror adventure science fiction comedy satire travel sea short reads ancient world" },
          /* The site's book (release 64): one book everyone types together
             this season, beside Today, the other thing the same for
             everyone. With accounts only, as its page: its progress comes
             from the account service. Compete's panel was full (eight
             rows), so it sits here, by the books. */
          ...(ACCOUNTS ? [
            { label: "This season's book", href: "/site-book/", keywords: "site book season book everyone together shared book chapter progress community reading" },
          ] : []),
        ],
      },
      {
        id: "long",
        label: "Long texts",
        items: [
          { label: "Books", href: "/library/", keywords: "public domain books project gutenberg classics novels" },
          { label: "Short stories", href: "/stories/", keywords: "short stories tales poe chekhov o henry maupassant standard ebooks" },
          { label: "Speeches", href: "/speeches/", keywords: "speeches orations addresses inaugural state of the union lincoln gettysburg sermons" },
          /* First and last lines of the books (release 27): one link, the
             page switches between the two lists. */
          { label: "First and last lines", href: "/first-lines/", keywords: "first lines last lines opening sentences closing sentences how books begin end famous openings" },
          { label: "Wikipedia", href: "/wikipedia/", keywords: "wikipedia articles encyclopedia featured article random vital articles search" },
        ],
      },
      {
        id: "short",
        label: "Short texts",
        items: [
          { label: "Quotes", href: "/quotes/", keywords: "quotes collection browse" },
          { label: "Idioms", href: "/idioms/", keywords: "idioms sayings meanings phrases" },
          { label: "Fables and parables", href: "/parables/", keywords: "aesop fables parables moral stories" },
          { label: "Self-talk", href: "/self-talk/", keywords: "self-talk affirmations encouragement stoic marcus aurelius epictetus emerson james allen" },
          /* Release 41: one Collections row, the plays first. */
          { label: "Collections", href: "/collections/", keywords: "collections plays scenes drama theater shakespeare marlowe moliere wilde chekhov synge shaw" },
        ],
      },
      {
        id: "verse",
        label: "Poems and songs",
        items: [
          { label: "Poetry", href: "/poetry/", keywords: "poems frost dickinson whitman shakespeare blake" },
          { label: "Songs", href: "/songs/", keywords: "songs lyrics folk songs ballads child ballads sea shanties cowboy songs burns gilbert and sullivan patriotic anthems" },
          /* Rhymes (notes/rhymes.md): the tongue twisters have no link of
             their own here; the Rhymes page, the Drills page, the site map
             and the search reach them. */
          { label: "Rhymes", href: "/rhymes/", keywords: "rhymes nursery rhymes mother goose limericks edward lear nonsense verse riddles tongue twisters" },
        ],
      },
      {
        id: "words",
        label: "Words and facts",
        items: [
          { label: "Word lists", href: "/wordlists/", keywords: "word lists languages code vocabulary english 1k 5k 10k" },
          { label: "Facts", href: "/facts/", keywords: "facts science trivia space human body animals plants earth weather oceans physics chemistry numbers inventions geography" },
        ],
      },
    ],
  },
  /* Compete: the ranked runs and their boards, in builds with accounts
     (the owner's request of 12 November 2026: Leaderboards and Ranked
     runs as items of their own in the bar, no longer inside You). The
     bar has five tabs with accounts on and four without (plans/quiet.md,
     decision 5). */
  ...(ACCOUNTS ? [{
    id: "compete",
    label: "Compete",
    icon: "trophy",
    href: "/leaderboards/",
    page: {
      href: "/menu/compete/",
      list: "all",
      description: "The leaderboards, the ranked runs, the rating, the site totals, and groups of friends, in one list.",
    },
    groups: [
      {
        id: "compete",
        label: null,
        items: [
          { label: "Leaderboards", href: "/leaderboards/", keywords: "ranked runs leaderboard boards rank top speeds" },
          /* One row for the five ranked runs (plans/quiet.md, section 7,
             answer 3): its page lists them, and a tap starts one. */
          { label: "Ranked runs", href: "/ranked/", keywords: "ranked run runs play ranked 15 seconds 60 seconds 50 words daily text of the year submit leaderboard same words for everyone" },
          /* Most improved (release 54, plans/boards.md, 54.3 A): a row of
             its own beside Ranked runs, with its own page. */
          { label: "Most improved", href: "/most-improved/", keywords: "most improved gain gains improvement progress weekly week beginner own speed average" },
          /* Weekly leagues (release 55, plans/boards.md, "Release 55"):
             a row of its own beside Most improved, with its own page. */
          { label: "Weekly leagues", href: "/leagues/", keywords: "weekly leagues league week board near your speed move up move down promotion bronze silver gold platinum diamond join" },
          /* The rating (release 37; plans/boards.md, Q7): a row of its
             own with its own page. */
          { label: "Rating", href: "/rating/", keywords: "rating season seasons tier tiers bronze silver gold platinum diamond quotes passages points" },
          /* Site totals (release 19): what everyone typed together. */
          { label: "Site totals", href: "/totals/", keywords: "site totals everyone community runs characters typed languages layouts" },
          /* Friend groups (release 39, F7): small groups of friends. */
          { label: "Groups", href: "/groups/", keywords: "groups friends group this week time typed together invite join" },
          /* A group race (release 41e): shown only to someone in a group
             (only: "group"), beside Groups (the owner, 15 November 2026). */
          { label: "Group race", href: "/groups/race/", only: "group", keywords: "group race friends same text one day" },
        ],
      },
    ],
  }] : []),
  {
    id: "you",
    label: "You",
    icon: "circle-user",
    href: "/stats/",
    tool: true,
    page: {
      href: "/menu/you/",
      list: "all",
      description: "Your stats, personal bests, highlights and notes, achievements, and settings, in one list.",
    },
    groups: [
      {
        id: "you",
        label: null,
        items: [
          /* The inbox (release 35, plans/boards.md, R1): the first row,
             with its count, in builds with accounts. A group of its own,
             so signed out it is hidden with the account's other rows. */
          ...(ACCOUNTS ? [
            { label: "Inbox", href: "/you/inbox/", note: "inbox", keywords: "inbox notices race notices reactions duels runs from friends beat my run" },
          ] : []),
          /* Messages (release 46, plans/boards.md): the messages sent from
             the contact page, with replies, after Inbox, in both builds.
             It begins the group of rows everyone sees, since a message
             needs no account (components/social.css keeps it shown
             signed out). */
          { label: "Messages", href: "/you/messages/", pageBreak: ACCOUNTS, keywords: "messages contact replies reply sent feedback thread" },
          /* The board (release 47, plans/boards.md): Ideas and problems,
             under You (owner, 15 November 2026), after Messages, in both
             builds: anyone may read it. */
          { label: "Ideas and problems", href: "/board/", keywords: "ideas problems board feature requests bugs suggestions planned building live things to type status" },
          { label: "Stats", href: "/stats/", note: "you", keywords: "your stats heatmap trend streak speed accuracy" },
          { label: "Personal bests", href: "/stats/#mode-bests", keywords: "best scores records personal best" },
          /* Highlights and notes (the owner's answer 9 of 7 November 2026:
             /highlights/, under You), beside Personal bests: the owner's
             decision of 8 November 2026 raised the panels' limit to 32
             links with accounts on (check-menu-coverage G) to keep both. */
          { label: "Highlights and notes", href: "/highlights/", keywords: "highlights notes highlighted passages quotes annotations reader export markdown" },
          { label: "Achievements", href: "/stats/#achievements-grid", keywords: "badges achievements" },
          /* Pinned (release 43, plans/boards.md): every pin, in its
             order, and Recent. In both builds: pins are kept in the
             profile. */
          { label: "Pinned", href: "/you/pinned/", keywords: "pinned pins pin shortcuts recent presets quick start my tests" },
          /* Your collections of quotes, a page of their own since 14
             November 2026 (plans/quiet.md, section 7, answer 4; the
             owner's answer of that day put the row here). */
          { label: "Your collections", href: "/you/collections/", keywords: "collections quote collections playlist lists of quotes poems idioms parables share warm-up" },
          { label: "Settings", href: "/settings/", pageBreak: true, keywords: "settings profile theme layout preferences export" },
          /* The account's pages (plans/quiet.md, the profiles board):
             Friends and Your public page in a group of their own, then
             Account. On the You page, signed out, these groups are not
             shown and one Sign in row stands for them (partials/you/
             header.njk; components/social.css, html[data-signed-in]). */
          ...(ACCOUNTS ? [
            { label: "Friends", href: "/you/friends/", pageBreak: true, keywords: "friends feed share follow following followers people block blocked handle" },
            /* Books together (release 39, plans/boards.md, F10). */
            { label: "Books together", href: "/you/books/", keywords: "books together type a book with a friend chapters reading together" },
            /* A rival (release 60, plans/boards.md): the switch, Find
               me a rival, and the rival once paired. */
            { label: "Rival", href: "/you/rival/", keywords: "rival rivals typist near your speed paired weekly speed practiced today compete anonymous" },
            { label: "Your public page", href: "/you/page/", keywords: "public page public profile show a public profile share pinned achievements favorites" },
            { label: "Account", href: "/you/account/", note: "account", pageBreak: true, keywords: "account sign in sign out sync passkey passkeys handle delete account" },
          ] : []),
        ],
      },
    ],
  },
];

/* One line of text links at the foot of every page, and the rows
   under "More" in the phone menu (decision 41; the owner's decisions of 8 November 2026 made
   it these six). The about page and the FAQ are sections of the guide
   now, the support page is gone because the site takes no payments, and
   the inbox is gone with its announcements. What's new, the public
   changelog, joined them after the guide in release 42 (plans/board.md). */
const footer = [
  { label: "Guide", href: "/guide/", keywords: "guide help how to use everything you need to know about faq questions answered" },
  { label: "What's new", href: "/changelog/", keywords: "what's new changelog changes updates recent release notes news feed rss" },
  { label: "Contact", href: "/contact/", keywords: "contact email feedback bug feature hello report support" },
  { label: "Privacy", href: "/privacy/", keywords: "privacy policy data privacy-first analytics no cookies" },
  { label: "Terms", href: "/terms/", keywords: "terms of use plain-english" },
  { label: "License", href: "/license/", keywords: "license cc0 public domain dedication copyright code open free third party credits" },
  { label: "Site map", href: "/sitemap/", keywords: "sitemap full index pages every page one list" },
];

/* A group's own page is its one link to an address of its own, such as
   /drills/, named as the group is: "All drills" reads "Drills". A link
   marked pageRow follows it (Training, after Lessons). */
const ownPages = (s) => s.groups.flatMap((g) => {
  const own = g.items.find((i) => /^\/[a-z-]+\/$/.test(i.href));
  return [...(own ? [{ ...own, label: g.label }] : []), ...g.items.filter((i) => i.pageRow)];
});

/* What a section's page holds (see `page` above): the filled button,
   the groups of rows, and both as one list of links, the button first.
   No link is written twice: each is one of the section's own. */
for (const s of sections) {
  if (!s.page) continue;
  const all = s.groups.flatMap((g) => g.items);
  const primary = all.find((i) => i.pagePrimary) || null;
  const listed = s.page.list === "groups"
    ? [{ id: s.id, label: null, items: ownPages(s) }]
    : s.groups.map((g) => ({ id: g.id, label: g.label, items: g.items }));
  /* A group's rows, cut into a new group without a name at each link
     marked pageBreak. A group left with no rows is not shown. */
  const groups = [];
  for (const g of listed) {
    let rows = null;
    for (const i of g.items.filter((x) => !x.pagePrimary)) {
      if (!rows) groups.push({ id: g.id, label: g.label, items: rows = [] });
      else if (i.pageBreak) groups.push({ id: `${g.id}-${groups.length + 1}`, label: null, items: rows = [] });
      rows.push(i);
    }
  }
  s.page.primary = primary;
  s.page.groups = groups;
  s.page.links = [...(primary ? [primary] : []), ...groups.flatMap((g) => g.items)];
}

const allItems = () => sections.flatMap((s) => s.groups.flatMap((g) => g.items.map((i) => ({ ...i, section: s }))));

/* The page an item page belongs to, for its one "back" link and its
   BreadcrumbList (plans/navigation.md, section 12). An item page is an
   address one level under a page the menus link, such as a book under
   /library/ or a word list under /wordlists/; its parent is named as the
   menu names it ("Books", "Word lists"). Every other page has none: the
   four menus, the bottom bar and the footer already say where it sits. */
const indexPages = new Map(allItems().filter((i) => /^\/[a-z-]+\/$/.test(i.href)).map((i) => [i.href, i.label]));
function parentOf(url) {
  const m = /^(\/[a-z-]+\/)[^/]+\/$/.exec(String(url || ""));
  if (!m || !indexPages.has(m[1])) return null;
  return { label: indexPages.get(m[1]), href: m[1] };
}

export default {
  sections,
  footer,
  /* The links the header shows as buttons of their own (see
     headerButton above), in the order the tools show them. */
  headerButtons: allItems().filter((i) => i.headerButton).map(({ section, ...i }) => i),
  /* For the templates: the header button whose page this is, or null. */
  headerButtonFor: (url) => allItems().find((i) => i.headerButton && i.href === url) || null,
  /* Lesson ids in teaching order, for /data/course-order.json: the
     browser fetches it only when somebody has passed a lesson. */
  courseOrder: ORDER,
  /* The site search's entries for every place the navigation names,
     with the section it sits in ("More" for the footer). */
  searchIndex: [
    ...allItems().map((i) => ({ title: i.label, url: i.href, section: i.section.label, keywords: i.keywords || "" })),
    ...footer.map((i) => ({ title: i.label, url: i.href, section: "More", keywords: i.keywords || "" })),
  ],
  /* The sections that have a page of their own, for src/menu.njk, the
     site map and the gates: four with accounts off, five with them on. */
  sectionPages: sections.filter((s) => s.page),
  /* For the templates: the section a page belongs to, from its path. */
  sectionOf,
  /* For the templates: an item page's parent, or null. */
  parentOf,
};
