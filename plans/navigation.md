# Navigation plan

How a person moves around GuerillaType, at every width, so that it feels like an app on a phone and on a computer. Written on 31 October 2026 from the live site (main at e061898), measured with Playwright at seven sizes, and from the templates, scripts and gates. It builds on the [minimal UI plan](minimal-ui.md). Numbers such as "decision 2" refer to its decisions of 17 October; codes such as N5 or H1 refer to its recommendations. Where this plan departs from a decision it says which one and why. Values (colors, radii, durations) belong to the [design system plan](design-system.md), icons to the [icon plan](icons.md), words to the [copy plan](copy.md), and the accessibility rules to the [accessibility plan](accessibility.md).

The screenshots are in `/tmp/nav-audit/`, outside the repository. Comparisons with other products are from general knowledge, not from checks made today, and say so.

## 1. The standard

Best in class here means the navigation disappears while a person types, and gets them anywhere in two clicks the rest of the time. Measurably:

1. **Two clicks.** From any page, at any width, in both builds: every section and index page is at most two clicks away (open a menu, click; or one click on a footer link or a tab), and every single item is at most three. `check-menu-coverage` proves it. (This is decision 37, unchanged.)
2. **Few links, none repeated.** At most 8 links per section's panel, or 14 in a panel of four groups of at most five, and 37 in all the header panels together (42 with accounts on; the cap rose by one on 12 November 2026 for Letter practice, by one more for Compete, a section of its own with Leaderboards, Ranked run and Daily ranked run, and by one each for Site totals in Compete, which only an accounts build has, Endurance and Dictation in Practice, and First and last lines in Library, in releases 19, 25, 26 and 27; since the owner's decisions of 8 November 2026; sections 15, 16 and 17; Rhymes, Self-talk and Facts joined Library, notes/rhymes.md); `check-menu-coverage`, section G, holds the numbers; at most 11 in the footer; no address twice on one surface; no label that leads to two places. Today: 155 links, 19 addresses repeated. *Since release 76 (plans/boards.md, M.2) the per-panel caps are replaced by one rule: titled groups of at most five rows, at most five groups in a section, every page a row; and the footer is five links (N.3).*
3. **Short paths for the keyboard.** At most 8 Tab stops before the main content (today 14). Crossing a whole panel takes at most 8 Tabs (today 27 for Practice).
4. **Targets.** Every navigation control is at least 44 by 44 CSS pixels (WCAG 2.5.5, the AAA level the accessibility plan wants where it is cheap). Nothing is under 24 pixels with too little space around it (2.5.8, AA).
5. **The right pattern for the job.** Header menus are disclosures (a button that shows a list of links), not ARIA menus; Escape closes and returns focus to the button; nothing opens on hover (decision 38).
6. **Nothing in the way of typing.** During a run, no menu opens by itself, the header steps back (decision 18), and on a phone no navigation at all sits between the text and the phone's keyboard. With the keyboard open, at least two lines of text stay visible in portrait and in landscape.
7. **Works when squeezed.** Every menu link can be reached at 320 by 256 CSS pixels (400 percent zoom, WCAG 1.4.10) and in landscape on the smallest phone (568 by 320).
8. **One source.** The header panels, the phone menu, the bottom bar, the footer, the breadcrumbs and the search index all read one data file, so they cannot drift apart.
9. **Calm motion.** Menus and sheets move for about 150 ms or not at all; with reduced motion, nothing moves (decision 32).
10. **True in both builds.** The only difference with accounts on is three links in You and one line of status text.

## 2. What is there now

Measured on guerillatype.com on 31 October 2026 at 360x740, 390x844 and 768x1024 (touch, as phones and a tablet), and 1024x768, 1280x800, 1440x900 and 1920x1080 (mouse).

### Header

- 69 px tall at every width, sticky.
- **1280 px and wider**: the gorilla mark, the wordmark and the subtitle "A free typing tutor"; seven section buttons (Practice, Learn, Library, Compete, Games, Stats, Contribute), each 44 px tall; five icon buttons of 44 by 44 (settings, fullscreen, search, theme picker, menu). The menu button sits beside the full navigation it repeats. (`header-1280x800.png`, `header-1440x900.png`, `header-1920x1080.png`)
- **768 to 1279 px**: no section buttons at all, only the five icon buttons. A 1024 or 1200 px laptop gets the menu button alone. (`header-768x1024.png`, `header-1024x768.png`)
- **480 px and narrower**: the mark only, then settings, theme and menu. Search is hidden. The menu button is 40 px wide. (`header-360x740.png`, `header-390x844.png`)
- No section is marked as current on a page such as /about/, /drills/ or /settings/: the match only works when the address starts with the section's own address.
- A streak chip (a ▲ text glyph and "3 d") shows beside the buttons above 768 px once a streak exists.
- Tab order from page load at 1440: skip link, logo, seven sections, five buttons, then the page: 14 stops before the content. Every stop shows a 2 px focus ring. (`focus-visible-1440x900.png`)

### Megamenus (1280 px and wider)

- Seven panels, **155 links** (157 with accounts on), **133 distinct addresses**.

  | Panel | Links | Groups |
  |---|---|---|
  | Practice | 26 | Quick start 9, Choose a mode 9, Personalized 8 |
  | Learn | 25 | Lessons 8, Row and finger drills 8, Specialty drills 9 |
  | Library | 24 | Long-form text 7, English word lists 8, Specialty word lists 9 |
  | Compete | 19 (21 with accounts) | Speed challenges 6, Accuracy and more 6, Track your progress 7 (9) |
  | Games | 19 | Falling and flying words 9, Races and battles 3, Puzzles and memory 7 |
  | Stats | 20 | Your data 6, Detail reports 7, Settings and help 7 |
  | Contribute | 22 | Suggest content 8, Reviews and thanks 5, About the site 9 |

- **Repeats.** 19 addresses are linked more than once: "Your texts" four times; personal bests three times; today's quote, achievements, speed over time, daily activity, lesson trends, letter pairs, the stats page, games, challenges, books, idioms, poetry and parables twice each. Inside the Practice panel alone, three addresses appear twice ("Untimed tape" under two headings; "30-second tape" and "Tape"; "30-second test" and "Timed test").
- **One label, two places.** "My missed words" opens a test in Practice and a list page in Library. "Code: Python" opens a drill in Learn and a word list in Library.
- **Variants listed as destinations.** 31 links are `/practice/?mode=` variants: three tape lengths, three test lengths, four word counts, and so on.
- **Size.** Every panel is full width and a fixed 760 px tall at 1440 and 1920 (719 px at 1280x800), whatever it holds. The Stats panel's links end about 320 px into the panel; the rest is empty. (`mega-stats-1920x1080.png`)
- **At 1280 px** the Featured box wraps under the columns, so the Practice, Compete and Contribute panels scroll; Compete is 1,035 px of content in a 719 px panel. (`mega-compete-1280x800.png`, `mega-contribute-1280x800.png`)
- **Targets.** Link rows are 33 to 34 px tall. The links inside the Contribute note are 18 px tall.
- **Roles.** Each panel is `role="menu"` with `role="menuitem"` links, and holds 28 `h3` headings in all, placed before every page's `h1`. Triggers carry `aria-haspopup="true"` and no `aria-controls`.
- **Keys.** Enter on a trigger opens it and focuses the first link. Arrow keys do nothing, though `role="menu"` promises them. Escape closes the panel but drops focus to the page body, not back to the button. Leaving the Practice panel takes 27 Tabs.
- **Hover.** Panels open 100 ms after the pointer rests on a trigger, also during a test: moving the mouse across the header mid-run drops the 760 px Learn panel over the text. (`practice-during-menu-hover-1440x900.png`)
- The Compete Featured box shows an em dash for a challenge with no best yet.
- All 21 panel screenshots: `mega-<panel>-<size>.png` for each of the seven panels at 1280, 1440 and 1920.

### The menu drawer

