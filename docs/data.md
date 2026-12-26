# Where the texts come from

Everything a person types on the site is either written for it (CC0) or taken from a work in the public domain in the United States. This page says where each kind comes from and which script brings it in. Each importer has a long comment at its top that says what it reads, what it writes, and what it leaves out. Read that before you run one.

Every source file is in the repository, and the build reads it from there. The live site serves what the build makes of the books, the encyclopedia, the dictionary, the shared poems, the covers, the large pictures of the backgrounds, of space, and of the myths, and the loops of the games page from a data host, https://data.guerillatype.com, because the whole site has more files than Cloudflare Pages takes in one deploy: the build that names the host in `GT_DATA_ORIGIN` writes those files to `.cache/r2-data`, and `scripts/r2-sync.mjs` uploads them (`lib/data-origin.js`). Any other build serves them from its own `_site`. To work without all 2 GB, see `docs/start.md`, "A lighter clone".

## The rule for adding a text

A text is added only when all of these hold:

- It is in the public domain in the United States. The site's cutoff year is `PD_LAST_YEAR` in `src/assets/js/engine/public-domain.js` (1930 today), and a work counts only if it was published in that year or earlier. `npm run pd-year` checks that no cutoff is written anywhere else. A work of the United States government is also free. So is a later work whose copyright was not renewed, but only with its basis recorded: see "Later books", below.
- It is typed from a dated printing: a named edition, with its year, that you can open and check. Not "the poem", but the printing the words were read from.
- It is credited: its source, its edition and its terms are recorded where the site shows it and in `THIRD-PARTY-NOTICES.md`. See that file's "Rules for adding more".
- It is never copied from a GPL or AGPL source, or from any source whose terms do not allow it.

The word filter (`src/assets/js/engine/wordfilter.js`) applies to word lists, lessons, drills and games. It never touches books, quotes, poems and the other public-domain texts.

## Books

- **Standard Ebooks.** `scripts/import-standard-ebooks.mjs` turns one edition's source into a book. `scripts/sync-standard-ebooks.mjs` keeps the library in step: `check` lists books whose edition changed, and `fetch` brings them in. The books and their editions are listed in `scripts/lib/standard-ebooks-map.mjs`. Both scripts fetch only the text, one book at a time, with a pause. `notes/standard-ebooks.md` has the terms and the research.
- **Project Gutenberg's web pages.** For a book Standard Ebooks does not have. Add a row to `scripts/lib/gutenberg-books.json`, with a description in our own words, then run `node scripts/fetch-gutenberg.mjs` and `node scripts/import-gutenberg.mjs <slug> --say --out <dir>`, which prints the chapters it found and counts what it left out. The head of the script lists what a row may say to put a chapter right. Read `.cache/gutenberg/<slug>.report.json`, where every passage left out is listed, and some pages of the book, before you add it with `--add` and `node scripts/sync-standard-ebooks.mjs index`. Mend a fault in the row or in the script, never in the finished book, so that the next run keeps the mending. For every batch, run `npm run typed-text` with the other book gates. A rule that would shorten a line of a book people may already be typing is not applied where its row says `begun`: a kept place fits only while its paragraph keeps its length. Run `npm run author-notes` for every batch as well: each new author needs a note in `src/_data/authorNotes.json`, two to four sentences and at most 75 words, with every fact checked at a page you open.
- **Project Gutenberg's plain texts** (the older way). Save the plain text in `src/content/books/<slug>.txt`. `scripts/ingest-books.mjs` finds the chapters and writes `src/data/books/<slug>.json`, and updates `src/data/library.json`.
- `scripts/polish-books.mjs` and the `fix-*` and `clean-*` scripts tidy what comes in. `src/_data/books.js` and `bookMeta.js` read the results for the pages.

## Stories, plays, speeches, songs and poems

Each importer reads a list in `scripts/lib/` that names every item, its source and its year. The importers run in steps, so the build and the gates never need the network: a `--fetch` step saves the source lines, then a plain run writes the data.

