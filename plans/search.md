# Search

The owner asked on December 11, 2026, with a phone screenshot of the search panel as it opens today (a field, Close, and an empty screen under them): "When someone clicks into our search button they should be presented smart options: make it world class/best in class." This is the plan. The owner approved the board on December 11, 2026; the decisions are in section 8, and the releases in section 7 are built in order on `task/search`. The design board is `notes/boards/search.html`, published privately at https://claude.ai/artifact/Sm3J7ZLNPCSsc31RvZoeTi; its screenshots are in `notes/boards/search-shots/`, and the prototype that drew them, from the built site's own data, is `notes/boards/search-proto/`.

It builds on what is there: the dialog and the search page (plans/navigation.md, section 12), the command line inside search (plans/options.md, section 8), the header's Search button (release 371) and the quiet standard (plans/quiet.md). Where the plan changes an earlier decision, it says so.

## 1. What is there today

Main at release 407 (`0ad8e37b`), built both ways and opened at 390 by 844 and 1440 by 900.

### What is sound

- **The dialog.** A native modal dialog, a combobox over a listbox: focus stays in the field, Up and Down move `aria-activedescendant`, Enter opens, Escape closes, focus returns to what opened it. No key is lost on a slow machine (`check-search`, J).
- **What is found.** Every page the menus name, every setting and its values, a few actions, about 13,000 texts, and the 1911 encyclopedia's titles.
- **The command line.** A setting's name or value offers to change it there ("Theme: Nord"), with Undo.

### What is wrong

| # | Problem | Measured |
|---|---|---|
| 1 | The panel opens empty. On a phone it is a field, Close, and a blank screen. | 0 rows. The owner's screenshot. |
| 2 | Opening search downloads the whole library's text, on a phone too, and a hover over the button starts it. | 17 files, 4.6 MB, 1.39 MB compressed. The quotes alone are 766 KB compressed. |
| 3 | Results are one flat list of twelve, with no kinds. A page, a setting and a quote sit side by side, told apart only by the small line under each. | |
| 4 | A swapped or wrong letter finds nothing. Letters in order still match ("chrstmas"), but "chirstmas" and "setings" do not. | 0 results for each. |
| 5 | A plural or another word for the same thing often finds nothing, or the wrong thing: "poems" does not find Poetry first, "caret" does not find the cursor settings, "dark mode" depends on a setting's hidden words. | |
| 6 | A single lesson or drill cannot be found; only the Lessons and Drills pages can. A word of the dictionary cannot be found. | 501 lessons, 250 drills and 30,780 entries are out of reach. |
| 7 | With no results the panel says "Try another word." and offers nothing. | |
| 8 | The pages search knows are written by hand in `search.js` (93 entries) beside the generated ones, so the list drifts. | |

## 2. The proposal

One panel in three states. It is the same dialog, the same field and the same Close; what is new is under the field.

### Before typing

Up to four short groups, each a name and a few rows. A row is an icon, a title and, where it helps, one line under it.

1. **Continue**, only when this browser holds something to continue. Up to three rows, each left out when it does not apply:
   - the text you last stopped in (a book, a story, a poem), by its title, with "Continue" and its author under it. It opens at the spot.
   - **Next lesson**, with the lesson's name under it, once a lesson is passed.
   - **Today's mission**, with the mission's own sentence under it, until it is done.
2. **Start.** **Start typing**, with your test under it ("60 seconds"), and **Today's quote**. A visitor with no lesson passed also sees **First lesson**.
3. **Recent**, only when there is one: the last three results you opened from search, and **Clear recent searches** as the group's last row.
4. **Places.** Today, Stats, Settings, Guide: what the phone's bar does not hold.

A new visitor sees Start and Places, seven rows. A returning visitor sees at most fifteen. On a phone the groups are one column, in that order, so what is yours comes first. From 768 px they are two columns, Continue and Start on the left, Recent and Places on the right, and the whole panel shows without scrolling.

