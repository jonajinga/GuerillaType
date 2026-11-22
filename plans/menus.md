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

## As built (release 125, November 22, 2026): Settings in short pages

- **The list.** `/settings/` is the list of Settings' groups, nine without accounts and ten with them, a 44 px row each with the group's name and a line saying what it holds (`src/_data/settingsGroups.js`), under Find a setting. It is a menu page: `check-calm` F holds it to one phone screen, 390 by 844, in both builds. Ten rows with a line each fit only with the room under the list and the footer's top margin made smaller on this page, and the search's label read by a screen reader rather than shown (the field's placeholder says it). Show only changed went: a changed setting's Reset now shows on its page.
- **The pages.** Each group is `/settings/<group>/`, made of the same parts, so every control keeps its id. Settings at the top goes back to the list; a picker one level down is one press more.
- **Find a setting** looks through every setting's name, choices, search words, the words it used to show and the names it had (`/data/settings.json`, written from the built pages), and a match opens its group's page focused on it.
- **Old addresses.** `/settings/#<id>` is sent on to the page that holds the id, from a map written into `/settings/` at the end of the build; the Settings dialog reads the same map and moves between the list and the group pages in place. `check-anchors` reads every Settings page, and `check-settings-pages` holds the pages to the ids each group held before.
