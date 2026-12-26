# The quiet redesign

Written 13 November 2026. The owner has approved a redesign of the whole interface, because it has grown bloated and quality control has slipped. There are some 165 gates, each guarding one feature, and none of them guards the whole site for the size of what you press, the size of the text, the words and controls on a screen, or how deep a control sits. This plan records the owner's decisions, the standard every page must meet, the phases, and the gate (`npm run calm`) that holds each phase to it.

Other plans still hold where this one is silent: values belong to the [design system plan](design-system.md), icons to the [icon plan](icons.md), words to the [copy plan](copy.md), and the accessibility rules to the [accessibility plan](accessibility.md). Where this plan overturns a decision in the [navigation plan](navigation.md), that plan says so in its section 18.

## 1. The owner's decisions (13 November 2026)

1. **The guidelines.** The site follows the principles of the Human Interface Guidelines for layout, hierarchy, navigation, sheets, grouped lists, 44 px targets, type sizes, motion and accessibility. It keeps its own typefaces, its themes and its Lucide icons.
2. **Nothing is removed.** Each screen shows what most people need, and the rest sits one level down. Duplicates may be merged.
3. **A control shows its name and its value.** Where a name cannot carry the meaning, a group gets one short footnote. Fuller help lives in the guide and opens from an information button.
4. **How the work is done.** Agents build a phase in parallel, in local worktrees. Main gets one push per phase. The session branch is never pushed.
5. **The phone bar has five tabs:** Practice, Learn, Library, Compete and You (four with accounts off). The Menu button returns to the top right of the phone header.
6. **Every tab opens its own section page,** a short grouped list. No tab opens a sheet.

Decisions 5 and 6 overturn three earlier ones: the Compete tab of release 5 (a tab that opened a sheet), the Learn and Library sheets of 1 November, and the Menu tab of 31 October.

## 2. The four design boards

The owner answered four boards of choices on 13 November 2026. They are the owner's private boards, so the links below open only for the owner; the answers are recorded here in full.

- Navigation: https://claude.ai/artifact/VBfUBkNhc3J4zroBDMB9Tp
- Settings and typing: https://claude.ai/artifact/1zGrtqKmwsQYMZXVcDntVw
- Stats: https://claude.ai/artifact/WPXZduoXoxEsNP9WAP3bjB
- Profiles and boards: https://claude.ai/artifact/9fUBGjzZZUyfkyYCsrXv29

Each answer below is the board's question number and the letter chosen.

### Navigation

- **N1, B.** The main action on Practice and on Learn is a filled button above the list: Start typing, and Next lesson.
- **N2, A.** The Learn page lists five links: Next lesson, Lessons, Drills, Challenges and Games.
- **N3, B.** A row that opens a page shows a label and a chevron.
- **N4, A.** The phone menu holds only what the tabs do not, about ten rows: Search, Settings, Sound, Theme, Guide and the footer's links. Where the bar does not show (in landscape, and on short screens) it also lists the five sections.
- **N5, A.** On a phone, Sound and Theme are switches in the menu, one tap each, with a new switch that turns every sound on or off.
- **N6, B.** The desktop header's tools are Search and You only. Settings, Sound and Theme move into the You panel. This reverses the requests of 7 and 13 November. Since release 125 (the owner, 22 November 2026) Settings is an icon button again, just left of You from 768 px and just left of Menu on a phone, so the tools are Search, Settings and You; Sound and Theme stay in the You panel (plans/menus.md).
- **N7, A.** The five section pages live at `/menu/practice/`, `/menu/learn/`, `/menu/library/`, `/menu/compete/` (accounts on only) and `/menu/you/`. The Practice tab opens its section page; the mark and Start typing open the test. Sign in leaves the phone header and becomes the Account row on You. **Replaced on November 21, 2026 (release 106):** the owner chose not to keep this part of N7. Signed out, the header shows a labeled Sign in button at every width, and the Account row on You stays. **Since release 119** the fourth is `/menu/play/`, in both builds, and `/menu/compete/` redirects to it (plans/menus.md, answer 2).

### Settings and typing

- **S1, A.** Settings has ten groups. Modifiers opens from Typing test; Text and cursor joins While you type; Privacy joins Profile and data; Start here becomes the values shown on the group rows.
- **S2, A.** On a computer, Settings is a sidebar and a detail.
- **S3, A.** Quick settings goes. More keeps one Settings row, which opens Settings over the test.
- **S4, A.** The header's Sound and Theme are plain buttons, one press each. On a computer this is overtaken by N6, which moves them into the You panel.
- **S5, A.** The test bar is one line: the modes, the lengths and one Options button, which holds punctuation, numbers, the word list, the rules and the modifiers.
- **S6, A.** The modifiers picker shows six groups that open in place, names only, with the description on press or focus, and the chosen modifiers as chips that can be removed.
- **S7, A.** Test rules is five levels, as one choice, and Customize opens the rules in Settings, Typing test.
- **S8, A.** The results card shows three buttons (Next test, Repeat, Practice my mistakes) and More (Share, Details, Edit).
  - **A named exception (owner, December 20, 2026; plans/race-and-replay-polish.md, S4).** Previous text is a fourth button, quiet and after Next, shown only when this tab has a text to go back to. A first run, and every run with nothing to go back to, keeps the three.
- **S9, A.** Seven settings are renamed, and Search still finds each by its old name:

  | Old name | New name |
  |---|---|
  | Confidence mode | Backspace |
  | Lazy mode | Accents optional |
  | Strict space | Space inside a word is a mistake |
  | Hide UI, and Hide the mode bar (merged) | Test bar |
  | Blind mode | Hide mistakes while typing |
  | Indicate typos | Show a wrong key |
  | Quick end | End on the last letter |

**Open:** the board suggested that choosing Assisted in Test rules turn on Forgive errors the first time. That is not decided.

### Stats

- **T1, A.** The summary is "today and trend": a few headline figures, one speed chart, the keys to work on, then a grouped list of reports, each with a one-figure preview.
- **T2, A.** Activity on a phone is a month of days, each cell 44 px tall; tap a day for its runs.
- **T3, B.** Achievements are a page of their own: the three nearest goals first, with progress bars, then the groups, one row each.
- **T4, A.** An earned badge takes one medal color, the brass already in the palette.
- **T5, A.** Each report keeps its own time range.
- **T6, A.** On a computer the reports sit in a sidebar.
- **T7, A.** Level and XP is a section inside Progress.

### Profiles and boards

- **P1, A.** The public profile's header is centered: picture, handle and Follow, with the figures beneath.
- **P2, A.** Activity on a profile is the year as 52 weekly bars.
- **P3, A.** A visitor who is not signed in sees Follow, which opens Sign in.
- **P4, A.** Until pictures exist (release 38), a person's row shows a disc with the first letter of the handle.
- **P5, B.** The top three on a leaderboard are plain rows, with 1, 2 and 3 on medal colors.
- **P6, A.** Figures in lists are set in Inter with tabular figures.
- **P7, B.** Friends' activity and reactions wait for their planned releases (35 and 39).

With these: Friends and Account become pages of their own under You; editing your public page is one page of switches; and you can follow someone from a leaderboard row, from a profile and from a shared run, with an Add by handle field.

## 3. The standard

Every page, in both builds, at 390x844 (a phone) and at 1440x900 (a computer):

