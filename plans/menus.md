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

## The owner's third answer (November 22, 2026): full-width rows

The chips were built, then a grid of buttons three to a row. The owner: "The chips are ugly ... Let's just not do chips." Asked how to list the links instead, the owner chose **full-width rows: one link per row with a chevron, under each group's title, as Settings looks. Library and Play may scroll a little on a phone.** So the one-screen rule (answer 4, plans/quiet.md standard 11) no longer holds for menu pages: a menu page lists every link, two presses from the bar, and it may scroll.

The owner also said: "I don't [like] the section called 'the whole site'; it doesn't make sense." Library's first group (Today, Shelves and, with accounts, This season's book) is called **Browse**; its id stays `site`, so its anchor and the redirect of its old group page hold. And: "Shorten some of the button names, no cut off text or wrapping." With full-width rows every label and its value fit one line at 390 px, so no label was shortened; `check-menu-coverage` J fails if one wraps or a value is cut short.

## As built (release 125, November 22, 2026)

- **Section pages.** `/menu/<section>/` (`src/menu.njk`) lists every link of the section again. Each group is a region under its title (an `h2`), with the group's id as its id, so `/menu/library/#long` opens Library at Long texts. The groups' lines are not on the page: they stay in the header's panel and in the data. The filled button stays above the groups (Start typing; Start lessons, then Next lesson). On You, the head and, signed out with accounts, the one Sign in row stay above the groups, and People goes with its links while signed out.
- **Rows** (the owner's third answer). A group's links are rows of the grouped list (`.glist__rows`, `.glist__row`, `components/grouped-list.css`), as Settings looks: the label at the left, the value the browser writes at the right, and a chevron (N3); 48 px tall on a touch screen and as wide as the list. The values are those of the section pages before release 119: Stats' streak, level and best speed, who is signed in beside Account, Your picture's disc and name, the Inbox's and the owner's Desk counts (`desk-row.js`), and on Play with accounts what `lb/compete-values.js` writes. Chips (`.glist__chips`, `.glist__chip`), built first, and then a three-column grid of buttons, were taken out the same day; their CSS is gone. Signed out, the first row shown after a hidden one (Messages after the Inbox, Settings after Account) has no hairline over it (`components/social.css`).
- **Group pages.** `src/menu-group.njk` is gone, with `groupPages`, `page.rows` and `page.flat` in `src/_data/navigation.js`. The panel keeps its own `single` for a group of one link. `src/_redirects` sends each of the 21 old addresses (every group of the build with accounts), with and without its slash, to `/menu/<section>/#<group>` with a 301. `nav-current.js` puts only `/menu/<section>/` in a section.
- **Scrolling.** Practice, Learn and You (signed out) are about one screen; Library and Play scroll a little on a phone, as the owner allowed. Since December 23, 2026 Learn's page scrolls by one row at most, for its link to Subjects (decided by the coordinating session in the owner's place). The main area is as tall as the list, and the footer follows it (`pages/section-page.css`).
- **Gates.** `check-calm` F: every link two presses from the bar (`MAX_PRESSES` 2 in `scripts/lib/calm/pages.mjs`), every menu page measured at 390 (it may scroll; its height is held by its ceiling), and only the section pages measured; the group pages' ceilings were deleted. `check-menu-coverage` H walks two presses on a phone; J reads the rows (a label, a value where one shows, a chevron, as wide as the list, at least 48 px on a touch screen, no label wrapping and no value cut short at 390), the groups' regions and anchors, and the redirects.

## The owner's later decisions (November 22, 2026): Play and Compete, You in the menu, columns again

The same day, after the rows were built, the owner decided, in this order:

