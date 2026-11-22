# Menus that never scroll (release 108)

The owner asked on November 21, 2026 for shorter menus that never need scrolling, with more submenus where needed and at most three presses to anything. The design board is at https://claude.ai/artifact/T2cFQNiosmjbztBmLEX1Wr. It draws today's Library and three options: short lists one level deeper, tiles, and Settings in short pages.

## The owner's answers (November 21, 2026): A A A A A

1. **Short lists (A).** A section shows its groups only, at most six rows, each with a line saying what it holds. Each group opens its own short list. Library, then Long texts, then Books, is three presses.
2. **Play replaces Compete in the bar (A).** The bar is Practice, Learn, Library, Play and You. Play holds:
   - the games;
   - duels and races;
   - the leaderboards;
   - this week's events;
   - Together: groups, teams, classes and families.

   Learn keeps lessons, training, drills and challenges. The games leave Learn.
3. **Settings in short pages (A).** Settings is a short list of its groups. Each group opens its own page. Search at the top finds any setting and opens its page at it.
4. **The calm standard (A).** Two rules join plans/quiet.md and the calm gate:
   - a menu or section page fits one phone screen, 390 by 844, without scrolling;
   - nothing is more than three presses from the bar.

   Every page's ceilings are then measured again, once, from the new design.
5. **On a computer (A).** The same short lists, opening as a panel beside the page, so a computer never loses the page it is on.

## How it is built

- `src/_data/navigation.js` gains one more level: each section's groups become pages of their own, at `/menu/<section>/<group>/`. The section pages (`src/menu.njk`) show the groups.
- The bar's fourth tab becomes Play. `/menu/compete/` moves to `/menu/play/`, with a redirect.
- Settings: each group becomes its own page, at `/settings/<group>/`. `/settings/` lists the groups, with a search box over the settings' own names (`src/assets/js/util/settings-copy.js`). Old anchors such as `/settings/#look` redirect to the group's page. The anchors gate holds them.
- Gates change in the same commits: `menu-coverage`, `menu-subtext`, `calm` (the one-screen rule and the three-press rule), `anchors`, `settings-copy`, `bottom-bar` and `signin-button`.

## As built (release 119, November 21, 2026)

Answers 1, 2, 4 and 5 shipped together. Answer 3, Settings in short pages, is a release of its own, still to come.

