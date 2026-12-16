# The app plan

Written on 31 October 2026, from the owner's request that day: GuerillaType should be and feel like an app, on a desktop and on a phone. The request had six parts, and this plan takes them in turn. It sits on top of the [minimal UI plan](minimal-ui.md), whose 38 decisions of 17 October still stand; where this plan departs from one, it says which and why. Navigation has a plan of its own, [navigation.md](navigation.md).

## What "feels like an app" means here

Each of these can be checked, and the phases below name the gate that checks it.

- **It opens on the thing you came for.** The home page is the typing test (decision 13), on a desktop, on a phone, and when launched from the home screen.
- **It installs well.** The full mark as its icon on every platform, a standalone window, a launch screen in the site's colors, shortcuts to the common tests, and it works offline once visited.
- **Nothing jumps.** No layout shift while a page loads, while fonts arrive, or while a test starts, runs and ends (Lighthouse CLS under 0.05 on every page type).
- **It is fast on a mid-range phone.** Lighthouse 95 or more for performance, accessibility, best practices and search, on every page type, at phone and desktop settings.
- **It is built for the hand that holds it.** Every control at least 44 by 44 CSS pixels on touch screens, nothing that works only on hover, sheets that rise from the bottom on phones, and the phone's safe areas respected in standalone mode.
- **It moves quietly.** Fades and slides of about 150 ms for menus, sheets and focus mode (decision 32), none of it when the system asks for less motion.

## 1 and 2. Menus and the bottom bar

The audit and the plan are in [navigation.md](navigation.md), written by an agent from the live site and the code, starting from decisions 1 to 12, 21, 25, 26, 37 and 38. It answers whether phones should get a bottom navigation bar, and if so, which tabs and how the bar behaves on the practice page.

## 3. The icons (done on 31 October)

The owner's decision: the full mark (the gorilla carrying the keyboard that makes the G), black and white, not red, and not the face alone. This also settles decision 1 of the design system plan, as decision 33 began to.

- `scripts/gen-favicons.mjs` draws every icon from one clean mask of the mark, cut from `src/assets/img/Guerilla Type Favicon.png` without the watermark in its corner.
- Browser tabs: 16, 32 and 48 pixel PNGs and a `/favicon.ico`, black on a white tile with rounded corners, so the mark shows on dark tab bars too. There was no `/favicon.ico` before, and browsers that ask for it got a 404.
- iOS home screen: a 180 pixel full white square (iOS rounds it).
- Installed app: 192 and 512 pixel icons for purpose "any" (rounded tile) and, separately, for purpose "maskable" (the mark inside the safe circle Android crops to). The manifest used to mark one face crop as both, which is discouraged.
- The 42 old variants (face, red, light, the serif G) that nothing referenced are removed; the header logo files stay.

## 4. The home page, the mode bar, and one page for getting in touch

### 4a. The home page

Decision 13 stands: `/` is the typing test, and `/practice/` shows the same test. What this plan adds is what makes that test feel like an app's first screen.

- **Ready at once.** The text and the cursor are on screen in the first paint, with no "Loading" and no blur. On a phone, one tap anywhere on the text opens the keyboard and starts the test; the "Tap here to start typing" bubble goes.
- **The mode is visible.** The mode bar (4b) sits directly above the text, so a newcomer sees what kind of test this is and how long it lasts before typing.
- **Nothing else asks for attention.** Decision 14 stands: no newcomer line. Lessons and the library are one click away in the navigation.
- **After a run, the results replace the text in place** (6a), and Enter or Tab then Enter starts the next one, so the home page is a loop of test, result, test.

### 4b. The mode bar

Decisions 15 to 20 stand. In detail:

- **One line above the text**, in this order: mode (time, words, quote, zen, adaptive), then the lengths for that mode (15, 30, 60, 120 seconds; 10, 25, 50, 100 words; short, medium, long, any for quotes), then punctuation and numbers, then the word list ("English 1k"). Each group is a set of radio buttons to a screen reader.
- **Quiet until wanted**: low-contrast text that brightens on hover or focus; the current choice in the accent.
- **Gone while typing** (focus mode, decision 18), back when the run ends or the mouse moves.
- **The address follows the choice**, so a setup can be bookmarked or shared (`/?mode=time&duration=60`), and the last choice is remembered for the next visit.
- **On phones**, one button ("Time · 30 s") opens a bottom sheet with the same groups as large rows; the sheet closes on a choice, on a swipe down and on the system back gesture.
- **Keyboard**: the bar is reachable with Tab before the text, and arrow keys move within a group.
- **Gate**: every mode and length is reachable in one click from the practice page, and the bar fits a 320 pixel screen.

