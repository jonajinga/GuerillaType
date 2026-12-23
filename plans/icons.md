# Icon plan

Icons should do one job: let a person recognize a control or a state faster than reading its label would. To do that they must be consistent, mean one thing each, and never be the only way something is said. GuerillaType has no icon system yet. About 45 drawings are pasted into nine files at six sizes and five stroke widths, the same idea is drawn three different ways, and the same symbol stands for several things. The app icons tell the same story: five different marks in use. This plan replaces all of it with one set, one set of rules, and one source for every app icon.

## Icons of our own, and the bottom bar as keys (December 22, 2026)

The October plan below still stands, but for one thing: the family of our own replaces that plan's decision 1, which said Lucide only and no drawing of our own. The October plan's table of meanings, its rule that an icon is never the only cue, and its app icons all stay.

**Where it stands, December 23, 2026.** The owner approved the icons shown to them by then: "I approve all new icons". Fifteen drawn the night before had not been shown, so that approval does not cover their drawings: four for the keyboard pages (the two hills for Show as land, Change your layout, Keyboards people made, and Set the keys to your hands), and eleven for the wishlist, gifts, and the gift exchange. They are on the owner's page now, hold nothing back from shipping, and may still be drawn again. The family is built into the whole site, and the bar is five keys, which show icons alone by the owner's word of the same day (see "The bar"). An icon drawn from now on follows `art/icons/STANDARD.md`: three drawings, and the owner chooses.

Boards drawn on December 22, 2026. The owner chose the Keycap style and bar 1 on the same day. What follows is the plan as it was made; notes say where the build differs.

The owner, December 22, 2026: "I'm wondering about replacing all icons with custom icons we build here just like we've done for our ribbons medals service xp rank icons etc. I feel this would look much better and allow for truly unique icons throughout the site and ensure each matches the links better". Then: "Yes forget my rule and show me design boards. I also wonder if a cool idea would be to shape the bottom mobile navbar buttons to be more key shaped?"

The rule set aside for the boards was "Icons are Lucide only". The release that brought the family changed it.

### The whole family (third round)

The owner, December 22, 2026, on the twelve, the bar of keys, and the four additions: "I approve everything and you can work on the res of the icons as well".

- 241 icons: 163 places, which cover all 171 addresses in the inventory, and 78 signs. `art/icons/places.mjs` and `signs.mjs` draw them, and `family.mjs` writes `family.json`, which is the table of meanings: each icon's name, idea, addresses, search words, and drawings.
- Two addresses share an icon only when they lead to one subject, as Proverbs to read and Proverbs to type do. Missions and Today's mission are one address and keep a drawing each, as the owner agreed.
- `check-family.mjs` measures all of them. Its limits are looser than the twelve masters' and are written in `STANDARD.md`.
- `family-screens.mjs` puts them into the built pages by address, and `family-board.mjs` writes the page the owner reviews them on.
- The owner approved these on December 23, 2026.

### The twelve masters (second round)

The owner, December 22, 2026, on seven steps to make the family world class: "I want all of those except 5. Because I will review it all. Yes start with those twelve and also consider how we can introduce other world class/best in class standards". Step 5 was a naming test with typists, so there is none: the owner judges every icon.

- `art/icons/versions.mjs` holds three new versions of each of the twelve, and `masters.mjs` the one picked, drawn at 16, 20, 24, and 48 px, at rest and filled.
- The twelve: Practice (the F and J keys), Compete (a cup made from a key), Library (a field crate of books), Learn (the cap, its board a keycap), You (a key in the bandana), Personal bests (a flag on the summit), Missions (the map, its objective ringed), Today's mission (today's leaf with the same ring), Leaderboards (a podium of three keys), Word lists (A to C), All lessons (a stack of cards), and Shop (the stall).
- `art/icons/STANDARD.md` is the draft standard, and `check-masters.mjs` measures the drawings against it.
- Recommended for the first release: the filled form for someone who asks for more contrast, icons that step up a size with larger text, one table of meanings that the build checks, and a record of changes with aliases for names that go.
- Recommended for later: large drawings of the same family for empty pages, and the installed app's shortcuts.
- Approved by the owner on December 22, 2026: the twelve, the bar of keys with the lit key, and the four parts above.

