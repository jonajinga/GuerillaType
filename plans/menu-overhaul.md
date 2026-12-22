# The menu overhaul

The owner asked on December 9, 2026 for "a world class/best in class overhaul of our menu systems (header/bottom mobile navbar, you menu)", to "meet our Apple design standards" and be "a great easy to use menu system". This is the plan. Nothing in it is built. The design board is `notes/boards/menu-overhaul.html`; the audit's screenshots are in `notes/screens-menu-overhaul/before/`.

It builds on the decisions already made: the bar's tabs and the section pages (plans/menus.md, November 22), navigation the Apple way (plans/boards.md), your picture as the way to what is yours (release 200, November 28 and 29), and the card and tooltip rules of December 9 (plans/declutter.md on its branch). Where the plan would change one of those, it says so and poses a question.

## 1. The audit

Main at release 356 (`e310921d`), built both ways, opened as a visitor at 390 by 844 (touch) and at 1440 by 900, light and dark, signed out, and signed in with accounts. Twelve runs in all, each with the header, the bar, the menu your picture opens, its Settings window, the section pages, You's page, the header's panels, and the typing page during a run. Every control's box was measured.

### What is sound

- **Targets.** No control under 44 by 44 px on any menu, in either build or theme. The bar's tabs are 78 by 57 px with five tabs and 98 by 57 px with four; the menu's rows are 48 px on a phone and 44 px on a computer.
- **The bar.** Four tabs, or five with accounts, each a plain link to its section's page, the current one marked by a fill behind its icon and a heavier label, not by color alone. During a run it is gone (`data-hide="focus running"`); a dialog, a keyboard and print remove it too.
- **The header during a run.** On a phone it fades to 0.12 and holds Pause, End test and Restart; on a computer it fades to nothing and comes back on a mouse move. Your picture stays pressable.
- **The header's panels on a computer.** Each is 285 px tall and in view whole at 1440 by 900 and 1280 by 720; 10 to 19 links, every one a 44 px target.
- **Keyboard order.** Skip to content, the mark, the sections in the order seen, then your picture. Escape closes the menu and returns focus to your picture.
- **The section pages.** Plain links in two sizes, 24 to 26 links, 970 px tall on a phone (1.15 screens), as the owner allowed on November 22.

### What is wrong

| # | Problem | Measured | Screenshot |
|---|---|---|---|
| 1 | Signed out with accounts, the menu writes "Signed out" where a name goes, a status sentence, and Sign in is the last thing in the menu. | Sign in is the 21st of 21 controls. | `on-phone-dark-out-pm.jpg` |
| 2 | Signed in, the menu has no way to the account page, where a person signs out. | Your picture, Everything in You, Account: three presses. | `on-phone-light-in-pm.jpg` |
| 3 | Signed out, the menu offers Field Post and Friends, which need an account. You's page hides both. | Two rows that lead to a sign-in page. | `on-phone-dark-out-pm.jpg` |
| 4 | On a phone the menu fills the screen whatever it holds, with Close in the top right corner, the farthest place from a thumb. | Without accounts, 14 controls end at 520 of 844 px; 38 percent of the screen is empty. | `off-phone-light-out-pm.jpg` |
| 5 | One group name means two things. | "Yours" in the menu is Stats, Personal bests, Achievements and Dispatches. "Yours" on You's page is Pinned, Your collections, Highlights and notes, Your picture and Workbench. Dispatches, the site's news, is filed under what is yours. | `on-phone-light-in-pm.jpg`, `off-phone-light-out-menu-you.jpg` |
| 6 | Without accounts the menu shows nobody, though the browser holds a picture, a rank, a level and coins. The Pay book and the Service book are two rows there and two marks on the card with accounts: one thing, shown two ways. | No card in the build without accounts. | `off-phone-light-out-pm.jpg` |
| 7 | Search takes two steps and changes under the hand. "/" opens the menu with a field; the first key closes the menu and opens the search dialog. On a computer nothing in the header says the site can be searched. | Two surfaces for one act. | `on-desk-light-in-pm.jpg` |
| 8 | On a phone, Settings and Sound open a sheet over the menu's sheet. | Two dialogs open at once. plans/quiet.md, standard 6: no sheet opens another sheet. | `off-phone-light-out-pm-settings.jpg` |
| 9 | The arrow keys follow the page's order, not what is seen. | In two columns, Down from the last row of the left column goes to the top of the right one. Left and Right do nothing. | |
| 10 | The menu opens in 220 ms and closes with no motion at all. | | |
| 11 | The uneven columns leave holes. | Without accounts the left column has six rows and the right three. | `off-phone-light-out-pm.jpg` |

