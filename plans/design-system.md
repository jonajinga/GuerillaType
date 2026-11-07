# Design system and style guide plan

The site should look like one thing, made with care, at every width and in every theme. It nearly does: the monochrome restyle gave it a clear voice in type and color. But underneath, most values are typed by hand, several components exist in four to six versions, four of the sixty themes break common components, and the style guide that once described it is out of date and off the site. This plan settles the brand, puts every value into tokens, reduces each component to one version, cleans out what is dead, and builds a style guide that is generated from the real CSS so it cannot drift again.

## Where things stand

From the survey of 15 October 2026.

**CSS.**

- All 76 partials are joined into one file that blocks rendering on every page: about 321 KB minified, 54 KB compressed.
- The print styles, 12 KB of it, sit inside the main file.
- About 12 KB of whole files and about 200 class names are dead. Some served the pages taken off the site (analytics, community stats, changelog); others serve features that were removed (the settings modal, the stats strip in the menu, the profile switcher).
- There are 181 `!important` rules.

**Tokens.**

- There are 19 color tokens, plus a second set of names borrowed from the design system the restyle came from, so two naming systems sit side by side.
- The type scale, spacing scale, shadows and motion have tokens, but they are used about half the time:
  - 329 font sizes are raw values, 79 of them distinct;
  - 961 spacing values are raw, against 721 that use a token;
  - 56 hex colors sit outside the token file.
- There are no tokens for z-index (15 different values) or breakpoints (29 of 106 media queries are off the stated scale).
- The header height falls back to four different values.
- `var(--fg)` is used and never defined.

**Themes.**

- There are sixty: five of the site's own and fifty-five from other projects. The monochrome identity survives only in Light, Dark and Midnight.
- Four common components break in most themes because they put white text on a theme color:
  - the stats page highlight, invisible in Dark at 1.22:1;
  - the danger button's hover state;
  - text selection;
  - the menu panel's sun and moon, which work only in Light and Dark. Their button also drops a chosen theme.

**Typography.**

- EB Garamond, Inter and JetBrains Mono are loaded from Bunny Fonts in a stylesheet that blocks rendering.
- There are 22 line heights, and measures from 22 to 80 characters.
- About 185 font sizes are below the 14 px floor the tokens state.

**Components.**

- One button family with eight variants, plus eleven one-off button classes.
- Six separate segmented controls, which mark the active option three different ways.
- Fourteen card classes, despite a comment promising one.
- Five dialog shells with the same frame and different widths.
- About twelve chip classes.
- Six page-head patterns, and eleven pages with none.

**Layout.**

- The full navigation appears only at 1280 px and wider; below that there is only the menu button, even on a 1200 px laptop.
- The header buttons shrink to 40 px on phones, under the site's own 44 px rule.
- The viewport audit covers 12 of about 75 templates at five widths, and fails only on a console error.

**Brand.** At least five marks are in use:

- a red gorilla in the browser tab;
- a cream-on-navy gorilla face when the site is installed as an app;
- a full gorilla in the header, swapped for dark themes;
- a serif "G" on every link preview;
- an old coral "G" in unused files.

The default link preview still says "localStorage only · No accounts", which the accounts release makes false. `brand-flair.js` loads on every page and decorates a footer gorilla that no longer exists.

**The old style guide** (`notes/pages/style-guide.md`) describes the design before the restyle: other fonts, other colors, rounded corners. It never covered themes, motion, layers, most components, icons or voice, and it was prose tables, never live examples.

## The standard

The models are the GOV.UK Design System and the U.S. Web Design System. They are not models for the look, which is GuerillaType's own, but for discipline:

- every value comes from a token;
- every component has one implementation and documented states;
- every component is accessible in every theme;
- the documentation is built from the same code the site runs.

For a typing site in particular, the measure is that the page you type on feels quiet, fast and exact at any size, and that nothing else on the site looks like an afterthought beside it.

Concretely:

- No color, size, space, layer, breakpoint or duration outside the token file, enforced by a lint gate.
- One implementation of each component, with every state (rest, hover, focus, pressed, disabled, loading, error).
- Every component passes contrast in all sixty themes.
- Every template looks right from 320 to 1920 px, in four themes, checked by screenshots.
- CSS under 35 KB compressed on the pages that matter most, with print styles separate.
- A living style guide that cannot fall out of date.

## Alignment

You wrote on 7 November 2026: "I think the text/UI text can be better aligned on the website." On a book page at 1220 px, the way back, the chapter's title, the prompt to start, the box and the text in the box began at five different places. This is the rule that settles it. It is done, and `npm run alignment` holds every page type to it at 320, 390, 768, 1220, 1440 and 1920 px.

