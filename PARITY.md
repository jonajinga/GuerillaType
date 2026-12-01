# Parity with other typing sites

What GuerillaType has, against what typists find on the major typing sites, so that nothing a typist expects elsewhere is missing here without a reason. Ideas that would close a gap are in [IDEAS.md](IDEAS.md); decided work is in [TODO.md](TODO.md).

**How to keep this honest.** Every count of what is here is read from the code and the data (the file is named beside it), never guessed; count again before changing a line. Check a feature on the sites that have it before changing what is said of them, and write the date in "Last checked"; where a line says "not checked", nobody has looked yet. Name no other site here: say what kind of site has a feature ("racing sites", "school curricula") and how many of those compared have it. "Here" describes main with accounts switched on, and says "(acct)" for a feature that needs them; with accounts off, the build visitors see today, those features are not there.

**Last checked.** What is here: counted on 2026-11-21 from main at release 118. What is elsewhere: 2026-10-08, against eight sites: a minimal, highly configurable typing test (open source under the GPL, so never copied); a site for typing through books; a competitive quote-typing site; two real-time racing sites, one of them a car-racing game for schools; a site of one-minute tests in 40 or more languages; an adaptive lesson site; and the school curricula of two lesson sites, counted as one. Test modifiers elsewhere were checked again on 2026-11-08. A site for typing books is compared feature by feature in [notes/book-typing-parity.md](notes/book-typing-parity.md), checked 2026-11-07. Check the other sites again before acting on what this says of them.

## Practice

- **Timed and word-count tests.** Here: yes, 15 to 300 seconds and 10 to 100 words, and a length of your own (`src/_data/modes.js`). Elsewhere: two of the eight (one of them one-minute tests only); the school curricula in part.
- **Kinds of test.** Here: five tests that keep a personal best (time, words, quote, dialogue and dictionary); three kinds of practice in the mode bar (zen, adaptive and letters); five short modes on More modes (proverbs, riddles, numbers and dates, Morse code, and fill in the blank; `src/_data/puzzleModes.js`); and Endurance and Dictation, each on a page of its own. Elsewhere: not checked as a whole.
- **Quotes.** Here: yes, 4,887 (`src/_data/quotes.js`), searchable, in five lengths, the longest being passages of the books. Elsewhere: the configurable test, and at the core of the quote site and one racing site.
- **Typing through whole books.** Here: yes, 1,560 books by 682 authors (`src/_data/books.js`), and beside them 665 short stories, 452 speeches, 271 poems, 24 plays, 1,054 songs, 964 rhymes, 715 idioms, 287 parables, 388 facts and 43 tongue twisters. Elsewhere: the core of the book site; no other site of the eight has it.
- **Importing your own text.** Here: yes: a paste, or a file of plain text, Markdown, Word, OpenDocument, RTF, a saved web page, EPUB or PDF (the guide, Your texts). Elsewhere: in full on two of the eight; in part on the configurable test (plain text) and on the book site.
- **Structured lessons.** Here: yes, 500 lessons in 28 stages (`src/_data/lessons.js`, `lessonStages.js`), and Training, which builds each lesson from your own letters on any layout. Elsewhere: the school curricula (600 or more) and the adaptive lesson site.
- **Adaptive practice of weak keys.** Here: yes (adaptive, letters and Training). Elsewhere: the core of the adaptive lesson site; in part in the school curricula.
- **Drills and challenges.** Here: yes, 250 drills and 599 challenges in 14 families (`src/_data/drills.js`, `challenges.js`), with a goal for the month and ladders for the year. Elsewhere: the school curricula; in part on two others.
- **Typing games.** Here: yes, 5 games with 16 modes in all (`src/_data/games.js`). There were 16 games at the last check; the games review kept fewer and made them better. Elsewhere: the school curricula and the racing game.
- **Test rules and modifiers.** Here: five rule levels, and 55 modifiers of our own, written fresh (`src/_data/modifiers.js`; notes/modifiers.md). Elsewhere: the configurable test has about 48 modifiers.
- **Languages.** Here: in part, 45: English and 44 more with a word list shown (`src/_data/languagesShown.js`; `languages.js` names 48, 4 of them waiting for a list), in the Latin, Cyrillic, Greek, Arabic and Hebrew scripts, 4 of them right to left. Elsewhere: the configurable test has about 119; the one-minute test site 40 or more.
- **Word lists.** Here: 108 shown (`src/_data/wordlists.js`): 18 in English, 61 in other languages, 20 of code, and 9 of drills and collections. Elsewhere: the configurable test has about 68 of code alone.
- **Keyboard layouts.** Here: in part, 70 in 10 families, with emulation (`src/_data/layouts.js`, `layoutFamilies.js`), two of them one-handed Dvorak. Elsewhere: the configurable test lists about 197, with emulation; the adaptive lesson site has them too; the school curricula offer Dvorak.
- **One-handed courses.** Here: no. The left-hand and right-hand Dvorak layouts can be typed, but no lessons teach them. Elsewhere: the school curricula.
- **A placement test.** Here: no. Learn starts everyone at lesson 1, and any lesson can be opened. Elsewhere: not checked.

