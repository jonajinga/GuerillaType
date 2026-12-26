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

   For each section: its label, its id, the icon its tab uses,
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

   Since the owner's decision of 22 November 2026 ("I definitely want
   what I see in the design board, navigation the Apple way"; the board
   is recorded in plans/boards.md, "Navigation the Apple way") a
   section's panel and its page lead with its main places in large
   type, under a small title of their own (`lead`), with one small link
   under them (`under`), and then the rest of its groups in small type,
   each under its title: plain text links, no boxes, no chevrons. The
   board names the large places of Practice, Library and Play; Learn's
   and Compete's are the ones people use most by the same reasoning (a
   way in, the whole list, and the practice most come for).

   A section's `page` is its section page (plans/quiet.md, decisions 5
   and 6, and N1 to N7): a page of its own at `page.href`. Its tab in
   the phone's bar is a plain link to it: no tab opens a sheet. Start
   typing and Next lesson were filled buttons above the list (N1) until
   the Apple way made them the first of their sections' large places.
   The template (src/menu.njk) and the gate
   (scripts/check-menu-coverage.mjs, J) read what is worked out at the
   end of this file: `page.lead`, `page.groups` and `page.links`. `page.description` is the page's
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
     panel     the title of the column of its section's header panel
               it stands in (one of the section's `panelCols`), or
               "last" for the panel's last row (Play's All games; the
               other sections' last row is "Everything in <section>",
               their `everything`, a link to the page); `at` is its
               place in its column, 1 first. A column holds up to four
               links; Play's one column, Games, runs on into more. The
               section's page keeps every link either way (release
               188, the owner, November 28, 2026);
     big       one of its section's main places, shown first and in
               large type in the header's panel and on the section's
               page, under the section's `lead` title; the number is
               its place among them, 1 first (the owner, 22 November
               2026: the design board, "navigation the Apple way");
     under     the one small link under the large places, such as More
               modes under Practice's (the board's "Every mode");
     note      "inbox": your picture's menu writes how many notices
               are new beside the link; "assembly": the short form of
               the Assembly's line (site.assemblyShort), written by the
               build, a tooltip on You. No row on You shows a value
               (the owner, December 20, 2026);
     phoneMenu false: the phone menu leaves the row out of You's rows,
               as its More rows hold the same link (the Assembly);
     signedIn  a row of the account's (Inbox, Friends, Account): on its
               section's page it shows only to someone signed in, where
               one Sign in row stands for them (partials/you/header.njk;
               a group of such rows alone goes with them);
     id        a hook for the browser: "next-lesson" has its address
               worked out from this browser's progress;
     headerButton
               the icon of a button of its own in the header's
               tools, at every width, so that section's panel leaves the
               link out: one address once in the header. None from
               plans/quiet.md, N6, until release 125, when Settings came
               back as an icon button beside You, and beside the Menu
               button on a phone (the owner, 22 November 2026); on the
               section's page and in the phone menu it stays in its
               group. None since release 200: the header holds only
               your picture, and Settings is a button in its menu;
     icon      the icon of a row of your picture's menu;
     panelTool in the header's panel, a row of its own after the groups,
               with the switches, so it is always in view (Settings,
               which opens over the page: panel-links.js); on the
               section's page and in the data it stays in its group;
     only      "group": shown, in the panel and on the section's page,
               only to someone signed in who is in a group
               ([data-group-only], components/social.css). No row uses it
               since release 76 moved Group race to each group's own rows
               inside Groups (M.4).
   A group may also have `rest`: the title it takes once its large
   links are shown under the lead, for the links left in it (Play's
   Games, whose other games are More games).
   Links only in builds with accounts are not in the list at all
   without them, so no page, menu or count can mention them. */

import { withPlaceIcons } from "../../lib/icon-family.js";
import site from "./site.js";
import support from "./support.js";
import lessons from "./lessons.js";
import { courseOrder } from "../assets/js/engine/course.js";
import games from "./games.js";
import { sectionOf } from "../assets/js/nav-current.js";
import { RANKS } from "../assets/js/engine/rank.js";

const ACCOUNTS = site.accounts.enabled;
/* Your room (site.quarters.shown; put away on December 20, 2026): its menu item is in only while it is on. */
const QUARTERS = site.quarters.on;
/* The words the site search knows the Assembly by, its old name among
   them (the owner, 22 November 2026). */
const ASSEMBLY_WORDS = "feedback the assembly ideas and problems ideas problems board feature requests bugs suggestions suggest an idea report a problem vote votes planned building live things to type status";
const ORDER = courseOrder(lessons.map((l) => l.id));

/* The games, from src/_data/games.js, in its order, so a new game is a
   row of Play's Games group without a line here. The words the site
   search knows each by. Since release 125 (the owner, 22 November
   2026) Play is the games alone, in both builds: every game, Typing
   Race too, then All games. */
const GAME_WORDS = {
  catch: "falling words game defuse",
  race: "race ghost game",
  boss: "boss battle hp game",
  storm: "punctuation storm falling fragments commas quotes dashes game",
  stars: "star shooter asteroids ship space shoot words game",
  golf: "typing golf par strokes holes scorecard backspace proverbs quotes accuracy game",
  skyline: "skyline guard cities city towers missiles defend falling words launcher waves game",
  fire: "keep the fire campfire night watch wood creatures moth beetle boar gnats elder dawn survival waves cards flare game",
  fireworks: "fireworks rockets show sky volley finale town square harbor hill fair game",
  comingtolight: "coming to light picture photo painting story darkroom museum space game",
  starbystar: "star by star constellation constellations stars sky chart orion lion swan scorpion story myth firework game",
  worldbyworld: "world by world planet planets solar system sun moon mars jupiter saturn rings space titan europa game",
  offtheearth: "off the earth space history astronaut cosmonaut rocket orbit moon sputnik apollo spacewalk game",
  crew: "all hands crew airship balloon sky mail orders controls game",
  ciphers: "ciphers cipher code decode dispatch secret message cryptogram substitution letters puzzle daily game",
};
/* Play's large places, in the board's order (the owner, 22 November
   2026; the board's "new defense game" is Skyline Guard). */
const BIG_GAMES = { catch: 2, stars: 3, race: 4, boss: 5, skyline: 6 };
/* Play's panel lists the games in two groups, each with its
   icon (the menus' contents, December 10, 2026): Arcade, the games of
   falling words and aim, and Race and puzzle. A game new to
   src/_data/games.js joins Race and puzzle until it is placed here. A
   block holds four rows, so a game past the fourth of its block is
   reached through All games and by search (IN_PANEL). */
const GAME_ICONS = { catch: "arrow-down-to-line", stars: "star", skyline: "skyline", storm: "cloud-lightning", race: "car", boss: "crown", golf: "flag", ciphers: "key-round", fireworks: "sparkles", fire: "flame", starbystar: "star", worldbyworld: "worldbyworld", offtheearth: "offtheearth", crew: "allhands", comingtolight: "comingtolight" };
const ARCADE = ["catch", "stars", "skyline", "storm", "fire"];
const GAME_PLACE = (g) => (ARCADE.includes(g.id) ? { panel: "Arcade", at: ARCADE.indexOf(g.id) + 1 } : { panel: "Race and puzzle", at: games.filter((x) => !ARCADE.includes(x.id)).indexOf(g) + 1 });
const IN_PANEL = 4;
const GAME_ROWS = games.map((g) => ({ label: g.title, href: g.url, ...GAME_PLACE(g), icon: GAME_ICONS[g.id] || "gamepad-2", ...(BIG_GAMES[g.id] ? { big: BIG_GAMES[g.id] } : {}), keywords: GAME_WORDS[g.id] || `${g.title.toLowerCase()} game` }));

