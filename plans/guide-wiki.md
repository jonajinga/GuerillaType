# The guide as a wiki

Written December 11, 2026. The owner asked for an overhaul of the guide: built as a wiki, thorough enough that Ask the guide can answer any question a person brings, with links throughout the site, screenshots, recordings, animations, tabs, charts, graphs and flow charts.

This plan is phase 1: the inventory, the shape, the media, how Ask the guide is fed, the releases and the open questions. Nothing on the site has changed. The board that goes with it shows real pictures of a prototype, made inside the built site's own page shell at 390 and 1440 px, in both themes and both builds.

Two plans this one fits were not on main when it was written, and were read from their branches: `plans/search.md` (on `task/search-plan`, approved by the owner on December 11 and being built on `task/search`) and `plans/live-help.md` (Ask the guide). Section 2.7 fits the first and section 4 the second.

## Contents

1. The inventory and the gap
2. The wiki's shape
3. Media, and how each stays true
4. Ask the guide
5. What the change touches
6. Releases, in order
7. Open questions, each with a recommendation (decided: section 7a)
8. Appendix: the article map

## 1. The inventory and the gap

### 1.1 The guide today

Measured from the built site (main at 0ad8e37b, both builds):

| Measure | Accounts off | Accounts on |
|---|---|---|
| Words in the guide | 45,205 | 56,586 |
| Sections (h2) | 46 | 48 |
| Parts of sections (h3) | 119 | 135 |
| Pictures, charts, diagrams | 0 | 0 |
| Tables | 7 | 7 |
| Links | 161 | 218 |
| Size of the page's HTML | 421 KB | 496 KB |

The guide is one page. Its words are already thorough in most places: three surveys of the source (practice and content; settings, stats and data; progress, accounts and people) found that most features have a passage. What it lacks is shape and pictures. A section such as GuerillaCoin runs 1,821 words in eight paragraphs, one of them over 500 words, and holds what should be eight articles: coins, the Supply Depot, selling back, flags, the cache, quarters, pets and art. A person cannot land on the answer, and Ask the guide gets passages cut from the middle of a paragraph about three things.

Ask the guide's index, in the build with accounts, holds 1,256 passages (466 from the guide, 499 from What's new, 139 from the privacy page, 101 from Settings' own words, 43 from the lessons page, 8 from the terms) and 3,567 terms, in a file of 1.16 MB.

### 1.2 What the site has, counted from the source

| Area | Counted from | What there is |
|---|---|---|
| Kinds of test and practice | `_data/modes.js`, `modePanel.js`, `puzzleModes.js`, `sequences/seq-modes.js` | Time, words, quote, zen, your texts, adaptive, letters, dialogue, dictionary, dictation, the dispatcher, endurance, 17 endless runs, 15 further modes |
| Modifiers | `engine/modifiers.js` | 55 in 6 groups |
| Rules | `_data/ruleLevels.js`, `util/settings-meta.js` | 5 levels, 5 assists, 12 switches for mistakes, 4 minimums |
| Games | `_data/games.js` | 8 games, 23 modes |
| Lessons | `_data/lessons.js` | 501 lessons in 29 stages, and Training |
| Drills | `_data/drills.js` | 250, and pages for 18 languages |
| Challenges | `_data/challenges.js` | 599 in 165 ladders, 14 families, 4 special |
| Library | `_data/books.js` and its neighbors | 1,566 books, 665 stories, 452 speeches, 24 plays, 1,054 songs, 964 rhymes, 8,026 quotes, 715 idioms, 287 parables, 271 poems, 388 facts, 245 lines of self-talk, the 1911 encyclopedia, Wikipedia, a dictionary |
| Settings | `util/settings-copy.js` | 227 controls in 14 categories on 10 pages; 18 only with accounts |
| Look and sound | `_data/themes.js` and its neighbors | 190 themes, 100 typing fonts, 16 cursor styles, 41 key sounds, 29 background sounds, 231 background pictures |
| Keyboard | `_data/layouts.js` | 70 layouts |
| Word lists | `_data/wordlists.js` | 108 lists, 44 languages |
| Stats | `stats.njk`, `assets/js/stats/` | About 30 parts |
| Ranks | `engine/rank.js` | 17 |
| Achievements | `engine/achievement-families.js` | 513 offered in 11 families and 77 ladders |
| Missions | `engine/missions.js` | Daily, weekly, monthly, the year's, campaigns, 14 operations, a season mission |
| Coins and gear | `engine/depot.js`, `depot-catalog.js` | 7 ways to earn, 3 prices, 463 items with the flags, 49 keyboards |
| Quarters | `engine/quarters.js`, `quarters-catalog.js` | 5 steps, 13 kinds, 12 places inside and 4 outside, 11 pets |
| Accounts and people | `workers/api/src/index.ts` | About 40 families of routes: sign-in, sync, the public page, boards, rating, leagues, duels, friends, camps, classes, families, the Trading Post, the inbox, notifications, messages, the guide, chat |
| Shortcuts | `shortcuts.js`, `engine/input-capture.js`, `reader/reader.js` | 23 rows in the overlay, 11 Alt routes, the reader's keys, each mode's own keys |
| Search | `search-core.js` | 17 kinds of result, and the command line |

### 1.3 The gap

Coverage is "full" where a person could answer most questions from the guide, "thin" where there is a sentence or two, and "none".