**Built on 31 October** (task/home-mode-bar), as 4a, 4b and decisions 13 to 19 say:

- `/` and `/practice/` render one partial (`partials/practice/typing-shell.njk`) and boot one script (`practice-boot.js`); the home page keeps its title, description and JSON-LD, and its heading is for a screen reader. The old hero, the 15-second sprint (`home-boot.js`) and their styles are gone.
- An inline script draws the first test's words (English 1k, the default list, embedded at build time by `src/_data/practiceShell.js`) and the cursor before any module loads, and practice-boot.js types against those very words; keys pressed before it is ready are kept and typed into the test. A test that cannot be drawn so early (a quote, another list, punctuation) waits for the script in a box of the same height. No "Loading", no blur; on a phone no bubble, and a tap on the text opens the keyboard even before the script.
- The first test is 30 seconds, timed; after a choice in the bar, `tt:first-test` in localStorage remembers it (written only once there is something to keep, so a visit still stores nothing).
- The bar: mode, the lengths for that mode with a custom value (5 to 3,600 seconds, 1 to 1,000 words), punctuation and numbers, the word list; then restart, the on-screen keyboard (decision 39) and More (pause, end test, auto-advance, full screen, typing settings, how it works, feedback). Below 1024 px the mode bar folds into one button that opens a bottom sheet. Gone while a run is going, back on a mouse move, on focus, and when the run ends; on a phone the line above the text holds the timer and an end button.
- Live speed and accuracy are off unless turned on in Settings (decision 15). Speed counts as chosen only with its stamp in `settingsAt` (`liveSpeedOn` in profiles.js), since every profile stored the old default as on.
- A timed test streams words as the cursor nears the end, so 120 seconds or an hour never runs out of text.
- The results card takes the text's place, and the bar stays in view with it where the card's first screen still fits.
- The module chain is preloaded once the first frame is drawn (base.njk). Local production-like Lighthouse at phone and desktop settings: home 99 and 99, practice 99 and 98.
- `check-mode-bar` holds it. Left for later then, and built on 1 November (below, "The practice page's variants"): tape as a display option of time, words and zen (decision 16), and a lesson or quote that painted its text after the script and shifted when its header arrived.

### 4c. One page for contact, contribute and feedback

Today there are eleven ways in: the contact page, nine contribute forms (book, drill, game, idiom, parable, poem, quote, testimonial, thank-you note), and the feedback window on the practice page. All of them send to Web3Forms, which forwards to the owner's inbox. They become one page, `/contact/`, with a form that asks first what the person wants and then shows only what that needs.

**The first question: "What would you like to do?"**

| Choice | What follows |
|---|---|
| Report a problem | What happened, what you expected, the page (filled in from where they came, editable), and the browser (offered, not sent unless kept) |
| Suggest an idea | The idea and why it would help |
| Give feedback on a test | The test they just took (filled in when they come from the practice page), and the feedback |
| Suggest something to type | Then: a quote, a poem, an idiom, a parable, a book or a drill, each with the fields its old form had (author and source for a quote; title, author and a link to a public-domain copy for a book; and so on) |
| Suggest a game | The idea, and how typing would drive it |
| Leave a review | The review, and a separate box for permission to show it on the site with a first name only; unticked by default, because nothing is public by default |
| Say thank you | The note, and the same permission box for the thanks wall |
| Ask a question | The question, with links to the three FAQ answers most like it as they type |
| Something else | A plain message |

Every choice ends with an optional email address ("only if you want a reply") and one Send button. The answer appears on the same page; there is no separate thanks page.