1. **No sideways scroll.**
2. **Targets.** Every control is at least 44 by 44 px. A link inside a sentence may be smaller, down to 24 by 24 px with clear space around it.
3. **Text.** No text under 12 px.
4. **Words.** A ceiling on the words of the interface on each page, lowered phase by phase.
5. **Controls.** A ceiling on the controls in the first screen, lowered phase by phase.
6. **Depth.** At most two levels from a page to any control, and no sheet opens another sheet.
7. **One setting, one home.** A setting is changed in one place.
8. **One component of each kind:** one list row, one switch, one sheet, one button of each weight.
9. **At most five tabs** in the bar.
10. **Menus in groups.** Since release 76 (plans/boards.md, M.1 and M.2, the owner's answers of 16 November 2026), every section's menu is titled groups of at most five rows, at most five groups, and every page has a row. This replaces the 8 rows a panel (14 in four groups) that the quiet redesign kept from plans/navigation.md, standard 2; `check-menu-coverage`, G, holds it. **Since release 119** (plans/menus.md, the owner's answers of 21 November 2026) a section is short lists one level deep: at most six groups, each with a title and a line saying what it holds, and at most six links in a group. From release 119 to release 124 a section's page listed its groups, and each group had a page of its own that listed its links; since release 125 (the owner, 22 November 2026, plans/menus.md) a section's page lists every link again, under its groups' titles, one to a full-width row with a chevron, as Settings looks.
11. **A menu lists every link.** A menu page (a section's page, every page under `/menu/`) lists every link of its section, two presses from the bar; it may scroll. From release 119 to release 124 a menu page had to fit one phone screen, 390 by 844 (the owner, 21 November 2026, plans/menus.md, answer 4); since release 125 the owner chose full-width rows and let Library and Play scroll a little on a phone (plans/menus.md, the owner's third answer), so a menu page's height is held by its ceiling like any page's. `check-calm`, F, measures every menu page at 390.
12. **Two presses.** Nothing in the navigation is more than two presses from the bar on a phone: a tab, then a link (Library, then Books). It was three, a tab, a group and a link, from release 119 to release 124; the owner went back to two on 22 November 2026 (plans/menus.md). `check-calm`, F, works it out from `src/_data/navigation.js`; `check-menu-coverage`, H, walks it on a phone.

## 4. The phases

- **Phase 0. Guardrails and splits.** Done: the calm gate (section 5), and the large files split so that agents can work on them side by side.
- **Phase 1. Design boards.** Done: the answers in section 2.
- **Phase 2. Foundation.** Done: the components, one source for every label, and the section pages.
- **Phase 3. Navigation.** Done 14 November: the bar of four or five tabs, the Menu button in the phone header, the section pages behind the tabs, Search and You as the header's tools. `MAX_BAR_TABS` is 5.
- **Phase 4. Settings, the typing page and their words.** Done 14 November.
- **Phase 6. Stats, profiles, leaderboards and social.** Done 14 November.
- **Phase 7. The remaining pages, and the proof.** Built 14 November (index pages, the setup pages, the guide). Not yet done: no page is marked final, and the sweep and the screen reader hand tests are still to come (section 6).
- **Phase 8. The quiet sweep.** Done 14 November: every page and mode the redesign did not reach, by the owner's answers of 14 November (sections 7 and 8).
- **Then release 29 resumes.** Release 29 shipped 14 November, right after the sweep.

There is no phase 5. Words are cut with each surface as it is rebuilt, not in a pass of their own.

## 5. The gate: `npm run calm`

`scripts/check-calm.mjs` opens every kind of page (`scripts/lib/calm/pages.mjs`, one address for each, marked with the builds that have it) as a new visitor at 390x844 (touch, a mobile viewport) and at 1440x900. It also opens what sits over a page, a press at a time, the way a person reaches it: the phone menu, search, the tab bar's sheets, the header's Library panel, Sound, the test's setup on a phone, Options in the test bar, the test's More menu, Test rules, Modifiers, the results card after a ten-word run, its More menu and its Details, Settings opened over the page, and its Sections sheet. Each of those is measured by itself.

It runs in both builds; release-check runs it against each, and so does any `--changed` run. It takes about two minutes a build, four pages at a time in one browser.

### What it measures

The exact rules are at the top of `scripts/lib/calm/measure.mjs`. In short:

| Measure | What it counts |
|---|---|
| `sideways` | How far the page scrolls sideways, in px. |
| `small` | Controls under 44 by 44 px. A control counts with the box of its label, and with the row or card it is stretched over. A link in a line of text passes at 24 px with clear space. |
| `tiny` | Pieces of text under 12 px (in a chart, the size as drawn). |
| `words` | Words of the interface: every shown word outside the page's content. |
| `first` | Controls with at least half their box in the first screen. |
| `screens` | The page's height, in screens. |
| `pace` | On the guide and What's new only, in place of `screens`: the page's height in screens for each 1,000 words of its content (Pages that grow, below). |
| `tabs` | Tabs in the phone's bar (at 390 only). |
| `depth` | For what opens over a page: how many things were opened, one inside another, to reach it. |
| `layers` | For what opens over a page: how many dialogs are open at once. |

What scrolls out of view still counts, since it is one scroll away. What is hidden, closed or cut down to a pixel for screen readers does not.

### What counts as content

Content is what a person came to type or to read. Its words are left out of `words`; its text sizes and its controls are measured like everything else. There are four kinds, and nothing else:

1. the text to type;
2. literature shown to be read: a page of a book, a story or a speech, a poem, a parable, a quote, an idiom's meaning;
3. the rows of a catalog: on a list page, the entries the list is made of (a book, a quote, a lesson, a drill, a challenge, a word list, an author, a picture for the background), with each one's title, byline and description;
4. the body of the guide and of the other articles.

Headings, labels, buttons, hints, counts, filters, empty pages, the header, the bar and the footer are interface wherever they are. The gate knows today's content by its class names (`CONTENT` in `pages.mjs`). A template that adds new content marks it with the attribute `data-calm-content`, and the list need not grow.

### The ceilings

Each page has a file in `scripts/lib/calm/ceilings/`, named for it, holding a ceiling for every measure, for each build (`"off"`, `"on"`) and each size (`"390"`, `"1440"`), and `"final": false`. A value above its ceiling fails, and the failure names the page, the measure, the value, the ceiling and the worst few offenders, each with a selector and a size. A value under its ceiling passes, with a note that the ceiling can come down.

What holds outright, whatever the ceilings say: no page scrolls sideways; the bar holds at most six tabs today (`MAX_BAR_TABS`, which phase 3 lowers to five); everything that opens is as deep as `pages.mjs` declares; a page marked `"final": true` has no small control, no tiny text and nothing more than two levels down; every ceilings file belongs to a page that is measured; and no page throws an error.

Today one thing is deeper than the standard: on a phone, the Sections sheet inside Settings over the page is three levels down. Its ceiling holds it at three until phase 4 gives Settings its own page of sections.

### The same numbers every run

Each page opens with nothing stored, on the same day (13 November 2026 at 15:23 UTC), with the same random numbers (so a test draws the same words), service workers blocked, motion reduced, and the account service answered as unreachable. The hosts that `gate-browser.mjs` answers are answered. The page is stepped through from top to bottom once, so what it draws late is drawn, and then measured at rest: timers due in the next ten minutes are run, and the page is read until two readings agree. The results card is reached by typing ten words at a fixed pace on a held clock, so its speed and chart are the same each time.

The gate's browser is started with text hinting off (`BROWSER_ARGS` in `measure.mjs`). Left to itself, Chromium 147 on Linux, without a window, rounds the width of every letter to a whole pixel; Chromium 153 does not, and nor does a visitor's browser. The difference is under a pixel in a title, but a title that takes a second line is a 44 px target where it was a 22 px one, so each title near the edge of its row moved `small` by one. The first ceilings were written in one Chromium and judged in the other, and 12 measures rose above their ceilings for that reason alone, while 23 fell under theirs. Unhinted, both give the same numbers on every page. The gate holds this before it measures anything: it sets a line in the site's own Inter and checks that it is as wide as the font makes it (`TEXT` in `fixture.mjs`), and it names its Chromium in its second line.

Every measure is exact but one: `screens` has a tolerance of 0.1, because a paragraph that wraps a line sooner on another machine's fonts moves a long page by a tenth of a screen.

### Pages that grow

The guide and What's new grow by design: nearly every release adds a guide line or an entry, so a ceiling in screens failed on almost every release until someone raised it by hand (task/faster-gates, 23 November 2026). On these two pages (`grows: true` in `pages.mjs`) the height is held as `pace` instead of `screens`: screens tall for each 1,000 words of the page's content (what counts as content, above). The ceiling follows the content, and a layout that takes more height for the same words still fails. `pace` only goes down, like every other ceiling. Its tolerance is the tenth of a screen, in its unit, plus 2 percent, for the mix of short and long lines an entry brings. Every other measure on these two pages is held as on any other page.

### Lowering a ceiling

When a change makes a page calmer:

1. Build both builds and serve each (`python3 -m http.server <port> -d <dir>`).
2. Run `CALM_WRITE=1 BASE_URL=http://127.0.0.1:<port> npm run calm` against each, with the matching `GT_ACCOUNTS`. It writes the ceilings the page is now under, and makes any that are missing. It never raises one.
3. Commit the changed files in `scripts/lib/calm/ceilings/` with the change that earned them.

`CALM_WRITE=1 npm run release-check -- --only=calm` does both builds at once. `npm run calm -- --only=settings,open-more` measures just those, and `--table` prints the numbers.

A new kind of page gets a line in `pages.mjs` and its ceilings from a `CALM_WRITE=1` run. A page that is done is marked `"final": true` by hand. A ceiling is raised only with the owner's word: `CALM_WRITE=1 CALM_RAISE="<the decision>"` raises each ceiling a page is over to what it measures (never past two levels down), prints every one it raises, and the commit says why.

### Where it stands (13 November 2026)

A few of the numbers the gate recorded, with accounts off, at 390 and 1440:

| Page | Controls under 44 px | Text under 12 px | Interface words | Controls in the first screen |
|---|---|---|---|---|
| Practice | 1, 18 | 0, 0 | 15, 34 | 9, 27 |
| Lessons | 1, 200 | 0, 0 | 262, 271 | 15, 24 |
| Stats | 405, 431 | 342, 304 | 3,320, 3,372 | 9, 29 |
| Settings | 404, 458 | 19, 12 | 7,766, 7,864 | 13, 41 |
| Modifiers | 1, 1 | 0, 0 | 915, 915 | 8, 11 |

The one small control on nearly every phone page is the mark in the header, 36 by 44 px.

## 6. Shipped on 14 November 2026

Phases 0 to 4, 6 and the building part of 7 went to main together on 14 November, after the owner asked that work go live as it was finished and that only the checks each change needs be run, not the full release check.

**The owner's decision on the ceilings (14 November).** The redesign exceeds some ceilings by design, and the owner chose to raise them to what the pages measure: the phone header's Search and Menu buttons add one control to nearly every phone page's first screen (decision 5); the section pages and the setup pages (Dictation, Endurance, Games, Your texts) open on their controls; Settings is ten groups, reached through You on a computer, so it is two levels down there; the results card's Details sits in its More; and the guide is taller, because the help from Settings, Compete, Stats and the setup pages moved into it. With accounts off, 65 ceilings were raised and 90 lowered in the same run; with accounts on, 48 raised and 112 lowered. Each one raised is listed in `notes/calm-raised-2026-11-14.md`.

**The owner's decision on the ceilings (December 5, 2026).** Releases 262 to 265 add Correspondence, Myths, Recipes, the 1911 encyclopedia, Word ladder and the 911 dispatcher. Their links lengthen the Practice and Library menus and the Library page, their help lengthens the guide, and the encyclopedia's credit lengthens the license page. The owner chose to raise those five pages' ceilings to what they measure, in both builds; the Library menu may now scroll at 390 as Practice does.

**And for Dialogue (December 5, 2026).** Release 267 puts Dialogue in the Library's page and menu: the owner raised those two pages' ceilings by the words it adds, in both builds, and the dialogue page took its first ceilings.

**And for Missions (December 5, 2026).** Release 270 adds the seasons to Missions: the owner raised that page's word ceilings by the 31 words they add, in both builds. Batch 11's new quote credit on the license page was written shorter instead, so that page needed no raise.

**And for walls and floors (December 5, 2026).** Release 288 adds two shelves to the Supply Depot's Quarters section, Wallpaper and Flooring. Under the owner's standing word of December 5, 2026, to accept the recommendations made as the quarters wave goes live, /you/depot/ was raised by what they add, in both builds: words 179 to 187 and 204 to 212 with accounts off, 185 to 193 and 215 to 223 with accounts on, and screens tall at 390 from 4.3 to 4.6, and at 1440 with accounts on from 3.3 to 3.5. /you/quarters/ needed no raise, since the two places have list rows and no spots in the picture.

**And for the fires (December 24, 2026).** Keep the Fire's start screen shows four fires to choose from as small pictures, with the chosen one's name beneath. The owner asked for different fires (December 23, 2026); the coordinating session allowed four controls more in their place (December 24, 2026). The first screen's controls on that page rise from 16 to 20 at both widths in both builds, and its words at 1440 by one, to 94 and to 103 with accounts. At 390 its words went down, to 58 and 60.

**And for Tonight and the watch (December 24, 2026).** Keep the Fire has five ways to play, shown as five picture keys with only the chosen way's name beneath, as Fireworks has. The coordinating session, deciding in the owner's place while they are away (December 24, 2026): "The first screen may hold 22 controls, from 20, on my word in the owner's place; words go down to what you measure." The first screen's controls on that page rise from 20 to 22 at both widths in both builds. Its words go down by six everywhere: to 58 and 94, and to 60 and 103 with accounts. With accounts, the page at 390 is 2.3 screens tall, from 2.1, which is what the line for the chosen way's name adds and what the Fireworks page measures. The coordinating session accepted that height the same day, in the owner's place.

**And for the fire's places (December 24, 2026).** Keep the Fire's fire and place are two pictures on the start screen, each opening its row when pressed, in place of the row of four fire keys. The first screen's controls on that page go down from 22 to 20 at both widths in both builds. Its interface words rise by one everywhere, to 59 and 95, and to 61 and 104 with accounts: the word is the place's name beside the fire's. The coordinating session's decision, made while the owner is away (December 24, 2026): "the one word is allowed: it is the place's name, and two controls went for it."

**And for keyboards (December 6, 2026).** Release 303 puts a third part, Keyboards, in the switch on the Supply Depot and Your cache. Under the owner's standing word of December 5, 2026, both pages were raised by the one word and one control it adds, at both widths and in both builds. The Depot's "How GuerillaCoin works" grew with releases 302 and 303, which say what sells back and where a keyboard goes: raised from 212 to 264 words with accounts off and 265 to 317 with accounts on, and in screens tall to 1.4 at 390 off, 1.7 at 390 on and 1.1 at 1440 on.

**And for one sheet for every thing (December 6, 2026).** Release 301 puts a You and Quarters switch on the Supply Depot and Your cache, and rows at their foot. The Depot fell by far more than it gained: 187 interface words to 122 at 390 with accounts off (193 to 128 on), and 4.6 screens tall to 3.2. Under the same standing word, the few measures the switch adds were raised to what they measure, in both builds: the Depot's controls in the first screen at 390 from 12 to 14 off and 13 to 15 on; Your cache's words from 64 to 68 and 89 to 93 off, 72 to 76 and 102 to 106 on, and its controls in the first screen at 1440 from 11 to 12 off and 13 to 14 on. Every other measure on the two pages was lowered to what it measures.

**And for the keyboard that teaches (December 6, 2026).** Release 304 adds one switch to Settings, Keyboard: "Keep the keyboard still". Under the owner's standing word of December 5, 2026, /settings/keyboard/ was raised by what it adds, in both builds: words 111 to 115 and 171 to 175 with accounts off, 114 to 118 and 185 to 189 with accounts on, and controls in the first screen at 1440 from 28 to 29 off and 30 to 31 on.

**And for your keyboard under your hands (December 6, 2026).** Release 306 adds a second switch to Settings, Keyboard: "Use the plain keyboard". Under the owner's standing word, /settings/keyboard/ was raised by what it adds, in both builds: words 115 to 119 and 175 to 179 with accounts off, 118 to 122 and 189 to 193 with accounts on, and screens tall at 390 from 2.2 to 2.4.

**And for pets (December 6, 2026).** Release 308 adds a Pets entry to "How quarters work" on Your quarters, written short. Under the owner's standing word, its word ceilings were raised by the 19 words it adds: 296 to 315 with accounts off and 298 to 317 with accounts on.

**And for the keyboard that lets go (December 6, 2026).** K2 adds a Fading choice to Key labels and a switch, Hide the keyboard while I type, to Settings, Keyboard. Under the owner's standing word, /settings/keyboard/ was raised by the six words they add, in both builds (119 to 125 and 179 to 185 with accounts off, 122 to 128 and 193 to 199 with accounts on), and in screens tall at 1440 with accounts off from 1.8 to 2.

**And for the workbench (December 6, 2026).** K3 adds the workbench at /keyboard/, which took its first ceilings, a "Build your keyboard" link on Settings, Keyboard, and a Workbench item in the You menu. Under the owner's standing word, /settings/keyboard/ was raised by the three words of the link, in both builds (125 to 128 and 185 to 188 off, 128 to 131 and 199 to 202 on, and screens tall at 1440 on from 1.9 to 2.1), and /menu/you/ by the item: one word in each build and width, one control in the first screen at 390 off (17 to 18), and screens tall on from 2.3 to 2.5 at 390 and from 2.1 to 2.3 at 1440.

**And for the parts (December 6, 2026).** K5 adds a Parts list of eight closed rows to /keyboard/ (Keycaps, Case, Profile, Artisan key, Cable, Wrist rest, Desk mat and Voice, each with its value). Under the owner's standing word, /keyboard/ was raised by those rows alone, in both builds: words 121 to 148 at 390 and 146 to 173 at 1440 off, 127 to 154 and 157 to 184 on; screens tall 2.2 to 2.6 at 390 and 1.8 to 2.2 at 1440 off, 2.2 to 2.7 and 1.9 to 2.3 on. The list's footnote was taken out to keep the raise smaller.

**And for the lights (December 6, 2026).** K6 adds the "Lights while you type" row to Settings, Keyboard, and a drawn Fn key to /keyboard/. Under the owner's standing word, the two pages were raised by those alone, in both builds. /settings/keyboard/: words 128 to 133 at 390 and 188 to 193 at 1440 off, 131 to 136 at 390 and 202 to 207 at 1440 on; screens tall 2.4 to 2.6 at 390 off and on. /keyboard/: words 148 to 149 at 390 and 173 to 174 at 1440 off, 154 to 155 at 390 and 184 to 185 at 1440 on. The Fn key adds the one word "Fn", and the strip that names the settings keys shows only while the layer is shown.

**And for the showcase (December 6, 2026).** K7 adds Save a picture and Play my best run to /keyboard/. Under the owner's standing word, /keyboard/ was raised by those buttons alone: words from 149 to 152 at 390 and 174 to 177 at 1440 off, 155 to 158 and 185 to 188 on; controls in the first screen at 1440 from 13 to 14 off and 14 to 15 on.

**And for Search in the header (December 9, 2026).** Release 371 of the menu overhaul (plans/menu-overhaul.md) gives Search a button of its own in the header from 768 px, approved for the owner on December 9, 2026 with every menu decision open, together with a rise of exactly 1 in `first` at 1440 on the pages it reaches. The run wrote 306 such rises (132 without accounts, 174 with) on 174 pages, and no other measure rose on any page; the ceilings of your picture's menu went down at 1440, since its own search is not shown there. This also ends N6's and release 200's count of the header's tools for wide screens: they are Search and your picture.

**And for the ways back (December 10, 2026).** The section pages, first part (plans/menu-overhaul.md, section 10), put a way back to its section above the title of every page a menu leads to, approved for the owner on December 9, 2026 with its cost: one more control in the first screen and two or three words. The measured run raised 150 ceilings on 21 pages and nothing else: `words` by 1 (78 ceilings), `first` by 1 (68), and `words` by 2 on the parables page alone (4), whose title also grew from Parables to Fables and parables. No ceiling fell and no other measure rose.

**And for the four quieter titles (December 10, 2026).** Release 379 moved the line under the title of Dictation, Endurance, Strength in Numbers and every game's start screen into the page's information window. /endurance/ is one line shorter for it, so one more row rises into the first screen on a phone: controls in the first screen at 390 went from 14 to 15 off and 16 to 17 on, approved by the coordinating session on December 10, 2026. Nothing else rose. Words of interface fell on all eleven pages: by 9 to 12 on Dictation, Endurance and the eight game pages, and by 5 on /totals/ with accounts.

**And for Games and You's page (December 10, 2026).** The section pages, second part (plans/menu-overhaul.md, section 10), approved for the owner on December 10, 2026. Games gained one word at both widths in both builds (88 to 89 and 119 to 120 without accounts; 96 to 97 and 130 to 131 with), for the Missions row it holds now that the Play tab opens it. You's page at 1440 stands in three columns, so more of the same controls are in the first screen and none was added: `first` went from 21 to 34 without accounts and 21 to 31 with, and on the page seeded with ribbons from 16 to 24 and 18 to 26. Its height fell with it: `screens` from 1.8 to 1.3 and 2.3 to 1.5, and seeded from 2.4 to 1.8 and 2.8 to 2. Nothing else rose.

**And for the Settings names (December 9, 2026).** The results audit (task/results-audit) stops a Settings name beside a list from shrinking below its longest word. On main, /settings/keyboard/ at 390 drew "What the keyboard lights" as a 432 px row and "Keyboard shape" as 272 px, a letter to a line; mended, they are 95 and 88 px, and the page falls from 3.1 to 2.5 screens tall. Approved by the coordinating session under the owner's standing calm permission of December 9: /settings/keyboard/ at 390, controls in the first screen from 13 to 16 off and 14 to 17 on, every other value on the page only going down.

**Choices made without asking**, while the owner slept:
- Small buttons keep their look, with the area that answers a press widened to 44 px.
- Test rules has a default level, Standard, so Reset returns to it.
- The Compete page's Leaderboards row shows your best place; your own row on a board shows the gap to the place above.
- Endurance keeps one row per length, with your best beside each, rather than one list and a Start button.
- On an empty Stats the information button is hidden, so the page is one line and one button.
- The account page no longer shows your email address.
- `analytics-charts.css`, which no page used, is deleted.

**Follow-up work, not yet done:**
- The guide's heading ids (for example `#typing-test`, `#privacy`, `#modifiers`) share names with Settings' groups. They did before, when the ids were added after load; now they are written at build and `check-overlay-panels` leaves them out. Renaming either side needs aliases, so a deep link keeps working.
- No page is marked `"final": true`. The ceilings now record where each page stands, not the final figure.
- The sweep at both sizes in both builds, the screen reader hand tests, and a list for the owner to try on a real phone.
- `check-upgrade` and the full `npm run release-check` were not run for this push, by the owner's instruction.

## 7. Phase 8: the quiet sweep (the owner's answers of 14 November 2026)

After the redesign went live, the owner looked at the site on a phone and found the rest still busy: a book page too crowded to simply begin, leaderboards behind a button, busy quotes pages, and ranked start pages with two paragraphs and three crowded buttons, their small heading half under the header. The standard of section 3 now applies to every page and mode.

### The owner's answers

1. **Book, story and speech pages open on the text, ready.** Title and author on one line, one Continue button, then the page of text at your place. A small cover sits beside the title; pressing it enlarges it in a sheet that holds the details: credits, translator, source, chapters, size, time, Share and Reset. Similar books stays at the bottom.
2. **Leaderboards load on open, for everyone.** The "Show the boards" step goes. The privacy page says plainly that opening the page asks the account service for the board, and that nothing about the visitor is sent or kept.
3. **Ranked runs: one list, tap to start.** Compete's ranked rows become one row, Ranked runs, which opens a short list: 15 seconds, 60 seconds, 50 words, Daily and Text of the year, each with your best and your place (the daily row shows when it resets). A tap starts the run. The rules move to the guide behind an information button, and each row's board is a quiet link. The start panel of each board goes.
4. **Quotes, and every list page.** One line on top: search, Filters (with sort and length inside), and Random as an icon. Then the rows; a row opens the text ready to type. Your collections move to a page of their own. The closing note under a list moves to the guide.
5. **Order.** The sweep first, then release 29.
6. **Later releases.** A design board for the owner before building any release that adds a new kind of page or surface (30, 31, 33, 35, 37, 38, 39, 40); the others follow the standard directly. Every release passes the calm gate with no ceiling raised unless the owner says so. TODO.md section 00 says which is which, release by release.
7. **Poems, idioms, parables and the reader.** The text, one Type button and one More menu (Read, Save to my texts, Share, favorite, rating). Typed and Read show as a quiet line, cleared from More. Previous and Next stay as plain links.
8. **Shipping.** Several agents side by side, one for each shared template; each part goes live when its own gates pass in both builds. The full release check is not run.
9. **One look while typing.** Reading keeps today's look: in the reader, a book, poem or quote keeps its book typeface and page. Typing takes the typing test's look by default: no bordered box, the test's typeface and size, the text running on in paragraphs (poems keep their lines, and long texts still show in full). The setting "Font for books and long texts" stays, so a person may still choose the book face while typing; its default while typing becomes the test's font.

### The streams

Each stream owns one shared template, so one change fixes every page built on it. The numbers are from the calm ceilings, accounts off, at 390 px.

| Stream | Its files | What it does |
|---|---|---|
| A. Books | `partials/book-reader.njk`, `partials/cover.njk`, `pages/library.css`, `components/library-extras.css` | Answer 1, for every book, story and speech page, the busiest pages on the site (176 to 183 words, 16 controls in the first screen). |
| B. The reader | `src/read.njk`, `assets/js/reader/reader.js`, `pages/reader.css` | Every `/read/` view: the toolbar keeps Type and one More (chapter, Highlights, Zen); the time lines go. A quote in the reader has 19 controls in the first screen today. |
| C. Item pages | `partials/corpus/detail-actions.njk`, `pages/corpus-detail.css`, `src/wordlist-detail.njk` | Answer 7 for poems, idioms and parables; a word list's source and licence behind the information button; their old `.page__head` becomes `.page-title`. Also the id clash between the guide's headings and Settings' groups (section 6), settled with aliases. |
| D. Lists | `partials/list-controls.njk`, `pages/list-controls.css`, `src/quotes.njk`, `assets/js/pages/quotes-boot.js`, `src/book-lines.njk` | Answer 4 for quotes and the twelve list pages that share the bar; collections on their own page under You; the `.lib-suggest` notes into the guide; first and last lines as one segmented control. |
| E. Compete | `assets/js/pages/ranked-run.js`, `practice-boot.js` (where the ranked panel is placed), `src/leaderboards.njk`, `assets/js/pages/leaderboards-boot.js`, the Compete rows of `src/menu.njk` and `src/_data/navigation.js`, `src/privacy.md` | Answers 2 and 3: a Ranked runs page (accounts on only), and boards that load on open. `check-leaderboards` and `check-share-copy` change with the sentences they pin. |
| F. Games and modes | `partials/game-shell.njk`, `pages/game.css`, `#tt-caption` and `renderHead` in `practice-boot.js` | The four games lose their mode line and best line (the tabs carry both), and How to play moves to the guide; each practice mode's caption is one line. |
| G. Small pages | `src/r.njk`, `src/s.njk`, `src/404.njk`, `src/offline.njk`, `src/sw-reset.njk`, `src/contact.njk`, `src/why-contribute.njk`, `src/wikipedia.njk`, highlights, reviews, the thanks wall, search; `pages/404.css` | One sentence and one primary button on each; `/r/` has one primary button and More; contact's opening is cut and its topics are a grouped list; the last `.page__head` pages become `.page-title`. |
| H. One typing look | `.tt-text--reader` in `components/typing-surface.css`, its switch in `practice-boot.js` (`isLiteraryText()`), the reading-font preference in `util/settings-meta.js` and `util/settings-copy.js` | Answer 9: every text typed on the practice page looks like the typing test; the reader is untouched. Gates that pin the box or the font change with it. |

### How each stream works

These are the rules learned on 13 and 14 November.

- One agent for each stream, in its own git worktree, on a `task/sweep-<name>` branch from main. Link `node_modules` from the main checkout; do not install.
- Gates need Chromium: `PLAYWRIGHT_BROWSERS_PATH` must point to the Chromium build the project's Playwright expects (revision 1217) if the machine's own does not match.
- Builds run one at a time: `flock /tmp/gt-build.lock env OG_SKIP=1 npm run build`, and for accounts on, `flock /tmp/gt-build.lock env OG_SKIP=1 GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:<port> npm run build`. An in-place build leaves stale files behind (a deleted script, the accounts-on Compete page), so build from a clean `_site` before the final check. Disk is short: keep one `_site` and delete it when done.
- Each stream uses its own ports. Gates run against `python3 -m http.server <port> -d _site`; with accounts on, run them with `GT_ACCOUNTS=1` and `BASE_URL=http://localhost:<port>`.
- Gates that start a local account service (`account-card`, `public-profile`, `sync-e2e`) run one at a time; together they collide. Rerun a failed gate alone once before judging it.
- Merge main into the branch early and again before reporting; never rebase or force-push. Files owned by another stream: keep their side and reapply only your lines, in a commit marked "SHARED:".
- Checks: the stream's own gates in both builds, `npm run voice`, `npm run public-clean`, and `npm run calm` with `CALM_WRITE=1` to lower ceilings. A new page kind gets a line in `scripts/lib/calm/pages.mjs`. No ceiling is raised without the owner's word (section 5, `CALM_RAISE`).
- A sentence a gate pins changes in the same commit as the gate. Control ids and stored preference keys never change; an id that leaves a page gets an alias (`npm run anchors`).
- Report: commits, what was done against this section, choices made without asking, files outside the stream, gates and results in both builds, expected failures, changelog lines for visitors, screenshots, anything unfinished.

### Integration

The integrator merges each finished stream onto main by way of a `task/quiet-sweep` branch, runs that stream's gates and calm in both builds, adds its changelog lines, pushes main, and checks the live page on a phone-sized browser: a book opens on its text with the cover beside the title; `/leaderboards/` shows a board with no button; Compete's Ranked runs list starts a run on one tap; `/quotes/` has one line of controls; a poem typed on the practice page has no box.

## 8. Phase 8 shipped (14 November 2026)

The sweep went live in four pushes on 14 November: the restored ceilings and the reader; then books, the typing look, Today, Compete, the small pages and the new tagline; then lists, item pages, replays, games and modes, the handle on shared runs and the ranked caption; then release 29. Twelve streams were built side by side, as section 7 sets out, with four the owner added during the day.

**Added by the owner during the sweep:**
- **Today** leaves the home page for /today/, a row at the top of Library; each pick shows its length and typing time and takes at most about ten minutes at 40 wpm (`MAX_WORDS` in src/_data/dailyPicks.js): a paragraph of a book, a whole short speech or a paragraph of a long one, a passage and a fact (`npm run today`).
- **Replays** show only the text the typist reached (`reachedText()` in share/replay.js); on /r/ the words show once, in the replay.
- **The tagline** is "Power to the typists."; the share cards carry the site's mark, and a shared run names its sharer only when their public profile is on and the run is from that profile (share/share-handle.js).
- **Favorites and ratings** for poems, idioms and parables, stored apart from quotes' (`profile.itemFavorites`, `profile.itemRatings`), with a heart on their lists.

**Decisions on the calm gate:**
- The owner's 113 raises of 14 November (notes/calm-raised-2026-11-14.md) had never reached the ceiling files, because `CALM_RAISE` printed a raise and never wrote it. Both were fixed by the owner's word: the raises restored as recorded, and the writer now saves a raise it prints (and only those).
- Raised by the owner's word during the sweep, each by what its change adds: practice-book's height (answer 9); /menu/library/, the Library panel and /today/ for the Today row; /menu/you/, the You panel and the menu's link cap for Your collections; /challenges/ and /wordlists/ for release 29's languages; the parable page's first screen once its time line went.
- Raised by the owner's word of November 22, 2026 (the achievements audit, decision 3: the month's goal and the year's achievements say "type or play", since game rounds count toward them): /challenges/ by the one word the month's goal gained, words of interface 107 to 108 at 390 and 115 to 116 at 1440 with accounts off, 112 to 113 and 120 to 121 with accounts on (notes/achievements-audit.md).
- Raised on December 10, 2026 for release 385, approved by the coordinating session under the owner's standing authority over calm raises (December 9), each by what the owner's own direction adds. "For games I don't want a huge ciphers card anywhere": with the large card gone more tiles stand in the first screen of /games/, so its controls in the first screen go 22 to 23 at 390 and 38 to 41 at 1440 without accounts, and 40 to 43 at 1440 with them. "It's ok to list our games last in the compete submenu": /menu/compete/ gains a Games group of four rows, so its words of interface go 37 to 45 at 390 and 107 to 115 at 1440, and its controls in the first screen 18 to 21 and 44 to 47; it still fits one screen. Nothing else rose. The same release gives calm F its one named exception: with accounts the six games after the first two are three presses from the bar (Compete, All games, the game), since search reaches each in one step; the limit is two for everything else.
- Raised on December 10, 2026 for the header and the bar (release 400), approved by the coordinating session under the owner's standing authority over calm raises (December 9), each by exactly what was measured, 363 values in 131 files, and nothing lowered or raised besides. Without accounts at 390 px, where this build's bar had four tabs and You makes a fifth: tabs in the bar 4 to 5 on 130 pages, controls in the first screen by 1 on 127, and words by 1 on 89. With accounts at 390 px, the same tab where a ceiling had no room: /games/ first 24 to 25, /menu/compete/ words 45 to 46 and first 21 to 22. For the bar's 84 px of clearance in place of 56, screens tall at 390 px: /menu/practice/ and /menu/library/ 1 to 1.2 in both builds, and /you/cache/ 2 to 2.2 with accounts. And for the word Search in the header's search field, which was an icon alone (the owner's choice of A's look): words by 1 at 1440 px without accounts on nine pages (/, /practice/ and seven of its tests).
- Raised on December 11, 2026 for the menus' contents (release 407), approved by the coordinating session under the owner's standing authority over calm raises (December 9), fourteen values at 390 px, each by exactly what was measured; every other ceiling with room was lowered in the same write (702 values). The quick choices and three groups: /menu/practice/ screens 1.2 to 1.6 in both builds; /menu/compete/, with accounts, screens 1 to 1.5, words 46 to 59 and controls in the first screen 22 to 26. Missions' move to You's Progress: /games/ first 24 to 26 without accounts and 25 to 28 with (the row above the tiles is gone, so more tiles stand in the first screen); /menu/you/ words 66 to 67 without accounts; /you/missions/ screens 2.2 to 2.4 without accounts, in both of its states (the footer draws for a page of You's). And /you/missions/ words to the higher of two days' readings, since the count moves with the day's tasks and main crossed too: 119 to 123 and 111 to 115 without accounts, 126 to 127 and 118 to 119 with. The rule of two presses is restated with it (section F of check-calm): a link of a section's menu is two presses from the bar, and every other link of the section is three, under Everything in <section>.
- Raised on December 11, 2026 for the Motion switch (release 431, plans/motion.md), approved by the coordinating session under the owner's standing authority over calm raises, each to exactly what was measured on `/settings/accessibility/`: words 93 to 96 and screens 2.1 to 2.3 at 390 px, words 150 to 153 at 1440 px, without accounts; words 95 to 98 and screens 2.1 to 2.3 at 390 px, words 162 to 165 at 1440 px, with accounts. The row is a group title, a label and a switch. The reason a device's setting holds the switch off is a tooltip and a description, not a sentence on the page.
- Raised on December 12, 2026 for the date on Today (plans/todays-picks.md, T1, which the owner approved that day), approved by the coordinating session on December 12, 2026 under the owner's standing authority over calm raises, each to exactly what was measured on `/today/`: the date under the title is three words of interface ("Saturday, December 12"), so words go from 66 to 69 at 390 px and 90 to 93 at 1440 px without accounts, and from 68 to 71 and 99 to 102 with them. Nothing else on the page rose. The set of six (T2) takes three rows of labels off the page and is expected to bring these down again.
- On December 12, 2026 the set of six (T2) lowered `/today/` below where it stood before the date: words 62 at 390 px and 86 at 1440 px without accounts, 64 and 95 with them, and the controls in the first screen from 17 to 15 and 18 to 16. Then raised the same day for the marks (T3), approved by the coordinating session on December 12, 2026 under the owner's standing authority, each to exactly what was measured. On `/today/`, the button Start the next pick is four words and one control, and the count beside the date one word ("0/6"): words 62 to 67 at 390 px and 86 to 91 at 1440 px without accounts, 64 to 69 and 95 to 100 with them; controls in the first screen at 1440 px 15 to 16, and 16 to 17 with accounts; and the page is 2.1 screens tall at 390 px where it was 1.9, by the button's row. On `/menu/library/`, the count on the first card is one word: 34 to 35 at 390 px, and at 1440 px 91 to 92 without accounts and 100 to 101 with them. Against the ceilings before the plan began, Today holds one word more at 390 px and one control fewer.
- Raised on December 12, 2026 for the week on Today (T4) and the count in the header's Library panel (T3), approved by the coordinating session on December 12, 2026 under the owner's standing authority, each to exactly what was measured at 1440 px, in both builds: the week's seven rings are one group with one stop for the Tab key, so one control in the first screen of `/today/` (16 to 17 without accounts, 17 to 18 with them); and the count on the Library's first card is one word in the header's Library panel (28 to 29), which T3's run did not measure because the count is written when the page is idle. Nothing rose at 390 px.
- Raised on December 16, 2026 for the Duels and races achievement family (release 545), approved by the owner the same day (plans/races-more.md, recommendation 14), with accounts only, by exactly what was measured: the family's row on `/stats/#achievements-grid` adds four words of interface, 69 to 73 at 390 px and 154 to 158 at 1440 px. Nothing else rose.
- Raised on December 12, 2026 for With everyone on Today (T5), in the build with accounts only, approved by the coordinating session on December 12, 2026 under the owner's standing authority, each to exactly what was measured on `/today/`: the group's title and its two rows, Today's duel and Daily board, are six words and two controls. Words 69 to 75 at 390 px and 100 to 106 at 1440 px; controls in the first screen at 1440 px 18 to 20; 2.3 screens tall at 390 px, from 2.1. The build without accounts did not move.
- Raised on December 14, 2026 for Tags and Save results (release 517, the owner's request of December 13, 2026), approved by the coordinating session on December 14, 2026 under the owner's standing authority over calm raises, each to exactly what was measured, in both builds: `/settings/after-a-run/` (the Save results row and the list of your own tags, its field and Add) at 390 px, words 136 to 147 and screens 4.1 to 4.4 without accounts, 138 to 149 with them; at 1440 px, words 193 to 204 and 205 to 216, screens 3.6 to 3.9 and 3.7 to 3.9; the test's setup on a phone at 390 px (two rows in Options, Tags and Save results), words 25 to 29 and controls in the first screen 16 to 18; and Options in the test bar at 1440 px, words 12 to 16, controls 7 to 9, screens 0.3 to 0.5.
- Raised on December 14, 2026 for Presets (release 518, the owner's request of December 13, 2026), approved by the coordinating session on December 14, 2026 under the owner's standing authority over calm raises, each to exactly what was measured on `/settings/profile-and-data/` (the list of presets, the name field with Save these settings, and the note that a preset does not change later): at 390 px, words 94 to 108 and screens 2.2 to 2.4 without accounts, words 101 to 115 and screens 2.3 to 2.6 with them; at 1440 px, words 151 to 165 and 168 to 182.
- Raised on December 19, 2026 for each word list's line on its own i sheet (release 571), approved by the coordinating session that day as the direct result of the owner's decision to move each list's line from the shared Word lists sheet onto that list's own: a word list's About (measured on `/wordlists/en-1k/`), in both builds, words 49 to 77 at 390 and 1440 px, and screens 0.4 to 0.6 at 390 px. Nothing else raised; English 1k's line is unchanged.
- Raised on December 19, 2026 for the plainer i sheets (release 567), approved by the coordinating session that day under the owner's standing authority over calm raises: each sheet is shorter, so its own More in the guide link now sits in the first screen. Controls in the first screen, 1 to 2, and nothing else raised: How a vote works (`/board/vote/`) at 390 px with accounts on; How pins work (`/you/pinned/`) at 390 px in both builds and at 1440 px with accounts on. In the same write their words and heights were lowered to what was measured: How a vote works 158 to 100 words, and 0.8 to 0.7 screens at 390 px; How pins work 170 to 89 words without accounts and 198 to 116 with them.
- Raised on December 22, 2026 for the release number in the footer (release 617, which the owner asked for that day), approved by the coordinating session that day under the owner's latitude of December 20, 2026. "Release 617" is two words at the end of the footer's closing line, on every page that shows the footer. Words of interface alone rose, by two, or by one where a page had stood one under: 643 ceilings in 187 files, in both builds, the six that live races and duels keep of their own among them. Each was raised by that computed amount and none was measured again, so no other growth came in. The owner's closing sentence stays as it was, and no page is taller.
- Raised on December 22, 2026 for the rule line on every game's start screen (the owner's approval that day of plans/games.md, section 9, rule 4: "A game's start screen carries one rule line of at most 14 words under its title; the page's ceiling rises by that count, once."). Words alone, each game page by the count of its own line: from 9 to 13.
- Raised on December 22, 2026 for Catch the Word's start screen, /practice/game/, by the owner's yes that day: 18 controls in the first screen, from 15, and seven more words, at both widths and in both builds. Three things came: Guard, a fourth tab, in exchange for Skyline Guard's whole page; Length; and Pace. The page measures 17 controls; the eighteenth is the Game sounds switch, which shows when the games' sounds are turned on. Nothing else on the page was raised.
- Raised on December 22, 2026 for Typing Race's start screen, /practice/race/, in the build with accounts alone, by the owner's yes that day ("yes, add the record's own tab"): 18 controls in the first screen, from 17, and the two words of the tab, at both widths. The record is a sixth ghost, and its tab stands where the other five are chosen. Nothing else on the page was raised, and the build without accounts keeps its ceiling.
- Raised on December 22, 2026 for the Learn menu's own page, /menu/learn/all/, at 1440 px, in both builds, decided by the coordinating session that night in the owner's place: 136 words of interface, from 133 (145, from 142, with accounts), and 48 controls in the first screen, from 47. The one row that came is Change your layout, a course in many steps that would otherwise be found only from the workbench and the guide. Nothing else on the page was raised, and at 390 px it stands.
- Raised on December 22, 2026 for the games' sounds, approved by the owner that day, as the coordinating session passed on. One control in the first screen of each game page, and on Settings, Sound the two rows Game sounds and Game volume: four words, and 0.2 of a screen on a phone. On a computer, with accounts, that page is also 0.2 of a screen taller, which the owner approved the same day, passed on the same way. The sounds are held back for now (src/assets/js/games/sounds-on.js), so the pages stand under these ceilings until they are let out.
- Raised on December 23, 2026 for the whole guide on one page, `/guide/all/`, at 1440 px in the build with accounts, decided by the coordinating session that day: 804 words of interface, from 798. The words are headings in the page's list of contents. Two new articles came that day, Set the keys to your hands and Change your layout, and with them three new sections: a lesson on the big screen, a camp's fire, and Together. Nothing else rose.
- Raised on December 23, 2026 for a child's place on a shared computer, by the owner's yes that day, as the coordinating session passed on. All in the build with accounts. On /families/, for the row A child's place: controls in the first screen 11 to 12, at both sizes, and words 97 to 100 at 1440 px. On /guide/all/, for the heading of its article: words 804 to 807 at 1440 px. Who is typing? (/who/), which is new, has the first ceilings it was built with.
- Raised on December 23, 2026 for the first picture book, by the coordinating session, as following from the owner's approval that day of the ship's drawings and their yes to Picture stories. The shelf, /picture-stories/, has a link for each approved story, and this is its third, after A Sad Salad: 7 words and 1 control in the first screen more, at both sizes and in both builds, to 55 and 91 words, 57 and 100 with accounts, and 12 controls. /guide/all/ holds the headings of two new articles together, Picture stories and A child's place: words 807 to 809 at 1440 px with accounts.
- Raised on December 23, 2026 for First keys, by the coordinating session in the owner's place, and in both builds. On /lessons/ one link, For young children: 3 words at both sizes (6 words and 1 control were allowed; 3 words and no control were enough). On /menu/learn/all/ at 1440 px its row: 2 words and 1 control. On /guide/all/ at 1440 px its article's heading: 2 words. First keys itself (/first-keys/) has the first ceilings it was built with: 47 words on a phone and 92 on a computer with accounts, menus and footer included.
- Help moved into the guide sits in a closed section under its heading (`<details class="article-more">`, components/toc.css; `openMore()` in auto-toc.js), so the guide stays within its ceiling. The guide is at its ceiling: anything added to it needs a cut elsewhere.

**Other decisions:** books open on the text with Continue and Read beside the cover; the book face while typing is EB Garamond; search lists nothing until something is typed (overturned for the search panel by the owner's approval of December 11, 2026: it opens on what to continue, quick starts, recent results and a few places; plans/search.md, section 8); contact's topics open from two titles; ranked runs show "Ranked: 60 seconds"; Sprint in the Learn menu names its challenge by its own id; the gates the redesign left behind were brought up to date, each still guarding its feature.

**Still to do:** no page is marked `"final": true` yet; the screen reader hand tests; and a list for the owner to try on a real phone.

## The quiet pass (the owner, November 29, 2026: "Good do all of those as well")

After the ledes moved into the i box (TODO.md, "a page's lede goes in its i box"), the same idea across the site, one release each, in this order. Each lowers its pages' calm ceilings.

1. **Settings.** Keep each setting's name and control; the helping sentences under them go into one i box for each group of settings, not one per row. Measured at 390 px without accounts: While you type 164 words, After a run 142, Typing test 109, Profile and data 103.
2. **The menus.** The description line under each row of the Practice, Library and Learn menus goes; each section's description sits in an i box (the menus show 21 to 28 controls in the first screen). Done before it was started: the menus show no line under any row since they were redone (the lines are kept only in src/_data/navigation.js, and check-menu-subtext requires them gone), and the three pages fit a phone screen with 36 to 61 words (measured November 30, 2026). Every mode (/modes/), which still showed a line under each row, followed as item 7.
3. **Lessons.** Where you stand and the next lesson first; each stage folded into a section you open; the stages' descriptions behind the i box (359 words, 26 phone screens).
4. **Word lists.** Grouped by kind, each group folded with its count as the Depot's shelves are; the long descriptions in the i box (245 words, 17 screens).
5. **The Depot, Missions and Quarters.** Paragraphs on the page that say again what the "How it works" window says leave the page (the Depot 298 words, Missions 171). Done in release 258: Missions lost its "Do all of these" lines and the campaign's how-to (33 words a measure, as the calm gate meets it); List view in Your quarters lost its two notes, their facts in the window; the Depot had nothing left to take since releases 197 and 239 (179 words at 390 px).
6. **Your picture.** Tabs, one for each part (who, face, bandana, background), so only the part in hand shows its choices (27 controls in the first screen).
7. **Every mode** (the owner, November 30, 2026: "Yes to the every mode recommendation"). Done in release 226: each row of More modes (/modes/) is the mode's name alone, and the line under each row is in one i box beside the title, after the guide's opening, each group's name leading its modes' names and lines, as Settings' are (release 222); the line under the title went, since the guide's opening says the same.

Standing, with a gate each:

- **Cards in a row are the same height everywhere**: the library shelves, Games, Achievements, the boards (as the Depot's, release 208). check-equal-height holds the four (December 10, 2026): every card row at 390, 768 and 1440 px in both builds, Achievements with every family, ribbons and medals open, the boards signed in against a stand-in service. The site met the rule when the gate was made; where you stand on the boards is one card with two columns, not a row of cards.
- **One way to explain a page**: the i box is the only place for a page's explanation; the voice gate fails a page that has a lede beside its i box.

**And for the totals lists (December 9, 2026).** The lists of Kinds of practice, Word lists and Keyboard layouts on /totals/ gave every row a fixed height, so a name that wrapped ran into the row below. Rows now grow to hold their names, and the lists sit two across. Under the owner's standing word of December 9, 2026, on small ceiling raises, /totals/ was raised at 1440 with accounts on, screens tall from 2.3 to 2.6. Nothing else rose.

**And for Tap to type (December 22, 2026).** Release 631 says "Tap to type" above the text on a phone nobody has typed on. The owner said yes to its three words: the word ceilings of the practice page, lesson 1, a book's page, Arabic words, Arabic letters and a linked timed test go up by three at 390 px, in both builds, and at no other size. The Arabic words page also names the keyboard it needs (release 629), three words more at both sizes, to 13 and 29.

**And five more answers (December 22, 2026).** The owner said yes to each of these. Race finish: controls in the first screen 15 to 17 at 390 and 13 to 19 at 1440; race replay: 8 to 18 and 12 to 21; both with the words and heights approved the same day (finish 108 and 173 words, 2.4 and 2.1 screens; replay 111 and 177, 2.5 and 2.2). Lesson 1: three words more for the home position card, at both sizes. Game sounds: one control more on each game page, and four words and 0.2 of a phone screen on Settings, Sound. Typing Golf: one control more for the daily course, and one link more on the Games page at 1440 px. Each brand new game takes its first ceilings from its approved design.

**And for the results page and the Sound page (December 22, 2026).** The owner took every recommendation for the results page, and with them one raised ceiling: the controls in the first screen of its opened Details, 4 to at most 7. Every other ceiling of the results page stays or falls. The Sound page in Settings may be 0.2 of a screen taller at 1440 px too, with accounts on, when game sounds go live.

**And for a code on Compete (December 26, 2026).** A competition in one press (`plans/competing.md`, release 5) puts a field, Have a code?, and its button, Join, under Play on Compete's page. The coordinating session, in the owner's place, raised that page's ceilings by exactly what the field adds, in the build with accounts: words 25 to 29 at 390 and 92 to 96 at 1440, and controls in the first screen 14 to 16 at both. The reason: joining by a code is the easiest door there is, and the owner asked for one. Screens stay at 1 at 390.

**And for making one with no account (December 26, 2026).** Release 6 of the same plan shows Make a competition on Compete's page to a visitor too. The coordinating session, in the owner's place, raised the page's ceilings by its three words and one control, in the build with accounts: words 29 to 32 at 390 and 96 to 99 at 1440, and controls in the first screen 16 to 17 at both. The reason: the owner asked for it to be extremely easy to make one.

**And for the league as the rating's week (December 26, 2026).** Release 4 of the same plan closes the Weekly leagues page into Rating, which gains a switch of two, This season and This week. The coordinating session, in the owner's place, allowed /rating/ 14 controls in the first screen at 390 and 1440, where it had 12, since a switch of two takes the place of a whole page; its words came down to what is measured. The week, `/rating/#week`, took ceilings of its own from a first measure.

**And four more answers (December 22, 2026).** The owner said yes to each. Punctuation Storm: controls in the first screen 15 to 18, and seven more words. The Race page for a visitor with no account: controls in the first screen 12 to 13, at both sizes, for Race now and what it stands beside. Catch the Word, with Guard as a tab: 15 to 18, and seven more words. The Games page shows one link for each game, and its ceilings fell.

**And the games' sounds, turned on (December 22, 2026).** The owner heard them and said yes. The switch is the one control more on each start screen approved that morning: Fireworks and Keep the Fire 15 to 16, Typing Golf 14 to 15, at both sizes.

**And the Shop with its shelves open (December 22, 2026).** The owner said "Yes to all" to the shorter Shop for phones and to these limits. The Shop: words 149 at 390 and 173 at 1440, and 153 and 182 with accounts; on a phone at most 6 screens, where the first build of the open shelves had come to 11.6 and each shelf is now one row that moves sideways; on a computer 6.2 and 6.3. The results card after a first run: 32 and 33 words and 8 controls in the first screen, for the one row that says what the coins are for. Missions: one word more, for the days done out of five.

**And the workbench (December 22, 2026).** The owner said yes to its controls in the first screen: 15 to 18 at 390 and 15 to 22 at 1440, in both builds. The keyboard is held in view while the choices move, so more of them stand beside it. In return the page's words fall by seven and its height from 2.6 screens to 2.3 and from 2.2 to 1.7.

**And Play together (December 22, 2026).** The owner said yes to opening the rooms and to two figures, as the coordinating session passed on. Play together (/games/together/), which is new, has a first ceiling of 18 controls in its first screen. The Games page with accounts on was allowed two words and one control more, at both sizes, for its link to Play together. It did not need them: Skyline Guard had left the page for Catch the Word, so its ceilings stay as they were.

**And Ranked runs (December 22, 2026).** Decided in the owner's place that night, as the coordinating session passed on. The controls in the first screen of /ranked/ rise from 11 to 13 at 390 and from 15 to 23 at 1440, since the page is shorter and more of its cards stand in the first screen; no control was added. In the same commit its words go from 331 to 228 at 390 and from 363 to 266 at 1440, and its height from 4.6 screens to 3.1 and from 2.5 to 2 (`plans/small-details.md`, number 4).

**And a thing's card in the Shop, with two pages that are new (December 23, 2026).** Decided on the owner's behalf by the coordinating session, since the owner had approved the card as drawn. The card (Trying on) has 5 controls, where it had 3, at both sizes and in both builds: the i, which holds what the card no longer says, and Add to wishlist. Its words and its height stay. Buy for a friend stands behind the i, so it is never a sixth in view. The Wishlist page and the Gift exchange page have the first ceilings they were built with. The guide's A to Z (/guide/a-z/) with accounts on goes from 17.3 screens to 17.5 at 1440: an index grows by the articles it lists, and these are the wishlist, gifts, and the gift exchange.
- Raised on December 23, 2026 for the whole guide on one page, `/guide/all/`, at 1440 px in the build with accounts, decided by the coordinating session that day: 804 words of interface, from 798. The words are headings in the page's list of contents, for the new articles on gifts, the wishlist, the gift exchange, setting the keys to your hands and changing your layout. Nothing else rose.

**And Picture stories (December 23, 2026).** The owner said yes to picture stories living under Learn (`plans/stories-and-courses.md`, decision 2), and a page under Learn needs its link there. Following from that decision, the coordinating session allowed Learn's page (/menu/learn/) and Everything in Learn (/menu/learn/all/) one control more in the first screen at both sizes, and two words more at 1440 px, the link's own. The shelf (/picture-stories/) and the page that plays a story (/picture-stories/play/), which are new, have first ceilings as measured. The whole guide on one page (/guide/all/) may hold 809 words at 1440 px with accounts on, from 807, for the two words of the new article's name in its list of contents (decided by the coordinating session in the owner's place, December 23, 2026).

**And A Sad Salad (December 23, 2026).** Decided by the coordinating session in the owner's place: only the measured figures. The shelf (/picture-stories/) holds a second story, its title and who it is for: seven words and one control in the first screen more, at both sizes and in both builds, to 48 and 84 words, 50 and 93 with accounts, and 11 controls. The lessons page has one row more at 1440 px, the story's own after the lesson on H: 283 words and 5.3 screens, 292 and 5.4 with accounts. The shelf grows with each story by its title and its line. The lessons page does not: only a story typed with the keys of a lesson stands there.
**And Stop after, on the Sound page (December 23, 2026).** The owner said yes to these figures and to nothing wider. Stop after, which ends the background sound after a time (`plans/music-and-radio.md`), is one row more on /settings/sound/. At 1440 px the words of interface go from 145 to 148, and from 157 to 160 with accounts. The page's height with accounts off goes from 1.7 screens to 1.9. The owner also let the setting join the list in `settings-pages`.
**And the camp at the foot of every page (December 23, 2026).** The owner approved the footer's plan "entirely" (`plans/footer.md`), and with it one rise on every page that shows a footer, by the measured amount and no more (C5). Two measures rose, in both builds: words of interface, by up to 6 at either size, which are what the log says of itself; and the page's height, by up to 0.7 of a screen at 390 px and 0.5 at 1440. Many pages lost words. The line itself is text to type and is counted as such, so the day the gate is set to changes nothing. No page gained a control in its first screen, a small target, or small text. The three screens that only a live account service reaches (a race's finish, its replay, and Duels signed in) were set by hand to what their gates measured.

**And Skyline Guard in the whole guide (December 23, 2026).** Decided by the coordinating session in the owner's place, since the owner asked for the game back: "bring back guard as a standalone game, i like it better like that". The whole guide on one page, `/guide/all/`, at 1440 px: 644 words of interface, from 642, and 811 with accounts, from 809. The two words are the game's name in the page's list of contents; with that one link taken out, the page measures 642 again. By the same decision, the Games page (`/games/`) with accounts on: 21 controls in the first screen at 390 and 1440 px, from 20, and 102 words at 1440 px, from 100. That is the game's one tile and its name; with the tile taken off, the page measures 20, 20, and 100.
**And Coach, drawn (December 23, 2026).** The owner approved `plans/plain-to-seen.md` whole and with it one rise in Coach's height on a phone. It was not needed: the page as built measures 2.1 screens at 390 with a plan, under its 2.2. No ceiling rose. Words of interface went down at 390 from 131 to 117 with accounts off and 135 to 119 with accounts on, controls in the first screen from 18 to 16, and the empty page from 2 screens to 1.7.

**And Speed by length (December 23, 2026).** The owner approved `plans/plain-to-seen.md` whole, which gives this section one button: Type for the first length not yet reached. On /stats/#endurance-report, controls in the first screen go from 13 to 14, at both sizes and in both builds. Words of interface went down: at 390 from 78 to 59 with accounts off and 80 to 61 with accounts on, and at 1440 from 109 to 95 and 118 to 104.

**And By work, when it is empty (December 23, 2026).** Decided by the coordinating session in the owner's place: only the measured figures. The report opened to a bare title, which tells a person nothing, and now says "No works yet." On /stats/#by-work at 1440, words of interface go from 68 to 71 with accounts off and from 77 to 80 with accounts on. At 390 no ceiling moved.

**And Endless in Fireworks (December 23, 2026).** The owner asked for "an endless mode for fireworks", and approved it with "bests of time and score should be made available". The coordinating session allowed the start screen the one choice more that this asks for: 17 controls in the first screen, from 16, at 390 and 1440 px in both builds. Its words do not rise, since the four shows are icons now and only the chosen one's name is shown.

**And two poems on the shelf (December 23, 2026).** Decided by the coordinating session in the owner's place: only the measured figures. The shelf (/picture-stories/) holds "The Owl and the Pussy-Cat" and "Ozymandias", each a title and who it is for: 62 words at 390 and 98 at 1440, 64 and 107 with accounts; 2.6 screens at 390, for a second row of covers; and 13 controls in the first screen at 1440.

**And the names on the drawn keyboard (December 23, 2026).** The owner saw the names run past their keys on a phone and asked for them smaller. They now fit the cap, under 12 px where the drawing is small, so they are no longer counted as small text unless they are under 6 px. `npm run onscreen-keyboard` holds each one inside its cap and at 6 px or more.

**And Biology's fourth unit (December 23, 2026).** Decided by the coordinating session in the owner's place: only the measured figures. Subjects (/courses/) has one unit more: 65 words at 390 and 101 at 1440, 67 and 110 with accounts, and 14 controls in the first screen.

**And its fifth, Heredity (December 24, 2026).** Decided by the coordinating session in the owner's place: only the measured figures. Subjects (/courses/) has 70 words at 390 and 106 at 1440, 72 and 115 with accounts, and 15 controls in the first screen at 1440. The shelf is not to grow so for ever: each subject is to fold to one card with its progress before a second one joins.

**And each subject folded to one card (December 24, 2026).** Subjects (/courses/) came down to what it measures with Biology and Chemistry folded: 38 words at 390 and 74 at 1440, 40 and 83 with accounts, and 12 controls in the first screen. It had 70, 106, 72, and 115, with 14 and 15 controls.

**And the picture book beside them (December 23, 2026).** The shelf now holds five stories, so the raise for "I Saw a Ship A-Sailing" stands on top of the two poems': 69 words at 390 and 105 at 1440, 71 and 114 with accounts, and 14 controls in the first screen at both sizes, since a phone now shows all five covers there: the page is 1.7 screens tall at 390 where it was allowed 2.6.

**And Subjects (December 23, 2026).** Decided by the coordinating session in the owner's place, since the owner chose Subjects' place under Learn: only the measured figures. Learn's page (/menu/learn/) has one control more in the first screen at both sizes, to 24, and one word more at 1440, to 95, and 104 with accounts. Everything in Learn (/menu/learn/all/) has one word and one control more at 1440: 139 and 50, 148 and 50 with accounts. The whole guide on one page (/guide/all/) has one word more at 1440, the new article's name in its list of contents: with Skyline Guard's two, 645, and 812 with accounts. Subjects (/courses/) and the page that plays a unit (/courses/unit/), which are new, have first ceilings as measured. On a phone Learn's page now scrolls by one row at most, which `check-menu-coverage` holds

**And the guide from A to Z (December 23, 2026).** Decided by the coordinating session in the owner's place: only the measured figure. `/guide/a-z/` at 1440 px with accounts on is 17.7 screens tall, from 17.5, for the names of the articles on Skyline Guard and Subjects.

**And two units more (December 23, 2026).** Decided by the coordinating session in the owner's place: only the measured figures. Subjects (/courses/) lists Making proteins and DNA and genes after The cell, a title and an age apiece: 64 words at 390 and 100 at 1440, 66 and 109 with accounts, and 13 controls in the first screen at both sizes, from 11.

- `/authors/?a=charles-dickens`, 9 wrapped titles at 390, from 8 (December 24, 2026, decided in the owner's place): one more book, whose title takes two lines, and a title is never cut.
- `/authors/?a=charles-dickens`, 10 wrapped titles at 390, from 9, and one title said twice, from none (December 26, 2026, decided by the coordinating session in the owner's place): _Pictures from Italy_ has no picture, so its plain cover carries its title beside the row's own. And `/library/page/1/`, 18 controls in the first screen of a phone, from 17, since another book now stands there; its pager no longer grows with the library.

**/courses/unit/ (releases 841 to 843).** The age a unit is for moved from the Subjects page, which lost 32 words, to the unit's own first page, which gained four: 48 and 84 words, 50 and 93 with accounts, the camp footer's six among them. The coordinating session allowed it in the owner's place (December 24, 2026).

**The fires and the camp together (December 24, 2026).** The camp footer adds up to six words and half a screen to every page, so /practice/keep-the-fire/ holds the sum of the two: 64 and 100 words, 66 and 109 with accounts. Its height at 390 with accounts is the sum as well, 2.2 screens, as it already was without them. Nothing else is raised.

**Three information windows (December 24, 2026).** Allowed by the coordinating session in the owner's place. How missions work has two controls in the first screen at both widths, from one; How the Pay book works has two at 390, from one; and How the board works has three at 390, from two. The words of each fell, since it now opens with the guide's own first words, and so More in the guide stands in sight where it had been below the first screen.

**And a third subject, Writing well (December 24, 2026).** Decided by the coordinating session in the owner's place, while they were away: only the measured figures, for one folded card. Subjects (/courses/) has 47 words at 390 and 83 at 1440, 49 and 92 with accounts, and 13 controls in the first screen. A unit more inside a folded card adds nothing there.

**And a fifth, Astronomy (December 24, 2026).** Decided by the coordinating session in the owner's place: only the measured figures, for one folded card. Subjects (/courses/) has 14 controls in the first screen at 390, from 13, and is 2.3 screens tall at 1440, from 2 (2.1 with accounts). Its words went down: 43 at 390 and 79 at 1440, 45 and 88 with accounts. Two cards to a row would have shortened the page and put every card in the first screen, so it was left as one.

**And a sixth, How computers work (December 24, 2026).** Decided by the coordinating session in the owner's place: only the measured figures, for one folded card. Subjects (/courses/) has 46 words at 390 and 82 at 1440, 48 and 91 with accounts, and is 2.5 screens tall at both, from 2.3. The controls in the first screen stay as they were.

**And its cards two to a row (December 26, 2026).** Decided by the coordinating session in the owner's place, since the page will hold more subjects yet: from 1024 pixels up, two folded cards share a row, and an open one has a row to itself. Subjects (/courses/) with seven cards is 2 screens tall at 1440, from 2.5. Its words had gone down before this and are now held there: 35 at 390 and 71 at 1440, 37 and 80 with accounts.

**And Star by Star (December 23, 2026).** Decided by the coordinating session in the owner's place: only the measured figures, for one more tile and one more line in the guide's contents. The Games page (/games/) has 20 controls in the first screen at both sizes, from 19, and 22 with accounts, from 21; at 1440 it has 99 words, from 96, and 111 with accounts, from 108. The whole guide (/guide/all/) at 1440 has 656 words, from 653, and 823 with accounts, from 820. The game's own page (/practice/star-by-star/), which is new, was allowed 103 words at 390 and 139 at 1440. Under the owner's rule of fewer words it was cut before its release: its ceilings are 81 and 117, and 83 and 126 with accounts.

**And its nights (December 24, 2026).** Decided by the coordinating session in the owner's place: up to the measured figures, and only for what was left once the page was cut again. Star by Star (/practice/star-by-star/) has two modes more, a night in the north and one in the south, and so 15 controls in the first screen, from 12, at both sizes and in both builds. Nothing else rose. The list under the chart now holds only the constellations found and the next three, so the page does not grow with the sky, and its words went down: 72 at 390 and 108 at 1440, from 81 and 117, and 74 and 117 with accounts, from 83 and 126.

**And its Daily (December 24, 2026).** Decided by the coordinating session in the owner's place: only the measured figure. Star by Star (/practice/star-by-star/) has a fourth mode, and so 16 controls in the first screen, from 15, at both sizes and in both builds. Its words went down again, since the chart's heading is now "The sky": 70 at 390 and 106 at 1440, from 72 and 108, and 72 and 115 with accounts, from 74 and 117. The privacy page names the new daily game and has no more words than before.

**Star by Star and the camp together (December 24, 2026).** The camp footer and the row of four pictures change what Star by Star (/practice/star-by-star/) measures. The footer's rise is the owner's (December 23, 2026), by the measured amount: 71 words at 390 and 107 at 1440, from 70 and 106, and 73 and 116 with accounts, from 72 and 115; and 3.2 screens at 390, from 2.6, and at 1440 2.4 screens, from 2, or 2.5 with accounts. The Games page (/games/) at 390 has 63 words, from 60, and 68 with accounts, from 65: the three words of the game's name on its tile. That page had room for them until the train's ceilings were set to what it measured.

**And Profile and data (December 24, 2026).** Decided by the coordinating session in the owner's place: 20 controls in the first screen at 390 in both builds, from 19. Shorter words above let one more switch into sight, and nothing was added.

**And What's new (December 24, 2026).** Decided by the coordinating session in the owner's place: 3.6 screens for each 1,000 words at 1440 with accounts, from 3.462, and 5.081 at 390, from 4.957. The newest entries hold about 45 words each, where the older ones held 67, and a short entry has the same title and spaces as a long one. Shorter entries are what the owner asked for.

**And the newest games (December 25, 2026).** Decided by the coordinating session in the owner's place: only the measured figures, for games added since the ceilings were set. The Games page (/games/) has 21 controls in the first screen at 390 without accounts, from 20, and 24 at 1440, from 20 (26 with accounts, from 22); it stands 2.5 screens tall at 390, from 2.3 (2.6 with accounts). World by World has 18 at 390, from 16, and 23 at 1440, from 17, since each world found stands in its row. Settings, Sound has the games' music: 21 controls at 390, from 20, and 2.9 screens, from 2.7. The guide's A to Z holds the new games' terms: 17.6 screens at 390, from 17.3, and 15.1 at 1440, from 14.8 (21.2, from 20.9, and 18.3, from 18, with accounts). Today has 18 controls at 1440 without accounts, from 17, for the picture of the day. What's new takes 3.58 screens for each 1,000 words at 1440 without accounts, from 3.499, since its newest entries are shorter. Poetry is 4.3 screens tall at 1440 with accounts, from 4.1: its list leaves out the poem of the day the site was built, so it has one row more on a day whose poem is not a well-known one, and nothing was added.

**And the Account page, signed out (December 25, 2026).** Decided by the coordinating session in the owner's place: 16 controls in the first screen at both widths, from 11, since the owner asked that somebody who comes back be offered the ways to sign in at once, where an age question stood before them (release 953). Its words fell to 47 at 390, from 120, and to 90 at 1440, from 163.

**And the Games page in play (December 25, 2026).** The owner asked for a moving picture of every game on the Games page (/games/), and of the trial wrote "Yes all 16 same size and moving". The height that follows was decided by the coordinating session in the owner's place, at the measured figures: 3.7 screens at 390, from 2.5 (2.6 with accounts), and 2.2 at 1440, from 2 (2.3 with accounts, from 2.1). Its words and its controls stay as they were.

**The site's keyboard is counted by itself (December 26, 2026).** Decided by the coordinating session in the owner's place. On a phone the site's own keyboard now stands on every page with a test, and the bar over its keys put those pages two controls and up to three words over. A page's ceilings are for the page, and a phone's own keyboard was never in them; so the letter keys and the bar are both left out of a page's words and controls, wherever the site's keyboard stands. In exchange `check-calm` holds the keyboard to a ceiling of its own, which only goes down (`scripts/lib/calm/keyboard-ceiling.json`): the controls and words of its bar, in every mode, and the share it takes of a screen of 390 by 844 and of 320 by 568. As measured: 2 controls (Close, and the gear for size and shape; the list of layouts lies clear over its own name, and is counted as the name's words), 3 words, and 0.305 and 0.4 of the screen. An element counts as the keyboard's only inside `aside.vkbd`, and only if it is one of the keyboard's own parts: nothing of a page may be moved in there to escape the count, and the gate finds it if it is. Its controls that are too small and its text that is too small still count against the page.

**And the new home page, before it opens (December 26, 2026).** Decided by the coordinating session in the owner's place: /welcome/ stands 3.8 screens at 1440 without accounts, from 3.6, and 3.9 with them, from 3.8, since its games are four to a row there, so that the words in their pictures can be read. Its ceilings are set for good when the page is finished.

**And the Race page, signed out (December 26, 2026).** Decided by the coordinating session in the owner's place: 14 controls in the first screen of /race/ with accounts, from 13, at both widths. The one more is Make a race, which a person with no account had to sign in for before release 996; the owner asked that a race be extremely easy to make.

**And the Subjects page (December 26, 2026).** Decided by the coordinating session in the owner's place: 16 controls in the first screen of /courses/ at 1440, from 13, in both builds. Its cards stand two to a row there, so the page is 2 screens tall, from 2.5, and more of what it held is in sight; nothing was added.

**And What's new (December 26, 2026).** Decided by the coordinating session in the owner's place: 15 controls in the first screen of /changelog/ at 390 and 22 at 1440, from 11. Each title is a control now, since it opens its entry, where whole entries stood before; the page is three phone screens tall, from more than seventy.

**And the titles of a day's news (December 26, 2026).** Decided by the coordinating session in the owner's place: calm counts the titles of one day's list on /changelog/ as one control, as it counts the days of the calendar, and the ceilings go down to what is then measured: 15 controls in the first screen at both sizes, from 15 at 390 and 22 at 1440. The reason: a gate must not rest on the length of a day's news. The list must behave as one: a list with a name, and in each entry one title that opens it, a heading that a screen reader can step to, in reach of Tab. A list that is not so counts every title and fails (`scripts/lib/calm/measure.mjs`, a day's list).

**And its eighth card, Music (December 26, 2026).** Decided by the coordinating session in the owner's place, since a card is the thing the page is for. On a phone two folded cards now share a row too, the picture above and the name below, so Subjects (/courses/) with eight cards is 2.4 screens tall at 390, from 2.5 with seven, and is not to rise. Each new subject may raise the words by its own name and nothing more: 36 at 390 and 72 at 1440, 38 and 81 with accounts. The controls in the first screen are 17 at both sizes, from 14 and 16: more of the cards are in sight, and one is new.

**And its ninth, The body (December 26, 2026).** Decided by the coordinating session in the owner's place: 18 controls in the first screen of /courses/ at 390 and at 1440, from 17, in both builds, for nine subjects. The words rise by the subject's own name and nothing more, as for Music: 38 at 390 and 74 at 1440, 40 and 83 with accounts. Three folded cards stand in a row now, so all nine are on the first screen, and the page is 2.3 screens tall at 390, from 2.4 with eight.

**And First keys, on a wide screen (December 26, 2026).** Decided by the coordinating session in the owner's place: 15 controls in the first screen of /first-keys/ at 1440, from 13, in both builds. The page opens on a path, and its seven stops are the page: each is a place a child may press, and on a wide screen all of them show at once. At 390 the ceiling stays at 12, where a few stops show at a time and Voice and Sound stand on the sheet behind the i.

**And the Books page (December 26, 2026).** Decided by the coordinating session in the owner's place, from a drawing: /library/ is the search, the books begun, the ways into the library, and one shelf, where it was eight shelves and every book. Its controls may be 19 in the first screen of a phone, from 15 (20 with books begun), and 22 at 1440, from 20, since the ways in are what the page is for. Its height goes down from 27 screens of a phone to 2.3, and from 21.6 to 2 at 1440, and so do its ceilings; with two books begun it is 2.7 and 2.4, measured on their own (`library-begun`). The eight themed shelves are under Kind, and there is no Browse button. The fifth way in, Translated from, adds its two words to the page (40 on a phone and 76 at 1440 without accounts, 42 and 85 with them); a "Language" would have read as books in French.

**And First keys, with twelve stops (December 26, 2026).** Decided by the coordinating session in the owner's place: 20 controls in the first screen of /first-keys/ at 1440, from 15, in both builds, since each is a place on the path and the path is the page. If the path grows past twelve stops, it becomes a second hill rather than a fuller one.

**And Off the Earth (December 26, 2026).** Decided by the coordinating session, and not by the owner: "A new game takes a tile the size of every other (the owner, December 25, 2026), and one line in the guide's contents." Only the measured figures. The Games page (/games/) has 65 words at 390 px, from 63, and 101 at 1440, from 99; with accounts, 70 from 68 and 113 from 111, and it is 4 screens tall at 390, from 3.7, and 2.5 at 1440, from 2.3, since the eighteenth tile begins a row. The whole guide on one page (/guide/all/) has 658 words at 1440, from 656, and 825 with accounts, from 823.

**And the chapters of Off the Earth (December 26, 2026).** Decided by the coordinating session in the owner's place, for the two rows of its two chapters alone, each a small picture and a name: /practice/off-the-earth/ has 36 words at 390 px, from 35, and 72 at 1440, from 71; with accounts, 38 from 37 and 81 from 80; and 14 controls in the first screen, from 12. It is not a standing rise. From the third chapter the list may not make the first screen busier: it becomes one strip of the chapters' pictures, with the name of the one chosen, or something as quiet.
