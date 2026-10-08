/* Accounts are behind a build flag (src/_data/site.js). The entry that
   announces them belongs only in a build that has them, or the page
   would describe a Settings card that is not there. */
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
/* The day the switch was thrown, set beside the flag in the Pages build
   (GT_ACCOUNTS_SINCE=YYYY-MM-DD). The entry is dated by that, not by
   the day the code was written, because that is when it reached anyone. */
const ACCOUNTS_SINCE = /^\d{4}-\d{2}-\d{2}$/.test(process.env.GT_ACCOUNTS_SINCE || "") ? process.env.GT_ACCOUNTS_SINCE : "2026-10-07";

/* The accounts entry, shown only in a build with accounts. Its version
   is the one after the newest entry below, so the numbers never repeat
   or skip whenever the switch is thrown. Once it is thrown for good,
   move this entry into ENTRIES with its date and tag written in. */
const ACCOUNTS_ENTRY = {
    date: ACCOUNTS_SINCE,
    title: "Optional accounts, and profiles that follow you between devices",
    notes: [
      "Settings has an Account card. Sign in with Google, GitHub, or a link sent to your email; there is no password. Your name on the site is a generated handle, which you can swap for another generated one. Signing in is optional, and nothing on the site is locked behind it.",
      "Add a profile to your account and it is kept the same on every device you sign in on: settings, results, personal bests, achievements, lesson and book progress, the adaptive model and your missed words. A new device that has never been used takes the account's profile in place of its empty one, so you do not end up with two.",
      "Practice already on a device is never uploaded without asking. The Account card asks, once per profile: add it to your account, or keep it on this device only.",
      "Typing never waits on the network. A run is saved in the browser as it always was and uploaded afterwards, on a quiet moment, or when you leave the page. Offline, it waits; nothing is lost.",
      "Two devices typing on the same day add up once. Each device uploads only what it did itself, and the totals are put together in the browser, never on the server, which holds the copies and merges nothing. Settings follow the last change, field by field, so a theme chosen on the laptop and a sound chosen on the phone both keep.",
      "Deleting a profile that is in your account deletes it everywhere, the next time each device syncs, and it stays deleted. Work typed on a device after the deletion wins, and brings the profile back.",
      "Three things never leave the device they were made on: keystroke replays, imported texts, and the words you mistype in a text of your own. The keyboard layout and keyboard settings of a device stay with it too.",
      "The account service stores an email address, a generated handle and sessions, and nothing it is offered beyond that: not the name or picture a provider hands over. Delete account, in Settings, removes everything at once. The privacy page has a section on it.",
    ],
};

