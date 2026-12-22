# The Apple way, site-wide

The owner, 22 November 2026: "Yes I want the apple design everywhere on the site", after the design board "The Apple Way, Site-Wide" (a private claude.ai design canvas; its thirteen pages are described here so the repository holds the plan).

## The rules every page follows

1. One idea per screen: the page opens on the one thing most people came for, in large type.
2. The rest in small type below. Nothing is removed; every link and setting stays.
3. Two equal buttons where there is a choice (Continue and Read; Next test and Share).
4. Plain text links inside a sentence or a list: no chips, boxes or arrows unless something opens a list. A link or a button that stands alone and does something is the plain button, not underlined words (the owner, December 22, 2026; plans/small-details.md, number 3).
5. Shown, not hidden: a book's description and an author's note are prose on the page, not behind an info button.
6. On a phone, the same in one column; every target at least 44 px; no sideways scroll.
7. Unchanged: every page, link and setting; the site's colors and dark theme; the header (search, Settings gear, user icon); keyboard and screen reader use.

## The board's three open choices, taken as drawn unless the owner says otherwise

- Home: three large doors under the test: Continue your book, Today's quote, Next lesson (each shown only when it has something to show).
- Footer: a directory in five columns (Practice, Learn, Library, Play and Compete, The site), with one closing line.
- Settings on a computer: a sidebar of the groups with their values, the chosen group beside it; phones keep the list and pages.

## Phases, one release each, in this order

1. A book and an author: cover large, title, author, the description and the author's note as prose, a thin progress line with where you stopped, Continue and Read equal; chapters as a quiet list; the author page with life dates, note, books as covers, then quotes under a clear title, each count once.
2. Home: the test as the hero; the three doors (removed again in release 145 at the owner's word: the test alone). Built on `task/apple-2` (22 November 2026): see plans/boards.md, "The Apple way, phase 2: the home page".
3. The results card: the speed very large, three numbers, Next test and Share equal, More about this run.
4. Stats: four large numbers (speed, accuracy, time, streak) with a period switch (Week, Month, Year, All time), one chart, the detail pages as plain links. Built on `task/apple-4` (23 November 2026): see plans/boards.md, "The Apple way, phase 4: Stats".
5. The Library: a headline, shelves of covers scanned sideways (Continue reading first), each with See all; the other parts as large plain links. Built on `task/apple-5` (23 November 2026): see plans/boards.md, "The Apple way, phase 5: the Library".
6. Settings on a computer: the sidebar and pane.
7. Games: one featured game large, every game a tile with your best.
8. The footer directory.

## Every page (the owner, 23 November 2026: "Get this design work done ASAP. Are there any gaps in our Apple design? Have we applied or planned to apply it to all menus/submenus etc.?")

An audit of the site's 145 page templates against the phases above and plans/guerrilla-theme.md, items 12 to 19, found most pages in no plan. Done before this: the menus (release 131), a book and an author (132, 136), the results card (140), Stats (143), the Library's front (146). Everything else is done in families, one release each, three at a time, after a shared set of parts.

### The shared parts (first)

One set of Apple parts, as Nunjucks partials and one stylesheet, that every page uses: the large title (with its back link and its help button), quiet rows (the glist rows, with a value at the right), large-number tiles, the segmented switch, a shelf of covers, two equal buttons, plain links in groups, the sheet (help, filters, settings, confirm), the empty state (one line, one action, the mascot's voice where it fits), and the toast. A design gate, `check-apple`, holds every page to them: each page has the large title; no chips, boxed lists or arrows where nothing opens a list; targets 44 px; no page-level sideways scroll; the same sheet everywhere.

### The families, in order

- **A. The three planned phases:** Settings on a computer (sidebar and pane), Games (one featured, every game a tile with your best), the footer directory.
- **B. The small parts on every page:** help sheets, dialogs and confirmations, toasts, empty states, filter sheets, the test's settings sheet (item 18, sheets on a phone).
- **C. The Library's lists and items:** short stories, speeches, plays, poems, songs, rhymes, quotes, idioms, fables and parables, word lists, facts, Wikipedia, first and last lines, Today, the shelves and a shelf, this season's book. Each kind's list leads with a headline and a shelf, then the list as quiet rows; each item page follows a book's page (phase 1): the title large, the work as prose, two equal buttons, your typing (stats per work), then the rest quietly.
- **D. Learn:** the lessons page (item 13: one large Next lesson, the course as a quiet path), drills, challenges, the modes page, your texts, dictation, endurance and long runs.
- **E. Compete:** leaderboards and the hub (item 14: your own place first, large), ranked runs, rating, weekly leagues, Most improved, the weekly hour, duels, open duels, your rival.
- **F. You and Together:** You's page, account, friends, people, your picture, pinned, collections, highlights, books together, Missions, messages, passkeys, the progress link; groups, teams, classes, families and their join pages, the group race, the shared boss, reading schedules, the group league, brackets and relays; the Supply Depot, the Cache and outfitting.
- **G. The site's own pages, shared pages and search:** the Assembly (board, post, vote), The Wire, Battle Plans, the Field Manual, the Dead Drop, privacy, terms and license, Terrain, Strength in Numbers, why contribute, reviews and the thanks wall, 404 and offline; a shared run (/r/), short links, the public profile (item 15), sign-in; search (item 17: one large field, quick links, results by kind).
- **H. While you type, and motion:** the test while you type (item 12), the Field Post as a plain mail list (item 16), small purposeful motion (item 19).

The owner's desk is the owner's own and comes last.

**Complete (24 November 2026).** Every family is built, and the last pages followed on `task/last`: the test's modifiers that are on as quiet rows, its mode sheet, Test rules and Modifiers in the shared sheet's classes, and the owner's desk (the large title, quiet rows, tiles and the shared sheet). See plans/boards.md, "The Apple way, the last pages". Those pages came off check-apple's STILL list on `task/apple-still` (24 November 2026), which is now empty: Settings and its groups, Games and the seven games, Learn's and Compete's pages on the shared parts, and the reader beside the test in NO_TITLE, since its page is the text. See plans/boards.md, "The Apple way, the pages still to move".
6. Settings on a computer: the sidebar and pane. Built on `task/apple-fama` (23 November 2026), from the board's artboards 6 and A1: see plans/boards.md, "The Apple way, family A".
7. Games: one featured game large, every game a tile with your best. Built on `task/apple-fama` (23 November 2026), from artboards 7 and A2: see plans/boards.md, "The Apple way, family A".
8. The footer directory. Built on `task/apple-fama` (23 November 2026), from artboards 8 and A3, with the owner's answer that on a phone the five groups are rows that open in place, the current section's open: see plans/boards.md, "The Apple way, family A".
- C. The Library's lists and items: built on `task/apple-famc` (23 November 2026), from artboards C1 to C3, all but the reader (/read/): see plans/boards.md, "The Apple way, family C".