const sections = [
  {
    id: "practice",
    label: "Practice",
    everything: "Everything in Practice",
    panelCols: ["Ways to type", "Numbers", "Quizzes"],
    /* The menu's first step and its quick choices (the menus' contents,
       the owner, December 10, 2026: "For tests I'd like to see the
       menus offer quick choices too like Time | 15 - 30 - 60 - Custom").
       `first` is one card over the menu; `quick` is rows of small
       links, each a test ready to type. A choice named Custom opens the
       typing page with that length's own field ready (`custom`). Today's
       mission leads Practice with its count, which the browser writes
       (plans/menu-overhaul.md, section 15). */
    first: { id: "mission", label: "Today's mission", href: "/you/missions/", icon: "target" },
    quick: {
      title: "Start a test", href: "/",
      rows: [
        { label: "Time", unit: "seconds", chips: [["15", "/practice/?mode=time&duration=15"], ["30", "/practice/?mode=time&duration=30"], ["60", "/practice/?mode=time&duration=60"], ["120", "/practice/?mode=time&duration=120"], ["Custom", "/practice/?mode=time&custom=duration"]] },
        { label: "Words", chips: [["10", "/practice/?mode=words&words=10"], ["25", "/practice/?mode=words&words=25"], ["50", "/practice/?mode=words&words=50"], ["100", "/practice/?mode=words&words=100"], ["Custom", "/practice/?mode=words&custom=words"]] },
        { label: "Quote", chips: [["Short", "/practice/?mode=quote&quote=short"], ["Medium", "/practice/?mode=quote&quote=medium"], ["Long", "/practice/?mode=quote&quote=long"], ["Today's", "/practice/?mode=quote&quote=daily"]] },
      ],
    },
    icon: "keyboard",
    href: "/",
    /* The board's own words and order (the owner, 22 November 2026). */
    lead: "Type a test",
    page: {
      href: "/menu/practice/",
      description: "Every way to type a test here: the typing test, today's quote, dialogue, your texts, endurance, dictation, 911 calls, and every mode, from pi to Morse code.",
    },
    /* Practice keeps the ways to type a test (release 76, N.2): Letter
       practice and Adaptive practice moved to Learn's Training group. */
    groups: [
      {
        id: "type",
        label: "Type a test",
        line: "Today's quote, dialogue, and your texts",
        items: [
          { label: "Start typing", href: "/", big: 1, keywords: "test typing test start begin timed words quote zen tape" },
          { label: "Today's quote", href: "/practice/?mode=quote&quote=daily", big: 2, keywords: "daily quote one quote per day shared" },
          /* Dialogue (release 82): spoken lines from the library's books
             and short stories, a passage to a test. Since release 267 it
             opens the dialogue page, every work's exchanges in order
             (plans/dialogue.md, DL2), as the Library's Dialogue does: one
             label, one place. The mode stays on the mode bar. */
          { label: "Dialogue", href: "/dialogue/", panel: "Ways to type", at: 4, icon: "message-square-quote", big: 4, keywords: "dialogue conversation conversations exchanges spoken lines speech said characters books stories" },
          { label: "Your texts", href: "/texts/", panel: "Ways to type", at: 1, icon: "file-plus", big: 3, keywords: "paste upload file chapter your own text" },
        ],
      },
      {
        id: "other",
        label: "Other ways to type",
        line: "Endurance, dictation, and a dispatcher's calls",
        items: [
          /* Endurance (release 25): long runs with splits. */
          { label: "Endurance", href: "/endurance/", panel: "Ways to type", at: 2, icon: "hourglass", keywords: "endurance long run stamina hour minutes splits marathon" },
          /* Dictation (release 26): the device reads, the text stays hidden. */
          { label: "Dictation", href: "/dictation/", panel: "Ways to type", at: 3, icon: "ear", keywords: "dictation listen hear voice spoken read aloud hidden text spelling" },
          /* 911 dispatcher (release 265): a made-up caller in the device's
             voice, and the key facts typed into a dispatcher's fields. */
          { label: "911 dispatcher", href: "/dispatcher/", keywords: "911 dispatcher emergency call taker dispatch listen voice address callback number fields tab data entry phonetic alphabet" },
          /* Every mode (releases 114 to 118 as More modes; renamed in
             release 185, the owner's decision 16 of 24 November 2026):
             the list of every mode, the small link under Type a test. */
          { label: "Every mode", href: "/modes/", panel: "last", under: true, keywords: "every mode more modes all modes proverbs riddles numbers dates morse code fill in the blank puzzles mental math arithmetic number pad data entry recipes cooking fractions measures quizzes word ladder endless runs sprints" },
        ],
      },
      /* The modes brought forward (release 185; art/more-modes/plan.md,
         decisions 16 and 17, the owner, 24 November 2026: "we can
         definitely expand this menu here"). Each link opens its mode
         straight in the typing test, as a row of Every mode does. */
      {
        id: "endless",
        label: "Endless runs",
        line: "Pi, counting, and the alphabet",
        items: [
          { label: "Pi", href: "/practice/?mode=pi", keywords: "pi digits endless run 3.14 constant memory pi day sudden death" },
          { label: "Count up", href: "/practice/?mode=count", keywords: "count up counting numbers one two three endless run" },
          { label: "Primes", href: "/practice/?mode=primes", keywords: "primes prime numbers counting endless run" },
          { label: "Roman numerals", href: "/practice/?mode=roman", keywords: "roman numerals counting i v x l c d m endless run" },
          { label: "The alphabet", href: "/practice/?mode=alphabet", keywords: "the alphabet a to z sprint backward fastest finish" },
          { label: "The periodic table", href: "/practice/?mode=periodic", keywords: "the periodic table elements in order hydrogen sprint chemistry" },
        ],
      },
      {
        id: "numbers",
        label: "Numbers",
        line: "Sums in your head, and numbers in words",
        items: [
          { label: "Mental math", href: "/practice/?mode=math", panel: "Numbers", at: 2, icon: "calculator", keywords: "mental math arithmetic sums addition subtraction multiplication division problems" },
          { label: "Numbers and dates", href: "/practice/?mode=numbers", panel: "Numbers", at: 3, icon: "hash", keywords: "numbers and dates years figures in words spelled out" },
          /* Release 217 (plans/modes.md, item 1). */
          { label: "Number pad", href: "/practice/?mode=numpad", panel: "Numbers", at: 1, icon: "grid-3x3", keywords: "number pad numpad ten key 10-key data entry figures keystrokes per hour kph decimals ledger" },
        ],
      },
      {
        id: "quizzes",
        label: "Quizzes",
        line: "Capitals, elements, spelling, chains, and ladders",
        items: [
          { label: "Capitals", href: "/practice/?mode=capitals", panel: "Quizzes", at: 2, icon: "globe", keywords: "capitals capital cities countries geography quiz" },
          { label: "Element symbols", href: "/practice/?mode=elements", keywords: "element symbols elements chemistry periodic quiz" },
          { label: "Spelling bee", href: "/practice/?mode=spelling", panel: "Quizzes", at: 1, icon: "case-lower", keywords: "spelling bee hear a word spoken spell quiz" },
          { label: "Word chain", href: "/practice/?mode=chain", panel: "Quizzes", at: 3, icon: "link", keywords: "word chain last letter words game chain" },
          /* Release 263 (plans/modes.md, item 4). */
          { label: "Word ladder", href: "/practice/?mode=ladder", keywords: "word ladder doublets one letter at a time change a letter cold warm daily puzzle steps game" },
        ],
      },
      {
        id: "sayings",
        label: "Words and sayings",
        line: "Fill in the blank and Morse code",
        items: [
          /* Proverbs and Riddles went to the Library as lists (release
             215); their modes stay on the mode bar and on Every mode. */
          { label: "Fill in the blank", href: "/practice/?mode=blank", panel: "Quizzes", at: 4, icon: "text-cursor-input", keywords: "fill in the blank missing word quote sentence" },
          { label: "Morse code", href: "/practice/?mode=morse", keywords: "morse code dots dashes tones letters" },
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
    everything: "Everything in Compete",
    panelCols: ["Head to head", "Leaderboards", "Games"],
    /* Play (plans/competing.md, release 1): one press to a rated text of
       the kind last typed rated, a medium quote at first. Signed out it
       is the same kind of text unranked (`unranked`), as the choices
       below are. nav.js writes the remembered kind into the address.
       On Compete's page only (`pageOnly`): the header's panels are one
       height (release 188), and Compete's is full; there the P key is
       Play (shortcuts.js). */
    first: { id: "play", label: "Play", href: "/practice/?ranked=quote-medium", unranked: "/practice/?mode=quote&quote=medium", icon: "play", pageOnly: true },
    /* Compete's page (plans/competing.md, release 3, its second part;
       the coordinating session in the owner's place, December 25, 2026):
       the person's standing and Play, Race under them, what is on now,
       the leaderboards, and Everything in Compete, which holds every
       other link. The header's panel keeps the menu below. `now` rows
       start their run at a press; `unranked` is where one leads for a
       visitor not signed in, and `signedIn` rows show only signed in.
       lb/compete-values.js writes the time left beside them. */
    front: {
      race: { label: "Race", href: "/race/", icon: "radio" },
      now: {
        label: "On now",
        items: [
          { label: "Daily 50 words", href: "/practice/?ranked=daily", unranked: "/practice/?mode=words&words=50&lang=en-1k&daily=daily" },
          { label: "Weekly challenge", href: "/practice/?ranked=weekly", signedIn: true },
          { label: "Weekly hour", href: "/weekly-hour/" },
          /* This week's rival, for someone signed in. It keeps every place
             of the header two presses away on a phone (check-menu-coverage, H). */
          { label: "Your rival", href: "/you/rival/", signedIn: true },
        ],
      },
      more: [{ label: "Leaderboards", href: "/leaderboards/", icon: "list-ordered" }],
    },
    /* Ranked runs next, as choices: a press starts the run. Signed out
       the same test starts unranked, and one quiet line offers to sign
       in (`join`); nothing waits on it. A choice is its words, the
       ranked run's address, and the same test unranked, which nav.js
       puts in its place for a visitor who is not signed in (the
       addresses ranked-run.js offers as the ordinary test). The weekly
       challenge's passage has no unranked address, so that one choice
       shows to someone signed in only (its fourth value). */
    quick: {
      title: "Ranked runs", href: "/ranked/", join: true,
      rows: [
        { label: "Today", chips: [["Daily 50 words", "/practice/?ranked=daily", "/practice/?mode=words&words=50&lang=en-1k&daily=daily"], ["Weekly challenge", "/practice/?ranked=weekly", "", true]] },
        { label: "Time", unit: "seconds", chips: [["15", "/practice/?ranked=time-15", "/practice/?mode=time&duration=15"], ["30", "/practice/?ranked=time-30", "/practice/?mode=time&duration=30"], ["60", "/practice/?ranked=time-60", "/practice/?mode=time&duration=60"], ["120", "/practice/?ranked=time-120", "/practice/?mode=time&duration=120"]] },
        { label: "Words", chips: [["10", "/practice/?ranked=words-10", "/practice/?mode=words&words=10"], ["25", "/practice/?ranked=words-25", "/practice/?mode=words&words=25"], ["50", "/practice/?ranked=words-50", "/practice/?mode=words&words=50"], ["100", "/practice/?ranked=words-100", "/practice/?mode=words&words=100"]] },
      ],
    },
    icon: "trophy",
    href: "/leaderboards/",
    /* Compete's large places, by likely use (the owner, 22 November
       2026: "Compete should be its own navbar and bottom bar button too
       with the most commonly used/likely used ranked runs and what
       not"): Ranked runs, Leaderboards, Weekly leagues and Open duel;
       the rest small. */
    lead: "Compete with others",
    page: {
      href: "/menu/compete/",
      description: "Live races, duels, the leaderboards, ranked runs, the rating, the weekly leagues, the weekly hour, and your rival.",
    },
    groups: [
      /* An open duel (release 97), whose page makes one when it is
         asked to. */
      {
        /* Head to head (release 537; plans/races-more.md, section 3, the
           owner's answer of December 16, 2026): live races and duels,
           first among Compete's groups. The id stays "duels", so
           /menu/compete/#duels still lands. */
        id: "duels",
        label: "Head to head",
        line: "Live races, your duels, and your record",
        items: [
          /* The Race page (release 537): what a live race is, Make a race,
             and a field for a race's code. Compete's first large place. */
          { label: "Race", href: "/race/", panel: "Head to head", at: 1, icon: "radio", big: 1, keywords: "race live race racing race now live duel same text same time cursors lobby code join watch group race friends" },
          /* Duels (release 417, D6): what waits for you, your duels, your
             record and the open duels. It was Open duels. */
          { label: "Duels", href: "/d/", panel: "Head to head", at: 2, icon: "swords", big: 5, keywords: "open duels open duel duels challenge link anyone race the same text faster seven days qr code record rival waiting new duel" },
        ],
      },
      {
        id: "leaderboards",
        label: "Leaderboards",
        /* Once Leaderboards, Ranked runs and Weekly leagues are large,
           the rest are More boards, as Play's are More games (the
           owner's answer to the menu review, 22 November 2026). */
        rest: "More boards",
        line: "The boards, ranked runs, the rating, and the weekly leagues",
        items: [
          /* The three boards most looked at, by a reasoned estimate (the
             owner, December 10, 2026): rows of the menu alone
             (panelOnly), each the Leaderboards page with its board
             chosen. The page's own list and the search keep the one
             Leaderboards link. */
          { label: "60 seconds", href: "/leaderboards/?board=time-60", panel: "Leaderboards", at: 1, icon: "trophy", panelOnly: true, keywords: "60 seconds leaderboard board one minute ranked top speeds" },
          { label: "15 seconds", href: "/leaderboards/?board=time-15", panel: "Leaderboards", at: 2, icon: "zap", panelOnly: true, keywords: "15 seconds leaderboard board sprint ranked top speeds" },
          { label: "Daily 50 words", href: "/leaderboards/?board=daily", panel: "Leaderboards", at: 3, icon: "sun", panelOnly: true, keywords: "daily 50 words leaderboard board today ranked same words for everyone" },
          { label: "Leaderboards", href: "/leaderboards/", panel: "Leaderboards", at: 4, panelLabel: "All leaderboards", icon: "list-ordered", big: 3, keywords: "ranked runs leaderboard boards rank top speeds" },
          /* One row for the ranked runs (plans/quiet.md, section 7,
             answer 3): its page lists them, and a tap starts one. */
          { label: "Ranked runs", href: "/ranked/", big: 2, keywords: "ranked run runs play ranked 15 seconds 60 seconds 50 words daily text of the year submit leaderboard same words for everyone" },
          /* The rating (release 37; plans/boards.md, Q7). */
          { label: "Rating", href: "/rating/", keywords: "rating season seasons place points difficulty best runs quotes passages" },
          /* Most improved (release 54, 54.3 A). */
          { label: "Most improved", href: "/most-improved/", keywords: "most improved gain gains improvement progress weekly week beginner own speed average" },
          /* Weekly leagues (release 55): Rating's This week since
             plans/competing.md, release 4, at an address of its own. */
          { label: "Weekly leagues", href: "/rating/#week", panel: "Head to head", at: 3, icon: "flag", big: 4, keywords: "weekly leagues league week board near your rating move up move down promotion lowland foothill ridge highland summit join" },
          /* The game boards (plans/boards.md, "Game boards"). */
          { label: "Game boards", href: "/leaderboards/games/", keywords: "game boards games leaderboard leaderboards scores ciphers golf race boss storm star shooter skyline guard catch the word high score" },
          /* The endless runs' boards (plans/boards.md, "Endless runs"), with accounts, as Game boards is. Back in the menu since release 185: the owner, 24 November 2026, answer A4 (notes/decisions-2026-11-24.md), after release 183's gate had left it to a breadcrumb; Compete's Leaderboards group holds seven links for it. */
          { label: "Endless boards", href: "/leaderboards/endless/", keywords: "endless boards endless runs pi digits pi day e golden ratio square root count up primes roman numerals alphabet sprint sudden death leaderboard" },
        ],
      },
      /* This week (release 76, M.3): the weekly hour (release 63) and a
         rival (release 60), measured a week at a time, with their values
         written on Compete's page (lb/compete-values.js: the hour's
         countdown from the clock alone, the rival's day only signed
         in). */
      {
        id: "week",
        label: "This week",
        line: "The weekly hour and your rival",
        items: [
          { label: "Weekly hour", href: "/weekly-hour/", icon: "clock", keywords: "weekly hour typing hour sunday same text everyone one hour countdown" },
          { label: "Your rival", href: "/you/rival/", panel: "Head to head", at: 4, icon: "crosshair", keywords: "rival rivals typist near your speed paired weekly speed practiced today compete anonymous sparring stand-in" },
        ],
      },
      /* The games, last (the owner, December 10, 2026: "Make compete
         prominent and it's ok to list our games last in the compete
         submenu"). With accounts Compete stands where Play stood, in
         the header and on the phone's bar, and Play is no section of
         its own: Missions, every game from src/_data/games.js, and All
         games, which is the Games page. The panel and Compete's page show
         the first two games and All games. Missions left for You's
         Progress (the owner, December 10, 2026; plans/menu-overhaul.md,
         section 15). */
      {
        id: "games",
        label: "Games",
        line: `Every game, from ${GAME_ROWS[0].label} to ${GAME_ROWS[GAME_ROWS.length - 1].label}`,
        items: [
          /* The first two games are named; the others are found by
             search and on All games, and are kept off Compete's page
             and its panel (searchOnly), so the group stays four rows. */
          ...GAME_ROWS.map(({ big, panel, at, ...g }, n) => (n < 2 ? { ...g, panel: "Games", at: n + 1 } : { ...g, searchOnly: true })),
          { label: "All games", href: "/games/", panel: "Games", at: 3, icon: "gamepad-2", keywords: "every game mini-games play games" },
        ],
      },
    ],
  }] : []),
  {
    id: "library",
    label: "Library",
    everything: "Everything in the Library",
    panelCols: ["Long reads", "Short reads", "References"],
    first: { id: "today", label: "Today's picks", href: "/today/", icon: "sun" },
    icon: "library",
    href: "/library/",
    /* The board's own words and order (the owner, 22 November 2026):
       All books (Books here), Short stories, Poetry, Quotes, Speeches
       and Today, with the shelves ("Shelves by theme") under them.
       Since the owner's word of the same day Shelves is in Browse and
       Poetry in Poems and songs ("Poems and songs should include the
       Poetry link"), and since the menu review (notes/menu-review.md)
       Today is in Browse too, so Browse never holds one link alone. */
    lead: "Explore the Library",
    page: {
      href: "/menu/library/",
      description: "Everything in the library to read and type: today's picks, themed shelves, books, stories, speeches, plays, dialogue, the 1911 encyclopedia, quotes, poems, songs, word lists, the dictionary, facts, and recipes.",
    },
    /* Library's groups as drawn (release 76, N.4). Wikipedia's articles
       are typed a page at a time, as books and speeches are, so they sit
       with the long texts; songs sit with the poems they are most like.
       Self-talk joined the short texts and Facts the word lists on 8
       November 2026 (plans/navigation.md, section 17). Since the menu
       review of 22 November 2026 (notes/menu-review.md) Plays, typed a
       page at a time, are long texts, and First and last lines, a
       sentence each, are short ones; the Dictionary joined Words and
       facts at the owner's word ("Words and facts should include
       Dictionary"). */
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
          /* In Browse itself, not under the large places (the owner, 22
             November 2026: "move shelves to browse"). */
          { label: "Shelves", href: "/shelves/", keywords: "themed shelves themes mysteries horror adventure science fiction comedy satire travel sea short reads ancient world" },
          ...(ACCOUNTS ? [
            { label: "This season's book", href: "/site-book/", keywords: "site book season book everyone together shared book chapter progress community reading" },
          ] : []),
        ],
      },
      {
        id: "long",
        label: "Long texts",
        line: "Books, stories, speeches, plays, and encyclopedias",
        items: [
          { label: "Books", href: "/library/", panel: "Long reads", at: 1, icon: "book", big: 1, keywords: "public domain books project gutenberg classics novels" },
          { label: "Short stories", href: "/stories/", panel: "Long reads", at: 2, icon: "book-open-text", big: 2, keywords: "short stories tales poe chekhov o henry maupassant standard ebooks" },
          { label: "Speeches", href: "/speeches/", panel: "Long reads", at: 3, icon: "mic", big: 4, keywords: "speeches orations addresses inaugural state of the union lincoln gettysburg sermons" },
          /* Plays, a row of their own (owner, 17 November 2026): the
             Collections page held them alone, and goes to /plays/. Typed
             a page at a time, so a long text (the menu review, 22
             November 2026). */
          { label: "Plays", href: "/plays/", panel: "Long reads", at: 4, icon: "scroll-text", keywords: "plays scenes drama theater shakespeare marlowe moliere wilde chekhov synge shaw collections" },
          { label: "Wikipedia", href: "/wikipedia/", keywords: "wikipedia articles encyclopedia featured article random vital articles search" },
          /* The 1911 encyclopedia (release 264; plans/modes.md, item 7):
             whole articles typed a section at a time, as Wikipedia's
             are, so a long text. */
          { label: "1911 encyclopedia", href: "/library/encyclopedia/", panel: "References", at: 3, icon: "library", keywords: "1911 encyclopedia encyclopaedia britannica eleventh edition articles reference a to z old encyclopedia" },
        ],
      },
      {
        id: "short",
        label: "Short texts",
        line: "Quotes, first lines, idioms, proverbs, fables, and self-talk",
        items: [
          { label: "Quotes", href: "/quotes/", panel: "Short reads", at: 1, icon: "quote", big: 3, keywords: "quotes collection browse" },
          /* First and last lines of the books (release 27): one link, the
             page switches between the two lists. */
          { label: "First and last lines", href: "/first-lines/", keywords: "first lines last lines opening sentences closing sentences how books begin end famous openings" },
          { label: "Idioms", href: "/idioms/", panel: "Short reads", at: 3, icon: "message-square", keywords: "idioms sayings meanings phrases" },
          /* The proverbs, a list (release 215, the owner, 29 November
             2026: "Proverbs and riddles should have a library page as a
             list kind of like idioms"), beside the idioms. */
          { label: "Proverbs", href: "/proverbs/", keywords: "proverbs proverb old sayings preston subjects" },
          { label: "Fables and parables", href: "/parables/", panel: "Short reads", at: 4, icon: "turtle", keywords: "aesop fables parables moral stories" },
          { label: "Self-talk", href: "/self-talk/", keywords: "self-talk affirmations encouragement stoic marcus aurelius epictetus emerson james allen" },
        ],
      },
      {
        id: "verse",
        label: "Poems and songs",
        line: "Poetry, songs, rhymes, and riddles",
        items: [
          { label: "Poetry", href: "/poetry/", panel: "Short reads", at: 2, icon: "feather", keywords: "poems frost dickinson whitman shakespeare blake" },
          { label: "Songs", href: "/songs/", keywords: "songs lyrics folk songs ballads child ballads sea shanties cowboy songs burns gilbert and sullivan patriotic anthems" },
          /* Rhymes (notes/rhymes.md): the tongue twisters have no link of
             their own here; the Rhymes page, the Drills page, the site map
             and the search reach them. */
          { label: "Rhymes", href: "/rhymes/", keywords: "rhymes nursery rhymes mother goose limericks edward lear nonsense verse riddles tongue twisters" },
          /* The riddles, a list (release 215), beside the rhymes many of
             them come from; Short texts holds six, the most a group may. */
          { label: "Riddles", href: "/riddles/", keywords: "riddles riddle answer puzzle conundrums" },
        ],
      },
      {
        id: "words",
        label: "Words and facts",
        line: "Word lists, the dictionary, facts, and recipes",
        items: [
          { label: "Word lists", href: "/wordlists/", panel: "References", at: 2, icon: "list-ordered", keywords: "word lists languages code vocabulary english 1k 5k 10k" },
          /* Dictionary (release 90): an entry of Webster's dictionary of
             1913 a test, its word, part of speech and first definition.
             Practice's until the owner's word of 22 November 2026. Since
             release 214 it opens the whole dictionary, A to Z (the
             owner, 29 November 2026; plans/dictionary.md), and the mode
             stays on the mode bar. */
          { label: "Dictionary", href: "/library/dictionary/", panel: "References", at: 1, icon: "book-open", keywords: "dictionary definition definitions words meanings vocabulary webster word of the day today's word" },
          { label: "Facts", href: "/facts/", panel: "References", at: 4, icon: "info", keywords: "facts science trivia space human body animals plants fossils dinosaurs earth weather oceans physics chemistry numbers inventions arts music painting books flight planes geography history" },
          /* The recipes, by the book's chapters (release 263; plans/modes.md,
             item 5): a list as the proverbs are, and Recipes mode stays on
             the mode bar and on Every mode. */
          { label: "Recipes", href: "/recipes/", keywords: "recipes cookbook cooking baking fannie farmer boston cooking-school fractions measures cups teaspoons" },
        ],
      },
      /* Correspondence and Myths (release 262; plans/modes.md, items 3
         and 6), and Dialogue (267), lists of their own: Long texts and Short texts hold six
         each, the most a group may, so they are a group of their own,
         on the Library's page and not in its panel. */
      {
        id: "letters-myths",
        label: "Letters, myths, and dialogue",
        line: "Famous letters, Bulfinch's myths, and talk from books",
        items: [
          { label: "Correspondence", href: "/correspondence/", keywords: "correspondence letters famous letters lincoln bixby abigail adams remember the ladies keats fanny brawne jane austen darwin franklin jefferson napoleon josephine mark twain charles lamb" },
          { label: "Myths", href: "/myths/", keywords: "myths mythology bulfinch greek roman norse arthurian king arthur gods heroes legends age of fable chivalry" },
          /* The dialogue page (release 267, plans/dialogue.md, DL2): the
             exchanges of the books and stories, work by work. Long texts
             holds six since the 1911 encyclopedia, so it joins the letters
             and the myths. On the Library's page and not in its panel;
             Practice's Type a test links the same page. */
          { label: "Dialogue", href: "/dialogue/", keywords: "dialogue conversation conversations exchanges spoken lines speech said characters books stories" },
        ],
      },
    ],
  },
  /* Play (release 119, plans/menus.md, answer 2): the games, in both
     builds, as the games are free for everyone. Since release 125 (the
     owner, 22 November 2026: "make the new button Play and the other
     button Compete") Play is the games alone, every one from
     src/_data/games.js, Typing Race too, and All games; what is ranked
     or shared went back to Compete.

     Since December 10, 2026 (the owner: Compete is to be prominent, and
     may list the games last) Play is a section only in the build
     without accounts, which has no Compete: there it stands in the same
     place, with the games alone. With accounts the games are Compete's
     last group, above, and a game's page is Compete's (`shown`, below). */
  ...(ACCOUNTS ? [] : [{
    id: "play",
    label: "Play",
    panelCols: ["Arcade", "Race and puzzle"],
    icon: "gamepad-2",
    href: "/games/",
    /* The board's own words (the owner, 22 November 2026): Games, the
       five large (BIG_GAMES, above), then More games and All games.
       Missions lead them since 23 November 2026 (the owner: "Shouldn't
       missions go into play?"); the page keeps its address under You. */
    lead: "Play",
    page: {
      /* Play's page is Games itself (the section pages, second part;
         plans/menu-overhaul.md, section 10): /menu/play/ listed the same
         games as plain links, and its last row opened this page. One
         list, the richer one. `own` keeps src/menu.njk from building a
         page here; /menu/play/ redirects (src/_redirects). */
      href: "/games/",
      own: true,
      description: "Every game here, in one list.",
    },
    groups: [
      {
        id: "games",
        label: "Games",
        rest: "More games",
        /* From the data, so it stays true as games come: the first
           game and the last. */
        line: `Every game, from ${GAME_ROWS[0].label} to ${GAME_ROWS[GAME_ROWS.length - 1].label}`,
        items: [
          ...GAME_ROWS.map(({ panel, at, ...g }) => (at <= IN_PANEL ? { ...g, panel, at } : { ...g, searchOnly: true })),
          { label: "All games", href: "/games/", under: true, panel: "last", panel: "last", keywords: "every game mini-games play" },
        ],
      },
    ],
  }]),
  {
    id: "learn",
    label: "Learn",
    everything: "Everything in Learn",
    panelCols: ["Lessons", "Weak spots"],
    /* The next lesson, whose address and words the browser writes from
       this browser's progress (data-next-lesson), then drills and
       challenges as choices. */
    first: { id: "next-lesson", label: "Start lessons", href: "/practice/?lesson=" + ORDER[0], icon: "graduation-cap" },
    quick: {
      rows: [
        { label: "Drills", chips: [["Home", "/practice/?drill=home-row"], ["Top", "/practice/?drill=top-row"], ["Bottom", "/practice/?drill=bottom-row"], ["All", "/drills/"]] },
        { label: "Challenges", chips: [["Sprint", "/practice/?mode=time&duration=60&challenge=sp-60-60"], ["Accuracy", "/practice/?mode=words&words=100&challenge=ac-100-97-20"], ["Stamina", "/practice/?mode=time&duration=300&challenge=nd-5-30"], ["All", "/challenges/"]] },
      ],
    },
    icon: "graduation-cap",
    href: "/lessons/",
    /* Learn's large places (the owner, 22 November 2026, "the Apple
       way"): the board names none, so these are the most used by the
       board's own reasoning: the way into the course, the course, and
       the lists of drills and challenges. Letter practice and adaptive
       practice were large too until the menu review of 22 November 2026
       (notes/menu-review.md): taken out, they left Training holding one
       link, named Training, so they are back in their group. */
    lead: "Learn to type",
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
          { label: "Start lessons", href: `/practice/?lesson=${ORDER[0]}`, id: "next-lesson", big: 1, keywords: "continue course next lesson start lessons begin" },
          { label: "All lessons", href: "/lessons/", panel: "Lessons", at: 1, icon: "list-ordered", big: 2, keywords: "course curriculum home row lessons in order" },
          /* Picture stories (release story-crow; plans/stories-and-courses.md): a story typed, whose picture answers each word. */
          { label: "Picture stories", href: "/picture-stories/", panel: "Lessons", at: 3, icon: "picturestories", keywords: "picture story stories crow pitcher salad owl cat poem lear ozymandias shelley aesop fable children kids beginner drawing illustrated" },
          /* Subjects (release subjects; plans/stories-and-courses.md, C1): a subject typed, whose picture grows and whose check comes back. */
          { label: "Subjects", href: "/courses/", panel: "Lessons", at: 4, icon: "subjects", keywords: "subject subjects course courses biology chemistry body law laws government writing music grammar punctuation sentence semicolon cell science learn school study class unit check" },
          /* The tour moved to the foot of Settings (the owner, 22
             November 2026); ?tour starts it (tour/tour.js). */
        ],
      },
      /* Training's one home (release 76, N.2): the letters course and
         adaptive practice, moved here from Practice, with Training, the
         lessons page's other view (release 24). */
      {
        id: "training",
        label: "Training",
        line: "The coach, letter practice, adaptive practice, and training",
        items: [
          /* The Coach (release 408, plans/coach.md, section 6): advice from the person's own stats, and the way to practice each piece. */
          { label: "Coach", href: "/coach/", panel: "Weak spots", at: 1, icon: "clipboard-list", keywords: "coach coaching advice findings what to practice improve weak keys plan" },
          { label: "Letter practice", href: "/practice/?mode=letters", panel: "Weak spots", at: 3, icon: "type", keywords: "letters unlock new letter focus letter one at a time beginner learn guided lessons" },
          { label: "Adaptive practice", href: "/practice/?mode=adaptive", panel: "Weak spots", at: 2, icon: "brain", keywords: "weak keys letter pairs personalized adaptive" },
          { label: "Training", href: "/lessons/?view=training", panel: "Lessons", at: 2, icon: "dumbbell", keywords: "training adaptive letters unlock focus letter target speed accuracy" },
          /* The bridge (plans/keyboards-free.md, release 5): another layout, a few letters at a time. */
          { label: "Change your layout", href: "/lessons/layout/", keywords: "learn dvorak colemak workman new keyboard layout switch change step by step few keys at a time bridge" },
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
          { label: "All drills", href: "/drills/", big: 3, keywords: "finger row key cluster code numpad drills" },
        ],
      },
      {
        id: "challenges",
        label: "Challenges",
        line: "One of each kind to start, and every challenge",
        /* One challenge of each main kind, at a level most can try (the
           owner, 22 November 2026: "challenges list can be longer"),
           up to the six links a group holds with All challenges. */
        items: [
          { label: "Sprint", href: "/practice/?mode=time&duration=60&challenge=sp-60-60", keywords: "sprint challenge 60 seconds speed" },
          { label: "Distance", href: "/practice/?mode=words&words=50&challenge=ds-50-40", keywords: "distance challenge 50 words 40 wpm" },
          { label: "Accuracy", href: "/practice/?mode=words&words=100&challenge=ac-100-97-20", keywords: "accuracy challenge 100 words 97 percent" },
          { label: "Stamina", href: "/practice/?mode=time&duration=300&challenge=nd-5-30", keywords: "endurance challenge five minutes stamina" },
          { label: "No fixing", href: "/practice/?mode=words&words=100&challenge=nf-100-95-30", keywords: "no fixing challenge no backspace 95 percent" },
          { label: "All challenges", href: "/challenges/", big: 4, keywords: "goals speed accuracy stamina challenges" },
        ],
      },
    ],
  },
  {
    id: "you",
    label: "You",
    icon: "circle-user",
    href: "/stats/",
    tool: true,
    /* Your picture's menu (release 200, the owner's design of November
       28, 2026, "Your picture opens what is yours"): three groups of
       rows, each with its icon, marked `panel` and `at` as a section's
       header panel is, and a last row to You's page, which keeps every
       link. Without accounts People has no rows and is not shown. */
    panelCols: ["Progress", "People", "Gear"],
    everything: "Everything in You",
    page: {
      href: "/menu/you/",
      description: ACCOUNTS
        ? "Your inbox and messages, stats, personal bests, achievements, ranks, friends, camps, teams, classes, families, pins, collections, highlights and notes, your picture, your account, and settings."
        : "Your messages, stats, personal bests, achievements, ranks, pins, collections, highlights and notes, your picture, and settings.",
    },
    groups: [
      {
        id: "messages",
        /* The Field Post and Dispatches (the owner, 22 November 2026:
           "Change messages to dispatches too." "Inbox is Field Post");
           the group's id and every address stay. */
        label: "News",
        line: ACCOUNTS ? "Your inbox and messages, and Feedback" : "Your messages, and Feedback",
        items: [
          /* The inbox (release 35, plans/boards.md, R1), with its count,
             in builds with accounts. Since release 227 it is also your
             picture's menu's first row (panel: "post"), with the count,
             so a notice is one press away (the owner, November 30, 2026:
             "so users will actually read the messages they get"). */
          ...(ACCOUNTS ? [
            { label: "Inbox", href: "/you/inbox/", note: "inbox", signedIn: true, panel: "post", icon: "inbox", keywords: "field post inbox dispatches notices race notices reactions duels beat my run welcome" },
          ] : []),
          /* Messages (release 46): the messages sent from the contact
             page, with replies, in both builds: a message needs no
             account. */
          { label: "Messages", href: "/you/messages/", panel: "news", icon: "message-square", keywords: "dispatches messages contact replies reply sent feedback thread" },
          /* The Assembly, a row of You's as well as the footer's (the
             owner, 22 November 2026), with the short form of its line
             beside it. The phone menu lists it once, first under More
             (phoneMenu: false). */
          { label: "Feedback", href: "/board/", note: "assembly", phoneMenu: false, keywords: ASSEMBLY_WORDS },
        ],
      },
      {
        id: "progress",
        label: "Your progress",
        line: "Stats, personal bests, achievements, and ranks",
        items: [
          { label: "Stats", href: "/stats/", panel: "Progress", at: 1, icon: "chart-column", keywords: "your stats heatmap trend streak speed accuracy" },
          { label: "Personal bests", href: "/stats/#mode-bests", panel: "Progress", at: 2, icon: "trophy", keywords: "best scores records personal best" },
          /* The Pay book and the Service book (release 349; plans/service-
             mark-and-books.md): every coin earned and spent, and every
             run's service points. Your picture's menu opens them from
             its coin and its logbook in both builds (release 367), and
             You's head from its own; without accounts they are also
             rows of You's page, together, after Personal bests (the
             owner, December 8, 2026). */
          ...(ACCOUNTS ? [] : [
            { label: "Pay book", href: "/you/pay/", icon: "scroll-text", keywords: "pay book guerillacoin coins coin balance earned spent log ledger history missions drops trades purchases csv" },
            { label: "Service book", href: "/you/service/", icon: "notebook-pen", keywords: "service book service points log week weekly milestones runs history csv" },
          ]),
          { label: "Achievements", href: "/stats/#achievements", panel: "Progress", at: 3, icon: "medal", keywords: "badges achievements" },
          /* Missions (plans/guerrilla-theme.md, item 3; in Play from November
             23, 2026 and in Compete's Games from release 386): a day's, a
             week's, a month's and a year's tasks, done alone against your
             own practice, so their home is your progress (the owner,
             December 10, 2026; plans/menu-overhaul.md, section 15). */
          { label: "Missions", href: "/you/missions/", panel: "Progress", at: 4, icon: "target", keywords: "missions mission daily weekly monthly annual yearly campaign campaigns tasks orders goals this week" },
          /* The ranks (release 211): every rank, what it takes, and your
             own, beside Stats, where your level shows. */
          { label: "Ranks", href: "/ranks/", keywords: `ranks rank insignia level levels next rank promotion ${RANKS.map((r) => r.name.toLowerCase()).join(" ")}` },
          /* A private progress link (release 73), also reached from
             Stats' list of reports. It needs no sign-in (73.2 A), so it
             shows signed out too. */
          ...(ACCOUNTS ? [
            { label: "Share my progress", href: "/you/progress-link/", keywords: "share my progress progress link read-only link teacher parent friend weakest keys" },
          ] : []),
        ],
      },
      /* The account's people (plans/quiet.md, the profiles board), and
         beside them Together (the owner's answer to the menu review, 22
         November 2026: both are about other people). */
      ...(ACCOUNTS ? [{
        id: "people",
        label: "People",
        line: "Friends, duels, Discover, books together, and your public page",
        items: [
          { label: "Friends", href: "/you/friends/", signedIn: true, panel: "People", at: 1, icon: "users", keywords: "friends feed share follow following followers people block blocked codename handle rank" },
          /* Discover (release 203): people to add, each with a reason. */
          /* Duels (release 417), on You's menu too, by the owner's word of
             December 11, 2026: "I think duels should get a place in the
             You menu". The page is Compete's and goes back there. */
          { label: "Duels", href: "/d/", signedIn: true, icon: "swords", keywords: "duels duel waiting for you your duels your record rival open duels new duel" },
          { label: "Discover", href: "/you/friends/discover/", signedIn: true, keywords: "discover people suggestions find friends add friend suggested near your speed met in duels races camps reading the same book" },
          /* Books together (release 39, F10). */
          { label: "Books together", href: "/you/books/", signedIn: true, keywords: "books together type a book with a friend chapters reading together" },
          { label: "Your public page", href: "/you/page/", signedIn: true, keywords: "public page public profile show a public profile share pinned achievements favorites" },
        ],
      },
      /* Together: friend groups (release 39, F7), whose own rows hold
         what a group does, its race among them (M.4), and teams by
         bandana color (release 65). Compete's until release 125, then
         Learn's ("Teams, classes and families doesn't seem to fit the
         Compete theme"), and You's since the owner's answer to the menu
         review of 22 November 2026, beside People. Its rows show signed
         out too: each page says what it needs. */
      {
        id: "together",
        label: "Together",
        line: "Camps, classes, families, and teams",
        items: [
          { label: "Together", href: "/together/", panel: "People", at: 2, icon: "together", keywords: "together groups camps camp classes class families family join code friends teacher pupils household" },
          { label: "Join", href: "/join/", panel: "People", at: 3, icon: "link", keywords: "join code class code family code teacher gave me a code" },
          { label: "Teams", href: "/teams/", panel: "People", at: 4, icon: "teams", keywords: "teams team bandana color red gold green blue week score choose for me" },
          /* One row for the three since Together (the owner, December 23,
             2026). Search still finds each by its name. */
          { label: "Camps", href: "/camps/", searchOnly: true, keywords: "camps camp groups group friends this week fire time typed runs best run banner invite join camp race reading league bracket relay boss" },
          { label: "Classes", href: "/classes/", searchOnly: true, keywords: "classes class teacher pupils school code set work lessons" },
          { label: "Families", href: "/families/", searchOnly: true, keywords: "families family household parent child children code goal set work" },
          /* A child's place on a shared computer. In your picture's menu it
             has a row of its own, first, once a place is made
             (partials/nav/picture-menu.njk). */
          { label: "Who is typing?", href: "/who/", searchOnly: true, keywords: "who is typing child place kids children family computer shared computer lock put away six numbers parent" },
        ],
      }] : []),
      {
        id: "yours",
        label: "Yours",
        line: ACCOUNTS ? "Pins, collections, highlights and notes, and your picture" : "Pins, collections, highlights and notes, picture, and settings",
        items: [
          /* Pinned (release 43): every pin, in its order, and Recent. */
          { label: "Pinned", href: "/you/pinned/", keywords: "pinned pins pin shortcuts recent presets quick start my tests" },
          /* Your collections of quotes (plans/quiet.md, section 7, answer 4). */
          { label: "Your collections", href: "/you/collections/", keywords: "collections quote collections playlist lists of quotes poems idioms parables share warm-up" },
          /* Highlights and notes (the owner's answer 9 of 7 November
             2026): Your progress's until the menu review of 22 November
             2026, beside the other things you keep. */
          { label: "Highlights and notes", href: "/highlights/", keywords: "highlights notes highlighted passages quotes annotations reader export markdown" },
          /* Your picture (release 38, A5), in both builds. On the You
             page its row shows the picture (pages/you-picture-row.js). */
          { label: "Your picture", href: "/you/picture/", keywords: "picture avatar character gorilla orangutan chimpanzee ape face bandana background picture book cover" },
          /* The workbench (release K3): the keyboard under your typing text,
             built and kept as builds. */
          { label: "Workbench", href: "/keyboard/", keywords: "workbench keyboard build builds form legends keycaps switches feel lights on-screen keyboard" },
          /* Without accounts Settings ends Yours, not a group of one (the
             owner's answer to the menu review, 22 November 2026). */
          ...(ACCOUNTS ? [] : [
            { label: "Settings", href: "/settings/", keywords: "settings profile theme layout preferences export" },
          ]),
        ],
      },
      /* Gear (release 188, the owner, November 28, 2026: gear moves from
         Play to You). GuerillaCoin (plans/guerrilla-theme.md, items 5
         and 6), in both builds: the Supply Depot sells gear for the
         coins missions and supply drops earn, and Your cache holds what
         you own and puts it on your picture. Worked out in the browser
         from the profile. The addresses are the ones they had in Play. */
      {
        id: "gear",
        label: "Gear",
        /* Your room is put away while site.quarters.shown is false (December
           20, 2026): the line and the item follow it, in both builds. */
        line: QUARTERS ? (ACCOUNTS ? "Shop, your items, your room, and Trades" : "The Shop, your items, and your room") : (ACCOUNTS ? "Shop, keyboards, your items, and Trades" : "The Shop, keyboards, and your items"),
        items: [
          { label: "Shop", href: "/you/shop/", panel: "Gear", at: 2, icon: "store", keywords: "shop supply depot depot store guerillacoin coins coin gear flair buy hats frames bandanas face paint holiday gear" },
          { label: "Your items", href: "/you/items/", panel: "Gear", at: 3, icon: "package", keywords: "your items cache your cache the cache inventory gear owned outfit outfitting wear kits loadout equip picture items" },
          /* Your quarters (plans/quarters.md, phase Q1), in both builds: a
             place of your own that grows in five steps, furnished from the
             Supply Depot. */
          ...(QUARTERS ? [{ label: "Your room", href: "/you/room/", panel: "Gear", at: 1, icon: "house", keywords: "your room your quarters quarters room home house tent hut bungalow lodge headquarters furnishings furniture trophy shelf library shelf decorate build step" }] : []),
          /* While the room is away, Keyboards takes its row and opens the
             Shop at its Keyboards part, so Gear stands even beside
             Progress (the coordinator's choice, December 21, 2026). */
          ...(QUARTERS ? [] : [{ label: "Keyboards", href: "/you/shop/#keyboards", panel: "Gear", at: 1, icon: "keyboard", keywords: "keyboards keyboard boards builds switches keycaps legends form shop keyboard" }]),
          /* The Trading Post (plans/guerrilla-theme.md), with accounts
             only: gear changes hands between accounts. */
          ...(ACCOUNTS ? [{ label: "Trades", href: "/you/trades/", panel: "Gear", at: 4, icon: "arrow-left-right", keywords: "trades trading post trade swap barter exchange offer offers listing listings sell gear guerillacoin rare unique revolutionary" }] : []),
        ],
      },
      /* The account, with accounts only. */
      ...(ACCOUNTS ? [{
        id: "account",
        label: "Account",
        line: "Your account, and settings",
        items: [
          { label: "Account", href: "/you/account/", signedIn: true, panel: "account", icon: "circle-user", keywords: "account sign in sign out sync passkey passkeys codename handle delete account" },
          { label: "Settings", href: "/settings/", keywords: "settings profile theme layout preferences export" },
        ],
      }] : []),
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
   in Numbers, and Site map is Terrain. On December 12, 2026 they became
   Site stats and Sitemap. Each keeps its old names among its keywords,
   so search still finds it. */
const footer = [
  /* The Assembly (the board of release 47, Ideas and problems until the
     owner's word of 22 November 2026: "Ideas and problems needs a fun
     revolutionary name and to be positioned so people actually use
     it"): first in the footer and in the phone menu's More rows, and a
     row of You's too. Its old name stays among its keywords. */
  { label: "Feedback", href: "/board/", keywords: ASSEMBLY_WORDS },
  { label: "Guide", href: "/guide/", menuOnly: true, keywords: "field manual guide help how to use everything you need to know about faq questions answered" },
  { label: "What's new", href: "/changelog/", keywords: "the wire what's new whats new changelog changes updates recent release notes news feed rss" },
  { label: "Contact", href: "/contact/", keywords: "dead drop contact email feedback bug feature hello report support" },
  ...(support.on ? [{ label: "Support", href: "/support/", icon: "heart", pictureMenu: true, keywords: "support give gift help the site" }] : []),
  /* The About page (the owner, December 13, 2026): one row here, and so
     an entry in the site search; not in the header, the bar or your
     picture's menu. */
  { label: "About", href: "/about/", keywords: "about what is guerillatype this site free typing tutor who it is for promise compare comparison" },
  { label: "Privacy", href: "/privacy/", keywords: "privacy policy data privacy-first analytics no cookies" },
  /* Site totals (release 19), in the footer since 22 November 2026 (the
     owner): what everyone typed together, with accounts only. */
  ...(ACCOUNTS ? [{ label: "Site stats", href: "/totals/", keywords: "everyone's totals everyones totals strength in numbers site totals everyone community runs characters typed languages layouts" }] : []),
  { label: "Sitemap", href: "/sitemap/", keywords: "terrain site map sitemap full index pages every page one list terms of use license" },
];

/* What a section's page holds (see `page` above): its main places in
   large type under the section's `lead` title, with the one small link
   under them, then each group under its title with the rest of its
   links (the owner's decision of 22 November 2026, "navigation the
   Apple way"; before it, release 125's filled button and full-width
   rows). Every link of the section is on it, so each is two presses
   from the bar: a tab, then the link. No link is written twice on one
   page. A group left with no links is not shown, and the lead takes
   its id, so /menu/<section>/#<group>, where the group pages of release
   119 redirect (src/_redirects), still lands on its links; at most one
   group of a section may empty so. A group whose links are all the
   account's (signedIn) goes with them signed out.

   page.lead       the main places: id (its anchor), label, items (the
                   large links, in their `big` order) and under (the
                   small link, or null); null for a section without any
                   (You);
   page.groups     the other groups: id, label (its `rest` title when
                   some of its links went to the lead), line (the
                   data's; neither the panel nor the page shows it),
                   items, signedIn and col (its column on a phone);
   page.links      every link of the section, in the order shown;
   page.panel      the header's panel. A section of the header's row
                   (release 188) has blocks (its `panelCols`, each a
                   title over up to four links, in `at` order) and
                   last (its last row, which opens the section's page);
                   You's keeps lead and groups as above, less the
                   links marked panelTool or headerButton. Both have
                   tools (those marked panelTool). */
for (const s of sections) {
  if (!s.page) continue;
  /* Everything in <section> has a page of its own since release 436 (the
     owner, December 11, 2026: "have the Everything in links lead to a
     page"): src/everything.njk, from src/_data/everything.js. You's is
     its section page itself, as before. */
  if (s.everything && !s.tool) s.page.all = `${s.page.href}all/`;
  const all = s.groups.flatMap((g) => g.items);
  const big = all.filter((i) => i.big).sort((a, b) => a.big - b.big);
  const under = all.find((i) => i.under) || null;
  const inLead = (i) => !!(i.big || i.under);
  const groups = s.groups
    .map((g) => ({
      id: g.id, label: g.rest && g.items.some(inLead) ? g.rest : g.label, line: g.line,
      /* An item marked searchOnly is found by the site's search and is
         on no page of the menus (Compete's six games after the first
         two, which All games holds). */
      items: g.items.filter((i) => !inLead(i) && !i.searchOnly && !i.panelOnly),
    }))
    .filter((g) => g.items.length);
  for (const g of groups) g.signedIn = g.items.every((i) => i.signedIn);
  /* On a phone the section's page sets its groups in two columns
     (pages/section-page.css): each group's column (`col`, 1 or 2) is
     chosen here, the longest first into the shorter column, so the
     two end level and the page fits one screen. The page keeps the
     data's order for reading and for the keyboard. */
  const load = [0, 0];
  for (const g of [...groups].sort((a, b) => b.items.length - a.items.length)) {
    const c = load[0] <= load[1] ? 0 : 1;
    g.col = c + 1;
    load[c] += g.items.length + 1;
  }
  /* Where the longest-first rule leaves one column taller than it need
     be, the most even split is taken instead (release 215, when the
     proverbs and the riddles joined the Library, whose page must still
     fit one phone screen). A page the rule already splits as evenly as
     can be keeps its columns. */
  if (groups.length <= 10) {
    const w = groups.map((g) => g.items.length + 1);
    let best = Math.max(...load), pick = -1;
    for (let m = 0; m < 1 << groups.length; m++) {
      let a = 0, b = 0;
      w.forEach((x, i) => { if (m & (1 << i)) a += x; else b += x; });
      if (Math.max(a, b) < best) { best = Math.max(a, b); pick = m; }
    }
    if (pick >= 0) groups.forEach((g, i) => { g.col = pick & (1 << i) ? 1 : 2; });
  }
  /* The first group starts the first column, so the page reads left
     to right and down, as its order is. */
  if (groups.length && groups[0].col === 2) for (const g of groups) g.col = 3 - g.col;
  const emptied = s.groups.map((g) => g.id).filter((id) => !groups.some((g) => g.id === id));
  if (emptied.length > 1) throw new Error(`navigation: ${s.id} empties ${emptied.join(" and ")}; the lead can take one group's id`);
  if (big.length && !s.lead) throw new Error(`navigation: ${s.id} has large places but no lead title`);
  s.page.lead = big.length ? { id: emptied[0] || "places", label: s.lead, items: big, under } : null;
  s.page.groups = groups;
  s.page.links = [...big, ...(under ? [under] : []), ...groups.flatMap((g) => g.items)];
  const inPanel = (i) => !i.panelTool && !i.headerButton;
  /* The header's panel (release 188, the owner, November 28, 2026:
     quieter menus). A section of the header's row shows two large
     places (panel: "big"), a short list of rows (panel: "row"), each in
     the order of its `at`, and one last row: the item marked
     panel: "last" (Play's All games) or, for the others, "Everything
     in <section>", a link to the section's page, which keeps every
     link. You's is your picture's menu (release 200), whose blocks are
     Progress, People and Gear, the same way (release 367; Yours,
     People and Gear until then). */
  const tools = all.filter((i) => i.panelTool && !i.headerButton);
  if (s.panelCols) {
    const last = all.find((i) => i.panel === "last") || { label: s.everything, href: s.page.all || s.page.href };
    /* You's Field Post (release 227, accounts only): one row of its own
       over the groups, with the count of what waits there. */
    const post = all.find((i) => i.panel === "post") || null;
    /* Release 367 (plans/menu-overhaul.md): what has arrived for you,
       side by side over the groups, the Field Post and then Dispatches
       (panel: "news"); and Account (panel: "account"), which stands
       beside the last row for someone signed in. */
    const news = [...(post ? [post] : []), ...all.filter((i) => i.panel === "news")];
    const account = all.find((i) => i.panel === "account") || null;
    if (!last.label) throw new Error(`navigation: ${s.id} has no last row for its panel`);
    const blocks = s.panelCols.map((title) => ({ id: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"), label: title, items: all.filter((i) => i.panel === title).sort((a, b) => a.at - b.at) })).filter((b) => b.items.length);
    for (const b of blocks) b.cols = Math.ceil(b.items.length / 4);
    if (blocks.length < 1 || blocks.length > 5 || blocks.reduce((n, b) => n + b.cols, 0) > 5 && s.id !== "play") throw new Error(`navigation: ${s.id}'s panel holds at most five columns of four`);
    /* The menu's first step and quick choices, as the section gives
       them (the menus' contents, December 10, 2026). */
    /* Where the last row is not the section's Everything page (Practice's
       is Every mode), one more row leads there (release 436). */
    const more = s.page.all && last.href !== s.page.all ? { label: s.everything, href: s.page.all } : null;
    s.page.panel = { blocks, last, more, tools, post, news, account, first: s.first || null, quick: s.quick || null };
    continue;
  }
  s.page.panel = {
    lead: s.page.lead ? { ...s.page.lead, items: big.filter(inPanel), under: under && inPanel(under) ? under : null } : null,
    groups: groups.map((g) => ({ ...g, items: g.items.filter(inPanel) })).filter((g) => g.items.length),
    tools,
  };
}

/* A row marked panelOnly belongs to its section's menu alone (Compete's
   three named boards): it is one page with a choice made, so the search,
   the ways back and the page's own list keep the page's one link. */
const allItems = () => sections.flatMap((s) => s.groups.flatMap((g) => g.items.filter((i) => !i.panelOnly).map((i) => ({ ...i, section: s }))));

/* The page an item page belongs to, for its one "back" link and its
   BreadcrumbList (plans/navigation.md, section 12). An item page is an
   address one level under a page the menus link, such as a book under
   /library/ or a word list under /wordlists/; its parent is named as the
   menu names it ("Books", "Word lists"). Every other page has none: the
   menus, the bottom bar and the footer already say where it sits. */
const indexPages = new Map(allItems().filter((i) => /^\/[a-z-]+\/$/.test(i.href)).map((i) => [i.href, i.label]));
/* A page of Settings' groups (release 128) is not an item: it carries
   its own way back to the list, which also leads out of a sub-page. The
   pages under Your texts (Add a text, and a text's own page, release
   484) do the same: each has "Your texts" above its title, and a second
   link of the same words over it said nothing new. So do the drills of
   a language (/drills/fr/), whose title has "Drills" over it. The page
   that plays a picture story, or a unit of a subject, leaves by the button
   at its top, and so does a race of two, under Games. */
const OWN_WAY_BACK = new Set(["/settings/", "/texts/", "/drills/", "/first-keys/", "/picture-stories/", "/courses/", "/games/"]);
/* A page the menus link is not an item of the page above it: the
   dictionary, A to Z (release 214), at /library/dictionary/, is the
   Library's, not a book's. */
const MENU_PAGES = new Set(allItems().map((i) => i.href));
function parentOf(url) {
  if (MENU_PAGES.has(String(url || ""))) return null;
  const m = /^(\/[a-z-]+\/)[^/]+\/$/.exec(String(url || ""));
  if (!m || !indexPages.has(m[1]) || OWN_WAY_BACK.has(m[1])) return null;
  return { label: indexPages.get(m[1]), href: m[1] };
}

/* The footer's directory (plans/apple-sitewide.md, phase 8; the board
   "The Apple Way, Site-Wide", artboards 8 and A3, approved 23 November
   2026): five groups, Practice, Play (Play and Compete
   with accounts), Library, Learn (release 188, the owner's order) and The site, each a short list of the places most
   people want from it. The site is the footer's own links above, every
   one of them. The rest are links the menus already hold: each is
   looked up here by its address, so the build stops rather than print a
   link the menus no longer have. `label` names it where the menu's
   words read as a menu's ("All lessons" is Lessons here). `section` is
   the sections whose pages open the group on a phone: the current
   section's group is the one open (the owner's answer, 23 November
   2026); a page of no section (the guide, the legal pages) opens The
   site, and a page of You's opens none. */
const DIRECTORY = [
  { id: "practice", label: "Practice", section: ["practice"], items: [["/"], ["/practice/?mode=quote&quote=daily"], ["/texts/"], ["/dialogue/"], ["/modes/"]] },
  { id: "play", label: ACCOUNTS ? "Play and Compete" : "Play", section: ["play", "compete"], items: [["/games/", "Games"], ...(ACCOUNTS ? [["/ranked/"], ["/leaderboards/"], ["/rating/#week"]] : [])] },
  { id: "library", label: "Library", section: ["library"], items: [["/library/"], ["/stories/"], ["/quotes/"], ["/poetry/"], ["/shelves/"]] },
  { id: "learn", label: "Learn", section: ["learn"], items: [["/lessons/", "Lessons"], ["/lessons/?view=training"], ["/drills/", "Drills"], ["/challenges/", "Challenges"]] },
];
const directory = [
  ...DIRECTORY.map((g) => ({
    id: g.id, label: g.label, section: g.section,
    items: g.items.map(([href, label]) => {
      const i = allItems().find((x) => x.href === href);
      if (!i) throw new Error(`navigation: the footer's ${g.label} links ${href}, which no menu holds`);
      return { label: label || i.label, href };
    }),
  })),
  { id: "site", label: "The site", section: [null], items: footer.filter((i) => !i.menuOnly).map(({ label, href }) => ({ label, href })) },
];

/* Each link takes the icon of its own address (lib/icon-family.js). */
export default withPlaceIcons({
  sections,
  footer,
  /* The footer's five groups (see DIRECTORY above). */
  directory,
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
    /* A page two sections link (Dialogue, in Practice and the Library,
       release 267) is found once, under the first. */
    ...allItems().filter((i, n, all) => all.findIndex((x) => x.href === i.href) === n).map((i) => ({ title: i.label, url: i.href, section: i.section.label, keywords: i.keywords || "" })),
    /* A footer link a section lists too (the Assembly, You's) is found
       once, under its section. */
    ...footer.filter((i) => !allItems().some((x) => x.href === i.href)).map((i) => ({ title: i.label, url: i.href, section: "More", keywords: i.keywords || "" })),
  ],
  /* The sections that have a page of their own, for src/menu.njk, the
     site map and the gates: Practice, Learn, Library, Play, Compete
     with accounts, and You. */
  sectionPages: sections.filter((s) => s.page),
  /* The section pages src/menu.njk builds: every one but a section whose
     page is a page of its own (Play's is Games). */
  menuPages: sections.filter((s) => s.page && !s.page.own),
  /* The phone's bar (release 125, the owner, 22 November 2026): every
     section page but You's, whose links are in the phone menu: Practice,
     Learn, Library, Play and, with accounts, Compete. */
  barSections: sections.filter((s) => s.page && !s.tool),
  /* You's section, whose groups the phone menu lists (release 125). */
  youSection: sections.find((s) => s.id === "you"),
  /* For the templates: the section a page belongs to, from its path.
     A game's page is Play's by its address (nav-current.js); with
     accounts Play is no section, and Compete, which holds the games,
     is the one marked (nav.js does the same in the browser). */
  sectionOf: (pathname, search) => { const id = sectionOf(pathname, search); return id === "play" && ACCOUNTS ? "compete" : id; },
  /* For the templates: an item page's parent, or null. */
  parentOf,
});