### The recommendation

1. **Style B, Keycap.** A line of 1.5 px with a foot of 2.75, as a key has a front edge, and a key's round corners. For the page you are on, the cap is filled.
2. **Bar 1, caps on a plate.** Five keycaps on a solid plate, the key of the page you are on held down and lit. It is 66 px tall, as the bar is today.

### What the site has

`art/icons/inventory.json` lists every icon, where it is used, and what it means (`node art/icons/inventory.mjs` writes it again, with accounts on).

- 171 files, 80 KB in all, and 86 second copies in `src/assets/js/util/icons.js`.
- 171 places show an icon. 46 icons serve more than one place: keyboard serves 8, flag 6, and list-ordered 5.
- 12 files are used nowhere. 9 names have a drawing for scripts and no file. The results card pastes its own.
- Missions and Today's mission are the same address, so their shared target is one place under two names.
- The chevron at the end of a menu row is drawn by the stylesheet, not by a file.

### The three styles

| | At rest | The page you are on | For | Against |
|---|---|---|---|---|
| A. Stamp | Solid, with cut corners and stencil gaps | Cut out of a tile | Bold, and lightest to load | Loud in a long menu, and close to the rank marks |
| B. Keycap | A line with a heavy foot | The cap filled in | Light in a menu, with a clear filled form | The most bytes |
| C. Lamp | Half in the light, half in the dark | All ink | Most character at 48 px | Crowded at 16 px, and its two states are close |

Each has the same 24 icons, drawn at 16 and 24 px, with a 48 px drawing on the bones of the 24. `art/icons/draw.mjs` draws them, and `extra.mjs` sketches the 35 others that the screens needed.

### The naming test

One fresh reader, a small model, for each cell. It is a hint and not a study.

| | Named with no list, 24 px | Matched to the names, 16 px |
|---|---|---|
| Today | 17 of 24 | 19 of 24 |
| A. Stamp | 22 of 24 | 24 of 24 |
| B. Keycap | 19 of 24 | 24 of 24 |
| C. Lamp | 20 of 24 | 24 of 24 |

Today's five misses at 16 px are all places that share a drawing. With no list, every reader took the cup for Achievements and missed the stopwatch of Personal bests. The first drawing of Word lists, the letters "Aa", was taken for fonts and was drawn again.

### The bar

| | Height | Target at 390 px | Verdict |
|---|---|---|---|
| Today | 66 px | 71 by 56 | |
| 1. Caps on a plate | 66 px | 68 by 51 | Recommended |
| 1b. The same, the held key not lit | 66 px | 68 by 51 | If the lit key is too strong |
| 2. One long key | 56 px and a 5 px edge | 73 by 56 | Reads as buttons, not as a key |
| 3. Flat keys, no plate | 56 px | 68 by 56 | Worse: the page's words show between the keys |
| 4. One key in today's bar | 66 px | 71 by 56 | The page you are on looks raised, not pressed |

- The press is 3 px and 60 ms, and there is none with less motion.
- **Changed on December 23, 2026,** by the owner, who had used it: "I want to replace the fj icon with a keyboard icon. Also there is a delay in keeping those buttons and so it doesn't feel like a keyboard like we want it to." Practice is a keyboard; Settings, Keyboard has a keyboard over a slider. A key goes down in the frame it is touched, for 80 ms at the least, and lights as it is let go (`nav.js`, `wireKeys`).
- **Changed on December 23, 2026,** by the owner: "Go ahead and remove the text from the bottom navbar links, I want icons only". The keys show icons alone, larger, and the names stay for a screen reader; the two rows are gone with the words. The next lines tell of the bar as it was first built.
- At 320 px every label is on one line. With larger text the keys go to two rows, three and two, where today's bar breaks its words. That is 61 px taller, for those people only.
- The dot on You, the space above a phone's foot, and the hiding of the bar stay as they are.
- `check-bottom-bar` asks for targets of 56 by 56. It would ask for 48.
- The colors of a keyboard a person owns: tried, and too much. The keyboard already shows on the desk, the live keyboard, and the profile.