- Stories: `scripts/import-short-stories.mjs`, list `scripts/lib/short-stories.json`, data in `src/data/stories/`.
- Plays: `scripts/import-plays.mjs`, list `scripts/lib/plays.json`.
- Speeches: `scripts/import-speeches.mjs`, list `scripts/lib/speeches.json`, text in `src/content/speeches/`.
- Songs: `scripts/import-songs.mjs`, list `scripts/lib/songs.json`, data in `src/data/songs/`.
- Poems: `scripts/import-poems.mjs` (from Standard Ebooks collections, list `scripts/lib/se-poems.json`), and `scripts/add-poetry-batch*.mjs` for single poems. Data in `src/data/poetry.json`. `scripts/lib/poem-wholes.json` holds how many lines each whole poem has, its last line, and the source; a new poem needs its row, or `npm run poetry` fails. `src/data/poetry-before.json` keeps the words of poems that were once cut short, for days and shared runs before they were mended.
- The rest of the poems, about 24,000: `scripts/import-verse.mjs` cuts them out of the books named in `scripts/verse/sources.mjs` by the rules in `scripts/verse/cut.mjs`, one file for a book in `src/data/poems/`, with the poets in `src/data/poets.json`. `scripts/fetch-verse.mjs` first saves the books in `.cache/poems/`. `scripts/check-verse-source.mjs --write` then compares every poem with its book by a reading of its own, and lists those that do not agree in `src/data/poems-held.json`; they are not published. `src/data/poems-read.json` names those that differ and were judged whole by a reader, each with a sum of its words; one whose words change is held again. `src/data/poems-left-out.json` names poems left out after a reading, with the reason (never for a word or for contempt; plans/poems.md, section 5), `src/data/poems-dated.json` gives the year that some poems show beside their book, and `src/data/poems-grown.json` those from children's books that are not on the children's shelf. To mend a poem, mend the rule and run the importer again, so that the next run keeps the mending. A book's `year` in these files is the latest its poems were in print by our list; it is a check on the rights, and the page shows it only where the edition itself says it. `lib/poems-shared.js` publishes them all as a few hundred shared files on the data host, and `npm run poems` checks the whole. `src/data/poem-days.json` gives every date of the year its poem of the day, chosen by hand and read, no poet more than 12 times; `from` is the date Today begins to follow it. An id, `<poet>--<title>`, is an address (`/poem/<poet>/<title>/`): once a release has it, it stays.
- Also: proverbs, myths, riddles, rhymes, recipes, letters, parables and facts have an `import-*.mjs` each. Facts are written for the site, each with its checked source (`scripts/lib/facts.json`). The long facts come from the signed batches in `scripts/lib/long-facts/` by `scripts/import-long-facts.mjs`, a file for a topic, and a second when it passes 150, in `src/data/long-facts/`, and are served from the data host.

## Quotes and idioms

`src/data/quotes.json` and `src/data/idioms.json` are lists. A quote is added with a script that skips duplicates (`scripts/add-quotes-batch*.mjs`, `add-library-quotes.mjs`), and it must be from a work published in the cutoff year or earlier, or from a United States official's words. `npm run quotes` checks every quote, and `notes/quote-copyright-audit.md` records how.

## The 1911 encyclopedia and the dictionary

- **Later books.** Some books of the library were first published after the cutoff year. They are in the public domain in the United States for another reason, most often that a work published there before 1964 had to have its copyright renewed in its 28th year, and was not. Each has a `basis` in `src/data/library.json`: its `kind`, `why` in a sentence, the `source` that was read, and the day it was `checked`. The kinds are `not-renewed` (a source says a renewal was looked for and not found, or the renewal records were searched), `listed` (listed as public domain in the United States by Project Gutenberg; renewal not separately found), `earlier` (the work is older, and the year is a later printing's) and `unconfirmed` (nothing found yet). `npm run later-books` fails when a later work has no basis, and when the `listed` and `unconfirmed` ones grow in number.
- **The 1911 encyclopedia.** `scripts/import-eb1911.mjs` reads the public-domain transcription on Wikisource, either from a dump (`--dump=<file>`) or through the API (`--fetch`), and writes `src/data/eb1911/`. `notes/eb1911.md` says what was left out.
- **The dictionary.** `scripts/import-webster.mjs` reads the plain text of the 1913 unabridged dictionary from Project Gutenberg, checks its hash, and writes `src/data/dictionary/` and some English word lists. It holds back an entry whose headword or definition has a word that the word filter blocks, or one of `HOLD_TERMS` in the script: words that 1913 used of people in a way that wounds now (its names for other faiths and peoples, for women it despised, and for people with an intellectual disability) and its words for sex. A definition is typed by itself, as practice, and has no book around it, so the filter's rule for word lists holds here and not the one for books.

## Word lists

- `lib/wordlist-registry.js` lists every word list, shown or held back, with its source and license. `src/_data/wordlists.js` reads it.
- The language lists are built from sentence exports by `scripts/build-lang-lists.mjs`, into `src/data/words/<code>-1k.json` and `<code>-5k.json`. The English lists mix those with a frequency list (`lib/word-sources.js` names each source).
- A list is shown only if its source passes the bar in `notes/wordlist-sources.md`: a documented corpus, a license the site can meet, a cleaning step in the repository, and a corpus big enough to be stable. `npm run licenses` checks that a list under a ShareAlike license says so.

## Small builds

`GT_SMALL=1` builds from a sample of this data so a first build is quick (`lib/small.js`).