- **One address per choice**, `/contact/?about=quote`, so a link can open the form at the right place. The old addresses (`/contribute/quote/` and the rest) redirect there, so no link breaks.
- **The practice page's Feedback item** opens `/contact/?about=test` with the test filled in, in a sheet on phones and a dialog on desktops.
- **Without JavaScript** the page shows the plain message form, which still sends.
- **Spam**: the honeypot the forms use today, and Web3Forms' own filtering. No captcha.
- **Gate**: each choice shows its fields and only those; each old address redirects to its choice; the payload sent to Web3Forms carries the right subject and fields (checked against a stand-in, never the real service); and the review and thanks boxes are unticked by default.

## 5. Lighthouse: 95 or more everywhere

**The baseline**, measured on 31 October against the live site, at Lighthouse's phone and desktop settings, on all 43 top-level pages and one page of every item and game template (58 pages, 116 runs):

| Pages below 95 | Phone | Desktop |
|---|---|---|
| Performance | 45 of 58 (lowest 60, stats) | 8 of 58 (lowest 76) |
| Accessibility | 3 | 4 |
| Best practices | 4 | 4 |
| Search | 58 (robots.txt; the replay page 61, noindex on purpose) | 58 |

**What costs the points, so far:**

- **Search, 92 on every page**: Cloudflare's managed robots.txt puts its AI "Content-Signal" lines in front of the site's own file, and Lighthouse rejects them as unknown directives. Turning that Cloudflare setting off, and saying the same thing in standard rules in the site's own `robots.txt` (a `Disallow` for each AI training crawler by name), keeps the intent and passes. The owner's call.
- **Phone performance, 73 to 96**: the first paint waits for two render-blocking files. The site's stylesheet is 321 KB (57 KB compressed) and holds every page's styles, of which a page like the FAQ uses about 4 KB; and the font stylesheet comes from fonts.bunny.net, a second server to connect to before any text can draw.
- **Best practices, 89 on the home page**: the typing box blocks pasting, which Lighthouse flags. The test can ignore pasted text instead of blocking the paste, which keeps the rule against pasting a test and passes.
- **Smaller**: a 36 KB header logo shown at about 40 pixels; headings that skip a level on a few pages; one contrast failure; the page for your texts shifting as its sample text arrives (CLS 0.19 on a phone); JavaScript served unminified; tooltips fetched from esm.sh.

**The fixes, in order of what they are worth:**

1. Serve the fonts from this site: EB Garamond, Inter and JetBrains Mono, all under the SIL Open Font License, as WOFF2 files with `font-display: swap`, the two that the first paint needs preloaded. One server fewer, and nothing about a visit reaches a third party for fonts. The privacy page and THIRD-PARTY-NOTICES.md change with it, and so does `check-look`'s late-font check.
2. Split the stylesheet: a small core that every page needs (tokens, base, header, footer, type, the shared components), and each template's own styles in a file of its own, loaded only by that template.
3. A header logo at the size it is shown, in WebP with a PNG fallback.
4. Minify the JavaScript in the build, after the import versions are stamped.
5. The tooltip library served from this site, and loaded only on pages that have tooltips.
6. The accessibility and layout-shift faults, page by page.

**Done on 31 October** (fixes 1, 3 and 6, and more): the fonts served from this site in a stylesheet added after the first frame, with size-matched fallbacks per platform; the 4.5 KB logo; every accessibility and best-practice fault above; the install offer moved to after a finished run (on arrival it was the largest thing a phone painted); a lesson's data fetched as the page loads; and short pages' footers kept below the fold. Twelve page types measured at phone settings on a local build served like production: 9 at 95 or more (home 99, FAQ 98, quotes 98, search 100, a blog post 98, a poem 98, practice 95, a game 98, your texts 98), against 2 in the baseline; accessibility, best practices and search 100 on all twelve (search depends on decision 2 on the live site).

**Left, and why:**

