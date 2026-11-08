# Icon plan

Icons should do one job: let a person recognize a control or a state faster than reading its label would. To do that they must be consistent, mean one thing each, and never be the only way something is said. GuerillaType has no icon system yet. About 45 drawings are pasted into nine files at six sizes and five stroke widths, the same idea is drawn three different ways, and the same symbol stands for several things. The app icons tell the same story: five different marks in use. This plan replaces all of it with one set, one set of rules, and one source for every app icon.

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
