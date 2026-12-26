import { DateTime } from "luxon";
import crypto from "node:crypto";
import nunjucks from "nunjucks";
import fs from "node:fs";
import path from "node:path";
import pluginTinyHtml from "@sardine/eleventy-plugin-tinyhtml";
import { MARK as RELEASE_MARK, readRelease, withRelease } from "./lib/release.js";
import { footFiles, footLineSets } from "./lib/foot-camp.js";
import { shareData, letPagesGo } from "./lib/build-memory.js";
import { iconMarkup } from "./lib/icon-family.js";
import { changesLook, monthHtml, weekOf } from "./src/assets/js/stats/viz-month.js";
import { menuIcon, tabIcon, menuIconsAddress } from "./lib/menu-icons.js";
import { cachedMinifier } from "./scripts/lib/html-min-cache.mjs";
import { drawingIds } from "./lib/drawing-ids.js";
import * as lightningcss from "lightningcss";
import { writeBookParts } from "./scripts/lib/book-parts.mjs";
import { dialogueCollector, writeDialogue, dialogueWorkList } from "./scripts/lib/dialogue.mjs";
import bookMetaData from "./src/_data/bookMeta.js";
import support from "./src/_data/support.js";
import siteData from "./src/_data/site.js";
import { readingForm, smartQuotes } from "./src/assets/js/util/typeset.js";
import { timeLine, scopedLine, typeTime, typeRowHtml, readCell, typeCell, countWords, DEFAULT_WPM } from "./src/assets/js/util/time-text.js";
/* The books held back until their text is clean (src/_data/bookDrafts.js).
   src/_data/books.js leaves them out of every page; the copy of src/data
   below leaves their files out of _site/data. */
import bookDrafts from "./src/_data/bookDrafts.js";
const DRAFT_SLUGS = new Set(Object.keys(bookDrafts));
/* The book titles that need their author where they stand alone
   ("Poetry, by John Keats"; lib/book-title.js), from every book in the
   library, read when the outlines are written. */
const libraryGenericTitles = () => {
  try { return genericTitles(JSON.parse(fs.readFileSync(path.resolve("src/data/library.json"), "utf8"))); } catch { return new Set(); }
};
import * as esbuild from "esbuild";
/* Theme token blocks are generated from one data file; see the long
   comment at the top of src/_data/themes.js. */
import themesData from "./src/_data/themes.js";
import changeLabelsData from "./src/_data/changeLabels.js";
import settingsGroupsData from "./src/_data/settingsGroups.js";
import { BOARDS, STATUSES as BOARD_STATUSES, STATUS_ORDER as BOARD_STATUS_ORDER, countLine as boardCountLine, similarIndex as boardSimilarIndex, SIZES as BOARD_SIZES } from "./src/assets/js/board/fields.js";
import { GROUPS as ROADMAP_GROUPS, roadmapGroups, roadmapMore, roadmapSub, roadmapLabels, roadmapDay, entryButton, countsText as boardCounts } from "./src/assets/js/board/roadmap.js";
const { labels: changeLabels, kinds: CHANGE_KINDS } = changeLabelsData;
import { HIDDEN_LISTS } from "./lib/wordlist-registry.js";
import { mascotSvg, FACES } from "./lib/og/picture.js";
import { loadCovers, coverOf } from "./lib/covers.js";
import { openingLines } from "./lib/opening-lines.js";
import { genericTitles, titleAlone } from "./lib/book-title.js";
import { fillContents } from "./lib/contents-list.js";
import { markPageHas } from "./lib/page-has.js";
import { guideSection, fillPage as fillGuideSheets, fillOpenings, sheet as guideSheet } from "./scripts/lib/guide-sheets.mjs";
import { soundLabel } from "./lib/rhyme-list.js";
import { buildAuthorIndex } from "./lib/authors.js";
import { pageMeta } from "./lib/page-meta.js";
import { pdFill } from "./src/assets/js/engine/public-domain.js";
import { writeDictionaryAz } from "./lib/dictionary-az.js";
import { writeSharedPoems } from "./lib/poems-shared.js";
import { offSite, outDir, outRoot, R2_DIR, DATA_DIRS, COVER_DIR, dataOrigin, manifestOf, PICTURE_DIRS, isMoved, versionOf, setDataVersion, dataVersion } from "./lib/data-origin.js";
import { SMALL, smallEb1911Dir } from "./lib/small.js";
import { authorLinksHtml, workLinkHtml, sourceHref as linkHref } from "./src/assets/js/util/work-links.js";
import { register as registerGuideMedia } from "./scripts/lib/guide/shortcodes.mjs";
import { articleBody as guideArticleBody } from "./scripts/lib/guide/article.mjs";
import { llmsText } from "./lib/llms.js";
import { guideStructuredData } from "./scripts/lib/guide/structured.mjs";
import guideWikiData from "./src/_data/guideWiki.js";
const themesCss = themesData.themesCss;

/* OneDrive + Eleventy race-condition guard. On Windows with this
   project sitting inside a OneDrive-synced folder, OneDrive
   occasionally holds a handle on `_site/library/<slug>/` between
   our prebuild mkdir and 11ty's parallel writeFileSync for the
   paginated library pages -- the write fails with ENOENT despite
   the dir having been created seconds earlier. Patch fs.writeFileSync
   to mkdir the parent and retry on ENOENT. Pure no-op when there's
   no race. */
{
  const _origWrite = fs.writeFileSync;
  fs.writeFileSync = function patched(target, data, opts) {
    try {
      return _origWrite.call(fs, target, data, opts);
    } catch (e) {
      if (e && e.code === "ENOENT" && typeof target === "string") {
        for (let attempt = 0; attempt < 4; attempt++) {
          try {
            fs.mkdirSync(path.dirname(target), { recursive: true });
            return _origWrite.call(fs, target, data, opts);
          } catch (e2) {
            if (attempt === 3 || (e2 && e2.code !== "ENOENT")) throw e2;
            // brief backoff before retry to let OneDrive release the lock
            const wait = Date.now() + 60 * (attempt + 1);
            while (Date.now() < wait) {}
          }
        }
      }
      throw e;
    }
  };
}

const CSS_DIR = "src/assets/css/partials";
const CSS_ENTRY = "src/assets/css/global.css";
/* The site's own fonts are a stylesheet of their own, loaded without
   blocking the first paint (base.njk). Inside global.css, the browser
   found six font files before it painted, and Lighthouse's phone model
   then made the first paint wait for all of them (about 0.7 s on its
   slow network). Text paints at once in the size-matched fallbacks
   (tokens.css) and swaps when the fonts arrive. */
const FONTS_ENTRY = "src/assets/css/fonts.css";
const FONTS_ORDER = ["fonts-site.css"];
/* The one exception: EB Garamond's regular face (upright and italic)
   again, as "EB Garamond GT Text" with font-display: optional, for a book,
   a quote or a poem typed in the book face (Settings > Font for books and
   long texts; tokens.css, --font-book). It is in global.css so that it
   exists when the text first draws, which is the only time an optional
   face can be used. Only a return visit names it (base.njk), and only
   that choice uses it, so a first visit asks for no font before it
   paints. Read from fonts-site.css, so it has the same files and
   subsets, which the reader has usually fetched already. */