- **A lesson, challenge or drill on the practice page (72 for the first lesson).** Its text and heading are drawn by a script several modules deep, after its data; the largest paint comes at about six seconds. The fix is to load that module graph up front (`modulepreload`, generated from the imports at build time) and to give each lesson its own small data file instead of one 148 KB file. The menu script also fetches that whole file on every page for its "Continue learning" box, which navigation.md removes.
- **Stats (86).** About half a second of main-thread work drawing charts for a profile that may have no runs. Charts should be drawn when scrolled into view, and not at all for an empty profile.
- **Text that wraps differently in the fallback (drills, 91).** Matched fallbacks bring the two fonts within about 1% of each other, but a paragraph whose length sits on a line break still gains or loses a line when the font arrives. The redesign's type system (decision 28: the sans for the interface and headings, the serif only for long reading) needs one or two font files on most pages; those can be ready for the first paint, which ends the swap.
- **The stylesheet (fix 2).** Still one 321 KB file (46 KB compressed) that holds every page's styles and blocks the first paint for about 0.6 seconds on a phone. Splitting it is best done with the redesign, which rewrites most of it.

**Keeping it there.** A new gate, `check-lighthouse`, runs Lighthouse against a local build served with production's headers, on one page of every template, at both settings, and fails below 95. The live site is measured again after each release.

### Found on 31 October, after the speed work