| Feature | Where it lives | The guide today | Depth |
|---|---|---|---|
| The tour (14 steps, 13 without accounts; leave and come back) | `/?tour` | One paragraph in Quick start | thin |
| The Today page: On this day, the whole book, the whole speech, the daily text | `/today/` | Part of Library | thin |
| The results card's other actions (Practice the keys you mixed up, Leave a review, Send feedback, View stats) | results card | Reviews only | thin |
| The share sheet's eleven places to send a run | results card, Share | Nothing | none |
| Link previews | `/r/`, `/s/` | One sentence | thin |
| The reader's keys in the shortcuts table | reader | In Reading only | thin |
| Each mode's own keys in one table | each mode | Scattered over four sections | thin |
| Whole-word rewind with Alt or Command | typing test | Says Ctrl only | thin |
| The search dialog's keys and its twelve results | search | Nothing | none |
| Search's kinds (17) | search | Lists 13 | thin |
| Searching the guide itself | `/guide/` | Nothing | none |
| Fullscreen in the reader | reader | In Reading only | thin |
| The offline page, and resetting the stored site | `/offline/`, `/sw-reset/` | Nothing | none |
| The installed app's four shortcuts | installed app | Nothing | none |
| Word lists page and each list's page | `/wordlists/` | One paragraph in Settings | thin |
| The course on a keyboard that is not Latin | `/lessons/` | Nothing | none |
| Course stages (29) | `/lessons/` | Seven bullets | thin |
| Your own lessons | `/lessons/` | A mention | thin |
| Zen as a test | `/practice/?mode=zen` | Three sentences | thin |
| Auto-advance (13 switches, one for each kind) | Settings, After a run | Names two | thin |
| The results card's layout (27 controls) | Settings, After a run | One paragraph | thin |
| A theme of your own | Settings, Look | One paragraph | thin |
| Reading settings | Settings, Reading | A bullet each | thin |
| "This device has a physical keyboard" | Settings, Keyboard | Named, never explained | none |
| Mute all sounds | Settings, Sound | The menu's switch only | thin |
| Show only changed | Settings | Nothing | none |
| What shows you to other people: Discover, open duels, rematches (accounts) | Settings, Privacy | Nothing | none |
| Training's report and the Long runs report | Stats | A mention | thin |
| What a profile holds | Settings, Profile and data | Partly wrong | thin |
| Delete everything, and what it leaves on the service | Settings | No side effects named | thin |
| The storage bar and "no room left" | Settings | Nothing | none |
| The copy offered when a profile cannot be read | any page | Nothing | none |
| Texts and replays are not in a backup | Settings | Not said in Troubleshooting | thin |
| Accessibility in one place: reduced motion, high contrast, the skip link, keyboard-only use | whole site | Scattered | thin |
| Streaks: what counts as a day | Stats | Implied | thin |
| The pay book | `/you/pay/` | Nothing | none |
| The service book | `/you/service/` | Nothing | none |
| GuerillaTown | `/town/` | Nothing | none |
| The Depot's shelves and counts | `/you/depot/` | Groups, no counts | thin |
| Gear you earn (five feats, three pets, two kinds, one style) | Depot, See all | Two of them named | thin |
| The berets | Depot, Head | Nothing | none |
| Kits (six) | cache | No count | thin |
| Quarters: Look around, the whole house, turning, full screen | `/you/quarters/` | Nothing | none |
| Quarters: the fourth outside place, and how many books a shelf holds | `/you/quarters/` | Nothing | thin |
| Pinned achievements (three on the public page; accounts) | public page | Nothing | none |
| The early adopter badge (accounts) | public page | "Any badges" | none |
| Partner keyboards (accounts) | Depot | Nothing | none |
| Signing out everywhere, deleting an account, a new codename (accounts) | `/you/account/` | In the privacy page only | thin |
| Finding people: invite links, Discover, people your friends know, following and followers (accounts) | `/you/friends/` | "There is no search" | none |
| Open duels: the page, seven days, three at once (accounts) | `/d/` | The link's behavior only | thin |
| Best of three (accounts) | duel sheet | Nothing | none |
| A friend duel's 24 hours, and its 30 days (accounts) | friends | Nothing | thin |
| A run to beat, and race notices (accounts) | results card, run page | Nothing | none |
| The inbox's kinds of notice (accounts) | `/you/inbox/` | The push groups only | thin |
| The Trading Post's caps on offers and on price (accounts) | `/you/trading-post/` | Not stated | thin |
| Camps: how many you may join and make (accounts) | `/camps/` | Not stated | thin |
| Limits of Ask the guide, the founder's chat and the contact form | help | "Each day has a limit" | thin |
| Giving | `/support/`, off until the campaign | Gift lines only, behind their gate | thin |

Planned and not built, so rightly absent: live races, a placement test, numbered runs of Unique gear, rank tabs and patches.

### 1.4 Sentences that are not true today

The surveys compared the guide with the source and found these. CLAUDE.md's rule is that every sentence is true in both builds, so they come first (release W0).

| Where | What it says | What the source says |
|---|---|---|
| `challenges.md` | Speed tiers run from 40 wpm at 92% to 130 wpm at 98% | Every speed ladder asks 95% |
| `challenges.md` | A Zen challenge with no goal | No such challenge; the four special ones are others |
| `challenges.md` | 100 Words and 500 Words are endurance | They are the distance family |
| `challenges.md` | Code mode types three fixed words | The code ladders set goals by tier |
| `games.md` | The newest game is at the top, large | Every game is a tile since December 10 |
| `games.md` | The games are under Play in the menu | With accounts they are in Compete; there is no Play |
| `mobile.md` | The bar holds Play and Compete with accounts | With accounts: Practice, Compete, Library, Learn |
| `search.md`, `keyboard-shortcuts.md` | `/` opens the menu with the field ready | `/` opens search at once |
| `search.md` | Thirteen kinds of result | Seventeen |
| `keyboard-shortcuts.md` | Ctrl and Backspace rewinds a word | Ctrl, Alt or Command |
| `profiles.md` | A profile holds your saved texts | Texts belong to the browser, not to a profile |
| `settings.md` | Reset settings keeps eight things | It also keeps the picture, the outfit, kits, quarters, keyboard builds and saved filters |
| `settings.md` | Each row says what its group holds | A row shows a name and a value |
| `missions.md` | No mission is sent anywhere | With accounts, earned missions are sent to the account service once the Trading Post is opened |
| `supply-depot.md` | Two things are earned and never sold | Five feats, and pets, kinds and a style besides |
| `supply-depot.md` | The room has ten places | The source lists twelve inside and four outside; to be checked against the page |
| `about.md`, `supply-depot.md` | No payments of any kind | To be reworded to the rule of December 10 |
| `about.md` | A few themes are still being fixed | To be checked against the theme gate, and kept or cut |
| `facts.md` | Three topics | Eleven |

## 2. The wiki's shape

### 2.1 Addresses

| Page | Address | What it is |
|---|---|---|
| The guide | `/guide/` | The front page: search, the tour, the topics, A to Z |
| A topic | `/guide/topics/<topic>/` | A topic's articles, in titled groups |
| An article | `/guide/<article>/` | One subject |
| A to Z | `/guide/a-z/` | Every article by title |
| The whole guide | `/guide/all/` | Every article on one page, for printing and for finding a word on the page |

