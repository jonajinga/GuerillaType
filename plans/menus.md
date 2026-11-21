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