**Nothing personal leaves the device, and nothing is counted.** Continue and Start are read from the profile this browser already holds. Recent is kept in this browser alone, outside the profile, so it is never synced to an account and never sent anywhere. No query and no choice is reported to the visit counter.

**Recent can be turned off** (CLAUDE.md: every feature starts on and can be turned off): a switch, **Recent searches**, in Settings beside the command line's setting. Turning it off clears the list. The privacy page gains one sentence saying what is kept and how to clear it.

### While typing

- **Grouped by kind**, each group a name and up to three rows, twelve rows in all: **Actions** (what Enter does at once: "Start a 60-second test", "Theme: Dark"), **Settings** (a row opens Settings at that very setting), **Pages**, **Lessons** (lessons and drills), **Library** (books, authors, stories, poems, quotes and the rest, each saying its kind), **Games** and **Dictionary**. The group holding the best match comes first, and the best match is highlighted, so Enter always takes the top row.
- **The matched words are set heavier** in each title. Weight, not color.
- **Forgiving.** A word is matched whole, by its start, or as a plural of the other ("poems" finds Poetry; "quotes" finds Quote mode). Other words for the same thing come from one small table (section 4): "dark mode", "caret", "dashboard", "log in". Only when nothing matches as typed is a word set right against the words the site holds ("chirstmas carol" finds *A Christmas Carol*), and one quiet line says so: Results for "christmas carol".
- **Actions as results.** A number offers its test ("60" gives "Start a 60-second test"). The command line's actions stay as they are, under Actions.
- **The dictionary.** One word of three letters or more is looked up, and its entry is a row with its definition. A press opens the dictionary at that word.
- **See all results** stays at the foot and carries the query to the search page.

### No results

One sentence, then offers as rows, so the arrow keys reach them:

> Nothing matches "zzyzx".

- **Terrain**, "Every page".
- **Ask the guide**, about the words typed, in the build with accounts only. The words are sent only if the person presses it.
- **Contact**, "Say what is missing".

Because a mistyped word is set right first, this state should be rare.

### Keys and screen readers

- The combobox stays: `role="combobox"` on the field, `aria-controls`, `aria-expanded`, `aria-activedescendant`. Each group is `role="group"` named by its title, inside the one listbox, so a screen reader says "Settings, group" on entering it.
- Up and Down move through every row in reading order, across groups and columns. Home and End go to the first and last row. Left and Right move between the two columns before typing, only when the field is empty, so they still move the text cursor while typing. Enter opens the highlighted row. Shift and Enter opens the search page. Escape closes.
- Before typing no row is highlighted, so Enter in an empty field does nothing by accident; Down goes to the first row.
- The status line says, once typing pauses: the count of results, "Results for christmas carol" when a word was set right, or "No results".
- **Clear recent searches** is a row, so it needs no second Tab stop and no small button.
- Forced colors: the highlighted row keeps its outline. Hand tests to add to `notes/screen-reader-hand-tests.md`: VoiceOver on a phone (open, read the groups, pick a recent result, clear), NVDA on a computer (open, arrows across groups, a setting, a set-right word).

## 3. How it meets the standard

