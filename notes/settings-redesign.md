# Settings redesign

The owner asked, on 1 November 2026, for a settings page that is much easier to find your way around and to understand. This note has three parts: what the best settings pages do, the design that follows from it, and what was built. Branch `task/settings-redesign`.

## 1. What the best settings pages do

Read on 1 November 2026. Where a point comes from general knowledge and was not checked today, it says so. Patterns only: no code, wording or design was copied from any of them, and nothing at all from the GPL-licensed typing test.

### macOS System Settings and iOS Settings

- A sidebar of about thirty categories in a fixed order, with the account at the top. The right side shows one category at a time.
- A search field at the top of the sidebar. Since macOS 13 the results are listed under the field, in the sidebar, and they stay there after one is chosen; choosing one opens the pane and, where the setting sits behind a button, opens that dialog too. Before macOS 13 the old System Preferences dimmed everything and put a spotlight on the matching panes (reported by 9to5Mac, TechRadar and Intego).
- Settings are grouped into rounded, tinted boxes with a short heading above and a line of explanation below, and rare options sit behind an "Advanced..." button or a help button (Apple's own help page mentions the help buttons).
- iOS adds a short "suggestions" area at the top when something needs doing (general knowledge).

What to take: one search field that is always in reach; a short, fixed list of categories; grouped, tinted boxes with a plain sentence under each; rare options behind a button.

### VS Code

From its documentation (code.visualstudio.com/docs/configure/settings):

- The search filters the list down to the settings that match, and highlights the match. A clear button empties it.
- `@modified` shows only the settings that differ from their defaults. Each changed setting has a colored bar down its left edge, like the editor's changed-line marker.
- Every setting has a menu with "Reset Setting".
- A tree on the left jumps to each group, and a "Commonly Used" group sits at the top.
- A link of the form `vscode://settings/<name>` opens one setting directly, so help pages and other parts of the program can point at it.
- Advanced settings stay out of the list unless asked for.

What to take: filter, not just find; a "changed" bar and a reset beside each changed setting; a filter for changed settings; a commonly used group at the top; a link to every setting.

### Chrome and Firefox

- Chrome: a sidebar of sections, a search box at the top of the page that filters the sections and highlights the words found, and an "Advanced" fold that opens by itself while a search is shown and goes back to how it was when the search is cleared (a 2016 Chromium code review describes exactly that).
- Firefox: "Find in Settings" at the top right filters the panels and highlights the matches, and says plainly when nothing matches, with a link to help (Mozilla bug reports 1365259 and 1366252 trace the wording of that message).

What to take: open a fold while a search needs it and restore it after; say plainly when nothing matches, and say what to do next.

### GitHub and Discord

From general knowledge, not checked today.

- GitHub: a left sidebar grouped under small headings, each page a set of boxes with a heading, and the dangerous actions together at the end in a "danger zone" box.
- Discord: a long sidebar split into user settings and app settings, each item a page; a search box at the top of the sidebar in recent versions; red text for the actions that cannot be undone.

What to take: dangerous actions together, last, and clearly marked; small headings that group the sidebar.

### Typing sites

- The most configurable typing test (GPL; looked at, not copied: `notes/settings-parity.md` lists its 79 settings in our own words). One long page in sections (behavior, input, sound, caret, appearance, theme, hide elements, danger zone), a row of buttons at the top that jump to each section, and a search box that filters the settings. Typists who come from it expect to find quick restart, difficulty and stop on error together, the caret settings together, the theme as a grid near the end, and a danger zone last.
- An adaptive lesson site (AGPL: ideas only). Settings in a handful of tabs, for lessons, typing, the keyboard and sounds (general knowledge).

What to take: one long page with a jump list, because typists compare settings across sections and like to scroll; the order they think in, from the test outward to the look and then the data; the dangerous things last.

### Accessibility, for all of the above

- One `<h1>`, a heading for each category and each group, landmarks (search, navigation, regions), a label on every control, and a polite status that says how many settings a search found (WCAG 4.1.3).
- Nothing sticky may hide a focused control (WCAG 2.4.11), and nothing sticky at all when the screen is short, as at 400% zoom (WCAG 1.4.10).
- A one-key shortcut must be possible to turn off (WCAG 2.1.4): this site already has the switch.
- Movement that starts by itself and lasts longer than five seconds needs a way to stop it (WCAG 2.2.2).

## 2. The design

### What was wrong with the old page

- Sixteen groups in an order nobody would guess: Profile first, then Practice (which held the font, the cursor, the live numbers and the pace cursor as well as the word list), Typing assists and Test behavior apart from each other although they are about the same thing, Theme near the end, and the theme builder fully open.
- Group names that say how the code is built rather than what a person wants: "Typing assists", "Visual aids", "Reporting cadence".
- No search, no way to see what you had changed, and no way to put one setting back.
- One setting with two controls in two groups (Stop on error), and hints that point "above" across groups.
- On a phone the contents list is hidden, so the page is one long scroll with no map.

### The categories

A typist thinks about the test first, then what the screen shows while typing, then how it looks and sounds, then the keyboard, then what happens after a run, and last about their data. Eight categories, nine with accounts:

| Category | What it holds | Why here |
|---|---|---|
| Typing test | Word list; Mistakes (stop on error, indicate typos, blind mode; more: the old stop switch, forward typing, confidence mode, strict space); Difficulty (difficulty and the three minimums); Assists (forgive errors, space skips words, ignore capitalization, skip punctuation, lazy mode); Restart (quick restart) | The test is why people come. These change what a test is, and they are the settings a preset saves. Assists sit together because the coming "Test rules" dialog (plans/parity.md 7.3) treats them as one level. |
| While you type | Live numbers (speed, accuracy, burst, recent average, the timer, readout style, how often they update); Pace cursor (with its tag and Repeat); Around the text (hide the bar, auto-scroll, Caps Lock warning; more: hide the mode bar, the ticker) | What the screen shows during a test, apart from the text itself. |
| Look | Theme (light or dark, Follow my system, the theme grid, random theme); Background; Your own theme (folded); Preview; Text (typing font, size, line width; more: a local font, the whitespace mark); How the text looks; Cursor (style, smooth motion, glide speed) | Everything you see, with a live preview beside the text and cursor settings. |
| Sound | Sound theme with its try-it box, error sound, volume, time warning, the buzz on a mistake | One small group, so one box. |
| Keyboard | Layout (keyboard layout, emulation); On-screen keyboard (show it, what it lights, its size, finger colors); This device (a physical keyboard, the tap-to-type keyboard) | The keyboard in your hands and the one on the screen. "This device has a physical keyboard" moves here from Auto-advance: it is about the device. |
| After a run | Auto-advance (twelve modes); Result tags | What happens when a run ends. |
| Accessibility | Screen reader (read the test aloud); Shortcuts (turn off the one-key shortcuts); Easier to read (links to the typing font, size, line width, the high-contrast themes and smooth cursor motion) | People who need these look for the word "accessibility" first. Settings live in one place only, so this category links to the others rather than repeating them. |
| Profile and data | Profiles; Presets; Backup and transfer (with the settings file and storage used); Start over (with Reset settings) | Managing what is kept: the dangerous actions last, in their own box. |
| Account (accounts on) | Sign-in, sync, public page, friends | Optional, so last; the menu's Account link still lands on it. |

### Interactions, and why

- **Search, always in reach.** At the top of the sidebar on wide screens (as macOS does), and in a bar that stays under the header on narrower ones. It filters as you type, by a setting's name, its explanation, its choices and a few extra words people use for it ("caret", "dark", "dvorak", "vibrate"). Matches are highlighted. A match found only among a list's choices says which ("Matching choice: Dvorak"). A polite status says how many settings match. When nothing matches, the page says so, suggests what to try, and offers a button to clear the search. A Clear search button sits in the field while it holds text (in place of the browser's own blue one), Escape clears it too, and Enter jumps to the first match. Folds and groups with nothing matching are hidden while the page is filtered. The `/` key puts focus in it on this page, unless the one-key shortcuts are turned off; Ctrl+K still opens the site's search.
- **Section navigation.** A sidebar on wide screens (1024 px and up) lists the categories and marks the one in view; on narrower screens a "Sections" button in the sticky bar opens the same list. Choosing one scrolls to the category, puts focus on its heading and updates the address. Labels only, no icons: the site's menus show labels only.
- **Start here.** The first thing on the page: theme, keyboard layout, word list, typing font, live speed and key sound, each showing its current value and linking straight to it. The values sit in boxes of fixed size, so nothing moves when they are filled in.
- **Changed markers and reset.** A setting that differs from its default gets a bar down its left edge and a Reset button beside its name. Reset goes through the same control and the same saving code as a person's own change, so it saves and previews exactly as a change would; focus moves to the control, and the status says so. "Show only changed" filters the page to those settings, with a count; a Show all settings button sits beside the count while it is on, and on a phone the list of categories closes so the result shows. A setting reset while the filter is on leaves the list, and focus goes to the next one's Reset. Defaults come from one table in the page's script, and the gate checks that a brand-new profile shows no markers at all, so the table cannot drift from `profiles.js`.
- **More settings.** Each group keeps its common settings in view and folds the rare ones under "More settings", a native disclosure that works by keyboard and is found by the browser's own find-in-page. A search or a link opens a fold when it needs to, and a cleared search closes the folds it opened.
- **Links to any setting.** `/settings/#<id>` works for every control, group and category: the page opens any fold around it, clears a filter that hides it, scrolls it clear of the header and the bar, puts focus on it and highlights it briefly. The old links (`#test-behaviour`, `#result-tags`, `#account-card`, `#set-layout`) still land where they did.
- **Live preview.** In Look, a few words drawn with the real typing classes show the typing font, size, line width, cursor style, whitespace mark and how a wrong key is shown, as they change. After a change to the cursor it types a few letters, for under three seconds, so the glide can be seen; a Play button runs it again. With reduced motion it holds still. Themes preview on the whole page already, and sound has its try-it box.
- **Plain words.** Each category and group opens with one short sentence; the old jargon headings are gone. Hints stay as they were (the copy plan's phase 3 will rewrite them), except one word that would have become false (see below).

### Speed, motion and access

- Everything is in the page as built; the script only wires it up and fills in values, in places whose size is fixed, so the page does not shift as it loads.
- The sticky bar and the sidebar stop being sticky on short screens (under 500 px tall, which covers 400% zoom). The page's scroll padding leaves room for the bar, so a focused control is never under it.
- Reduced motion: no smooth scrolling, no highlight fade, no preview animation.
- Landmarks: a search region, a navigation, and a region per category, each named by its heading. Headings run h1, h2, h3 in order.
- Every sentence is true with accounts on and off: the Account category, its link and its search words exist only in the accounts build.

### For the branches adding settings now

- Every control keeps its id, its name and its row markup. Rows moved between categories; the only row whose inside changed is "Stop on error", where "above" became "below" because the old switch it names now sits under More settings after it.
- Each category is one `<section class="settings-section">` and each group one `<div class="settings-group">`, with rows at their old four-space indent. A comment at the top of `src/settings.njk` says where each kind of new setting goes, how to fold a rare one, and that it needs its default in `DEFAULTS` in `settings-page.js` (the gate fails until it has one, so no setting is left without a marker and a Reset). Extra search words in `KEYWORDS` are optional: a new row is found by its name, hint and choices.
- The gate `check-settings-page` checks that every row sits in a category, that every category has a link in the sidebar, and that a brand-new profile shows no changed markers.

## 3. What was built

On `task/settings-redesign`, 1 November 2026; the visitor's view is in `CHANGELOG.md`.

- `src/settings.njk`: the categories, groups and folds above, the bar (search, Sections, Show only changed), Start here, the status line and the empty box, and the preview. The sixty-six rows were lifted out of the old page by script and placed verbatim; the only row edited is Stop on error (one word, "above" to "below").
- `src/assets/js/pages/settings-page.js` (new): search, the list of categories, changed markers and Reset, Show only changed, links to a setting, Start here values, the "/" key, and the preview. Mounted by `settings-boot.js` once the controls show the profile, and refreshed after a preset is applied.
- `src/assets/css/partials/pages/settings.css`: the layout and every new part; the theme builder and card rules kept.
- `src/guide.md` (Settings, and the links into it), `src/assets/js/shortcuts.js` (what "/" does on this page).
- Gates: `scripts/check-settings-page.mjs` (new, `npm run settings-page`, 85 checks with a built site, 6 without); `check-test-config` O, `check-theme-persistence` and `check-auto-advance` P changed with it, each with its reason in a comment.

Measured on the built site:

- Layout shift while the page loads: 0 at 390 px and 1440 px, with a new profile and with changed settings (the gate's section J). Two causes were found and fixed on the way: a Start here name that wrapped before the site's font arrived and not after, and hints measured in `ch`, whose width changes with the font.
- With the CPU slowed four times: mounting the page script takes 12 to 95 ms (the first load includes compiling it), and one keystroke in the search 7 to 26 ms.
- Lighthouse itself was not run: the gate fetches it with npx, which this session could not do.

### Wave 1, merged on 1 November 2026

`task/wave1` (5883fe9) added settings while this branch was open. Each new row went in verbatim, with its id and name, here:

| Setting | Where |
|---|---|
| Theme grid (`#theme-grid`), favorites | Look, Theme, in a row of its own that names the theme in use and carries its marker and Reset (Reset presses the site's own Light or Dark card of the same kind, so the grid saves it) |
| Follow my system (`themeFollowSystem`), Random theme after each run (`randomTheme`) | Look, Theme, before and after the grid |
| Background (`background`, `backgroundDim`, `backgroundBlur`) | Look, Background, after Theme; the dimming and blur rows still show only with a picture |
| Ten more key sounds, four recorded sets, the credit line | Sound, Sound theme (the row as wave 1 wrote it) |
| Recent average (`showAverage`), Readout style (`liveStyle`) | While you type, Live numbers |
| Caps Lock warning (`capsLockWarning`) | While you type, Around the text |
| Pace choices (`paceCaret` last, today, tag), `paceCaretTag`, `paceRepeat` | While you type, Pace cursor |
| How the text looks (`smoothLines`, `highlightWord`, `flipColors`, `colorfulWords`, `typedEffect`, `showAllLines`) | Look, How the text looks, after Text; the preview shows the current word, flipped and colorful text and the typed-letter effect |
| What the keyboard lights (`keyboardMode`), Keyboard size (`keyboardSize`) | Keyboard, On-screen keyboard |
| Export settings, Import settings | Profile and data, Backup and transfer |
| Reset settings | Profile and data, Start over |

Every new control has its default in `DEFAULTS`; the dimming, the blur and the pace cursor's tag use the choice the page itself starts on, since their lists come from data or a script. Wave 1's `keepHashTarget` was folded into the page script, which already lands a linked setting clear of the header and the bar, and now settles it again when presets and tags fill in, after the load event and when the fonts arrive, until the reader moves. The theme grid's two kind headings became h4, under the group's h3. Typing settings, in the test bar's More menu, now opens `/settings/#typing-test`.

### The shared contents, 1 November 2026

On `task/nav-contents` the list of categories became the contents component the stats page now uses too (`partials/contents.njk`, `assets/js/contents.js`, `css/partials/pages/contents.css`; plans/parity.md, section 11, item 1). The search and Show only changed are this page's own, in the component's two slots. What changed for a reader: on a phone or tablet the Sections button names the category in view, and opens the list in a sheet from the bottom of the screen (a modal dialog, closed by Escape, a tap outside, Close or a swipe down) instead of a panel under the bar, with Show only changed in it. The ids are kept (`settings-bar`, `settings-sections-toggle`, `settings-search`, `settings-changed-only`); the links are `.contents__link` in `nav.contents__nav`, and `check-settings-page` follows them. The category marking, the sheet and going to a category live in `contents.js`; `settings-page.js` shows a category hidden by a filter before the list goes to it (the `gt:contents-go` event) and keeps its own handling of the address.

### Two more categories, 7 November 2026

On `task/sections`, Modifiers became a category of its own, Look was split into Look and Text and cursor, and the list beside the page names every group under its category, made from the page when it is built. The reasons and the measurements are in `notes/settings-stats-sections.md`.

Left for later:
- The hints themselves still need the copy plan's phase 3 (plain words, one idea each).
- The parity branches' new rows (theme grid, caps lock warning, readout styles, keyboard modes, speed units, test rules) slot into the categories above: the theme grid replaces the Preset row under Look, Theme; the caps lock warning and readout styles go under While you type, Live numbers; keyboard modes under Keyboard, On-screen keyboard; speed units under While you type; the Test rules dialog belongs beside Typing test, Difficulty.