const ENTRIES = [
  {
    date: "2026-10-08",
    title: "Corrected layouts, one engine at a time, and credits where the lists are typed",
    tag: "v0.14",
    notes: [
      "Every keyboard layout was checked key by key against the xkeyboard-config tables and Microsoft's own layout tables, and six were corrected: Gallium had the column-stagger arrangement instead of the row-stagger one, AZERTY's Shift with the ² key, Czech's ring accent, Turkish Q's circumflex, and the extra 102-key key on Russian and Ukrainian. Colemak-DH is labelled as the ANSI arrangement.",
      "With emulation on, Backspace or Escape cancels an accent that is waiting for its letter, including Ctrl, Alt or Cmd with Backspace. Before, the accent stayed pending and landed on the next letter.",
      "Restarting a run (Tab then Enter, or picking another mode) left the old typing engine listening, so two engines received every key and a finished run could save a second, junk session. A replaced engine now stops listening.",
      "A run on a word list derived from Tatoeba shows a short credit under the typing surface, linking to the list's page. Settings credits the Workman layout's author, as he asks.",
      "Search finds every word list and keyboard layout, and choosing a result on the page you are already on now closes the search and scrolls to it. The site index lists all 69 word lists.",
    ],
  },
  {
    date: "2026-10-07",
    title: "Twenty languages, twenty code lists, and keyboard layouts that type",
    tag: "v0.13",
    notes: [
      "Word lists in twenty more languages: Spanish, Portuguese, French, German, Italian, Dutch, Polish, Swedish, Danish, Norwegian, Finnish, Czech, Hungarian, Romanian, Turkish, Indonesian, Tagalog, Vietnamese, Russian and Ukrainian. Each has its 1,000 most common words and fourteen have 5,000, counted from sentences written by the contributors of Tatoeba (tatoeba.org, CC BY 2.0 FR). Each list's page credits them, and so does the licence page.",
      "Twelve more code lists: Go, C, Java, C#, Kotlin, Swift, PHP, Ruby, Lua, Dart, YAML and JSON. There are twenty in all.",
      "Thirty-one keyboard layouts and a numpad, up from five: national QWERTY layouts, Russian and Ukrainian, the Dvorak family, Colemak and Colemak-DH, Workman, Norman, Halmak, Engram, Graphite, Canary, Gallium, Sturdy and Semimak. The heatmap, the on-screen keyboard and the finger report follow the layout you choose.",
      "Fingers are counted by physical key, not by letter: on Dvorak an o belongs to the left ring finger. Before, every layout but QWERTY reported the wrong finger for most keys.",
      "Emulate this layout, in Settings: each physical key types the chosen layout's character whatever your system is set to, dead keys included, so you can learn a layout without installing it. AltGr characters, phone keyboards and input methods keep your system layout.",
      "Ignore capitalization folds case the way each language does, so Turkish keeps its dotted and dotless i apart.",
      "Russian, Ukrainian and Vietnamese lists are shown in your system's monospace font for now, because not every typing font on offer has their letters.",
    ],
  },
  {
    date: "2026-10-07",
    title: "A support page, for people who want to say thanks with money",
    tag: "v0.12",
    notes: [
      "The site has a support page (/support/) with one-time tips by card, Ko-fi and GitHub Sponsors, as plain links to each processor's own page. Nothing from any of them runs on this site: no script, no widget, no pixel.",
      "What a donation pays for is listed in the order it would be spent: the domain, then the Cloudflare Workers plan if sign-ins ever outgrow the free one, then emailed sign-in links if those outgrow theirs. What it does not buy is listed too: nothing is unlocked, there is no premium tier and no perk, and every feature stays free for every visitor.",
      "A supporters wall (/supporters/) names the people who gave and asked to be named, and shows nothing else: no amounts. A box on the payment page is where the name goes; leave it empty and nothing is published.",
      "The terms say a donation is a gift, not a purchase, refundable only when made by mistake, within fourteen days. The privacy page says what a processor tells the maintainer (a name, an address, an amount, a date) and that it goes nowhere else.",
      "The cost page, the contribute hub, why-contribute, the footer and the menu lead to the support page. Why-contribute no longer invites a pull request, which has not been possible since the licence changed.",
    ],
  },
  {
    date: "2026-10-06",
    title: "Test behaviour: stricter runs, failed runs, and tests built from your own words",
    tag: "v0.11",
    notes: [
      "Settings has a Test behaviour card: stop on error (off, word, letter), difficulty (normal, expert, master), a minimum speed, accuracy and per-word burst, confidence mode, lazy mode, strict space, blind mode, how a typo is shown, and a quick restart key. Every default is how the site already behaved, so nothing changes until you change it.",
      "A run that breaks a rule you set now fails. The results card says why, and that is all that happens: a failed run is not saved, sets no best, clears no lesson or challenge, earns no achievement and cannot be shared.",
      "Stop on error has two strengths. Letter is the old switch: the caret will not move until you press the right key. Word lets you type past a wrong letter but will not let you leave the word until it is right.",
      "Expert difficulty fails a run when you leave a word with a mistake still in it; master fails it on the first wrong key. Confidence mode takes backspace away, either past the current word or altogether. Lazy mode lets e stand for an accented e. Blind mode hides right and wrong until the results card.",
      "Time and words tests have Punctuation and Numbers toggles in the practice bar. They work on any word list, where before punctuation and numbers were separate lists.",
      "The results card can repeat the same text, or start a short run of the words you missed or the words you typed slowest.",
      "Quick restart: choose Tab, Esc or Enter as a one-key restart. Tab then Enter still works whatever you choose. With Esc chosen, Esc restarts and no longer ends and saves the run; the Stop button does that.",
      "Three challenges now run under the rules they always claimed. Stop on Error holds the caret, No Backspace has no backspace, and The Comeback is scored on its second half.",
      "Any saved custom text can be used as a word test: in order, at random or shuffled; limited by words, by seconds or by sections; with an optional filter on which words are drawn. The filter is stored with the text on your device and never appears in a page address.",
      "Share links carry seven practice settings instead of five: lazy mode and strict space change how a keystroke is read, so a replay needs them. Links made before this open and replay exactly as they did.",
    ],
  },
  {
    date: "2026-10-06",
    title: "A licence change, a wipe that really wipes, and a round of corrections",
    tag: "v0.10",
    notes: [
      "GuerillaType is now proprietary software. The site stays free to use, with every feature for every visitor; the code is no longer open source. Versions released before 6 October 2026 were MIT licensed and stay that way for anyone who has a copy. The licence page has the details and the third-party credits.",
      "Bug reports and suggestions go through the contact form and the contribute hub now. The links to the code repository are gone from the footer, the menus and the pages that pointed at it.",
      "Wipe everything, in Settings, erases everything. It used to remove five named keys and the imported texts, and left behind the theme, every lesson best, quote collections, form drafts and the keystroke replays. It now clears every key the site owns and the replay database.",
      "The profile card in the menu shows the active profile. It read a storage key that never existed, so it always showed the first profile on the device.",
      "New profiles get a globally unique id, and every profile declares its personal bests, game scores and missed-word peak up front instead of creating them on first use. Existing profiles are migrated in place and lose nothing.",
      "The Uppercase Sprint challenge loads. It asked for a word list that was never shipped; the list exists now.",
      "The feature list, the guide and the home page had fallen behind the site. They said 24 lessons, 7 drills, 11 challenges and about 120 achievements where there are 500, 71, 38 and 249, described custom text as capped at 200 KB and able to save a URL, and listed an epic quote length that cannot be picked. All corrected.",
      "The privacy page said analytics never receives the accuracy of individual characters. For public texts a finished session does report its most-missed character and word and per-finger accuracy, which is what the community stats page is built from, and the page says so now. Your own texts still send nothing about their content.",
    ],
  },
  {
    date: "2026-10-02",
    title: "A new look: ink on paper, no colour",
    tag: "v0.9",
    notes: [
      "The whole site adopted The Great Agnostic's design system (thegreatagnostic.com): monochrome ink on near-neutral paper, no chromatic accent, EB Garamond for reading and Inter for labels, square corners, borders instead of fills, a light theme by default with a mirrored dark theme, and a blue focus ring on every control that takes one.",
      "Token names were kept and only their values moved, so --accent now equals the ink, --bg-1 equals --bg-0, and every --radius* is 0; The Great Agnostic's own names (--paper, --ink, --focus, --border, --rule-soft) sit on top as aliases.",
      "Share cards were repainted to the same palette, with EB Garamond's own TTFs rather than the system serif.",
      "The stats charts (the contribution grid, per-key bars, the calendar heatmap and more) read from one colour-mix ink ramp against the theme tokens now, instead of seven hard-coded sage-and-amber scales, so they follow light, dark and every saved theme.",
      "The keyboard heatmap uses the same ink ramp: a key reads pale when it is clean and darker the slower or more error-prone it is, relative to the worst key on the board. A key with fewer than two samples stays unfilled, so hovering is still how you read its sample count.",
      "Kept on purpose: theme presets, the typing-font picker, the monospace typing surface, red for a wrong key, and finger-colour key caps.",
      "The bigram chord diagram on Stats shows which bigrams chain into which trigrams: click a ribbon in the ring and the trigrams it leads into and out of appear below it. The per-trigram data it needs was not recorded before this, so the engine now keeps a rolling per-trigram sample, and the panel says plainly when a profile has none yet. Restyled to the current design system: Inter labels, square swatches, the focus ring, and a 14 px floor so the smallest labels stay readable.",
    ],
  },
  {
    date: "2026-09-16",
    title: "Sharing, auto-advance everywhere, custom books by chapter, and a page that stops jolting",
    tag: "v0.8",
    notes: [
      "Share a result, or share any page. A Share button sits on the results card and on every quote, idiom, parable, poem and book page: the native share sheet where a browser has one, otherwise X, Bluesky, Mastodon, LinkedIn, Reddit, WhatsApp, Telegram, email, copy link, or download the card as a PNG.",
      "What a share link carries, exactly: in the address, where a server can see it, numbers (wpm, raw wpm, accuracy, consistency, duration, character counts), the mode, the word list, the keyboard layout, whether the run was a personal best, whether a challenge was cleared, the date, a version number for the link format, and a public content id saying which quote, book page, poem, idiom, parable, lesson, challenge or drill was typed. Never the text typed, never a custom text's title, never keystrokes. When the text is one of your own, the words ride after the '#', and so do the keystroke replay when a run has one and the seven practice settings the run used (stop cursor on error, space skips words, forgive errors, ignore capitalization, skip punctuation, and since v0.11 lazy mode and strict space). Browsers never send that part to this site, so it is decoded in the browser of whoever opens the link, and it rides along with the link wherever it is sent. Anyone holding the link can read all of it, so a shared link is public, and /privacy/ now says so in its own section.",
      "Real link previews, at last. og:image was an SVG, and X, Facebook, LinkedIn, Slack and iMessage all refuse SVG, so every link to the site anywhere previewed as a blank grey box and nothing had ever looked. It is a PNG now, with the full set of Open Graph and Twitter tags on every page, and a gate that fails the build if the card stops being a 1200x630 PNG.",
      "Preview cards are drawn per item, at build time: one for every quote, idiom, parable, poem, book, lesson, challenge and drill, plus a grid of result cards covering every whole number of wpm up to 200, one card for anything faster, each crossed with an accuracy band. 3,639 files, about 140 MB added to each deploy, none of it in git and none of it drawn per visitor -- rendering on demand would mean paying for CPU on every request.",
      "Share a run from your stats. Every row in Recent sessions on /stats/ that can be rebuilt into a valid link carries the same Share button as the results card, and opens the same sheet; the list holds the sixty newest sessions. The link is built from what this browser stored when the run ended, so the numbers, the date, the personal-best badge and the public content id are the same ones the results card offered for that run. What you typed and the keystroke replay ride after the '#' only while this browser still has them: a text of your own travels while it is still saved here and stops travelling the moment you delete it, and a generated word stream travels while its replay is among the fifty this browser keeps. A run whose replay has been evicted shares its numbers and its date. A row the site cannot build a valid link for carries no button at all.",
      "A shared result plays back. The recipient presses Play and the run types itself out as it happened, at 0.5x, 1x, 2x or 4x, painted by the same engine that painted it for the typist rather than a second renderer that would drift from it. When it ends the page says whether the replay's own wpm and accuracy match the numbers in the link, within one wpm and one point of accuracy. The keystrokes travel after the '#', so they never reach this site, and nothing plays until somebody presses Play.",
      "Quotes, idioms, parables and poems have their own pages now, one per item, each with the text, its attribution, a Type this button and a Share button. They were reachable only through a list before.",
      "Auto-advance, opt-in per mode, and it always advances. A finished segment, page, lesson, drill, challenge or test flows straight into the next one with no results card and no countdown; a one-line summary of the last run sits above the text until you start typing. A failed lesson or a missed challenge advances too and says which it was -- the card used to interrupt exactly the runs worth retrying immediately. Esc and Stop always end at the card, results flagged as suspect never advance, and touch devices are unchanged. Found on the way: two challenges (alphabet-sprint, numbers-alphabet) declared a text the runner did not implement and silently typed a pangram instead; they type what they declare now.",
      "The practice toolbar's action buttons are icon-only at every width, so the row stops reflowing between breakpoints.",
      "No more upward jolt at a paragraph break. The character that separates two paragraphs is hidden, so it measures zero by zero, and the caret took that cached position literally: the page yanked toward the top of the document and snapped back on the next keystroke. A zero-size character now inherits the trailing edge of the character before it. Separately, the page used to sit still for about eight lines and then teleport 250 px to re-centre; it now follows the caret a line at a time with a short ease, respects a manual scroll, and goes instant under prefers-reduced-motion.",
      "The Auto-scroll setting does something. It has been in Settings for a while and nothing read it; switching it off now stops the page following the caret at all.",
      "A custom text can be read by chapter as well as by segment. Chapter titles come from the file's own headings (markdown headings, CHAPTER I, roman and numeric heads, all-caps lines), with a table of contents recognised so it does not become five one-line chapters; a text with no headings reads as one chapter. By chapter means six paragraphs to a page in the same reader the bundled library uses -- paging, the page counter, per-paragraph progress and auto-advance are that reader's existing code, with the chapters coming from IndexedDB instead of a file. Texts saved before this work their chapters out the first time you open them.",
      "The home page's sprint mode was advertised as 15 seconds and actually ran for 30, because the home page passed its duration under a different name than the engine reads. It runs 15 seconds now.",
      "The results card is reachable from the keyboard after a run ends. Tab used to stay captured by the restart chord even once the run was over; it is released once the card appears. A bare Shift keypress used to pull focus back to the typing input, which made every Shift+Tab start back at the input; Shift is no longer treated as a key that restarts a run. Enter and Space now activate the card's Share and Send feedback buttons.",
      "Settings gained a switch: 'this device has a physical keyboard'. Turning it on lets a tablet with an attached keyboard use auto-advance, which the touch check used to disable unconditionally.",
      "Lesson 15, 'Capital letters', declared the key set A-Z but the generator lowercased it for matching and never restored the case in the finished text, so the one lesson about Shift asked for zero capitals in thousands of generated words. The key set decides now: a key set with an uppercase letter capitalises the start of every word in the returned text.",
      "A null entry in the saved profiles list made getActive() throw, which blanked the whole practice page instead of showing any text. The list is sanitised wherever it is read or written, including an imported JSON file with a null entry, and the repaired array is saved back once rather than re-checked on every read.",
    ],
  },
  {
    date: "2026-09-02",
    title: "Scanned books come out clean: OCR noise, running heads, and a typeable corpus",
    tag: "v0.7",
    notes: [
      "Scanner-noise cleanup for imported text. Guillemets and other quote look-alikes become straight quotes (with the French inner space removed along with the guillemet), clipped ellipses are repaired ('?..' becomes '?...'), and stray scanner glyphs (* ^ | \\ ~ \u2022 \u00b0 < > \u2122) are dropped -- but only when three guards say it is safe. A glyph in a run survives (**bold**, scene breaks), a glyph next to a digit survives (x^2, 5*3, 20\u00b0C), and a glyph standing alone between spaces survives (a < b). A caret welded inside a word (all^r) is debris and goes; measured on a real 530-page scan, 110 of 131 welded glyphs were junk and none were legitimate.",
      "Cleanup runs on import AND on display, so books imported before this existed are repaired the next time you open them -- no re-import needed. The cleaner is idempotent: re-cleaning cleaned text changes nothing, which matters because the practice page re-cleans on every open.",
      "The /custom/ import preview now shows exactly what cleanup changed -- one row per rule, with counts -- and a 'Clean up OCR noise' checkbox to refuse it. Works for uploads and for pasted text alike, and the choice is stored per text, so display never silently undoes your answer.",
      "Running heads and page numbers are stripped from scanned PDFs. A scanned book repeats its title and folio at the edge of every page, and the text layer hands them back mid-sentence ('...dont je ne pus m'expli- 10 LE JOURNAL D'UNE FEMME DE CHAMBRE quer la double expression...'). Page numbers are digits-only (roman numerals count only when the book actually paginates in roman -- 'Il', 'did' and 'mix' are words, not folios), and the scanner's ~50 misspellings of a head are fuzzy-clustered so they fall together. On the reference scan this took headed pages from 445 of 530 to 27, with chapter numbers, diary dates, refrains and speaker names all intact.",
      "Japanese and Chinese texts now split into segments. Those scripts put no space after a full stop, so the sentence-boundary regex never matched and a whole book arrived as one giant segment. CJK boundaries are recognized, over-long sentences are cut at the segment cap, and segments are joined without inventing a space mid-sentence.",
      "Custom texts get a reader header on the practice page -- title, author when known, and 'Segment N of M' -- mirroring the library book header. Quotes and poems keep their attribution header instead; single-segment texts skip the pointless 'Segment 1 of 1'.",
      "Project Gutenberg license apparatus purged from the bundled library: 59 books cleaned, ~70,000 characters of boilerplate removed. Root cause was a one-character regex bug -- the start-of-text banner wraps onto two lines and '.' does not cross a newline, so the header stripper silently matched nothing and the full license shipped as chapters 11-20 of At the Mountains of Madness. Six genuine 'Gutenberg' mentions in the authors' own prose (Hugo, Joyce) are allowlisted and untouched.",
      "Untypeable typography in the library mapped to what a keyboard makes: coordinate primes to quotes (47\u00b0 24\u2032 becomes 47\u00b0 24'), vulgar fractions spelled out (size 1\u215c becomes size 1 3/8), dimension signs to x. Nine characters stay by design because they are the text -- Poe's Gold-Bug cryptogram symbols, the cross in Monte Cristo's will, Joyce's episcopal \u2720, and the big full stop that ends the Ithaca episode of Ulysses.",
      "A typeability census now gates the corpus: every character that can reach the typing surface is either ASCII, a letter in some script, allowlisted CJK punctuation, or individually pinned with a written justification. The next untypeable character fails the build instead of waiting for a user to notice it mid-sentence.",
    ],
  },
  {
    date: "2026-09-01",
    title: "Import your own books, adaptive practice, numpad, fonts, three new games",
    tag: "v0.6",
    notes: [
      "EPUB and PDF import on /custom/. Drop a whole book; it is parsed in the browser (nothing uploaded anywhere), split into ~500-character segments at sentence boundaries, and stored locally. PDF words are rejoined by measuring glyph geometry instead of gluing fragments with spaces, so text no longer arrives as 'beca use' -- and accented words stopped gaining spaces, because a PDF draws the accent by jumping backwards over the letter.",
      "Custom texts moved from localStorage to IndexedDB. The old shared 5 MB budget capped a text at 512 KB -- a 600-page PDF was silently cut a third of the way in. The ceiling is now ~12 MB of text per book, truncation is reported instead of silent, and a fallback path still works where IndexedDB is refused.",
      "Imported text is typeable text: non-breaking/thin/figure spaces become real spaces, zero-width characters and soft hyphens are removed, accents are composed to real letters (NFC), and words broken across lines rejoin without gaining a space -- including accented words, which the ASCII-only pattern used to miss.",
      "A segment picker for long texts: search and jump to any of a book's thousands of segments instead of pressing 'next' 3,900 times. The results screen offers 'Next segment', and progress resumes where you left off.",
      "A custom text pinned as a lesson is now tracked like one -- its own WPM history, mastery state, and panel in lesson trends, namespaced so an imported novel can never count toward 'finish every lesson'.",
      "Adaptive drills and an adaptive lesson curriculum: drills add repetitions of the characters you are worst at while still covering every word in the set, and key-set lessons weight their picker toward your slow keys and bigrams.",
      "Numpad: a full 10-key layout with correct finger mapping, six numpad drills, and numpad support in the live keyboard and the stats heatmap.",
      "Eleven typing fonts -- Fira Code, IBM Plex Mono, Iosevka, Cascadia Code, Roboto Mono, Source Code Pro, Ubuntu Mono, Space Mono, Inconsolata and Cousine join JetBrains Mono.",
      "Three new games: Punctuation Storm (punctuation-heavy fragments in four lanes, combos and shields), Word Snake, and Boss Battle -- plus power-ups in Catch the Word (time-freeze, screen-clear).",
      "Caret fixes for proportional rendering and caret-follow during fast typing, plus a typing-surface performance pass.",
      "Lesson trends redrawn as small multiples -- one panel per lesson, WPM and accuracy on a shared scale.",
      "Content quality passes over quotes, idioms and poetry: misattributions dropped, duplicates merged, formatting restored.",
      "Book reader: chapter navigation improvements and layout fixes; megamenu scrolling fixed on short viewports.",
      "The test suite got honest: gate scripts now prove a bug existed before asserting it fixed, assert exact strings rather than 'contains', and are checked by reverting the fix to confirm they go red. Several guards that could not fail were rewritten.",
    ],
  },
  {
    date: "2026-05-11",
    title: "Tape mode, games depth, mobile toolbar, Umami live, red gorilla favicon",
    tag: "v0.5",
    notes: [
      "Tape (ticker) mode: words scroll horizontally as the caret advances. JS rAF-driven slide (lerp 0.28/frame) — no CSS transition jank, math is char[0]-anchored so getBoundingClientRect mid-animation reads stay correct. 15-second default. Hero now leads with the tape sprint CTA.",
      "Games: per-mode high scores tracked separately in profile.gameStats.byMode (classic / endless / shooter). Best chip in the in-game HUD reflects current mode and flips on mode-tab switch. /games/ hub paints each card's personal best + best streak.",
      "Visible combo multiplier in game stage HUD — 1.5x at streak 5, 2x at 10, 3x at 20, 5x at 40. Color escalates accent → orange → red. Multiplier now actually applies to score math (was hardcoded 1.5x before).",
      "Score-pulse animation: each score increment fires a 360 ms scale + accent-glow on the Score number.",
      "Game-over overlay: new-best detection adds 'New best!' headline + 'Personal <mode> best' chip. Falling-short rounds show your current best + 'need X more' hint.",
      "Falling words no longer slide into the input box — miss-check pulled up to stageH - 80 px; shooter band trimmed to stageH - 160 so horizontal drift can't overlap the input either.",
      "Word Shooter mode added (mode=shooter): words drift across the screen horizontally; type to shoot them down before they leave the frame. Plane-crash explosion animation on catch.",
      "Endless mode added (mode=endless): no 3-miss cap, faster ramp. Persistent high score.",
      "Catch on game-input mobile typing now uses the OS soft keyboard (inputmode='text') — old custom virtual keyboard mount was unreliable and covered the stage.",
      "World-class mobile practice toolbar: stats row + 'current mode' summary chip. Tapping the chip opens a full bottom-sheet mode picker with every mode / variant / source. Old horizontally-scrolling chip strip + scroll-arrow chrome gone.",
      "Mobile sheet sized to 62 vh max so it lives in the lower portion of the screen — toolbar and typing surface stay visible above it.",
      "Definitive tap-to-type pause guard: engine.pauseTimer() itself rejects any pause request within 450 ms of the last keystroke. No code path can pause mid-typing regardless of what triggered it.",
      "Service-worker auto-update: registered with updateViaCache:'none' so new sw.js bypasses the HTTP cache; controllerchange listener auto-reloads the page once the new worker takes over. End of stale-cache 'fix shipped locally but not live' divergence.",
      "Comprehensive Umami event tracking — sessions, modes, variants, sources, library opens, lessons, challenges, achievements, theme/font/caret changes, exports, perf LCP buckets, external link clicks, PWA installs. ~50 named events.",
      "Public Umami dashboard embedded at /analytics/ — the same view I look at, no login.",
      "Red gorilla favicon: brand mark (gorilla + keyboard) re-colored to brand red across 16/32/48/64/180/192/256/512 PNGs. Generated by scripts/gen-red-favicons.mjs.",
      "Footer: all 9 link sections (7 megamenu + Project + Resources) lay out in a single row at >=1180px. Status badges (License, Source, Hosting, Last update, Privacy, Cost) restored to multi-row; all six are now links.",
      "Privacy badge says 'no cookies' (truthful — Umami is cookieless but it IS tracking; 'no tracking' overstated).",
      "Megamenu: dead drill IDs fixed (code-js/py/html → code-js-keywords/py-decorators/html-tags); Word Shooter + Endless now in the Games > Play column; 'Game roadmap' link removed (no such page).",
      "Achievements panel dedup: catalog had 3 entries sharing id='acc-99' so 'Three-nines — 99%' appeared three times in the celebration card. evaluate() now uses a Set to skip any id already processed.",
      "Build stability: eleventy.before hook pre-creates every _site/library/<slug>/ directory before pagination writes — fixes Windows/OneDrive ENOENT race when ~290 paginated library pages mkdir in parallel.",
      "Mobile fixes: ticker strip right-edge cutoff (min-width:0 on flex children), hero 'Or pick a different start' wraps cleanly (flex-wrap + white-space:nowrap on chips), testimonial prompt no longer wraps to 2 lines (shorter copy + non-wrapping link).",
    ],
  },
  {
    date: "2026-05-08",
    title: "Contribute system, blog, completion tracking, fullscreen, modal swap",
    tag: "v0.4",
    notes: [
      "/contribute/ hub with eight Web3Forms-backed forms: quote, book, parable, idiom, poem, drill, testimonial, thanks-note",
      "Smart /thank-you/ confirmation page tailors its message based on ?for=<kind>",
      "/reviews/ and /thanks-wall/ public pages -- approval-required curation via _data/reviews.js and _data/thanks_notes.js",
      "Per-corpus 'Suggest a...' CTAs at the bottom of /quotes/, /idioms/, /parables/, /poetry/, /library/, /drills/",
      "Megamenu and footer gained a Contribute column",
      "Post-session inline 'Leave a testimonial' prompt after 10+ lifetime sessions, dismissable",
      "/blog/ launched with Atom RSS at /feed.xml, tag pages, sticky TOC, reading-progress bar, social share, drop cap, prev/next nav",
      "Three starter posts: contribute system, completion tracking, why no em-dash",
      "Completion tracking rewritten -- only items typed all-the-way-through (endCursor >= targetLen) at >=80% accuracy mark complete",
      "Per-item and bulk reset on every corpus page (quotes, idioms, parables, poetry) and book detail page",
      "corpusProgress slice on every profile mirrors bookProgress: { quote, idiom, parable, poem }",
      "Native confirm() and prompt() replaced site-wide with styled <dialog> modals -- focus-trapped, theme-aware, cancel auto-focused on destructive actions",
      "Em-dashes (--) replaced with ASCII double-hyphen across UI, content, lessons, drills, megamenu, and book ingest pipeline",
      "Paragraph breaks now visible during book typing -- engine renders each paragraph as a block element with one space char joining them",
      "Engine now exposes endCursor + targetLen + book mode in finish triggers",
      "Contextual back link above the typing surface -- 'Back to quotes / idioms / parables / poetry / book / lessons / custom'",
      "Attribution header above quote/parable/poem/idiom typing -- title, author, year, source, meaning",
      "Tab+Enter restart replaces Alt+R -- two-key combo prevents accidental restart and avoids NVIDIA overlay collision",
      "Header gained a Fullscreen button (Lucide maximize-2 icon) right of Settings, toggles native Fullscreen API",
      "Streak chip simplified -- 'X day' instead of 'X day streak'",
      "Footer fits all 7 columns on one row at >=1180px (container widens to 96vw, max 1480px)",
      "Home page typing surface restored -- daily quote is now typeable inline, finish jumps to /practice/ for full results",
      "Weak-keys widget on the results card now session-scoped (filters out chars not in the just-typed target)",
      "Fixed mode-best card overflow at narrow viewports (220px min, flex-wrap on values, ellipsis on long labels)",
      "Default preferences flipped -- virtual keyboard ON, finger colors ON (v3 -> v4 migration)",
      "Quotes page is full-width with 'Type this' + 'Save to collection' actions, Random quote button, no pangrams in quote data",
    ],
  },
  {
    date: "2026-05-07",
    title: "Site named: GuerillaType",
    tag: "v0.3",
    notes: [
      "New name: GuerillaType at guerillatype.com",
      "New brand mark, favicon set, and OG card",
      "Toolbar groups now have visible legends — Mode, Duration, Word count, Quote length",
      "Live stats: third metric label changes per mode (seconds left / words typed / complete %)",
      "Keyboard shortcuts overlay (press ? or Ctrl+/) with g-prefix navigation",
      "Daily streak chip in the header (when ≥ 1 day)",
      "Session WPM-over-time mini chart in the results card",
      "Sticky-TOC click now scrolls to the precise section (header offset accounted for)",
      "Lesson, drill, and adaptive sessions now save properly (auto-finish at end)",
      "Heatmap visualizes keys with ≥ 2 samples (was ≥ 5) so first sessions show data",
    ],
  },
  {
    date: "2026-05-07",
    title: "Editorial pivot, megamenus, and informative pages",
    tag: "v0.2",
    notes: [
      "New visual identity: warm-paper editorial palette, persimmon accent, Lora serif display",
      "Megamenu nav with categorized sub-links (Practice, Learn, Compete, Insights)",
      "Daily quote on the home page — one curated quote per visitor per day",
      "Lessons now genuinely restrict the typing surface to their declared key set",
      "Backspace in the engine no longer freezes the keystroke pipeline",
      "New informative pages: Features, Tech stack, Analytics, Cost — all with sticky TOCs",
      "About, FAQ, Privacy, Terms rewritten and migrated to article layout",
    ],
  },
  {
    date: "2026-05-07",
    title: "Initial release",
    tag: "v0.1",
    notes: [
      "Practice modes: time, words, quote, zen, custom, adaptive",
      "Adaptive engine with weak-key + bigram targeting",
      "Custom text upload and saved-text manager",
      "Stats dashboard: lifetime totals, trend chart, contribution grid, keyboard heatmap, per-key bars",
      "Eleven challenges shipped, including code mode and mountain climb",
      "Four keyboard layouts (QWERTY/Dvorak/Colemak/Workman) for heatmap rendering",
      "Profiles with JSON export/import. localStorage only, no accounts.",
    ],
  },
];

const nextTag = (() => {
  let major = 0, minor = 0;
  for (const e of ENTRIES) {
    const m = /^v(\d+)\.(\d+)$/.exec(e.tag || "");
    if (!m) continue;
    const a = Number(m[1]), b = Number(m[2]);
    if (a > major || (a === major && b > minor)) { major = a; minor = b; }
  }
  return `v${major}.${minor + 1}`;
})();

export default ACCOUNTS ? [{ ...ACCOUNTS_ENTRY, tag: nextTag }, ...ENTRIES] : ENTRIES;
