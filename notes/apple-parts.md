# The Apple way's parts

Written 23 November 2026, for plans/apple-sitewide.md, "Every page". The owner wants the Apple design on every page; the families A to H move the pages, and every family builds from these parts and nothing else. Each part is what phases 1 to 5 and the menus already drew, named once. The macros are `src/_includes/partials/apple.njk`; the shared rules are `src/assets/css/partials/pages/apple.css`; the rest are the components of `notes/components.md`, which these parts write.

`npm run apple` (`scripts/check-apple.mjs`) reads the built site and holds every page that is not on its list (`STILL`) to the parts. A family takes its pages off that list in the same commit that moves them.

## How a page uses them

```njk
{% import "partials/apple.njk" as apple %}
{{ apple.title("Missions", { back: "Play", backHref: "/menu/play/", info: { label: "How missions work", guide: "missions", opens: "missions-help" } }) }}
```

`apple.css` rides in every page bundle (`PAGE_BUNDLES` in eleventy.config.js), ahead of the page's own partials, so a page's own rules win where it needs them. A new bundle lists `"pages/apple.css"` first. It is not in global.css, which is at its budget (check-theme-grid, H).

## The rules for every part

- **44 px targets.** Every link, button and row is at least 44 px tall (48 px for a row on a touch screen). A link inside a sentence may be 24 px. check-apple measures the parts in a browser.
- **Dark theme.** No color of a part's own: the tokens of `tokens.css` (`--bg-1`, `--fg-2`, `--sep` and so on), so Dark and every other theme follow.
- **No chips and no boxes.** No chip, no box around each item of a list, no bordered card. A list is quiet rows or plain links. The tiles of large numbers and the rows' one tinted surface are the only fills.
- **No arrows in words.** A row that opens a page ends in Lucide's `chevron-right`, which the row draws; a link is its words alone.
- **Lucide icons only**, with `{% inlineSvg "name" %}`. No emoji.
- **One title a page**, the large title or an item's head, holding the page's `<h1>`.
- **The same sheet everywhere**: the native `<dialog>` with the class `dialog` (or `sheet`), never a frame of a page's own.

## The large title

The top of a page: the way back, the title large and bold, the information button, one short line. It is the page title block (`components/page-title.css`) with `ap-title`, which gives the heading Stats' weight.

```njk
{{ apple.title("Your stats", { id: "stats-title", tabindex: true, info: { label: "About Stats", guide: "stats" } }) }}
```