An article's address has no topic in it, so an article can move to another topic and keep its address. An article's address is kept for good, by the same rule the anchors gate holds today: it may change only with an alias, and the old address forwards.

The map in the appendix has 283 articles in 12 topics; 236 show without accounts, and the topic Compete and people shows only with them.

### 2.2 The old addresses

`scripts/lib/anchors/guide-ids.json` keeps 197 heading ids, 23 more with accounts, one without, and 38 aliases. About 144 links on the site, 85 information buttons and every bookmark use `/guide/#<id>`.

- Each article names the old ids it took, in its front matter (`was:`).
- The build writes one small file, the old id and its new address. The front page reads it only when the address has a `#`, and goes to the article, at its heading.
- `/guide/all/` keeps every old id on one page, so the old address works with scripts off by one more step.
- `check-anchors` changes in the same commit: every kept id must be named by an article and be on that article's built page, and a kept id that no article names fails.
- The site's own links move to the new addresses in the same release, so the forward is for bookmarks and outside links.

### 2.3 An article

From the top:

1. Breadcrumbs: Guide, then the topic. One line above the title, in the place and the style of the site's breadcrumbs.
2. The title.
3. An opening paragraph of one to three sentences. It is what an information button's sheet shows, what search shows under the title, and the description of the link preview. The build already fails when a section opens any other way (`scripts/lib/guide-sheets.mjs`); that rule becomes every article's.
4. The way in: a short grouped list of links to the real page or setting ("Open the Supply Depot"). A setting's link is its own address, `/settings/<group>/#<id>`, and the build fails if the id is not on the built Settings page.
5. On this page: the contents list the article layout already draws, at the side on a computer and under a closed bar on a phone.
6. The body, in sections (h2) and parts (h3), with the media of section 3.
7. See also: a grouped list of related articles. Each article names two to six; the build adds the link back, so no article is a dead end.
8. With accounts only, where an article differs between the builds, the difference is written with `{% if site.accounts.enabled %}`, as today.

Every article is a Markdown file with front matter in `src/guide/`:

```
---
title: GuerillaCoin
topic: progress-and-rewards
group: Coins and gear
summary: What coins are, how they are earned, and where they go.
was: [guerillacoin]
covers: ["page:/you/depot/", "coins:*"]
asks: ["how do I get coins", "can I buy coins"]
also: [missions, supply-depot, your-quarters]
accounts: false
---
```

`covers` and `asks` feed the two gates of section 4. `scripts/lib/page-source.mjs` learns the new folder, so the gates that read the guide as text still read one text.

### 2.4 The front page, a topic and A to Z

All three are the site's grouped list (`components/grouped-list.css`): a label and a chevron, one row to a line, as the menus and Settings look. No cards and no chips.

