/* What check-calm.mjs measures: the pages, the things that open over
 * them, and what on a page is content (plans/quiet.md, "The gate").
 *
 * One address for each kind of page. The kinds are the ones
 * PAGE_CSS_RULES names in eleventy.config.js, and a kind made by more
 * than one template has an address for each (the library's lists share a
 * stylesheet, not a template). A page built only with accounts on says
 * so; every other page is in both builds.
 *
 *   slug    the name of its file in scripts/lib/calm/ceilings/
 *   url     the address, from the site's root
 *   builds  BOTH, or ON for a page only the accounts-on build has
 *   seed    a profile written before the page opens (seeds.mjs)
 *   wait    the selector of a row that page draws from that profile
 *   test    true where the page is the typing test: the gate waits for
 *           the test to be ready before it measures
 *   land    true where the address names a part the page goes to: it
 *           is measured there after the gate steps through the page,
 *           not from the top (measure.mjs, scrollThrough)
 *
 * A new kind of page gets a line here, and `CALM_WRITE=1 npm run calm`
 * in each build writes its ceilings. */

import { ROOMS_ON } from "../rooms-switch.mjs";
import { HELP_SHOWN, QUARTERS_SHOWN } from "../help-switch.mjs";

export const BOTH = ["off", "on"];
export const ON = ["on"];