Options: `back` and `backHref` (the way back), `info` ({ `label`, `guide`, `opens` (a sheet's id), `tip` }), `lede`, `id`, `tag` ("h2" for a view inside a page), `tabindex`, `cls`. A caller's body goes into the actions, before the information button. The You pages' `you.title` and the list pages that have moved call it.

An item page (a book, a story, a speech, a play) keeps its own head, `book-header` in partials/book-reader.njk, marked `ap-head`: the cover large, the title, the author, the description as prose, the progress line, then two equal buttons.

## Quiet rows

The grouped list (`components/grouped-list.css`): a title, rows on one tinted surface with hairlines, a value at the right, a chevron when the row opens a page, one footnote. `ap-rows` marks it.

```njk
{% call apple.rows({ title: "This week", id: "week", footnote: "Any one task completes it." }) %}
  {{ apple.row({ label: "Settings", href: "/settings/", value: "Dark" }) }}
  {{ apple.row({ label: "Print stats", button: true, icon: "printer", id: "stats-print" }) }}
{% endcall %}
```

A row: `label`, `href` (a link, with the chevron) or `button` (does something in place), `value`, `sub`, `icon`, `id`, `current`, `danger`, `attrs`. A row that holds one switch or list is a `<label class="glist__row">` written by hand, as `notes/components.md` says.

## Large-number tiles

Stats' four numbers: a name, the number large, its unit small, one quiet line. Two to a row on a phone, four from 900 px.

```njk
{% call apple.tiles({ cls: "stats-tiles" }) %}
  {{ apple.tile("Streak", '<span data-tile="streak">0 days</span>', "", '<span data-sum="longest">&nbsp;</span>') }}
{% endcall %}
```

Classes: `ap-tiles`, `ap-tile`, `ap-tile__value`, `ap-tile__unit`, `ap-tile__pair` (a number kept on one line with its word), `ap-tile__sub`. Use it for two to four numbers that matter most on a page, never for a list.

## The segmented switch

One choice among two to five short names, changing what is shown at once (`components/segmented.css`). `ap-seg` marks it.

```njk
{{ apple.seg("Time range of the summary", [["7", "Week"], ["30", "Month"], ["365", "Year"], ["all", "All time"]], "30", "range", { id: "stats-range" }) }}
```

Each button carries `data-<key>` and `aria-pressed`; the page's script sets `aria-pressed` when it changes. `full: false` keeps it as wide as its words.

## A shelf of covers

A title, See all, and a row of covers that scrolls sideways inside itself (`partials/shelf.njk`, `ap-shelf`). Its own file, since the Library's scripts and check-library-shelves read its markup.

```njk
{% import "partials/shelf.njk" as shelfUi %}
{% call shelfUi.row("library-shelf-horror", "Horror", "/shelves/horror/") %}
  {{ shelfUi.card({ id: "dracula", title: "Dracula", by: "Bram Stoker", href: "/library/dracula/", work: true, cover: "/covers/dracula.avif" }) }}
{% endcall %}
```

A card is a cover (`author-book`, also an author's books): the picture 2 by 3, the title two lines at most, one quiet line. The arrows on a computer come from `pages/library-shelves.js`; a page that shows a shelf loads it.

## Two equal buttons

Where there is a choice, the two side by side and the same size, the first the main one (a book's Continue and Read; the results card's Next test and Share).

```njk
{{ apple.pair({ label: "Continue", id: "book-resume" }, { label: "Read", href: "/read/?book=x", icon: "book-open-text" }) }}
```

Class `ap-pair`; each button 52 px tall. On a phone it is the column's width.

## Plain links in titled groups

The Library's other parts: each group's small title over its links, large and plain, no box and no chevron; columns on a computer, one column on a phone.

```njk
{{ apple.links([{ id: "read", label: "Read", items: [{ label: "Short stories", href: "/stories/" }] }], { id: "library-parts", title: "More in the Library" }) }}
```

Classes: `ap-links`, `ap-links__group`, `ap-links__title`, `ap-links__list`, `ap-links__link`. The bar's section pages (`/menu/practice/` and its siblings) draw the same idea in their own one-screen layout (`places`, pages/section-page.css), with the large places first.

## The sheet

A native `<dialog>` (`components/dialog.css`, `sheet.css`): a box in the middle on a computer, a sheet from the bottom under 640 px. Anything with `data-opens="<id>"` opens it and `data-closes` closes it (`util/opens.js`).

```njk
{% call apple.sheet("filters", "Filters") %}
  ...quiet rows, with glist--inset...
{% endcall %}
{{ apple.confirm("delete-text", "Delete this text?", "It is gone for good.", { label: "Delete", id: "delete-yes", danger: true }) }}
```

For help, the information sheet is `{% infoSheet id, title, guide %}...{% endinfoSheet %}` (or `you.help`), the same frame with More in the Field Manual and Close. A list's Sort and Filters sheet is `lc-sheet sheet` (partials/list-controls.njk).

## The empty state

One line and one action, in the middle of the page (Stats with no runs).

```njk
{{ apple.empty("Type your first test and your stats will appear here.", "Start a 30-second test", { href: "/practice/?mode=time&duration=30" }) }}
```

Options: `href` or `button` (an id), `primary` (false for a plain button), `hidden`, `id`, `cls`, `btnCls`. Where the mascot's voice fits, it is the line's words, never a picture of its own here.

## The toast

One short message at the foot of the window, for a moment: `toast(message, kind, { action })` from `src/assets/js/util/dom.js`, into the one `#toast` the layout holds (`components/toast.css`). An action (Undo) is a 44 px button in it. A page writes no toast of its own.