- The front page: the search field, Take the tour, the topics, then A to Z and Everything on one page.
- A topic: its groups, each a title and its articles. No group has more than nine rows in the map today except two (Settings' groups, 12, and Boards, 10), which split in the build.
- A to Z: a row of letters, each a 44 px target, then every title under its letter. "The" and "A" are passed over in the order.

### 2.5 Tabs

One component, used wherever a passage differs by device, by build or by layout: On a phone and On a computer; With an account and Without one; one for each layout.

- It is the site's segmented control (`components/segmented.css`) with the roles of the tabs pattern: `tablist`, `tab`, `tabpanel`, arrow keys, Home and End, and the panel in the tab order.
- Two to five tabs, each a short name on one line. More than five is a list, by the segmented control's own rule.
- With scripts off, every panel shows, one under another, each under its own name. The page is written that way, and a script hides all but one. So the index of Ask the guide and the search, which read the built page, read every panel.
- A panel must be true read alone: its name is kept as a heading, hidden from sight while the tabs show, and given to the index.
- Device tabs open on the panel that fits the screen. The choice is remembered for the visit.
- With an account and Without one appears only in the build with accounts. The build without them shows the one text, with no tabs, since a sentence about accounts is not true there.

### 2.6 Links throughout the site

- From the guide to the site: every article's way in, and every setting named in the body, linked to its row.
- From the site to the guide: the 85 information buttons keep working and point at articles. Each empty state, each error that says "what to do next", and each page's info button gets its article where one fits; the coverage gate of section 4.2 lists the pages with no article, and the reverse list (pages that never link to their article) is a report in the same gate.
- The menu's Guide row, the footer's absence of one, and the phone menu stay as they are.

### 2.7 Search

Today the guide has its own field, which hides the sections that do not match (`guide-search.js`), and the site search knows the guide as one page.

The search plan (`plans/search.md`, release S1) replaces the hand-written list of pages with one site index, `/data/search-index.json`, written at build time from the site's own data by `src/search-index.njk`: every page, setting, action, lesson, drill, game and word list, 1,454 entries and 27 KB compressed with accounts, held under 40 KB by `check-search`, section N. It matches a title word whole, as a plural or by its start, then an entry's search words, then its section, and sets a mistyped word right. Results are grouped (Actions, Settings, Pages, Lessons, Library, Games, Dictionary), three rows to a group and twelve in all.

The wiki fits it this way:

- **Articles are entries of the site index.** `src/search-index.njk` reads `src/guide/` as it reads the menus: an entry for each article with its title, its address, its topic as the section, and its `asks` and key words as search words. So an article is found from anywhere on the site, with the same forgiving matching, and nothing is listed by hand. About 283 short entries add an estimated 6 to 8 KB compressed, which stays under the ceiling; the number is measured before W2 ships.
- **A group of their own.** The guide's articles show under a group named Guide, so "coins" gives the Supply Depot under Pages and GuerillaCoin under Guide. Whether that is an eighth group or a part of Pages is the search plan's to say (question 14).
- **Headings stay out of the site index.** About 1,500 headings would break its ceiling. They go in a file of the guide's own, `/data/guide/headings.json`, fetched at the first key typed into the guide's field, the way the search plan fetches the titles.
- **The guide's field is the site's search, with Guide first.** On the front page and on every article it searches articles and headings with the search plan's matcher (`search-core.js`), so the two never disagree about what a word finds. On `/guide/all/` the field keeps today's behavior, since there the whole text is on the page.
- **No results.** The search plan already offers Ask the guide when nothing is found, with accounts. The guide's field does the same.
- **Other words for the same thing.** The search plan's table (`src/_data/searchSynonyms.js`) and an article's `asks` do the same job in two places. The guide's index for Ask the guide reads the table too, so "caret" finds the cursor's article in both.

W2 therefore waits for S1, or ships with today's search and takes the site index when S1 lands; the order is the coordinating session's to set.

## 3. Media, and how each stays true

Rules for all of it:

- Nothing is fetched until it is near the screen. Pictures are `loading="lazy"` with their width and height set, so the page does not jump.
- Charts and flow charts are SVG written into the page when it is built: no script, no request, and their ink comes from the theme's own values, so one drawing serves all 190 themes.
- Every picture has a text beside it that says the same thing: a caption and alternative text for a screenshot, a table for a chart, a list of steps for a flow chart. That text is also what Ask the guide and the search read, since their index skips figures.
- No text in a chart or a flow chart is under 12 px as drawn, and none is cut. A drawing is made to fit 358 px, the width of the text on a phone, and is never shrunk to fit.
- Reduced motion: nothing moves. Where something would move, the still steps show.
- Lucide icons only, no color emoji.

### 3.1 Screenshots

**How they are made.** `npm run guide-shots` opens the two built sites in the gates' own browser (`scripts/lib/gate-browser.mjs`) and takes each picture named in `src/guide/shots.js`: an address, the steps to reach the state (press this, type that), what to frame (the screen, or one part of it), and which variants. It writes WebP at twice the size, into `src/assets/guide/shots/`.

**Variants.** Light and dark; a phone (390 by 844) and a computer (1440 by 900); and both builds only where the picture differs between them. The script finds that out itself: it takes both, and keeps one file when they are the same.

**What the page shows.** One picture for the theme in use and the tab in use. The dark picture and the light one are both in the page, and the one not shown has no box, so the browser never fetches it. A person on any of the other themes sees the picture of their theme's kind, light or dark, inside a frame, so it reads as a picture of the site and not as part of the page.

**What a person sees in them.** A new visitor's site shows empty stats and no coins. For pictures that need a history, the script loads a specimen profile first: a fixed, made-up set of runs and settings kept in `scripts/lib/guide/specimen.json`, with a codename of the generated kind. Pictures of signed-in pages use the stand-in account service the gates already run.

**How they stay true.** Two files that fail differently:

- A picture is **missing** when an article names it and the file is not there. The build fails.
- A picture is **stale** when the site no longer looks like it. Comparing pixels across machines is not reliable, so the gate compares what was photographed: when a picture is taken, the script also records a fingerprint of the framed part of the page (each element's tag, text, box to the nearest 2 px, and its colors and type size), in `scripts/lib/guide/shots.lock.json`. `npm run guide-media` opens the same state again, takes the fingerprint again, and fails naming each picture whose fingerprint differs, with the first element that changed. `npm run guide-shots -- --stale` retakes only those.

The site's typefaces are served from the site itself, so pictures taken in a cloud session have the real faces.

`release-check` runs `guide-media` for a change that reaches the pages photographed; `gatesFor` maps a changed template to the pictures of its page.

**Cost, measured on the prototype.** A phone picture is 30 to 36 KB and a computer picture 44 to 52 KB as WebP, against 100 to 174 KB as PNG. An article with three pictures costs a reader about 130 KB, fetched as they scroll. In the repository, an estimate for the whole guide is 250 subjects and about 900 files, 35 to 40 MB; the repository's pack is 754 MB today.

### 3.2 Things that move

A GIF is heavy and cannot be paused. In order of preference:

1. **Steps.** Two to five screenshots of one action, shown as a numbered row a person moves through with Next and Back, or reads as a column with scripts off. Each is an ordinary screenshot, so the same script makes them and the same gate holds them. This covers nearly every "how do I" in the guide.
2. **A drawn animation**, SVG and CSS, where the motion is the point and is simple: the cursor's styles, the pace cursor against yours, how a streak counts days. Drawn at build time like a flow chart, about 2 to 4 KB, paused until it is on screen, with a Play and Pause button (WCAG 2.2.2), and still under reduced motion.
3. **A short recording**, only where neither will do, such as a game in play. The gates' browser records the screen; the recording is cut to 4 to 8 seconds, kept under 400 KB, and shown as a `<video>` with a poster, no sound, `preload="none"`, and controls. It plays only when pressed. Recordings need an encoder the repository does not have today, so they wait for release W11 and an answer to question 4.

### 3.3 Charts and graphs

Drawn at build time, from the site's own data files, by an Eleventy shortcode, so a chart cannot disagree with the site: what each mission pays (from `engine/depot.js`), the wpm each rank asks (from `engine/rank.js`), a level against speed, how many lessons each stage holds, what a quarters step costs. Each is 1 to 3 KB of SVG in the page. The values a chart shows are also written as a table under "Read this chart as a table".

The ink follows the theme. A chart that needs more than one series uses the site's chart colors (`components/chart.css`), which the theme gate already holds to contrast.

### 3.4 Flow charts

Drawn at build time as SVG by a small script of the site's own: boxes in ranks from top to bottom, right-angled lines, a return line down the side. The prototype's drawer is 60 lines and its chart is 2.6 KB. No diagram library is needed for charts of this size, which keeps the page free of script; if a chart ever outgrows it, a layout library under the MIT license may be used at build time only, and nothing of it is served.

A chart is written in the article as a short list of boxes and arrows. The same list writes the steps under "Read this chart as steps", so the drawing and its text cannot part.

Candidates: what happens to a run (typed, checked, counted, saved, shown); which runs set a best; how a coin is earned and spent; how a rank is earned; how a duel goes; where your data lives with and without an account; which key restarts what.

### 3.5 What each costs

| Part | In the page | Fetched | When |
|---|---|---|---|
| An article's HTML | About 110 to 125 KB, of which 106 KB is the site's frame | at once | The guide today is 421 to 496 KB |
| The wiki's styles | About 4 KB | with the site's CSS | once, cached |
| Tabs, steps and Play buttons | About 2 KB of script | on articles that use them | deferred |
| A chart | 1 to 3 KB | none | in the HTML |
| A flow chart | 2 to 4 KB | none | in the HTML |
| A screenshot | an `<img>` tag | 30 to 52 KB | when near the screen |
| A drawn animation | 2 to 4 KB | none | runs when seen |
| A recording | a `<video>` tag and a poster | up to 400 KB | when pressed |

## 4. Ask the guide

### 4.1 How an article feeds the index

Ask the guide cuts each allowed page at its h2 and h3 headings into passages of 60 to 150 words, scores passages against the question by their terms, and gives the best five to the model, which may answer only from them (`scripts/lib/guide-index.mjs`, `src/assets/js/help/terms.js`, `workers/api/src/help/guide.ts`). So the quality of an answer is the quality of a passage. The wiki improves it in six ways:

1. **One subject to a passage.** An article is about one thing, its sections are short, and each heading says what the section answers. A passage then carries its article's title and its heading, which weigh most in the score.
2. **Every article is allowed.** `ALLOWED_PAGES` stays an allow list: it becomes the article addresses the build writes from `src/guide/`, so a page of another kind can still never enter.
3. **The words people use.** An article's `asks` and key words go into the index as terms, the way Settings' search words do today, so "how do I get coins" finds GuerillaCoin though the article says "earn".
4. **Tabs.** Every panel is in the built page; the index gives each panel's passages the heading and the tab's name ("Open the Supply Depot, on a phone").
5. **Tables.** Today a table row reaches the model as bare cells. The index will write each row as its headers and cells together ("Grade: Rare. Price: 150. Sell back: 75.").
6. **Pictures.** The index skips figures, so each one's steps or table, which sit outside the figure, are what it reads.

`plans/live-help.md` plans three more things the guide may answer from: changing a setting (L3), a person's own stats (L4) and the books (L5). None changes how the guide's own pages are indexed. L3 depends on the ids of Settings' controls, which the wiki also links to, so the anchors gate guards both.

The index grows with the guide. At the guide's present size it is 1.16 MB; the account service reads it once every ten minutes and holds it in memory, and a guide of twice the words stays well within what it can hold. The build prints the size, and `check-guide` gets a ceiling for it.

### 4.2 The gate that lists features with no article

`npm run guide-coverage`, in both builds. It makes a list of feature keys from the source, never by hand:

| Key | Read from |
|---|---|
| `page:<address>` | every page in `src/_data/navigation.js`, and every built page not on a short list of pages that need no article (the legal pages, the owner's desk) |
| `setting:<id>` | every control in `settings-copy.js` |
| `mode:<id>`, `game:<id>`, `modifier:<id>` | the mode, game and modifier data |
| `stats:<id>` | each part of the Stats page |
| `rank`, `achievement-family:<id>`, `mission:<kind>`, `coins:<way>`, `depot:<shelf>`, `quarters:<action>` | the engine's own tables |
| `shortcut:<keys>` | the shortcuts overlay's rows |
| `notice:<kind>` | the inbox's kinds, with accounts |
| `search:<kind>` | search's kinds |

It fails when:

- a key is claimed by no article's `covers` (a feature with no article), and it prints them, grouped;
- an article claims a key that no longer exists (an article about something gone);
- an article that covers a page or a setting does not link to it.

It starts as a report, since the first run will list the whole gap of section 1.3, and becomes a failing gate in the last release.

### 4.3 The gate that asks the questions

`npm run guide-questions`, with accounts. A file of questions, `scripts/lib/guide/questions.json`: at least one for every article, written the way a person would ask, each naming the article that should answer. The gate runs the same `rank()` the account service runs, against the built index, with no model and no network, and fails when the expected article is not among the five passages the model would be given, or scores under the floor below which the service says it found nothing.

That is the testable form of "any question has a passage to answer from". It also catches a rewrite that buries an answer.

## 5. What the change touches

- **Gates.** 133 gates mention the guide and about 53 read its text or its built page. They read through `page-source.mjs` (the source) or open `/guide/`; the first keeps working once that file knows `src/guide/`, and the second moves to `/guide/all/`, which is the guide as one page, through one helper. A sentence a gate pins moves with its gate, in the same commit.
- **Information sheets.** The build takes each sheet's words from the built guide and fails when a section cannot give them. It will take them from the article the button names.
- **The contact page.** `src/_data/faqIndex.js` offers the three sections most like what a person is typing. It will read the articles.
- **Calm.** `/guide/` has a ceilings file marked final. The front page will be far under its ceilings (it is a short list); the four new kinds of page (the front page, a topic, A to Z, an article) each need a line in `scripts/lib/calm/pages.mjs` and ceilings from a `CALM_WRITE=1` run. An article grows by design, so it is held by `pace`, as the guide is today. Pictures add height for the same words, so `pace` on the guide rises at the first release that adds them: that is a raise, and it will be asked for with the measured numbers before that release ships.
- **The service worker and offline.** The guide is one address in the stored site today. Which articles are kept for offline use is question 9.
- **The site map, link previews and What's new** take the new addresses from the build.

## 6. Releases, in order

Each release is cut from main, ships by itself, runs the gates named in both builds, and carries its What's new entry and its CHANGELOG entry. Numbers are given at ship.

| Release | What a visitor gets | Gates |
|---|---|---|
| **W0. True sentences** | The corrections of section 1.4, in today's guide | `guide`, `anchors`, `voice`, `changelog`, `public-clean`, and each gate that pins a changed sentence |
| **W1. Pictures in the guide** | The picture maker, its gate, the tabs, the chart and the flow chart, used first in a dozen sections of today's guide. No address changes. | new `guide-media`; `guide`, `anchors`, `calm` (a raise of `pace`, asked with numbers), `no-cut`, `screen-reader`, `theme-grid`, `voice`, `changelog` |
| **W2. The guide becomes a wiki** | Every section at its own address, the front page, topics, A to Z, breadcrumbs, See also, the whole guide on one page, old addresses forwarded, the site's links moved, the index and the search file written from articles | `anchors` (changed in the commit), `guide`, `info-sheets`, `calm` (four new kinds of page), `menu-coverage`, `site-hygiene`, `offline`, `upgrade`, and the 53 gates that read the guide; this one reaches every page's links, so it takes the whole release run |
| **W3. Start here, Typing tests, Rules and modifiers** | Those topics rewritten to full depth, with pictures | new `guide-coverage` (report) and `guide-questions`; `guide`, `guide-media`, `anchors`, `calm`, `voice`, `changelog` |
| **W4. More ways to practice; Lessons, drills, and challenges; Games** | As W3 | as W3, and each mode's gate where a pinned sentence moves |
| **W5. Library and reading** | As W3 | as W3 |
| **W6. Progress and rewards** | As W3, with the charts of ranks, missions and quarters | as W3 |
| **W7. Stats** | As W3, with the specimen profile's pictures | as W3 |
| **W8. Settings** | An article for each group, every row linked to its setting | as W3, and `settings-copy`, `settings-page` |
| **W9. Compete and people** | As W3, in the build with accounts | as W3, with the stand-in account service |
| **W10. Your data and help** | As W3, and the links from the site's pages into the guide | as W3; `guide-coverage` becomes a failing gate |
| **W11. Things that move** | Drawn animations, and recordings if question 4 allows | `guide-media`, `screen-reader`, `calm`, `typing-perf` if a typing page is touched |

W3 to W10 may be built side by side by agents from exact briefs, one topic each, since each topic is its own files; the session reviews every diff and every sentence against the source before it ships.

## 7a. Decisions, December 11, 2026

The owner approved the board as drawn on December 11, 2026, and chose an answer of up to five sentences for Ask the guide (question 8). The coordinating session, deciding for the owner, settled the rest on the recommendations of section 7:

| Question | Decision |
|---|---|
| 1. Addresses | `/guide/<article>/`, without the topic |
| 2. The whole guide on one page | Kept, at `/guide/all/` |
| 3. Where pictures are kept | In the repository |
| 4. Recordings | Steps and drawn animation first; video is decided at W11 |
| 5. Flow charts | The site's own drawer |
| 6. The specimen profile | Yes: made up, in one file |
| 7. Other themes | The light or the dark picture, in a frame |
| 8. How long an answer may be | Up to five sentences (the owner) |
| 9. Offline | The articles a person opened, plus the front page and A to Z |
| 10. Limits the service can change | Left out |
| 11. Short articles | Decided by the questions file |
| 12. Giving | Free says only what is true today |
| 13. W0 first | Yes: W0 is release 418 |
| 14. A group for the guide in search | A group of its own, Guide, after Pages (the coordinating session and the search session, December 11) |

W2 ships on today's search and takes the search plan's index when its release S1 lands, so neither waits on the other.

**The entry the search plan settled (its release S1, on `task/search`).** The file kept its name, `/data/search-pages.json`, written by `src/search-pages.njk`, of the shape `{ pages, synonyms }`, and is held under 40 KB compressed (20.8 KB at S1). An article is one more entry in that template's loop: `title`, `url`, `section` (the topic), `sub: "Guide"` (the panel groups by it), and `keywords` (the asked words, joined by spaces). The guide's headings, shaped the same way, go through `pageEntry()` and `makeIndex(entries, synonyms)` of `search-core.js` for the guide's own field; `index.query(q, top)` answers, and `index.fix(q)` sets a mistyped query right. This replaces the names section 2.7 guessed at.

Each release is built from origin/main on its own branch, `task/guide-w<N>`, and numbered 418 onward until the coordinating session renumbers at ship.

## 7b. Where the work stands

The owner paused the work on December 11, 2026, near the week's usage limit, and set it going again for December 12: "At 0400 12 Dec Berlin time execute and get live all remaining work." W3 onward are built in plan order, one release to a branch (`task/guide-w<N>`), numbered from 437 until renumbered at ship.

| Release | State | Where |
|---|---|---|
| W0, the corrections | Live, as release 412 | main |
| W1, pictures in the guide | Live, as release 415 | main |
| W2a, a page for each part | Live, as release 416 | main |
| W2b, the front page, with Read the guide in the question mark's box | Live, as release 425 | main |
| W3, Start here, Typing tests, Rules and modifiers (43 articles) | Shipped on the train of December 12 | main |
| The index in parts | Shipped on the same train | main |
| Common questions answered in the help sheet (nine) | Shipped on the same train | main |
| W4, More ways to practice, Lessons drills and challenges, Games (54 articles) | Built, gated and accepted on December 13; ships after the next train | `task/guide-w4` |
| W5, Library and reading (31) | Built, gated and accepted on December 13 | `task/guide-w5` |
| Answers in Ask the guide fold away | Built, gated and reported on December 13 | `task/guide-answers-fold` |
| W6, Progress and rewards (35), with the index's terms in 16 files | Built, gated and reported on December 13; the account service ships first | `task/guide-w6` |
| W7, Stats (28) | Built; stopped during the last rerun of its gates (see below) | `task/guide-w7` |
| W8, Settings (29) | Written, corrected against the code, not built | `task/guide-w8` |
| W9, Compete and people (39) | Written, not yet read against the code a second time, not built | `task/guide-w9` |
| W10, Your data and help (30) | Written, corrected against the code, not built | `task/guide-w10` |
| W11, things that move | Not started | |

Each branch from W5 on holds the one before it, so W10's tree is the whole guide. Each was merged forward on December 13 onto the release train of December 12, and the train's changes (the Shop, Trades, Your items and Your room by their new names, the room as a picture, GuerillaTown closed, Your texts as a list with its own page for adding) were carried into the articles. The article on GuerillaTown was removed with the town.

**How a release is built.** Merge the branch before it; a helper reads every article against the code and corrects it; build both builds; take the pictures (`scripts/guide-shots.mjs`; a picture over the size limit takes a smaller `scale` in the registry); build again; run the guide's gates and every gate that pins a sentence of the topic, in both builds; calm, with the whole guide and A to Z raised to their measured values under the coordinating session's standing approval of December 13 and any other page asked first; What's new and the private note; push; report.

**The index in parts.** Ask the guide's index outgrew its ceiling at W3 (1,321 KB of 1.3 MB). Since that release the build writes `index.json` without the passages' texts and puts the texts in files of 100 passages beside it; the account service ranks on the index and reads only the files that hold the passages it chose. With W4 the index is 639 KB (ceiling 700 KB) and the 18 files of texts 834 KB, the largest 69 KB. The terms table goes into parts too, as its own release, when `index.json` passes 1 MB or at W10, whichever comes first (the coordinating session, December 13).

**Where the work stopped, December 13, 2026.** The owner was near the week's usage limit, and the coordinating session said to stop after W7 was pushed. W7 is on `task/guide-w7` at "wip: W7, the gates' findings corrected". Its first whole run (83 gates without accounts, 85 with) found these faults, all corrected in that commit: an information sheet's opening of five sentences (This month), the old `achievements` id that Stats asks the guide for, a Settings address with the wrong group, the heatmap address `check-content-style` pins, the sentence `check-achievements` pins, four articles missing from the kept ids, crowded links in the Stats article's table, ten questions the search missed, and a fixed question in `check-guide`. Both builds were then rebuilt, and the rerun was stopped part way: without accounts, content-style, achievements, anchors, reading-schedules, info-sheets, depot, guide-coverage, typing-golf, voice, ciphers, no-cut and search passed, and guide-media had not finished; with accounts, nothing was rerun.

To finish W7: build both builds, rerun with accounts the gates named above and guide, guide-questions, guide-media and overlay-panels, then calm. Calm will ask for `/guide/all/` and `/guide/a-z/` alone (the standing approval covers both; before the table fix, A to Z measured 14.4 screens on a phone without accounts and 15 with, and 12.2 and 12.7 at 1440; the whole guide's words of interface were 495 and 527). Then public-clean and site-hygiene in both builds, the measures in CHANGELOG.md, one commit that names the approval, and the report. Not W7's, and seen on every release: `service` with accounts (main's own header markup fails the gate's pattern), `reading-schedules` with accounts (passes one time in two), the Stats button in `info-sheets` without accounts, and `changelog` on the old base.

W8 to W10 are as the table says. Before each is built, merge the one before it, and expect the same kinds of fault: ids an information button needs, addresses a gate pins, questions that need a phrase.

**Still owed at W10.** `check-guide-coverage` is report-only until every thing it lists is claimed: five endless modes need their links in Endless runs, What's new needs an article or a claim, and the owner-only setting `push-owner` needs the gate to skip it.

**W2 was split in two**, with the coordinating session's agreement. W2a is additive: each of the guide's 50 parts has a page at `/guide/<article>/` (48 without accounts), in 12 topics, with breadcrumbs, `/guide/topics/`, a page for each topic and `/guide/a-z/`; `/guide/` keeps every word and id and gains one row, Topics. The articles are today's parts, not yet the 283 of the appendix: a part becomes several articles when its topic is rewritten (W3 to W10).

**W2b is built** as the seven steps below describe, and waits for the coordinating session's whole release check. Each gate line that names the guide, and what was done with it, is listed in `notes/guide-wiki-w2b-gates.md`. Three gates failed on W2b for reasons older than it, each checked: `ciphers`, `songs` and `support` fail on the tree from before this work, and `quizzes` fails on a check of a file W2b does not touch.

**What W2b had to do**, in the order that keeps each step small:

1. Move the whole guide to `/guide/all/` and make `/guide/` the front page (search, the tour, the topics, A to Z).
2. Forward old addresses: `src/_data/guideWiki.js` already works out `idMap`, every heading id of the old page and the address it now has.
3. Change `check-anchors` in the same commit, so every kept id must be on its article.
4. Point the site's links (about 144), the information sheets (`scripts/lib/guide-sheets.mjs`, `eleventy.after` in `eleventy.config.js`) and the contact page's list (`src/_data/faqIndex.js`) at articles.
5. Let Ask the guide read articles: `ALLOWED_PAGES` in `src/assets/js/help/terms.js` becomes the article addresses, and `/guide/all/` stays out so nothing is indexed twice.
6. Repoint the gates that open `/guide/` for its text (about 53) at `/guide/all/`, through one helper.
7. calm: `/guide/all/` takes the old page's ceilings and `grows`; `/guide/` gets new, lower ones.

The coordinating session will run the whole release check for W2b itself.

**Smaller things left open**

- Settings' pictures: the gates' browser lays Settings out as one page, so `scripts/lib/guide/capture.mjs` must open Settings a visitor's way before it is photographed.
- Two sentences of section 1.4 were left for a look at the page: the count of places in a quarters room, and About's sentence on themes still being fixed.
- `src/_data/faqIndex.js` does not read `{% if site.accounts.enabled -%}` (with the trailing dash) as a build condition, so the contact page may offer a section the build does not show. Found while building W2a and not changed.
- The search plan's second release adds the Guide group to the panel; the articles' entries already carry `sub: "Guide"`.
- The two new gates of section 4 (`guide-coverage`, `guide-questions`) are not built; they come with W3.

## 7. Open questions, each with a recommendation

1. **Addresses.** `/guide/<article>/`, with the topic left out of the address, or `/guide/<topic>/<article>/`? **Recommended: without the topic.** An article can then change topic without changing address, and an address is a promise the anchors gate keeps for good.
2. **The whole guide on one page.** Keep it at `/guide/all/`? **Recommended: yes.** It prints, it lets a person find a word across everything, it keeps old addresses alive with scripts off, and it gives 53 gates one page to read.
3. **Where pictures are kept.** In the repository, about 35 to 40 MB over the whole guide, or outside it? **Recommended: in the repository.** The site's build has no browser, so pictures cannot be made at deploy; in the repository they are reviewed in the same diff as the words. The fingerprint gate keeps retakes to the pictures that changed.
4. **Recordings.** Allow short video, which needs an encoder added to the tools, or stay with steps and drawn animation? **Recommended: steps and drawn animation first, and decide on video at W11**, once it is clear which subjects still need it. A guess is fewer than a dozen, all games.
5. **Flow charts.** The site's own small drawer, or a diagram library? **Recommended: the site's own.** The charts are small, the page stays free of script, the ink follows every theme, and nothing is added to what the site serves.
6. **The specimen profile.** May the guide's pictures show a made-up person's stats, coins and quarters? **Recommended: yes**, kept in one file, with a generated codename, and never a real person's data. Without it, half the pictures show empty pages.
7. **Other themes.** A person on one of the 188 other themes sees the light or the dark picture, in a frame. **Recommended: accept this.** A picture for each theme would be 95 times the files.
8. **How long an answer may be.** Ask the guide answers in at most three sentences. A how-to often needs four or five steps. **Recommended: allow five sentences**, and keep the links to the articles as the fuller answer. This changes what an answer costs a little, so it is the owner's to decide.
9. **Offline.** Store every article on the first visit, or only the ones a person has opened? **Recommended: the ones opened, plus the front page and A to Z**, as the site treats its other pages; pictures only when seen.
10. **Limits that the service can change.** The daily limits of Ask the guide, the founder's chat and the contact form are settings of the account service, so the built site cannot compute them. **Recommended: leave the numbers out**, by the rule that a count is computed or left out, and say what happens at the limit.
11. **Short articles.** The map has articles that will be a paragraph, such as Pi Day or Selling back. **Recommended: keep them when they answer a question a person asks by that name, and fold them into their neighbor otherwise**; the questions file decides, not a word count.
12. **Giving.** The gift link is off until the campaign. **Recommended: the article Free says only what is true today**, behind the same gate as the gift lines, and gains its part when the campaign turns on.
13. **W0 before the board.** The untrue sentences of section 1.4 could ship now, apart from the wiki. **Recommended: yes**, since the rule they break never bends.
14. **A group for the guide in search.** Should the guide's articles be a group of their own in the search panel, or rows under Pages? **Recommended: a group of their own, shown after Pages**, so a person can tell the page that does a thing from the article that explains it. This is the search plan's decision, and has been put to that session.

## 8. Appendix: the article map

Twelve topics, 283 articles. (a) marks what only the build with accounts shows. A title may change in the writing; an address, once shipped, may not.

**Start here.** First steps: Quick start; Take the tour; Where to start; Posture and the keyboard; Accuracy before speed. About the site: Who it is for; Why it exists; Free; Words the site uses.

**Typing tests.** Kinds of test: Tests and practice; Time test; Words test; Quote test; Zen; Tape. Around a test: The test bar and Options; Punctuation and numbers; Word lists; Pinned and recent setups; Restart keys. After a test: The results card; Personal bests; Practice my mistakes; Supply drops; Sharing a run; Link previews.

**Rules and modifiers.** Rules: Rule levels; Assists; Difficulty and minimums; Mistakes; Runs that set no best. Modifiers: Modifiers; Word modifiers; View modifiers; Motion modifiers; Listening modifiers; Layout modifiers.

**More ways to practice.** Guided: Adaptive practice; Letter practice; Dictation; 911 dispatcher; Endurance; Stamina training. Words and sayings: Dialogue; Dictionary; Proverbs; Riddles; Fill in the blank; Morse code. Numbers: Numbers and dates; Mental math; Number pad. Quizzes: Capitals; Element symbols; Spelling bee; Word chain; Word ladder. Endless runs: Endless runs; Endless rules; Pi and the other constants; Pi Day; Endless boards (a). Texts by kind: Correspondence; Myths; Recipes; Encyclopedia mode; Every mode.

**Lessons, drills, and challenges.** Lessons: Lessons; Course stages; Passing a lesson; Training; The hand guide; Your own lessons. Drills: Drills; Drills made from your typing; Drills by language. Challenges: Challenges; Challenge ladders; Today's and this week's challenge; The month and the year.

**Games.** The games: Games; Catch the Word; Typing Race; Boss Battle; Punctuation Storm; Star Shooter; Typing Golf; Skyline Guard; Ciphers. Around the games: Why games; Game bests; Game boards (a).

**Library and reading.** Long texts: Books; Short stories; Speeches; Plays; Wikipedia; The 1911 encyclopedia. Short texts: Quotes; Idioms; Parables; Poems; Songs; Rhymes and tongue twisters; Self-talk; Facts; First lines and last lines. Finding a text: Today's picks; Shelves; Authors and sources; Similar books and recommendations; How long a text takes; The site's book (a). Reading: The reader; Zen reading; Highlights and notes; Read on the practice page; Restart and skip in a long text. Your own: Your texts; Files you can bring in; Your word lists; Tags, pins, and favorites; Collections; Completion and reset.

**Progress and rewards.** Levels and ranks: XP and levels; Ranks; Service; The service book; Streaks; Daily goal. Missions: Missions; Campaigns and operations; The season mission; The mission log. Coins and gear: GuerillaCoin; The pay book; Supply Depot; Selling back; Country flags; Your cache; Kits; Gear you earn; Trading Post (a). Your picture: Your picture; Characters and faces. Quarters: Your quarters; Building the next step; Arranging a room; Kinds and styles; Pets; Art; GuerillaTown. Keyboards: Keyboards you own; The workbench; Keyboard lights. Achievements: Achievements; Achievement families; Ribbons and medals; Achievements together (a); Season honors (a).

**Stats.** The page: Stats; Time ranges; Printing your stats; Share my progress (a). Speed and accuracy: Speed trend; Progress over time; Accuracy; Errors; Keys you mix up. Keys: Keyboard heatmap; Slowest keys; Fingers; Slowest letter pairs; Missed words. Runs: Personal bests in Stats; Run detail; History; Totals; Daily activity. Reports: Habits; By kind of typing; By work; Library report; Lesson trends; Training report; Endurance report; Games report; People like you (a).

**Settings.** Using Settings: Settings; Find a setting; Changed settings and Reset; A link to any setting. The groups: Account settings (a); Profile and data; Typing test settings; While you type; Text and cursor; After a run; Look; Reading settings; Sound; Keyboard settings; Accessibility settings; Privacy settings. Look and sound: Themes; A theme of your own; Background pictures; Typing fonts; Cursor styles; Key sounds; Background sound. Keyboard: Keyboard layouts; Emulate a layout; The on-screen keyboard; A physical keyboard on a phone or tablet. The results card: Results card layout; Auto-advance.

**Compete and people (a).** Your account: Accounts; Signing in; Passkeys; Your codename; Sync between devices; Signing out and deleting an account. Your public page: Your public page; What others can see; Notifications; The inbox. Boards: Leaderboards; Ranked runs; How ranking works; Rating; Weekly leagues; Weekly hour; Most improved; Time typed and skill; Everyone's totals; Teams. Duels: Duels; Open duels; Handicap duels; Best of three; A run to beat. Friends: Friends; Finding people; Invite links; What friends did; Study partners and rivals; Books together. Groups: Camps; Camp races, brackets, and relays; A shared boss; Classes; Families.

**Your data and help.** Your data: Profiles; Backups; What a profile holds; Delete everything; Privacy; What is kept in this browser. Devices: Phones and tablets; Offline and installing; Fullscreen; Accessibility; Reduced motion; High contrast. Finding things: Search; The command line; Keyboard shortcuts; Reader keys. Help: Contact and suggestions; The feedback board; Ask the guide (a); Talk with the founder (a); Messages; Troubleshooting; Questions and answers. When something is wrong: The practice text is blurry; Paste is blocked; A run was flagged; The heatmap shows the wrong keys; My data disappeared; The site will not load; No room left in this browser.