**One column per page.** A page is one column, at most `--max-width` (1120 px) wide, with `--gutter` inside each side. The column's edges are the content box of `.site-main`.

- The header and the footer span the window, but their contents keep to the column's edges (`--frame-pad`): the mark starts where the page starts, and the header's last icon ends where the page ends.
- A page that is one list, one form or one feed (the library's lists of books, stories, poems, parables, quotes and idioms; contact; search; announcements) narrows its column to `--col-list` (48rem). Its head, and the hairline under the head, narrow with it, so the hairline ends where the list ends.
- No wrapper inside the column adds a second gutter.

**One left edge.** Within the column, everything starts on its left edge: ways back, headings, prompts, captions, labels, and the first letter of the text you type. Two kinds of thing need a word on what "starts" means:

- **A quiet control** (a link or an icon button with no fill at rest) lines up by its ink: the chevron of a way back, the box of an icon. Its hit area hangs outside the edge, into the gutter.
- **A box** (a card, a field, a button with a fill, the results card, the on-screen keyboard) lines up by its border.

**Boxed text.** When a box holds the text you read or type (the box a book page, a poem, a parable, an idiom or a quote is typed in), what matters is the text, not the border. The lines that go with the box (the way back, the title, the prompt, the caption, the bar) step in by the box's inset, `--read-inset` (its padding and border), so they start where the boxed text starts. The border sits outside that edge by the same inset on both sides.

**One right edge.** What ends on the right ends on the column's right edge, or the text's: the bar's last icon, the header's last icon, the results card.

**The practice page** carries the rule in two properties on `.practice-page` (`pages/practice.css`): `--tt-col`, the width of the text's column, and `--tt-inset`, how far the text sits inside it. The bar, the title, the line above the text, the caption, the progress line and the word list's credit all take both.

- A word test: the column, or the line width set in Settings. The line width is a length the same in every element (look.js turns "60 characters" into 60 times the typing font's advance times its size), so the title and the caption take exactly the text's width.
- A book page, a poem, a parable or an idiom: the reading box, `--read-box` (780 px), with the inset.
- A quote picked in the mode bar, or opened from the quotes: the mode bar never moves when the mode changes, so it spans the column, and the box spans it too. The bar's choices and the box share the column's edges, and the text, the prompt and the caption are the inset in from them.
- Tape: one line across the column; its words start where the cursor stays.

**Centered things.** A page head (eyebrow, title, lead) is centered on the column's axis, above a hairline as wide as the column. So are an item page's text (a poem, a quote, a book's page), the reader, the key hints under the test and the footer. Nothing else is centered.

**Exceptions.** On the narrowest phones (360 px and less), the practice page's header gives some of its padding to the test's controls, so the mark sits 8 px nearer the window's edge than the text.

## The work

### Phase 1. Settle the brand

1. **Choose the mark** (see the decisions below), and draw it as one vector master.
2. **Generate everything from that master**: the browser-tab icons, the app icons, the header mark, the link-preview cards, the print cover. The [icon plan](icons.md) lists every size.
3. **Settle the wordmark.** The italic `<em>` on "Type" has no visible effect today. Decide the lockup of mark and name, the minimum size, and when the name is hidden.
4. **Redraw the default link preview** with true wording in both builds.
5. **Move the unused brand files out of the build**, into `notes/brand/`, with a note of where the gorilla artwork came from and its license, which is recorded nowhere today.

### Phase 2. Tokens for everything

1. **Add on-color tokens** (`--on-accent`, `--on-bad`, `--on-focus`) to every theme, and fix the four components that put white on a theme color. Fix the menu panel's theme button so that it works in all sixty themes and keeps a chosen theme.
2. **Choose one naming system.** Keep the site's own names (`--bg-*`, `--fg-*`); retire the borrowed aliases, or keep them only as documented synonyms.
3. **Add the missing scales**:
   - z-index: base, raised, sticky, overlay, modal, toast;
   - one scrim color;
   - one header height;
   - breakpoints at 480, 768, 1024 and 1280, written as named custom media at build time;
   - a type floor, shared with the accessibility plan.
4. **Move every raw value onto a token**, file by file, starting with the typing surface, the practice bar and the results card.
5. **Add a lint gate** (`check-tokens`) that fails the build on:
   - a hex color outside the token and theme files;
   - a raw z-index;
   - an off-scale breakpoint;
   - a font size below the floor;
   - an undefined custom property.

### Phase 3. One of each component

Reduce each family to one implementation, in its own partial, with every state:

1. **Button**: primary, secondary, quiet, danger; small and large; with icon.
2. **Segmented control**: one pattern for every place that picks one of a few options, marking the active option with `aria-pressed` everywhere.
3. **Card**: one base with variants for a link card, a stat card and a list item.
4. **Dialog**: one shell, one width scale, one header. Replace the remaining native `confirm()` and `alert()` boxes (in the theme builder and three games) with it.
5. **Page head**: one pattern with an optional eyebrow, title, lede and actions.
6. **Toast**: information, success and error, where error stays until dismissed.
7. **Chip and badge**: one, with a selected state.
8. **Form controls**: text field, select, switch (labeled and focusable, per the accessibility plan), file button.
9. **Tabs, table, empty state**: one each.
10. **The typing surface, practice bar and results card**: documented as the site's signature components, with every state: idle, typing, paused, finished, error, every caret style, every theme.

### Phase 4. Layout and widths

1. **Move every media query onto the four breakpoints.**
2. **Decide the navigation between 1024 and 1279 px**: either a compact primary navigation, or the menu button with a visible label.
3. **Bring every control to 44 px at every width**, the header buttons first.
4. **Simplify the practice bar**, which has six breakpoints of its own.
5. **Widen the viewport audit**:
   - every template in the sitemap;
   - widths of 320, 375, 768, 1024, 1280, 1440 and 1920;
   - four themes (Light, Dark, a high-contrast theme, one colorful theme);
   - a check for sideways overflow;
   - screenshot comparison against approved images, so a change that moves things is seen before it ships.

### Phase 5. Clean out and speed up

1. **Delete the dead CSS**: the files and classes listed in the survey, and `brand-flair.js`.
2. **Correct the stale comments** that describe old fonts, old widths and removed pages.
3. **Serve print styles as a separate file** for print only.
4. **Split the CSS** into a small shared core and per-page files for the heaviest pages (library, stats, quotes), so that the home and practice pages load only what they use.
5. **Self-host the fonts.** It removes a render-blocking request to a third party and one more outside party from the privacy page. Subset each face to the characters the site uses, and keep the size-adjusted fallbacks so text does not jump as fonts arrive.

### Phase 6. The style guide

**Where it lives.** You took the style guide off the public site on 8 October 2026, and it should stay off. Build it from a separate input, `notes/style-guide/`, with its own Eleventy command (`npm run styleguide`), so that it is built on your machine and in previews but never in production.

**What it contains.**

1. **Principles**: a page of the few rules that decide everything else (quiet, exact, readable, the same in every theme).
2. **Tokens**: tables generated from `tokens.css` and `themes.js` at build time, with swatches for every theme, so that they can never disagree with the code.
3. **Themes**: the contrast targets, the on-color rule, and how to add a theme.
4. **Type**: the scale with specimens, the measure, the rules for labels and numbers (lining, tabular figures in results).
5. **Space, layout, breakpoints, motion and layers.**
6. **Components**: every component from phase 3, rendered live from the real CSS, in every state, with short notes on when to use it and when not.
7. **Icons**: the set, the sizes, and the one-meaning rule, from the [icon plan](icons.md).
8. **Brand**: the mark, the wordmark, the app icons, the link previews, with sizes and clear space.
9. **Voice**: the style sheet and glossary from the [copy plan](copy.md).
10. **Accessibility**: focus, targets, motion, contrast, from the [accessibility plan](accessibility.md).
11. **Do and don't**: real examples from the site, before and after.

## How we will know it is done

- The token lint passes with no exceptions.
- Every component has one implementation, shown in every state in the style guide.
- Every template passes the widened viewport audit in four themes with no unexpected change.
- Contrast holds for every component in all sixty themes.
- The CSS budget holds.
- One mark is used everywhere.

## Decisions for you

1. **The mark.** The restyle's newsprint look and the illustrated bandana gorilla pull in different directions. Three choices:
   - keep the gorilla and simplify it into a one-color mark that sits well beside the type;
   - make the serif "G" the logo and keep the gorilla for illustration;
   - commission a new mark.

   Recommendation: the first, which keeps what people already recognize.
2. **The fifty-five themes from other projects.** They break the monochrome identity, but people enjoy them. Recommendation: keep them, grouped under "More themes" in the picker, below the site's own five.
3. **Self-hosting fonts.** Recommendation: yes, for speed and for privacy.
4. **Navigation between 1024 and 1279 px.** Recommendation: a compact primary navigation, so that laptop screens get the full navigation.
5. **Where the style guide lives.** Recommendation: `notes/style-guide/`, built by its own command, never published.