1. "I like Compete better than Play." Compete comes back as a section, then, replacing part of that: "Since we are removing the You button make the new button Play and the other button Compete. So it will be Practice, Learn, Library, Play, Compete." **Play** (`/menu/play/`, `gamepad-2`) holds the games alone, in both builds: every game of `src/_data/games.js`, Typing Race too, and All games (the cap of release 121 goes; `check-menu-coverage` G lets Play's Games hold more than six). **Compete** (`/menu/compete/`, `trophy`, accounts only, as before release 119) holds Duels (Open duel), Leaderboards (Leaderboards, Ranked runs, Rating, Most improved, Weekly leagues) and This week (Weekly hour, Your rival). Without accounts Compete has nothing to hold and is not built.
2. "Combine the You and the hamburger menu." The owner chose "You goes into the menu": the phone's bar loses its You tab, and the phone menu holds You's groups as rows, with the values the You page shows (the Inbox's count, Stats' line, who is signed in) and, signed out with accounts, one Sign in row. The bar is Practice, Learn, Library, Play and, with accounts, Compete, the tabs sharing the width. The inbox's dot moves from the You tab to the Menu button, whose name then says "Menu, new in your inbox". `/menu/you/` stays a page, and on a computer You stays an icon button (the person's picture or letter when signed in), never the word.
3. "Teams, classes and families doesn't seem to fit the Compete theme. Perhaps move that to Learn." Together (Groups, Teams, Classes, Families; accounts only) is Learn's last group; `/groups/`, `/teams/`, `/classes/` and `/families/` mark Learn, and their back links go to Learn.
4. "Rework the desktop navigation, I don't like it the way it is. You can go back to the previous method we used." From 768 px a section's panel shows all its groups side by side as columns, each title over its links, every link in view, one press to any page, as from release 76 to release 118 (plans/boards.md, M.6). The two-pane panel (group buttons with their lines, the 90 ms hover, Right and Left between groups and links) and its CSS are gone; Up, Down, Home and End move through the links again. The groups' lines stay in the data.
5. A Settings icon button (Lucide `settings`, 44 px, a plain link to `/settings/` that opens Settings over the page) sits just left of You from 768 px, so the tools are Search, Settings and You, and just left of the Menu button on a phone (on the test's page it gives way to the test's controls, as Search does, and stays in the menu). This reverses plans/quiet.md N6's "two tools at the right and no more" for Settings. On a phone under 390 px, while the labeled Sign in shows, there is no room for both, so Settings is then in the menu only; on a tablet (768 to 1023 px) the section buttons drop their chevrons so five sections, Sign in and three tools fit. Settings is the data's one `headerButton`, so You's panel leaves it out; the phone menu keeps it in You's Account group.

## As built (release 125, the later decisions)

- **Data.** `src/_data/navigation.js`: Play's Games lists `GAME_ROWS`, every game; Compete is a section only with accounts; Together is Learn's. `barSections` is every section page but You's, for the bar and the phone menu's section rows. Settings has `headerButton: "settings"`; `page.panel` has no `single` or `flat` any more.
- **Addresses.** `nav-current.js`: the games and `/games/` are Play's; the boards, ranked runs (and a ranked address), the rating, most improved, the leagues, the weekly hour, your rival and `/d/` are Compete's; groups, the group boss, teams, classes and families are Learn's. `src/_redirects` no longer sends `/menu/compete/` to `/menu/play/`; the old addresses `/menu/play/duels/`, `/leaderboards/` and `/week/` go to `/menu/compete/#<group>`, and `/menu/play/together/` to `/menu/learn/#together`.
- **Header.** `partials/nav/header.njk`: the section buttons, then Sign in (accounts, signed out), Search, Settings, You and, on a phone, Menu. The panels are release 76's columns again (`nav.js`, `navigation.css` as they were before release 119, with `section-panel--<groups>` for the tablet's three-to-a-row rule).
- **Phone.** `partials/nav/tab-bar.njk` reads `barSections`; `partials/nav/phone-menu.njk` holds Search, the Sign in row, You's groups (`partials/menu/rows.njk`, `row(i, "you", true)`: Your picture is a plain row there), Sound and Dark theme, Install the app, and More. The menu now scrolls on a phone.
- **Gates.** `check-bottom-bar` (the tabs, the header's tools, the menu's rows), `check-menu-coverage` (C, F, G, H, J: Compete, Settings as a header button, the games, the phone menu's rows, the redirects), `check-menu-subtext` (E and F: columns, the phone menu), `check-keyboard-paths` K (release 76's panel keys, the Tab order with Settings), `check-nav-scroll`, `check-header-panels`, `check-signin-button`, `check-inbox` (the dot on Menu), `check-stats-load` (Menu, then Stats), `check-you-picture`, `check-quiet-header`, `check-overlay-panels`, and the gates that read Play's page for Compete's rows or the Together rows.

## As built (release 128, November 22, 2026): Settings in short pages

- **The list.** `/settings/` is the list of Settings' groups, nine without accounts and ten with them, a 44 px row each with the group's name and a line saying what it holds (`src/_data/settingsGroups.js`), under Find a setting. It is a menu page: `check-calm` F holds it to one phone screen, 390 by 844, in both builds. Ten rows with a line each fit only with the room under the list and the footer's top margin made smaller on this page, and the search's label read by a screen reader rather than shown (the field's placeholder says it). Show only changed went: a changed setting's Reset now shows on its page.
- **The pages.** Each group is `/settings/<group>/`, made of the same parts, so every control keeps its id. Settings at the top goes back to the list; a picker one level down is one press more.
- **Find a setting** looks through every setting's name, choices, search words, the words it used to show and the names it had (`/data/settings.json`, written from the built pages), and a match opens its group's page focused on it.
- **Old addresses.** `/settings/#<id>` is sent on to the page that holds the id, from a map written into `/settings/` at the end of the build; the Settings dialog reads the same map and moves between the list and the group pages in place. `check-anchors` reads every Settings page, and `check-settings-pages` holds the pages to the ids each group held before.