export const PAGES = [
  /* Practice */
  { slug: "home", url: "/", builds: BOTH, test: true },
  { slug: "practice", url: "/practice/", builds: BOTH, test: true },
  { slug: "practice-lesson", url: "/practice/?lesson=1", builds: BOTH, test: true },
  { slug: "practice-book", url: "/practice/?book=pinocchio&ch=0&page=0", builds: BOTH, test: true },
  /* A word list written right to left (release 29): Arabic, the script
     whose letters are drawn smallest. */
  { slug: "practice-rtl", url: "/practice/?mode=words&words=25&lang=ar-1k", builds: BOTH, test: true },
  /* Training's letters (release 32): an Arabic list, whose 36 letters
     are the longest strip under the text. */
  { slug: "practice-letters", url: "/practice/?mode=letters&lang=ar-1k", builds: BOTH, test: true },
  /* A ranked run as a new visitor meets it: signed out (or, with accounts
     off, not available), the panel where the surface would be. */
  { slug: "practice-ranked", url: "/practice/?ranked=time-15", builds: BOTH },
  /* A test link opened (release 45, plans/boards.md, Q6): the test it
     sets up, with the line above the text and its Pin. */
  { slug: "practice-test-link", url: "/practice/?mode=time&duration=30&lang=en-1k&punctuation=0&numbers=0&shared=1", builds: BOTH, test: true },
  { slug: "endurance", url: "/endurance/", builds: BOTH },
  /* A long run in full (release 33, plans/boards.md E1): as a new
     visitor meets it, with no run kept in the browser. */
  { slug: "long-run", url: "/long-run/", builds: BOTH },
  /* The voice line names the device's voice, or says there is none, so
     its words change with the machine. calm reads it as one fixed
     sentence of a usual length (release 105). */
  { slug: "dictation", url: "/dictation/", builds: BOTH, steady: { "#dictation-voice": "The English voice on this device is Samantha." } },
  /* The 911 dispatcher (release 265): its voice line, read as one fixed
     sentence as Dictation's is. */
  { slug: "dispatcher", url: "/dispatcher/", builds: BOTH, steady: { "#dispatcher-voice": "The English voice on this device is Samantha." } },
  { slug: "modes", url: "/modes/", builds: BOTH },
  /* The quiz modes (release quizzes), in the typing test since release
     183: Capitals. /modes/<quiz>/ only forwards, so it is not measured. */
  /* The quiz loads its questions, then puts the cursor in its answer
     field, and that focus hides the phone's tab bar. Measured before it,
     the page read 20 words and 9 controls at 390 instead of 16 and 5, so
     the gate waits for the focus, the page's own ready signal. */
  { slug: "practice-capitals", url: "/practice/?mode=capitals", builds: BOTH, wait: "#tt-quiz-input:focus" },
  /* Endless runs (plans/boards.md, "Endless runs"), in the typing test
     since release 182 (art/more-modes/plan.md): a pi run. /endless/ is
     only a page that forwards, so it is not measured. */
  { slug: "practice-pi", url: "/practice/?mode=pi", builds: BOTH },
  /* Your texts opens on the list (release 482); adding a text is a page of its own. */
  { slug: "texts", url: "/texts/", builds: BOTH },
  { slug: "texts-add", url: "/texts/add/", builds: BOTH },
  /* A text's own page (release 487): the shell, with no text, is what is measured. */
  { slug: "texts-text", url: "/texts/text/", builds: BOTH },
  /* The list with a text in it: a row that is one link, and Where you left off. */
  { slug: "texts-seeded", url: "/texts/", builds: BOTH, seed: "text", wait: ".saved-item__link" },
  /* Find and file (release 7): five texts and two folders, so every control is drawn. */
  { slug: "texts-organized", url: "/texts/", builds: BOTH, seed: "organized", wait: ".saved-item__link" },
  /* Edit (release 8): Add a text opened on a saved text, its box holding the words with their chapters. */
  { slug: "texts-edit", url: "/texts/add/#edit-c_calm", builds: BOTH, seed: "edit", wait: "#import-preview:not([hidden])" },
  /* Removed texts (release 488): the view at #removed, with two texts in it. */
  { slug: "texts-removed", url: "/texts/#removed", builds: BOTH, seed: "removed", wait: ".removed-row" },
  /* …and a text's page with the text in it: its numbers, its chart and its contents. */
  { slug: "texts-text-seeded", url: "/texts/text/#c_calm", builds: BOTH, seed: "text", wait: "#tp-rows a.tp-row" },
  /* Learn */
  { slug: "lessons", url: "/lessons/", builds: BOTH },
  /* The lessons page's Training, with its keyboard map. */
  { slug: "lessons-training", url: "/lessons/?view=training", builds: BOTH },
  { slug: "drills", url: "/drills/", builds: BOTH },
  { slug: "drills-language", url: "/drills/es/", builds: BOTH },
  { slug: "challenges", url: "/challenges/", builds: BOTH },
  /* First keys, for a young child (plans/families.md, F3). */
  { slug: "first-keys", url: "/first-keys/", builds: BOTH, wait: "#fk[data-ready]" },
  /* Picture stories (plans/stories-and-courses.md): the shelf, and a story on its first page. */
  { slug: "picture-stories", url: "/picture-stories/", builds: BOTH },
  { slug: "picture-story", url: "/picture-stories/play/?s=crow", builds: BOTH, wait: "#story[data-ready]" },
  { slug: "courses", url: "/courses/", builds: BOTH },
  { slug: "course-unit", url: "/courses/unit/?c=biology&u=1", builds: BOTH, wait: "#story[data-ready]" },
  { slug: "games", url: "/games/", builds: BOTH },
  /* A race of two at one keyboard (plans/families.md, F7). */
  { slug: "race-of-two", url: "/games/race-of-two/", builds: BOTH, wait: "#duo[data-ready]" },
  { slug: "game", url: "/practice/game/", builds: BOTH },
  { slug: "race", url: "/practice/race/", builds: BOTH },
  { slug: "boss", url: "/practice/boss/", builds: BOTH },
  /* Built once friends can play together (rooms-switch.mjs). */
  ...(ROOMS_ON ? [{ slug: "together", url: "/games/together/", builds: ON }] : []),
  { slug: "storm", url: "/practice/storm/", builds: BOTH },
  { slug: "star-shooter", url: "/practice/star-shooter/", builds: BOTH },
  { slug: "skyline-guard", url: "/practice/guard/", builds: BOTH },
  { slug: "ciphers", url: "/practice/ciphers/", builds: BOTH },
  { slug: "fireworks", url: "/practice/fireworks/", builds: BOTH },
  { slug: "keep-the-fire", url: "/practice/keep-the-fire/", builds: BOTH },
  { slug: "star-by-star", url: "/practice/star-by-star/", builds: BOTH },
  { slug: "world-by-world", url: "/practice/world-by-world/", builds: BOTH },
  { slug: "off-the-earth", url: "/practice/off-the-earth/", builds: BOTH },
  { slug: "all-hands", url: "/practice/all-hands/", builds: BOTH },
  { slug: "coming-to-light", url: "/practice/coming-to-light/", builds: BOTH },
  { slug: "typing-golf", url: "/practice/typing-golf/", builds: BOTH },
  /* Library */
  /* Today's picks, a page of their own since 14 November 2026. */
  { slug: "today", url: "/today/", builds: BOTH },
  /* The themed shelves (release 34): the list of shelves, and one shelf,
     the largest, as a list page. */
  { slug: "shelves", url: "/shelves/", builds: BOTH },
  { slug: "shelf", url: "/shelves/mysteries/", builds: BOTH },
  { slug: "library", url: "/library/", builds: BOTH },
  /* The same with two books begun: Continue reading above the ways in. */
  { slug: "library-begun", url: "/library/", builds: BOTH, seed: "books", wait: '#library-rec[data-personal="true"]' },
  /* Its ways in, and a page of all books. */
  { slug: "library-kinds", url: "/library/kinds/", builds: BOTH },
  { slug: "library-lengths", url: "/library/lengths/", builds: BOTH },
  { slug: "library-translated", url: "/library/translated/", builds: BOTH },
  { slug: "library-all", url: "/library/page/1/", builds: BOTH },
  { slug: "book", url: "/library/pinocchio/", builds: BOTH },
  { slug: "stories", url: "/stories/", builds: BOTH },
  { slug: "story", url: "/stories/a-case-of-identity/", builds: BOTH },
  { slug: "speeches", url: "/speeches/", builds: BOTH },
  { slug: "speech", url: "/speeches/gettysburg-address/", builds: BOTH },
  /* A shared collection (release 44): the page its link opens, with a
     quote, a poem, an idiom and a parable, as Share writes the link. */
  { slug: "collection-shared", url: "/collections/shared/?v=1&n=1.3&e=q.q-thousand-miles_m.p-blake-tyger_i.id-acid-test_p.p-aesop-ant", builds: BOTH },
  /* Plays (release 41, notes/plays.md): the list and a play's page. A row
     of the Library's since 17 November 2026 (Long texts since 22 November), when the Collections
     page that held them alone went. */
  { slug: "plays", url: "/plays/", builds: BOTH },
  { slug: "play", url: "/plays/hamlet-act-3-scene-1/", builds: BOTH },
  { slug: "quotes", url: "/quotes/", builds: BOTH },
  /* No quote has a page of its own since 8 November 2026: a quote opens in the reader. */
  { slug: "quote", url: "/read/?quote=q-thousand-miles", builds: BOTH },
  /* The reader's other views: a poem, and a book in chapters (plans/quiet.md, section 7, stream B). */
  { slug: "read-poem", url: "/read/?poem=p-blake-tyger", builds: BOTH },
  { slug: "read-book", url: "/read/?book=pinocchio", builds: BOTH },
  { slug: "poetry", url: "/poetry/", builds: BOTH },
  { slug: "poem", url: "/poetry/p-blake-tyger/", builds: BOTH },
  { slug: "idioms", url: "/idioms/", builds: BOTH },
  { slug: "idiom", url: "/idioms/id-acid-test/", builds: BOTH },
  { slug: "parables", url: "/parables/", builds: BOTH },
  { slug: "parable", url: "/parables/p-aesop-ant/", builds: BOTH },
  { slug: "songs", url: "/songs/", builds: BOTH },
  { slug: "rhymes", url: "/rhymes/", builds: BOTH },
  { slug: "tongue-twisters", url: "/tongue-twisters/", builds: BOTH },
  { slug: "self-talk", url: "/self-talk/", builds: BOTH },
  { slug: "facts", url: "/facts/", builds: BOTH },
  /* The proverbs and the riddles, each a list (release 215). */
  { slug: "proverbs", url: "/proverbs/", builds: BOTH },
  { slug: "riddles", url: "/riddles/", builds: BOTH },
  /* The letters and the myths, each a list (release 262). */
  { slug: "correspondence", url: "/correspondence/", builds: BOTH },
  { slug: "myths", url: "/myths/", builds: BOTH },
  /* The recipes, a list as the proverbs are (release 263): its first
     ceilings are written with CALM_WRITE=1 in the batch's builds. */
  { slug: "recipes", url: "/recipes/", builds: BOTH },
  /* The dialogue page (release 267, plans/dialogue.md, DL2): the list
     of works, as a visitor first meets it. */
  { slug: "dialogue", url: "/dialogue/", builds: BOTH },
  /* The dictionary, A to Z (release 214, plans/dictionary.md): its first
     fifty entries, as the page opens (it loads more only as a reader
     scrolls by hand). */
  { slug: "dictionary", url: "/library/dictionary/", builds: BOTH },
  /* The 1911 encyclopedia, A to Z (release 264), on the dictionary's
     pattern: its first screen of articles, as the page opens. */
  { slug: "encyclopedia", url: "/library/encyclopedia/", builds: BOTH },
  { slug: "authors", url: "/authors/", builds: BOTH },
  /* An author's page (plans/apple-sitewide.md, phase 1): the name, the
     life, the note, the books as covers and each kind under a heading. */
  { slug: "author", url: "/authors/?a=charles-dickens", builds: BOTH },
  { slug: "first-lines", url: "/first-lines/", builds: BOTH },
  { slug: "last-lines", url: "/last-lines/", builds: BOTH },
  { slug: "wordlists", url: "/wordlists/", builds: BOTH },
  { slug: "wordlist", url: "/wordlists/en-1k/", builds: BOTH },
  /* A theme's page (release 614): a list's page with its languages. */
  { slug: "wordlist-theme", url: "/wordlists/birds-of-prey/", builds: BOTH },
  { slug: "wikipedia", url: "/wikipedia/", builds: BOTH },
  /* You */
  { slug: "stats", url: "/stats/", builds: BOTH },
  /* The ranks (release 211): every rank, what it takes, and your own. */
  { slug: "ranks", url: "/ranks/", builds: BOTH },
  /* The Coach (release 408): the new visitor's page, which says how many runs it needs. */
  { slug: "coach", url: "/coach/", builds: BOTH },
  /* The Coach with a history that has findings (release C2): the page makes
     the week's plan on this first visit, so it holds "Working on", the
     findings and the plan with its button and steps. */
  { slug: "coach-plan", url: "/coach/", builds: BOTH, seed: "coach", wait: ".coach-step-row" },
  /* The four reports of release 30 (plans/boards.md, S1 to S9), each as a
     new visitor opens it by its address. */
  { slug: "stats-errors", url: "/stats/#errors", builds: BOTH },
  { slug: "stats-habits", url: "/stats/#habits", builds: BOTH },
  { slug: "stats-by-kind", url: "/stats/#by-kind", builds: BOTH },
  { slug: "stats-library", url: "/stats/#library-stats", builds: BOTH },
  /* By work (stats per work, 23 November 2026), opened by its address: a
     new visitor's, with nothing typed. */
  { slug: "stats-by-work", url: "/stats/#by-work", builds: BOTH },
  /* The Endurance report of release 33 (plans/boards.md, E7), opened by
     its address. */
  { slug: "stats-endurance", url: "/stats/#endurance-report", builds: BOTH },
  /* The Training report of release 40 (plans/boards.md, P8), opened by
     its address: a new visitor's, with no lesson yet. */
  { slug: "stats-training", url: "/stats/#training-report", builds: BOTH },
  /* People like you, release 61 (plans/boards.md, "Release 61, people
     like you"), opened by its address: only with accounts, where its
     groups come from the account service, which calm never meets, so it
     measures the page's lines, its two rows and no chart. */
  { slug: "stats-people", url: "/stats/#people-like-you", builds: ON },
  /* Settings in short pages (release 128, plans/menus.md, answer 3): the
     list of groups, a menu page that fits one phone screen (MENU_PAGE),
     and each group's page. */
  { slug: "settings", url: "/settings/", builds: BOTH },
  { slug: "settings-account", url: "/settings/account/", builds: ON },
  ...["profile-and-data", "typing-test", "while-you-type", "after-a-run", "look", "reading", "sound", "keyboard", "accessibility"]
    .map((g) => ({ slug: `settings-${g}`, url: `/settings/${g}/`, builds: BOTH })),
  { slug: "highlights", url: "/highlights/", builds: BOTH },
  /* Your collections, a page of their own under You since 14 November
     2026 (plans/quiet.md, section 7, answer 4). */
  { slug: "you-collections", url: "/you/collections/", builds: BOTH },
  /* Pinned (release 43, plans/boards.md): You, then Pinned, in both
     builds, as a new visitor meets it, with nothing pinned. */
  { slug: "you-pinned", url: "/you/pinned/", builds: BOTH },
  /* Missions (plans/guerrilla-theme.md, item 3), in both builds, as a
     new visitor meets it: today's mission with nothing typed yet. */
  { slug: "you-missions", url: "/you/missions/", builds: BOTH },
  /* Missions and Achievements with practice behind them, as the card
     rules (measure.mjs, CARD_RULES) need rows to read: the profile is
     written first (seeds.mjs), the way check-missions and
     check-achievements write theirs. */
  { slug: "you-missions-seeded", url: "/you/missions/", builds: BOTH, seed: "missions", wait: ".missions-task" },
  { slug: "stats-achievements", url: "/stats/#achievements-grid", builds: BOTH, seed: "achievements", wait: "#achievements-grid .ach-group", land: true },
  { slug: "you-pay", url: "/you/pay/", builds: BOTH },
  { slug: "you-service", url: "/you/service/", builds: BOTH },
  /* The Supply Depot and the Cache (plans/guerrilla-theme.md, items 5
     and 6), in both builds, as a new visitor meets them: no coins yet,
     the gear on sale today, and nothing in the Cache. */
  { slug: "you-depot", url: "/you/shop/", builds: BOTH },
  /* The workbench (release K3): the keyboard, a line to type on, the
     build's name, one button and the parts' rows closed. */
  { slug: "keyboard", url: "/keyboard/", builds: BOTH },
  /* The bridge to another layout, before one is begun. */
  { slug: "lessons-layout", url: "/lessons/layout/", builds: BOTH },
  { slug: "you-cache", url: "/you/items/", builds: BOTH },
  { slug: "you-wishlist", url: "/you/wishlist/", builds: BOTH },
  /* Your quarters (plans/quarters.md, Q1), in both builds, as a new
     visitor meets it: before a first run, nothing bought. */
  /* Left out while Your room is put away (site.quarters.shown false; December 20, 2026), as Ask the guide's are: its address
     is then a title, one line and a link, which has nothing to measure. The ceilings stay for when it returns. */
  { slug: "you-quarters", url: "/you/room/", builds: QUARTERS_SHOWN ? BOTH : [] },
  /* The inside, opened by its address (#inside): the flat picture of the room. It has its own ceiling, held to the page's
     first screen. */
  { slug: "you-quarters-inside", url: "/you/room/#inside", builds: QUARTERS_SHOWN ? BOTH : [] },
  /* The Trading Post (plans/guerrilla-theme.md), with accounts only:
     signed out, the Sign in row, as each account page meets a visitor. */
  { slug: "you-trading-post", url: "/you/trades/", builds: ON },
  { slug: "you-exchange", url: "/you/exchange/", builds: ON },
  /* Your picture (release 38): the picture page, in both builds. */
  { slug: "you-picture", url: "/you/picture/", builds: BOTH },
  /* Messages (release 46): a row on You in both builds, as a new
     visitor meets it, with no message yet. */
  { slug: "you-messages", url: "/you/messages/", builds: BOTH },
  /* The owner's desk (release 46, 46.5 A): never linked, and to anyone
     but the owner it holds only its title and a line. */
  { slug: "desk", url: "/desk/", builds: BOTH },
  /* Ideas and problems (release 47, plans/boards.md): the board, a row
     on You in both builds, a list page with the shared list bar. Its
     posts are rows (.lc-row), so their words are content. */
  { slug: "board", url: "/board/", builds: BOTH },
  /* A vote with fixed answers (release 71, plans/boards.md, "Release
     71"), opened from its row at the top of the board: only with
     accounts. Its question comes from the account service, which calm
     never meets, so it measures the title and the line that says the
     vote could not be loaded. */
  { slug: "board-vote", url: "/board/vote/", builds: ON },
  /* The roadmap (release 49, plans/boards.md): the board's posts in
     three groups, the board's rows, in both builds. */
  { slug: "roadmap", url: "/roadmap/", builds: BOTH },
  /* The Race page (release 537; plans/races-more.md, change 1): Compete's
     Race row. Signed out, as the gate opens it: the code field and Sign
     in; the quiet line needs the service and is not shown. */
  /* The keys set to a person's hands. */
  { slug: "keyboard-your-hands", url: "/keyboard/your-hands/", builds: BOTH },
  /* The shelf of keyboards people made: with none on it, as a new service has it. */
  { slug: "keyboard-shelf", url: "/keyboard/shelf/", builds: ON },
  { slug: "race-live", url: "/race/", builds: ON },
  { slug: "leaderboards", url: "/leaderboards/", builds: ON },
  { slug: "ranked", url: "/ranked/", builds: ON },
  /* The rating (release 37, Q7): Play's Rating row. */
  { slug: "rating", url: "/rating/", builds: ON },
  /* The game boards (plans/boards.md, "Game boards"): Compete's Game
     boards row. Its entries come from the account service, which calm
     never meets, so it measures the page with an empty board. */
  { slug: "game-boards", url: "/leaderboards/games/", builds: ON },
  /* The Flags board (owner, December 20, 2026): with an empty list, as calm never meets the service. */
  { slug: "flags-board", url: "/leaderboards/flags/", builds: ON },
  /* The endless runs' boards: an empty board, as the game boards'. */
  { slug: "endless-boards", url: "/leaderboards/endless/", builds: ON },
  /* Service, the effort board (release 311): your week from the
     profile, the board (empty here, as calm never meets the service),
     and its rules. */
  { slug: "service-board", url: "/leaderboards/service/", builds: ON },
  /* Most improved (release 54, 54.3 A): Play's Most improved row. */
  { slug: "most-improved", url: "/most-improved/", builds: ON },
  /* The weekly hour (release 63): Play's Weekly hour row. */
  { slug: "weekly-hour", url: "/weekly-hour/", builds: ON },
  /* Weekly leagues (release 55), Rating's This week since
     plans/competing.md, release 4. */
  { slug: "rating-week", url: "/rating/#week", builds: ON },
  { slug: "totals", url: "/totals/", builds: ON },
  /* This season's book (release 64): Library's row after Shelves. */
  { slug: "site-book", url: "/site-book/", builds: ON },
  { slug: "profile", url: "/u/", builds: ON },
  /* The account's pages under You (plans/quiet.md, the profiles board). */
  { slug: "you-account", url: "/you/account/", builds: ON },
  { slug: "you-passkeys", url: "/you/account/passkeys/", builds: ON },
  /* Friends opens on the friends feed, and its three lists are on People,
     one level down (release 39, plans/boards.md, F1). */
  { slug: "you-friends", url: "/you/friends/", builds: ON },
  { slug: "you-friends-people", url: "/you/friends/people/", builds: ON },
  /* Discover, a row at the foot of Friends (release 203). */
  { slug: "you-friends-discover", url: "/you/friends/discover/", builds: ON },
  /* Books together, a row on You (release 39, F10). */
  { slug: "you-books", url: "/you/books/", builds: ON },
  /* A rival, a row on You (release 60). */
  { slug: "you-rival", url: "/you/rival/", builds: ON },
  /* Teams, under Play (release 65): signed out, the Sign in row. */
  { slug: "teams", url: "/teams/", builds: ON },
  /* A private progress link (release 73): Share my progress, from Stats,
     measured without the service (nothing to press until it answers),
     and the link's own page, measured with no code (it has ended). */
  { slug: "you-progress-link", url: "/you/progress-link/", builds: ON },
  { slug: "progress-view", url: "/p/", builds: ON },
  { slug: "you-page", url: "/you/page/", builds: ON },
  /* The inbox, the first row on You (release 35, plans/boards.md, R1). */
  { slug: "you-inbox", url: "/you/inbox/", builds: ON },
  /* Friend groups, under Play (release 39, plans/boards.md, F7), camps
     since release camps at /camps/; the slugs keep their old names. */
  { slug: "groups", url: "/camps/", builds: ON },
  /* A group race, beside Groups (release 41e). */
  { slug: "groups-race", url: "/camps/race/", builds: ON },
  /* Reading together (release 66), from each group on Groups. */
  { slug: "groups-reading", url: "/camps/reading/", builds: ON },
  /* The group league, from each group's row on Groups (release 67). */
  { slug: "group-league", url: "/camp-league/", builds: ON },
  /* A bracket and a relay, from each group's rows on Groups (release 68). */
  { slug: "bracket", url: "/bracket/", builds: ON },
  { slug: "relay", url: "/relay/", builds: ON },
  /* A group's shared boss, from its Boss row on Groups (release 69). */
  { slug: "groups-boss", url: "/camp-boss/", builds: ON },
  /* Classes (release 75), from Groups: a teacher's classes, one class
     (measured without the service: nothing to press until it answers),
     and Join a class, which needs no account. */
  /* Your groups on one page, and the one box for any code. */
  { slug: "your-groups", url: "/together/", builds: ON },
  { slug: "join", url: "/join/", builds: ON },
  { slug: "classes", url: "/classes/", builds: ON },
  { slug: "classes-class", url: "/classes/class/", builds: ON },
  { slug: "classes-join", url: "/classes/join/", builds: ON },
  /* Family groups (release 70), from Groups, as Classes: a maker's
     families, one family (measured without the service) and Join a
     family, which a child needs no account for. */
  { slug: "families", url: "/families/", builds: ON },
  { slug: "families-family", url: "/families/family/", builds: ON },
  { slug: "families-join", url: "/families/join/", builds: ON },
  /* Who is typing?, a child's place, measured signed out. */
  { slug: "who", url: "/who/", builds: ON },
  /* The section pages (plans/quiet.md, N7): one for each tab of the bar,
     five in both builds since release 119 (Play in Compete's place). */
  { slug: "menu-practice", url: "/menu/practice/", builds: BOTH },
  { slug: "menu-learn", url: "/menu/learn/", builds: BOTH },
  { slug: "menu-library", url: "/menu/library/", builds: BOTH },
  /* Play's page is Games itself since release 375; /menu/play/ redirects. */
  /* Compete (release 125, back): with accounts only. */
  { slug: "menu-compete", url: "/menu/compete/", builds: ON },
  { slug: "menu-you", url: "/menu/you/", builds: BOTH },
  /* Everything in a section (release 436; src/everything.njk): a page of
     its own for each section but You, whose page above is its own, and
     one for the site. Exhaustive by design, so longer than a menu. */
  { slug: "everything-practice", url: "/menu/practice/all/", builds: BOTH },
  { slug: "everything-learn", url: "/menu/learn/all/", builds: BOTH },
  { slug: "everything-library", url: "/menu/library/all/", builds: BOTH },
  { slug: "everything-compete", url: "/menu/compete/all/", builds: ON },
  { slug: "everything-site", url: "/menu/site/", builds: BOTH },
  /* You with ribbons worn (the board "Ribbons on You", December 9,
     2026): the rack under the codename, twelve at wear size. */
  { slug: "menu-you-ribbons", url: "/menu/you/", builds: BOTH, seed: "ribbons", wait: "[data-you-rack]:not([hidden]) svg" },
  /* The group pages of release 119 went in release 125: each section's
     page lists every link again, and their addresses redirect to it. */
  /* About the site */
  /* The guide and What's new grow by design with every release: a guide
     line, an entry. Their height is held for each 1,000 words of their
     content (grows: check-calm.mjs, "pace"), not in screens, so a new
     entry does not fail calm and a looser layout still does. */
  { slug: "guide-all", url: "/guide/all/", builds: BOTH, grows: true },
  /* The guide as pages (plans/guide-wiki.md): the front page (search, the
     tour and the lists of topics) and a topic and the A to Z are lists; an
     article grows with its part, as the whole guide does. */
  { slug: "guide", url: "/guide/", builds: BOTH },
  { slug: "guide-article", url: "/guide/games/", builds: BOTH, grows: true },
  { slug: "guide-topic", url: "/guide/topics/library-and-reading/", builds: BOTH },
  { slug: "guide-a-z", url: "/guide/a-z/", builds: BOTH },
  /* The About page (the owner's request of December 13, 2026). */
  { slug: "about", url: "/about/", builds: BOTH },
  /* The welcome, which nothing links to yet (plans/home-page.md). */
  { slug: "welcome", url: "/welcome/", builds: BOTH },
  /* The comparison, and one site's page (plans/compare.md). */
  { slug: "compare", url: "/compare/", builds: BOTH },
  { slug: "compare-site", url: "/compare/monkeytype/", builds: BOTH },
  { slug: "privacy", url: "/privacy/", builds: BOTH },
  { slug: "terms", url: "/terms/", builds: BOTH },
  { slug: "license", url: "/license/", builds: BOTH },
  { slug: "contact", url: "/contact/", builds: BOTH },
  { slug: "contact-thanks", url: "/contact-thanks/", builds: BOTH },
  /* What's new (release 42, plans/board.md): the public changelog, a
     list page with the shared list bar. Its entries are rows (.lc-row),
     so their words are content. It holds one day since December 26, 2026,
     nine titles at most, so its height no longer grows with the releases
     and is held as any page's is. */
  { slug: "changelog", url: "/changelog/", builds: BOTH },
  { slug: "search", url: "/search/", builds: BOTH },
  { slug: "sitemap", url: "/sitemap/", builds: BOTH },
  { slug: "why-contribute", url: "/why-contribute/", builds: BOTH },
  { slug: "reviews", url: "/reviews/", builds: BOTH },
  { slug: "thanks-wall", url: "/thanks-wall/", builds: BOTH },
  { slug: "shared-result", url: "/r/?v=1&wpm=62&raw=70&acc=96&con=88&dur=30&n=180&err=7&mode=words&lang=en-1k&lay=qwerty&d=2026-09-16#v=1&t=the%20quick%20brown%20fox%20jumps%20over%20it&o=3", builds: BOTH },
  /* A 15-second test shared with its replay: ten words reached of the
     eighty drawn. The replay and the words at rest show the ten
     (share/replay.js reachedText), and this holds them to it. */
  { slug: "shared-run-timed", url: "/r/?v=1&wpm=39&raw=40&acc=98&con=85&dur=15&n=50&err=1&mode=time&lang=en-1k&lay=qwerty&d=2026-11-14#v=1&t=up+perfect+both+studied+put+short+or+river+cat+nobody+milk+consider+walking+power+pass+past+late+best+totally+local+heart+works+walk+large+quit+business+million+watched+with+fire+art+houses+married+sell+strange+red+funny+created+dogs+won+early+already+add+changes+eventually+talked+should+suddenly+same+opened+wanted+hate+yet+woman+allow+people+miss+drinking+wrong+itself+information+before+slowly+against+him+animals+island+college+coming+girl+cost+house+leave+decided+instead+their+change+among+ordered+speech&ru=AQEydQBwjwEg0gFwa2VSclNmTnFKY1t0eCCMAWJ9b1p0UGh-IFRze3TeAXVXZGNpXGXWAWRjIEpwYnVYdFYgS3NvaGxvWHKRAXRgIFxvZXJoIGFyTmlJdmRlnQFyhAEgsgFjTWFYdFEgU25Qb1BixQE", builds: BOTH },
  { slug: "short-link-missing", url: "/s/", builds: BOTH },
  { slug: "offline", url: "/offline/", builds: BOTH },
  { slug: "not-found", url: "/404.html", builds: BOTH },
  { slug: "sw-reset", url: "/sw-reset/", builds: BOTH },
];