### The cost

- About 230 to 300 ideas: one for each of the 171 places, and the signs on buttons. About 650 to 800 drawings: 16, 24, and the filled 24 for a place, 16 and 24 for a sign.
- The places in one file, `icons.svg`, fetched once and kept for offline use. The bar, the header, and the signs stay in the page.
- By estimate from the 59 drawn, all 171 places at 24 px, at rest, take about 18 KB compressed as stamps, 30 as keycaps, or 24 as lamps. Today each page carries its own: 5.8 KB of the Compete menu's 24.2.
- The bar's keys add 0.3 KB to `global.css`, 42.1 to 42.4, under its limit of 44.
- The site shows icons at 18 px in most rules, then 16 and 20. The family would settle on 16, 20 (the 24 drawing), 24, and 48.
- The drawing script needs `canvaskit-wasm`, which joins and cuts the shapes. It is not a dependency of the site. When the family is built it would be a development dependency or the written files would be kept, as they are here.

**Gates that change:** menu-coverage, menu-subtext, bottom-bar, picture-menu, leaderboards-hub, leagues, live, collections-share, daily-result, ladders, modifiers, numpad, pinned, recipes, quarters, support, shared-boss, today, ranked-cards, search, and calm.

**A new gate, `icons`:** no two addresses share a drawing; every place has one; every name used has a file at each size it is shown; no page's menu mixes two families; every drawing is one closed path in `currentColor`; each is under its budget.

### The order of releases

**As built:** two releases, not seven. Nearly every icon is drawn by the same code, so a part of them alone would have left two sets side by side in one menu. The first carries the whole family, the rule, and the gate; the second carries the bar. With more contrast asked for, the lines are thicker; the filled form would have put a second drawing beside every icon. The public page that gives the family away is still to be made. The order first planned was:

1. The rule in `CLAUDE.md` and `docs/rules.md`, the kit, the new gate, and the signs, everywhere at once, since every surface holds a chevron.
2. The bottom bar as keys, with its icons.
3. The You menu.
4. Every section's menu, on phones and computers.
5. Settings.
6. The test bar and the results card.
7. The Everything pages, the guide, games, and the rest. Then today's files and their notice go.

After the last, a public page shows every icon with its name and gives it away as a file or as code, CC0.

### Movement

On press, and only where it says what the press does: the gear turns an eighth, restart turns back, next moves on, share lifts. Icons in rows stay still. None with less motion.

### Decisions

All four were settled by the owner as recommended.

1. Which style. Recommended: B.
2. Which bar. Recommended: 1, with the lit key.
3. Personal bests: the stopwatch with a star, or a flag on a summit. Recommended: the summit.
4. Missions and Today's mission open one page. Whether each keeps its own drawing. Recommended: yes, as a named exception in the new gate.

### How to draw the boards again

Install `canvaskit-wasm` outside the repository and name its folder in `GT_CANVASKIT`. Then run `draw.mjs`, `extra.mjs`, `versions.mjs`, `masters.mjs`, `screens.mjs` (over a served build with accounts), and `board.mjs`, all in `art/icons/`.

## Where things stand

From the survey of 15 October 2026.

**How icons are drawn.**

- Inline SVG in templates:
  - the header (gear, fullscreen, search, sun and moon);
  - the menu panel, about 17 icons;
  - the practice bar, 8 icons with no visible label at any width;
  - blog sharing, 5 icons.
- SVG built in scripts: 14 on the results card and 13 in the share sheet, nine of them hand-drawn copies of other companies' logos.
- Three icons drawn in CSS, one with a hard-coded color that ignores the theme.
- Text characters standing in for icons: × for close in eight places, ⌕ (a "telephone recorder" sign) for search, ▾ and ▸ for disclosure, two kinds of sort arrow, ★ ✓ ♥ ▲ ⚠, and about 160 arrows in link labels.
- Emoji: sixteen on the games page, two as sprites in the race game, one on the contribute page, which also keeps the letter chips you removed from the megamenu.
- A check-mark SVG is repeated in each of the 60 theme-picker rows, so every page carries 60 copies.
- No sprite, no icon font, no shared helper. An `inlineSvg` shortcode exists in `eleventy.config.js` but points at a folder that does not exist.

