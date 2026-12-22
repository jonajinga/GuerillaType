# Minimal UI plan

A quieter site that still gets a person anywhere in two clicks. Written on 17 October 2026 from screenshots of main (35ff23a) at 1440 px and on an iPhone 13, and from the templates and `src/_data/megamenu.js`. It works inside the [design system plan](design-system.md) (tokens, one component each) and the [copy plan](copy.md) (glossary, voice); where they overlap, this plan decides layout and navigation and they decide values and words.

## The standard

- **Two clicks.** From any page, any page on the site is at most two clicks away. Opening a menu is one click; following a link in it is the second. `check-menu-coverage` already enforces this for the megamenu and should keep doing so for whatever replaces it.
- **The typing surface is the product.** While a person types, nothing else on screen should ask for attention. Everything else waits until the run ends.
- **One way to say one thing.** A link, a label or a control appears once per surface. Duplicates are the main source of clutter today.
- **Labels over icons.** An icon without a word is used only where its meaning is universal (search, close, menu, settings).
- **Works the same with keyboard, pointer and touch, at 320 px and at 1920 px.**

## What is there now

### Header (every page)

- Seven top-level sections, each with a megamenu: Practice, Learn, Library, Compete, Games, Stats, Contribute.
- Five icon buttons on the right: settings, fullscreen, search, theme, and a hamburger. The hamburger shows at 1440 px too, beside the full navigation it repeats.
- The wordmark carries a subtitle, "A free typing tutor".

### Megamenus

- 155 links in seven panels of three columns, plus a "Featured" box in each.
- Heavy repetition across and within panels:
  - "Your texts" four times;
  - "Today's quote" three times;
  - "Personal bests" three times;
  - "Achievements", "Speed over time", "Daily activity", "Lesson trends" and "Letter pairs" twice each;
  - "Untimed tape" twice in the Practice panel alone;
  - tape at 15, 30 and 60 seconds, and time tests at 15, 30 and 60 seconds, listed as separate links.
- The Stats panel holds Settings, Guide, FAQ, About, Search and Site map. The Contribute panel holds Blog, Inbox, Contact, Privacy, Terms and License.

### Hamburger panel

