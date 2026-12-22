# The service mark, the Pay book and the Service book

Decided by the owner on December 7, 2026. Nothing here is built yet.

## The owner's words

- On a screenshot of the picture menu: "I think we need an icon for service points and for service points to go below the guerilla coins here and elsewhere it makes sense."
- On the hourglass: "No I don't like the hourglass icon ... I want something custom like the GuerillaCoin."
- From the board of four (punched card, field logbook, canteen, banana crate): "I like the field logbook but I want to see the gorilla face (subdued like the GuerillaCoin) on it first. Additionally I'd like when a user clicks on that they are brought to a dedicated 'service log' showing when how quantity they earned and what not. Same for the GuerillaCoin, when clicked on they should see a detailed log of what they earned perhaps even spent etc. make it all world class/best in class."
- On the second board: "make the face easier to see but also reduce its total size on the notebook because it overflows the notebooks boundaries a bit."
- On the third board: "Approved." The order (the mark first, then the two books) and the names "Pay book" and "Service book" are approved too.

## The mark (approved drawing)

- The drawings are on the branch `art/service-mark`, at commit 3be4c08bd, in `art/service/`:
  - `draw-logbook.mjs` writes `logbook-face-16.svg`, `-24`, `-48` and `-96`;
  - `board-logbook.png` is the approved board.
  - The earlier boards (`board.png`, four candidates) are kept for the record.
- **What it is:** an olive field logbook with a brass corner and a short pencil in its spine.
  - The coin's own gorilla is pressed into the cover in a deep olive on a lighter olive disc, with a pale sage for the lit parts.
  - The face sits wholly inside the cover, with a margin at every size.
  - At 24 px it reads as the brow band and the light muzzle. At 16 px only the muzzle's light mark remains.
- It is a picture, not an icon (CLAUDE.md, the icon rule), like the GuerillaCoin.
  - Its colors are its own, and it must read in both themes (art/STANDARD.md, section 1).
  - Each size is its own drawing.
- Serve it the way the coin is served: a drawing in lib/og with the sizes inlined. Check that the 48 px file stays under the item budget (it was about 4.5 KB before the last change).

## Release A: the mark and the layout

1. **The picture menu** (`partials/nav/picture-menu.njk`, `picture-menu-card.js`):
   - **Right column:** the coin and its count on the first line, the logbook and this week's service points under it, right-aligned on one edge.
   - **Left column:** rank, codename and level only. The line "N service points this week" leaves the left column.
   - **The words:** "service points this week" go into the link's accessible name and its tooltip.
   - **Links:** the coin links to the Pay book, the logbook to the Service book.
2. **The You page header** (`partials/you/header.njk`): the same pair, coin over logbook.
3. **A public page:** the same pair, when the person shows their service points (Show my service points, under You, Your public page).
4. **The results card's earned line:** the logbook in place of the words "service points".
   - With accounts, this takes the card face back to its old word ceilings.
   - Lower `scripts/lib/calm/ceilings/results-card.json` with `CALM_WRITE=1`. The owner raised it by 2 words for release 342 on that understanding.
5. **The results card's Service line, Stats under Progress, and the Service board:** the logbook beside the line, the heading and the column title.
6. **The guide and help text** keep the words "service points". The mark never stands alone where something is being explained.

Gates: picture-menu, one-insignia, results-card, practice-shift, service, calm, voice, theme-grid, screen-reader, tooltips and no-cut, in both builds. Add a check that the mark reads in both themes, as for the coin.

## Release B: the Pay book and the Service book

Design board first, for the owner's approval, then build.

**Two pages under You:** the Pay book (coins) and the Service book (service points). Tapping the coin or the logbook anywhere opens the matching book. Both books have:

- **A summary at the top:**
  - Pay book: balance, earned, spent, and traded or sold.
  - Service book: this week, last week and all time, with how far you are from the next coin milestone.