- **The data.** Each group in `src/_data/navigation.js` has a `line`, written plainly and true in the build it is in (no count; `check-menu-coverage` G holds it to 64 characters, with no number and no stop at its end). Play's Games line is worked out from `src/_data/games.js`: "Every game, from Catch the Word to Star Shooter". The file works out `page.groups`, `page.rows`, `page.flat`, `page.panel` and `groupPages`.
- **Section pages and group pages.** `/menu/<section>/` lists the section's groups, a row each with its line under its title; the filled button stays above them (Start typing, Next lesson). Each group of two links or more has `/menu/<section>/<group>/` (`src/menu-group.njk`): the section's name to go back, the group's name, its own filled button where it holds one, and its links, with the values and signed-in rules the section pages had. Two cases the board did not draw: a group of one link in a build is that link's row (You's Account without accounts is the Settings row), and a section of one group (Play without accounts) lists its links on its own page. People, signed out, shows one Sign in row, as You does. The group pages are kept out of sitemap.xml; the section pages stay in it.
- **Play.** In both builds, in Compete's place, with the Lucide icon `gamepad-2`. With accounts: Games (Catch the Word, Boss Battle, Punctuation Storm, Star Shooter, All games), Duels and races (Typing Race, Open duel), Leaderboards (Leaderboards, Ranked runs, Rating, Most improved, Weekly leagues), This week (Weekly hour, Your rival) and Together (Groups, Teams, Classes, Families). Without accounts: the five games and All games. Typing Race sits with the duels where there are duels, so the Games group keeps to six links; Your rival stays in This week, where it was since release 76, since a rival is paired a week at a time and This week would otherwise hold one row. `/menu/compete` and `/menu/compete/` redirect to `/menu/play/`.
- **Learn** keeps Lessons, Training, Drills and Challenges.
- **The calm standard.** `plans/quiet.md`, standards 11 and 12, held by `check-calm` F.
- **On a computer.** The header's panel is two columns: the groups, each a button with its title and its line, and beside them the links of the group in focus. Hover (after a short wait, so a pointer on its way to the links does not switch groups), focus or a press shows a group's links; the first group's show when the panel opens. Up and Down move through the groups, Right goes into a group's links and Left comes back, Home and End go to the ends, and Tab goes through a group's links before the next group. Still the disclosure pattern, not an ARIA menu. In You's panel, Settings sits after the groups with Sound and Dark theme, always in view, since it opens over the page (`panelTool` in the data).

## The owner's decision (November 22, 2026): two presses again

"I'm not a fan of the new menus. I'd like to go back to the two click guidance. We can probably place two or three modes/links on the same row using chips (small chips if need be)."

Asked two questions, the owner answered:

- Play stays in the phone's bar (Practice, Learn, Library, Play, You), holding the games, duels, leaderboards, this week and together, as release 119 made it.
- On a computer the header keeps the two-pane panel of release 119: the groups on the left, the chosen group's links on the right.

So answer 1's group pages go, and answer 4's three-press rule becomes two presses for a menu's links on a phone: a tab, then the link. The one-screen rule stays, as an aim the chips are built to meet.

## As built (release 125, November 22, 2026)

- **Section pages.** `/menu/<section>/` (`src/menu.njk`) lists every link of the section again. Each group is a region under its title (an `h2`), with the group's id as its id, so `/menu/library/#long` opens Library at Long texts. The groups' lines are not on the page: they stay in the header's panel and in the data. The filled button stays above the groups (Start typing; Start lessons, then Next lesson). On You, the head and, signed out with accounts, the one Sign in row stay above the groups, and People goes with its links while signed out.
- **Chips.** A group's links are chips (`.glist__chips`, `.glist__chip`, in `components/grouped-list.css`, part of the grouped list): the tinted, rounded box of a row, no chevron and no icon. Each looks 36 px tall and answers a press over 44 px: its `::after` reaches 4 px over its top and bottom, half the 8 px between two lines, so no two targets overlap (plans/quiet.md, standard 2, and its rule that small buttons keep their look with the area that answers a press widened to 44 px; the plans allow no target under 44 px for a control, so the WCAG 2.5.8 spacing exception was not used). The whole of it is the link. A chip is as wide as its label and note, always over a quarter of its line, and grows to fill the line, with 8 px between two; so a line holds three short labels, two longer ones, or one long one, and the lines end together. The labels are 14 px. A label never wraps; a note too long for the line goes under the label, cut short with an ellipsis.
- **Notes.** A note is inside the link, after the label, in the muted ink a size smaller, so a screen reader reads it with the name ("Stats, 12-day streak, level 4, best 64 wpm"): Stats' line, who is signed in beside Account, Your picture's name and its disc before the label, and on Play with accounts the values `lb/compete-values.js` writes. The Inbox's count, and the owner's Desk count (`desk-row.js`), is a badge: the same words ("3 new") on the accent's fill.
- **Group pages.** `src/menu-group.njk` is gone, with `groupPages`, `page.rows` and `page.flat` in `src/_data/navigation.js`. The panel keeps its own `single` for a group of one link. `src/_redirects` sends each of the 21 old addresses (every group of the build with accounts), with and without its slash, to `/menu/<section>/#<group>` with a 301. `nav-current.js` puts only `/menu/<section>/` in a section.
- **One screen.** Every section page fits 390 by 844 in both builds. To make room, a section page has 24 px under its list and 32 px over the footer (`pages/section-page.css`; elsewhere 72 px and 104 px), 12 px between two groups, and 16 px under the filled button.
- **Gates.** `check-calm` F: every link two presses from the bar (`MAX_PRESSES` 2 in `scripts/lib/calm/pages.mjs`), every menu page one screen at 390, and only the section pages measured; the group pages' ceilings were deleted. `check-menu-coverage` H walks two presses on a phone; J reads the chips (size, spacing, at most three to a line, inside the list, the note inside the link), the groups' regions and anchors, and the redirects.