- Four quick tiles (tape sprint, 30-second test, today's quote, stats), a filter box, a profile card, the seven megamenu sections as collapsed groups with link counts (23, 25, 24, 19, 19, 16, ...), then "Project" and "Site" groups, a theme switch and a footer row (RSS, Contact, Contribute).
- 163 links in all.
- On a phone: the quick tiles have uneven dividers, the footer row leaves an empty grey fourth cell, and everything is set in spaced capitals, which reads loud.
- The filter box overlaps the site search (Ctrl+K), which already finds every page.

### The practice page

- **No visible mode and no way to change it on the page.** The toolbar comment says mode selection is owned by the header megamenus. On the page, nothing says "30-second test" or "words", and changing the length means opening a menu and leaving the page. (`partials/practice/mode-bar.njk` exists but no page includes it.)
- The toolbar holds a word-list select and eight icon buttons whose labels are hidden at desktop width: restart, pause, stop, auto-advance, punctuation (`!?`), numbers (`#`), how it works, feedback. Two of them (`!?`, `#`) cannot be read without a tooltip.
- The on-screen keyboard is on by default and takes about 60% of the screen at 1440 px.
- A row of key hints sits under it (Tab Enter, Esc, Ctrl K).
- On a phone: the header shows only three large icon buttons; the toolbar is wider than the screen and its last button is cut off; the live speed, accuracy and timer are not visible at all before typing.

## Recommendations

Each is numbered for the questions below. "Recommended" marks the one I would choose.

### N. Navigation

- **N1. Four sections, not seven.** Practice (every way to type: tests, quotes, your texts, adaptive, games), Learn (lessons, drills, challenges), Library (books, quotes, poems, idioms, parables, word lists), You (stats, achievements, bests, settings, profile, and leaderboards with accounts on). Contribute, Blog, About, Support and the legal pages move to the footer and to a short "More" group in the menu.
- **N2. Each panel lists destinations, not variants.** One "30-second test" link, not three tape lengths and three test lengths: the length is chosen on the practice page (P1). Each group ends with "All lessons", "All drills" and so on, and those index pages count as the second click.
- **N3. No repeated links** in one panel, and none across panels except the section's own index page.
- **N4. The Featured box goes**, or shrinks to one line (today's quote) in the Practice panel only.
- **N5. One menu per width.** At desktop width the header navigation is the menu, and the hamburger button is hidden. At phone and tablet widths the hamburger is the only menu.
- **N6. Header buttons: search, theme, menu.** Settings moves into the You section (it is one click either way). Fullscreen moves into the practice toolbar, the only place it matters.
- **N7. Drop the subtitle** under the wordmark, or keep it on the home page only.

### H. Hamburger panel

- **H1. One list, no accordions.** The four sections as headings, each with its five to eight most-used links and an "All ..." link, then "More". Everything visible by scrolling, nothing to expand. Counts removed.
- **H2. Quick tiles become one line**: "Start typing" (the last mode used) and "Today's quote". Or they go.
- **H3. The filter box goes**, replaced by a "Search" row that opens the site search.
- **H4. The profile card stays but shrinks** to one line: streak, level, best speed.
- **H5. Sentence case**, not spaced capitals, for group names and tiles.
- **H6. Fix the phone defects**: the uneven tile dividers and the empty footer cell.
- **H7. Theme** stays as a single toggle row, or moves to Settings only.

### P. Typing modes and the practice page

- **P1. A one-line mode bar above the text**, quiet until hovered: `time  words  quote  zen  tape  adaptive  |  15  30  60  120` (the second half changes with the mode: word counts for words, lengths for quote). Punctuation and numbers become two toggles in the same line, replacing the `!?` and `#` icons. This makes the current mode visible and changes it in one click without leaving the page. It is the biggest single change in this plan.
- **P2. Fewer modes, named plainly.** Tape becomes a display option of time and words (lines or a single scrolling line), not a separate mode; "untimed tape" becomes zen with the tape display. Fewer words to learn, same capabilities.
- **P3. The toolbar shrinks** to restart and a "..." menu (pause, auto-advance, how it works, feedback, fullscreen). Stop stays reachable with Esc and inside the menu.
- **P4. Focus mode while typing.** On the first keystroke the header, mode bar and toolbar fade to near-invisible; they return on mouse movement or when the run ends. The live numbers stay.
- **P5. Live numbers: one by default.** The timer (or words left) shows; speed and accuracy appear at the end, or always if the person turns them on. (Settings already has the switches.)
- **P6. The on-screen keyboard off by default on desktop**, on for the lessons where it teaches finger placement, and one click away in the "..." menu.
- **P7. The key hints row** shows for the first few runs, then hides.
- **P8. On phones**: the toolbar fits the screen (restart and "..." only), and the timer is visible before typing starts.
- **P9. The word-list select** moves into the mode bar as a small "English 1k" label that opens the picker.

### R. Results card

- **R1. One number big** (speed), accuracy and time beside it, the chart below, everything else (character counts, word speeds, tags, share) under a "Details" disclosure.
- **R2. Three actions only on the card**: next test, repeat, practice my mistakes. Share and tags in Details.

### V. Visual style

- **V1. Fewer borders.** Today almost every element has a 1 px box: tiles, buttons, panels. Use space and one hairline rule between groups instead.
- **V2. Sentence case everywhere**, with spaced capitals kept for at most one eyebrow per page.
- **V3. Two typefaces on the typing pages** (the mono for the text, the sans for the interface), the serif kept for reading pages and headings elsewhere.

## The two-click check

`check-menu-coverage` counts clicks from the megamenu. When the navigation changes it should count from the menu that is visible at each width (header navigation at 1280 px and wider, hamburger below), and the practice page's mode bar should get its own check: every mode and length reachable in one click from the practice page.

## Phases

1. **Decide** (this document's questions).
2. **Information architecture**: the four sections, the link lists for each, the footer. Update `megamenu.js`, the hamburger template, the footer and `check-menu-coverage` together.
3. **Practice page**: mode bar, toolbar, focus mode, keyboard default, phone layout. New gate: the mode bar's one-click reach, and the toolbar's fit at 320 px.
4. **Hamburger panel and header buttons.**
5. **Results card.**
6. **Visual pass**: borders, case, typefaces, with the design system plan's tokens.

Each phase is shown on the local preview before its gates run, per your standing preference.

## Decisions (17 October 2026)

Asked and answered in one sitting. Where the answer differs from the recommendation above, it says so, and the answer wins.

**Navigation**

1. Four sections: Practice (including games), Learn (lessons, drills, challenges), Library, You (stats, achievements, bests, settings, leaderboards with accounts on). Contribute, blog, about, support, contact and the legal pages move to the footer and a short "More" group in the phone menu.
2. Desktop uses the header navigation with dropdown panels; no hamburger. Below the width where the four sections fit, the hamburger is the only menu.
3. Two clicks, strictly: opening a menu is one click, the link in it is the second.
4. Header buttons: search, theme, menu (menu only where there is no header navigation). Settings moves into You; fullscreen into the practice page's "..." menu.
5. Panels list destinations, not variants, with no repeats and no Featured box.
6. The wordmark's subtitle shows on the home page only.
7. The personal section is called **You**.
8. The theme button toggles light and dark. The sixty themes and the theme builder live in Settings, Look.

**Phone menu**

9. One scrolling list: the four sections as headings, each with its five to eight most-used links and an "All ..." link, then More. No accordions, no counts.
10. Two text buttons at the top: "Start typing" (the last mode used) and "Today's quote".
11. The filter box goes; a Search row opens the site search.
12. The profile card becomes one line (streak, level, best speed) linking to stats.

**Home and practice page**

13. **The home page is the typing test** (differs from the recommendation, which kept a short hero). `/` and `/practice/` render the same test; every `/practice/?...` link keeps working; `/` is the canonical address.
14. **No newcomer line** under the test (differs from the recommendation). Lessons and the library are reached from the navigation. **Changed by the owner on 22 November 2026:** Take the tour sits under the daily goal on the home page, as a button with an x that puts it away for good on that device.
15. A one-line mode bar above the text, quiet until hovered: time, words, quote, zen, adaptive; then the lengths for that mode; then punctuation and numbers; then the word list. On phones it collapses to one button ("30 s · time") that opens a bottom sheet.
16. Tape becomes a display option (lines or tape) for time, words and zen, not a mode. Menus stop listing tape lengths.
17. The toolbar keeps Restart and a "..." menu holding: Pause, End test, Auto-advance, Keyboard, Fullscreen, Typing settings, How it works, Feedback. (You left the contents to me; this is all eight, since a menu holds them without clutter.) Esc still ends a test.
18. Focus mode: on the first keystroke the header, mode bar and toolbar fade almost out, and return on mouse movement or when the run ends.
19. Live numbers: the timer (or words left) only; speed and accuracy on the results card, or live if turned on in Settings.
20. **The on-screen keyboard is off by default everywhere**, lessons included (differs from the recommendation, which kept it on in early lessons). One click away in the "..." menu.
21. The phone header holds the logo, search and menu; theme moves into the menu on phones. Header buttons are 44 px, not the oversized boxes of today.

**Results, stats, settings**

22. Results card: speed large, accuracy and time beside it, the per-second chart below; character counts, word speeds, tags and share inside a Details disclosure. Three buttons: Next test, Repeat, Practice my mistakes.
23. Stats page: a summary first (best speed, average, streak, trend, keyboard heatmap); each detail report below as a collapsed section with a one-line summary.
24. Settings: sections with a sticky side index (a select on phones): Typing, Test behavior, Look, Keyboard, Profile and data, Account. The most-used switches first in each.
25. Games in the Practice section: "Games" plus the top three (Catch the Word, Typing Race, Boss Battle) and "All games".
26. Footer: one line of More links (Blog, About, Contribute, Support, Contact, Privacy, Terms, License) and the copyright.

**Look**

27. **A fresh, flatter look** (differs from the recommendation, which kept the newsprint style and removed borders). It needs a prototype before building.
28. Typefaces: the sans (Inter) for the interface and headings, the mono for typing text, the serif (EB Garamond) only where people read long text: book pages, poems, blog posts.
29. Corners: one small radius, 6 to 8 px, for buttons, inputs, panels and cards.
30. Surfaces: tinted fills instead of borders; no shadows except a faint one under menus and dialogs.
31. First visit follows the system's light or dark setting; the toggle overrides it and is remembered.
32. Motion: subtle, about 150 ms fades and slides for menus, sheets and focus mode; nothing bounces; all of it off when the system asks for less motion.
33. The logo: the gorilla, simplified to a one-color mark (this also settles decision 1 of the design system plan).

**Process**

34. A clickable prototype first, at desktop and phone width, for approval before anything is built into the site.
35. Release everything together, from one branch, after the preview and the gates, so the site never mixes old and new looks.
36. Nothing is off-limits: the games' screens, the book reader and all sixty themes are in scope. Every theme must still work in the new style.
37. **The two-click rule, precisely**: every section and index page (Books, Quotes, All lessons, All drills, Stats, Settings and so on) is two clicks away: open the menu, click. A single item (one book, one quote, one drill, one lesson) is one more click from its index, and search finds any item by name. `check-menu-coverage` checks index pages at two and items at three.
38. Header sections open their panel on click, not on hover.

## Quiet standard (added 14 November 2026)

Every page this plan adds meets the standard in [quiet.md](quiet.md), section 3: 44 px targets, no text under 12 px, labels only with the help in the guide behind an information button, at most two levels, one primary action, and the calm gate passed with no ceiling raised unless the owner says so. Where this plan and quiet.md differ, quiet.md holds: it is the later decision (13 and 14 November 2026).