- **plans/quiet.md.** Few words: the empty panel is four group names and row titles, with no sentence of explanation. Every row is at least 44 px tall, 48 px on a phone. One row component, the result row, used in all three states. The panel is one level deep and opens nothing over itself.
- **One line.** Measured by the prototype on every screenshot, at 390 and 1440, both themes, both builds: every group name, every title the site writes, Close and See all results sit on one line. The only text that wraps is a name (a long book title) or a mission's sentence, which wrap whole and are never cut.
- **plans/icons.md.** Lucide only, from the icons the site already ships: `book-open`, `graduation-cap`, `target`, `play`, `quote`, `clock`, `trash-2`, `sparkles`, `chart-column`, `settings`, `compass`, `sliders-horizontal`, `gamepad-2`, `sun-moon`, `map-pin`, `message-square`.
- **plans/copy.md.** No count is shown. Every string is true in both builds: Ask the guide, Sign in and the pages of Compete are written only by the build with accounts. One word for one thing: the table of other words (section 4) sends "caret", "custom text", "dashboard" and "session" to the site's own words and never shows them.
- **What it overturns.** "Search lists nothing until something is typed" (the owner's answer of November 14, 2026, plans/quiet.md, section 7) and `check-search`, C ("until something is typed the dialog is the field and its Close button, nothing else"). The owner's request of December 11 replaces both for the dialog. The gate's assertion changes in the same commit.
- **Calm.** The search panel's ceilings (`open-search`) rise for words and for controls in the first screen, by exactly what the empty panel adds. A ceiling rises only with the owner's word, so the raise is asked for at the build (question 6).

## 4. Matching

The board's matcher (`notes/boards/search-proto/match.js`) is written out and measured; the build takes its rules into `search-core.js`.

- **Fold**, as now: lower case, literature's characters read as their plain keys.
- **Every word must match** an entry: a title word whole (best), as a plural of it, by its start for the word still being typed, or inside it; then the entry's search words; then its section.
- **Other words for the same thing**: `src/_data/searchSynonyms.js`, a short table of pairs, each a word people type and the site's word for it. It starts with 52 pairs (the board's `synonyms.json`), and the forbidden words of plans/copy.md's glossary are its first entries. A pair that names an accounts-only thing is written only in that build.
- **Set right**: only when nothing matches as typed. A word of four to seven letters may differ by one letter added, dropped, changed or swapped with its neighbor; a longer word by two. The nearest word wins, and among equals the commoner.
- **Order**: by score, then by the kind's fixed order, so equal results never trade places between keys.

Measured on the prototype, a phone's size with the processor slowed four times, the worst key of each word: "christmas carol" 16 ms, "dark mode" 9 ms, "numpad" 8 ms, "zzyzx" 18 ms, and "chirstmas", which is set right, 45 ms.

## 5. Speed: what loads, and when

Today opening search fetches 1.39 MB compressed. The proposal fetches in three steps, each only when it is needed.

| When | What | Size |
|---|---|---|
| The panel opens | Nothing. The empty panel is drawn from the profile already in memory and a list in the script. The next lesson's name comes with the first file below. | 0 |
| The panel opens (asked for at a touch of, or a hover over, the Search button) | **The site index**, `/data/search-pages.json`, the file search already had, now holding every page, lesson, drill, challenge ladder, game, word list and layout. The settings and actions come with the command line's own file, as before. | Measured at the build (section 10) |
| The first key | **The titles**: every author, book, story, speech, poem, song, rhyme, fable and idiom by title and author, no text. In the worker, as now. | 6,678 entries, 128 KB with gzip, 106 KB with brotli |
| Three letters, after a pause of 300 ms, or the search page | **The texts**: the quotes, the words of poems and fables, the facts, the encyclopedia's titles. In the worker, as now. Not fetched when the browser asks to save data; then one row, **Search inside the texts**, fetches them. | 1.2 MB with gzip, as today |
| One word of three letters or more | **The dictionary**: its letter's list of pages, then the one page that would hold it. | Under 1 KB, then about 8 KB |

- **Built at build time from the site's own data.** `src/search-pages.njk` writes the site index from `navigation.js`, `games.js`, `wordlists.js`, `layouts.js`, the lessons and drills, and the settings rows the build already reads for the command line (`scripts/lib/command-index.mjs`). The 93 hand-written pages in `search.js` move into data, so nothing is listed by hand in a script (problem 8). The titles file, `/data/search-titles.json`, is written at the end of the build from the built library files by the same function that makes the texts' entries (`textEntries` in `search-core.js`), so the two cannot drift.
- The site index is stored by the service worker with the pages, so search works offline for everything but the texts.
- The command line's module (14 KB compressed) and its file of settings still arrive when the panel opens, as before.
- Results never move what is above them: a group that arrives late (Library, Dictionary) is added below the groups already shown unless the field has changed.

## 6. The gates

`check-search` is the gate; it gains sections and changes one. `check-command-line` keeps its assertions. No new gate is needed.

