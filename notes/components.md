# The components

Written 13 November 2026, for phase 2 of the quiet redesign ([plans/quiet.md](../plans/quiet.md)). The plan's standard asks for one component of each kind. This note lists them: what each is for, its classes, and when to use it. The rules live in `src/assets/css/partials/components/`, one partial for each, and the first comment of each partial says the same in short, with the markup.

This note is kept here and not on the site, since behind-the-scenes pages stay off it.

## The rules that hold for all of them

- **Targets.** Every control is at least 44 by 44 px (`--tap-target`). A row of a list on a touch screen is 48 px (`--tap-row`). A link inside a sentence may be 24 px with clear space around it.
- **Text.** Nothing is drawn under 12 px. `--fs-100` (12 px) is the smallest size; `--fs-150` is 13 px; `--fs-200` (14 px) is the usual small label.
- **One name for one thing.** New markup uses the class named here. An older class that is listed as "the same component" shares the same rules and keeps its name only because scripts and gates select it. Do not write new rules for an older class; change the component.
- **State is an attribute.** A chosen option, an open panel and a switch that is on are marked with `aria-pressed`, `aria-current`, `aria-selected`, `aria-checked`, `aria-expanded` or `:checked`, and the look follows the attribute. No class says "active".
- **Icons** are Lucide, placed with `{% inlineSvg "name" %}`, which writes `<svg class="icon icon--name">`. To size or color one, wrap it or select `.icon` inside the component.
- **Colors and sizes** come from `tokens.css`. A component sets no color of its own, so all 190 themes follow.

## Grouped list

`components/grouped-list.css`

A short list of rows that a person presses or sets: a section page, the phone menu, a group of settings, the reports of Stats. Not for a catalog of books, quotes or lessons; those keep the list rows of `quotes.css`.

| Class | What it is |
|---|---|
| `.glist` | One or more groups, with the space between them. |
| `.glist__group` | A title, its rows and a footnote. |
| `.glist__title` | The group's title, above the rows. Optional. |
| `.glist__rows` | The tinted, rounded surface that holds the rows. A `<ul>`, an `<ol>` or a `<div>`. |
| `.glist__row` | One row: 44 px tall at least, 48 px on a touch screen. An `<a>`, a `<button>`, a `<label>` or a `<div>`. |
| `.glist__icon` | A Lucide icon before the label. Optional. |
| `.glist__label` | The name, at the left. |
| `.glist__sub` | A second, muted line inside the label. Optional. |
| `.glist__value` | The value now set, muted, at the right. Optional. |
| `.glist__chevron` | A span around Lucide `chevron-right`, at the far right. |
| `.glist__footnote` | One short line under the rows, for the whole group. Optional, and at most one. |
| `.glist__hit` | On the one control of a row that cannot be a label: its target covers the row. |
| `.glist__row--danger` | An action that deletes for good. |
| `.glist--inset` | The list on a tinted sheet or panel: the rows take the next tint. |
| `.glist--plain` | No tint and no hairlines: a sidebar's list on the page's own paper. |

When to use which row:

- **It opens a page:** `<a class="glist__row">`, ending in a chevron (decision N3).
- **It does something in place:** `<button class="glist__row">`, with no chevron.
- **It holds one control** (a switch, a list): `<label class="glist__row">`, so the whole row works the control.
- **It holds two or more controls:** `<div class="glist__row">`, and each control keeps its own 44 px target.
- **It is the page or section now shown:** add `aria-current="page"` or `aria-current="true"`.

## Button

`components/buttons.css`

Something that happens when pressed. A place to go is a link or a row; a value that is on or off is a switch.

| Class | What it is |
|---|---|
| `.btn` | The plain button: a tinted fill, 44 px tall. Most buttons. |
| `.btn--primary` | The one main action of a screen, filled with the ink (decision N1). At most one on a screen. |
| `.btn--quiet` | No fill until pointed at. |
| `.btn--icon` | An icon alone, 44 by 44 px. It needs an `aria-label`. |
| `.btn--big` | 48 px tall with 16 px text: a primary button alone above a list. |
| `.btn--small` | Looks 30 px tall, inside a row or beside a field. Its target is 44 px, by an `::after` that reaches 7 px above and below. |
| `.btn--block` | The whole width of its column. |

The main action above a list, on Practice and on Learn, is `class="btn btn--primary btn--big btn--block"`.

A small button's target is larger than the button, so leave 14 px clear above and below it, and never give it `overflow:hidden`. The owner's boards draw the small button 34 px tall; a surface sets `--btn-small-h:34px` when it is rebuilt.

Kept for older markup, each the plain button: `.btn--secondary`, `.btn--ghost`, `.btn--danger`. New markup does not use them.

