# Settings and Stats: sections and contents

The owner asked, on 7 November 2026, whether the settings page and the stats page, which are long and growing, need more sections, so that each part is easy to find and use, and for their contents lists to follow. This note is the evaluation, the decision and the plan. Branch `task/sections`, built on wave 7.

## How it was measured

- Wave 7 as merged locally (`task/wave7` at 567b824, which holds speed-units, look-extras, input-extras, entertrained-parity, xp-model, command-line, quiet-credits, covers and reader-paragraphs), built with `OG_SKIP=1` and accounts off.
- Playwright, at 390 x 844 (a phone, touch) and 1280 x 800 (a laptop). A "screen" is the window height left under the header and, on a phone, under the Sections bar that stays in view: 723 px on the phone and 743 px on the laptop.
- Settings with a new profile, every "More settings" fold closed. Stats with 240 runs seeded through the real profile API, as `check-contents` does. Those runs carry no per-key data, so the key and finger charts are drawn at their empty size; with real typing they are taller, which only makes the case below stronger.
- Scripts: `measure.mjs`, `groups.mjs` and `groups2.mjs` in the session's scratchpad (not in the repository).

## Settings

### What is there

Main (9c58f49) has 1,542 lines and 8 categories (9 with accounts). Wave 7 brings it to 1,680 lines; the categories stay the same and every one of them grows or holds.

| Category | Rows (main, in source) | Rows (wave 7, drawn) | of them folded | Groups with a heading | Phone, screens | Laptop, screens |
|---|---|---|---|---|---|---|
| Start here | | 6 links | | | 0.4 | 0.3 |
| Typing test | 26 | 53 | 16 | 4 of 6 | **7.6** | **6.3** |
| While you type | 17 | 20 | 2 | 2 of 3 | 3.6 | 3.1 |
| Look | 32 | 35 | 8 | 7 of 7 | **7.6** | **6.6** |
| Sound | 5 | 5 | 0 | 0 of 1 | 1.2 | 1.1 |
| Keyboard | 11 | 11 | 0 | 3 of 3 | 2.8 | 2.3 |
| After a run | 12 | 14 | 0 | 3 of 3 | 2.9 | 1.9 |
| Accessibility | 2 | 2 | 0 | 2 of 3 | 1.4 | 1.2 |
| Profile and data | 3 | 3 | 0 | 4 of 4 | 2.6 | 1.8 |
| Account (accounts on) | | | | | | |
| **The page** | | **143** | | **25 headings, 30 groups** | **31.6** | **25.7** |

("Rows in source" counts the 18 modifier switches as one, since one loop draws them.)

The contents list has one link per category, and nothing below that. A link lands on the category's top; the rest is scrolling. How far a reader scrolls after the link, on a phone, to reach each group:

| Group | Screens below its category's link |
|---|---|
| Look, Cursor | **6.5** |
| Typing test, Modifiers | **5.2** |
| Look, How the text looks | 5.0 |
| Typing test, Restart (quick restart) | 4.6 |
| Look, Text (the typing font) | 4.1 |
| Typing test, Assists | 3.8 |
| Look, Your own theme | 3.7 |
| While you type, Around the text | 3.0 |
| While you type, Pace cursor | 2.4 |
| Keyboard, This device | 2.3 |
| After a run, Result tags | 2.3 |

The laptop figures are about 15% smaller. From the top of the page, the cursor style is 18.7 screens down on a phone, the typing font 16.3 and the key sound 19.9.

### What works and what does not