## Results and stats

- **A per-second chart of a run.** Here: yes. Elsewhere: the configurable test; in part on one racing site.
- **Character counts (correct, incorrect, extra, missed).** Here: yes. Elsewhere: the configurable test; in part on the one-minute test site.
- **A per-key heatmap and finger report.** Here: yes. Elsewhere: the adaptive lesson site; in part on three others.
- **Reports.** Here: a summary, then reports in three groups: Progress, Endurance, Training, Habits and By kind of typing; Keys and fingers, Errors, and Letters and words; Runs and bests, Library, Games and Achievements; and People like you (acct). Elsewhere: not checked as a whole.
- **History with filters and CSV export.** Here: yes. Elsewhere: the configurable test, the adaptive lesson site, the school dashboards and one racing site; in part on three others.
- **A keystroke replay of a run.** Here: yes. Elsewhere: the configurable test; the quote site uses one to validate runs; in part on one racing site.
- **Sharing a result.** Here: yes: a link, a card in three sizes in your theme with a QR code on the story size, and a video of the replay. Elsewhere: the configurable test.
- **Certificates.** Here: in part. Print stats prints a cover with your figures, and a private progress link shows a few of your stats to a teacher or a parent (acct). There is no certificate of a speed or of a course finished. Elsewhere: the school curricula and one racing site.

## Accounts, social and competition

- **Accounts.** Here: yes (acct; optional, with no password: Google, GitHub, an emailed link, and passkeys). Elsewhere: all eight.
- **Use without an account.** Here: yes, everything but what needs other people (boards, friends and groups). Elsewhere: four of the eight in full, two in part, and the racing game not at all.
- **Sync between devices.** Here: yes (acct). Elsewhere: all eight.
- **A public profile.** Here: yes (acct; off until you turn it on, each part a switch). Elsewhere: six of the eight.
- **Friends.** Here: yes (acct): requests, a feed, invite links, friend codes and QR codes, people you have met, study partners, and books together. Elsewhere: three of the eight.
- **XP, levels and achievements.** Here: yes, 259 achievements, and 4 more earned with a friend (`engine/achievements.js`, `social/shared-achievements.js`). Elsewhere: the configurable test, the racing game and the school curricula.
- **Leaderboards.** Here: yes (acct; checked by replay): daily, weekly, monthly, by season and for all time; a board for each language and layout, for every quote, for the text of the year, for time typed and for skill; starred boards; and Most improved. Elsewhere: most; the quote site ranks with performance points.
- **A rating.** Here: yes (acct): a rating and a tier each season, from quotes and passages. Elsewhere: the quote site.
- **Competitions.** Here: yes (acct): the Daily, weekly leagues, a weekly typing hour, a site-wide book each season, and teams by bandana color. Elsewhere: four of the eight run weekly, monthly or seasonal ones.
- **Duels.** Here: yes (acct): with a friend, with a handicap, best of three, rematch, and open duels anyone can take from a link for seven days. Elsewhere: not checked; the racing sites race live instead.
- **Real-time multiplayer races and private rooms.** Here: no. Every race here is typed in turn (a duel, a group race or a relay) and checked by replay. Elsewhere: five of the eight have live races, three have private rooms.
- **Groups.** Here: yes (acct): groups of friends, group races, reading together, a group league, brackets and relays, and a shared boss. Elsewhere: teams in the racing game.
- **Classes and families.** Here: yes (acct): a teacher's class and a household's family, joined by a code without an account, with one piece of set work, and each pupil's lessons, speed, minutes and weakest keys. Elsewhere: the school curricula, the racing game and one racing site's private tracks.
- **Quote submission by visitors.** Here: in part. The contact form takes something to type, and the board has Things to type, but a quote is added by hand. Elsewhere: the configurable test, the quote site and one racing site.

## Look and feel

- **Themes.** Here: yes, 190, 82 light and 108 dark (`src/_data/themes.js`), with favorites, a random theme after a run, follow the system, and a builder. Elsewhere: about 187 on the configurable test; fewer on the rest.
- **Typing fonts.** Here: yes, 100 in five groups (`src/_data/typingFonts.js`), and a font file of your own. Elsewhere: about 43 on the configurable test; 23 on the book site, not for everyone.
- **Cursor shapes and a pace cursor.** Here: yes, 15 shapes or none (`util/cursor-look.js`), and a pace cursor that can race the typical typist (acct). Elsewhere: about the same on the configurable test.
- **Key sounds.** Here: yes, 39, 28 made in the browser and 11 recorded (`src/_data/soundThemes.js`), with 4 error sounds and 29 background sounds (`errorSounds.js`, `bgSounds.js`). Elsewhere: about 26 sound packs on the configurable test; a few in part.
- **Pictures and the mascot.** Here: yes: the gorilla with ten faces and nine bandanas, or a background picture or a book cover. Elsewhere: not checked.
- **Earned cosmetics.** Here: no. Elsewhere: the racing game's garage and the quote site's store; in part on three others.