- With D3, Tippy, fflate and PDF.js served from the site, robots.txt of the site's own and book chapters on demand, a local run scored: stats 84 phone and 100 desktop; book pages 97 to 99 phone; contact, guide and your texts 99 to 100 phone; SEO 100 everywhere.
- Your texts on desktop measured CLS 0.27 and the library 0.69, for two reasons, both fixed the same day. First, this machine has Inter and JetBrains Mono installed, so the first paint used the installed copies and fonts.css then declared the site's own faces under the same names; the self-hosted faces are now named "Inter GT", "EB Garamond GT" and "JetBrains Mono GT" (fonts-site.css, the stacks in tokens.css and print.css, and a cssFamily for the default typing font). Second, for every visitor, bold text drew in the stand-in's synthetic bold and headings set in ch were narrower until Inter arrived (a ch is the stand-in's zero): Inter now has a size-matched stand-in for each weight, and the widths above the fold are in em. Fourteen pages at phone and desktop sizes now shift less than 0.01.
- The stats page held a phone's main thread for about 370 ms: every tooltip on the page was built at load (and the page rescanned on every chart change), the footer greeting loaded the tooltip library at once, and the contribution chart built a date formatter for each of its 365 cells. Tooltips are now built on first hover, focus or touch, the library loads when the page is idle, and the charts share one formatter: about 90 ms, and the page scores 98 on a phone.

### After the home page and sharing (1 November)

Measured on a production-like local server at Lighthouse's phone settings, after the minifier (scripts/minify-js.mjs, fix 4) and the practice page's early back link and headings: the home page 100, the plain practice page 99, a drill 100; every other page type checked in the sweep 95 to 100. Desktop is 97 to 100 for every variant. Still under 95 on a phone:

- **A lesson (83), a challenge (86), the daily quote (84), a book page (68 to 73).** Layout shift is gone from all of them (it was 0.13 to 0.7). What is left is the largest paint at 4.2 to 5.7 seconds: the text is made by practice-boot.js after its 72 modules have loaded and run. Starting the module requests before the first frame moved the paint by about 0.1 second and cost the first paint 0.3 to 1 second, so it was not kept. The remaining fixes are architectural: bundling the module graph with shared chunks (so no module loads twice), drawing a lesson's or quote's text in the inline script from data put in the page, and, for a book page, a smaller file than the whole book (a book page's script parses up to 3.7 MB of JSON, 0.4 seconds of main thread on a phone).

### The practice page's variants (1 November, task/practice-refine)

The owner's request of 1 November: fewer parts on the practice modes, no shifting on "/" and "/practice/" in any variant or state, tape as a display option, and 95 on a phone for every variant.

- **Fewer parts.** A lesson, challenge, book page, poem, parable or text of your own has one title line above its text (`renderHead`; cut short with an ellipsis, never wrapped) and one quiet caption under it (`renderCaption`): a lesson's keys and the pass rule, a challenge's goal (its blurb only when it has rules of its own), the book, its author and the page, a quote's or poem's author and source, an idiom's meaning, a text's segment. The old headers had up to five lines (an eyebrow, the number in the course, the title, the keys, the pass rule). A quote, a drill and an idiom have no title. The way back is the first thing in the test bar ("Back to lessons", "Back to Pride and Prejudice"), and a test chosen in the mode bar or the menu has none. The search shortcut left the key hints, which step aside beside a long text and under the on-screen keyboard.
- **No shifting.** Nothing above the text changes height after the first paint: the title is one line, left-aligned, so filling it moves no letter; the caption is under the text. The restart prompt floats over the line above the text, foot on its foot, so on a phone it grows upward (it pushed the text down by its own height); the last-run strip of auto-advance floats in the same line; the line is 44 px from the start on a touch screen, where the end button made it 4 px taller at the first key; a lesson's drill keeps the three-line window (a lesson whose drawn words passed 200 characters used to switch to a full-height box as they arrived; now only a lesson with a set text shows whole); the font notice moved under the text; and the on-screen keyboard keeps its room from the first paint when it was left on (`k` in tt:first-test). `check-practice-shift` holds it: every variant loads with less than 0.01 of layout shift on a throttled phone and a computer (measured: 0.0000 to 0.0011, against up to 0.18 for a text of your own and 0.08 for a lesson before), and the first keys, the restart prompt, pause, the keyboard, the results card and the phone sheet move nothing.
- **Tape** (decision 16) is a way of showing a timed test, a word test or zen: More, then Tape, or Display in the phone sheet; remembered in `preferences.tapeDisplay`, mirrored in tt:first-test (`t`) so the first paint draws it; runs are recorded as time, words or zen. An old `?mode=tape` or `?mode=tape-zen` link opens a timed test or zen on tape. `check-mode-bar`, section L.
- **Speed on a phone.** The early script in typing-shell.njk now draws, before the modules load, a quote (today's, by its id, or of a chosen length, which the page then adopts by id), a book page, a lesson's set text and a poem, parable or idiom by its id, with their titles and captions, and the titles and captions of a lesson or challenge whose words are drawn at random; practice-boot.js types the very text drawn, keys pressed early included. Their data is fetched from the head, before the stylesheet (partials/practice/early-data.njk). A lesson reads its own file (/data/lessons/<id>.json, half a kilobyte, against 44 KB compressed for the list), and a book page the book's outline and one part of it (scripts/lib/book-parts.mjs: about 2,700 parts of up to 64 KB of text; Pride and Prejudice's first chapter is a 17 KB part where the book was 203 KB). What only the end of a run needs (the recorder and achievements, the run detail, XP, tags, sharing, the replay store, the custom-text store) loads after the text is drawn, so the modules before the text fell from 65 to 49, each still its own module at its own address. The module preloads wait for the small data file, a second at most. The inline scripts are minified at build (`{% minscript %}`).
- **Measured** with `check-lighthouse` on a production-like local server (a page below 95 runs twice and the better run counts), at phone settings: a lesson 98 (was 84), a lesson with a set text 99 (99), a challenge 99 (86), a drill 99 (99), today's quote 97 (86), a book page 100 (78), your texts 99 (100; a fresh browser has none, so the page shows a sentence), words and zen 99 (99), adaptive 100 (100), the home page 99 (96) and the plain practice page 99 (97). Desktop 100 for all twelve. Accessibility, best practices and search 100 everywhere. Single runs move by up to eight points on a busy machine: a page's largest paint (its title or caption) comes a frame or two after the first paint, and whether the module requests have started by then decides how Lighthouse's simulation counts them.

## 6. The results screen, and sharing a run

### 6a. The results card

Decision 22 stands for the layout: speed large, accuracy and time beside it, the per-second chart below, and the rest behind a disclosure. Today's card is about 3,400 pixels tall on a desktop and 5,000 on a phone, because it lists every achievement (30 on a first run) and a chip for every word, and its eight buttons sit at the very bottom.

- **The first screen of the card, with no scrolling, at 360 by 640 and up**: speed, accuracy, time, the chart, and four actions.
- **Four actions, not three**: Next test (Enter), Repeat, Practice my mistakes, and **Share**. This departs from decision 22, which put Share inside Details. The owner's request of 31 October makes sharing a first-class action: one press.
- **Details**, closed by default and remembered open or closed: characters (correct, wrong, extra, missed), the speed of each word, the keys that slowed you down, tags for the run, and a replay of the run you just typed.
- **New achievements as one line** ("3 new achievements"), opening to the ones earned, not the whole catalog.
- **A personal best is said once**, beside the speed, not in a separate banner.

**Built on 31 October** (task/results-card, on the redesign branch), as decisions 20 to 23 below say. The first screen's third button follows the test: Practice my mistakes after a plain test with a mistake in it, Practice slow words after one with none, Next lesson, drill or challenge in those, and nothing for a book page or a segment of your own text. Every other action the card had (View stats, Send feedback, Leave a review, Practice slow words, Practice weak keys, the chapter list, the segment picker, All lessons, drills or challenges) is in Details, which is remembered in the profile's preferences (`resultDetailsOpen`). Enter on the card presses the first action. The replay in Details is the /r/ player, fed the keystroke log in hand, and is built only when Details is opened. `check-results-card` holds the first screen at 360x640, 390x844 and 1440x900. Share still opens today's sheet; 6b changes it.

### 6b. Sharing a run

What exists: the share sheet builds a link whose part after the "#" carries the whole run, every keystroke and its timing, and the `/r/` page replays it exactly. `check-share-replay` proves that the replay ends with the same correct and wrong characters as the original, from nothing but the link. Nothing is stored on a server; the part after the "#" never reaches one.

What changes:

1. **One press shares the replay.** Share opens the phone's own share sheet (Web Share) with the replay link and the card image; on a desktop it copies the link and says so, with the other choices (image, post to a site) one step further.
2. **The viewer can type the exact same test.** Today the replay page's "try" link opens a new random test in the same mode; for a timed or word test that is not the same words. The link already carries the text, so the page offers "Type this test": the same words, the same mode and length, the same punctuation and numbers.
3. **With the sharer's run as a ghost.** While the viewer types, a second, fainter cursor moves through the text exactly as the sharer's did, key by key and mistake by mistake, from the same keystroke log the replay uses. At the end, the two runs side by side: speed, accuracy and where each one was faster.
4. **A preview worth clicking**: the card image the link unfurls to shows the speed, the accuracy and the opening words of the text in the run's colors (the pre-rendered cards exist; the replay link should use them).
5. **Later, if wanted**: a short video of the replay, made in the browser, for the places that do not unfurl links.

Limits to keep in mind: a long run makes a long link (a 60-second test at 80 wpm is a few kilobytes), which every major browser and messenger accepts, but which looks long when pasted as text. A short link needs the run stored on a server, which only an account could do, and nothing is public by default; that is a decision for when accounts launch.

**Decided on 1 November** (the owner's next round, TODO.md section 1): short links without accounts. Pressing Share on a run of a public text is the person's choice to share it, so the run may be kept in Cloudflare KV, bound to the Pages project as `SHORT_RUNS`, for a year under a random ten-character code: guerillatype.com/s/<code>. No account and no address are stored with it; the browser that made it keeps a deletion token. A run of your own text keeps the long link. Built on `task/short-links`; inert until the owner binds the namespace (the steps are in TODO.md). The social intents keep the numbers-only link, so the keystrokes still reach only the people a link is sent to; giving them the short link too is a one-line change in share.js if wanted.

**Gates**: `check-share-replay` gains the ghost (it moves exactly as the replay does) and "Type this test" (same text, same settings, and a finished run is the viewer's own and never the sharer's); a new check that the card's first screen holds the four actions and the main numbers at 360 by 640.

## Order of work

Decision 35 asks that the new look be released at once, so the site never mixes old and new looks. Work that does not change the look can go out sooner.

1. **Now** (31 October): the icons, and the first round of Lighthouse fixes, which change nothing visible but the icons. `check-lighthouse` from then on.
2. **One page for getting in touch** (4c). It is a form, not a look, and it can follow the current style until the new look arrives.
3. **Sharing** (6b, steps 1 to 4), in today's results card.
4. **The new look in one release**: navigation and the bottom bar (navigation.md), the home page and mode bar (4a, 4b), the results card (6a), and the visual style (decisions 27 to 33), after the owner approves the prototype (decision 34). With it, the rest of section 5: the stylesheet split, the type system's fonts ready for the first paint, the practice page's modules loaded up front, and the stats charts drawn on demand. It is released only when `check-lighthouse` passes on every template, phone and desktop.

## Decisions for the owner

1. **The prototype of 17 October**, https://claude.ai/artifact/KrUfauvj8NUEk3uvYcUsEr: approve it, ask for changes, or build straight from the decisions without it. Recommendation: a quick look at it now, updated with the bottom bar if navigation.md recommends one.
2. **robots.txt**: keep Cloudflare's AI content signals (search stays at 92), or switch the managed file off in Cloudflare and block AI training crawlers by name in the site's own file. Recommendation: the second, which keeps the intent and passes.
3. **Share as a fourth button on the results card**, departing from decision 22. Recommendation: yes.
4. **"Type this test" with the sharer's ghost** on the replay page. Recommendation: yes.
5. **The contact page's choices**, as in the table in 4c. Recommendation: as listed.

## Decisions of 31 October (asked and answered)

The owner answered these in rounds on 31 October. They settle decision 1 above and add to the 38 of 17 October; where one differs from an earlier decision, it says so, and the newer answer wins.

**How we work**

1. **No prototype first** (replaces decision 34 of 17 October). The new look is built on one branch, with screenshots at desktop and phone size at every visible change; the owner steers from them and approves before anything goes live. Decision 35 stands: the new look is released at once.
2. **Snapshots at every visible change**, each with a line on what changed.

**Look**

3. **Flat and quiet**, as decision 27 began: tinted surfaces in place of borders, one small radius (6 to 8 px), sentence case, faint shadows only under menus and dialogs.
4. **Black and white** by default, as the icons are: color only for meaning (mistakes, correct letters). The sixty themes still offer color.
5. **Typefaces** as decision 28: Inter for the interface and headings, JetBrains Mono for typing, EB Garamond only for long reading (books, poems, posts).
6. **Header logo**: the mark and the name on wider screens, the mark alone on phones; no subtitle.
7. **First theme** follows the system (decision 31).
8. **All sixty themes and the builder stay**, in Settings under Look (decision 36).

**Navigation** (plans/navigation.md)

9. **A bottom bar on phones**, five tabs: Practice, Learn, Library, You, Menu.
10. **Desktop sections open a panel on click**, never on hover (decision 38).
11. **The personal section is called You** (decision 7).
12. **Search in the header**, top right, on every screen.

**Home page and mode bar**

13. **The home page is the test and nothing else**, with the footer below (decisions 13 and 14).
14. **The first test is 30 seconds, timed**; after that the last test chosen.
15. **While typing, only the timer or the words left** (decision 19).
16. **Modes**: time, words, quote, zen, adaptive (decision 15); tape is a display option.
17. **The mode bar is quiet until used** and gone while typing.
18. **On phones, one button opens a bottom sheet** (decision 15).
19. **Lengths**: 15, 30, 60, 120 seconds; 10, 25, 50, 100 words; short, medium, long, any quotes; **and a custom value** for seconds or words.

**Results card**

20. **One screen, details below**: speed large, accuracy and time beside it, the speed chart, and the actions, all on the first screen at 360 by 640; characters, word speeds, slow keys, tags and the replay in a Details section that stays open if left open (decision 22).
21. **Four buttons**: Next test, Repeat, Practice my mistakes, Share (departs from decision 22, which put Share inside Details).
22. **New achievements as one line** that opens to the ones earned in that run.
23. **XP and run tags inside Details.**

**Sharing**

24. **Share opens the system share sheet** on phones, with the replay link and the result image; on a desktop it copies the link and offers "More ways to share".
25. **The replay page offers "Type this test"** with the sharer's run as a ghost cursor, and both runs side by side at the end.
26. **The link preview shows the speed, the accuracy, the mode and length, and the opening words**, black and white with the mark.
27. **A short video of the run, in the first release** (the owner chose this over leaving it for later): made in the browser from the replay, a few seconds of typing and then the result, for places that do not show link previews. On 1 November the owner chose how fast it plays: the typing at its real speed for up to 20 seconds, and a longer run sped up just enough to fit in 20 (it had been squeezed into six seconds, so a 60-second test played at ten times).

**One page for getting in touch**

28. **The full list of nine choices**, as in the table in 4c.
29. **All on one page**: the choice at the top, its fields below at once, one Send button.
30. **Email optional**, "only if you want a reply", for every choice.
31. **Messages go to the owner's inbox through Web3Forms**, as now, with a subject line that names the choice.

**Speed, privacy and outside services**

32. **robots.txt: standard rules.** The owner switches off Cloudflare's managed robots.txt in the dashboard; the site's own `robots.txt` blocks the known AI training crawlers by name. Same intent, valid syntax. *Changed December 16, 2026: the owner lifted the block on AI training crawlers; robots.txt now welcomes every crawler, and Cloudflare's managed robots.txt and its AI-bot block are to be switched off in the dashboard.*
33. **Both analytics services stay**, Umami and Cloudflare Web Analytics.
34. **All outside code served from this site**: D3, the tooltip library, the PDF reader and instant.page, with their licences in the notices.
    Done on 31 October (`scripts/vendor-libs.mjs`). instant.page was removed rather than copied: `prefetch.js`, which every page already loads, does the same job, so pages ran two prefetchers.
35. **Book pages hold the details and the chapter list**; a chapter's text loads when it is opened, and the first chapter stays in the page for search engines.

**Behaving like an app on a phone**

36. **The header scrolls away while typing on a phone**, and returns when the run ends (on desktops it fades, decision 18). *Replaced on 1 November 2026, at the owner's request: the header stays at every width, because letting it go moved the page as a run began. On a phone the test's controls sit in the header's row, and Search moved from a phone's header to the Menu and the test's More menu.*
37. **The install offer after a finished run, and a permanent "Install the app" row in the menu**; dismissing the offer hides it for good.
38. **Haptics off by default**, a switch in Settings: a short buzz on a mistake where the phone supports it.
39. **The on-screen keyboard off by default everywhere**, lessons included (decision 20), one click away and remembered.

**Navigation details**

40. **The four sections show across the header from 768 px**; below that, the bottom bar.
41. **The footer: one line of links** (Guide, FAQ, About, Contribute, Support, Contact, Privacy, Terms, License, Site map) and the copyright, counted by the two-click rule.
42. **The blog is removed entirely** (the owner's decision of 31 October): the posts, the blog index and tag pages, its feed and every link to it. Old addresses redirect so no link breaks.
43. **Learn opens with "Next lesson"**, worked out from the progress in this browser, storing nothing.
44. **The streak moves to You** and the stats page, out of the header.
45. **The posts' useful parts move into the guide**: short sections for the three newcomer posts (where to start, posture, accuracy first) and whatever the feature posts explain that the guide does not; the lessons page links to those sections. The rest is deleted.
46. **Old blog addresses show the not-found page** (an honest 404), not a redirect.
47. **The RSS feed is removed** with the blog.
48. **Pages keep only their titles** (asked later the same day). The subtitles, hints and labels above titles go, and so do the opening paragraphs of the guide, FAQ and the other article pages. There is no info button or popup: what a page is for is told in the guide, which takes over anything the guide did not already say. The lessons page keeps one line for beginners, "New to touch typing? Start with the guide." Kept because they are content, not description: the stats summary (the visitor's own numbers), buttons in a heading, and a word list's counts and source credit (`check-content-style`, K).

## Order of building the new look

On `task/redesign`, each step shown as desktop and phone screenshots before the next begins:

1. The blog removed, its useful parts in the guide.
2. The foundation: colors, surfaces, corners, type and sentence case (decisions 3 to 5).
3. The header, the desktop panels, the phone menu and the bottom bar (navigation.md).
4. The home page as the test, and the mode bar with its phone sheet.
5. The results card.
6. The page for getting in touch.
7. Sharing: the share button, the replay page with "Type this test" and the ghost, the preview image, the video.
8. Speed: the stylesheet split (done 1 November: global.css and one page bundle per kind of page, look.css folded in; `check-css-split`), outside code served from the site, book chapters on demand, the practice page's modules up front, the stats charts on demand, robots.txt; `check-lighthouse` must pass everywhere before the release.