On Lessons, Drills and Challenges the Start button of a row covers the whole row (`.lc-row--start .lc-start`, `list-controls.css`), so the row is the target.

## Information button

`components/info-button.css`

Fuller help (decision 3). A control shows its name and its value, a group may have one footnote, and anything longer is in the guide. `.info-btn` opens it: a 44 by 44 px target with Lucide `info`, at the right of a group's title or of a dialog's title row. It always has an `aria-label` that names what it explains. `.info-btn--hang` lets it sit beside a line of text without making the line 44 px tall.

Since release 41a (Help in place, 15 November 2026) it opens its information sheet on the page: `.dialog.info-sheet`, a sheet from the bottom under 640 px and the dialog in the middle above, with a title, the opening paragraph of its part of the guide, More in the guide and Close. Write the button as a link to the guide (`<a class="info-btn" href="/guide/#id">`), so it works with scripts off; the build gives it its sheet from the built guide (`scripts/lib/guide-sheets.mjs`), and `util/opens.js` opens it. A page with words of its own writes the sheet with `{% infoSheet id, title, guide %}` and names it on the button with `data-opens`. A part of the guide that an information button opens begins with a paragraph of one to three sentences; the build fails on one that does not. `npm run info-sheets` holds all of it.

## Switch

`components/switch.css`

A setting that is on or off and takes effect at once.

| Class | What it is |
|---|---|
| `.switch` | A `<label>` around a checkbox and its track. The label is the target, 44 by 44 px at least. |
| `.switch__track` | The track, 44 by 26 px, with its knob. Also used alone inside a `<button role="switch">`. |

The same component, under older names: `.toggle` and `.toggle__track` (Settings, Test rules, Modifiers). The phone menu's two switches are `.switch__track` inside a `<button role="switch">` since phase 3.

In a grouped list the row is the label: `<label class="glist__row">` with the name in `.glist__label` and the `.switch` at the right.

## Segmented control

`components/segmented.css`

One choice among two to five short names that fit on a line, where the choice changes what is shown at once. More than five, or long names, is a `<select>`.

| Class | What it is |
|---|---|
| `.seg` | The well that holds the options. It scrolls sideways when they do not fit, and never wraps. |
| `.seg__opt` | One option, 44 px tall and at least 44 px wide. A `<button>` with `aria-pressed`, an `<a>` with `aria-current`, or a `<label>` around a radio. |
| `.seg--full` | The options share the whole width in equal parts. |

The same component, under older names: `.tabs` and `.tabs__btn` (the leaderboards, the games, Course or Training), `.kb-toggle` and `.kb-toggle__btn`, `.contrib-toggle` and `.contrib-toggle__btn` (Stats), and `.lines-switch` (first and last lines).

Not this component: the chips that filter a list (`.lib-chip`, `.tag-chip`), where any number may be on, and the modes of the test bar (`.mode-bar__opt`, `test-bar.css`): six modes and up to five lengths on one line, each a 44 px target with its fill drawn 4 px inside it.

## Dialog and sheet

`components/dialog.css` and `components/sheet.css`

A **dialog** is a question or a short task that must be finished or closed first. On a computer it is a box in the middle of the window. A **sheet** rises from the bottom edge of a phone and holds a few controls that belong to the page under it. Under 640 px every dialog is drawn as a sheet. Both are a native `<dialog>` opened with `showModal()`.

| Class | What it is |
|---|---|
| `.dialog` / `.sheet` | The frame. |
| `.sheet__grip` | The small bar at the top of a sheet. Decoration only. |
| `.dialog__head` / `.sheet__head` | The title row. It stays in view while the body scrolls. |
| `.dialog__title` / `.sheet__title` | The title, an `<h2>`. |
| `.dialog__close` / `.sheet__close` | Close: 44 by 44 px, at the right of the title row, with Lucide `x` and `aria-label="Close"`. |
| `.dialog__body` / `.sheet__body` | The contents. The sides and the bottom keep clear of a phone's safe areas. |
| `.dialog__foot` / `.sheet__foot` | A last small line inside the body. Optional. |

Rules of use (standard 6): a dialog or a sheet never opens another one; a tab of the bar never opens a sheet; a list of places to go is a page, not a sheet.

The same components, under older names: `.rules-dialog` (Test rules, Modifiers, Search quotes), `.shortcuts-overlay` and `.mode-sheet`, each with its own `__top` or `__head`, `__title`, `__close` and `__body`. The Close button's size also serves `.info-modal__close` and `.share-sheet__close`.