const textFaces = () => {
  const faces = fs.readFileSync(path.join(CSS_DIR, "fonts-site.css"), "utf8").split("\n")
    .filter((l) => /^@font-face\{font-family:'EB Garamond GT';font-style:(normal|italic);font-weight:400;font-display:swap;/.test(l))
    .map((l) => l.replace("'EB Garamond GT'", "'EB Garamond GT Text'").replace("font-display:swap", "font-display:optional"));
  if (!faces.length) throw new Error("fonts-site.css has no regular EB Garamond faces for the book face while typing (textFaces in eleventy.config.js)");
  return faces.join("\n");
};

const CSS_ORDER = [
  "reset.css",
  "tokens.css",
  "fonts.css",
  "base.css",
  "typography.css",
  "utilities.css",
  "layout.css",
  "navigation.css",
  /* The component set of the quiet redesign (plans/quiet.md, standard 8;
     notes/components.md): one button scale, one information button, one
     switch, one segmented control, one grouped list, one page title
     block, one dialog and one sheet. Each partial's first comment says
     what it is for and when to use it. */
  "components/buttons.css",
  "components/info-button.css",
  "components/forms.css",
  "components/switch.css",
  "components/cards.css",
  "components/grouped-list.css",
  "components/page-title.css",
  "components/tabs.css",
  "components/segmented.css",
  "components/badges.css",
  "components/dialog.css",
  "components/sheet.css",
  "components/share-sheet.css",
  "components/toast.css",
  /* The background sound's button, on any page (bg-sound-ui.js). */
  "components/bg-sound.css",
  /* Ask the guide's button and panel, in the build with accounts only (help/panel.js). */
  "components/help.css",
  /* Swipe to turn the page, on every reading page (util/page-swipe.js). */
  "components/swipe.css",
  "components/theme-toggle.css",
  "components/typing-surface.css",
  "components/live-stats.css",
  "components/test-bar.css",
  /* Pinned (release 43): the row of pins and Recent, Pin elsewhere,
     and You, then Pinned. */
  "components/pins.css",
  "components/site-search.css",
  "components/keyboard.css",
  "components/chart.css",
  "components/progress-ring.css",
  "components/shortcuts-overlay.css",
  "components/info-modal.css",
  "components/toc.css",
  "components/breadcrumbs.css",
  "components/tippy.css",
  /* Reading and typing times, similar books, Recommended for you, the
     daily goal and the picture viewer (9 November 2026). */
  "components/library-extras.css",
  "components/backdrop.css",
  "components/panel.css",
  /* The test modifiers: the typing page and a shared run draw them, and
     the typing page and Settings have the picker. Out of global.css, which had come to within
     20 bytes of its 44 KB (December 23, 2026). */
  "pages/modifiers.css",
  /* The run second by second (stats/run-detail.js): only the card, Stats
     and a shared run draw it, so it left global.css, which was over its
     44 KB, for the bundles that hold the card (December 21, 2026). It
     comes before the card, whose rules restyle its chart. */
  "pages/run-detail.css",
  /* The results card, a page partial since December 9, 2026. It stands
     here, after the last partial every page shares, and not where it
     stood among them (after live-stats.css). A bundle copies every
     shared partial that comes after its first page partial, so from
     its old place the card carried sixteen of them (toc.css among
     them) into the bundles of Stats, Settings and the rest. When one
     of those opened as a panel over the guide, the copy of toc.css
     landed after the guide's own rules and won: the guide's column
     went from 672 to 599 px, a rule appeared over every heading, and
     it stayed so after the panel closed (check-overlay-panels, K).
     Every rule of the card is scoped to .results, and none of the
     sixteen addresses the card, so the card's look is as it was. */
  "pages/results-card.css",
  /* The Apple way's shared parts (plans/apple-sitewide.md, "Every page";
     notes/apple-parts.md): a page partial in every bundle, ahead of the
     others, so global.css keeps its budget and a page's own rules win. */
  "pages/apple.css",
  /* Your texts' uploader and saved lists (release 105 moved it out of
     global.css): only /texts/, /texts/add/ and Settings use it. */
  "pages/uploader.css",
  /* What's new's entries, and the stats page's and a public page's
     grid of days: out of global.css for its budget (release 112). */
  "pages/changelog.css",
  "pages/contribution-grid.css",
  "pages/game.css",
  "pages/golf-match.css",
  "pages/game-boss.css",
  "pages/together.css",
  "pages/games.css",
  /* Picture stories: the shelf and the page that plays one. */
  "pages/story.css",
  "pages/course.css",
  "pages/first-keys.css",
  /* The welcome (/welcome/; plans/home-page.md). */
  "pages/welcome.css",
  "pages/race-of-two.css",
  "pages/article.css",
  /* The guide's pictures, tabs, charts and flow charts (shortcodes in
     scripts/lib/guide/): a page partial of the article bundle, so only
     the guide's page loads it (it is no use to the home page). */
  "pages/guide-media.css",
  /* The guide's topics, its A to Z and the trail above an article
     (plans/guide-wiki.md): the same bundle. */
  "pages/guide-wiki.css",
  /* The typing test's live keyboard, hands and ticker: only the
     practice page draws them. Out of global.css for its budget (releases
     151 to 157 took it past 42 KB). */
  "pages/live-aids.css",
  "pages/keyboard.css",
  /* The typing keyboard on a phone (engine/virtual-keyboard.js): the
     practice page and the games draw it. Out of global.css for its
     budget too. */
  "pages/virtual-keyboard.css",
  "pages/tapped-keys.css",
  /* Pinned and recent on the typing page, and You, then Pinned: out of
     global.css for its budget (batch 6a). */
  "pages/pins.css",
  /* A racer's mark (plans/race-results.md, section 3): live races only. */
  "pages/racer-mark.css",
  "pages/race-chart.css",
  "pages/practice.css",
  "pages/race-results.css",
  "pages/race-track.css",
  "pages/own-head.css",
  /* The reader: the reader page, and Read on the practice page. */
  "pages/reader.css",
  /* Highlights and notes: the reader, the practice page, Settings >
     Reading and /highlights/. */
  "pages/highlights.css",
  /* Learn's pages, the Apple way (family D): before lessons.css and
     challenges.css, which build on it. */
  "pages/learn.css",
  "pages/lessons.css",
  "pages/challenges.css",
  "pages/drills.css",
  "pages/custom.css",
  "pages/stats.css",
  /* Phase 6's summary of Stats (a stub until then). */
  "pages/stats-summary.css",
  "pages/month.css",
  "components/xp.css",
  "pages/public-profile.css",
  /* Ribbons (plans/ranks-and-honors.md): Stats, Achievements and a
     public page. */
  "pages/honors.css",
  /* The contents of Stats and Settings: a component, kept with the page
     partials so that only those two pages load it. */
  "pages/contents.css",
  "pages/settings.css",
  /* Phase 4's Settings as grouped lists (a stub until then). */
  "pages/settings-list.css",
  "pages/background-picker.css",
  /* Your picture (release 38): the picture page. */
  "pages/picture.css",
  "pages/legal.css",
  "pages/404.css",
  "pages/quotes.css",
  /* Your typing: a work's page and a text of yours's page. */
  "pages/work-typing.css",
  /* A text of yours's own page (release 487). */
  "pages/text-page.css",
  "pages/corpus-detail.css",
  "pages/library.css",
  /* Similar books and Recommended for you: the corpus and item pages. */
  "pages/library-extras.css",
  /* /wikipedia/: its search, featured article and recent articles. */
  "pages/wikipedia.css",
  "pages/wordlists.css",
  /* The dictionary, A to Z (release 214). */
  "pages/dictionary.css",
  /* The list controls of every list page (8 November 2026). */
  "pages/list-controls.css",
  "pages/contribute.css",
  "pages/contact.css",
  /* Messages kept on the site (release 46): You, then Messages, and the desk. */
  "pages/messages.css",
  /* The owner's desk, designed again (release 77): its columns, chips,
     a post's sections and the Save bar. */
  "pages/desk.css",
  /* The board (release 47): Ideas and problems, and a post's page. */
  "pages/board.css",
  "pages/analytics.css",
  "pages/community-stats.css",
  "pages/leaderboards.css",
  /* /leaderboards/service/: the Service board's own layout (December 2026). */
  "pages/service-board.css",
  /* The pop-up buttons (release 202), used only on the boards and Ranked
     runs: out of global.css, which was over its 44 KB once 201 to 210
     came together (November 29, 2026). */
  "pages/popup.css",
  /* /totals/ and /site-book/ (release 64), built with accounts only
     (src/totals.njk, src/site-book.njk). */
  "pages/totals.css",
  /* /search/ (16 November 2026), out of global.css. */
  "pages/search.css",
  /* /ranks/ (release 211): the ranks, their insignia and your own. */
  "pages/ranks.css",
  /* Figures you see (util/figures.js), for each page that draws them. */
  "pages/figures.css",
  /* /coach/ (release 408): the week, and what your stats say. */
  "pages/coach.css",
  /* Phase 6's You pages and public profile (a stub until then). */
  "pages/profile.css",
  "pages/quarters-art.css",
  "pages/quarters.css",
  /* The Pay book and the Service book (release 349). */
  "pages/books.css",
  /* The section pages under /menu/ (phase 2; plans/quiet.md, N7). */
  "pages/section-page.css",
  /* The site's own pages, the Apple way (family G, 23 November 2026):
     long text, the walls, the small pages and a shared run. */
  "pages/site-pages.css",
  /* The About page (the owner's request of December 13, 2026). */
  "pages/about.css",
  /* A class's lesson on the big screen (pages/class-lesson.js). */
  "pages/class-lesson.css",
  /* A camp's picture and its fire (social/camp-scene.js). */
  "pages/camp-scene.css",
  "components/social.css",
  "components/people.css",
  "print.css",
];

/* The stylesheet split (plans/app.md, building step 8; 1 November 2026).

   Every page used to block its first paint on all of CSS_ORDER, 312 KB
   (53 KB compressed), of which the page partials, used one page at a
   time, were about half. Now global.css holds everything except the
   partials named in PAGE_BUNDLES, and each kind of page links one more
   stylesheet, /assets/css/page-<name>.css, with the partials it uses.

   The cascade is exactly what it was. A bundle holds its partials and,
   after them, a copy of every partial that is not a page partial and
   comes later in CSS_ORDER (components/xp.css, social.css, people.css
   and print.css), in CSS_ORDER's order; xp.css and people.css are in the
   bundles alone (PAGE_TAIL, below). So
   for any two rules on a page, the later one in CSS_ORDER is still the
   later one in what the browser reads, and wins as it always did; the
   duplicated rules are identical to the ones in global.css. look.css,
   which came last and overrode every partial it restyled, is folded into
   those partials, so it no longer rides in every bundle. A page whose
   address matches no rule below gets the "all" bundle, every page
   partial: a new page can look wrong only by being slower, never by
   losing its styles.

   Which partials a kind of page uses was measured in a browser, every
   kind of page and its states (a game started, a test finished and its
   Details open, the stats page with runs in it), by testing each rule's
   selector against the page. Generic class names tie stats.css to the
   games index and the walls of reviews and thanks, so their bundles
   carry it. */
const PAGE_BUNDLES = {
  totals: ["pages/apple.css", "pages/totals.css"],
  /* The search page (16 November 2026), out of global.css. */
  search: ["pages/apple.css", "pages/search.css"],
  /* The ranks page (release 211). */
  ranks: ["pages/apple.css", "pages/figures.css", "pages/ranks.css"],
  /* The Coach (release 408). */
  coach: ["pages/apple.css", "pages/figures.css", "pages/coach.css", "pages/popup.css"],
  /* /leaderboards/ (release 22 gave it a sheet of its own). */
  /* Release 31: its Filters sheet is the list pages' (list-controls.css). */
  leaderboards: ["pages/apple.css", "pages/leaderboards.css", "pages/popup.css", "pages/figures.css", "pages/profile.css", "pages/list-controls.css"],
  /* A public profile (release 23 gave it a sheet of its own, with the
     list rows and covers of quotes.css for its library). */
  profile: ["pages/apple.css", "pages/contribution-grid.css", "pages/pins.css", "pages/public-profile.css", "pages/honors.css", "pages/quotes.css", "pages/figures.css", "pages/profile.css", "pages/quarters-art.css", "pages/quarters.css"],
  /* The page behind a code: a duel, a race, a competition, or a golf match. */
  code: ["pages/apple.css", "pages/contribution-grid.css", "pages/pins.css", "pages/public-profile.css", "pages/honors.css", "pages/quotes.css", "pages/figures.css", "pages/profile.css", "pages/quarters-art.css", "pages/quarters.css", "pages/golf-match.css"],
  /* A public page itself (/u/): the same, with the live keyboard's own
     rules (live-aids.css) for the build it draws, without which every key
     is solid black, and the room's two sheets only while the room is
     shown (site.quarters.shown). */
  public: ["pages/apple.css", "pages/contribution-grid.css", "pages/pins.css", "pages/live-aids.css", "pages/public-profile.css", "pages/honors.css", "pages/quotes.css", "pages/profile.css", ...(siteData.quarters.on ? ["pages/quarters-art.css", "pages/quarters.css"] : [])],
  /* Your picture (release 38): the You pages' rows, the background
     picker for its sheet, and its own tiles. */
  picture: ["pages/apple.css", "pages/profile.css", "pages/background-picker.css", "pages/picture.css"],
  /* Your room's address while the room is put away (site.quarters.shown
     false; December 20, 2026): a title, one line and a link, with none of
     the room's styles. */
  away: ["pages/apple.css", "pages/profile.css"],
  /* The Pay book and the Service book (release 349): the You pages'
     rows and tiles, and their own dated lists and chart. */
  books: ["pages/apple.css", "pages/profile.css", "pages/books.css"],
  practice: ["pages/apple.css", "pages/modifiers.css", "pages/live-aids.css", "pages/virtual-keyboard.css", "pages/tapped-keys.css", "pages/pins.css", "pages/racer-mark.css", "pages/race-chart.css", "pages/practice.css", "pages/race-results.css", "pages/race-track.css", "pages/own-head.css", "pages/run-detail.css", "pages/results-card.css", "pages/reader.css", "pages/highlights.css"],
  read: ["pages/apple.css", "pages/reader.css", "pages/highlights.css", "pages/library-extras.css"],
  highlights: ["pages/apple.css", "pages/highlights.css"],
  /* The workbench (release K3): the live keyboard's own styles, and its own. */
  keyboard: ["pages/apple.css", "pages/live-aids.css", "pages/keyboard.css"],
  /* The games share one shell and one stylesheet (notes/games-review.md). */
  game: ["pages/apple.css", "pages/virtual-keyboard.css", "pages/tapped-keys.css", "pages/game.css", "pages/game-boss.css"],
  golf: ["pages/apple.css", "pages/virtual-keyboard.css", "pages/tapped-keys.css", "pages/game.css", "pages/golf-match.css"],
  together: ["pages/apple.css", "pages/virtual-keyboard.css", "pages/tapped-keys.css", "pages/game.css", "pages/game-boss.css", "pages/racer-mark.css", "pages/together.css"],
  games: ["pages/apple.css", "pages/games.css", "pages/stats.css"],
  story: ["pages/apple.css", "pages/virtual-keyboard.css", "pages/tapped-keys.css", "pages/story.css"],
  /* First keys, and the page a child's place opens on. */
  firstkeys: ["pages/apple.css", "pages/first-keys.css"],
  /* A race of two at one keyboard. */
  raceoftwo: ["pages/apple.css", "pages/race-of-two.css"],
  course: ["pages/apple.css", "pages/virtual-keyboard.css", "pages/tapped-keys.css", "pages/story.css", "pages/course.css"],
  /* The library's lists share quotes.css (one row style for books,
     quotes, poems, idioms, parables and word lists, 1 November 2026);
     its item pages share corpus-detail.css and library.css. */
  corpus: ["pages/apple.css", "pages/changelog.css", "pages/quotes.css", "pages/list-controls.css", "pages/library-extras.css"],
  /* What's new: the library's list, and the calendar Stats has. */
  changelog: ["pages/apple.css", "pages/changelog.css", "pages/quotes.css", "pages/list-controls.css", "pages/month.css", "pages/library-extras.css"],
  item: ["pages/apple.css", "pages/work-typing.css", "pages/corpus-detail.css", "pages/library.css", "pages/library-extras.css"],
  wordlists: ["pages/apple.css", "pages/quotes.css", "pages/wordlists.css", "pages/list-controls.css"],
  wikipedia: ["pages/apple.css", "pages/quotes.css", "pages/wikipedia.css"],
  /* The dictionary, A to Z (release 214): the library's rows, a pop-up
     button, and its own index and rows. */
  dictionary: ["pages/apple.css", "pages/quotes.css", "pages/dictionary.css", "pages/popup.css"],
  stats: ["pages/apple.css", "pages/contribution-grid.css", "pages/stats.css", "pages/stats-summary.css", "pages/month.css", "pages/figures.css", "pages/honors.css", "pages/contents.css", "pages/run-detail.css", "pages/results-card.css"],
  settings: ["pages/apple.css", "pages/modifiers.css", "pages/uploader.css", "pages/highlights.css", "pages/contents.css", "pages/run-detail.css", "pages/results-card.css", "pages/settings.css", "pages/settings-list.css", "pages/background-picker.css"],
  custom: ["pages/apple.css", "pages/uploader.css", "pages/learn.css", "pages/custom.css", "pages/work-typing.css", "pages/text-page.css", "pages/own-head.css"],
  contact: ["pages/apple.css", "pages/contact.css"],
  /* You, then Messages, and the desk (release 46): the You pages' rows
     and a thread's boxes. */
  messages: ["pages/apple.css", "pages/messages.css", "pages/profile.css"],
  /* The desk (release 77): a thread's boxes and the desk's own sheet. */
  desk: ["pages/apple.css", "pages/messages.css", "pages/desk.css"],
  /* The board (release 47): a list page with the shared list bar, and a
     post's page, whose response and updates are a thread's boxes. */
  board: ["pages/apple.css", "pages/quotes.css", "pages/list-controls.css", "pages/messages.css", "pages/board.css"],
  lessons: ["pages/apple.css", "pages/learn.css", "pages/lessons.css", "pages/quotes.css", "pages/list-controls.css"],
  drills: ["pages/apple.css", "pages/learn.css", "pages/drills.css", "pages/contribute.css", "pages/quotes.css", "pages/list-controls.css"],
  challenges: ["pages/apple.css", "pages/learn.css", "pages/challenges.css", "pages/quotes.css", "pages/list-controls.css"],
  walls: ["pages/apple.css", "pages/stats.css", "pages/site-pages.css"],
  article: ["pages/apple.css", "pages/article.css", "pages/guide-media.css", "pages/guide-wiki.css", "pages/site-pages.css"],
  notfound: ["pages/apple.css", "pages/404.css", "pages/site-pages.css"],
  /* The site's own pages that had no page partial (family G): privacy,
     terms, Sitemap, Why contribute and a shared run. Offline keeps none,
     since the service worker keeps no page stylesheet for it. */
  site: ["pages/apple.css", "pages/article.css", "pages/site-pages.css"],
  /* The About page: a site page with the guide's pictures and its own rows. */
  about: ["pages/apple.css", "pages/guide-media.css", "pages/site-pages.css", "pages/about.css"],
  /* The welcome (plans/home-page.md), which has no title or list of its own. */
  welcome: ["pages/welcome.css"],
  /* A shared run (/r/) draws the results card, which the other site pages
     do not: it keeps the card's stylesheet out of global.css (December 9, 2026). */
  share: ["pages/apple.css", "pages/modifiers.css", "pages/article.css", "pages/site-pages.css", "pages/run-detail.css", "pages/results-card.css"],
  /* The section pages (plans/quiet.md, N7): a grouped list and little else. */
  section: ["pages/apple.css", "pages/section-page.css"],
  /* Endurance, the long run's page and Dictation (the audit of 21
     November 2026): grouped lists of the section pages' kind, with
     their own rules in practice.css. They had the "all" bundle. */
  tools: ["pages/apple.css", "pages/practice.css", "pages/own-head.css", "pages/learn.css", "pages/section-page.css"],
};
/* Every page partial is one: none stays in global.css. */
const PAGE_PARTIALS = new Set(CSS_ORDER.filter((f) => f.startsWith("pages/")));
PAGE_BUNDLES.all = [...PAGE_PARTIALS];
/* Partials that every page stylesheet carries after its own, and so are
   not in global.css as well (December 22, 2026: it was over its 44 KB).
   Until then global.css held them too, and since the same rules came
   again later in every page's own file, that first copy did nothing.
   Only the offline page has no file of its own, and it draws none of
   what they style (scripts/check-css-split.mjs, C). print.css is
   repeated too, but the offline page prints, so it stays in both. */
const PAGE_TAIL = new Set(["components/xp.css", "components/people.css"]);
const CORE_ORDER = CSS_ORDER.filter((f) => !PAGE_PARTIALS.has(f) && !PAGE_TAIL.has(f));
function bundleOrder(name) {
  const own = new Set(PAGE_BUNDLES[name]);
  const first = CSS_ORDER.findIndex((f) => own.has(f));
  return CSS_ORDER.filter((f, i) => i >= first && (own.has(f) || !PAGE_PARTIALS.has(f)));
}
/* The bundle for a page's address; "" for a page with no page partial. */
const PAGE_CSS_RULES = [
  [/^\/(practice\/)?$/, "practice"],
  [/^\/practice\/(game|race|boss|storm|star-shooter|guard|ciphers|fireworks|keep-the-fire|star-by-star|world-by-world|all-hands|coming-to-light)\/$/, "game"],
  [/^\/practice\/typing-golf\/$/, "golf"],
  [/^\/games\/$/, "games"],
  [/^\/picture-stories\/(play\/)?$/, "story"],
  [/^\/courses\/(unit\/)?$/, "course"],
  [/^\/(first-keys|child)\/$/, "firstkeys"],
  [/^\/games\/race-of-two\/$/, "raceoftwo"],
  [/^\/games\/together\/$/, "together"],
  [/^\/(library|quotes|poetry|idioms|parables|proverbs|riddles|dialogue|correspondence|myths|stories|speeches|plays|songs|rhymes|tongue-twisters|self-talk|facts|authors|first-lines|last-lines)\/$/, "corpus"],
  // The dictionary, A to Z (release 214), before the books' own pages.
  [/^\/library\/dictionary\/$/, "dictionary"],
  /* The 1911 encyclopedia, A to Z (release 264), on the dictionary's
     pattern and its stylesheet. */
  [/^\/library\/encyclopedia\/$/, "dictionary"],
  // The ways into the library: its kinds, its lengths, and the languages.
  [/^\/library\/(kinds|lengths|translated)\/$/, "section"],
  // The library's pages of all books (src/library-all.njk), a hundred to a page,
  // and the quotes' (src/quotes.njk), two hundred to a page.
  [/^\/(library|quotes)\/page\/\d+\/$/, "corpus"],
  [/^\/poetry\/(poets|shelves)\/$/, "corpus"],
  [/^\/poem\/$/, "item"],
  [/^\/(library|quotes|poetry|idioms|parables|stories|speeches|plays)\/[^/]+\/$/, "item"],
  [/^\/wordlists\//, "wordlists"],
  [/^\/wikipedia\/$/, "wikipedia"],
  [/^\/stats\/$/, "stats"],
  [/^\/settings\/([a-z-]+\/)?$/, "settings"],
  [/^\/highlights\/$/, "highlights"],
  [/^\/keyboard\/$/, "keyboard"],
  [/^\/texts\/(add\/|text\/)?$/, "custom"],
  [/^\/contact\/$/, "contact"],
  [/^\/lessons\/$/, "lessons"],
  [/^\/drills\/$/, "drills"],
  // A language's drills (src/drills-language.njk).
  [/^\/drills\/[a-z]{2}\/$/, "drills"],
  [/^\/challenges\/$/, "challenges"],
  [/^\/totals\/$/, "totals"],
  [/^\/ranks\/$/, "ranks"],
  [/^\/coach\/$/, "coach"],
  [/^\/search\/$/, "search"],
  // The site's book (release 64) shares the totals' sheet.
  [/^\/site-book\/$/, "totals"],
  [/^\/leaderboards\/$/, "leaderboards"],
  // The game boards (plans/boards.md, "Game boards"): the boards' head and a grouped list.
  [/^\/leaderboards\/games\/$/, "leaderboards"],
  // The endless runs' boards (plans/boards.md, "Endless runs"), drawn as the game boards are.
  [/^\/leaderboards\/endless\/$/, "leaderboards"],
  // The Ranked runs page (src/ranked.njk) is the boards' companion.
  [/^\/ranked\/$/, "leaderboards"],
  // Most improved (release 54): the boards' head, Filters and a grouped list.
  [/^\/most-improved\/$/, "leaderboards"],
  // The weekly hour (release 63): the boards' column, a card and a grouped list.
  [/^\/weekly-hour\/$/, "leaderboards"],
  [/^\/u\/$/, "public"],
  // A private progress link (release 73), as a teacher sees it.
  [/^\/p\/$/, "profile"],
  // A friend invite (release 96), with the You pages' rows.
  [/^\/f\/$/, "profile"],
  // An open duel (release 97), with the You pages' rows.
  [/^\/d\/$/, "code"],
  /* The Race page (release 537), built with accounts only, as /d/ is. */
  [/^\/race\/$/, "profile"],
  // The You pages: Account, Passkeys, Friends, Your public page (accounts builds).
  [/^\/you\/picture\/$/, "picture"],
  [/^\/you\/messages\/$/, "messages"],
  [/^\/you\/(pay|service)\/$/, "books"],
  [/^\/desk\/$/, "desk"],
  // The board (release 47): /board/, a post's page, and /board/404.html,
  // which Pages serves for a post newer than the build; and the vote
  // with fixed answers at its top (release 71), /board/vote/.
  [/^\/board\/(\d+\/|404\.html|vote\/)?$/, "board"],
  // The roadmap (release 49): the board's posts in three groups, drawn
  // as the board's rows.
  [/^\/roadmap\/$/, "board"],
  /* Your room (src/you-quarters.njk): the room's styles only while it is shown. */
  [/^\/you\/room\/$/, siteData.quarters.on ? "profile" : "away"],
  [/^\/you\//, "profile"],
  [/^\/(reviews|thanks-wall)\/$/, "walls"],
  [/^\/(guide|license|contact-thanks)\/$/, "article"],
  /* The guide's articles, its topics and its A to Z (src/guide-article.md,
     guide-topics.md, guide-topic.md, guide-a-z.md). */
  [/^\/guide\/[^/]+\/$/, "article"],
  [/^\/guide\/topics\/[^/]+\/$/, "article"],
  [/^\/read\/$/, "read"],
  [/^\/(404\.html|s\/|sw-reset\/)$/, "notfound"],
  [/^\/menu\//, "section"],
  // Endless runs (plans/boards.md, "Endless runs"): grouped lists and one line of text.
  [/^\/(endurance|long-run|dictation|dispatcher|endless)\/$/, "tools"],
  // The quiz modes (release quizzes): a setup list, then a prompt and a box.
  [/^\/modes\/(capitals|elements|spelling-bee|word-chain)\/$/, "tools"],
  // Today's picks (src/today.njk): a short grouped list, as a section page is.
  [/^\/today\/$/, "section"],
  // The collections (src/collections.njk): a short grouped list too.
  [/^\/collections\/$/, "section"],
  // A shared collection (src/collections-shared.njk; release 44): a
  // title, two buttons and a grouped list.
  [/^\/collections\/shared\/$/, "section"],
  // The shelves (src/shelves.njk) are a grouped list too; a shelf
  // (src/shelf.njk) is a list page.
  [/^\/shelves\/$/, "section"],
  [/^\/shelves\/[^/]+\/$/, "corpus"],
  // What's new (release 42): a list page with the shared list bar.
  [/^\/changelog\//, "changelog"],
  [/^\/r\/$/, "share"],
  [/^\/(privacy|terms|sitemap|why-contribute)\/$/, "site"],
  [/^\/about\/$/, "about"],
  [/^\/welcome\/$/, "welcome"],
  // The comparison and a site's own page (plans/compare.md) share the About page's sheet.
  [/^\/compare\/([a-z0-9-]+\/)?$/, "about"],
  [/^\/(search|offline)\/$/, ""],
];
export function pageCssFor(url) {
  const u = String(url || "");
  for (const [re, name] of PAGE_CSS_RULES) if (re.test(u)) return name;
  return "all";
}
function minifyCss(filename, css) {
  if (process.env.NODE_ENV === "development") return css;
  try {
    return lightningcss.transform({ filename, code: Buffer.from(css), minify: true, sourceMap: false }).code.toString("utf8");
  } catch (err) {
    /* A stylesheet that will not minify fails the build (December 5, 2026):
       two shipped unminified for weeks behind a warning. */
    throw new Error(`[lightningcss] ${filename} minify failed: ${err?.message || err}`);
  }
}
const readPartial = (partial) => {
  const full = path.join(CSS_DIR, partial);
  return fs.existsSync(full) ? `/* ${partial} */\n${fs.readFileSync(full, "utf8")}\n` : "";
};

/* translate="no" on every <kbd>, <code>, <pre> and <samp> outside a
   script or a style (the "no-translate" transform, below). */
export function keepUntranslated(html) {
  return String(html).split(/(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>)/gi)
    .map((part, i) => (i % 2 ? part : part.replace(/<(kbd|code|pre|samp)(?=[\s>])(?![^>]*\btranslate=)/gi, '<$1 translate="no"')))
    .join("");
}

export default async function (eleventyConfig) {
  shareData(eleventyConfig, "src/_data");
  /* A server that builds again keeps its pages, to build only what changed. */
  if (!process.argv.some((a) => /^--(serve|watch|incremental)\b/.test(a))) await letPagesGo();
  // Passthrough
  /* The covers (src/assets/img/covers) and the large pictures of the
     backgrounds, of space, and of the myths go to the data host in the
     production build (lib/data-origin.js): there they are copied to
     .cache/r2-data in the hook below, never into _site, so every other
     folder of pictures is copied on its own, and of those three only
     the small pictures that stay. */
  if (offSite()) {
    for (const e of fs.readdirSync("src/assets/img")) {
      if (e !== "covers" && !PICTURE_DIRS.includes(`assets/img/${e}`)) eleventyConfig.addPassthroughCopy({ [`src/assets/img/${e}`]: `assets/img/${e}` });
    }
  } else {
    eleventyConfig.addPassthroughCopy("src/assets/img");
  }
  eleventyConfig.addPassthroughCopy("src/assets/fonts");
  // The vendored-font provenance note is a .md file living inside a
  // passthrough directory. Passthrough copies it verbatim (which is
  // what we want -- the OFL wants the notice shipped next to the
  // fonts), but 11ty ALSO globs it as a Markdown template and would
  // render /assets/fonts/README/index.html. Ignore it as a template.
  eleventyConfig.ignores.add("src/assets/fonts/README.md");
  eleventyConfig.ignores.add("src/assets/fonts/og/README.md");
  eleventyConfig.addPassthroughCopy("src/assets/js");
  /* Giving (src/_data/support.js is the one switch): its script and
     stylesheet are copied only while the switch is on. Off, the folder
     is not a template source either, so nothing of it is built. */
  if (support.on) {
    eleventyConfig.addPassthroughCopy("src/assets/support");
    /* The old address /support/ sent people to the Dead Drop while the
       site had no such page; with the page, the redirect must go. */
    eleventyConfig.on("eleventy.after", async () => {
      const file = path.resolve("_site/_redirects");
      if (!fs.existsSync(file)) return;
      const kept = fs.readFileSync(file, "utf8").split("\n").filter((l) => !/^\/support\/?\s/.test(l)).join("\n");
      fs.writeFileSync(file, kept);
    });
  } else {
    eleventyConfig.ignores.add("src/assets/support/**");
  }
  /* Recorded key sounds (engine/sounds.js), fetched only when a
     profile has that set chosen. Credits: THIRD-PARTY-NOTICES.md. */
  eleventyConfig.addPassthroughCopy("src/assets/sounds");
  /* The background sound's recordings (engine/bg-sound.js), fetched only
     when played. Written by scripts/make-bg-audio.mjs; credits:
     THIRD-PARTY-NOTICES.md, "Background sound". */
  eleventyConfig.addPassthroughCopy("src/assets/audio");
  /* The guide's screenshots, written by scripts/guide-shots.mjs and named
     in scripts/lib/guide/shots.lock.json; the guide's pages point at them
     with a ?v= of the file's hash. */
  eleventyConfig.addPassthroughCopy("src/assets/guide");
  /* Vendored third-party code the browser needs but npm cannot deliver:
     the satori bundle and HarfBuzz's wasm, plus their licences. Nothing
     on a page visit touches any of it -- share/local-card.js imports it
     on the first Download PNG of a result typed from your own text.
     Same README-is-not-a-template problem as the fonts directory. */
  eleventyConfig.addPassthroughCopy("src/assets/vendor");
  eleventyConfig.ignores.add("src/assets/vendor/README.md");
  // A licence that ships as Markdown is a file to copy, not a page to build.
  eleventyConfig.ignores.add("src/assets/vendor/**/*.md");
  /* lib/og/ itself is NOT copied here. It used to be, as five named
     files under /assets/vendor/og/, and then main started copying the
     whole directory to /assets/js/og/ for the /r/ page. Two copies of
     one directory at two URLs is two module instances of every file,
     and the browser-drawn card now imports the /assets/js/og/ one --
     see the passthrough further down, and share/local-card.js. */
  // src/data -> _site/data. The default 11ty passthrough uses
  // @11ty/recursive-copy which races against OneDrive's sync locks
  // and emits cryptic "Benchmark after() without a before()" errors.
  // fs.cpSync (Node 16.7+) is sync, atomic per file, and noticeably
  // faster on this ~290-book directory. Wrapped in a single
  // eleventy.before hook so it runs before pagination starts.
  /* The dialogue page's list of works (release 267, src/dialogue.njk):
     the finder runs in the hook below, so the templates read the list
     through this holder, an object Eleventy passes by reference, whose
     getters are read when a page is drawn, after the hook. */
  class DialogueWorks {
    constructor() { this.held = { list: [], books: [], stories: [], exchanges: 0 }; }
    set(x) { this.held = x; }
    get list() { return this.held.list; }
    get books() { return this.held.books; }
    get stories() { return this.held.stories; }
    get exchanges() { return this.held.exchanges; }
  }
  const DIALOGUE_WORKS = new DialogueWorks();
  /* The data files written by the hook below, for the manifest the
     production build writes at the end (lib/data-origin.js). */
  let DATA_FILES = [];
  eleventyConfig.addGlobalData("dialogueWorks", () => DIALOGUE_WORKS);
  eleventyConfig.on("eleventy.before", () => {
    /* Dialogue mode's exchanges (release 82; every one since release
       266, scripts/lib/dialogue.mjs): found in the stories and the books
       of fiction as their parts are written below, which reads each file
       once, and their locations written to /data/dialogue/ at the end.
       About a minute of the build. */
    const dialogue = dialogueCollector({ meta: bookMetaData });
    /* The reading data (lib/data-origin.js): in the production build the
       books' files, the encyclopedia, the dictionary and the covers are
       written to .cache/r2-data, which scripts/r2-sync.mjs uploads, and
       none of them to _site; in every other build, to _site as before.
       The folder is emptied first, so it holds this build's files alone,
       and any copy an earlier build left in _site is removed. */
    const OFF = offSite();
    if (OFF) {
      fs.rmSync(path.resolve(R2_DIR), { recursive: true, force: true });
      for (const d of [...DATA_DIRS, COVER_DIR]) fs.rmSync(path.resolve("_site", d), { recursive: true, force: true });
      fs.mkdirSync(outDir(COVER_DIR), { recursive: true });
      fs.cpSync(path.resolve("src", COVER_DIR), outDir(COVER_DIR), { recursive: true });
      /* Each large picture to the data host's folder, and each small one
         into the site. */
      for (const d of PICTURE_DIRS) {
        fs.rmSync(path.resolve("_site", d), { recursive: true, force: true });
        for (const f of fs.readdirSync(path.resolve("src", d), { recursive: true, withFileTypes: true })) if (f.isFile()) {
          const from = path.join(f.parentPath, f.name), rel = path.relative(path.resolve("src"), from).split(path.sep).join("/");
          const to = isMoved(`/${rel}`) ? path.join(outRoot(), rel) : path.resolve("_site", rel);
          fs.mkdirSync(path.dirname(to), { recursive: true });
          fs.copyFileSync(from, to);
        }
      }
    }
    try {
      const src = path.resolve("src/data");
      const dest = path.resolve("_site/data");
      if (!fs.existsSync(src)) return;
      fs.mkdirSync(dest, { recursive: true });
      /* A draft book's file is not copied, and the index of books,
         /data/library.json (search reads it), is written without it,
         and without the basis of the later books, a record for people
         who work on the texts (docs/data.md).
         Eleventy never deletes old output, so what an earlier build
         wrote for a book that is now a draft is removed here: its file,
         its parts, its page and its link-preview card. With that, a
         draft's old address gets the not-found page however _site was
         built before. src/data/stories is published below, at
         /data/books/, where the book reader and the practice page look;
         not as itself too. */
      const bookFile = path.join(src, "books") + path.sep;
      const storiesSrc = path.join(src, "stories");
      const speechesSrc = path.join(src, "speeches");
      const playsSrc = path.join(src, "plays");
      const heldSrc = path.join(src, "held");
      /* The small build (lib/small.js) copies its sample of the
         encyclopedia, below, and not the whole of it. */
      const ebSrc = path.join(src, "eb1911");
      fs.rmSync(path.join(dest, "held"), { recursive: true, force: true });
      fs.cpSync(src, dest, {
        recursive: true,
        force: true,
        /* No book is copied whole any more (notes/standard-ebooks.md,
           phase 2): the pages read its outline and parts, which
           writeBookParts writes below, and a second whole copy of every
           book would cost a file each under Cloudflare Pages' 20,000.
           The stories are written below, the same way. */
        /* src/data/held waits for its own release (src/_data/held.js)
           and is never published. */
        filter: (from) => from !== storiesSrc && from !== speechesSrc && from !== playsSrc && from !== heldSrc && from !== path.join(src, "poems") && !["poems-held.json", "poems-left-out.json", "poems-grown.json", "poems-read.json", "poets.json"].some((x) => from === path.join(src, x)) && !(SMALL && from === ebSrc) && !(from.startsWith(bookFile) && from.endsWith(".json")) && !(OFF && ["books", "eb1911", "dictionary", "long-facts"].some((d) => from === path.join(src, d))),
      });
      /* The encyclopedia, the dictionary, and the long facts, copied as they are, to the
         data host's folder instead. */
      if (OFF) {
        for (const d of ["eb1911", "dictionary", "long-facts"]) if (!(SMALL && d === "eb1911")) fs.cpSync(path.join(src, d), outDir(`data/${d}`), { recursive: true, force: true });
      }
      /* The small build's sample of the encyclopedia (lib/small.js), in
         place of the whole of it, wherever this build writes it. */
      const ebSmall = smallEb1911Dir();
      if (ebSmall) {
        fs.rmSync(outDir("data/eb1911"), { recursive: true, force: true });
        fs.cpSync(ebSmall, outDir("data/eb1911"), { recursive: true });
      }
      const index = JSON.parse(fs.readFileSync(path.join(src, "library.json"), "utf8"));
      fs.writeFileSync(path.join(dest, "library.json"), JSON.stringify(index.filter((b) => !DRAFT_SLUGS.has(b.slug)).map(({ basis, ...b }) => b)));
      /* Whole book files an earlier build copied. */
      for (const f of fs.existsSync(outDir("data/books")) ? fs.readdirSync(outDir("data/books")) : []) {
        if (f.endsWith(".json")) fs.rmSync(path.join(outDir("data/books"), f), { force: true });
      }
      for (const slug of DRAFT_SLUGS) {
        fs.rmSync(path.join(outDir("data/books"), slug), { recursive: true, force: true });
        fs.rmSync(path.resolve("_site/library", slug), { recursive: true, force: true });
      }
      /* A word list held back (lib/wordlist-registry.js, `hidden`) keeps
         its file in src/data/words/ but is not published: no page offers
         it, and a saved setting that names it falls back to English 1k
         (practice-boot.js) rather than fetching it. */
      for (const l of HIDDEN_LISTS) fs.rmSync(path.join(dest, "words", `${l.id}.json`), { force: true });
    } catch (e) {
      console.warn("[passthrough] src/data copy failed:", e.message);
    }
    /* The poems beyond the first 267, in shared files (lib/poems-shared.js). */
    try {
      const got = writeSharedPoems(outDir("data/poems"));
      console.log(`[poems] ${got.poems} poems in ${got.files} files`);
    } catch (e) {
      console.warn("[poems] failed:", e.message);
      process.exitCode = 1;
    }
    /* The dictionary, A to Z (release 214, lib/dictionary-az.js): the
       senses Dictionary mode uses, in alphabetical files of about 32 KB for
       /library/dictionary/, beside the hash files the test reads. */
    try {
      writeDictionaryAz(outDir("data/dictionary/az"));
    } catch (e) {
      console.warn("[dictionary] the A to Z files failed:", e.message);
    }
    /* A short story is a one-chapter book, so the book reader and the
       practice page's book mode read it from /data/books/<slug>/ (its
       outline and parts), like any book. As with the books, no whole file
       ships: nothing reads it, and it would cost a file each. The import
       script and scripts/check-short-stories.mjs refuse a slug a book
       already has. */
    try {
      const storiesDir = path.resolve("src/data/stories");
      const booksOut = outDir("data/books");
      if (fs.existsSync(storiesDir)) {
        fs.mkdirSync(booksOut, { recursive: true });
        for (const f of fs.readdirSync(storiesDir)) {
          if (f.endsWith(".json")) fs.rmSync(path.join(booksOut, f), { force: true });
        }
        writeBookParts(storiesDir, booksOut, new Set(), libraryGenericTitles(), dialogue.story);
        /* Eleventy never deletes old output: a story taken off the list
           would keep its page and its files. */
        const live = new Set(fs.readdirSync(storiesDir).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)));
        const pagesOut = path.resolve("_site/stories");
        if (fs.existsSync(pagesOut)) {
          for (const d of fs.readdirSync(pagesOut, { withFileTypes: true })) {
            if (!d.isDirectory() || live.has(d.name)) continue;
            fs.rmSync(path.join(pagesOut, d.name), { recursive: true, force: true });
            if (!fs.existsSync(path.resolve("src/data/books", `${d.name}.json`))) {
              fs.rmSync(path.join(booksOut, `${d.name}.json`), { force: true });
              fs.rmSync(path.join(booksOut, d.name), { recursive: true, force: true });
            }
          }
        }
      }
    } catch (e) {
      console.warn("[stories] failed:", e.message);
    }
    /* A speech is typed as a book too (src/_data/speeches.js): its
       outline and parts at /data/books/<slug>/, no whole file, and the
       pages of a speech taken off the list removed, as for a story.
       Speeches share one link-preview card, so none is drawn per speech. */
    try {
      const speechesDir = path.resolve("src/data/speeches");
      const booksOut = outDir("data/books");
      if (fs.existsSync(speechesDir)) {
        fs.mkdirSync(booksOut, { recursive: true });
        for (const f of fs.readdirSync(speechesDir)) {
          if (f.endsWith(".json")) fs.rmSync(path.join(booksOut, f), { force: true });
        }
        writeBookParts(speechesDir, booksOut, new Set(), libraryGenericTitles());
        const live = new Set(fs.readdirSync(speechesDir).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)));
        const pagesOut = path.resolve("_site/speeches");
        if (fs.existsSync(pagesOut)) {
          for (const d of fs.readdirSync(pagesOut, { withFileTypes: true })) {
            if (!d.isDirectory() || live.has(d.name)) continue;
            fs.rmSync(path.join(pagesOut, d.name), { recursive: true, force: true });
            if (!fs.existsSync(path.resolve("src/data/books", `${d.name}.json`)) && !fs.existsSync(path.resolve("src/data/stories", `${d.name}.json`))) {
              fs.rmSync(path.join(booksOut, d.name), { recursive: true, force: true });
            }
          }
        }
      }
    } catch (e) {
      console.warn("[speeches] failed:", e.message);
    }
    /* A play is typed as a book too (src/_data/plays.js), as a speech
       is: its outline and parts at /data/books/<slug>/, no whole file,
       one shared link-preview card, and the pages of a play taken off
       the list removed. */
    try {
      const playsDir = path.resolve("src/data/plays");
      const booksOut = outDir("data/books");
      if (fs.existsSync(playsDir)) {
        fs.mkdirSync(booksOut, { recursive: true });
        writeBookParts(playsDir, booksOut, new Set(), libraryGenericTitles());
        const live = new Set(fs.readdirSync(playsDir).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)));
        const pagesOut = path.resolve("_site/plays");
        if (fs.existsSync(pagesOut)) {
          for (const d of fs.readdirSync(pagesOut, { withFileTypes: true })) {
            if (!d.isDirectory() || live.has(d.name)) continue;
            fs.rmSync(path.join(pagesOut, d.name), { recursive: true, force: true });
            if (!["books", "stories", "speeches"].some((k) => fs.existsSync(path.resolve("src/data", k, `${d.name}.json`)))) {
              fs.rmSync(path.join(booksOut, d.name), { recursive: true, force: true });
            }
          }
        }
      }
    } catch (e) {
      console.warn("[plays] failed:", e.message);
    }
    /* Each book's outline and its text in parts, so a book page on the
       practice page fetches one chapter's part, not the whole book
       (scripts/lib/book-parts.mjs). None for a draft. */
    try {
      writeBookParts(path.resolve("src/data/books"), outDir("data/books"), DRAFT_SLUGS, libraryGenericTitles(), dialogue.book);
    } catch (e) {
      console.warn("[book-parts] failed:", e.message);
    }
    try {
      const { works, counts } = dialogue.result();
      writeDialogue(path.resolve("_site/data/dialogue"), works);
      DIALOGUE_WORKS.set(dialogueWorkList(works));
      console.log(`[dialogue] ${counts.exchanges} exchanges (${counts.passages} passages: ${counts.short} short, ${counts.medium} medium, ${counts.long} long; ${counts.inParts} exchanges in parts) from ${counts.stories} stories and ${counts.books} books`);
    } catch (e) {
      console.warn("[dialogue] failed:", e.message);
    }
    /* The data files' version, a hash of what was just written, which
       every address of them carries as ?v= (src/_data/site.js, data). */
    {
      const t0 = Date.now();
      DATA_FILES = manifestOf(outRoot(), DATA_DIRS);
      setDataVersion(versionOf(DATA_FILES));
      console.log(`[data] ${DATA_FILES.length} data files, version ${dataVersion()}, from ${dataOrigin() || "this site"}${OFF ? ` (written to ${R2_DIR})` : ""} in ${Date.now() - t0} ms`);
    }
  });
  eleventyConfig.addPassthroughCopy({ "src/_redirects": "_redirects" });
  eleventyConfig.addPassthroughCopy({ "src/_headers": "_headers" });
  eleventyConfig.addPassthroughCopy({ "src/humans.txt": "humans.txt" });
  // Browsers ask for /favicon.ico on their own; scripts/gen-favicons.mjs draws it.
  eleventyConfig.addPassthroughCopy({ "src/favicon.ico": "favicon.ico" });
  /* Which paths Cloudflare Pages may invoke a Function for. Everything
     not listed here is served straight from the static bucket, which
     is what keeps the Free plan's request budget for the one page that
     needs a server: /r/. */
  eleventyConfig.addPassthroughCopy({ "src/_routes.json": "_routes.json" });
  /* lib/og is plain ESM with no Node built-ins, and three of its files
     -- labels.js, validate.js, resolve.js -- are needed in the browser
     too: the /r/ landing page validates its own query before drawing
     anything and resolves a public `src` from /data/. Copying the
     directory rather than duplicating the files is the point. The
     label maps and the query schema must have ONE definition, or a
     link the browser builds stops being a link the card renderer
     accepts, and the failure is a blank preview nobody notices. */
  eleventyConfig.addPassthroughCopy({ "lib/og": "assets/js/og" });

  /* Curly quotes in the site's own words, made here so nobody types them
     by hand (plans/copy.md, Typography; the owner's decision of
     November 7, 2026). Every text node in a page's body, and the words
     in aria-label, title, placeholder, alt, aria-description and
     data-tip, have their straight quotation marks and apostrophes set
     curly by the same rule literature uses (util/typeset.js
     smartQuotes). Left straight, because a reader types them or reads
     them as code: <code>, <kbd>, <pre>, <script>, <style>, <textarea>,
     <svg>, <template>, and an element marked data-plain or a key list
     (class *__key, *__keys). Not the <head>: the title and the link
     preview words are read by other programs. */
  const COPY_ATTRS = /\s(aria-label|title|placeholder|alt|aria-description|data-tip)=("[^"]*"|'[^']*'|[^\s>"']+)/g;
  const SKIP_TAGS = new Set(["code", "kbd", "pre", "script", "style", "textarea", "svg", "template", "math"]);
  const SKIP_CLASS = /(?:^|\s)[\w-]*__keys?(?:\s|$)/;
  const decode = (t) => t.replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&quot;|&#34;|&#x22;/g, "\"");
  const smartCopy = (t, before = " ") => {
    if (!/['"]|&#39;|&#x27;|&quot;|&#34;/.test(t)) return t;
    const out = smartQuotes(before + decode(t)).slice(before.length);
    return out;
  };
  function curlyCopy(html) {
    const bodyAt = html.search(/<body[\s>]/i);
    if (bodyAt < 0) return html;
    const head = html.slice(0, bodyAt);
    const body = html.slice(bodyAt);
    const stack = [];
    let skipDepth = 0;
    let last = " ";
    /* A script, style or textarea is one token, read to its closing tag:
       a "<svg" inside a script's string is not a tag. */
    const out = body.replace(/<!--[\s\S]*?-->|<(script|style|textarea)\b[\s\S]*?<\/\1\s*>|<(\/?)([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|[^<]+/gi, (m, raw, close, tag, attrs) => {
      if (m.startsWith("<!--") || raw) return m;
      if (tag) {
        const name = tag.toLowerCase();
        if (close) {
          for (let i = stack.length - 1; i >= 0; i--) {
            if (stack[i].name === name) { for (let j = stack.length - 1; j >= i; j--) if (stack[j].skip) skipDepth--; stack.length = i; break; }
          }
          if (!SKIP_TAGS.has(name) && /^(p|div|li|h[1-6]|td|th|br|section|article|header|footer|nav|main|ul|ol|dl|dd|dt|button|label|option)$/.test(name)) last = " ";
          return m;
        }
        const cls = ((attrs || "").match(/\sclass=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/) || []).slice(1).find(Boolean) || "";
        const selfClosing = /\/\s*$/.test(attrs || "") || /^(br|hr|img|input|meta|link|source|wbr|area|col|embed|param|track)$/.test(name);
        const skip = SKIP_TAGS.has(name) || /\sdata-plain\b/.test(attrs || "") || SKIP_CLASS.test(cls);
        let tagOut = m;
        if (!skipDepth && !skip && attrs) {
          tagOut = "<" + tag + attrs.replace(COPY_ATTRS, (a, k, v) => {
            const q = v[0] === "\"" || v[0] === "'" ? v[0] : "";
            const inner = q ? v.slice(1, -1) : v;
            const set = smartCopy(inner);
            if (set === inner) return a;
            return ` ${k}="${set.replace(/"/g, "&quot;")}"`;
          }) + ">";
        }
        if (!selfClosing) { stack.push({ name, skip }); if (skip) skipDepth++; }
        if (/^(p|div|li|h[1-6]|td|th|br|section|article|header|footer|nav|main|ul|ol|dl|dd|dt|button|label|option)$/.test(name)) last = " ";
        return tagOut;
      }
      if (skipDepth) return m;
      const set = smartCopy(m, last);
      last = m.length ? m[m.length - 1] : last;
      return set;
    });
    return head + out;
  }
  /* The list in the contents of Stats and Settings, made from the page
     itself (lib/contents-list.js), before the quotes are curled so its
     words match the headings' to the letter. */
  /* A stylesheet written by a template (src/child-place-css.njk) ships as
     small as the bundles do. */
  eleventyConfig.addTransform("template-css", function (content) {
    const out = String(this.page.outputPath || "");
    return /[\\/]assets[\\/]css[\\/]rooms[\\/].+\.css$/.test(out) ? minifyCss(path.basename(out), content) : content;
  });
  eleventyConfig.addTransform("contents-list", function (content) {
    const out = this.page && this.page.outputPath;
    if (!out || !String(out).endsWith(".html")) return content;
    return fillContents(content);
  });
  eleventyConfig.addTransform("curly-copy", function (content) {
    const out = this.page && this.page.outputPath;
    if (!out || !String(out).endsWith(".html")) return content;
    return curlyCopy(content);
  });
  /* Key names, code and anything a person types are not a browser
     translator's to change (plans/languages.md, section 6.0): every
     <kbd>, <code>, <pre> and <samp> on a page says translate="no".
     Scripts and styles are passed over, so a tag written inside a
     script's string is left as it is. */
  eleventyConfig.addTransform("no-translate", function (content) {
    const out = this.page && this.page.outputPath;
    if (!out || !String(out).endsWith(".html")) return content;
    return keepUntranslated(content);
  });
  /* A guide article that holds questions and their answers, or a task's
     numbered steps, says so to search engines in FAQPage or HowTo
     structured data, read from the article itself (scripts/lib/guide/
     structured.mjs; check-seo holds it to the page's words). */
  eleventyConfig.addTransform("guide-structured", function (content) {
    const page = this.page;
    if (!page || !String(page.outputPath || "").endsWith(".html") || !String(page.inputPath || "").endsWith("guide-article.md")) return content;
    return guideStructuredData(content, { url: page.url, siteUrl: process.env.SITE_URL || "https://guerillatype.com" });
  });

  /* The ids inside the coin's, the logbook's and the medal's drawings
     (src/_data/depotArt.js), last before the minifier: made from the
     page's own address, so a page is the same whatever order the pages
     are drawn in, and its minified copy is found in the cache. */
  eleventyConfig.addTransform("drawing-ids", function (content) {
    return typeof content === "string" ? drawingIds(content, String((this.page && this.page.outputPath) || "")) : content;
  });

  /* What the page has, on <html>, for the styles of its frame (lib/page-has.js). */
  eleventyConfig.addTransform("page-has", function (content) {
    const out = this.page && this.page.outputPath;
    return typeof content === "string" && String(out || "").endsWith(".html") ? markPageHas(content) : content;
  });

  // Plugins
  /* The small build (lib/small.js) leaves the HTML as written: minifying
     the pages is most of a build's time, and a first build has no cache
     of it to look in. */
  if (process.env.NODE_ENV !== "development" && !SMALL) {
    /* HTML_MIN_CACHE=<dir> (set by scripts/release-check.mjs) looks a page
       up instead of minifying it again when its text is unchanged; the
       output is the same bytes (scripts/lib/html-min-cache.mjs). A bare
       "1" (HTML_MIN_CACHE=1, as a switch) means release-check's own
       folder: taken as a path, it filled a folder named "1" at the top
       of the checkout, which a commit then carried into the repository.
       A bare "0" (or false, no, off) means no cache, for the same reason.
       On Cloudflare Pages (CF_PAGES=1) it is on by default, in .cache,
       which Pages keeps between builds once Build cache is on, as it keeps
       the link-preview cards (scripts/gen-og-images.mjs). */
    const htmlMinCache = process.env.HTML_MIN_CACHE || (process.env.CF_PAGES ? "1" : "");
    if (htmlMinCache && !/^(0|false|no|off)$/i.test(htmlMinCache)) {
      const dir = /^(1|true|yes)$/i.test(htmlMinCache) ? ".cache/html-min" : htmlMinCache;
      eleventyConfig.addPlugin(cachedMinifier(pluginTinyHtml, dir, () => BUILD_VERSION));
    } else {
      eleventyConfig.addPlugin(cachedMinifier(pluginTinyHtml, "", () => BUILD_VERSION));
    }
  }

  /* The release number (lib/release.js), put into each page after it is
     minified, so a new number empties nothing from the minifier's cache.
     A plugin, because Eleventy adds a plugin's transforms after the
     config's own and in order: this one runs after the minifier's. It
     runs in every build, the dev server's too, and reads the entries
     again each time. */
  let siteRelease = null;
  const readSiteRelease = () => { siteRelease = readRelease("./src/changelog", process.env.GT_ACCOUNTS === "1", offSite()); };
  readSiteRelease();
  eleventyConfig.on("eleventy.before", readSiteRelease);
  eleventyConfig.addGlobalData("footLines", () => footLineSets());
  eleventyConfig.addGlobalData("siteRelease", () => (siteRelease ? { ...siteRelease, mark: RELEASE_MARK } : null));
  eleventyConfig.addPlugin((config) => {
    config.addTransform("release-number", (content, outputPath) =>
      (typeof content === "string" && String(outputPath || "").endsWith(".html") ? withRelease(content, siteRelease) : content));
  });

  /* The page bundles (see PAGE_BUNDLES above): written once the build
     is done, beside global.css, and named by base.njk through pageCss. */
  eleventyConfig.addFilter("pageCss", (url) => pageCssFor(url));
  // Search and tab titles and descriptions for pages made from a template
  // (lib/page-meta.js); the page's heading still reads from `title`.
  eleventyConfig.addFilter("metaTitle", (item, kind, all) => pageMeta(kind, item, all).title);
  eleventyConfig.addFilter("metaDescription", (item, kind, all) => pageMeta(kind, item, all).description);
  /* The announcements a page carries (release 108; partials/announcement.njk):
     those that end on or after the day of the build and start within the
     next 45 days, only the build's own (an accounts line only with
     accounts), in order, with just what the banner draws. */
  eleventyConfig.addFilter("announceWindow", (list, accountsOn) => {
    const day = (t) => new Date(t).toISOString().slice(0, 10);
    const now = Date.now();
    const from = day(now), until = day(now + 45 * 864e5);
    return (list || [])
      .filter((a) => (accountsOn || !a.accounts) && a.end >= from && a.start <= until)
      .sort((a, b) => (a.start < b.start ? -1 : 1))
      .map((a) => ({ id: a.id, start: a.start, end: a.end, text: a.text, ...(a.href ? { href: a.href, label: a.label } : {}) }));
  });
  /* Eleventy starts every eleventy.after listener at once, so the later
     steps that read what this one writes (the agents' search index reads
     search-titles.json) wait for it by name: siteDataWritten, below. On a
     fresh build the index used to read no titles file and lost its title
     shards (245 where there are 375). */
  const writeSiteData = async ({ results = [] } = {}) => {
    /* The information sheets (scripts/lib/guide-sheets.mjs; release
       41a): every page written with an information button that leads
       into the guide gets the sheet it opens, made from the opening
       paragraph of that section of the built guide. First, so the
       command line's index below reads the pages as they ship. A
       section that cannot give a sheet its words fails the build. */
    {
      /* The words come from the whole guide on one page, where every
         heading is; a button's address is an article's, turned back into
         the id it names. */
      const guideOut = results.find((r) => r.url === "/guide/all/");
      const guideHtml = guideOut ? guideOut.content : (fs.existsSync("_site/guide/all/index.html") ? fs.readFileSync("_site/guide/all/index.html", "utf8") : "");
      const idAt = new Map(Object.entries(guideWikiData.idMap).map(([id, to]) => [to, id]));
      const idOf = (href) => idAt.get(href) || null;
      const sections = new Map();
      const section = (id) => {
        if (!sections.has(id)) sections.set(id, guideHtml ? guideSection(guideHtml, id) : { problem: "the guide was not built" });
        return sections.get(id);
      };
      const chevron = iconMarkup("chevron-right");
      const problems = new Map();   // the words -> the pages
      let pages = 0;
      for (const r of results) {
        if (!r.outputPath || !String(r.outputPath).endsWith(".html") || typeof r.content !== "string" || !r.content.includes("info-btn")) continue;
        /* Settings' i boxes (release 222) hold openings of the guide. */
        let opened = 0;
        if (r.content.includes("data-guide-opening")) {
          const o = fillOpenings(r.content, section);
          for (const p of o.problems) problems.set(p, [...(problems.get(p) || []), r.url]);
          if (o.filled) { r.content = o.html; opened = o.filled; }
        }
        const out = fillGuideSheets(r.content, r.url, section, chevron, idOf);
        for (const p of out.problems) problems.set(p, [...(problems.get(p) || []), r.url]);
        if (out.made.length || opened) { fs.writeFileSync(r.outputPath, out.html); r.content = out.html; pages++; }
      }
      if (problems.size) throw new Error(`[11ty:info-sheets] ${problems.size} section${problems.size === 1 ? "" : "s"} of the guide cannot give an information button its sheet:\n  ${[...problems].map(([p, urls]) => `${p} (${urls.length === 1 ? urls[0] : `${urls.length} pages, such as ${urls[0]}`})`).join("\n  ")}`);
      if (pages) console.log(`[11ty:info-sheets] sheets on ${pages} pages, from ${sections.size} sections of the guide`);
    }
    try {
      const dir = path.resolve("_site/assets/css");
      fs.mkdirSync(dir, { recursive: true });
      for (const name of Object.keys(PAGE_BUNDLES)) {
        const css = bundleOrder(name).map(readPartial).join("\n");
        fs.writeFileSync(path.join(dir, `page-${name}.css`), minifyCss(`page-${name}.css`, css));
      }
    } catch (e) { if (/minify failed/.test(String(e && e.message))) throw e; console.warn("[11ty:page-css] failed:", e && e.message); }
    /* The footer's camp (partials/footer/site-footer.njk): its stylesheet,
       linked above the footer on every page, and what assets/js/foot/camp.js
       fetches when the footer is near (lib/foot-camp.js). */
    fs.writeFileSync(path.resolve("_site/assets/css/foot.css"), minifyCss("foot.css", readPartial("foot.css")));
    fs.mkdirSync(path.resolve("_site/assets/foot"), { recursive: true });
    for (const [name, data] of Object.entries(footFiles())) fs.writeFileSync(path.resolve("_site/assets/foot", `${name}.json`), JSON.stringify(data));
    /* Every theme but Light and Dark, one small file each, loaded only
       while it is in use (see the comment above DEFAULT_THEMES in
       src/_data/themes.js). Written as generated: each is one rule set
       already, and a third-party palette's opens with its notice. */
    try {
      const dir = path.resolve("_site/assets/css/themes");
      fs.mkdirSync(dir, { recursive: true });
      for (const [id, css] of Object.entries(themesData.themeFiles())) fs.writeFileSync(path.join(dir, `${id}.css`), css);
    } catch (e) { console.warn("[11ty:theme-css] failed:", e && e.message); }
    /* Settings in short pages (release 125; scripts/lib/settings-pages.mjs):
       where each id is, written into /settings/ for its old addresses,
       and every setting's name and words, for Find a setting. */
    try {
      const { settingsWhere, settingsFind, settingsState } = await import("./scripts/lib/settings-pages.mjs");
      const copy = await import("./src/assets/js/util/settings-copy.js");
      const meta = await import("./src/assets/js/util/settings-meta.js");
      const pages = settingsGroupsData.groups.map((g) => [g.id, fs.readFileSync(path.resolve("_site", `settings/${g.id}/index.html`), "utf8")]);
      const where = settingsWhere(pages);
      const find = settingsFind(pages, copy, meta, { themes: themesData.map((t) => t.name) });
      const titles = Object.fromEntries(settingsGroupsData.groups.map((g) => [g.id, copy.titleOf ? copy.titleOf(g.id) : g.id]));
      fs.mkdirSync(path.resolve("_site/data"), { recursive: true });
      fs.writeFileSync(path.resolve("_site/data/settings.json"), JSON.stringify({ where, titles, find }));
      const hub = path.resolve("_site/settings/index.html");
      let html = fs.readFileSync(hub, "utf8");
      /* And what the list's rows show at their right (settingsState). */
      const state = settingsState(pages, meta, { themes: themesData, values: settingsGroupsData.groups.map((g) => g.value).filter(Boolean) });
      for (const [id, data] of [["settings-where", where], ["settings-state", state]]) {
        const empty = new RegExp(`(<script type="?application\\/json"? id="?${id}"?>)[^<]*(<\\/script>)`);
        if (!empty.test(html)) throw new Error(`/settings/ has no ${id} script to fill`);
        html = html.replace(empty, (m, a, b) => a + JSON.stringify(data).replace(/</g, "\\u003c") + b);
      }
      fs.writeFileSync(hub, html);
      /* And into each group's page, for the groups beside it on a
         computer (partials/settings/sidebar.njk). */
      const stateEmpty = /(<script type="?application\/json"? id="?settings-state"?>)[^<]*(<\/script>)/;
      for (const g of settingsGroupsData.groups) {
        const file = path.resolve("_site", `settings/${g.id}/index.html`);
        const page = fs.readFileSync(file, "utf8");
        if (!stateEmpty.test(page)) throw new Error(`/settings/${g.id}/ has no settings-state script to fill`);
        fs.writeFileSync(file, page.replace(stateEmpty, (m, a, b) => a + JSON.stringify(state).replace(/</g, "\\u003c") + b));
      }
    } catch (e) { throw new Error("[11ty:settings] " + (e && e.message)); }
    /* The command line's index (src/assets/js/command-line.js): every
       setting as the built Settings page shows it, with the defaults
       and search words of util/settings-meta.js, and the tests the
       practice page's mode bar offers (scripts/lib/command-index.mjs). */
    try {
      const { settingsIndex, modeBarIndex } = await import("./scripts/lib/command-index.mjs");
      const meta = await import("./src/assets/js/util/settings-meta.js");
      const read = (p) => fs.readFileSync(path.resolve("_site", p), "utf8");
      /* Every group of Settings is a page of its own (release 125): the
         index reads them all, and each setting keeps the page it is on. */
      const s = { sections: [], groups: [], rows: [] };
      for (const g of settingsGroupsData.groups) {
        const one = settingsIndex(read(`settings/${g.id}/index.html`));
        for (const k of ["sections", "groups", "rows"]) s[k].push(...one[k].map((x) => ({ ...x, page: g.href })));
      }
      for (const r of s.rows) {
        const kw = meta.KEYWORDS[r.id];
        if (kw) r.keywords = kw;
        const d = meta.DEFAULTS[r.id];
        if (d === meta.MARKUP) r.dflt = r.markup;
        else if (d !== undefined && d !== meta.AUTO) r.dflt = d;
        delete r.markup;
      }
      for (const g of s.groups) if (meta.KEYWORDS[g.id]) g.keywords = meta.KEYWORDS[g.id];
      const out = { ...s, themeKeywords: meta.KEYWORDS["settings-theme-row"] || "", modeBar: modeBarIndex(read("practice/index.html")) };
      fs.mkdirSync(path.resolve("_site/data"), { recursive: true });
      fs.writeFileSync(path.resolve("_site/data/commands.json"), JSON.stringify(out));
    } catch (e) { console.warn("[11ty:commands] the command line's index was not written:", e && e.message); }
    /* The titles file site search reads at the first key (plans/search.md,
       section 5), made from the files just built. */
    try {
      const { writeSearchTitles } = await import("./scripts/lib/search-titles.mjs");
      writeSearchTitles(path.resolve("_site"));
    } catch (e) { console.warn("[11ty:search-titles] the titles file was not written:", e && e.message); }
  };
  let siteDataWritten = null;
  eleventyConfig.on("eleventy.after", (ev) => (siteDataWritten = writeSiteData(ev)));

  // CSS concatenation + minification
  eleventyConfig.addTemplateFormats("css");
  eleventyConfig.addExtension("css", {
    outputFileExtension: "css",
    compile: function (_inputContent, inputPath) {
      const resolved = path.resolve(inputPath);
      const isFonts = resolved === path.resolve(FONTS_ENTRY);
      if (resolved !== path.resolve(CSS_ENTRY) && !isFonts) return;
      return async () => {
        if (isFonts) {
          const css = FONTS_ORDER.map((partial) => fs.readFileSync(path.join(CSS_DIR, partial), "utf8")).join("\n");
          if (process.env.NODE_ENV === "development") return css;
          return lightningcss.transform({ filename: "fonts.css", code: Buffer.from(css), minify: true, sourceMap: false }).code.toString("utf8");
        }
        const concatenated = CORE_ORDER.map((partial) => {
          const text = readPartial(partial);
          if (!text) return "";
          /* The two default themes follow the base tokens so they cascade
             over them, and precede every component partial so components
             see their values. Every other theme is a file of its own
             (src/_data/themes.js, DEFAULT_THEMES). */
          return partial === "tokens.css" ? text + "\n/* themes (generated) */\n" + themesCss() + "\n/* the reading box's Inter (generated) */\n" + textFaces() + "\n" : text;
        }).join("\n");
        if (process.env.NODE_ENV === "development") return concatenated;
        try {
          const result = lightningcss.transform({
            filename: "global.css",
            code: Buffer.from(concatenated),
            minify: true,
            sourceMap: false,
          });
          return result.code.toString("utf8");
        } catch (err) {
          throw new Error(`[lightningcss] global.css minify failed: ${err?.message || err}`);
        }
      };
    },
  });

  // Cache-bust
  // Single build hash shared by both the cssVersion global (used in
  // HTML template paths) AND the post-build JS-import versioner
  // (rewrites every static + dynamic JS import to carry the same
  // ?v=HASH). Same value = HTML and JS module URLs reach Cloudflare
  // as a coherent set; new build = new hash = no possibility of a
  // stale module landing in a fresh module chain.
  const BUILD_VERSION = String(Date.now());
  eleventyConfig.addGlobalData("cssVersion", () => BUILD_VERSION);

  // The You head's kept copy (partials/you/header.njk, pages/you-head.js)
  // is tied to this, not to the build: a hash of the partial that holds
  // the head's markup, so a copy kept before a release is still put back
  // after it, and only a change to the head itself throws it away. Tied
  // to cssVersion until release 435, the head was drawn late and the
  // rows under it moved on the first visit after every release (audit
  // of December 11, 2026, F5).
  const YOU_HEAD_VERSION = crypto.createHash("sha256").update(fs.readFileSync("src/_includes/partials/you/header.njk")).digest("hex").slice(0, 12);
  eleventyConfig.addGlobalData("youHeadVersion", () => YOU_HEAD_VERSION);

  // Expose the build version to post-build scripts (postbuild npm
  // hook). The versioner runs as a separate process AFTER 11ty's
  // passthrough copies have settled -- in-eleventy `eleventy.after`
  // fires too early; the JS files aren't on disk yet.
  eleventyConfig.on("eleventy.after", async (ev = {}) => {
    try {
      const { writeFile } = await import("node:fs/promises");
      await writeFile("_site/.build-version", BUILD_VERSION);
    } catch {}
    /* The sheets, Settings' index, the command line's index and the search
       titles first: the guide's index and the agents' search read them. */
    if (siteDataWritten) await siteDataWritten.catch(() => {});
    /* The production build's manifest of the data host's folder
       (lib/data-origin.js): every file with its size and hash, and the
       version the pages ask for. scripts/r2-sync.mjs uploads the folder
       by it, and check-r2-data holds the build to it. The covers' thumbnail
       sheets are written while the pages' data is read, so the covers are
       listed here, at the end. */
    if (offSite()) {
      const files = [...DATA_FILES, ...manifestOf(outRoot(), [COVER_DIR, ...PICTURE_DIRS])].sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
      fs.writeFileSync(path.join(outRoot(), "manifest.json"), JSON.stringify({ version: dataVersion(), origin: dataOrigin(), files }));
      console.log(`[data] manifest of ${files.length} files written to ${R2_DIR}/manifest.json`);
    }
    /* Ask the guide's index (scripts/guide-index.mjs; plans/live-help.md,
       L1), written into _site/data/guide/index.json here, for the reason
       the cards are: Cloudflare Pages runs Eleventy
       directly, so a package.json step never runs there. Release 362 put
       it in `npm run build`, and the live site had no index, so every
       question to the guide was answered "busy" (December 10, 2026). It
       reads the built pages, which are on disk by now. A failure is
       logged loudly and does not stop the deploy: the rest of the site
       works without the guide. */
    {
      const { spawnSync } = await import("node:child_process");
      const r = spawnSync(process.execPath, ["scripts/guide-index.mjs"], { stdio: "inherit", env: process.env });
      if (r.status !== 0) console.warn(`[11ty:guide-index] exited ${r.status}; the guide has no index in this build`);
    }
    /* The agents' search index, the Markdown copies and the IndexNow page
       list (scripts/agent-search-index.mjs, markdown-copies.mjs,
       indexnow-pages.mjs) run here for the reason the guide's index does:
       Cloudflare Pages runs Eleventy directly, and when they sat only in
       `npm run build`, the live site had no copies and its search answered
       503 (December 17, 2026). They read the built pages, which are on disk
       by now. Build mode only. A failure is logged loudly and does not stop
       the deploy. */
    if (ev.runMode === "build" || ev.runMode == null) {
      const { spawnSync } = await import("node:child_process");
      for (const step of ["agent-search-index", "markdown-copies", "indexnow-pages"]) {
        const r = spawnSync(process.execPath, [`scripts/${step}.mjs`], { stdio: "inherit", env: process.env });
        if (r.status !== 0) console.warn(`[11ty:${step}] exited ${r.status}; this build goes without it`);
      }
    }
    /* Share-preview cards (scripts/gen-og-images.mjs) run HERE, inside
       the build, for the same reason the import versioner below does:
       Cloudflare Pages invokes Eleventy directly rather than `npm run
       build`, so a package.json step never runs there and the first
       deploy shipped a site whose /og/*.png links were all 404. Skipped
       under --serve/--watch (the cards on every keystroke are not a dev
       loop) and with OG_SKIP=1. A generator failure is logged loudly but
       does not fail the build: a deploy without preview cards beats no
       deploy at all. */
    if (ev.runMode === "build" || ev.runMode == null) {
      if (process.env.OG_SKIP === "1") {
        console.log("[11ty:og] OG_SKIP=1, no preview cards rendered");
      } else {
        try {
          const { spawnSync } = await import("node:child_process");
          const r = spawnSync(process.execPath, ["scripts/gen-og-images.mjs"], { stdio: "inherit", env: process.env });
          if (r.status !== 0) console.warn(`[11ty:og] card generator exited ${r.status}; the site deploys without preview cards`);
        } catch (e) {
          console.warn("[11ty:og] card generator failed:", e && e.message);
        }
      }
    }
    // Versioner runs INSIDE the eleventy.after hook so it executes
    // no matter how the build is invoked (npm run build, npx
    // @11ty/eleventy directly, or whatever Cloudflare Pages decides
    // to run). The standalone scripts/version-js-imports.mjs still
    // exists for manual re-versioning, but this in-process pass is
    // the authoritative one.
    try {
      const { readdir, readFile, writeFile } = await import("node:fs/promises");
      const { join, resolve } = await import("node:path");
      const ROOT = resolve(process.cwd(), "_site", "assets", "js");
      const STATIC_IMPORT = /(\bfrom\s+["'])(\.\.?\/[^"'?]+\.js)(["'])/g;
      const DYNAMIC_IMPORT = /(\bimport\s*\(\s*["'])(\.\.?\/[^"'?]+\.js)(["']\s*\))/g;
      /* `import "./nav.js";` -- a module loaded for its side effects.
         Left unstamped, a browser kept last build's copy beside this
         build's modules, and on 2026-10-08 a returning browser lost
         every menu and mode after a deploy until it was replaced. */
      const SIDE_EFFECT_IMPORT = /(^[ \t]*import\s+["'])(\.\.?\/[^"'?]+\.js)(["'])/gm;
      let touched = 0, rewritten = 0;
      async function walk(dir) {
        let entries;
        try { entries = await readdir(dir, { withFileTypes: true }); }
        catch { return; }
        for (const e of entries) {
          const full = join(dir, e.name);
          if (e.isDirectory()) await walk(full);
          else if (e.isFile() && full.endsWith(".js")) {
            const src = await readFile(full, "utf8");
            let out = src, n = 0;
            out = out.replace(STATIC_IMPORT, (m, a, b, c) => { n++; return `${a}${b}?v=${BUILD_VERSION}${c}`; });
            out = out.replace(DYNAMIC_IMPORT, (m, a, b, c) => { n++; return `${a}${b}?v=${BUILD_VERSION}${c}`; });
            out = out.replace(SIDE_EFFECT_IMPORT, (m, a, b, c) => { n++; return `${a}${b}?v=${BUILD_VERSION}${c}`; });
            if (n > 0) { await writeFile(full, out); rewritten += n; touched++; }
          }
        }
      }
      await walk(ROOT);
      console.log(`[11ty:version-js-imports] rewrote ${rewritten} imports across ${touched} files (v=${BUILD_VERSION})`);
    } catch (e) {
      console.warn("[11ty:version-js-imports] failed:", e?.message || e);
    }
    /* Minify every script, file by file (scripts/minify-js.mjs), after
       the versioner has stamped the imports. Here and not in package.json
       for the reason the cards and the versioner are: Cloudflare Pages
       runs Eleventy directly, and the first release with the step in
       `npm run build` shipped every script unminified (1 November 2026).
       Build mode only, never under --serve. A failure stops the build
       (December 5, 2026): one file shipped unminified for weeks behind
       a warning nobody read. */
    if (ev.runMode === "build" || ev.runMode == null) {
      {
        const { spawnSync } = await import("node:child_process");
        const r = spawnSync(process.execPath, ["scripts/minify-js.mjs"], { stdio: "inherit", env: process.env });
        if (r.status !== 0) throw new Error(`[11ty:minify-js] exited ${r.status}; some scripts would ship unminified`);
      }
    }
  });
  eleventyConfig.addGlobalData("buildDate", () => new Date().toISOString().slice(0, 10));

  // Date filters
  eleventyConfig.addFilter("year", () => new Date().getUTCFullYear());
  eleventyConfig.addFilter("readableDate", (date) =>
    DateTime.fromJSDate(new Date(date), { zone: "utc" }).toFormat("LLLL d, yyyy")
  );
  eleventyConfig.addFilter("shortDate", (date) =>
    DateTime.fromJSDate(new Date(date), { zone: "utc" }).toFormat("LLLL d, yyyy")
  );
  eleventyConfig.addFilter("htmlDateString", (date) =>
    DateTime.fromJSDate(new Date(date), { zone: "utc" }).toISODate()
  );
  eleventyConfig.addFilter("isoDate", (date) =>
    DateTime.fromJSDate(new Date(date), { zone: "utc" }).toISO()
  );
  /* An RSS 2.0 date ("Sun, 15 Nov 2026 00:00:00 GMT"), for the feed of
     What's new. */
  eleventyConfig.addFilter("rfc822", (date) => new Date(date).toUTCString());

  /* What's new (release 42, plans/board.md): one Markdown file per
     release in src/changelog/, newest first by `order` (the dates of a
     busy day are the same). An entry marked `accounts: true` tells of
     something only the build with accounts has, so the build without
     them leaves it out, as src/_data/site.js decides (GT_ACCOUNTS=1).
     One marked `library: true` tells of the picture library, which only a
     build with a data host offers.
     The entries are not pages of their own (src/changelog/
     changelog.11tydata.json); /changelog/ and its feed list them. */
  const ACCOUNTS_ON = process.env.GT_ACCOUNTS === "1";
  /* The page holds the newest day. The rest is on a page for each week,
     from Monday, a row of the calendar, which is also the file the page's
     script reads for an older day or a search (pages/changelog-page.js);
     /changelog/days.json says which day an entry's name is on. */
  const whatsNew = (api) => api.getFilteredByGlob("./src/changelog/*.md")
    .filter((e) => (ACCOUNTS_ON || !e.data.accounts) && (offSite() || !e.data.library))
    .sort((a, b) => Number(b.data.order) - Number(a.data.order));
  const dayOf = (e) => e.date.toISOString().slice(0, 10);
  const byDay = (entries) => {
    const days = new Map();
    for (const e of entries || []) { const k = dayOf(e); if (!days.has(k)) days.set(k, []); days.get(k).push(e); }
    return [...days].map(([day, list]) => ({ day, date: list[0].date, entries: list }));
  };
  const longDay = (k, year = true) => new Date(`${k}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", ...(year ? { year: "numeric" } : {}), timeZone: "UTC" });
  /* "December 21 to 27, 2026", "November 30 to December 6, 2026". */
  const weekName = (k) => {
    const end = new Date(Date.parse(`${k}T12:00:00Z`) + 6 * 864e5).toISOString().slice(0, 10);
    const same = k.slice(0, 7) === end.slice(0, 7);
    return `${longDay(k, k.slice(0, 4) !== end.slice(0, 4))} to ${same ? longDay(end).replace(/^\w+ /, "") : longDay(end)}`;
  };
  eleventyConfig.addCollection("whatsNew", whatsNew);
  eleventyConfig.addCollection("whatsNewWeeks", (api) => {
    const weeks = new Map();
    for (const e of whatsNew(api)) { const k = weekOf(dayOf(e)); if (!weeks.has(k)) weeks.set(k, []); weeks.get(k).push(e); }
    const keys = [...weeks.keys()], named = (k) => k && { key: k, name: weekName(k) };
    return keys.map((k, i) => ({ ...named(k), entries: weeks.get(k), newer: named(keys[i - 1]), older: named(keys[i + 1]) }));
  });
  eleventyConfig.addFilter("whatsNewDays", byDay);
  eleventyConfig.addFilter("monthDay", (date) => longDay(new Date(date).toISOString().slice(0, 10), false));
  eleventyConfig.addFilter("whatsNewCounts", (entries) => Object.fromEntries(byDay(entries).map((d) => [d.day, d.entries.length])));
  /* Each month with a change, as a link to its newest week. */
  eleventyConfig.addFilter("whatsNewMonths", (entries) => {
    const months = new Map();
    for (const d of byDay(entries)) { const k = d.day.slice(0, 7); if (!months.has(k)) months.set(k, { name: longDay(d.day).replace(/ \d+,/, ""), week: weekOf(d.day) }); }
    return [...months.values()];
  });
  eleventyConfig.addFilter("whatsNewCalendar", (entries) => {
    const map = Object.fromEntries(byDay(entries).map((d) => [d.day, { sessions: d.entries.length, chars: d.entries.length }]));
    const keys = Object.keys(map).sort(), last = keys[keys.length - 1];
    return monthHtml(map, Number(last.slice(0, 4)), Number(last.slice(5, 7)) - 1, {
      max: Math.max(...keys.map((k) => map[k].chars)), today: last, firstKey: keys[0].slice(0, 7), lastKey: last.slice(0, 7), chosen: last,
      icon: (name) => iconMarkup(name, { size: 20 }), ...changesLook(keys),
    });
  });
  /* Each line of an entry begins "New:", "Better:" or "Fixed:". The page
     shows the word as a small tag before the line, and marks the line
     with its kind, so the filter can say which lines it found. */
  const KIND_RE = new RegExp(`<li>(${CHANGE_KINDS.map((k) => k.name).join("|")}):\\s*`, "g");
  eleventyConfig.addFilter("whatsNewLines", (html) => String(html || "")
    .replace(/<ul>/g, '<ul class="changelog__lines">')
    .replace(KIND_RE, (m, name) => `<li data-kind="${name.toLowerCase()}"><span class="changelog__kind">${name}<span class="visually-hidden">:</span></span> `));
  /* The kinds an entry holds, for its row's filter ("new fixed"). */
  eleventyConfig.addFilter("whatsNewKinds", (html) => {
    const found = new Set([...String(html || "").matchAll(KIND_RE)].map((m) => m[1].toLowerCase()));
    return CHANGE_KINDS.map((k) => k.id).filter((id) => found.has(id)).join(" ");
  });
  /* The filters' choices: only the labels and kinds this build's entries
     use, in the order of src/_data/changeLabels.js. */
  eleventyConfig.addFilter("whatsNewLabelOptions", (entries) => {
    const used = new Set((entries || []).flatMap((e) => e.data.labels || []));
    return changeLabels.filter((l) => used.has(l.id)).map((l) => [l.id, l.name]);
  });
  eleventyConfig.addFilter("whatsNewKindOptions", (entries) => {
    const used = new Set((entries || []).flatMap((e) => [...String(e.content || "").matchAll(KIND_RE)].map((m) => m[1].toLowerCase())));
    return CHANGE_KINDS.filter((k) => used.has(k.id)).map((k) => [k.id, k.name]);
  });
  eleventyConfig.addFilter("labelName", (id) => (changeLabels.find((l) => l.id === id) || { name: id }).name);

  /* The board (release 47): its fixed lists, the same ones the account
     service holds posts to (src/assets/js/board/fields.js); the labels
     its posts use, for the Label filter, in What's new's order; the
     labels' names and What's new's titles for the pages' scripts, which
     draw the service's latest posts the way the build drew its copy. */
  eleventyConfig.addGlobalData("boardLists", { boards: BOARDS, statuses: BOARD_STATUSES, order: BOARD_STATUS_ORDER, sizes: BOARD_SIZES });
  eleventyConfig.addFilter("boardLabelOptions", (posts) => {
    const used = new Set((posts || []).flatMap((p) => p.labels || []));
    return changeLabels.filter((l) => used.has(l.id)).map((l) => [l.id, l.name]);
  });
  eleventyConfig.addFilter("boardLabelMap", () => Object.fromEntries(changeLabels.map((l) => [l.id, l.name])));
  /* A post's votes and asks in words, each from 10 (release 48). */
  eleventyConfig.addFilter("boardCountLine", (post) => boardCountLine(post));
  /* Similar posts on the contact form (release 50, 50.2 A): the copy's
     published posts, cut to what the browser matches against, as JSON
     safe inside a script element (a post may be in a sender's words). */
  eleventyConfig.addFilter("boardSimilarIndex", (posts) => JSON.stringify(boardSimilarIndex(posts)).replace(/</g, "\\u003c"));
  /* `only`: the names of the entries to keep; every one without it. */
  eleventyConfig.addFilter("boardEntryMap", (entries, only) => Object.fromEntries((entries || [])
    .filter((e) => !Array.isArray(only) || only.includes(e.fileSlug))
    .map((e) => [e.fileSlug, e.data.title])));
  /* The roadmap (release 49): the build's copy in its three groups, as
     the page groups the latest (src/assets/js/board/roadmap.js). */
  eleventyConfig.addGlobalData("roadmapLists", ROADMAP_GROUPS);
  eleventyConfig.addFilter("roadmapGroups", (posts) => roadmapGroups(posts, Date.now()));
  eleventyConfig.addFilter("roadmapMore", (posts) => roadmapMore(posts, Date.now()));
  eleventyConfig.addFilter("roadmapSub", (post) => roadmapSub(post, (id) => (changeLabels.find((l) => l.id === id) || { name: id }).name));
  eleventyConfig.addFilter("roadmapLabels", (post) => roadmapLabels(post, (id) => (changeLabels.find((l) => l.id === id) || { name: id }).name));
  eleventyConfig.addFilter("roadmapDay", roadmapDay);
  eleventyConfig.addFilter("entryButton", entryButton);
  eleventyConfig.addFilter("boardCounts", (post) => boardCounts(post));

  /* The title of a work in a byline or caption, set as the Standard
     Ebooks manual sets it (8.2.11): in italics when the work stands
     alone (a book, a play, a periodical, a long poem), in quotation
     marks when it is part of something larger (a short poem, an essay,
     a speech, a story, a chapter). `kind` is "part" for the second.
     plans/copy.md, Typography. */
  eleventyConfig.addFilter("workTitle", (title, kind) => {
    if (!title) return "";
    const t = String(title).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    return kind === "part" ? `<cite class="work work--part">\u201C${t}\u201D</cite>` : `<cite class="work">${t}</cite>`;
  });

  /* A script written into a page, with each line's indent and trailing
     space taken off: a book's page carries its reader script inline,
     and its weight counts toward the page's budget (check-book-reader).
     Used as a filter block, so what it returns is marked safe: the
     values inside were escaped, or not, as they were written. */
  eleventyConfig.addFilter("trimLines", (s) => new nunjucks.runtime.SafeString(String(s).replace(/^[ \t]+|[ \t]+$/gm, "").replace(/\n{2,}/g, "\n")));

  /* A name and a source that lead to their pages here (lib/authors.js;
     the owner's request of 9 November 2026), as util/work-links.js
     links them in the browser. authorLinks: a credit, escaped, each
     person in it with an entry on /authors/ a quiet link there; anyone
     else plain. sourceHref: the page of the work a source names, by
     the item's id ("quote:<id>") or its title and author as matched at
     build time, or "" (then the source stays plain). workLink: a work's
     title (workTitle's markup) wrapped in that link. */
  const AUTHORS = buildAuthorIndex();
  eleventyConfig.addFilter("authorLinks", (name) => authorLinksHtml(AUTHORS.links, name));
  eleventyConfig.addFilter("sourceHref", (title, author, id) => linkHref(AUTHORS.links, title, author, id));
  eleventyConfig.addFilter("workLink", (html, title, author, id) => workLinkHtml(AUTHORS.links, html, title, author, id));

  /* Verse in a quote keeps its lines (plans/copy.md, Typography): on
     its own page as lines (verseBr), and run into a line of a list with
     " / " between them, each keeping its capital (verseInline; the
     Standard Ebooks manual, 8.14.4). */
  const escHtml = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  eleventyConfig.addFilter("verseBr", (t) => String(t || "").split("\n").map(escHtml).join("<br>"));
  eleventyConfig.addFilter("verseInline", (t) => String(t || "").replace(/[ \t]*\n+[ \t]*/g, " / "));

  /* Literature set for reading, on a page where it is read and not typed
     (src/assets/js/util/typeset.js readingForm; plans/copy.md,
     Typography): the ellipsis glyph, and real dashes and curly quotes
     where a chapter title still has the old forms. */
  eleventyConfig.addFilter("reading", (t) => readingForm(String(t == null ? "" : t)));

  // Content filters
  eleventyConfig.addFilter("head", (arr, n) => {
    if (!Array.isArray(arr)) return arr;
    return n < 0 ? arr.slice(n) : arr.slice(0, n);
  });
  eleventyConfig.addFilter("limit", (arr, n) =>
    Array.isArray(arr) ? arr.slice(0, n) : arr
  );
  eleventyConfig.addFilter("striptags", (str) =>
    String(str || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim()
  );
  eleventyConfig.addFilter("truncate", (str, n = 160, suffix = "…") => {
    const s = String(str || "");
    if (s.length <= n) return s;
    const cut = s.slice(0, n);
    const lastSpace = cut.lastIndexOf(" ");
    return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[,.;:!?]+$/, "") + suffix;
  });
  eleventyConfig.addFilter("selectattr", (arr, attr, value) => {
    if (!Array.isArray(arr)) return arr;
    return arr.filter((item) => {
      const v = item?.data?.[attr] ?? item?.[attr];
      return value === undefined ? !!v : v === value;
    });
  });
  eleventyConfig.addFilter("where", (arr, attr, value) => {
    if (!Array.isArray(arr)) return arr;
    return arr.filter((item) => {
      const v = item?.data?.[attr] ?? item?.[attr];
      return v === value;
    });
  });
  eleventyConfig.addFilter("slugify", (str) =>
    String(str || "")
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
  );
  /* Every h2 and h3 of a Markdown page (the guide, the legal pages) is
     built with its id (plans/quiet.md, phase 7), so a link into the
     guide lands before any script has run. The id is the one
     auto-toc.js gave the heading when the page loaded, by the same
     rule (slugify, above; scripts/check-anchors.mjs holds the three
     together), so no address changes. A heading whose words make no
     id is left to auto-toc.js. */
  eleventyConfig.amendLibrary("md", (md) => {
    /* A link that stands alone in a table's cell (a name that leads to its
       setting, a row that leads to its article) is a control of its own, not
       a link in a line of text, so it gets the class that makes it 44 px to
       press (pages/guide-wiki.css, .cell-link; calm counts it so). */
    md.core.ruler.push("cell-links", (state) => {
      /* The guide's pages only: their tables are the ones built this way. */
      if (!/\/guide(-article)?\.md$/.test((state.env && state.env.page && state.env.page.inputPath) || "")) return;
      const t = state.tokens;
      for (let i = 1; i < t.length - 1; i++) {
        if (t[i].type !== "inline" || !/^t[dh]_open$/.test(t[i - 1].type)) continue;
        const kids = (t[i].children || []).filter((c) => !(c.type === "text" && !c.content.trim()) && c.type !== "strong_open" && c.type !== "strong_close");
        if (kids.length < 3 || kids[0].type !== "link_open" || kids[kids.length - 1].type !== "link_close" || kids.slice(1, -1).some((c) => c.type === "link_open" || c.type === "link_close")) continue;
        kids[0].attrJoin("class", "cell-link");
      }
    });
    md.core.ruler.push("heading-ids", (state) => {
      const t = state.tokens;
      for (let i = 0; i < t.length - 1; i++) {
        if (t[i].type !== "heading_open" || !/^h[23]$/.test(t[i].tag) || t[i].attrGet("id")) continue;
        const words = (t[i + 1].children || []).filter((c) => c.type === "text" || c.type === "code_inline").map((c) => c.content).join("");
        const id = words.toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");
        if (id) t[i].attrSet("id", id);
      }
    });
  });
  // A count with thousands separators: "49,906 words", not "49906 words".
  /* /llms.txt, the plain map of the site for AI tools (lib/llms.js). */
  eleventyConfig.addFilter("llmsText", (site, navigation, guideWiki, pageMeta, everything) => llmsText({ site, navigation, guideWiki, pageMeta, everything }));
  // The public-domain year in words kept as plain data (pageMeta.json):
  // {pd.lastYear} and {pd.before} (src/assets/js/engine/public-domain.js).
  eleventyConfig.addFilter("pdFill", pdFill);
  eleventyConfig.addFilter("num", (n) => (Number(n) || 0).toLocaleString("en-US"));
  /* The lessons page's course, for the script that writes its next
     lesson before the page is drawn (src/lessons.njk): each stage's key
     and name, and its lessons' ids and names, in course order. */
  eleventyConfig.addFilter("lessonPath", (groups) => JSON.stringify((groups || []).map((g) => [g.key, g.label, g.rows.map((r) => [r.id, r.name])])).replace(/</g, "\\u003c"));
  /* How long a text takes to read and to type (util/time-text.js), as
     the HTML says it: at DEFAULT_WPM, the speed in a span the first
     paint puts into the person's unit (base.njk), and util/time-fill.js
     writes the person's own over it. */
  const SPEED_HTML = `<span data-speed-wpm="${DEFAULT_WPM}">${DEFAULT_WPM} wpm</span>`;
  /* Each half of the line kept whole where it fits (.time-est__part), so
     the line breaks at its dot or not at all, the same in every font: a
     font arriving late cannot move "40 wpm" to another line (check-covers,
     a layout shift on a phone). util/time-fill.js writes the same. */
  const timeParts = (t) => t.split(" · ").map((x) => `<span class="time-est__part">${x}</span>`).join(" · ");
  eleventyConfig.addFilter("timeLine", (chars, words) => timeParts(timeLine({ chars: Number(chars) || 0, words: Number(words) || 0, wpm: DEFAULT_WPM, speed: SPEED_HTML })));
  eleventyConfig.addFilter("scopedTime", (label, chars, words) => scopedLine({ label, chars: Number(chars) || 0, words: Number(words) || 0, wpm: DEFAULT_WPM }));
  eleventyConfig.addFilter("typeTime", (chars) => typeTime(Number(chars) || 0, DEFAULT_WPM));
  /* A list row's time, short, with its sentence in a tooltip (partials/time.njk, type()). */
  eleventyConfig.addFilter("typeRow", (chars) => typeRowHtml(Number(chars) || 0));
  /* The cells of the book details' time table (partials/book-reader.njk). */
  eleventyConfig.addFilter("readCell", (words) => readCell(Number(words) || 0));
  eleventyConfig.addFilter("typeCell", (chars) => typeCell(Number(chars) || 0, DEFAULT_WPM));
  eleventyConfig.addFilter("countWords", (text) => countWords(Array.isArray(text) ? text.join(" ") : text));
  eleventyConfig.addGlobalData("timeDefaultWpm", DEFAULT_WPM);
  /* A sound a tongue twister drills, as its list names it (lib/rhyme-list.js). */
  eleventyConfig.addFilter("soundLabel", (k) => soundLabel(String(k || "")));
  /* Speeds in a sentence written in wpm ("Hit 60 wpm at 95%"), each
     marked for the person's unit (util/speed-unit.js): escaped, then
     every "60 wpm" wrapped in <span data-speed-wpm="60">, which the
     inline script in base.njk rewrites before the first
     paint. Use it with | safe. */
  eleventyConfig.addFilter("speeds", (str) => {
    const esc = String(str == null ? "" : str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
    return esc.replace(/(\d+(?:\.\d+)?) wpm\b/g, (m, n) => `<span data-speed-wpm="${n}">${n} wpm</span>`);
  });
  eleventyConfig.addFilter("formatDuration", (sec) => {
    const s = Number(sec) || 0;
    if (s < 60) return `${s} s`;
    const m = Math.floor(s / 60);
    const r = s % 60;
    return r ? `${m} min ${r} s` : `${m} min`;
  });
  eleventyConfig.addFilter("wordlistSize", (id, lists) => {
    if (!lists || !id) return 0;
    return lists[id]?.size || 0;
  });
  eleventyConfig.addFilter("startsWith", (str, prefix) =>
    Boolean(str && String(str).startsWith(prefix))
  );

  /* A book page's own copy of its book (src/library-detail.njk; the
     owner's decision of 31 October 2026, plans/app.md 35). The page
     used to hold the whole book, up to 3.4 MB of HTML. It now holds
     every chapter's title and paragraph count, which is all the
     chapter list, the progress figure and Continue typing need, and
     the text of the first chapter's opening pages: whole pages, up to
     BOOK_FIRST_CHARS of text, so the first chapter
     is there for search engines and a reader can page through it
     without waiting. That is the whole first chapter for most books
     (the median is 12 KB). The rest comes from /data/books/<slug>/, the
     outline and parts the practice page fetches, the first time a
     reader goes past what the page holds.
     Paragraph ids are not carried: every book's are p0, p1, p2 ... in
     order, which check-book-reader asserts. Written as JSON with "<"
     escaped, so no text can close the script it sits in. */
  /* The year a book page shows. A book's own "year" is often the date
     Project Gutenberg released the e-text ("September 1, 1994" for
     Verne), so the curated publication year in _data/bookMeta.js comes
     first, as on /library/; then a plain year or era ("1886",
     "19 BCE"); a release date alone shows no year at all. */
  eleventyConfig.addFilter("bookYear", (book, meta) => {
    if (meta && meta.pubYear) return meta.pubYear > 0 ? String(meta.pubYear) : `${-meta.pubYear} BC`;
    const y = String((book && book.year) || "").trim();
    return /^(c\. )?\d{1,4}( B?CE)?$/.test(y) ? y : "";
  });

  /* The welcome's book room: one book by its slug, which must be there, and
     a paragraph as lines to type. */
  eleventyConfig.addFilter("bookOf", (books, slug) => {
    const b = books.find((x) => x.slug === slug);
    if (!b) throw new Error(`No book "${slug}" in the library`);
    return b;
  });
  eleventyConfig.addFilter("openingLines", openingLines);
  /* And the picture story of its last two rooms. */
  eleventyConfig.addFilter("pictureStoryOf", (stories, id) => {
    const s = stories.find((x) => x.id === id);
    if (!s) throw new Error(`No picture story "${id}"`);
    return s;
  });

  /* The cover picture of a book, story or parable (lib/covers.js), or
     null when it has none; partials/cover.njk draws it. */
  const COVERS = loadCovers();
  eleventyConfig.addFilter("cover", (item) => coverOf(item, COVERS));
  /* A shelf's cover, small (scripts/shelf-covers.mjs): the copy in
     assets/img/shelf/ when there is one, else the cover as it was given. */
  const SHELF_COVERS = new Set(fs.existsSync("src/assets/img/shelf") ? fs.readdirSync("src/assets/img/shelf") : []);
  eleventyConfig.addFilter("shelfCover", (url) => {
    const name = String(url || "").split("/").pop();
    return SHELF_COVERS.has(name) ? `/assets/img/shelf/${name}` : url;
  });
  /* Every picture a list's thumbnail can open larger
     (util/picture-viewer.js; src/covers-data.njk): by "book:<slug>",
     "story:<slug>" or "parable:<id>", [address, width, height, alt,
     the picture's title, artist, year, rights], the rights, in plain
     words, as a number in `licenses`, since the fables' pictures share
     two. The viewer sets the title, artist and year as one line of
     credit, and the rights behind its i button. */
  eleventyConfig.addFilter("coverViewData", (books, stories, parables) => {
    const images = [], at = new Map(), licenses = [], lic = new Map(), items = {};
    const add = (kind, list, idOf) => {
      for (const it of list || []) {
        const cv = coverOf(it, COVERS);
        if (!cv) continue;
        if (!at.has(cv.key)) {
          if (!lic.has(cv.license)) { lic.set(cv.license, licenses.length); licenses.push(cv.license); }
          at.set(cv.key, images.length);
          images.push([cv.avif, cv.width, cv.height, cv.alt, (cv.picture && cv.picture.title) || cv.work || "", (cv.picture && cv.picture.artist) || "", (cv.picture && cv.picture.year) || "", lic.get(cv.license)]);
        }
        items[`${kind}:${idOf(it)}`] = at.get(cv.key);
      }
    };
    add("book", books, (b) => b.slug);
    add("story", stories, (b) => b.slug);
    add("parable", parables, (p) => p.id);
    return JSON.stringify({ images, licenses, items });
  });

  /* The book's outline and opening pages come ready from
     src/_data/books.js (chapters with their page starts, and `first`, the
     first chapter's opening pages): pages are cut by length
     (engine/book-structure.js pageStarts). */
  eleventyConfig.addFilter("bookFirstPage", (book) => {
    const c = book.chapters[0];
    const end = c && c.pages.length > 1 ? c.pages[1] : book.first.length;
    return book.first.slice(0, end).map((text) => ({ text }));
  });
  /* Each speech's words, once each, folded to lower case and plain
     letters, for the search on /speeches/ (src/speeches-words.njk). */
  eleventyConfig.addFilter("speechWords", (speeches) => Object.fromEntries((speeches || []).map((s) => {
    const text = s.chapters.flatMap((c) => c.paragraphs.map((p) => p.text)).join(" ");
    const words = new Set((text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().match(/[a-z0-9]+/g) || []).filter((w) => w.length > 2));
    return [s.slug, [...words].join(" ")];
  })));
  /* The characters and words of the first page (bookFirstPage), for its
     reading and typing times (partials/book-reader.njk). */
  eleventyConfig.addFilter("textSize", (paras) => {
    const list = (paras || []).map((p) => (typeof p === "string" ? p : p.text || ""));
    return { chars: list.reduce((n, t) => n + t.length, 0), words: list.reduce((n, t) => n + countWords(t), 0) };
  });
  /* Each book's similar books as positions in the list of books
     (src/library-similar-data.njk). */
  eleventyConfig.addFilter("similarIndex", (books) => {
    const at = new Map((books || []).map((b, i) => [b.slug, i]));
    return JSON.stringify((books || []).map((b) => (b.similar || []).map((o) => at.get(o.slug)).filter((i) => i != null)));
  });
  eleventyConfig.addFilter("bookFirstPageCount", (book) => (book.chapters[0] ? book.chapters[0].pages.length : 1));
  let shellGeneric = null;
  eleventyConfig.addFilter("bookShellJson", (book) => JSON.stringify({
    slug: book.slug,
    title: book.title,
    /* The author and the title where it stands alone, so the book's
       page can name it for the typing test's way back (tt:book-first). */
    author: book.author || "",
    alone: titleAlone(book.title, book.author, shellGeneric || (shellGeneric = libraryGenericTitles())),
    /* Each chapter as [title, n, pages, c, w], without its five key
       names: 929 chapters (poetry-bierce) carried 28 KB of them. The page
       makes the objects again (partials/book-reader.njk). */
    chapters: book.chapters.map((c) => [c.title, c.n, c.pages, c.c || 0, c.w || 0]),
    first: book.first,
  }).replace(/</g, "\\u003c"));

  // Strip an array of any item equal to `val`. Drop-in for jinja2 reject.
  eleventyConfig.addFilter("without", (arr, val) =>
    Array.isArray(arr) ? arr.filter((x) => x !== val) : arr
  );

  // JSON-encode a value -- safe for embedding inside a JSON-LD <script>.
  // Escapes quotes, backslashes, control chars, and the </script> trap.
  eleventyConfig.addFilter("jsonString", (val) =>
    String(val ?? "")
      .replace(/\\/g, "\\\\")
      .replace(/"/g, '\\"')
      .replace(/\n/g, "\\n")
      .replace(/\r/g, "\\r")
      .replace(/\t/g, "\\t")
      .replace(/<\/script/gi, "<\\/script")
  );

  /* The site's own icons (lib/icon-family.js; plans/icons.md): a sign by
     its name, or a place by the name its data gives it. Decorative always:
     hidden from screen readers and never focusable, because the control
     around an icon carries the words. A missing icon fails the build
     rather than leaving an empty space. `size` is the drawing, 20 px
     unless a place is drawn larger; `on` is its filled form, for the page
     a person is on. */
  /* The mascot (release 38, A8; lib/og/picture.js): the whole mark with
     the face its place calls for, drawn at build time where a page would
     be empty. Still, and hidden from screen readers: the words beside it
     say what the page says. A face that is not one of the ten fails the
     build. */
  eleventyConfig.addShortcode("mascot", (face, size = 112) => {
    if (!FACES.some((f) => f.id === face)) throw new Error(`mascot: there is no face named "${face}" (lib/og/picture.js FACES)`);
    return `<span class="mascot" data-mascot="${face}">${mascotSvg(face, { size })}</span>`;
  });
  eleventyConfig.addShortcode("menuIconsAddress", () => menuIconsAddress());
  eleventyConfig.addShortcode("tabIcon", (name, on) => tabIcon(name, !!on));
  eleventyConfig.addShortcode("menuIcon", (name, on) => menuIcon(name, on === "both" ? on : !!on));
  eleventyConfig.addShortcode("inlineSvg", (name, size, on) => iconMarkup(name, { size: size || 20, on: on === "both" ? on : !!on }));
  /* The guide's pictures, tabs, bar charts and flow charts
     (scripts/lib/guide/shortcodes.mjs; plans/guide-wiki.md). */
  registerGuideMedia(eleventyConfig);
  /* A guide part as an article's body: its first heading off, the others
     moved up, and its links to other places in the guide pointed at the
     pages those places now also are (scripts/lib/guide/article.mjs). */
  eleventyConfig.addFilter("guideArticleBody", (raw, article, idMap, chevron) => guideArticleBody(raw, article, idMap, chevron));
  eleventyConfig.addFilter("guideArticleList", (list) => list.map((x) => ({ url: x.url, title: x.title, topic: x.topic.title, ...(x.summary ? { summary: x.summary } : {}), ...(x.asks.length ? { asks: x.asks } : {}) })));
  /* The address in the guide of an id the guide's headings have (or had:
     an old id follows its alias). A link written with this fails the
     build with accounts when the id is nowhere, so it cannot go stale. In
     the build without them the guide has no part about accounts, and a
     template that is not written in that build (a bracket, a duel) is
     still read: an id the guide lacks there leads to the guide's front
     page. */
  const guideAddress = (id) => {
    const to = guideWikiData.hrefOf(String(id));
    if (to) return to;
    if (process.env.GT_ACCOUNTS !== "1") return "/guide/";
    throw new Error(`guideHref: "${id}" is no heading of the guide`);
  };
  eleventyConfig.addFilter("guideHref", guideAddress);
  /* An information sheet a page writes itself, around words of its own
     (the You pages' terms, a word list's About), in the markup of the
     sheets the build gives every other information button
     (scripts/lib/guide-sheets.mjs, sheet()):

       {% infoSheet "account-help", "About accounts", "accounts-leaderboards-and-public-profiles" %}
         <dl class="you-help"> ... </dl>
       {% endinfoSheet %}

     The button that opens it is a link to the same section of the guide
     with data-opens="account-help". */
  eleventyConfig.addPairedShortcode("infoSheet", (body, id, title, guide) => {
    if (!id || !title || !guide) throw new Error(`infoSheet: give it an id, a title and a section of the guide (got ${JSON.stringify([id, title, guide])})`);
    return guideSheet({ id, guide, href: guideAddress(guide), title: String(title).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c])), body: body.trim(), chevron: iconMarkup("chevron-right") });
  });
  /* The same drawing as a <symbol>, for a template that shows one icon
     many times (the theme grid's star, once per theme): the path is
     written once and each copy is a short <use href="#id">. The fill
     comes from CSS (.icon-use), which reaches into the copy. */
  eleventyConfig.addShortcode("svgSymbol", (name, id) => {
    const [, path20] = /<path d="([^"]+)"/.exec(iconMarkup(name));
    return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><symbol id="${id}" viewBox="0 0 20 20"><path d="${path20}"/></symbol></svg>`;
  });

  // Pre-create every paginated /library/<slug>/ output directory
  // up-front. Eleventy v3 on Windows + OneDrive intermittently
  // fails the parallel writeFileSync calls for ~290 paginated
  // library pages with ENOENT -- the recursive mkdir races with
  // OneDrive's folder-lock during sync. Sequential mkdirSync here
  // guarantees the dirs exist by the time the templates write.
  eleventyConfig.on("eleventy.before", () => {
    try {
      const booksDir = path.resolve("src/data/books");
      if (!fs.existsSync(booksDir)) return;
      const outBase = path.resolve("_site/library");
      fs.mkdirSync(outBase, { recursive: true });
      for (const f of fs.readdirSync(booksDir)) {
        if (!f.endsWith(".json")) continue;
        // Read the actual slug from the JSON -- some files have slugs
        // that differ from their filename. Without this the dev-mode
        // ENOENT race fires for any mismatched book.
        let slug = f.replace(/\.json$/, "");
        // A draft has no page, so no directory waits for one.
        if (DRAFT_SLUGS.has(slug)) continue;
        try {
          const parsed = JSON.parse(fs.readFileSync(path.join(booksDir, f), "utf8"));
          if (parsed && typeof parsed.slug === "string" && parsed.slug) slug = parsed.slug;
        } catch {}
        try { fs.mkdirSync(path.join(outBase, slug), { recursive: true }); } catch {}
        // Belt + suspenders: also pre-create using the filename slug
        // in case the JSON slug field is stale. Either path the
        // pagination uses now has a real directory waiting.
        const fileSlug = f.replace(/\.json$/, "");
        if (fileSlug !== slug && !DRAFT_SLUGS.has(fileSlug)) {
          try { fs.mkdirSync(path.join(outBase, fileSlug), { recursive: true }); } catch {}
        }
      }
    } catch (e) {
      console.warn("[prebuild] library mkdir failed:", e.message);
    }
  });

  // kbd paired shortcode
  eleventyConfig.addPairedShortcode("kbd", (content) => `<kbd>${content}</kbd>`);
  /* A lesson's own data file (src/lesson-item-data.njk): the record as
     /data/lessons.json has it, and its number in the course. */
  eleventyConfig.addFilter("lessonRecord", (lesson, order) => {
    const i = Array.isArray(order) ? order.indexOf(Number(lesson.id)) : -1;
    return Object.assign({}, lesson, { n: i >= 0 ? i + 1 : null });
  });
  /* An inline script, minified at build: {% minscript %}...{% endminscript %}
     around the body of a <script>. The typing test's inline scripts
     (partials/practice/typing-shell.njk) are in every load of "/" and
     "/practice/", and carry the comments that explain them; the page
     needs neither the comments nor the spaces. Syntax is left as it is
     (no target), and a script esbuild cannot read ships as written.
     Most are the same on every page, so each is minified once a build
     and remembered: some 29,000 calls were 50 seconds of one. */
  const minscripts = new Map();
  eleventyConfig.on("eleventy.before", () => minscripts.clear());
  eleventyConfig.addPairedShortcode("minscript", (content) => {
    const known = minscripts.get(content);
    if (known !== undefined) return known;
    let out = content;
    try {
      out = esbuild.transformSync(content, { loader: "js", minify: true, legalComments: "none" }).code.trim();
    } catch (e) {
      console.warn("[minscript] left as written:", e && e.message ? e.message.split("\n")[0] : e);
    }
    minscripts.set(content, out);
    return out;
  });

  /* The part of the test's engine that the welcome types its line by, as one
     inline script's `var Engine` (lib/welcome-engine.js; src/welcome.njk). */
  let welcomeEngine = null;
  eleventyConfig.on("eleventy.before", () => { welcomeEngine = null; });
  eleventyConfig.addShortcode("welcomeEngine", () => (welcomeEngine ??= esbuild.buildSync({
    entryPoints: ["lib/welcome-engine.js"], bundle: true, minify: true, write: false, format: "iife", globalName: "Engine", legalComments: "none",
  }).outputFiles[0].text.trim()));

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
    templateFormats: ["njk", "md", "html", "css"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