- **A dated list:** newest first, grouped by day. Each entry shows what happened, how much, and the running balance after it. Each entry links to its source: the achievement, the mission, the Supply Depot item, the quarters purchase, the trade, or the run with its replay.
- **Filters:** All, Earned and Spent, plus the kind of entry (missions, achievements, supply drops, service milestones, the Depot, quarters, trades).
- **For the Service book:** a weekly chart of the last twelve weeks, with each week's coin milestones marked and a line where the weekly cap of 100 coins was reached.
- **Download:** a CSV of the book, as runs already offer.
- **The house standard:** both themes, the keyboard, a screen reader reading each as a table, no layout shift, calm ceilings, and every sentence true in both builds. Both books work without an account, since coins and service points are counted in the browser either way.

**Where the data comes from:**

- **The Pay book** is built from `ledgerOf` in `engine/depot.js`:
  - earned ids (missions and service milestones carry their period in the id);
  - drops with their day;
  - bought, sold and trades with their time;
  - quarters spending (`engine/quarters.js`).
  - Achievements show by the day they were first counted where no date was kept.
- **The Service book:** today the profile keeps only each week's total (`profile.service`, `{ pts, ms, runs }` a week) and the last run's breakdown (`profile.serviceLast`).
  - From release B on, store each run's service points with the run itself, so the book lists run by run.
  - Older weeks show their weekly totals, which are exact.
  - Do not recompute old runs: the active time that service counts is measured during the run and not saved with it, so a recomputed number could disagree with what was credited.

### The board, approved

The owner approved the board on December 8, 2026, with these answers. Release 349 builds it.

- **The paths** are `/you/pay/` and `/you/service/`, not "books": `/you/books/` is Books together.
- **The download button** says "Export CSV", as the runs list does.
- **Without accounts**, You's page gets a Pay book row and a Service book row together in its Yours group, beside Stats and Personal bests.
- **With accounts**, the picture menu's coin opens `/you/pay/` and its logbook opens `/you/service/`, where the logbook opened `/stats/#service-points` before. The You page's head does the same.
- **On the results card**, the coin total and the service total inside Earned link to the matching book. The face's earned line stays one button that opens Earned.
- **Kind marks:** the medal (`depotArt.honor`) for achievements, the logbook for Service milestones, and Lucide `target` for missions, `package` for supply drops, `store` for the Supply Depot, `house` for quarters, and `arrow-left-right` for trades.
- **The coin drawing** goes on the Pay book's title and its Balance figure only, not on every amount.
- **A 44rem column** on a computer, so the four figures sit in one row.

**Data fixes, all approved:**

- From this release, store the time a mission or a Service milestone is first banked (`depot.banked`). Older entries sit at the end of their day, week or period, or now for a period still running. Store the time an achievement is first counted; an older one with no date sits under "Earlier".
- Keep the other trader's codename with each trade. Older trades read "Trade", with no name.
- List each purchase, gear and quarters, at its stored price, and at the catalog's only where no price was stored.
- The running balance counts back from the true balance (`ledgerOf`), so the top figure is always right.
- A new address opens one run in Stats: `/stats/?run=<id>`. It scrolls to that run's row and opens it, with its replay when the replay is kept (the last 50). An older run opens without a replay and says so in one short line.
- The Supply Depot's `#item-<id>` opens a gear item's shelf, as it already did for quarters and keyboard items.
- Store each run's service points with the run (`svc`) from this release. Earlier weeks list as one row each, the release week gets an "Earlier this week" row, and one quiet line under the list says "Runs before December 8, 2026 show by the week.", its date computed from the first run that carries its points.
- Service weeks start Monday 00:00 UTC. A week is labeled by its Monday, such as "Week of December 7".

**Screen readers:** each list is a list with headers, not a table, because a table's columns do not fit at 390 px. Each day is a heading, each entry a link, and its figures are said in words ("10 coins earned, balance 1,666 after"). The Service book's chart has a real table behind "Show as a table".