## Accessibility

- **What is built.** Here: keyboard use throughout, screen reader announcements, Spoken words, Dictation, the hand guide, fonts made to be easy to read, 44 px targets, no text under 12 px, and reduced motion followed everywhere (plans/accessibility.md; `npm run screen-reader`). Elsewhere: not checked.
- **A conformance statement.** Here: no. Nothing says which level of WCAG the site meets, or what is known to fall short. Elsewhere: not checked.

## Openness

- **No ads and no payments.** Here: none, ever. Elsewhere: four of the eight show ads, one more in part, and one only if you choose them.
- **Every feature for everyone.** Here: yes. Elsewhere: most hold some features back.
- **Works offline.** Here: yes, as an installed app too. Elsewhere: in part on the configurable test; none of the rest.
- **A public roadmap and What's new.** Here: yes: Ideas and problems, the roadmap and What's new. Elsewhere: not checked.

## Where GuerillaType leads

The library (1,560 books, and the stories, speeches, poems, songs and the rest beside them), 500 lessons and Training on any of 70 layouts, the analytics by key and by finger, importing books and documents for free, working offline, a keystroke replay on every share, duels, groups and classes that need no account to type in, and a privacy model where nothing leaves the browser unless you sign in or press Share.

## What it takes to lead

The gaps that remain, in the order a visitor from another site would miss them. Each has a size (S, M, L or XL) and a sketch; none is decided until it is in TODO.md.

1. **Real-time races and private rooms** (XL). Five of the eight have them, and it is the largest gap left. A live race needs a server that holds a room open: a Durable Object for each room on the account service, which the hosting plan in use does not include (the owner's decision). Sketch: a room of up to eight, made from a link or a code; a countdown; each typist's place sent a few times a second, and the others' cursors drawn as an open duel draws its maker's; every result checked by replay, as today. Private rooms first, then a public queue by speed. Signed out, the site picks a guest name.
2. **More languages** (L). 45 here against about 119 on the largest list. Next: the 4 in `languages.js` still without a list shown, then scripts not yet supported (Devanagari, Bengali, Thai, Georgian and Armenian), then Chinese, Japanese and Korean, which need an input method rather than one key for each letter (plans/parity.md, section 3). Each list is built from an open corpus, filtered, and checked by `npm run word-lists`.
3. **More layouts** (M). 70 here against about 197. Most of those missing are national variants and newer alternative layouts. Each is a table in `engine/layout-registry.js` and a drawing for the on-screen keyboard, and Training already works on any layout. Sketch: add ten at a time, the ones typists ask for most on the board first, each with its emulation checked by `npm run layouts`.
4. **Key sound packs** (M). 11 recorded here against about 26 elsewhere. The 28 made in the browser cover the styles; what is missing is the sound of real keyboards. Sketch: packs recorded for the site, or under an open license, never copied: a press and a release for each row of keys, at the same volume as today's, with the same check that a sound never lags a key.
5. **One-handed courses** (M). Both one-handed Dvorak layouts can be typed, but nothing teaches them, nor one hand on QWERTY. Sketch: a stage of lessons for each hand, on QWERTY and on its Dvorak layout, built as the course's stages are, with the hand guide drawing one hand.
6. **Earned cosmetics** (M). Pictures exist, and nothing is earned. Sketch: bandanas, faces and cursor colors that achievements and finished books unlock, shown on the picture page with what opens each. Nothing is ever sold; everything is reached by practice alone.
7. **Certificates** (S to M). Print stats and the progress link exist; a certificate does not. Sketch: after a stage of the course, or a run that meets a speed, a page to print or save with the speed, the accuracy, the date, and a code that opens the replay, so a teacher can check it. With an account the replay is the server's; without one, the page says it was recorded in the browser.
8. **Quote submission** (M). The contact form takes a text, which is then added by hand. Sketch: a form for a quote with its author, work, year and a source; a queue on the owner's desk; a check against the word filter and against the quotes already here; published with its credit once the owner approves.
9. **An accessibility conformance statement** (S). Sketch: a page that says which level of WCAG 2.2 the site aims at, what is tested (the gates, and the hand tests in notes/screen-reader-hand-tests.md), what is known to fall short, and how to report a problem through the contact form; looked at again with every release that changes the typing page. **Built in release 279** (`/accessibility/`, gate `check-a11y-statement`).
10. **A placement test** (S to M). Learn starts everyone at lesson 1. Sketch: one optional run of about a minute that samples each stage's keys, then suggests the first stage below the course's pass mark (90% accuracy and 18 wpm) and marks the stages before it as skipped, not passed.
