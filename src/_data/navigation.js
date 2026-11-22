/* The navigation: five sections and the footer, in one place
   (plans/navigation.md, sections 4 and 6; the owner's decisions of 31
   October in plans/app.md, 9 to 12 and 40 to 44; release 76, the menu
   laid out again, plans/boards.md, M.1 to M.6 and N.1 to N.4).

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

   Since release 119 (plans/menus.md, the owner's answers of 21 November
   2026) every section is short lists one level deep: at most six
   groups, each with a title, a short line saying what it holds
   (`line`, written plainly and true in the build it is in), and at most
   six links (Play's Games, which lists every game, aside). Since release
   125 (the owner's decisions of 22 November 2026, plans/menus.md) the
   section's page lists every link again, under its group's title, one
   link to a row with a chevron, as Settings looks, so every link is two
   presses from the bar: a tab, then the link. From 768 px the header's
   panel shows all of a section's groups side by side as columns, each
   title over its links, as it did from release 76 to release 118 (M.6).

   A section's `page` is its section page (plans/quiet.md, decisions 5
   and 6, and N1 to N7): a page of its own at `page.href`. Its tab in
   the phone's bar is a plain link to it: no tab opens a sheet. A link
   marked pagePrimary is the filled button above the list and not a row
   (N1: Start typing, Next lesson). The template (src/menu.njk) and the
   gate (scripts/check-menu-coverage.mjs, J) read what is worked out at
   the end of this file: `page.primary`, `page.groups` and
   `page.links`. `page.description` is the page's
   description for search engines and link previews; the page itself
   shows no explanation.

   A section with `tool` is not in the header's row of section buttons:
   from 768 px it is an icon button at the right, among the tools, with
   its section's icon and the same panel (You, beside Settings: the
   owner's request of 7 November 2026). The bottom bar leaves it out
   (release 125, the owner: "You goes into the menu"): the phone menu
   holds its groups (partials/nav/phone-menu.njk), and /menu/you/ stays
   a page.

   For each link:
     label     the link's text, and nothing else (check-menu-subtext);
     href      where it goes;
     keywords  the old description words, for the site search only;
     pagePrimary
               the filled button above the list on its section's page
               (Start typing, Next lesson), and so not one of its rows;
     note      plain text the browser writes beside the link, never in
               it: "you" (streak, level and best speed), "account" (who
               is signed in), "inbox" (how many notices are new);
     signedIn  a row of the account's (Inbox, Friends, Account): on its
               section's page it shows only to someone signed in, where
               one Sign in row stands for them (partials/you/header.njk;
               a group of such rows alone goes with them);
     id        a hook for the browser: "next-lesson" has its address
               worked out from this browser's progress;
     headerButton
               the Lucide icon of a button of its own in the header's
               tools, at every width, so that section's panel leaves the
               link out: one address once in the header. None from
               plans/quiet.md, N6, until release 125, when Settings came
               back as an icon button beside You, and beside the Menu
               button on a phone (the owner, 22 November 2026); on the
               section's page and in the phone menu it stays in its
               group;
     panelTool in the header's panel, a row of its own after the groups,
               with the switches, so it is always in view (Settings,
               which opens over the page: panel-links.js); on the
               section's page and in the data it stays in its group;
     only      "group": shown, in the panel and on the section's page,
               only to someone signed in who is in a group
               ([data-group-only], components/social.css). No row uses it
               since release 76 moved Group race to each group's own rows
               inside Groups (M.4).
   Links only in builds with accounts are not in the list at all
   without them, so no page, menu or count can mention them. */

import site from "./site.js";
import lessons from "./lessons.js";
import { courseOrder } from "../assets/js/engine/course.js";
import games from "./games.js";
import { sectionOf } from "../assets/js/nav-current.js";

const ACCOUNTS = site.accounts.enabled;
const ORDER = courseOrder(lessons.map((l) => l.id));

/* The games, from src/_data/games.js, in its order, so a new game is a
   row of Play's Games group without a line here. The words the site
   search knows each by. Since release 125 (the owner, 22 November
   2026) Play is the games alone, in both builds: every game, Typing
   Race too, then All games. */