Not yet folded in, each with its own frame until its phase: `.tab-sheet` (the frame of the Sections sheet and of a list's Sort and Filters sheet; phase 3 removed the bar's own sheets), `.phone-menu` (its rows are the grouped list and its title and Close the sheet's since phase 3; only its full-screen frame is its own), `.info-modal` (confirmations and prompts), `.share-sheet`, the search dialog, the header panels' sheet (its rules are in `header-panels.js`) and the highlights dialogs.

## Page title block

`components/page-title.css`

The top of a section page and of an index page: one large title at the left edge of the column.

| Class | What it is |
|---|---|
| `.page-title` | The block, a `<header>`, first in `<main>`. |
| `.page-title__back` | The way back to the section, with Lucide `chevron-left`. Optional. |
| `.page-title__heading` | The `<h1>`. |
| `.page-title__lede` | One short sentence under the title. Optional. |
| `.page-title__actions` | Controls at the right of the title. Optional. |

The older, centered `.page__head` (`layout.css`) stays on the pages that have not been rebuilt. A rebuilt page uses `.page-title`.

## What is still under the standard, and which phase takes it

Phase 4 brought the test bar, the test's More menu and the results card to the standard (S3, S5, S8): the bar's Options panel is a grouped list with two switches, More and the card's More are the one menu (`.more-menu`, `test-bar.css`), and the phone's test sheet is the sheet with a grouped list in it.

The component set brought every button, switch, segmented control, dialog and sheet to a 44 px target and every size in the stylesheets to 12 px or more. These are left, each to the phase that rebuilds its surface (`npm run calm` counts them, page by page):

| What | Size today | Phase |
|---|---|---|
| Test rules and Search quotes: `.rules-choice`, `.rules-num input` | 40 px | 4 (S7) |
| Settings: links inside hints, `#easier-to-read` links, the chart ticks of the card preview | 16 to 20 px | 4 |
| The contents sidebar of Stats and Settings: `.contents__link` | 28 to 38 px | 4 and 6 |
| The header's Sound panel: `.hpanel__more`, and a disabled Play | 26 to 30 px | 3 (N6) |
| Stats: the squares of the year (`.contrib__day`), `.key-strip__tile`, and every label a chart draws (below) | 6 to 26 px | 6 (T2) |
| The long lists: `.lib-item__title`, `.src-link`, the site map, `.ch-tier` | 17 to 28 px | 7 |

Sizes set from scripts, which the stylesheets cannot raise. All are in charts on Stats, drawn inside an SVG that is then scaled to the column, so on a phone they come out smaller still:

- `src/assets/js/stats/viz-contribution-d3.js`: 9 px (three places), 10 px (one) and 11 px (three).
- `src/assets/js/stats/viz-missed-words-d3.js`: 10 px (four places) and 11 px (one).
- The classes `.chart__tick`, `.chart__bar-label`, `.kb__keylabel` and `.ac-chart__*` are 12 px in the stylesheets now, and are still drawn under 12 px wherever their SVG is scaled down (the keyboard and the charts of Stats). The results card's two charts are drawn at the size they are shown since 13 November 2026. The cure is to draw each chart at the size it is shown, which is phase 6's work.
- `src/assets/js/debug-overlay.js` (10 and 11 px) is a developer's overlay, never shown to a visitor.

## Tokens that came with the set

In `partials/tokens.css`:

- **Breakpoints.** 360, 480, 640, 768, 1024 and 1280 px. A custom property cannot be read in `@media` and the build has no custom-media step, so the scale is kept by hand: `(min-width:768px)` from a stop up, `(max-width:767.98px)` below it.
- **Layers.** `--z-below`, `--z-sticky`, `--z-sticky-top`, `--z-keyboard`, `--z-bar`, `--z-header`, `--z-cover`, `--z-popover`, `--z-notice`, `--z-toast`, `--z-skip`. A `z-index` from 0 to 3 is local to one component. A dialog opened with `showModal()` needs none.
- **Type.** `--fs-100` (12 px, the floor) and `--fs-150` (13 px).
- **Targets.** `--tap-target` (44 px) and `--tap-row` (48 px).
- **Hairline.** `--sep`, the line between two rows of a grouped list.

## Stylesheets registered for later phases

Each is a partial with a comment and no rules yet, already in `CSS_ORDER` and in its page bundle (`eleventy.config.js`), so a later phase fills the file and does not touch the config.

| Partial | Bundle | For |
|---|---|---|
| `pages/section-page.css` | `section` (every address under `/menu/`) | The section pages (phase 2 and 3). |
| `pages/settings-list.css` | `settings` | Settings as grouped lists (phase 4). |
| `pages/stats-summary.css` | `stats` | The summary of Stats (phase 6). |
| `pages/profile.css` | `profile`, `leaderboards` | The You pages and the public profile (phase 6). |