- **One page works.** Search finds every setting on the page and through the command line in Search, Show only changed works across all of them, `/settings/#<id>` reaches any control, and the page opens the same way in the full-screen panel. The redesign of 1 November chose one long page with a jump list because typists compare settings across categories (notes/settings-redesign.md, section 1). None of that has changed.
- **Two categories have outgrown the list.** Typing test and Look are each 7.6 screens on a phone, three times the size of most others, and each holds six or seven groups that the contents list does not name. Nobody looking for the cursor would know it sits at the end of Look, 6.5 screens below the link.
- **Modifiers is not a test rule.** It is the largest group on the page (30 rows, 2.4 screens) and the one people who come from other typing sites look for by name. Inside Typing test it is the last thing, after the rules.
- **Look holds two subjects**: the colors and picture of the whole site (Theme, Background, Your own theme), and how the typing text and cursor are drawn (Preview, Text, How the text looks, Cursor). The preview belongs to the second.
- **Some groups have no heading**: Restart, Pace cursor, Shortcuts (and Word list and Sound, which open their category and need none). Pace cursor and Restart are 2.4 and 4.6 screens into their categories, with nothing to land on.
- Every other category is under 3 screens and reads well as it is.

### The choices

| Choice | For | Against | Verdict |
|---|---|---|---|
| Sub-pages or tabs (one category at a time) | Shorter pages | A setting is a click further away; Show only changed and find-in-page stop at the tab; every `/settings/#<id>` link and the panel need a tab chooser; reverses the owner's one-page decision | No |
| Fold each category (an accordion) | Short page | An extra click for every setting, common ones too; the page moves as folds open | No |
| **Nested contents**: each group with a heading gets a link under its category | Every group one tap from anywhere; nothing hidden; no new clicks; costs 30 links of static markup | A longer list: the sidebar scrolls within itself on a laptop, which the component already does | **Yes** |
| **Two more categories**: Modifiers, and Look split in two | The two longest categories come down to 5.2 and 4.0 screens; each category is one subject | Two more top-level entries; one guide sentence names the categories | **Yes** |

### The decision

One page, 10 categories (11 with accounts), and a contents list that names every group under its category:

| Category (id) | Groups (id) | Phone, screens (estimate) |
|---|---|---|
| Typing test (`typing-test`) | Word list (no heading), Mistakes (`test-behaviour`), Difficulty, Assists, **Restart** (heading added) | 5.2 |
| **Modifiers** (`modifiers`, the old group's id) | The words, The view, The layout (from `modifiers.groups`), and its Modifier choices fold | 2.6 |
| While you type (`while-you-type`) | Live numbers, **Pace cursor** (heading added), Around the text | 3.6 |
| Look (`look`) | Theme, Background, Your own theme | 4.0 |
| **Text and cursor** (`text-and-cursor`) | Preview, Text (`typing-text`), How the text looks (`text-look`), Cursor | 3.8 |
| Sound (`sound`) | one group, no heading | 1.2 |
| Keyboard (`keyboard`) | Layout, On-screen keyboard, This device | 2.8 |
| After a run (`after-a-run`) | Auto-advance, Numbers and charts, Result tags | 2.9 |
| Accessibility (`accessibility`) | Screen reader, **Shortcuts** (heading added), Easier to read | 1.5 |
| Profile and data (`profile-and-data`) | Profiles, Presets, Backup and transfer, Start over | 2.6 |
| Account (`account`, accounts on only) | | |

Why these names: "Look" stays the name of the site's colors and picture, so "Settings, Look, Theme" and "Settings, Look, Background" in the guide, the privacy page and the command line stay true. The new category says plainly what it holds.

After: the longest category is 5.2 screens instead of 7.6, and a group with a heading is never more than one tap away (on a phone, Sections and then the group), against up to 6.5 screens of scrolling now. The contents list grows from 8 links to 41: Start here, the 10 categories and 30 groups. Start here is listed too, so that every h2 of the page has a link.

**Every id stays.** Groups keep theirs; Modifiers' category takes the id its group had, so `/settings/#modifiers` (Quick settings, the test bar, the guide, gates) lands on it. `#look` stays on Look. Nothing needs mapping, and `settings-page.js` keeps a small map of old hashes to new ones only should a later change need it.

## Stats

### What is there

Main has 14 sections; wave 7 adds Level and XP, making 15, all at one level, one link each. 240 runs:

| Section | Phone, screens | Laptop, screens |
|---|---|---|
| Level and XP | 1.0 | 0.6 |
| Daily activity | 0.3 | 0.4 |
| Speed trend | 0.4 | 0.5 |
| Keyboard heatmap | 0.7 | 0.7 |
| Slowest keys | 0.3 | 0.6 |
| Keys at a glance | 0.3 | 0.3 |
| Per-finger errors | 0.4 | 0.6 |
| Character report | 0.3 | 0.2 |
| Lesson trends | 0.4 | 0.4 |
| Bigram chord | 1.2 | 1.3 |
| Missed words | 0.5 | 0.4 |
| **Achievements** | **30.6** | **11.8** |
| Personal bests | 0.5 | 0.4 |
| History | 4.2 | 3.6 |
| Recent runs | 0.9 | 0.9 |
| **The page** | **44.4** | **24.0** |

### What works and what does not

- **Achievements is 69% of the page on a phone** (22,201 of 32,262 px), a tile for every one of the 204 achievements, and it sits in the middle. Personal bests, History and Recent runs come after it, 38 to 43 screens down on a phone and 18.7 to 22.8 on a laptop.
- **The 15 links are in no order a reader can see.** Keys, characters, lessons, letter pairs and missed words alternate; Lesson trends, a chart over time, sits between the character table and the letter pairs.
- Each section is short, so the problem is the order and the grouping, not the sections themselves.

### The choices

| Choice | Verdict |
|---|---|
| Tabs or sub-pages | No: the printed report needs every section, `/stats/#<id>` links (search, achievements, the results card) would need a tab chooser, and every chart is already cheap once drawn. |
| Fold Achievements | Not here: the achievements plan (plans/achievements.md, phase 4) rebuilds that display as families with progress. Moving it last removes the harm now. |
| **Group the sections under six headings, and move Achievements last** | **Yes** |

### The decision

Six categories, each an h2 with its sections under it as h3, in the order a reader asks: how am I doing, over time, which keys, which letters and words, my runs and bests, and achievements.

| Category (id) | Sections (ids kept) |
|---|---|
| Level and XP (`level`) | stays as it is: one section, hidden until there is a run |
| **Progress** (`progress`) | Daily activity (`contribution`), Speed trend (`trend`), Lesson trends (`lesson-trends`) |
| **Keys and fingers** (`keys-and-fingers`) | Keyboard heatmap (`heatmap`), Slowest keys, Keys at a glance, Per-finger errors |
| **Letters and words** (`letters-and-words`) | Character report, Bigram chord (`bigram-chord-section`), Missed words (`missed-words-section`) |
| **Runs and bests** (`runs-and-bests`) | Personal bests, History (`history-section`), Recent runs |
| Achievements (`achievements`) | stays one section, now last |

Lesson trends joins Progress rather than standing alone: it is speed and accuracy over time, one panel per lesson, and a category of one section adds a link without adding a map.

After, on a phone: Personal bests moves from 38 screens down to about 7.8, History from 38.7 to about 8.4, and Recent runs from 43 to about 12.6; on a laptop from 18.7, 19.2 and 22.8 to about 7.2, 7.6 and 11.2. The contents list has 6 categories and 13 sections under them (19 links, from 15). The page is as long as before; the long part is now at the end.

**Every id stays.** Each section keeps its `<section class="stats-section" id>` and its heading's id; only its heading becomes an h3 inside a new category. `/stats/#achievements-grid`, `#mode-bests`, `#trend`, `#contribution`, `#heatmap`, `#bigram-chord`, `#missed-words-section` and the rest land where they did.

## How the contents list stays right

Today each page lists its sections by hand in `contents.items`, and `check-contents` catches a section left out. From this change the list is made from the page itself, at build time:

- A category or group that belongs in the list carries `data-contents` (1 for a category, 2 for a group) and an id; its first h2 or h3 is its label.
- An Eleventy transform fills `partials/contents.njk`'s list, nested, from those, and names the first category on the Sections button. It runs on the built HTML, so the Account category is listed exactly when the accounts build draws it, and there is no list to keep in step by hand.
- The list is in the page as built, as now, so nothing moves when the script arrives (CLS stays 0). It adds about 4 KB to Settings' 352 KB of HTML and no work on load.
- `contents.js` already works from whatever links are in the list: the deepest entry in view is marked (`aria-current`), its category is marked too, the Sections button names the category, and a link to a group moves focus to the group's heading.
- Settings' search and Show only changed already read each row's category and group from the page, and `scripts/lib/command-index.mjs` reads them from the built page for the command line, so both follow the new categories without a list of their own.

## Gates

- `check-contents` gains a section that reads the built pages in both builds: every h2 of the main column, and every group or section h3, has a contents link to its category or group, and every link points at an element that holds a heading with the same words. The browser half's A follows h2 and h3.
- `check-settings-page`, `check-overlay-panels`, `check-menu-coverage`, `check-command-line`, `check-quick-menu`, `check-stats-numbers` and `check-stats-history` change wherever they name a category or a heading level.
- `src/guide.md` names the categories in one sentence; it changes with the gate that pins it, if any.

## What was built

On `task/sections`, 7 November 2026, from wave 7; the visitor's view is in `CHANGELOG.md`.

- `lib/contents-list.js` (new) and the "contents-list" transform in `eleventy.config.js`, which runs before the quotes are curled, so a link's words match its heading's exactly. A mark with no id, or with no heading to name it, stops the build.
- `partials/contents.njk` leaves its list empty for the transform to fill. `contents.js` reads the nesting: the deepest entry in view is the one marked (still one `aria-current` at a time), its category is drawn in full ink, and the Sections button names the category. In `contents.css`, the parts are indented under their category, with a rule down the left, in smaller and lighter type. On a laptop they are 28 px tall; in the phone's sheet a category is 48 px and a part 44 px.
- `settings.njk`: Modifiers is its own category, with three groups drawn from `modifiers.groups` (`#modifiers-words`, `#modifiers-view` and `#modifiers-layout`). Each group has a fold holding the choices its own modifiers take, so the one "Modifier choices" fold became three. Look is split into Look and Text and cursor. Restart, Pace cursor and Shortcuts have headings. No setting's row, id or name changed.
- `stats.njk`: four new categories (`#progress`, `#keys-and-fingers`, `#letters-and-words`, `#runs-and-bests`), each a region named by its h2, with a line under it. Every report keeps its section id and heading id, and its h2 became an h3; the headings drawn inside the reports moved down a level with them (the day panel, the bests' kinds and "By quote"). Achievements is last.
- `src/guide.md` names the new categories and the parts of Stats. Code comments that said "Settings > Look > Cursor" now say "Text and cursor".

Measured on the built site, in the same way as above:

| | Before | After |
|---|---|---|
| Settings, longest category, phone | 7.6 screens (Typing test, Look) | 5.2 (Typing test) |
| Settings, links in the list | 8 | 41 (Start here, 10 categories, 30 groups) |
| Settings, the page, phone | 31.6 screens | 32.7 (the new headings and the three folds) |
| Stats, Personal bests / History / Recent runs, phone | 38.1 / 38.7 / 43.0 screens down | 7.5 / 8.0 / 12.2 |
| Same, laptop | 18.7 / 19.2 / 22.8 | 6.8 / 7.2 / 10.7 |
| Stats, links in the list | 15 | 19 (6 categories, 13 reports) |

Gates changed with it: `check-contents` (S and T new; A, C, F and G follow the nesting), `check-settings-page` A (the categories are the list's top level), `check-stats-numbers` and `check-stats-history` (the trend's and the bests' headings are h3), and `check-overlay-panels` L (Start here leads the list).

## Left for later

- Achievements as families with progress (plans/achievements.md, phase 4), which would also give its part of the list a link per family.
- "Bigram chord" is jargon (notes/stats-audit.md, section 2); Search already calls it "Letter pairs". A rename belongs to the copy plan's phase 3.