/* What opens over a page: a menu, a sheet, a dialog, a card. Each is
 * reached the way a person reaches it, a press at a time, and measured
 * by itself (`scope`), since the page under it is measured as a page.
 *
 *   depth   how many things were opened, one inside another, to get
 *           there from the page. The standard is two at most.
 *   steps   what to do, in order:
 *             { press, opens }  press the control, then wait for what
 *                               it opens; each of these is one level
 *             { run: true }     type the test to its end
 *             { comes }         wait for what the page opens by itself
 *                               (the card before a new key); one level
 *   at      the sizes it is measured at, where the way in differs
 *
 * Borrowed from the gates that already reach these: check-bottom-bar
 * (the phone menu), check-quick-menu (the test's header),
 * check-mode-bar (Options), check-rules-scope and check-modifiers (the two dialogs),
 * check-results-card (the card and Details), check-overlay-panels
 * (Settings over the page, and its Sections sheet), check-header-panels
 * (You's panel, with Sound and Dark theme), check-search (search). No
 * tab of the bar opens anything: each is a link to its section's page
 * (decision 6), and the phone menu's Sound is a switch, not a sheet. */
const TEN_WORDS = "/practice/?mode=words&words=10";
const testSetup = { press: "#tt-mode-summary", opens: "#tt-mode-sheet[open]" };
const options = { press: "#tt-options", opens: "#tt-options-panel:not([hidden])" };
/* Share on the results card, then its other ways to share. */
const cardShare = [{ press: "#tt-share", opens: "#share-sheet[open]" }, { press: "#share-sheet [data-share-more]", opens: "#share-sheet[data-more='open']" }];
/* Your picture at the top right of the header, at every width (release
   200): its menu, and the Settings window in it. */