**Consistency.** Every icon uses a 24-unit grid, which is good. But:

- stroke widths are 1.8, 2, 2.2, 2.4 and 2.5;
- sizes are 11, 14, 15, 16, 18, 20 and 22 px, set in three different ways;
- pause and stop have rounded corners, though the restyle squared everything else.

**One idea, several drawings; one drawing, several ideas.**

- Close is text in eight places, an SVG in one, and a CSS mask in another.
- ★ means personal best, earned achievement, a rating and "leave a review".
- ♥ means favorite and also links to Contribute.
- The X (formerly Twitter) logo is the same diagonal cross as Close.
- One circular arrow means Restart, Next test and Type again, while Repeat test uses a different one.

**Accessibility.** Inline icons are correctly hidden from screen readers, and icon-only controls have names. But:

- earned and locked achievements differ only by a hidden symbol;
- the flagged-run warning lives only in a tooltip;
- the streak chip reads "3 d" or just "3";
- arrows are read aloud inside button names;
- the fullscreen icon never changes to "exit fullscreen";
- an error toast differs from a normal one only by color.

**App and brand icons.** Five marks are in use (the [design plan](design-system.md#where-things-stand) lists them):

- The installed-app icons are an off-center crop marked "maskable", which phones will cut badly.
- The 512 px icon is a 180 px image scaled up, and looks soft.
- The service worker stores icons the pages do not use.
- There is no `favicon.ico`, no SVG favicon of the current mark, no padded maskable icon, no monochrome icon, no manifest id, no install screenshots, no icons for the four app shortcuts, and no dark theme color.
- The structured data names the 1200 by 630 preview card as the site's logo.
- A 2 MB master image and a dozen unused icon files are copied into every build.

**License.** Many of the icons match Feather (MIT) or Lucide (ISC), and the changelog names one Lucide icon outright. Neither license is a problem, but both ask for credit, and the project's notices give none. The source and license of the gorilla artwork are not recorded anywhere.

## The standard

- **One set**: one grid (24), one stroke width, the same caps and joins, color from the text around it, sizes from three tokens.
- **One meaning per symbol, and one symbol per meaning**, written down in a table and checked by a gate.
- **Never the only cue**: every icon sits beside a visible label, or carries a name for screen readers and shows its label on hover and focus.
- **Complete app icons**, made by script from one vector master, covering every platform that installs or bookmarks a site.
- **Clear licenses**, credited in the notices.

## The work

### Phase 0. Credit what is already in use

Add Feather (MIT, © Cole Bemis) and Lucide (ISC) to `THIRD-PARTY-NOTICES.md` and the license bundle now, since icons drawn from both are already live. Record the source and license of the gorilla artwork.

### Phase 1. Choose the set and write the table of meanings

1. **The source is Lucide**, decided on 15 October: Lucide icons only, used only where an icon earns its place, and no color emoji anywhere.
2. **Write the table of meanings**, one row per idea, with the icon and the label it always carries. A first draft, by area:
   - Moving around: menu, close, search, back, forward, expand, collapse, external link.
   - Typing: restart, pause, resume, stop, settings, keyboard, fullscreen, exit fullscreen, help.
   - Practice options: punctuation, numbers, auto-advance.
   - Results: next test, repeat this test, practice missed words, practice slow words, share, download image, copy link.
   - Marks: rating (star), favorite (heart), complete (check), personal best (ribbon), achievement (medal), streak, flagged run (flag).
   - Status: information, success, warning, error.
   - Look: light theme, dark theme, more themes.
   - Account: account, sign in, sign out, inbox.
   - Lists: sort ascending, sort descending, filter, show as table, print.
   - Games: one Lucide icon per game, replacing the emoji.
   - Achievement families: one Lucide icon per family, from the [achievements plan](achievements.md).

   Each meaning gets one icon, and no icon serves two meanings. The star is for ratings only; personal bests and achievements get their own.

### Phase 2. Build the system

1. **One sprite file** (`/assets/icons.svg`) of `<symbol>` elements, built at compile time from one folder of source SVGs.
2. **One way to place an icon in a template** (repurpose the dormant `inlineSvg` shortcode as `{% icon "restart" %}`) and **one in scripts** (`icon("restart")`). Both write `<svg aria-hidden="true"><use href="…#restart"/></svg>`.
3. **Three size tokens** (16, 20 and 24 px), stroke width set once in CSS, color from `currentColor`.
4. **A gate, `check-icons`**, that fails the build when an SVG in a template or script is neither a chart nor a use of the sprite, when an icon is not hidden from screen readers, when an icon-only control has no name, or when an icon is used for a meaning other than its own.

### Phase 3. Replace what is there

1. **Every text character acting as a control**: the eight × closes, the three ⌕ searches, the ▾ and ▸ disclosures, the two kinds of sort arrow.
2. **Every inline drawing**, in the header, menu panel, practice bar, results card, share sheet, blog and stats page, and the 60 theme-picker checks, which become one shared symbol.
3. **The emoji** on the games page, the race sprites, and the contribute page's letter chips, in keeping with your decision to keep the megamenu free of icons. The megamenu stays text only, and the stray hover arrow on its labels goes.
4. **Arrows in link labels**: take them out of accessible names everywhere, and decide with the copy plan whether they stay as visible decoration.
5. **The practice bar** gets visible labels at widths where they fit, and a tooltip on every icon at widths where they do not.
6. **States that need words**: the fullscreen button switches to "Exit fullscreen"; error toasts gain the error icon and the word "Error"; the streak reads "3-day streak" to screen readers.

**The library's pages, done on 1 November** (`task/library-minimal`): the ▸ ▾ disclosures, the ✓ and ♥ marks, the ★ rating, the ⌕ search sign, the ↺ paragraph reset and the arrows in Previous, Next and the pager are Lucide icons (check, heart, star, search, eraser, chevrons), drawn by `inlineSvg` in templates and by `util/icons.js` in scripts. Secondary actions there are icon buttons with a name and a tooltip. The quote marks on the results card use the same heart and star. The × in the shared confirm and prompt dialogs (`util/modal.js`) is still a text character.

### Phase 4. App and brand icons

From the one master chosen in the design plan, a script (`gen-icons.mjs`) writes:

- `favicon.ico` (16, 32 and 48 px) and `favicon.svg`, with a dark-mode version inside it;
- `apple-touch-icon.png` at 180 px, opaque and padded;
- manifest icons at 192 and 512 px for "any";
- a separate maskable icon at 512 px with the mark inside the safe zone;
- a monochrome icon for systems that tint icons to match the wallpaper;
- 96 px icons for each of the four app shortcuts;
- the square logo the structured data should name.

The script also updates the manifest (an `id`, install screenshots for narrow and wide screens, the shortcut icons), adds `theme-color` for light and dark, makes the service worker store the icons the pages actually use, and removes the unused files from the build.

### Phase 5. Other people's logos

1. **Share sheet**: either use each platform's own logo files under its published brand rules, or drop the logos and use plain text labels. Hand-drawn imitations are the one option to rule out.
2. **Sign-in buttons**: before accounts launch, follow Google's and GitHub's published rules for their sign-in buttons, which Google in particular enforces.

## How we will know it is done

- The icon gate passes.
- Every icon on the site comes from the sprite, matches the table of meanings, and sits beside a label or carries one.
- No emoji or text character acts as an icon.
- The app icons pass the install checks in Chrome and Safari, and look sharp on a phone's home screen.
- The notices credit every source.

## Decisions for you

1. **The source of the set.** Decided on 15 October: Lucide only (ISC license, credited), used only where an icon earns its place. Where Lucide has nothing that fits, the answer is a text label, not a drawing of our own.
2. **Stroke width.** Recommendation: 1.75, slightly lighter than today's 2, to sit well beside Garamond and Inter.
3. **Share-sheet logos.** Recommendation: plain text labels. They are the simplest, need no permission, and match the site's quiet look.
4. **Arrows in link labels.** Recommendation: keep them only where a link leads off the site, and remove the other 160.