What repeats between the surfaces, and is left alone: the sections are in the header (from 768 px), the bar (below it) and the footer's directory, never two of the first pair at once. You's links are in the menu (13 of them) and on You's page (all 22 to 28); the menu's last row says so.

## 2. The proposal

### The bar: kept

No change to its tabs, order, size or behavior. Each was the owner's choice (five tabs, plain links to section pages, no tab opens a sheet), and the audit found no fault. The current tab's fill stays: the site's two inks are close in tone, so weight and ink alone would not mark it.

### The header: your picture, and Search beside it on wide screens

- **On a phone:** as now. The mark and the name, or the test's controls, and your picture.
- **From 768 px:** the mark, the sections, then a Search button (the Lucide `search` icon, 44 px, named "Search", its tooltip "Search" with the key "/") and your picture. It opens the site search at once. Reason: search covers the whole site, not what is yours, and a visitor at a computer has no sign that it exists. This reverses one part of release 200 (your picture as the header's one tool) for wide screens only, so it is open question 2.
- **"/" and Ctrl or Cmd and K** both open the site search directly, at every width. The detour through the menu goes (problem 7).
- The section panels are kept as they are, and gain Left and Right between their columns (problem 9).

### The menu your picture opens

One order and one set of names at every width and in both builds, from the top:

1. **Who you are.** With accounts and signed in: your picture (a link to Your picture, as the owner asked on November 29), your codename after your rank's insignia, the level under it, and at the right the coin and the logbook, each with its number, opening the Pay book and the Service book. Signed out with accounts: your picture, and **Sign in** in the name's place, a link with a chevron that keeps the id `header-signin` and the page it came from; "Signed out" is not written (problem 1). Without accounts: the picture, the rank and the level this browser holds, with the coin and the logbook (problem 6). Reason: every person opens the menu on the same thing, themselves, and the one action a signed-out person may want is first, not last.
2. **Search the site,** on a phone only if question 2 is answered yes. It is a button drawn as a field: a press opens the site search, with the menu closed (problem 7).
3. **Settings and Sound,** side by side, as now. Sound keeps its value, On or Off.
4. **News:** Field Post with its count (signed in), then Dispatches, side by side. Without an account, Dispatches alone. Reason: both are what has arrived for you; Dispatches leaves "Yours" (problem 5).
5. **Progress:** Stats, Personal bests, Achievements. The name You's page uses, "Your progress", without the word the menu's own name already says.
6. **People** (accounts only): Friends (signed in), Camps, Classes, Families.
7. **Gear:** Supply Depot, Your cache, Your quarters, and with accounts Trading Post.
8. **Everything in You,** and, signed in, **Account** beside it (problem 2). Install the app follows while the browser offers it.

Rows that need an account are left out for a person who is signed out, by the same rule You's page uses (`signedIn` in the data; problem 3). The Pay book and the Service book are the coin and the logbook in both builds, so their two rows leave the menu without accounts (one address once on a surface, `check-menu-coverage` F). Every link stays on You's page.

Counted: signed in with accounts, 15 links where there were 14 (Account is new); signed out with accounts, 12 where there were 15; without accounts, 8 rows where there were 10, with the card's three links new.

**On a phone it is a sheet as tall as what it holds,** rising from the bottom, with a small grabber and Close at its top. Measured on the board: 709 px of 844 signed in, 661 signed out, 526 without accounts. The page shows dimmed above it. It closes on a press outside it, on Close, on Escape, and on a drag downward of more than a third of its height or a quick flick; the drag is an extra, never the only way. Where the sheet would be taller than the screen (large text, a phone held sideways) it stops under the status bar and scrolls inside. Reason: rows and Close come into the thumb's reach, and the menu is as large as its contents (problem 4). This is open question 3.

**The groups stay in two columns on a phone,** as the owner approved on November 28 and 29, with the columns evened (three and three, or three and four; problem 11). The whole menu then fits one screen. One column is open question 1.

**Settings and Sound on a phone open in the sheet's own place:** the menu's rows give way to the window's controls under a Back button and the title, and Back or Escape returns to the menu with focus on the button that opened it. One dialog, not two (problem 8). On a computer the small window beside the menu stays, as it does not cover the menu.

**From 768 px** the menu hangs from your picture as now, 22 rem wide, with the same rows in the same order.

### Motion

- Opening: 220 ms, as now. Closing: 160 ms, the same path back (problem 10). The sheet follows the finger while dragged.
- Settings and Sound in place on a phone: a 200 ms cross-fade with a short slide.
- With reduced motion asked for, every one of these is instant, and the drag still closes.

### You's page and the section pages: kept

You's page keeps every link, its head and its groups. The section pages keep their layout. Neither showed a fault.

## 3. How it meets the standard

- **plans/quiet.md.** Standard 2: every control 44 px, 48 px rows on a touch screen. Standard 6: no sheet over a sheet. Standard 8: one row, one switch, one sheet; the sheet takes the shared sheet's radius, grabber and dimming. Decision 2: nothing is removed; every link the menu loses is on You's page, and no page loses its last link.
- **The Apple way** (plans/apple-sitewide.md; never named on the site or in What's new). A tab bar that changes place and never opens a sheet. A sheet that is as tall as its content, with a grabber, that a drag dismisses. An account menu that begins with the person. Navigation inside a sheet in place of a second sheet. Search as a control of the whole window. Plain rows with one icon and one line.
- **The card and tooltip rules of December 9.** No status sentence ("Signed out" goes; Sign in is an action). No fact twice (the Pay book and the Service book once, as marks; Sign in once). Counts as figures ("3" beside Field Post; a screen reader hears "Field Post, 3 new"). Every label on one line at 390 px, none cut: the longest, "Personal bests" and "Everything in You", measured on the board. The codename alone may wrap. The menu holds no sentence of explanation. Tooltips hold no action: the coin's and the logbook's stay as they are, and Search's tooltip names the key.
- **plans/icons.md.** Lucide only. One new use: `search` in the header.
- **plans/copy.md.** One word for one thing: Progress in the menu and Your progress on the page name the same group. Every sentence is true in both builds; Sign in, Field Post, People, Friends, Trading Post and Account are written only by the build with accounts.

## 4. Accessibility

- The menu stays a native modal dialog named "You". Focus goes to the dialog when it opens and back to your picture when it closes; opened by a key from the typing text, it goes back to the text.
- The groups keep their `h2` titles. The news pair and the foot are lists without a title, as the Field Post's row is now.
- Signed out, the first stop is the link "Sign in". The picture beside it stays a link named "Your picture".
- The Field Post's count is visible as a figure and spoken as "3 new" (visually hidden words, checked by a gate).
- Arrow keys: Up and Down move within a column; Left and Right move between columns on the same row; Home and End go to the first and last control. Tab keeps the page's order, which is the reading order: left column, then right.
- Settings in place on a phone: the title is the dialog's `aria-labelledby` while it shows; Back is the first stop; Escape goes back to the menu, and a second Escape closes it.
- The drag is never needed: Close is a 44 px button at the top of the sheet, and Escape and a press outside work as now.
- Forced colors: the sheet has a border; the grabber and the current row are drawn in `CanvasText`. At 200 percent text size and at 320 px wide every row still shows whole, wrapping where it must.
- The Search button is named "Search", has `aria-keyshortcuts="/"`, and is the stop before your picture.
- Hand tests to add to `notes/screen-reader-hand-tests.md`: VoiceOver on a phone (open, read the card, drag closed, Settings and back), NVDA on a computer (open, arrows across columns, Escape).

## 5. What each gate must newly assert

No assertion is weakened; each change below lands in the commit that changes the menu.

- **check-picture-menu.** A: from 768 px the header's tools are Search, then your picture (if question 2 is yes); below, your picture alone. B: the order above in each build and state; the card in the build without accounts, with the rank and level; signed out, the first link is Sign in with the id `header-signin`, the words "Signed out" are nowhere, and no row marked `signedIn` shows; signed in, Account is in the foot; the groups are named Progress, People and Gear; Dispatches is in the news pair; the columns differ by at most one row. C: the menu closes on a drag down from its top on a touch screen, and does not on a short one; Left and Right move between columns; the closing motion is 160 ms and none with reduced motion. D: "/" opens the site search with no menu open on the way. E and F, on a phone: opening Settings leaves one dialog open, shows Back, and Escape returns to the menu with focus on the Settings button. G: at 390 by 844 the sheet's top is below the header's bottom edge in all three states, its bottom is the screen's, Close is inside it, and nothing in it scrolls; at 844 by 390 and at 200 percent text it scrolls inside and Close stays in view; every label on one line at 360 and 390 px. H: no link lost, counted against You's data, as now.
- **check-header-panels.** A changes with the header's tools. New: Left and Right move between a panel's columns.
- **check-bottom-bar.** A: the header's tools by width. C: the bar is gone while the sheet is open and back when it closes.
- **check-menu-coverage.** F: no address twice in the menu, counting the card's links; the Pay book and the Service book are reached from the card in both builds. H: every page still within two clicks.
- **check-signin-button.** Sign in is the menu's first link signed out, carries the page it was pressed on, and is gone signed in.
- **check-screen-reader.** The dialog's name, the headings, "Field Post, 3 new", Sign in first, the Search button's name and shortcut.
- **check-keyboard-paths.** "/" to the search field in one step; the arrow keys in the menu and the panels.
- **check-quiet-header.** The Search button fades with the header during a run on a computer and returns with it.
- **check-no-cut and check-targets.** The menu's states added to their pages at 320, 390 and 1440 px.
- **check-anchors.** Unchanged ids: `picture-menu`, `section-button-you`, `header-signin`, `pm-search`, `pm-settings`, `pm-sound`, `pm-settings-open`, `pm-sound-open`. None is lost.

## 6. What calm should measure

- `open-picture-menu`: its ceilings are lowered to what is built. Expected: `screens` from 1 to about 0.85 on a phone with accounts and 0.65 without; `words` about level; `first` down by three signed out with accounts. In the build without accounts the card adds three controls and the list loses two, so `first` may rise by one at 390 and 1440. If it does, the numbers and the cause go to the coordinating session before any ceiling moves.
- `open-settings-window` and `open-sound-window` at 390: `layers` from 2 to 1.
- A new measure for a sheet, `reach`: the distance from the screen's bottom edge to the top of the sheet's highest control, in screens, at 390. A ceiling for it keeps Close and the first row within a thumb's reach from now on.
- The search path loses a step: `depth` for search opened by "/" goes from 2 to 1.

## 7. The releases

Each is one commit on `task/menu-overhaul`, with its gates, its What's new entry and its CHANGELOG lines.

1. **Release 367: who you are, first.** The data (`src/_data/navigation.js`: the news pair, Progress, the columns, Account), the card in both builds, Sign in at the top, the rows a signed-out person cannot use left out, the Pay book and Service book rows out of the menu without accounts. Problems 1, 2, 3, 5, 6 and 11.
2. **Release 370: a sheet that fits the hand.** The sheet as tall as its content, the grabber, the drag, the closing motion, Settings and Sound in place on a phone, Left and Right in the menu and the panels. Problems 4, 8, 9 and 10.
3. **Release 371: search in one step.** "/" and the menu's field open the site search directly; the Search button in the header from 768 px if question 2 is yes. Problem 7.

The layout reaches every page, so `npm run release-check -- --changed` runs before the last report, and each release runs the gates of section 5 in both builds.

## 8. Open questions

Each has a recommendation. The coordinating session decides for the owner.

1. **Two columns or one on a phone?** Recommended: two. The menu fits one screen (709 px signed in), as approved on November 28 and 29. One full-width row to a link, as Settings looks, reads more plainly, but the same fifteen rows measure 1,072 px on the board, 1.3 screens, and Gear starts below the fold.
2. **A Search button in the header from 768 px?** Recommended: yes. Search is the whole site's, and a computer's header gives no sign of it. It changes release 200's "one tool" for wide screens only. If no, the menu keeps its field at every width and "/" still opens the search directly.
3. **A sheet as tall as its content on a phone?** Recommended: yes. The owner's word of November 29 allowed a full screen and did not ask for one. If no, the menu stays full screen and only Close moves to the foot.
4. **A card in the build without accounts?** Recommended: yes, from this browser alone: picture, rank, level, coin and logbook. If no, that build keeps no card and its Pay book and Service book rows.
5. **Account in the menu when signed in?** Recommended: yes, beside Everything in You. If no, it stays three presses away.

## 9. With every earlier menu decision open

The owner added on December 9, 2026: "Your agent can feel free to adjust anything about the menus, regardless of any rules I have in the system now." The audit was read again with that freedom, part by part. The recommendations above stand on what was measured, not on deference, so none of them changes. This section records which earlier decisions the plan overturns, and what was looked at again and kept.

### Earlier decisions this plan overturns

| Change | What it overturns | Why |
|---|---|---|
| A Search button in the header from 768 px, and "/" straight to the search | Release 200, November 28: "your picture is the header's one tool at every width", and "/" opening the menu's field | Search belongs to the whole site, and one act should not pass through two surfaces. |
| A sheet as tall as its content on a phone | November 29: the menu fills the whole screen on a phone | 38 percent of that screen is empty without accounts, and Close is out of a thumb's reach. |
| Sign in at the top, in the name's place | Release 200: Sign in at the menu's foot | It is the one action a signed-out person may want, and it was last of 21. |
| A card in the build without accounts | Release 200: the card is for the build with accounts only | Both builds open on the person, and the books are reached one way. |
| Dispatches beside Field Post; "Yours" renamed Progress | Release 188 and 227: the groups Yours, People and Gear, and the Field Post alone on its row | One name for one thing, and news with news. |
| Rows that need an account are left out when signed out | Release 200: the menu lists the same rows signed in and out | A row should not lead to a wall. |
| Settings and Sound open in place on a phone | Release 200: each opens a small window of its own at every width | No sheet over a sheet. |
| Account in the menu | Release 125: Account lives on You's page only | Signing out was three presses away. |

### Looked at again, and kept

- **A tab opens its section's page, not the section's front.** The other choice is Practice to the test, Library to the Library's front, and so on. Kept: a section's page puts 24 to 26 places one press from the tab, on about one screen, and the fronts do not list them all, so the two-press reach would be lost for most links. The mark stays the way to the test, and the bar marks Practice there.
- **No You tab in the bar.** With accounts the bar already holds five, the most the standard allows, and your picture is in the same place at every width.
- **The current tab's fill.** Ink and weight alone would not mark it in the site's tones.
- **No Search button in a phone's header.** On the typing page the header holds the test's controls, so the button could not be there on every page, and a control that comes and goes is worse than one fixed place in the menu.
- **Two columns from 768 px.** Fifteen rows in one column of 44 px would pass 720 px of height on a small laptop and scroll inside the menu.
- **Everything in You as a row, not the card as a link.** The card already holds three links; a named row is plainer than a fourth hidden in a name.
- **The quick Settings window, with All settings at its foot.** Theme, layout, word list and font two presses away serve more visits than the full Settings one press nearer would.
- **Hover opens a section's panel on a computer, and the panels' layout.** Measured whole and in view at 1280 by 720; nothing to gain.

Questions 2 and 3 in section 8 no longer weigh against an earlier decision; their recommendations are the same.

## 10. The section menus and the section pages

The owner added on December 9, 2026: "I want a complete overhaul of the section menus and section pages on mobile and desktop as well." This is the plan for it, to follow the three releases above. Nothing in it is built. Its pictures are on the board, under "Section pages"; the audit's are in `notes/screens-menu-overhaul/sections-before/`.

### The audit

Every page a menu leads to was opened as a visitor at 390 px in the build with accounts: 81 pages (31 more links open the typing test in a mode, or a part of a page). Each section's page, and the front of each area, was also opened at 390 and 1440 px in both builds.

| # | Problem | Measured |
|---|---|---|
| S1 | A page inside a section often has no way back to the section. | 22 of 81 pages show none: all nine of Play's, all three of Learn's (Lessons, Drills, Challenges), six of Practice's seven, and Books, Open duel, Endless boards, and Highlights and notes. |
| S2 | Some ways back lead to the wrong section. | Camps, Teams, Classes and Families go back to Learn, which they left on November 22; they are You's. Dialogue is listed under Practice, marks the Library's tab, and goes back to the Library. |
| S3 | A page's title is not the name the menu gave it. | Books opens a page titled "Library", the same title as the section's own page. Every mode opens "More modes"; Fables and parables opens "Parables"; Open duel opens "Open duels". |
| S4 | Play has two pages for one list. | `/menu/play/` lists the nine games as plain links; `/games/`, its last row, lists the same nine as tiles with their modes and your bests. The tab opens the poorer one. |
| S5 | On a computer a section's page leaves most of the window empty, or runs long in one narrow column. | Play's page uses a third of the width. You's page is one column 544 px wide and 2.3 screens tall at 1440 by 900. The Library's four columns hold 4, 6, 9 and 7 links. |
| S6 | On a phone a section's page ends under the bar. | Practice and the Library are 970 px in an 844 px screen, 1.15 screens, with the last rows behind the bar until the page is scrolled. |
| S7 | A section's page knows nothing of the person. | The Library's page does not say which book is open; Learn's alone points at the next lesson. |

What was found sound: the Settings list and its pages on a phone and its sidebar on a computer; the Stats page's own controls; the Games page; the Library's front of shelves; no control under 44 px on any section's page.

### The proposal

**One name, one way back.**

- Every page a section's menu leads to carries the same small link above its title, the section's name with a chevron, to the section's page (`apple.title`'s `back`). The 22 pages without one gain it; the five that point elsewhere are corrected. A page two levels down (a book, a lesson, a board) keeps its own parent as now. Reason: on a phone the bar marks the section but does not say how to get back to its list from where you are; one rule everywhere is learned once.
- A page's title is the menu's name for it: Books, Every mode, Fables and parables, Open duels in both places. "Library" is then the title of one page only.
- Dialogue is the Library's, where its tab and its way back already put it; Practice's page keeps a link to it, since a person looks for it in both.

**Section pages that use the page.**

- Play's tab and its name in the header open Games (`/games/`), and `/menu/play/` sends there (a redirect, as the old group pages have). Missions, which Play's list holds, becomes a row at the top of Games. Reason: one list, the better one (S4).
- Practice, the Library, Learn and Compete keep their two sizes of plain link: the main places large, then the groups under small titles. The groups are laid out by a rule, not by hand: two even columns on a phone and three from 1024 px, each group kept whole, the columns within one row of each other in height. The page is as wide as the site's column, so the right half is no longer empty (S5).
- On a phone Practice and the Library still scroll a little (S6). This was measured on the board and cannot be helped honestly: 26 links at 44 px each, in two columns under four large places, need about 800 px, and a phone has 729 px between the header and the bar. Rows under 44 px would break the standard, so the short scroll stays, and the page's last row clears the bar when scrolled, as now.
- You's page keeps its grouped rows, one link to a row, as Settings looks. From 1024 px its groups stand in three columns, so the whole page is in view at 1440 by 900, where it was 2.3 screens (S5).

**Where you left off.**

- The Library's page opens with one row, Continue, naming the book or text this browser has open, where there is one; Learn's keeps Next lesson in the same place. Practice and Compete have nothing of the kind and show none. The row is written by the browser and holds its room, so nothing moves. Reason: the commonest reason to open a section is to go on with something (S7).

**What is not proposed.**

- No sidebar of the section beside every page on a computer, as Settings has. It would add 20 to 28 controls to the first screen of every page of You and the Library, and the header's panel already puts every sibling one move away.
- No menu of siblings hung from a page's title. It would be a third way to the same list, after the header's panel and the section's page.

### How it meets the standard

One row and one title part for every page (plans/quiet.md, standard 8). One word for one thing (plans/copy.md): a page is called what its link calls it. Nothing is removed: `/menu/play/` redirects, and every link stays on a section's page. No count is written that is not computed, and the Continue row names a title, not a status.

### Accessibility

The way back is the first link in the page's main part, named for where it goes ("Library"), with the chevron hidden from a screen reader. The columns keep the page's order, so Tab and a screen reader read group by group. The Continue row is a link, absent when there is nothing to continue, never an empty placeholder with a role. Each group stays a region named by its title.

### Gates

- **check-menu-coverage.** New: every page a section's data links to (not a mode of the test, not a part of a page) has a way back whose address is that section's page; a page's `h1` is its link's label, or the label the data names as its title. J: no column of groups is more than one group taller than another at 390 and 1440; the sections that fit one phone screen today (Play, Learn, Compete) still do; You's page is one screen at 1440 by 900. `/menu/play/` redirects to `/games/`, and Games holds every link Play's data lists.
- **check-bottom-bar and check-header-panels.** Play's tab and name open Games and mark it.
- **check-anchors.** `/menu/play/#games` and its siblings land on Games.
- **check-apple and check-screen-reader.** The way back's shape and name on a sample of each section.
- **check-no-cut.** The renamed titles at 320, 390 and 1440 px.

### Calm

- A way back adds one control to the first screen of 22 pages and two or three words. That is a rise in `first` and `words` on those pages; the measured numbers and the list go to the coordinating session before any ceiling moves.
- The section pages' `screens` go down at 1440, and You's from 2.3 to 1 there. At 390 the Library's page may rise by the Continue row's height, about 0.1 of a screen; that number goes to the coordinating session with question 8.
- `/menu/play/` leaves the list of pages calm measures.

### The releases

4. **Release 374: one name, one way back.** The titles, the 22 ways back, the five corrected, Dialogue's section.
5. **Release 375: section pages that use the page.** The columns by rule at both widths, You's page in three columns, Play's page merged into Games.
6. **Release 376: where you left off.** The Continue row on the Library's page.

### Open questions

6. **Merge Play's page into Games?** Recommended: yes. The other choice keeps `/menu/play/` and makes it match the other sections' pages.
7. **A way back on every page, with the calm rise it needs (one control on 22 pages)?** Recommended: yes. The other choice corrects the five wrong ones only.
8. **Continue on the Library's page?** Recommended: yes, one row, only when there is something to continue. The other choice leaves section pages the same for everyone.
9. **A sidebar of the section on a computer, as Settings has, for You?** Recommended: no, for the controls it adds to every page. If the owner wants it, it is a release of its own after these.

## 11. As built (December 10, 2026)

The coordinating session set the release numbers at ship, so they differ from the numbers this plan was written with.

| Part | Planned as | Shipped or waiting as | State |
|---|---|---|---|
| The menu begins with you | 371 | 367 | Live |
| The phone sheet, drag to close, Settings in place, arrow keys | 372 | 370 | Live |
| Search in one step, and the Search button from 768 px | 373 | 371 | Live |
| One name, one way back | 374 | 372 | In the ship's train |
| Play opens Games; You's page in three columns | 375 | 375 | Ready on `task/menu-overhaul` |
| Continue on the Library's page | 376 | 375 or 376 | Ready on `task/menu-overhaul` |

What changed from the plan as it was built:

- **Account has a row of its own** under Everything in You, not beside it, so that row's chevron sits at the menu's right edge in every state (review of the first release).
- **Calm's layer count** treats a dialog opened inside another as one layer only when it takes the outer's place: the outer shows no usable control outside it but its own Close. Calm's own check proves three cases. The `reach` measure of section 6 was not added; `check-picture-menu` G asserts the sheet's fit in its place.
- **Calm rises, each approved and measured:** one control in the first screen at 1440 on every page for the Search button (308 ceilings on 175 pages); one control and one or two words on 21 pages for the ways back; one word on Games for Missions; and on You's page at 1440 the controls in the first screen, since three columns bring it into view. plans/quiet.md records each.
- **Section pages:** the columns were already set by a rule, so that item needed no code. The Library's page cannot fit one phone screen with 44 px rows, and question 10 was withdrawn. You's page with its footer measures 1.3 and 1.5 screens at 1440, not 1; every group is in view at 1440 by 900.
- **Continue** shows from the visit after a book is begun, not at once, so that nothing on the page moves.
- **Gates found stale after a release was reported,** each fixed in a commit of its own: `check-signin-button` (the menu has no search field from 768 px), `check-library-shelves` (the books page is titled Books), `check-page-meta` (`/menu/play/` is no longer a page). The lesson is in the working method already: run the gate of every page a change touches, not only the menu's own.

Not done, and why: the hand tests with a screen reader named in section 4 (VoiceOver on a phone, NVDA on a computer) cannot be run in a container; they are for the owner's machine.
## 12. The header and the bar redrawn, and the menus' contents (December 10, 2026)

The owner asked for the header and the phone's bottom bar to be redrawn, not kept. The board is `notes/boards/header-bar-board.html`, with three directions: A, Lifted glass; B, You in the bar; C, Ink and words.

**The owner's decision, December 10, 2026:** "I'm going with B with As look." So the arrangement is B's and the look is A's:

- On a phone, your picture is the bar's last tab and opens your menu from the bar; Search has a button in the header; the bar has five tabs in both builds (Practice, Library, Play, Learn, You), and Compete leaves the bar.
- The bar is A's floating capsule with the page blurred behind it, and the current tab is a tint around the whole tab. The header is the same glass. On a wide screen the sections sit in one capsule and Search is a field.

**Before any of it is built,** the owner asked for the contents of every submenu to be redesigned: "I'm not happy with where it is now, we need to make it world class and best in class." Asked what was wrong, the owner chose all four: too many links, no clear first step, the grouping and names, and the plain look; asked for every menu; and added: "Present a minimal links, medium links, and maximal links design too."

The contents board is `notes/boards/menu-contents-board.html`. Each menu (Practice, Compete, Library, Play, Learn, and your own) is drawn as it is and in three densities, inside B's arrangement in A's look, from two scratch builds. The scratch data, component, stylesheet and template patch are kept in `notes/boards/menu-contents/`. In all three densities a menu opens with one first step as a card, its groups are named for what a person wants, every row has an icon, and one last row leads to the rest.

Recommended to the owner: medium in every menu, and Compete as one row at the top of Games on a phone.

### Open questions, waiting on the owner

11. **Which density?** Recommended: medium everywhere.
12. **Are the first steps right?** Start typing, Ranked runs, Today's picks (or the open book), Missions, the next lesson.
13. **Are the group names right?** Texts, Skills, Numbers, Quizzes, Word puzzles; Race, Standings, Yours; Long reads, Short reads, Verse, Look up, Browse; Arcade, Race and puzzle, Against people; Lessons, Weak spots, Drills, Challenges.
14. **Compete on a phone.** Recommended: one row at the top of Games, under Missions.
15. **Icons in the panels,** which overturn the plain words of November 22. Recommended: keep them.

These were answered on December 10, 2026; see section 14.

## 13. Medium, Compete brought forward, and the ranked pages (December 10, 2026)

**The owner's answers to the contents board,** in their words:

- "Medium, but be sure to evaluate expected use of each from most used to least used and order that way. Look up should be References. Compete/leaderboards need to be prominent as I want folks to compete with each other and I want to take over as the typing website with the best ranked runs and leaderboards. Also conduct a full evaluation and redesign of the ranked and leaderboards pages. I need that world class/best in class as this drives a lot of user traffic. Also 911 dispatcher shouldn't be a more prominent mode. For tests I'd like to see the menus offer quick choices too like Time | 15 - 30 - 60 - Custom, etc. and for other modes too in a clean nice way. Don't start work until this is redesigned"
- "Base it all on reasoned estimates as it is mostly me on the website right now. Make compete prominent and it's ok to list our games last in the compete submenu if that makes sense."
- "I'd like to steer users without accounts to join with accounts and compete on leaderboards, so perhaps keep compete on that menu"
- "Also for games I don't want a huge ciphers card anywhere"

**What was drawn in answer** (`notes/boards/compete-menus-board.html`, scratch sources in `notes/boards/compete-menus/`):

- Compete takes Play's place, second in the header and on the phone's bar (Practice, Compete, Library, Learn, You). The games are Compete's last group. The build without accounts keeps Play there, with the games alone.
- Each menu at medium density, ordered by expected use on reasoned estimate: quick choices or one first step, then three small groups. Practice opens on Time, Words and Quote choices; Compete on ranked choices; Learn has choices for Drills and Challenges. Look up is References. 911 dispatcher is reached through Every mode.
- Signed out, Compete's menu shows one action, Sign in to get ranked. Nothing is locked.
- The Games page with the newest game as an ordinary entry.
- An evaluation of the eleven competitive pages, from the code, and a redesign of Ranked runs and of Leaderboards as scratch pages in the site's own styles with sample rows; their scripts are not wired.

### Open questions, waiting on the owner

16. Compete in Play's place, with the games last? Recommended: yes.
17. The menus' second pass: quick choices, order and groups.
18. The Ranked runs page as drawn? Recommended: yes.
19. The Leaderboards page as drawn, with the chooser in the open and a podium? Recommended: yes; it overturns release 319's pop-ups and the Filters sheet rule of November 14.
20. One page and one table for every board (games, endless, Service)? Recommended: yes.
21. Rating's tiers and the leagues share names. Recommended: leave for now.
22. Order of building. Recommended: header, bar and menus; then Ranked runs; then Leaderboards; then the other boards.

All seven were answered on December 10, 2026; see section 14.

## 14. Accepted, and the order of building (December 10, 2026)

**The owner's decision, December 10, 2026:** "I accept all recommendations, execute". That answers questions 16 to 22 of section 13 as recommended, and with them the questions section 12 left open. Two more words of the owner's shaped what is built:

- "I'd like to steer users without accounts to join with accounts and compete on leaderboards, so perhaps keep compete on that menu." So Compete stays in the menus for a visitor who is not signed in, with one quiet "Sign in to get ranked" beside its ranked choices, and nothing locked: the same test starts unranked.
- "Also for games I don't want a huge ciphers card anywhere." So no game stands large on the Games page or in a menu.

The work ships as six releases, each reviewed before the next:

1. **Release 386, Compete takes Play's place.** With accounts Play is no section: Compete stands where it stood, in the header and on the phone's bar, and the games are its last group (Missions, the first two games, All games; the other six are found by search and on Games). Without accounts Play stays, with the games alone. On the Games page every game is a tile of one size.
2. **Release 400, the header and the bar.** Direction B's arrangement in A's look: on a phone your picture is the bar's last tab and opens your menu from the bar, and Search is a button in the header; on a wide screen the sections sit in one capsule and Search is a field with its key.
3. **Release 407, the menus' contents.** Medium density, ordered by expected use on a reasoned estimate, an icon on every row, quick choices (Time, Words, Quote; the ranked lengths; Drills and Challenges), "Look up" renamed References, and 911 dispatcher under Every mode only.
4. **Ranked runs**, redrawn and wired to the routes it has.
5. **Leaderboards**, redrawn: the chooser in the open, one period control, your place above a podium, one table, and one set of start words.
6. **The other boards** (games, endless, Service) on the same page and table.

The shared names of rating's tiers and the leagues stay as they are for now (question 21).

The three boards named in sections 12 and 13 (`notes/boards/header-bar-board.html`, `menu-contents-board.html` and `compete-menus-board.html`, with their scratch sources) are kept on the branch `task/header-bar-board`, not on main.

## 15. Missions move out of Compete (December 10, 2026)

The owner, December 10, 2026: "Do you think we have missions in the right place, seems like we don't?" A mission is a set of tasks for the day, the week, the month or the year, drawn from the whole site and done alone against your own practice; it is neither a game nor a contest. It reached Play on November 23 ("Shouldn't missions go into play?") and was carried into Compete's Games group with the games in release 386. Its address has always been `/you/missions/`.

**The owner's decision, December 10, 2026:** "Yes, go with your recommendation, daily goal stays." The recommendation:

- Practice's menu leads with today's mission and its count (as "1/3"), the first step of a visit.
- Missions' home is You, in Progress, beside Stats, Personal bests and Achievements; its way back reads You.
- It leaves Compete's Games group, which becomes Catch the Word, Typing Race and All games, and the row at the top of the Games page goes.
- The daily goal stays exactly where it is.

It is built with the menus' contents (release 407), which already rewrites each menu's lead and groups; the missions and menu-coverage gates change in that commit.