const GAME_WORDS = {
  catch: "falling words game",
  race: "race ghost game",
  boss: "boss battle hp game",
  storm: "punctuation storm falling fragments commas quotes dashes game",
  stars: "star shooter asteroids ship space shoot words game",
  golf: "typing golf par strokes holes scorecard backspace proverbs quotes accuracy game",
  skyline: "skyline guard cities missiles defend falling words launcher waves game",
};
const GAME_ROWS = games.map((g) => ({ label: g.title, href: g.url, keywords: GAME_WORDS[g.id] || `${g.title.toLowerCase()} game` }));

const sections = [
  {
    id: "practice",
    label: "Practice",
    icon: "keyboard",
    href: "/",
    page: {
      href: "/menu/practice/",
      description: "Every way to type a test here: the typing test, today's quote, dialogue, the dictionary, your texts, endurance, and dictation.",
    },
    /* Practice keeps the ways to type a test (release 76, N.2): Letter
       practice and Adaptive practice moved to Learn's Training group. */
    groups: [
      {
        id: "type",
        label: "Type a test",
        line: "Today's quote, dialogue, the dictionary, and your texts",
        items: [
          { label: "Start typing", href: "/", pagePrimary: true, keywords: "test typing test start begin timed words quote zen tape" },
          { label: "Today's quote", href: "/practice/?mode=quote&quote=daily", keywords: "daily quote one quote per day shared" },
          /* Dialogue (release 82): spoken lines from the library's books
             and short stories, a passage to a test. */
          { label: "Dialogue", href: "/practice/?mode=dialogue", keywords: "dialogue conversation spoken lines speech said characters books stories" },
          /* Dictionary (release 90): an entry of Webster's dictionary of
             1913 a test, its word, part of speech and first definition. */
          { label: "Dictionary", href: "/practice/?mode=dictionary", keywords: "dictionary definition definitions words meanings vocabulary webster word of the day today's word" },
          { label: "Your texts", href: "/custom/", keywords: "paste upload file chapter your own text" },
        ],
      },
      {
        id: "other",
        label: "Other ways to type",
        line: "Endurance, dictation, proverbs, riddles and more",
        items: [
          /* Endurance (release 25): long runs with splits. */
          { label: "Endurance", href: "/endurance/", keywords: "endurance long run stamina hour minutes splits marathon" },
          /* Dictation (release 26): the device reads, the text stays hidden. */
          { label: "Dictation", href: "/dictation/", keywords: "dictation listen hear voice spoken read aloud hidden text spelling" },
          /* More modes (releases 114 to 118): proverbs, riddles, numbers
             and dates, Morse code, fill in the blank. */
          { label: "More modes", href: "/modes/", keywords: "modes proverbs riddles numbers dates morse code fill in the blank puzzles" },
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
      description: "Your next lesson, and the lessons, training, drills, and challenges.",
    },
    groups: [
      {
        id: "lessons",
        label: "Lessons",
        line: "Your next lesson, and the whole course",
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
          /* The tour (release 120): ?tour starts it, or picks it up
             where it stopped (tour/tour.js). */
          { label: "Take the tour", href: "/?tour", keywords: "tour take the tour walk through show me around new here getting started help" },
        ],
      },
      /* Training's one home (release 76, N.2): the letters course and
         adaptive practice, moved here from Practice, with Training, the
         lessons page's other view (release 24). */
      {
        id: "training",
        label: "Training",
        line: "Letter practice, adaptive practice, and training",
        items: [
          { label: "Letter practice", href: "/practice/?mode=letters", keywords: "letters unlock new letter focus letter one at a time beginner learn guided lessons" },
          { label: "Adaptive practice", href: "/practice/?mode=adaptive", keywords: "weak keys letter pairs personalized adaptive" },
          { label: "Training", href: "/lessons/?view=training", keywords: "training adaptive letters unlock focus letter target speed accuracy" },
        ],
      },
      {
        id: "drills",
        label: "Drills",
        line: "The home, top, and bottom rows, and every drill",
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
        line: "A sprint, and every challenge",
        items: [
          { label: "Sprint", href: "/practice/?mode=time&duration=60&challenge=sp-60-60", keywords: "sprint challenge 60 seconds" },
          { label: "All challenges", href: "/challenges/", keywords: "goals speed accuracy stamina challenges" },
        ],
      },
      /* Together (accounts only): friend groups, teams, classes and
         families, Compete's until release 125, moved to Learn at the
         owner's word of 22 November 2026 ("Teams, classes and families
         doesn't seem to fit the Compete theme"). */
      ...(ACCOUNTS ? [
        /* Together: friend groups (release 39, F7), whose own rows hold
           what a group does, its race among them (M.4), and teams by
           bandana color (release 65). */
        {
          id: "together",
          label: "Together",
          line: "Groups, teams, classes, and families",
          items: [
            { label: "Groups", href: "/groups/", keywords: "groups friends group this week time typed together invite join group race reading league bracket relay boss" },
            { label: "Teams", href: "/teams/", keywords: "teams team bandana color red gold green blue week score choose for me" },
            /* Classes (release 75) and Families (release 70), beside Groups
               (S.7 A, 70.6 A). */
            { label: "Classes", href: "/classes/", keywords: "classes class teacher pupils school code set work lessons" },
            { label: "Families", href: "/families/", keywords: "families family household parent child children code goal set work" },
          ],
          },
      ] : []),
    ],
  },
  {
    id: "library",
    label: "Library",
    icon: "library",
    href: "/library/",
    page: {
      href: "/menu/library/",
      description: "Everything in the library to read and type: today's picks, themed shelves, books, stories, speeches, quotes, poems, songs, word lists, and facts.",
    },
    /* Library's groups as drawn (release 76, N.4). Wikipedia's articles
       are typed a page at a time, as books and speeches are, so they sit
       with the long texts; songs sit with the poems they are most like.
       Self-talk joined the short texts and Facts the word lists on 8
       November 2026 (plans/navigation.md, section 17). */
    groups: [
      {
        /* Browse (N.1; "The whole site" until release 125, renamed at
           the owner's ask of 22 November 2026, its id kept so
           /menu/library/#site still lands): what is the same for
           everyone. Today,
           the day's book, passage, fact and speech (plans/quiet.md,
           section 7); the themed shelves (release 34); with accounts,
           the book everyone types together this season (release 64);
           and the site totals, which left Compete (N.1, the owner's
           ask). */
        id: "site",
        label: "Browse",
        line: ACCOUNTS ? "Today's picks, shelves, and this season's book" : "Today's picks and the themed shelves",
        items: [
          { label: "Today", href: "/today/", keywords: "today's picks daily book passage fact speech of the day same for everyone" },
          { label: "Shelves", href: "/shelves/", keywords: "themed shelves themes mysteries horror adventure science fiction comedy satire travel sea short reads ancient world" },
          ...(ACCOUNTS ? [
            { label: "This season's book", href: "/site-book/", keywords: "site book season book everyone together shared book chapter progress community reading" },
          ] : []),
        ],
      },
      {
        id: "long",
        label: "Long texts",
        line: "Books, stories, speeches, first lines, and Wikipedia",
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
        line: "Quotes, idioms, fables, self-talk, and plays",
        items: [
          { label: "Quotes", href: "/quotes/", keywords: "quotes collection browse" },
          { label: "Idioms", href: "/idioms/", keywords: "idioms sayings meanings phrases" },
          { label: "Fables and parables", href: "/parables/", keywords: "aesop fables parables moral stories" },
          { label: "Self-talk", href: "/self-talk/", keywords: "self-talk affirmations encouragement stoic marcus aurelius epictetus emerson james allen" },
          /* Plays, a row of their own (owner, 17 November 2026): the
             Collections page held them alone, and goes to /plays/. */
          { label: "Plays", href: "/plays/", keywords: "plays scenes drama theater shakespeare marlowe moliere wilde chekhov synge shaw collections" },
        ],
      },
      {
        id: "verse",
        label: "Poems and songs",
        line: "Poetry, songs, and rhymes",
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
        line: "Word lists and facts",
        items: [
          { label: "Word lists", href: "/wordlists/", keywords: "word lists languages code vocabulary english 1k 5k 10k" },
          { label: "Facts", href: "/facts/", keywords: "facts science trivia space human body animals plants earth weather oceans physics chemistry numbers inventions geography" },
        ],
      },
    ],
  },
  /* Play (release 119, plans/menus.md, answer 2): the games, in both
     builds, as the games are free for everyone. Since release 125 (the
     owner, 22 November 2026: "make the new button Play and the other
     button Compete") Play is the games alone, every one from
     src/_data/games.js, Typing Race too, and All games; what is ranked
     or shared went back to Compete. */
  {
    id: "play",
    label: "Play",
    icon: "gamepad-2",
    href: "/games/",
    page: {
      href: "/menu/play/",
      description: "Every game here, in one list.",
    },
    groups: [
      {
        id: "games",
        label: "Games",
        /* From the data, so it stays true as games come: the first
           game and the last. */
        line: `Every game, from ${GAME_ROWS[0].label} to ${GAME_ROWS[GAME_ROWS.length - 1].label}`,
        items: [
          ...GAME_ROWS,
          { label: "All games", href: "/games/", keywords: "every game mini-games play" },
        ],
      },
    ],
  },
  /* Compete (release 76, M.1 to M.4; Play's from release 119 until
     release 125, when the owner chose Compete again, 22 November 2026:
     "I like Compete better than Play"): the open duels, the
     leaderboards and this week's events. A section of the build with
     accounts only: without them it has nothing to hold, and no tab. */
  ...(ACCOUNTS ? [{
    id: "compete",
    label: "Compete",
    icon: "trophy",
    href: "/leaderboards/",
    page: {
      href: "/menu/compete/",
      description: "Open duels, the leaderboards, ranked runs, the rating, the weekly leagues, the weekly hour, and your rival.",
    },
    groups: [
      /* An open duel (release 97), whose page makes one when it is
         asked to. */
      {
        id: "duels",
        label: "Duels",
        line: "Make a duel anyone can take",
        items: [
          { label: "Open duel", href: "/d/", keywords: "open duel duels challenge link anyone race the same text faster seven days qr code" },
        ],
      },
      {
        id: "leaderboards",
        label: "Leaderboards",
        line: "The boards, ranked runs, the rating, and the weekly leagues",
        items: [
          { label: "Leaderboards", href: "/leaderboards/", keywords: "ranked runs leaderboard boards rank top speeds" },
          /* One row for the ranked runs (plans/quiet.md, section 7,
             answer 3): its page lists them, and a tap starts one. */
          { label: "Ranked runs", href: "/ranked/", keywords: "ranked run runs play ranked 15 seconds 60 seconds 50 words daily text of the year submit leaderboard same words for everyone" },
          /* The rating (release 37; plans/boards.md, Q7). */
          { label: "Rating", href: "/rating/", keywords: "rating season seasons tier tiers bronze silver gold platinum diamond quotes passages points" },
          /* Most improved (release 54, 54.3 A). */
          { label: "Most improved", href: "/most-improved/", keywords: "most improved gain gains improvement progress weekly week beginner own speed average" },
          /* Weekly leagues (release 55). */
          { label: "Weekly leagues", href: "/leagues/", keywords: "weekly leagues league week board near your speed move up move down promotion bronze silver gold platinum diamond join" },
        ],
      },
      /* This week (release 76, M.3): the weekly hour (release 63) and a
         rival (release 60), paired a week at a time, with their values
         written on Compete's page (lb/compete-values.js: the hour's
         countdown from the clock alone, the rival's day only signed
         in). */
      {
        id: "week",
        label: "This week",
        line: "The weekly hour and your rival",
        items: [
          { label: "Weekly hour", href: "/weekly-hour/", keywords: "weekly hour typing hour sunday same text everyone one hour countdown" },
          { label: "Your rival", href: "/you/rival/", keywords: "rival rivals typist near your speed paired weekly speed practiced today compete anonymous" },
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
      description: "Your Field Post and dispatches, stats, personal bests, achievements, highlights and notes, pins, collections, your picture, and settings.",
    },
    groups: [
      {
        id: "messages",
        /* The Field Post and Dispatches (the owner, 22 November 2026:
           "Change messages to dispatches too." "Inbox is Field Post");
           the group's id and every address stay. */
        label: "Dispatches",
        line: "Your dispatches, and the board of ideas and problems",
        items: [
          /* The inbox (release 35, plans/boards.md, R1), with its count,
             in builds with accounts. */
          ...(ACCOUNTS ? [
            { label: "Field Post", href: "/you/inbox/", note: "inbox", signedIn: true, keywords: "field post inbox dispatches notices race notices reactions duels runs from friends beat my run welcome" },
          ] : []),
          /* Messages (release 46): the messages sent from the contact
             page, with replies, in both builds: a message needs no
             account. */
          { label: "Dispatches", href: "/you/messages/", keywords: "dispatches messages contact replies reply sent feedback thread" },
          /* The board (release 47): Ideas and problems, in both builds:
             anyone may read it. */
          { label: "Ideas and problems", href: "/board/", keywords: "ideas problems board feature requests bugs suggestions planned building live things to type status" },
        ],
      },
      {
        id: "progress",
        label: "Your progress",
        line: "Stats, personal bests, achievements, and highlights",
        items: [
          { label: "Stats", href: "/stats/", note: "you", keywords: "your stats heatmap trend streak speed accuracy" },
          { label: "Personal bests", href: "/stats/#mode-bests", keywords: "best scores records personal best" },
          { label: "Achievements", href: "/stats/#achievements-grid", keywords: "badges achievements" },
          /* Highlights and notes (the owner's answer 9 of 7 November 2026). */
          { label: "Highlights and notes", href: "/highlights/", keywords: "highlights notes highlighted passages quotes annotations reader export markdown" },
          /* A private progress link (release 73), also reached from
             Stats' list of reports. It needs no sign-in (73.2 A), so it
             shows signed out too. */
          ...(ACCOUNTS ? [
            { label: "Share my progress", href: "/you/progress-link/", keywords: "share my progress progress link read-only link teacher parent friend weakest keys" },
          ] : []),
        ],
      },
      /* The account's people (plans/quiet.md, the profiles board). */
      ...(ACCOUNTS ? [{
        id: "people",
        label: "People",
        line: "Friends, books together, and your public page",
        items: [
          { label: "Friends", href: "/you/friends/", signedIn: true, keywords: "friends feed share follow following followers people block blocked handle" },
          /* Books together (release 39, F10). */
          { label: "Books together", href: "/you/books/", signedIn: true, keywords: "books together type a book with a friend chapters reading together" },
          { label: "Your public page", href: "/you/page/", signedIn: true, keywords: "public page public profile show a public profile share pinned achievements favorites" },
        ],
      }] : []),
      {
        id: "yours",
        label: "Yours",
        line: "Pins, your collections, and your picture",
        items: [
          /* Pinned (release 43): every pin, in its order, and Recent. */
          { label: "Pinned", href: "/you/pinned/", keywords: "pinned pins pin shortcuts recent presets quick start my tests" },
          /* Your collections of quotes (plans/quiet.md, section 7, answer 4). */
          { label: "Your collections", href: "/you/collections/", keywords: "collections quote collections playlist lists of quotes poems idioms parables share warm-up" },
          /* Your picture (release 38, A5), in both builds. On the You
             page its row shows the picture (pages/you-picture-row.js). */
          { label: "Your picture", href: "/you/picture/", keywords: "picture avatar gorilla face bandana background picture book cover" },
        ],
      },
      {
        id: "account",
        label: "Account",
        line: ACCOUNTS ? "Your account, and settings" : "Theme, sound, keyboard, and the rest",
        items: [
          ...(ACCOUNTS ? [
            { label: "Account", href: "/you/account/", note: "account", signedIn: true, keywords: "account sign in sign out sync passkey passkeys handle delete account" },
          ] : []),
          { label: "Settings", href: "/settings/", headerButton: "settings", keywords: "settings profile theme layout preferences export" },
        ],
      },
    ],
  },
];

/* One line of text links at the foot of every page, and the rows
   under "More" in the phone menu (decision 41). The about page and the
   FAQ are sections of the guide, the support page is gone because the
   site takes no payments, and the inbox is gone with its announcements.
   What's new, the public changelog, joined them in release 42 (plans/board.md). Since release 76 (N.3) it is five links
   on one line: Terms and License moved to the site map and to a line at
   the foot of the privacy page. The Guide left the footer on 22 November
   2026 (the owner: "Get rid of guide on the footer"): the Guide is in
   the phone menu's More rows only (menuOnly), "I'm good with it just
   there". */
/* The owner's renames of 22 November 2026, words only, every address
   kept: Guide is the Field Manual, What's new is The Wire ("whats new
   is now The Wire"), Contact is the Dead Drop, Site totals is Strength
   in Numbers, and Site map is Terrain. Each keeps its old name among
   its keywords, so search still finds it. */
const footer = [
  { label: "Field Manual", href: "/guide/", menuOnly: true, keywords: "field manual guide help how to use everything you need to know about faq questions answered" },
  { label: "The Wire", href: "/changelog/", keywords: "the wire what's new whats new changelog changes updates recent release notes news feed rss" },
  { label: "Dead Drop", href: "/contact/", keywords: "dead drop contact email feedback bug feature hello report support" },
  { label: "Privacy", href: "/privacy/", keywords: "privacy policy data privacy-first analytics no cookies" },
  /* Site totals (release 19), in the footer since 22 November 2026 (the
     owner): what everyone typed together, with accounts only. */
  ...(ACCOUNTS ? [{ label: "Strength in Numbers", href: "/totals/", keywords: "strength in numbers site totals everyone community runs characters typed languages layouts" }] : []),
  { label: "Terrain", href: "/sitemap/", keywords: "terrain site map sitemap full index pages every page one list terms of use license" },
];

/* What a section's page holds (see `page` above): the filled button,
   then each group under its title, with every one of its links as a
   row (release 125, the owner's decision of 22 November 2026: two
   presses from the bar, a tab and then a link). No link is written
   twice on one page: each is one of the section's own. A group left
   with no links is not shown. A group whose links are all the
   account's (signedIn) goes with them signed out. A group's id is its
   anchor on the section's page, /menu/<section>/#<group>, where the
   group pages of release 119 now redirect (src/_redirects).

   page.groups     the groups: id, label, line (the header's panel shows
                   it; the section's page does not), items (its links,
                   the button left out), primary and signedIn;
   page.links      every link of the section, the button first;
   page.panel      the header's panel: its groups (as page.groups, less
                   the links marked panelTool), shown side by side as
                   columns, each with its button first where it has one,
                   and its tools (those). */
for (const s of sections) {
  if (!s.page) continue;
  const all = s.groups.flatMap((g) => g.items);
  const primary = all.find((i) => i.pagePrimary) || null;
  const groups = s.groups
    .map((g) => ({
      id: g.id, label: g.label, line: g.line,
      primary: g.items.find((i) => i.pagePrimary) || null,
      items: g.items.filter((i) => !i.pagePrimary),
    }))
    .filter((g) => g.items.length);
  for (const g of groups) g.signedIn = g.items.every((i) => i.signedIn);
  s.page.primary = primary;
  s.page.groups = groups;
  s.page.links = [...(primary ? [primary] : []), ...groups.flatMap((g) => g.items)];
  const panelGroups = groups
    .map((g) => ({ ...g, items: g.items.filter((i) => !i.panelTool && !i.headerButton) }))
    .filter((g) => g.items.length || g.primary);
  s.page.panel = { groups: panelGroups, tools: all.filter((i) => i.panelTool && !i.headerButton) };
}

const allItems = () => sections.flatMap((s) => s.groups.flatMap((g) => g.items.map((i) => ({ ...i, section: s }))));

/* The page an item page belongs to, for its one "back" link and its
   BreadcrumbList (plans/navigation.md, section 12). An item page is an
   address one level under a page the menus link, such as a book under
   /library/ or a word list under /wordlists/; its parent is named as the
   menu names it ("Books", "Word lists"). Every other page has none: the
   menus, the bottom bar and the footer already say where it sits. */
const indexPages = new Map(allItems().filter((i) => /^\/[a-z-]+\/$/.test(i.href)).map((i) => [i.href, i.label]));
/* A page of Settings' groups (release 128) is not an item: it carries
   its own way back to the list, which also leads out of a sub-page. */
const OWN_WAY_BACK = new Set(["/settings/"]);
function parentOf(url) {
  const m = /^(\/[a-z-]+\/)[^/]+\/$/.exec(String(url || ""));
  if (!m || !indexPages.has(m[1]) || OWN_WAY_BACK.has(m[1])) return null;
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
     site map and the gates: Practice, Learn, Library, Play, Compete
     with accounts, and You. */
  sectionPages: sections.filter((s) => s.page),
  /* The phone's bar (release 125, the owner, 22 November 2026): every
     section page but You's, whose links are in the phone menu: Practice,
     Learn, Library, Play and, with accounts, Compete. */
  barSections: sections.filter((s) => s.page && !s.tool),
  /* You's section, whose groups the phone menu lists (release 125). */
  youSection: sections.find((s) => s.id === "you"),
  /* For the templates: the section a page belongs to, from its path. */
  sectionOf,
  /* For the templates: an item page's parent, or null. */
  parentOf,
};