- **C changes:** before typing, the panel shows Start and Places for a new visitor; with a stored spot, a passed lesson and an open mission it shows Continue; nothing else. No border, ring or key cap, as now.
- **K. The empty panel.** Each Continue row opens what it names; a done mission and a finished course leave no row; Recent lists what was opened, newest first, at most three; Clear empties it; the switch in Settings turns it off and clears it; Recent is not in the profile and is in no request.
- **L. Groups.** Each group is a `role="group"` named by its title; at most three rows a group and twelve in all; the first row is highlighted; Home, End, and Left and Right before typing.
- **M. Forgiving.** A table of queries and the result each must put first: plurals, the other words, swapped and missing letters, and words that must not be set right because they match as typed.
- **N. What loads.** Opening the panel fetches the site index and nothing of the texts; the first key fetches the titles; the texts wait for three letters; with data saving on they wait for the row. The site index is under 40 KB compressed.
- **O. One line.** At 390 and 1440, every group name and every title the site writes is on one line, and no text is cut.
- **In both builds:** Ask the guide and Sign in appear only with accounts.
- Also run: `calm` (the panel's ceilings), `screen-reader`, `voice`, `changelog`, `public-clean`, `no-cut`, `settings-extras` and `anchors` (the new switch), `offline` (the stored index), `typing-perf` (search opens over the typing page).

## 7. Releases, in order

Each is a branch from main, `task/search`, with its What's new entry and CHANGELOG entry; the coordinating session gives the release numbers.

1. **S1. The index and the matching.** The site index and the titles file, written at build time; the three steps of loading; plurals, other words and setting right; lessons, drills and the dictionary found. The panel still lists as it does now. A visitor notices: search opens faster on a phone and forgives typing.
2. **S2. The panel.** Before typing, grouped results, the no-results offers, Recent with its switch and the privacy page's sentence, the keys, and the calm ceilings. A visitor notices: the panel is never empty.
3. **S3. The search page.** `/search/` takes the same groups, the same empty state in place of its Quick links, and the same no-results offers, so the dialog and the page are one design.

S1 can ship alone and makes S2 small. If the owner would rather see the panel first, S2 can ship before S1 on today's matching; the empty panel needs none of S1.

## 8. The decisions (December 11, 2026)

The owner approved the board on December 11, 2026 and chose two answers; the coordinating session decided the rest for the owner the same day, each as recommended.

1. **Recent holds results opened,** not words typed (the owner). One press goes straight there, and only titles of the site's own places are stored.
2. **Start** is Start typing (your own test) and Today's quote, with First lesson for a visitor who has passed none.
3. **Today's mission is in Continue,** in both builds, until it is done.
4. **The group with the best match comes first** while typing.
5. **The texts wait for three letters** (the owner).
6. **The panel's calm ceilings rise** by exactly what is measured at the build, each named in the commit.
7. **The command line's "menus" choice stays,** as a fifth group, Settings, after Places.
8. **Challenges are found by ladder,** not by rung.

The owner's further answers, the same day ("Go with all your recommendations"):

9. **The switch** is **Recent searches**, in Settings beside Command line list. Turning it off clears the list.
10. **The privacy page** gains: "Search keeps the last three results you opened, in this browser only. Clear them from the search panel, or turn Recent searches off in Settings."
11. **The search page loses its Quick links** in S3 and opens on the panel's own groups. This replaces the Quick links of November 23, 2026 (plans/guerrilla-theme.md, item 17).
12. **Today's mission opens where its first unfinished task is done,** not the Missions page.
13. **In the Library a word does not match inside another word:** "lucid" does not find *Pellucidar*. Pages and settings keep the match ("lead" finds Leaderboards).
14. **The 52 other words ship as they are,** and the list grows as misses are reported.
15. **Ask the guide stays** as an offer when nothing matches, in the build with accounts; the words are sent only on the press.
16. **Each release goes to main separately, on the owner's word,** after its gates pass in both builds. The calm numbers are given before S2 is asked for.

**What this overturns.** "Search lists nothing until something is typed" (the owner's answer of November 14, 2026; plans/quiet.md, section 8, Other decisions) no longer holds for the search dialog or, from S3, the search page: by the owner's approval of December 11, 2026 the panel opens on Continue, Start, Recent and Places. `check-search`, C, which held the old rule, is restated in the commit that builds the panel (S2).

## 9. Not in this plan

Search on the account service, searching other people, and anything that sends what a person types off the device. Voice search. A change to the header's Search button or to "/" and Ctrl or Cmd and K, which shipped with the menus (releases 371, 400 and 407).

## 10. As built

Filled in as each release is ready: what was measured, and what differs from the proposal.

### S1 (release 410), December 11, 2026

- `/data/search-pages.json`: 1,214 entries without accounts, 20.8 KB with gzip in the accounts build. It holds 84 hand-written pages (the plan said 93), 501 lessons, 250 drills and 165 challenge ladders, each ladder opening at its row on the challenges page.
- `/data/search-titles.json`: 6,929 rows of 12 kinds, 151 KB with gzip. Larger than the board's 128 KB, because letters, myths and tongue twisters are in it too. The gate holds it under 160 KB. On December 26, 2026, with 2,107 books, it had reached 160.9 KB, and an address that the title makes was left out of it: 7,490 rows are now 112 KB.
- A match of letters in order alone does not count as a match when deciding whether to set a word right; without that, "setings" matched 137 rows loosely and was never set right.
- The command line is asked each other word too, so "caret" lists the cursor settings.
- In the dialog a text ranks at 0.95 of its score, so a place of the site comes before a book of the same score.
- Known and left for S3: on the search page, Show all pressed before the texts arrive is undone when they arrive.
- Gates, both builds: search 120 and 121 passed; command-line 89; modifiers 147; layouts 131 in each. Its check of the menus' sections had failed with accounts since release 407, on main too, because it held a fixed list with Play in it; it now takes the sections from `src/_data/navigation.js` for the build that is served.

### S2 (release 413, placeholder number), December 11, 2026

- Gates, both builds: search 179 and 181 passed; command-line 89; settings-extras 93; anchors 16; voice 30; public-clean.
- **Calm, raised by exactly what was measured** (decision 6), the same in both builds unless said:
  - the search panel, as a new visitor opens it (Start and Places): words 4 to 21 at 390 and at 1440; controls in the first screen 2 to 9 at both; screens tall 0.1 to 0.6 at 1440, where the panel now has its height from the start.
  - Settings, Accessibility, for the switch Recent searches: words 93 to 95 at 390 and 150 to 152 at 1440 without accounts, 95 to 97 and 162 to 164 with. Its controls in the first screen at 1440 fell by one in each build.
- Today's mission shows in Continue only once the browser holds some history (a run, a spot or a passed lesson), so a new visitor's panel is Start and Places, as on the board.
- "Searching…" is said to screen readers and not shown: a line above the list moved the results.
- Home and End move through the results when the field is empty or an arrow key has moved the highlight; otherwise they move the text cursor.
- A long choice of a setting from the command line may wrap to a second line at 390 px; it is whole. Gate O leaves the Actions and Settings groups out for that reason.
- The titles are asked for when the panel opens only if the profile holds a spot to continue; otherwise at the first key, as in S1.

### S3 (release 414, placeholder number), December 11, 2026

- Gates, both builds: search 197 and 200 passed; command-line 89; layouts 132; settings-extras 93; modifiers 147; anchors, voice, public-clean; calm for the search page, the panel, privacy and Settings, Accessibility, with no ceiling raised.
- The commands are on the page, as groups Actions and Settings above the pages, without a change to the command line.
- The page is asked to draw as each of the pages, the commands, the titles and the texts arrives. It now draws only when what it would show differs. A group is drawn when it is near the screen, so for one frame after a redraw its rows were in the page and not in the text a gate reads as drawn; `check-layouts` reads the results' own text for that reason.
- So that each release passes alone, the branch `task/search-ordered` holds the same work with the layouts gate's restated check of "code" in a commit of its own right after S2. Its last commit has the same files as `task/search`.