const pictureMenu = { press: "#section-button-you", opens: "#picture-menu[open]" };
/* On a phone held upright the header has no picture: You, in the bar,
   opens the same menu (release 400). */
const youTab = { press: "#you-tab", opens: "#picture-menu[open]" };
const settingsWindow = { press: "#pm-settings-open", opens: "#pm-settings[open]" };

export const STATES = [
  /* Your picture's menu (release 200), which took the phone menu's place
     and You's panel's. */
  { slug: "open-picture-menu", name: "your picture's menu", url: "/privacy/", builds: BOTH, scope: "#picture-menu",
    at: { 390: { depth: 1, steps: [youTab] }, 1440: { depth: 1, steps: [pictureMenu] } } },
  { slug: "open-settings-window", name: "the Settings window of your picture's menu", url: "/privacy/", builds: BOTH, scope: "#pm-settings",
    at: { 390: { depth: 2, steps: [youTab, settingsWindow] }, 1440: { depth: 2, steps: [pictureMenu, settingsWindow] } } },
  { slug: "open-sound-window", name: "the Sound window of your picture's menu", url: "/privacy/", builds: BOTH, scope: "#pm-sound",
    at: { 390: { depth: 2, steps: [youTab, { press: "#pm-sound-open", opens: "#pm-sound[open]" }] }, 1440: { depth: 2, steps: [pictureMenu, { press: "#pm-sound-open", opens: "#pm-sound[open]" }] } } },
  /* The card before a lesson with new keys (viz/key-card.js), the first
     lesson's, which says the most. The page opens it. */
  { slug: "open-key-card", name: "the card before Lesson 1", url: "/practice/?lesson=81", builds: BOTH, scope: "#tt-key-card", test: true,
    at: { 390: { depth: 1, steps: [{ comes: "#tt-key-card[open]" }] }, 1440: { depth: 1, steps: [{ comes: "#tt-key-card[open]" }] } } },
  /* Search: "/" and Ctrl K open it at once (release 371; from release
     200 "/" went by way of your picture's menu). */
  { slug: "open-search", name: "search", url: "/privacy/", builds: BOTH, scope: "#site-search",
    at: {
      390: { depth: 1, steps: [{ key: "Control+KeyK", opens: "#site-search[open]" }] },
      1440: { depth: 1, steps: [{ key: "Control+KeyK", opens: "#site-search[open]" }] },
    } },
  /* Ask the guide's panel (plans/live-help.md, L1), from the button in
     the header, in the build with accounts only, and only while the
     guide is shown (src/_data/site.js, help; put away on December 15,
     2026): until then the page is in neither build's list. */
  { slug: "open-help-panel", name: "Ask the guide's panel", url: "/privacy/", builds: HELP_SHOWN ? ON : [], scope: "#help-panel",
    at: {
      390: { depth: 1, steps: [{ press: "#help-fab-button", opens: "#help-panel[open]" }] },
      1440: { depth: 1, steps: [{ press: "#help-fab-button", opens: "#help-panel[open]" }] },
    } },
  { slug: "open-library-panel", name: "the header's Library panel", url: "/privacy/", builds: BOTH, scope: "#section-panel-library",
    at: { 1440: { depth: 1, steps: [{ press: "#section-button-library", opens: "#section-panel-library:not([hidden])" }] } } },
  { slug: "open-test-setup", name: "the test's setup, on a phone", url: TEN_WORDS, builds: BOTH, test: true, scope: "#tt-mode-sheet",
    at: { 390: { depth: 1, steps: [{ press: "#tt-mode-summary", opens: "#tt-mode-sheet[open]" }] } } },
  /* The test's More menu (open-more) went in release 80: what it held
     is in Options, the run's own line, the main menu and the card. */
  /* Options in the test bar (plans/quiet.md, S5): punctuation, numbers,
     the word list, the rules, the modifiers, and since release 80
     Auto-advance, Tape and Pin. On a phone it is part
     of the test's setup, above. Test rules and Modifiers open from it;
     on a phone the sheet closes as the dialog opens, so one dialog is
     open at a time. (Quick settings in More went on 13 November 2026.) */
  { slug: "open-options", name: "Options, in the test bar", url: TEN_WORDS, builds: BOTH, test: true, scope: "#tt-options-panel",
    at: { 1440: { depth: 1, steps: [options] } } },
  { slug: "open-test-rules", name: "Test rules", url: TEN_WORDS, builds: BOTH, test: true, scope: "#tt-rules-dialog",
    at: {
      390: { depth: 2, steps: [testSetup, { press: "#tt-mode-sheet #tt-rules", opens: "#tt-rules-dialog[open]" }] },
      1440: { depth: 2, steps: [options, { press: "#tt-rules", opens: "#tt-rules-dialog[open]" }] },
    } },
  { slug: "open-modifiers", name: "Modifiers", url: TEN_WORDS, builds: BOTH, test: true, scope: "#tt-mods-dialog",
    at: {
      390: { depth: 2, steps: [testSetup, { press: "#tt-mode-sheet #tt-mods", opens: "#tt-mods-dialog[open]" }] },
      1440: { depth: 2, steps: [options, { press: "#tt-mods", opens: "#tt-mods-dialog[open]" }] },
    } },
  { slug: "results-card", name: "the results card, after ten words", url: TEN_WORDS, builds: BOTH, test: true, scope: "#tt-results",
    at: { 390: { depth: 0, steps: [{ run: true }] }, 1440: { depth: 0, steps: [{ run: true }] } } },
  { slug: "results-details", name: "the results card's Details", url: TEN_WORDS, builds: BOTH, test: true, scope: "#tt-results-details",
    at: {
      390: { depth: 1, steps: [{ run: true }, { press: "#tt-results-details > summary", opens: "#tt-results-details[open]" }] },
      1440: { depth: 1, steps: [{ run: true }, { press: "#tt-results-details > summary", opens: "#tt-results-details[open]" }] },
    } },
  /* Share this test (release 45): the share sheet, for the test as it
     is set up, at the end of the ways to share a run. The sheet turns to
     the test in place and folds the run's ways away, which is the one it
     closes, so it is two levels down, as it was in the menu. */
  { slug: "open-share-test", name: "Share this test's sheet", url: TEN_WORDS, builds: BOTH, test: true, scope: "#share-sheet",
    at: {
      390: { depth: 2, steps: [{ run: true }, ...cardShare, { press: "#tt-share-test", opens: "#share-sheet[open][data-flow='page']", closes: 1 }] },
      1440: { depth: 2, steps: [{ run: true }, ...cardShare, { press: "#tt-share-test", opens: "#share-sheet[open][data-flow='page']", closes: 1 }] },
    } },
  { slug: "open-settings", name: "Settings, opened over the page", url: "/practice/", builds: BOTH, test: true, scope: "#gt-panel",
    at: {
      /* Since release 200: your picture, Settings, then All settings at
         the window's foot, which closes the window and the menu as
         Settings opens over the page: one level down. */
      390: { depth: 1, steps: [youTab, settingsWindow, { press: "#pm-settings [data-pm-all]", opens: "#gt-panel[open][data-panel='settings'][data-ready]", closes: 2 }] },
      1440: { depth: 1, steps: [pictureMenu, settingsWindow, { press: "#pm-settings [data-pm-all]", opens: "#gt-panel[open][data-panel='settings'][data-ready]", closes: 2 }] },
    } },
  /* A book's details (plans/quiet.md, section 7, answer 1): the cover
     beside the title opens them, with the cover larger, the credits, the
     times, Read, Share and Reset progress. Stories and speeches share it. */
  { slug: "open-book-details", name: "a book's details", url: "/library/pinocchio/", builds: BOTH, scope: "#book-details",
    at: {
      390: { depth: 1, steps: [{ press: "#book-details-open", opens: "#book-details[open]" }] },
      1440: { depth: 1, steps: [{ press: "#book-details-open", opens: "#book-details[open]" }] },
    } },
  /* Settings is a list of groups, and a page for each (release 128): a
     group's page is one press from the list, and a picker one press on
     its page. Nothing in Settings is deeper than that. */
  { slug: "settings-picker", name: "the theme picker of Settings", url: "/settings/look/", builds: BOTH, scope: "#settings-main",
    at: {
      390: { depth: 1, steps: [{ press: "#settings-theme-open", opens: "#theme-picker[data-current]" }] },
      1440: { depth: 1, steps: [{ press: "#settings-theme-open", opens: "#theme-picker[data-current]" }] },
    } },
  /* An item page's More (a poem, an idiom, a parable): Read, Save to my
     texts and Share (plans/quiet.md, section 7, answer 7). */
  { slug: "open-item-more", name: "a poem's More menu", url: "/poetry/p-blake-tyger/", builds: BOTH, scope: "#corpus-more-menu",
    at: { 390: { depth: 1, steps: [{ press: "#corpus-more", opens: "#corpus-more-menu:not([hidden])" }] }, 1440: { depth: 1, steps: [{ press: "#corpus-more", opens: "#corpus-more-menu:not([hidden])" }] } } },
  /* How pins work (release 43): the Pinned page's own information
     sheet, its terms. */
  { slug: "open-pinned-help", name: "How pins work", url: "/you/pinned/", builds: BOTH, scope: "#pinned-help",
    at: { 390: { depth: 1, steps: [{ press: "[data-opens='pinned-help']", opens: "#pinned-help[open]" }] }, 1440: { depth: 1, steps: [{ press: "[data-opens='pinned-help']", opens: "#pinned-help[open]" }] } } },
  { slug: "open-depot-help", name: "How GuerillaCoin works", url: "/you/shop/", builds: BOTH, scope: "#depot-help",
    at: { 390: { depth: 1, steps: [{ press: "[data-opens='depot-help']", opens: "#depot-help[open]" }] }, 1440: { depth: 1, steps: [{ press: "[data-opens='depot-help']", opens: "#depot-help[open]" }] } } },
  /* How your room works: the information button's sheet, one press. */
  { slug: "open-quarters-help", name: "How your room works", url: "/you/room/", builds: QUARTERS_SHOWN ? BOTH : [], scope: "#quarters-help",
    at: { 390: { depth: 1, steps: [{ press: "[data-opens='quarters-help']", opens: "#quarters-help[open]" }] }, 1440: { depth: 1, steps: [{ press: "[data-opens='quarters-help']", opens: "#quarters-help[open]" }] } } },
  /* Trying on: a card pressed. */
  { slug: "open-depot-try", name: "Trying on", url: "/you/shop/", builds: BOTH, scope: "#item-sheet",
    at: { 390: { depth: 1, steps: [{ press: "#depot-sec-frame [data-try]", opens: "#item-sheet[open]" }] }, 1440: { depth: 1, steps: [{ press: "#depot-sec-frame [data-try]", opens: "#item-sheet[open]" }] } } },
  { slug: "open-missions-help", name: "How missions work", url: "/you/missions/", builds: BOTH, scope: "#missions-help",
    at: { 390: { depth: 1, steps: [{ press: "[data-opens='missions-help']", opens: "#missions-help[open]" }] }, 1440: { depth: 1, steps: [{ press: "[data-opens='missions-help']", opens: "#missions-help[open]" }] } } },
  { slug: "open-pay-help", name: "How the Pay book works", url: "/you/pay/", builds: BOTH, scope: "#pay-help",
    at: { 390: { depth: 1, steps: [{ press: "[data-opens='pay-help']", opens: "#pay-help[open]" }] }, 1440: { depth: 1, steps: [{ press: "[data-opens='pay-help']", opens: "#pay-help[open]" }] } } },
  { slug: "open-service-help", name: "How the Service book works", url: "/you/service/", builds: BOTH, scope: "#service-help",
    at: { 390: { depth: 1, steps: [{ press: "[data-opens='service-help']", opens: "#service-help[open]" }] }, 1440: { depth: 1, steps: [{ press: "[data-opens='service-help']", opens: "#service-help[open]" }] } } },
  /* Add to collection (release 44): More, then its row, opens the sheet
     of your collections; a new visitor has none yet, so it shows New
     collection alone. Two levels, as the standard allows. */
  { slug: "open-collect-sheet", name: "the Add to collection sheet", url: "/poetry/p-blake-tyger/", builds: BOTH, scope: "#collect-sheet",
    at: {
      390: { depth: 2, steps: [{ press: "#corpus-more", opens: "#corpus-more-menu:not([hidden])" }, { press: "#corpus-collect", opens: "#collect-sheet[open]" }] },
      1440: { depth: 2, steps: [{ press: "#corpus-more", opens: "#corpus-more-menu:not([hidden])" }, { press: "#corpus-collect", opens: "#collect-sheet[open]" }] },
    } },
  /* A word list's source and licence, behind its information button. */
  { slug: "open-wordlist-about", name: "a word list's About", url: "/wordlists/en-1k/", builds: BOTH, scope: "#wordlist-about",
    at: { 390: { depth: 1, steps: [{ press: "[data-opens='wordlist-about']", opens: "#wordlist-about[open]" }] }, 1440: { depth: 1, steps: [{ press: "[data-opens='wordlist-about']", opens: "#wordlist-about[open]" }] } } },
  /* An information sheet (release 41a): the opening paragraph of the
     guide's part on the games, More in the guide and Close. The words
     are the guide's, so they count as content (data-calm-content). */
  { slug: "open-info-sheet", name: "an information sheet", url: "/games/", builds: BOTH, scope: "dialog.info-sheet",
    at: { 390: { depth: 1, steps: [{ press: "a.info-btn", opens: "dialog.info-sheet[open]" }] }, 1440: { depth: 1, steps: [{ press: "a.info-btn", opens: "dialog.info-sheet[open]" }] } } },
  /* What's new's Filters (release 42; the owner's answer of 15 November
     2026: one Filter button that opens a sheet): the label, New, Better
     or Fixed, and the sort, in the list pages' shared sheet. */
  { slug: "open-changelog-filters", name: "What's new's Filters", url: "/changelog/", builds: BOTH, scope: "#lc-changelog-sheet",
    at: {
      390: { depth: 1, steps: [{ press: "#lc-changelog [data-lc-open]", opens: "#lc-changelog-sheet[open]" }] },
      1440: { depth: 1, steps: [{ press: "#lc-changelog [data-lc-open]", opens: "#lc-changelog-sheet[open]" }] },
    } },
  /* How messages are kept, behind Messages' information button (release
     46): where they are, replies, and how long they are kept. */
  { slug: "open-messages-help", name: "How messages are kept", url: "/you/messages/", builds: BOTH, scope: "#messages-help",
    at: { 390: { depth: 1, steps: [{ press: "a.info-btn[data-opens='messages-help']", opens: "#messages-help[open]" }] }, 1440: { depth: 1, steps: [{ press: "a.info-btn[data-opens='messages-help']", opens: "#messages-help[open]" }] } } },
  /* The board's Filters (release 47, 47.1 A): the board, the label, the
     status and the sort, in the list pages' shared sheet. */
  { slug: "open-board-filters", name: "the board's Filters", url: "/board/", builds: BOTH, scope: "#lc-board-sheet",
    at: {
      390: { depth: 1, steps: [{ press: "#lc-board [data-lc-open]", opens: "#lc-board-sheet[open]" }] },
      1440: { depth: 1, steps: [{ press: "#lc-board [data-lc-open]", opens: "#lc-board-sheet[open]" }] },
    } },
  /* Most improved's Filters (release 54): the test and its language,
     as on the leaderboards. Its button stays while the service cannot
     be reached, as it is for calm. */
  { slug: "open-improved-filters", name: "Most improved's Filters", url: "/most-improved/", builds: ON, scope: "#mi-filters",
    at: {
      390: { depth: 1, steps: [{ press: "#mi-filters-open", opens: "#mi-filters[open]" }] },
      1440: { depth: 1, steps: [{ press: "#mi-filters-open", opens: "#mi-filters[open]" }] },
    } },
  /* How the board works, behind its information button (release 47). */
  { slug: "open-board-help", name: "How the board works", url: "/board/", builds: BOTH, scope: "#board-help",
    at: { 390: { depth: 1, steps: [{ press: "a.info-btn[data-opens='board-help']", opens: "#board-help[open]" }] }, 1440: { depth: 1, steps: [{ press: "a.info-btn[data-opens='board-help']", opens: "#board-help[open]" }] } } },
  /* How a vote works, behind the vote page's information button
     (release 71), with accounts only. */
  { slug: "open-vote-help", name: "How a vote works", url: "/board/vote/", builds: ON, scope: "#vote-help",
    at: { 390: { depth: 1, steps: [{ press: "a.info-btn[data-opens='vote-help']", opens: "#vote-help[open]" }] }, 1440: { depth: 1, steps: [{ press: "a.info-btn[data-opens='vote-help']", opens: "#vote-help[open]" }] } } },
];