- Opens from the menu button at **every width**, including 1920. A panel 420 px wide on a computer, full width on a phone.
- **163 links**: four quick tiles (Tape sprint, 30-second test, Today's quote, Stats), a filter box, a profile card, nine collapsed groups with counts (Practice 23, Learn 25, Library 24, Compete 19, Games 19, Stats 16, Contribute 14, Project 5, Site 8), a theme row, and a footer row of three links laid out in four columns, which leaves an empty gray fourth cell. (`drawer-390x844.png`, and `drawer-<size>.png` for every size)
- With every group open the list is 7,667 px long: 10 to 19 screens of scrolling. (`drawer-practice-open-<size>.png`)
- Group names and tiles are set in spaced capitals.
- **Landscape breaks it.** The brand row, tiles, filter, theme row and footer row are fixed, and only the list between them scrolls. On a landscape phone that list is **15 px tall at 740x360, 30 px at 667x375, 45 px at 844x390, and 0 px at 568x320**. The sections cannot be reached. (`drawer-landscape-740x360.png`, `drawer-landscape-667x375.png`, `drawer-landscape-844x390.png`) The same happens at 400 percent zoom.
- **Targets under 44 px:** the close button (40 by 40), the theme button (89 by 36), the brand link (32 px tall).
- **Good already:** inert while closed (accessibility phase 1), Escape closes it and returns focus to the menu button, Tab stays inside while it is open.
- It is a `role="dialog"` without `aria-modal`, kept modal by a script. Opening it focuses the filter on a computer and the brand link on a phone.
- The site map has three names: "Site map" in the Stats panel, "Site index" in the drawer, "Sitemap" in search.

### Footer

- Seven links: About, FAQ, Contact, Support, Privacy, Terms, License, and the copyright. Links are 35 to 41 px tall and 27 to 53 px wide (FAQ is 27). (`footer-<size>.png`)
- `check-menu-coverage` does not count footer links: a page only the footer reaches fails it.

### Breadcrumbs

They name sections no menu uses. Live: Settings, FAQ and the guide sit under "Insights" (a word the glossary forbids), Terms under "Legal", Contact under "Project".

### The practice page and the phone

- **The header never changes during a run**, at any width: same size, full opacity. (`practice-during-<size>.png`)
- **Phones (360 and 390 wide).** The practice toolbar is fixed under the header, 63 px tall, so header and toolbar take 132 px. The toolbar is 388 px wide on a 360 px screen and 409 on a 390 px one: the last button (Feedback) is cut off, and the buttons are 31 to 34 px wide. The live numbers are squeezed to zero width, so neither the timer nor the speed shows, before or during a run. (`practice-before-390x844.png`, `practice-during-390x844.png`)
- **Landscape phone, 844x390**: header and toolbar take 120 px, 31 percent of the screen, before the phone's keyboard opens. (`practice-during-landscape-844x390.png`) A landscape keyboard takes roughly half of what is left.
- **With the phone's keyboard open.** A real keyboard cannot be opened in Playwright, so `practice-during-kbopen-390x844.png` and `practice-during-kbopen-360x740.png` were taken at 390x500 and 360x400, about the space left above the keyboard. The text stays visible because all the chrome is at the top, but 132 of 500 px (26 percent) is chrome.
- **Tablet and desktop**: the on-screen keyboard picture is 330 to 438 px tall under the text (decision 20 turns it off by default). (`practice-during-1440x900.png`)
- **Nothing reacts to the phone's keyboard.** No script reads `visualViewport`. `env(safe-area-inset-bottom)` is used once, by the tap-to-type keyboard (`virtual-keyboard.css`), which is off by default and fixed to the bottom of the screen at z-index 60. `viewport-fit=cover` is already set in `base.njk`.
- **Installed app.** `site.webmanifest` asks for `"display": "standalone"`, starts at `/`, and has four shortcuts. No CSS or script looks at `display-mode`, so the installed app is the browser site without an address bar or a back button.
- Other fixed things at the bottom of the screen: the back-to-top button (`base.css`) and the toast (`toast.css`).

### Code and copy

- `src/_data/megamenu.js` feeds the header panels, the drawer and (by its own comment) the footer, though the footer is written by hand. `src/_data/navigation.js` exists and nothing reads it.
- `src/assets/js/megamenu.js` fills the Featured boxes, which fetch `/data/lessons.json`, `/data/challenges.json` and the quotes.
- The help text in `info-modal.js` describes the drawer ("the menu at the top right. It starts with shortcuts (a sprint, a 30-second test, today's quote and your stats)"). It becomes false the day the menu changes.
- The search index in `search.js` uses its own section names ("Compete", "Project", "Practice surface", "Quotes browser").
- `input-capture.js` keeps keys away from the typing input when focus is inside `[role="menu"]` or `.nav-panel`. Changing the panels' role means changing that selector.
- Gates that read or click the current menus: `check-menu-coverage`, `check-menu-subtext`, `check-nav-scroll`, `check-keyboard-paths`, `check-course` (the Learn Featured box), `check-upgrade` (opens Learn), `check-voice` (reads `megamenu.js`), `check-social` (the drawer's Inbox link), `check-punctuation-storm` and `check-bigram-chord` (each asserts a menu link to its page), `check-look` and `check-polish-fixes` (the theme picker), and the `smoke.mjs` and `qa.mjs` scripts.

## 3. Problems, ranked by harm

1. **In landscape and at high zoom the drawer's links cannot be reached.** Below 1280 px the drawer is the only menu, and on a landscape phone its list is 0 to 45 px tall. This is lost access, and a WCAG 1.4.10 failure at 320 by 256.
2. **The menus break the keyboard and screen reader contract.** `role="menu"` promises arrow keys that do nothing; Escape drops focus to the page body; 28 menu headings come before each page's `h1`; a screen reader user meets 155 menu items on every page (WCAG 4.1.2, 2.4.3, 1.3.1).
3. **Navigation gets in the way of typing.** A panel 760 px tall opens on hover in the middle of a run and covers the text. The header never steps back.
4. **On phones the practice page loses its numbers and a button.** The toolbar is wider than the screen; the live numbers have zero width; header and toolbar take 26 percent of the space left above the keyboard, 31 percent of a landscape screen before it.
5. **Too many links, said several times.** 155 panel links and 163 drawer links, 19 repeated addresses, two labels with two destinations, and lengths listed as if they were places. Choices take longer, Tab paths are long, and the menus look busy.
6. **Two menus at once on wide screens, none in the middle.** At 1280 and up the drawer repeats the header; from 768 to 1279 the sections are hidden behind one button, though four would fit.
7. **Search is hidden on phones.** At 480 px and narrower it is three taps away (menu, Site, Search) or a filter that only searches the menu.
8. **Small targets.** Panel rows 33 to 34 px, drawer close 40, theme 36, the phone menu button 40 wide, footer links 35 to 41, practice buttons 30 to 41 wide.
9. **Names that disagree.** "Insights", "Project" and "Legal" in the breadcrumbs; three names for the site map; search sections that match no menu; spaced capitals; the empty footer cell; panels that are mostly empty space.
10. **Nothing that makes it feel like an app.** Nothing reacts to the phone's keyboard, nothing is within thumb reach, and the installed app is the website without its address bar.

## 4. The proposed structure

Four sections, as decision 1 says: Practice, Learn, Library, You. Everything about the site moves to the footer. The same lists appear in the desktop panels and the phone menu, from one data file.

### The tree

Accounts-only links are marked **(accounts)**. Text in brackets beside a link is plain text next to it, not part of the link, so the link keeps its label alone (`check-menu-subtext`).

**Practice**
- *Type*
  - Start typing: `/` (the test, in the mode used last; decisions 10 and 13)
  - Today's quote: `/practice/?mode=quote&quote=daily`
  - Adaptive practice: `/practice/?mode=adaptive`
  - Your texts: `/custom/`
- *Games*
  - Catch the Word: `/practice/game/`
  - Typing Race: `/practice/race/`
  - Boss Battle: `/practice/boss/`
  - All games: `/games/`

**Learn**
- *Lessons*
  - Next lesson: `/practice/?lesson=<the first lesson not yet passed, in teaching order>`; `/practice/?lesson=1` until the script has looked; hidden once every lesson is passed
  - All lessons: `/lessons/`
- *Drills*
  - Home row: `/practice/?drill=home-row`
  - Top row: `/practice/?drill=top-row`
  - Bottom row: `/practice/?drill=bottom-row`
  - All drills: `/drills/`
- *Challenges*
  - Sprint: `/practice/?mode=time&duration=60&challenge=sprint`
  - All challenges: `/challenges/`

**Library**
- Books: `/library/`
- Quotes: `/quotes/`
- Poetry: `/poetry/`
- Idioms: `/idioms/`
- Fables and parables: `/parables/`
- Word lists: `/wordlists/`

**You**
- Stats: `/stats/` [12-day streak, level 4, best 64 wpm; shown once the profile has runs; decision 12]
- Personal bests: `/stats/#mode-bests`
- Achievements: `/stats/#achievements-grid`
- Leaderboards: `/leaderboards/` **(accounts)**
- Daily ranked run: `/practice/?ranked=daily` **(accounts)**
- Settings: `/settings/`
- Account: `/settings/#account-card` **(accounts)** [Signed in as quiet-otter-17, when signed in]
- Inbox: `/inbox/` [2 new, when there are unread announcements]

**Footer, and "More" in the phone menu**
- Guide `/guide/`, FAQ `/faq/`, About `/about/`, Blog `/blog/`, Contribute `/contribute/`, Support `/support/`, Contact `/contact/`, Privacy `/privacy/`, Terms `/terms/`, License `/license/`, Site map `/sitemap/`

**Always in the header:** the logo (`/`), Search (opens the search dialog; its "See all results" link opens `/search/`), and the theme toggle on wider screens.

**Counts.** Header panels: 8, 8, 6 and 5 links, 27 in all (30 with accounts), against 155. Footer: 11, against 7. Phone menu: 36 links and 2 buttons (39 and 2 with accounts), against 163.

The three drills and the one challenge are my guesses at the most used. Before building, replace them with the most visited from Umami's page counts (decision 9 asks for the most used).

### Why these choices

- **Modes and lengths are not in the menu.** The mode bar (decision 15) shows every mode and length on the practice page, one click away. "Start typing" lands there. This is decision 5, applied fully: Practice lists places, not variants.
- **Today's quote and Start typing appear once.** On phones they are the two buttons at the top of the menu (decision 10), so the phone menu's Practice list leaves them out. On desktop they head the Practice panel.
- **Next lesson replaces the Featured box.** The Learn Featured box already worked out the next lesson; one link does the same job in one line, with no box (decision 5). It reads the profile straight from storage and never creates one, as `main.js` does for the inbox count.
- **Guide and FAQ move to the footer.** They lived in the Stats panel, which goes. FAQ is in the footer today.
- **Your missed words leaves the menu.** It is a word list: the mode bar's word-list picker offers it ("My missed words" is in `wordlists.js`), the stats page has "Practice these", and the results card has "Practice my mistakes" (decision 22).
- **Leaderboards and the daily ranked run go in You**, beside the personal records (decision 1). Both need an account, which lives under You too.

### Where every current link goes

Nothing becomes unreachable. "Two clicks" means open a menu and click, or one click on a footer link or a tab; "three" means one more from that index page.

| Today | Links | New home | Clicks |
|---|---|---|---|
| Practice, Quick start | 15-, 30-, 60-second tape; Untimed tape | Start typing, then the mode bar's tape display (decision 16) | 3 |
| | Today's quote | Practice: Today's quote (top button on phones) | 2 |
| | 15-, 30-, 60-second test; Zen | Start typing, then the mode bar | 3 |
| Practice, Choose a mode | Timed test, Tape, Untimed tape, 10, 25, 50 and 100 words, Quote | Start typing, then the mode bar | 3 |
| | Your texts | Practice: Your texts | 2 |
| Practice, Personalized | Adaptive practice | Practice: Adaptive practice | 2 |
| | My missed words | The mode bar's word-list picker; "Practice these" on the stats page | 3 |
| | A challenge | Learn: All challenges | 2 |
| | From a book, An idiom, A poem, A parable | Library: Books, Idioms, Poetry, Fables and parables | 2 |
| | Games | Practice: All games | 2 |
| Learn, Lessons | All lessons | Learn: All lessons | 2 |
| | Lesson 1 home row, 10 one key at a time, 21 letters a to z, 47 numbers, 111 common words, 176 punctuation | `/lessons/` lists every lesson; Next lesson continues the course | 3 (Next lesson: 2) |
| | Your texts | Practice: Your texts | 2 |
| Learn, drills | All drills | Learn: All drills | 2 |
| | Home row, Top row, Bottom row | Learn: Home row, Top row, Bottom row | 2 |
| | Left hand, Right hand, Vowels, Punctuation, Numbers, Numpad rows, Numpad decimals, Numpad phone, Numpad math, Code: JS keywords, Code: Python, Code: HTML tags, Code: Tailwind | `/drills/` | 3 |
| Library, Long-form text | Books, Quotes, Idioms, Poetry, Fables and parables | Library | 2 |
| | Today's quote; Your texts | Practice | 2 |
| Library, word lists | All word lists | Library: Word lists | 2 |
| | English 1k, 5k, 10k, Other languages, Hard words, My missed words, Scrabble words, Code: JavaScript, Python, TypeScript, Rust, SQL, Bash, Countries, Capitals, Latin phrases | `/wordlists/`, and the mode bar's word-list picker | 3 |
| Compete, challenges | Sprint | Learn: Sprint | 2 |
| | Marathon, 100 Words, 500 Words, Quote Chase, Zen Master, Pangram run, Mountain climb, Code mode, Punctuation gauntlet, Numbers gauntlet | `/challenges/` | 3 |
| | All challenges | Learn: All challenges | 2 |
| Compete, Track your progress | Leaderboards, Daily ranked run (accounts) | You | 2 |
| | Personal bests, Achievements | You | 2 |
| | Speed over time, Streak, Daily activity, Lesson trends, Letter pairs | Sections of `/stats/` (the streak is also in the line beside Stats) | 3 |
| Games | All games, Catch the Word, Typing Race, Boss Battle | Practice: Games | 2 |
| | Endless, Word Shooter, Asteroids, Bomb Defuse, Tower Defense, Combo Sprint, Stroop Type | `/games/` links each; Catch the Word has a mode switch | 3 |
| | Hangman Speedrun, Word Snake, Punctuation Storm, Story Mode, Word Tetris, Memory Type, Bigram Drill | `/games/` | 3 |
| | Your best scores | You: Personal bests | 2 |
| Stats, Your data | Your stats; Achievements; Personal bests | You | 2 |
| | Keyboard heatmap, Speed over time, Daily activity | Sections of `/stats/` | 3 |
| Stats, Detail reports | Errors by finger, Every character, Lesson trends, Letter pairs, Missed words, Slowest keys, Recent runs | Sections of `/stats/` (decision 23 makes each a collapsed section) | 3 |
| Stats, Settings and help | Settings | You: Settings | 2 |
| | Guide, FAQ, About, Site map | Footer | 1 |
| | Your texts | Practice | 2 |
| | Search | Header search; "See all results" opens `/search/` | 1 and 2 |
| Contribute, Suggest content | Suggest a quote, book, parable, idiom, poem, drill, game; All forms | Footer: Contribute, which links every form | 1 and 2 |
| Contribute, Reviews and thanks | Leave a review, Send a note of thanks | `/contribute/` links both today | 2 |
| | Read the reviews | `/guide/` and `/faq/` link it today; add a link on `/contribute/` | 2 |
| | Thanks wall | `/support/` links it today; add a link on `/contribute/` | 2 |
| | Send feedback | Footer: Contact; the practice page's "..." menu: Feedback (decision 17) | 1 |
| Contribute, About the site | Why contribute | **No hub links it today.** Add a link on `/contribute/` in the same commit, or the page is lost | 2 |
| | Blog, Contact, Privacy, Terms, License | Footer | 1 |
| | Inbox | You: Inbox | 2 |
| Drawer only | Tape sprint, 30-second test tiles | Start typing and the mode bar | 2 to 3 |
| | Today's quote tile, Stats tile | Top button; You: Stats | 1 to 2 |
| | Filter box | Search row (decision 11) | 1 |
| | Profile card | The line beside Stats (decision 12) | 2 |
| | Project: About, Blog, FAQ, Contact, Support the site | Footer and More | 1 |
| | Site: Search, Site index, Privacy, Terms, License | Search row; footer and More (one name: "Site map") | 1 |
| | Site: Inbox | You: Inbox | 2 |
| | Site: RSS feed; foot row: RSS | `/blog/` links the feed twice | 2 |
| | Site: Report a bug; foot row: Contact, Contribute | Footer: Contact, Contribute | 1 |
| | Theme switch | Phone menu theme row; header toggle on wider screens | 1 to 2 |
| | Signed in as (accounts) | You: Account, with the same text beside it | 2 |
| Header buttons | Settings | You: Settings (decision 4) | 2 |
| | Fullscreen | The practice page's "..." menu (decision 17); F11 everywhere | 2 |
| | Theme picker | Toggle in the header; the sixty themes in Settings, Look (decision 8) | 1 to 3 |
| | Streak chip | The line beside You: Stats | 2 |
| Footer | About, FAQ, Contact, Support, Privacy, Terms, License | Footer, joined by Guide, Blog, Contribute, Site map | 1 |

### The two builds

- **Accounts off:** You has five links. No address under `/leaderboards/`, no `ranked=`, no Account link, no "Signed in as" text. The bar, the header and the footer are the same as with accounts on.
- **Accounts on:** You has eight links: Leaderboards and Daily ranked run after Achievements, Account after Settings. `/leaderboards/` and `/practice/?ranked=` mark You as the current section. A public page (`/u/<handle>`) marks no section: it is one person's page, reached from Settings, Account ("Your page") and from leaderboard rows.
- Every gate that reads the navigation data runs with the same `GT_ACCOUNTS` as the build it checks, as today.

### One data file

`src/_data/navigation.js` replaces `megamenu.js` and the unused list now in `navigation.js`. It holds, for each section: its label, its id, the Lucide icon its tab uses, the address its tab opens, the address patterns that make it current, and its groups of items (label, address, the old description words for search, an `accountsOnly` flag, and a `phoneTop` flag for the two items that become buttons at the top of the phone menu). It also holds the footer list. The header, the phone menu, the bar, the footer, the breadcrumbs, the section links (section 6) and the search index read it.

## 5. Desktop header

From 768 px wide (decision 2's "width where the four sections fit"; see below), mouse or touch.

### Layout

`[mark] GuerillaType    Practice  Learn  Library  You                    [Search  Ctrl K]  [theme]`

- **Height 56 px** (today 69). Buttons 44 by 44, as decision 21 asks.
- **Left:** the mark (32 px) and the wordmark, linking to `/` ("GuerillaType home"). The subtitle shows on the home page only (decision 6).
- **The four section buttons** sit just right of the wordmark, so the eye reads brand, then places, then tools. Each is a button with the section name and a small chevron (Lucide `chevron-down`, which turns when open), 44 px tall.
- **Right:** Search and the theme toggle. Nothing else: Settings is in You, fullscreen in the practice page's "..." menu (decision 4), and the menu button is gone (decision 2). *Changed on 7 November 2026 (the owner's request): Settings and You are icon buttons at the right, after the theme toggle; see section 14.*
- **Search** is a 44 px button. From 1024 px it shows the Lucide `search` icon, the word "Search" and the shortcut ("Ctrl K", or "⌘K" on a Mac). From 768 to 1023 it shows the icon only, with a tooltip and the name "Search".
- **Theme** is a 44 by 44 toggle button, Lucide `moon` or `sun`, named "Dark theme", with `aria-pressed`. It switches between the person's light and dark themes and never drops a chosen theme (design system phase 2, item 1). The sixty themes live in Settings, Look (decision 8).
- **The unread inbox count** that sat on the menu button moves to the You button: a small dot, with "2 unread announcements" in its name.
- **The streak chip leaves the header.** The streak is in the line beside You: Stats. (Section 10, decision 6.)
- **Current section:** the button of the section that holds the current page gets a 2 px underline and `aria-current="true"`; inside its panel, the link to the current page gets `aria-current="page"`.

**Why 768 px.** Added up from today's measured sizes: the brand block 220 px (with the subtitle), Practice, Learn and Library 96, 78 and 87 px and You about 60, Search and theme 44 px each with their gap, two gaps of about 16 px between the groups, and 19 px of padding on each side at 768. That is about 711 px. 768 is the next breakpoint in the design system's scale. This settles the design system plan's decision 4 (navigation between 1024 and 1279 px) in favor of the compact primary navigation it recommends, and goes further: tablets in portrait get it too.

### Panels

- A panel drops from its own button, aligned to the button's left edge and kept inside the window. It is as tall as its links and no taller: about 250 to 400 px, depending on the section and the build. At most `100dvh` minus the header and 16 px; past that it scrolls, with the scroll cues `megamenu.js` already draws.
- Groups sit side by side: Practice two columns (Type, Games), Learn three (Lessons, Drills, Challenges), Library one or two, You one.
- Each group has a small label in sentence case (V2: no spaced capitals), written as a `<p>` that names its list with `aria-labelledby`. Not a heading: that removes the 28 headings that come before every page's `h1`.
- Each link is one row, 44 px tall, label alone (`check-menu-subtext`), no icon (owner decision of 8 October, kept).
- No Featured box (decision 5).
- Look: a tinted fill, the faint menu shadow and the small radius of decisions 29 and 30.
- Motion: a 150 ms fade and 4 px slide; none with reduced motion.
- Nothing is fetched when a panel opens. Next lesson is worked out once, when the page is idle, and the link's address is updated then.

### Behavior

- **Click, never hover** (decision 38). Click or tap a button to open its panel; click it again, click outside, or press Escape to close. Opening one closes any other.
- **Keyboard** (the disclosure pattern; accessibility phase 4, item 1):
  - Enter or Space on a button toggles its panel and sets `aria-expanded`. Down arrow opens it and moves to the first link.
  - Inside an open panel, Tab and Shift+Tab move through the links; Up and Down arrows do the same; Home and End go to the first and last link.
  - Escape closes the panel and returns focus to its button (today focus falls to the page body).
  - Tab past the last link closes the panel and moves to the next section button.
- **Tab order from page load:** skip link, logo, Practice, Learn, Library, You, Search, theme, then the page: 8 stops (today 14). *Since 7 November: skip link, logo, Practice, Learn, Library, Search, theme, Settings, You: 9 stops (section 14).*
- **Superseded on 1 November 2026** (the owner's request): the header stays at every width, during a test or not, because letting it go moved the page as a run began. On a phone the test's controls (the way back or the mode, Restart, the keyboard, More) sit in the header's row, and Search is in the Menu and the test's More menu, not a phone's header. The two notes below describe what was built before.
- **During a test** (decision 18): on the first keystroke the header fades to near invisible. It comes back on mouse movement, when the run ends, and whenever focus enters it (`:focus-within`), so a keyboard user who Shift+Tabs out of the text always sees where focus is (WCAG 2.4.11).
  - Panels still open by click during a run; the run keeps going, as it does today when focus leaves the text.
  - Escape closes an open panel first. Only when nothing is open does Escape end the test.
  - Keys typed while focus is inside a panel never reach the typing input: the selector in `input-capture.js` must name the new panel class once `role="menu"` goes.
- **Shortcuts stay:** Ctrl K for search, Alt T for the theme, and the Alt letter shortcuts, which already point at index pages. Alt P should go to `/`, the canonical address of the test (decision 13).

### Tablets

768 to 1023 px, portrait tablets and small laptops, get exactly the desktop header, with Search as an icon. Panels open on tap. Rows are 44 px tall, so they are already touch-sized.

## 6. Phone and tablet header and the phone menu

Below 768 px wide.

### The phone header

- **56 px**: the mark and the wordmark on the left (there is room once the extra buttons go), Search on the right (decision 21).
- **A Menu button** sits right of Search only when the bottom bar is not showing: in landscape and on short screens (section 7), or if the bar is not approved. When the bar shows, its Menu tab is the menu button. (This departs from decisions 2 and 21, which put the menu button in the header at every phone width; the reasons are in section 7.)
- Buttons are 44 by 44 with no box around them (decision 30: fills, not borders).
- **During a test on a phone**, the header does not fade in place (a departure from decision 18 for touch screens). When the text takes focus, the page scrolls so the text starts at the top of the visible area, and the header scrolls away with it. Nothing moves once typing starts, so `check-scroll-jolt` stays green. When the run ends, the page scrolls back. Why: a faded header still takes 56 px of the roughly 500 px left above a portrait keyboard, and of the roughly 200 px left above a landscape one. Today header and toolbar take 132 px in portrait and 120 in landscape. Whatever the practice plan does with its toolbar, it should scroll away the same way, leaving only the one live number of decision 19.

### The phone menu

A native `<dialog>` opened with `showModal()`: it traps focus, makes the page behind it inert, and closes on Escape without help from a script. It fills the screen and slides up from the bottom in 150 ms (no motion with reduced motion). **The whole sheet scrolls as one**, so every link is reachable at 568x320 and at 320x256; only its top row stays put.

From top to bottom:

1. **Top row**, 56 px, sticky: the heading "Menu", which names the dialog, and a Close button (Lucide `x`, 44 by 44, "Close menu").
2. **Two buttons** side by side, 48 px tall: "Start typing" and "Today's quote" (decision 10).
3. **A Search row**: a full-width 48 px button that looks like a field, with the `search` icon and the word "Search". It closes the menu and opens the site search (decision 11). The filter box goes.
4. **Practice**: Adaptive practice, Your texts; Games: Catch the Word, Typing Race, Boss Battle, All games.
5. **Learn**: Next lesson, All lessons; Home row, Top row, Bottom row, All drills; Sprint, All challenges.
6. **Library**: Books, Quotes, Poetry, Idioms, Fables and parables, Word lists.
7. **You**: Stats [streak, level, best speed], Personal bests, Achievements, Leaderboards (accounts), Daily ranked run (accounts), Settings, Account (accounts) [Signed in as ...], Inbox [2 new].
8. **More**, in two columns: Guide, FAQ, About, Blog, Contribute, Support, Contact, Privacy, Terms, License, Site map.
9. **Theme**: one 48 px row, "Dark theme", a labeled switch (`role="switch"`). Theme leaves the phone header for the menu (decision 21).

- One list, no accordions, no counts (decision 9). Section headings in sentence case, 13 px, semibold (H5).
- Rows 48 px tall, labels 16 px. The current page's link has a tinted fill and `aria-current="page"`.
- **Opening** moves focus to the "Menu" heading (`tabindex="-1"`), so a screen reader starts at the top and no button is pressed by accident. **Closing** (Close, Escape, a link, or the phone's back gesture where the browser supports closing a dialog with it; check Chrome on Android on a device) returns focus to whatever opened it.
- Bottom padding of `env(safe-area-inset-bottom)` keeps the last row above the home indicator.
- About 45 rows in all: two to three screens on a 390x844 phone, against 10 to 19 today with every group open.
- The defects of H6 go with the old drawer: no tiles, no gray cell.

### Section links and breadcrumbs (all widths)

- **Section links.** Each index page shows one quiet row of text links to its section's other index pages, under the page title: Learn pages show "Lessons, Drills, Challenges"; Library pages show "Books, Quotes, Poetry, Idioms, Fables and parables, Word lists"; You pages show "Stats, Settings, Inbox" (and "Leaderboards" with accounts). The current one is marked. The row wraps; it never scrolls sideways, so nothing hides. It makes each section, and each tab in section 7, a real hub: a sibling page is one click away. (Decision 7 below.)
- **Breadcrumbs only on item pages** (a book, a chapter, a quote, a poem, a word list, a blog post, a contribute form), with the parent named as the menu names it: "Library", "Word lists", "Blog", "Contribute". Never "Insights", "Project" or "Legal". Index pages have the section links instead. (Built on 1 November as one link back on item pages, with no trail anywhere else: section 12.)

## 7. The bottom navigation bar

### What a bar would have to live with

These are the facts from section 2 that decide the question.

- **On phones, typing means the phone's keyboard**, which covers the lower 40 to 50 percent of the screen in portrait and about half of it in landscape. The tap-to-type keyboard, when someone turns it on, is fixed to the bottom of the screen too.
- **A fixed bar and the phone's keyboard do not mix.** From general knowledge: Safari on iPhone and Chrome on Android (since version 108) shrink only the visual viewport when the keyboard opens, so an element fixed to the bottom ends up behind the keyboard, or in some cases rides up and sits on top of it. A bar must leave before the keyboard arrives.
- **Landscape has no room.** On an 844x390 phone the header and toolbar already take 120 px before the keyboard opens.
- **The home page is the test** (decision 13), so the page people see most on a phone is the one where the bar must step aside most often.
- **Safari on iPhone keeps its own address bar at the bottom** by default on recent versions (general knowledge), so a site's bar sits on top of the browser's.
- **The installed app has no address bar and no back button on screen.** It needs its own way between sections.

### Arguments

**For a bar:**

- **The four sections map one to one onto tabs.** Apple's Human Interface Guidelines and Material 3's navigation bar both ask for three to five top-level destinations, always labeled, on phone-sized screens (general knowledge). Decision 1 gives exactly four.
- **Thumb reach.** The top right corner, where the menu button sits today, is the hardest place to reach one-handed on a large phone. The bottom edge is the easiest.
- **Visible beats hidden.** A hamburger hides every section behind one button. Tabs show where you are and where you can go, all the time.
- **It is what "an app" looks like on a phone.** Duolingo, GitHub's and Linear's phone apps all use bottom tabs (general knowledge). On the web, X, Instagram and YouTube's mobile site use one (general knowledge), so it works beside Safari's own bar.
- **Duolingo shows how to handle the test.** Its tabs vanish for the length of a lesson and come back at the end (general knowledge). A run is the same kind of moment.

**Against a bar:**

- **It must hide whenever typing is possible**, which is most of the time on the home page. Done badly, it rides on top of the keyboard or covers the text.
- **It costs height:** 56 px, plus 34 px of home indicator on recent iPhones.
- **It stacks on Safari's bottom bar** in the browser.
- **Typing sites do without one.** The best known use a top bar or a menu on phones (general knowledge). But they treat phones as an afterthought, and you want the phone to feel like an app.

### Recommendation: for

Add the bar on phones and small tablets in portrait, with strict rules for stepping aside. Every argument against it is about *when* it shows, and all of those can be settled by rule and proved by a gate. The arguments for it are about the structure, and the structure (four sections) is already decided.

### The bar, exactly

**Where it shows.** On screens narrower than 768 px **and** at least 500 px tall: phones in portrait and small tablets in portrait (an iPad mini is 744 px wide). Never in landscape on a phone, never at 400 percent zoom, never at 768 px and wider, where the header holds the four sections.

**Five tabs**, equal widths, at least 64 px each (5 by 64 is 320, the narrowest phone):

| | Label | Lucide icon | Goes to | Marked current on |
|---|---|---|---|---|
| 1 | Practice | `keyboard` | `/` | `/`; `/practice/` (except lesson, drill, challenge and ranked runs); `/custom/`; `/games/`; every game page |
| 2 | Learn | `graduation-cap` | `/lessons/` | `/lessons/`, `/drills/`, `/challenges/`, and practice addresses with `lesson=`, `drill=` or `challenge=` |
| 3 | Library | `library` | `/library/` | `/library/`, `/quotes/`, `/poetry/`, `/idioms/`, `/parables/`, `/wordlists/`, and every page under them |
| 4 | You | `circle-user` | `/stats/` | `/stats/`, `/settings/`, `/inbox/`; with accounts on, `/leaderboards/` and `/practice/?ranked=` |
| 5 | Menu | `menu` | opens the phone menu | while the menu is open |

- Footer pages (About, Blog and the rest) mark no tab.
- The icon plan's table of meanings must give `circle-user` the one meaning "You". Signing in, inside You, uses `log-in`.
- **The unread inbox count** shows as a dot on Menu, with "Menu, 2 unread announcements" as its name, and the phone menu starts with a line, "2 new announcements in your inbox", that opens the inbox. (Changed on 1 November 2026, at the owner's request that people can find the inbox and see what is new: the dot first sat on You, but You opens the stats page, which has no way to the inbox, while the Inbox is in the menu. The header's Menu button, shown where the bar is not, carries the same dot. On a computer the dot stays on the header's You, whose panel holds the Inbox.)
- **Pressing the current tab again** goes to that tab's main page if you are deeper in the section, and scrolls to the top if you are already there (smoothly, unless reduced motion is on). This is the iPhone convention, and it makes the back-to-top button unnecessary while the bar shows, so that button hides then.

**The current tab.** Its icon and label take the full text color, the label is semibold, and a tinted pill (56 by 32 px, the small radius of decision 29) sits behind the icon. The other tabs are in the secondary text color, which must pass 4.5:1 in all sixty themes (`check-themes`). Shape and weight change, not only color (WCAG 1.4.1). In Windows High Contrast the pill becomes an outline.

**Size and look.** 56 px tall, plus `env(safe-area-inset-bottom)` below. Icons 24 px (the icon plan's size token), labels 13 px (the accessibility plan's floor for labels), always visible (labels over icons). With large text a label may wrap to two lines and the bar grows; a label is never cut off. A tinted fill and one hairline on top, no shadow (decision 30). Its layer is the design system's "sticky" level: dialogs and sheets sit above it, and toasts sit above it and lift clear of it.

**Markup.** `<nav aria-label="Primary">` holding four links and one button (`aria-expanded`, `aria-controls` naming the menu dialog). Plain links with `aria-current` (`"page"` on the tab's own page, `"true"` deeper in the section), not ARIA tabs: ARIA tabs switch panels inside one page, and these load pages. It comes right after the header in the page source, so the Tab order is skip link, logo, Search, the five tabs, then the page, the same place the four section buttons hold on a computer.

**When it steps aside.** It is hidden whenever any of these is true:

1. a text field, text area or select has focus (this hides it the moment someone taps the text, the search field or a form, before the keyboard starts to rise);
2. the visual viewport is less than 80 percent of the window's height while not zoomed in (`visualViewport.scale` about 1), which catches a keyboard opened any other way;
3. a run is in progress, paused or not, on the practice page or in a game (the engine and the games set one shared attribute on `<body>`);
4. the tap-to-type keyboard is on (`body.has-vkbd`);
5. a dialog or sheet is open (it covers the bar anyway);
6. the page is printing.

When it hides because of the keyboard it goes at once, with no slide, so it never races the keyboard. When it comes back it slides up in 150 ms, or appears at once with reduced motion. It does not hide on scroll: a bar that comes and goes as you read is harder to rely on.

**On the practice page.**

- **Before a run:** the bar shows. The text and its "Tap here to start typing" prompt sit above it; the page's bottom padding equals the bar plus the inset, so nothing is ever behind it.
- **Tapping the text:** the input takes focus, the bar goes, the header scrolls away (section 6), the keyboard opens. The text has the whole screen above the keyboard.
- **During the run:** hidden, even if the person closes the keyboard mid-run. Ending early stays possible through the "..." menu (decision 17).
- **After the run:** focus moves to the results card (as it does today), the keyboard closes, and the bar slides back under the card's three buttons (decision 22).
- **Auto-advance on:** the next test starts with the input still focused, so the bar stays hidden.
- **Bottom sheets** (the phone mode bar of decision 15) open above the bar and cover it.

**With the phone's keyboard open elsewhere** (search, contact form, your texts): hidden; back when the field loses focus.

**Installed (standalone) mode:** the same rules. The bar is the app's main way between sections, since there is no address bar. Its bottom padding clears the home indicator. If the status bar style is ever changed to draw under the page, the header must add `env(safe-area-inset-top)`.

**Landscape:** never shown. A landscape phone 768 px wide or more (844x390, for example) gets the desktop header with its four sections; a narrower one (740x360, 667x375, 568x320) gets the phone header with its Menu button.

**Other things fixed to the bottom:** the toast lifts above the bar and the inset; the back-to-top button hides while the bar shows; the tap-to-type keyboard hides the bar on its page.

### How it relates to the menu and to search

- **One menu button on screen at a time.** On a portrait phone it is the Menu tab, at the bottom right, within thumb reach. In landscape it is the header's Menu button. On wider screens there is none (decision 2).
- **The phone menu is the same with or without the bar.** It still lists every section's links, because a tab reaches a hub and the menu reaches every index page in two taps.
- **Search stays at the top right** of the header (decision 21). It is an action, not a section, so it is not a tab. The phone menu has its own Search row because the menu covers the header.
- **Departures from decisions 2 and 21:** on portrait phones the menu button moves from the header to the bar. The evidence: the four sections fit four tabs exactly; today's phone menu button is 40 px wide in the hardest corner to reach; and the header can shrink to logo and search.

### If you would rather go further or less far

The alternatives, with my view of each, are in section 10, decisions 1 and 2.

## 8. Accessibility and motion

- **Disclosure, not menu.** No `role="menu"` or `role="menuitem"` anywhere in navigation. Buttons carry `aria-expanded` and `aria-controls`. Group labels are not headings. (Accessibility phase 4, item 1.)
- **Landmarks.** The header's `<nav aria-label="Primary">` on wider screens, the bar's on phones (only one is displayed at a time), the footer's `<nav aria-label="More">`, and the breadcrumbs. The phone menu is a dialog named by its heading.
- **Focus.** The skip link comes first on every page. Focus never falls to the page body when something closes: closing a panel returns it to the button, closing the phone menu returns it to whatever opened it. Every control shows the 2 px focus ring, at 3:1 against its background in every theme (`check-themes`).
- **Focus not hidden** (WCAG 2.4.11). `scroll-padding-top` equals the header and `scroll-padding-bottom` the bar plus the inset, so a focused link is never under either. The faded header returns while focus is inside it.
- **Targets.** 44 by 44 or larger for every navigation control at every width: header buttons, section buttons, panel rows, the phone menu's rows (48), tabs (at least 64 by 56), footer links (padding brings them to 44 tall).
- **Names.** Every icon-only control has a name and shows it as a tooltip on hover and focus (the icon plan's "never the only cue"). The tabs show their labels. Counts are in the names: "Inbox, 2 new", "You, 2 unread announcements".
- **Current place.** `aria-current="page"` on the link to the current page in every menu, `aria-current="true"` on the current section's button and tab.
- **Screen readers during a run.** Nothing in navigation speaks during a run: no live regions, and the bar's coming and going is silent. (The run's own announcements belong to accessibility phase 2.)
- **Escape order on the practice page.** An open panel, sheet or dialog closes first; only then does Escape end the test.
- **No hover-only behavior.** Nothing opens on hover; tooltips also open on focus and close on Escape (accessibility phase 3, item 8).
- **Reflow and zoom.** At 320 by 256 every menu link is reachable (the whole phone menu scrolls; the bar is off below 500 px tall). With large text, labels wrap; nothing is cut off.
- **Windows High Contrast.** The current tab's pill becomes an outline, the focus ring uses the system color, the chevrons stay visible.
- **Motion.** Panels: a 150 ms fade and 4 px slide. The phone menu: a 150 ms slide up. The bar: a 150 ms slide back; it leaves at once. The header's fade during a run: 150 ms. Re-tapping a tab scrolls smoothly. With `prefers-reduced-motion: reduce`, every one of these happens at once, and scrolling jumps. Nothing bounces (decision 32). Scripted scrolls go through the one helper of accessibility phase 3, item 4.
- **Hand tests.** Add the new menus and the bar to `notes/screen-reader-hand-tests.md`: VoiceOver on iPhone with the bar, TalkBack on Android with the bar and the back gesture, NVDA and VoiceOver on macOS with the header panels.

## 9. Phases

All of it ships together, from one branch, after the local preview and the gates, with the rest of the minimal UI work (decision 35). The phases are an order of work, not separate releases: a menu changed alone would make `info-modal.js`, the search index and several gates false.

### Phase 0. Decide and show (you)

- Settle the decisions in section 10.
- Add to the prototype (decision 34): the new desktop panels to the Desktop board, the phone menu and the bar (if approved) to the Phone and Menus boards, and one phone screen mid-run with the keyboard open.

**Done when** you have approved the boards.

### Phase 1. One source, and the links that hold the two-click rule

- Write `src/_data/navigation.js` (section 4). Delete `megamenu.js` and the unused list in the old `navigation.js`. Remove the Featured code from `src/assets/js/megamenu.js`, keeping the Next lesson logic.
- Add the links on `/contribute/` to Why contribute, Read the reviews and Thanks wall.
- Make the footer read the data (11 links).
- Make `search.js` take its section names and the old description words from the data, so search still finds Privacy by "cookies" and License by "public domain".
- Rewrite the menu text in `info-modal.js` in the same commit.

**Done when:** both builds have 27 or 30 panel links, 11 footer links, no address twice on a surface, no label with two addresses, and `/why-contribute/` reachable in two.

**Gates:**

- `check-menu-coverage`, rewritten:
  - the first click is any header panel link, footer link, the logo, or search's "See all results" (`/search/`);
  - A, B, D and E keep their logic;
  - C loses the per-mode check, which moves to the minimal UI plan's mode bar gate (every mode and the tape display one click from `/`), and keeps the accounts check: with accounts on, Leaderboards and Daily ranked run are in You; with accounts off, no leaderboard link anywhere;
  - new F: no repeats and no label with two addresses;
  - new G: at most 8 links per section and 11 in the footer;
  - new H: the phone menu holds every panel and footer link, and every tab's address is a menu link.
- `check-menu-subtext` E reads `navigation.js`.
- `check-voice` C reads `navigation.js`.
- `check-course`: the Next lesson link points at the first lesson not passed, in teaching order (it checked the Featured box before).
- `check-punctuation-storm` section 9 and `check-bigram-chord`'s menu check: the page is reached from `/games/` or from the stats page and search, not from the menu.

### Phase 2. Desktop and tablet header

- The 56 px header, four disclosure buttons and panels, Search with its label from 1024 px, the theme toggle, no menu button from 768 px, no streak chip, the inbox dot on You.
- Click only. Escape and Tab as in section 5.
- Update the selector in `input-capture.js`.

**Done when:**

- 8 Tab stops before the content.
- Escape returns focus to the button.
- No panel opens on hover.
- No panel is taller than its links, or than the window less the header.
- No `role="menu"` and no heading inside navigation.

**Gates:**

- `check-nav-scroll`: drop "all panels share one height". Keep "no panel hangs below the window", "every link reachable" and "scroll cues match". Run at 1440x768, 1440x600, 1024x600, 768x1024 with touch, and 844x390 with touch.
- `check-keyboard-paths`:
  - C runs at 390x844 against the closed phone menu, and at 1280 asserts that no menu button shows;
  - D moves to the theme list in Settings (decision 8), plus arrow keys inside an open header panel on `/practice/` never reaching the typing input;
  - new K: the disclosure keys of section 5, and no hover;
  - new L: during a run, Escape with a panel open closes the panel and the run goes on; a second Escape ends it.
- `check-upgrade` C: opens Learn and follows All lessons, with selectors that work on the live markup and on the new one in the same run.
- `check-look` and `check-polish-fixes`: the theme picker's checks move to Settings with decision 8.
- `smoke.mjs` and `qa.mjs`: new selectors.

### Phase 3. Phone header and phone menu

- The 56 px phone header with logo, wordmark and Search (plus Menu when the bar is off).
- The phone menu as a native dialog that scrolls as one, with the contents of section 6, the theme row, sentence case, and focus on the heading when it opens.

**Done when:**

- Every menu link is reachable by scrolling at 568x320, 740x360 and 320x256.
- Every row is at least 48 px tall.
- Closing returns focus to the opener.
- There is no filter box and no count.

**Gates:**

- `check-menu-subtext`:
  - B's haystack check retires with the filter box (decision 11) and becomes a search check: the old description words find their pages through the site search;
  - D: menu rows at least 44 px at 375 px, and every link reachable at 568x320;
  - C applies to panel links only (the bar has icons on purpose).
- `check-social`: the Inbox link and its count, in the You panel and the phone menu.
- `check-nav-scroll`: the phone menu at 568x320 and 740x360.

### Phase 4. The bottom bar (if approved)

The bar of section 7, the shared "run in progress" attribute on `<body>` for the practice engine and every game, the toast lift, and the back-to-top rule.

**Done when** the new gate passes in both builds.

**New gate, `check-app-nav`** (`npm run app-nav`; needs `BASE_URL`):

- At 390x844 and 360x740 with touch: five tabs with names; each at least 64 by 56; the right one marked current on a sample of 20 addresses (including a book chapter, a lesson run and, with accounts on, a ranked run); the inbox dot carries its count in the name.
- Hidden when the typing input, the search field or a contact form field has focus. Hidden while `#tt-stage` is running. Hidden with the tap-to-type keyboard on. Hidden at 844x390, 740x360 and 320x256. Absent at 768 px and wider.
- Never overlaps the text's box, the results card's buttons or the last line of the footer.
- The toast clears it. The back-to-top button is hidden while it shows.
- Pressing the current tab on a deeper page goes to the tab's main page.
- With reduced motion, it has no transition.
- Its CSS pads the bottom with `env(safe-area-inset-bottom)` (read from the stylesheet, since a headless browser has no inset).
- Run with accounts on and off.

### Phase 5. Navigation while typing

With the minimal UI plan's phase 3 (focus mode, decision 18):

- the desktop header fades on the first keystroke and returns on mouse movement, focus or the end of the run;
- on phones the header scrolls away when the text takes focus;
- the Escape order of section 8.

**Done when** at 1440x900 the header's opacity during a run is at most 0.1 and returns to 1 on a mouse move or Shift+Tab, and on a 390x844 phone the top of the text is within 8 px of the top of the visible area once the text has focus.

**Gates:** these checks go in `check-app-nav`. `check-scroll-jolt` must stay green: nothing moves after the first keystroke.

### Phase 6. Names and wayfinding

- Breadcrumbs only on item pages, with menu names. (Done on 1 November, as one link back: section 12.)
- The section links on index pages (if approved).
- One name for the site map ("Site map").
- The guide's description of the menus, if it has one by then.

**Done when** no page says "Insights", "Project" or "Legal" as a section, and each index page shows its section links.

**Gates:**

- `check-menu-coverage` H also checks that every breadcrumb parent is a section or an index page named as in the menu.
- `check-voice` already lists "insights" as a word never to use; make sure it reads the breadcrumbs partial.

### Phase 7. Prove it and release

- Every gate in both builds, `npm run upgrade` against the live site, the screen reader hand tests of section 8, a look on a real iPhone and a real Android phone (keyboard, landscape, installed app, Safari's bottom bar).
- A CHANGELOG entry: the four sections, the phone menu, the bar.

**Done when** all of that passes and you have seen it on the local preview.

## 10. Decisions for you

1. **The bottom bar.** On phones and small tablets in portrait, with the rules of section 7; only in the installed app (the browser keeps the header menu button); or not at all. *Recommendation:* on phones and small tablets in portrait, in the browser and the installed app alike. One way of moving around is easier to learn than two, and the stepping-aside rules remove the risks.
2. **Five tabs or four.** Five, with Menu as the fifth tab and no menu button in the phone header; or four sections only, with the menu button staying top right. *Recommendation:* five. It puts the menu within thumb reach and leaves the header with only the logo and Search.
3. **Where the header shows the four sections.** From 768 px, so tablets in portrait and every laptop get them; or from 1024 px. *Recommendation:* 768 px. They fit (about 711 px needed), and it settles the design system plan's decision 4.
4. **The footer.** Decision 26's eight links plus Guide, FAQ and Site map, eleven in all; and `check-menu-coverage` counts footer links as a first click. *Recommendation:* yes to both. Guide and FAQ lose their place when the Stats panel goes, the site map must stay reachable, and the footer is on every page.
5. **The phone header during a test.** Scroll away when the text takes focus (a departure from decision 18's fade on touch screens), or fade in place. *Recommendation:* scroll away. A faded header still takes 56 px of the 200 to 500 px left above the phone's keyboard.
6. **The streak chip.** Leave the header and live in the line beside You: Stats, or stay in the header on wide screens. *Recommendation:* leave. It is the only thing in the header that is not navigation, and decision 4 kept the header to search, theme and menu.
7. **Section links on index pages, and breadcrumbs only on item pages.** *Recommendation:* yes. It makes each section (and each tab) a hub, and it removes the breadcrumbs' invented sections.
8. **Next lesson in the Learn panel.** One link that continues the course, worked out from the profile; or only All lessons. *Recommendation:* yes. It does in one line what the Featured box did, and it is the most useful link for a learner.
9. **The shortcut links in Practice and Learn.** My picks (three drills, the Sprint challenge, three games of decision 25), or the most visited pages in Umami. *Recommendation:* check Umami before building, and keep the games of decision 25 as you chose them.
10. **The Search button's label.** The word "Search" and the shortcut from 1024 px, or an icon at every width. *Recommendation:* the word and the shortcut. Labels over icons, and the shortcut is worth teaching.
11. **Where the daily ranked run lives, with accounts on.** In You, beside Leaderboards, or only on the leaderboards page. *Recommendation:* in You. It keeps the existing accounts check in `check-menu-coverage`, and it is a daily habit, like today's quote.


## 11. Where the build departs from this plan

Phases 1 to 5 were built on `task/navigation` on 31 October, with the owner's decisions of that day (plans/app.md, 9 to 12, 36, 37, 40 to 44). Where the build differs from the sections above:

- **The footer has nine links, not eleven**: Guide, FAQ, About, Support, Contact, Privacy, Terms, License, Site map. Blog goes with the blog (decision 42), and Contribute is joining the contact page (decisions 28 and 29), each in a change of its own. Until that change lands, `/contribute/` is two clicks away through Contact, and the site map lists every form; the site map also lists Why contribute now, which no menu or footer link reached.
- **The name beside the mark** shows from 480 px, not only from 768 px (decision 6 says the mark alone on phones). Below 480 px it is the mark alone; a landscape phone has room for both.
- **The phone menu shows the group names** (Type, Games, Lessons, Drills, Challenges) under each section, as the panels do. Without them "Sprint" did not say it is a challenge.
- **Next lesson** is the first lesson in the course until the page is idle; then, only for somebody who has passed a lesson, the browser fetches `/data/course-order.json` (about 2 KB, the lesson ids in teaching order) and points the link at the first lesson not passed. It reads the profile straight from storage and writes nothing.
- **The theme button** remembers the theme last used on each side, light and dark, a built theme included, in `tt:theme-pair` in this browser, written only when the button is pressed. That is how it keeps a chosen theme (section 5) in all sixty.
- **Escape during a run**: with a panel open it closes the panel; with focus in the header and nothing open, it hands Escape to the typing input, which ends the run (section 8, Escape order).
- **The phone header during a test** scrolls away when the text takes focus, as planned; a run that starts without that focus (the next test, the text still focused) lets go of the header without moving the page, and it comes back over the page when the run ends.
- **The new gate is `check-bottom-bar`** (`npm run bottom-bar`), not `check-app-nav`; it holds phase 4 and phase 5's checks. The check that every mode is one click from the home page leaves `check-menu-coverage` for the mode bar's gate, which comes with the home page and mode bar step.
- **Not built here**: phase 6 (section links on index pages; breadcrumbs followed on 1 November, section 12), Alt P going to `/`, and the screen reader hand tests of section 8. The practice page's toolbar still hides its mode chips on phones; the mode bar's phone sheet (plans/app.md, 4b) replaces them.
- **The shortcut links** (three drills, Sprint, three games) are this plan's picks; Umami's page counts were not checked (section 10, decision 9).

## 12. Refinements of 1 November: search, breadcrumbs, the Library tab, shift

The owner's next round (TODO.md, section 1, item 2) asked for four things here: a minimalist search bar, a decision on breadcrumbs page type by page type, a Library tab that opens a choice, and no shifting from the navigation. Built on `task/nav-refine`. Screenshots before and after, at 1440x900 and 390x844 in light and dark, are in `audit/nav2/` (git-ignored).

### Search

- **The header's Search.** From 1024 px a field-like button: one tinted fill holding the icon, "Search" and "Ctrl K" (⌘K on a Mac), with the key cap round the shortcut taken away. Below 1024 px an icon button, 44 by 44. The phone menu's Search row lost its outline and keeps its fill.
- **The dialog is a field until you type.** Its parts were a heavy top border, a "⌕" glyph, a field with a ring, an Esc key cap, a kind column, an inset bar on the highlighted row, a footer of key caps, and twelve pages listed before anything was typed. Now: the Lucide search icon, the field and a Close button; once something is typed, a list under them and "See all results", which carries the query. A result is two lines: its title, then what it is ("Library" for a page; "Quote · Robert Frost", "Poem · Thomas Hardy · 1900", "Idiom · die"). A quote's title is its words, not its author, so seven Frost quotes no longer read as seven rows of "Robert Frost".
- **No outlines.** The field has no border, fill or ring; its focus is a 2 px line in ink under the whole row. There is no clear button in the field beside Close.
- **Fast to type into.** The field carries `autofocus`, so `showModal()` puts focus in it at once and keys typed straight after Ctrl K land there (focus used to move 30 ms later). The texts (about 600 KB of quotes, books, idioms, fables and poems) start loading on the first sign that search is wanted: a hover over or focus on Search, a touch, or opening it.
- **Results that read cleanly.** A long text (a quote, a poem, a fable, an idiom's meaning) matches only where it holds the words as typed; the loose match, letters in order, is kept for fields of 40 characters or fewer (titles, authors, sections), so "chrstmas" still finds A Christmas Carol. "frost" went from 548 results to 35. Every result opens its own page: books, poems, idioms and fables used to open their index, and a quote used to start a test at once; each now opens its item page, where Type this is one click. A book shows its author only: the index's "year" is often Project Gutenberg's release date ("August 11, 2004" for Dickens).
- **Semantics.** The field is a combobox (`aria-controls` naming the listbox, `aria-expanded`, `aria-autocomplete="list"`); Up and Down move `aria-activedescendant` and the one `aria-selected` option while focus stays in the field; options are out of the Tab order, so Tab goes from the field to Close and to See all results; Enter opens the highlighted result and Shift+Enter the search page; Escape, Close and a click on the dimmed page close it, and focus returns to what opened it. A polite status says how many results there are once typing pauses for half a second.
- **"/" opens it too**, on any page without a typing test (on the practice page and in the games "/" may be the first character of the text, and every key goes to it), never from a field or a list and never over an open dialog. It was not wired before; the request took it as given. It is a one-key shortcut, so the Settings switch that turned off "?" (WCAG 2.1.4) now turns off both and is called "Turn off the one-key shortcuts". The guide's table and the shortcut list name it.
- **On a phone** it covers the screen, the field where the header was, and its height follows the visual viewport, so the list ends above the phone's keyboard instead of running on behind it.
- **The search page** is the same in a page: one filled field that stays under the header, a count, and plain rows under a heading per kind with its count (Pages, Quotes, Books, Poems, Fables, Idioms). The outlined cards, the kind label on every card, "Open →" and the Ctrl K hint are gone; a poem or a fable adds a two-line excerpt. A search with no results says so and points to the site map.
- **Gate:** `check-search` (`npm run search`), new, sections A to I.

### Breadcrumbs: one link back, on item pages only

The trail was "Home | section | page" in a band under the header on nearly every page. The four menus and the bottom bar now name every section and mark the one a page is in, the logo goes home, and every page opens on its own title. Page type by page type:

| Pages | Before | Now | Why |
|---|---|---|---|
| Home, `/practice/` | none | none | The test is the page. |
| The games, `/r/`, `/u/`, offline | none (`hideBreadcrumbs`) | none | A game is a tool, not a document; the Practice section is marked. |
| The pages the menus list: Your texts, All games, Lessons, Drills, Challenges, Books, Quotes, Poetry, Idioms, Fables and parables, Word lists, Stats, Settings, Inbox, Leaderboards | Home, a section, the page | none | The header marks the section with an underline and its panel marks the page; on a phone the tab is marked. The trail's "Learn" and "You" linked to /lessons/ and /stats/, so a section's name led to one of its pages. |
| The footer's pages: Guide, FAQ, About, Support, Contact, Privacy, Terms, License, Site map | Home, the page | none | "Home" repeated the logo and the page's name repeated its heading: two links that said nothing new. |
| Search, Why contribute, the thanks wall, Reviews, the contact thank-you page, 404 | Home, the page | none | The same. |
| **Item pages: a book (271), a quote (441), a poem (122), an idiom (715), a fable or parable (269), a word list (69)** | Home, Library and the title for a book; Home, Word lists and the title for a word list; Home and the title for a quote, a poem, an idiom or a fable, with no parent at all | **one quiet link back to the collection**, named as its menu link is: Books, Quotes, Poetry, Idioms, Fables and parables, Word lists | These are the pages a visitor reaches without a menu having named them (from a search engine, a shared link or a search result), and the one place where nothing on screen named the collection a page belongs to: the menus mark only its section, Library. The title is the heading, so the link does not repeat it. |

- **How it looks.** A chevron (Lucide `chevron-left`, added) and the collection's name, centered above the centered title in the muted ink: 14 px Inter, a 44 px target, no band and no hairline. It takes the place of the eyebrow ("Quote", "Poem", "Public-domain library"), which said less, and of each page's second way back: "← All books" among the book's buttons, "All word lists" beside Start practice, and "← All quotes" (poetry, idioms, parables) beside Previous and Next, which stay.
- **Where it comes from.** `navigation.parentOf(url)` in `src/_data/navigation.js`: an address one level under a page the menus link. It follows the menus, so a new collection in the Library menu gets its item pages' links for free, and nothing can name a section the menus do not use (the "Insights", "Project" and "Legal" of section 2 cannot come back).
- **Markup.** `<nav aria-label="Breadcrumb">` holding the one link, outside `<main>`, so the skip link passes it and a screen reader finds it among the landmarks.
- **For search engines.** The BreadcrumbList stays where it is used. Google still shows a site's breadcrumbs in desktop results, and took them out of phone results early in 2025 (general knowledge, not checked today). Each item page's list is Home, the collection and the item, the visible trail, with the collection named as the menu names it and linked (it said "library" and "quotes", the address's own words, before). Pages without a visible trail carry none: Google asks that structured data describe what is on the page, and one level down the address already says as much. The `breadcrumbItems` filter in `eleventy.config.js` went with it.
- **Gates:** `check-menu-coverage` I reads every built page: one link back on each item page, to its collection, named as the menu names it; none anywhere else; the BreadcrumbList matches and appears nowhere else. `check-content-style` I measures the link where it measured the book page's eyebrow.

### The Library tab opens a sheet

- On a phone the Library tab opens a sheet of the Library menu's six links (Books, Quotes, Poetry, Idioms, Fables and parables, Word lists), read from `src/_data/navigation.js` like the panel (`sheet: true` on the section), so the two cannot drift. Practice, Learn and You still go to their main page.
- **In the bar's style:** its fill, a hairline on top, the small radius on the top corners, a faint shadow (it floats), a grab handle, the title "Library" and a Close button, and the phone menu's 48 px rows, the current page's filled and semibold. It rises in 150 ms, at once with reduced motion.
- **Closing:** a tap outside it, a swipe down (past 64 px or a quick flick; a shorter one settles back), Escape, Close, and Back. Back works through one history entry added when it opens and taken away when it closes any other way, as the mode sheet's does (practice-boot.js); a link in it replaces that entry with its page, so Back from there returns to the page it was opened on, never to the sheet. Focus goes to the heading on open and back to the tab on close. Turned to landscape or widened past 767 px, it closes with the bar.
- **The tab** is a button, as Menu is (it opens a dialog), with `aria-expanded`, and `aria-current="true"` on every library page, `/library/` included (a button is not a page). Until the page's script has run, a press on it goes to `/library/`.
- **Gates:** `check-bottom-bar` A (three links and two buttons), B (Library current on every library page) and H, new (contents and order, rows, the current link, every way of closing, focus, history, no shift, the fallback, reduced motion); `check-menu-coverage` H counts the sheet's links as first clicks, as a panel's are, and checks they are the Library menu's.

### Shift

Measured with a `layout-shift` PerformanceObserver (every entry, with or without recent input) on 38 page types and four practice addresses, at 390x844 (touch) and 1440x900, with the font files held back 900 ms so they arrive after the first paint; on each page every menu, the search (typing "frost") and, on a phone, the Library sheet were opened and closed. Each shift was put down to the part of the page its moved nodes sit in. Run at full speed and with the CPU slowed six times. Tool: `audit/nav2/tools/cls.mjs`; results in `audit/nav2/cls-*`.

| | Before | After |
|---|---|---|
| Loading: shifts in the header, bar, breadcrumbs, search or menus | 0 at full speed; 0.0004 in all at 6x slowdown (the breadcrumb band's items moving 26 px sideways when Inter arrived; the header's tools moving 48 px once) | 0 at full speed; 0.0003 in all at 6x: three entries of 0.0001 over 84 loads (a bar icon moving 8 px on two pages, the link back once), none of which came back when the page was loaded alone; a bar icon moved the same way in a first, interrupted run on the old build |
| Opening and closing the menus, the search and the sheet | 0.0264 in all over 76 loads in one run (0.0144 on one page), 0.0231 on one page at 6x: the search's footer moving down as late results arrived; 0 in another run: it depended on timing | 0 in every run |
| The pages' own content, for the record | 0.18 over 76 loads | 0.21 over the same loads: the same shifts (the inbox list, the reviews page's empty state, the library table, a quote page's action row, paragraphs rewrapping when the fonts arrive), a little larger because more of each page is in view with the band gone |

- The search list has a fixed height once shown (min(460 px, 62vh) on a computer, the rest of the screen on a phone), so results arriving late, or more or fewer of them, move nothing; until then the dialog is the field alone.
- The breadcrumb band is gone, and with it a line of text whose wrapping (a long title on a phone took two lines) depended on the font.
- The sheet and the search sit in the top layer; the bar hides with `display:none` while a sheet is open and the page keeps its bottom padding, so nothing behind them moves.
- `check-search` G and `check-bottom-bar` H hold this: no layout shift at all while each opens, fills and closes.
- The content shifts belong to the "no shifting" work on the pages themselves (TODO.md, section 1).

## 13. The Learn tab opens a sheet, and Games move to Learn (1 November, evening)

The owner's decision (plans/parity.md, section 11, item 2). Built on `task/nav-contents`.

- **Games are in Learn** in every menu: the header's Learn panel, the phone menu and search's section names, all read from `src/_data/navigation.js`, so no link appears twice. Learn holds four groups, in this order: Lessons, Drills, Challenges and Games. Practice keeps Start typing, Today's quote, Adaptive practice and Your texts, as one group without a name, as Library's and You's are.
- **The Learn panel** shows its four groups two by two, so it fits a tablet's width, and in one row from 1280 px.
- **The cap on links.** Standard 2 (section 1) asked for at most 8 links in a section. Learn now has 12, in four groups of at most four; the 30 in all the panels together still holds (27). `check-menu-coverage` G allows 12 in a section of four groups and 8 in any other.
- **Which section a page is in** (`assets/js/nav-current.js`): `/games/` and every page under `/practice/` but the practice page itself (the games) are Learn's. The header underlines Learn there, and the bottom bar marks the Learn tab. The table in section 7, "Marked current on", moves `/games/` and the game pages from Practice to Learn.
- **The Learn tab** is a button, as Library's and Menu are, and opens a sheet of five rows: Next lesson, Lessons, Drills, Challenges and Games, to the pages the Learn menu names (Next lesson, All lessons, All drills, All challenges, All games). `sheet: "groups"` on the section asks for it: the links marked `sheetTop` (Next lesson), then each group's own page under the group's name. Next lesson follows this browser's progress, as the menus' does. Everything else is the Library sheet's, from section 12: the look, the ways of closing, focus, history, the fallback to `/lessons/` before the page's script has run.
- **Gates:** `check-bottom-bar` A (two links and three buttons), B (Learn current on the games), E (pressing the current tab, now shown with You) and I, new (the Learn sheet); `check-menu-coverage` G and H (the Learn sheet's links and names); `check-keyboard-paths` (the Practice panel ends at Your texts); `check-punctuation-storm` 9 (the Learn panel links the games page).

## 14. Settings and You at the top right (7 November 2026)

The owner's request: "I think You and Settings can be buttons in the top right on desktop." Built on `task/header-you-settings`. Phones are unchanged: the bottom bar, the phone menu and the phone header keep every entry where it was.

- **From 768 px** the header reads: the mark and the name, Practice, Learn and Library, then at the right Search, the light and dark switch, **Settings** and **You**. Both are 44 by 44 icon buttons in the tools' style, with Lucide `settings` and `circle-user` (the icon the You tab already uses), each named and with a tooltip of its name. You sits in the corner, where an account or profile button usually is.
- **Settings** is a link to `/settings/`, so a plain click opens Settings over the page as every Settings link does (panel-links.js), and a middle or Ctrl click opens the page in a new tab. It is marked current, with the section buttons' 2 px underline and `aria-current="page"`, on `/settings/` and while Settings is open over a page. Pressed on the settings page itself, it goes to the top of the page rather than loading it again, as a bar tab does.
- **You** opens the same panel as before, the same disclosure (Enter or Space, Down to the first link, Escape back to the button, one panel open at a time), hung from the button's right edge so it never runs off the window. The unread dot moved with it, and the count stays in its name ("You, 2 unread announcements"); with nothing unread it is named "You". It is underlined on the pages of its section, except `/settings/`, where the Settings button is the mark.
- **Settings leaves You's panel on a computer.** One address once on one surface (standard 2): the header would otherwise link Settings twice, a button and a row. `headerButton: "settings"` on the link in `src/_data/navigation.js` asks for the button; the panel leaves the link out, and the phone menu keeps it under You. You's panel is Stats, Personal bests, Achievements and Inbox (with accounts on, Leaderboards, Daily ranked run and Account too). `tool: true` on the You section puts its button among the tools instead of the row.
- **Tab stops before the page: 9** (skip link, logo, Practice, Learn, Library, Search, theme, Settings, You), one more than standard 3's eight, since Settings is now one click instead of two. A tooltip does not show on a button whose panel is open.
- **Measured** at 768x1024 (touch), 1024x768, 1280x800 and 1600x900, light and dark, on a page and during a run: every control whole, inside the window, 44 px or more and clear of the others, the name beside the mark whole, no sideways scroll. The row needs 665 px of the 768 at 768 px, and 825 px from 1024 px, where Search shows its word and shortcut.
- **Gates:** `check-nav-scroll` (the four section buttons, You among them; the header fits, as above), `check-keyboard-paths` K (nine stops, You's disclosure, one panel at a time), `check-menu-coverage` F, G and H (the header's buttons count as first clicks; Settings once, as a button, not in a panel; the cap of 30 counts the panels' links, which with accounts on are 30 again, where Short stories had made them 31), `check-menu-subtext` E, `check-bottom-bar` A (Settings and You present from 768 px and absent below; the unread dot on You at 1280), `check-overlay-panels` A, D and F (the header's Settings opens Settings, is current while it is open, takes focus back, and opens a new tab on a middle or Ctrl click) and `check-social` I (You's name with and without the count).

## 15. Thirty-two links with accounts on (8 November 2026)

Wave 9 brought two new pages to the menus: Wikipedia (`/wikipedia/`, in Library, after Fables and parables) and Highlights and notes (`/highlights/`, in You). With accounts on, the panels would have held 32 links against standard 2's 30, so the highlights branch had taken Personal bests out of You to make room. The owner's decision of 8 November 2026: raise the cap to 32 with accounts on, put Personal bests back in You, keep Highlights and notes in You and Wikipedia in Library.

- **You** is Stats, Personal bests, Highlights and notes, Achievements, Settings and Inbox; with accounts on, Leaderboards, Daily ranked run and Account too. On a computer Settings is the header's own button and not in the panel (section 14), so You's panel holds 8 links with accounts on, 5 with them off.
- **Library** is Books, Short stories, Quotes, Poetry, Idioms, Fables and parables, Wikipedia and Word lists: 8.
- **Counts.** The panels hold 29 links with accounts off and 32 with them on (Practice 4, Learn 12 in four groups, Library 8, You 5 or 8).
- **Gates:** `check-menu-coverage` G allows 30 links in the panels with accounts off and 32 with them on, and counts a section's 8 in its panel, so Settings, a header button, is not one of You's.

## 16. Thirty-four links with accounts on (8 November 2026)

Wave 13 brought Speeches (`/speeches/`) and Songs (`/songs/`) to Library, which grew from 8 links to 10. With accounts on, the panels would have held 33 links against section 15's 32. The owner's decision of 8 November 2026: raise the cap to 34 with accounts on. With accounts off the panels hold 30, so that cap stays at 30.

- **Library** is four groups of at most four: Long texts (Books, Short stories, Speeches, Wikipedia), Short texts (Quotes, Idioms, Fables and parables), Poems and songs (Poetry, Songs) and Words (Word lists). Wikipedia's articles are typed a page at a time, as books and speeches are; songs sit beside the poems they are most like.
- **Counts.** The panels hold 30 links with accounts off and 33 with them on (Practice 4, Learn 12 in four groups, Library 10 in four groups, You 4 or 7, Settings being the header's own button).
- **Gates:** `check-menu-coverage` G allows 30 links in the panels with accounts off and 34 with them on, and 12 in a section's four groups of at most four.

## 17. Rhymes, Self-talk and Facts in Library: 33 links, 36 with accounts on (8 November 2026)

Rhymes (`/rhymes/`, notes/rhymes.md), Self-talk (`/self-talk/`) and Facts (`/facts/`) came to Library on the same day, which grows from 10 links to 13. The owner's decision of 8 November 2026: Self-talk and Facts go in the Library menu, and the link limit rises as far as they need, to exactly the counts that result.

- **Library** stays four groups of at most four: Long texts (Books, Short stories, Speeches, Wikipedia), Short texts (Quotes, Idioms, Fables and parables, Self-talk), Poems and songs (Poetry, Songs, Rhymes) and Words and facts (Word lists, Facts). Self-talk lines are short texts like quotes; facts sit with the word lists, the other plain material to type, so no group grows past four.
- **Counts.** The panels hold 33 links with accounts off and 36 with them on (Practice 4, Learn 12 in four groups, Library 13 in four groups, You 4 or 7, Settings being the header's own button).
- **Gates:** `check-menu-coverage` G allows exactly 33 links in the panels with accounts off and 36 with them on, and 13 in a section's four groups of at most four.

## 18. Overturned by the quiet redesign (13 November 2026)

The owner's decisions of 13 November 2026, recorded in [the quiet redesign](quiet.md), overturn these parts of this plan. Until phase 3 of that plan is built, the site still works as the sections above describe.

- **The Menu tab** (section 7, and the build of 31 October): the bar loses it, and the Menu button returns to the top right of the phone header.
- **The Learn and Library sheets** (sections 12 and 13, 1 November) and **the Compete tab's sheet** (release 5): no tab opens a sheet. Each tab opens a section page of its own, a short grouped list, at `/menu/practice/`, `/menu/learn/`, `/menu/library/`, `/menu/compete/` (accounts on only) and `/menu/you/`.
- **The bar** holds five tabs, Practice, Learn, Library, Compete and You, four with accounts off.
- **The phone menu** holds only what the tabs do not (Search, Settings, Sound, Theme, Guide and the footer's links), and lists the five sections only where the bar does not show.
- **Settings and You at the top right** (section 14, and the request of 13 November): on a computer the header's tools are Search and You only, and Settings, Sound and Theme move into the You panel.
- **Sign in** leaves the phone header and becomes the Account row on You.