/* The page's content: what a person came to type or to read. Its words
 * are not the interface's, so they are left out of the count of words
 * (its text sizes and its controls are measured like everything else).
 * Four things, and nothing else:
 *
 *   1. the text to type;
 *   2. literature where it is shown to be read: a page of a book, a
 *      story or a speech, a poem, a parable, a quote, an idiom's meaning;
 *   3. the rows of a catalog: on a list page, the entries the list is
 *      made of (a book, a quote, a lesson, a drill, a challenge, a word
 *      list, an author, a picture for the background), each with its
 *      title, byline and description;
 *   4. the body of the guide and of the other articles.
 *
 * The gate knows them by the names the templates give them today. From
 * here on a template marks content itself, with the attribute
 * data-calm-content, and this list need not grow. Headings, labels,
 * buttons, hints, counts, filters, empty pages, the header, the bar and
 * the footer are interface wherever they are. */
export const CONTENT = [
  "[data-calm-content]",
  "#tt-text",                      // 1. the text to type
  ".foot-log__line",               //    and the day's line on the log at the foot of the page
  ".book-reader__page-content",    // 2. a page of a book, a story or a speech
  ".reader__body",                 //    the reader: a quote, a poem, a fact, a book
  ".corpus-page__text",            //    a poem or a parable on its own page
  ".corpus-page__meaning",         //    what an idiom means
  ".corpus-page__moral",           //    a parable's moral
  ".lc-row",                       // 3. a row of a list
  ".month__grid",                  //    the days of a calendar, each a number
  ".search-result",                //    a row of the search page's results
  ".wordlist-detail__list",        //    the words of a word list
  ".bg-card",                      //    a picture in the backgrounds gallery, with its title and maker
  "article.article-body",          // 4. the guide, privacy, terms, the license, the site map
  "article.prose",                 //    why contribute
  /* A book's page and an author's (plans/apple-sitewide.md, phase 1):
     the description (in the details sheet) and the note on an author are prose about the work,
     and the chapters, the books and the titles are rows of a catalog. */
  ".book-about__body p",
  ".book-chapters__list",
  ".book-author p",
  "#author-note",
  ".author-works__list:not(.author-works__list--lists)",
  ".author-books",
];

/* The phone's bar of tabs, and how many it may hold: the standard's
   five (Practice, Learn, Library, Play, You, in both builds since
   release 119). Phase 3 moved Menu to the header and lowered this
   from 6. */
export const BAR = "[data-tab-bar]";
export const MAX_BAR_TABS = 5;

/* At most this many levels from a page to anything that opens. */
export const MAX_DEPTH = 2;

/* The menus (release 119, plans/menus.md, answer 4): a menu page is
   every page under /menu/. Since release 125 (the owner, 22 November
   2026) it lists every link of its section in full-width rows and may
   scroll (plans/quiet.md, standard 11 as restated), and nothing in the
   navigation is more than this many presses from the bar: a tab and
   then a link. */
export const MENU_PAGE = /^\/menu\/(?!site\/)[a-z]+\/$/;
export const MAX_PRESSES = 2;
/* The list of Settings' groups (release 128, plans/menus.md, answer 3)
   fits one phone screen, 390 by 844, without scrolling. */
export const ONE_SCREEN_PAGE = /^\/settings\/$/;
export const MAX_MENU_SCREENS = 1;
