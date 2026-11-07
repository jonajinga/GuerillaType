# Short stories, 7 November 2026

The owner, 7 November 2026: "Look into grabbing short stories and what not from here: https://www.libraryofshortstories.com/".

## In short

- The Library of Short Stories is one person's Australian reading site: 1,099 stories by 76 authors, free to read, funded by Ko-fi. It says its stories are public domain in Australia, lets anyone redistribute a story that is public domain in their own country, and keeps the copyright in the site and its reviews. It names where each story first appeared but not the text it transcribed, and it lines out slurs in some stories.
- So the site is a reading list, not a source. Every story here comes whole from a named public-domain edition (Project Gutenberg for now), held to that edition word for word, as the parables are.
- From the site's catalog: 544 stories are clearly public domain in the United States and were found in a named Project Gutenberg edition; 503 of them need no care; 32 need a reader's judgment and 9 are held back. 246 more are public domain by date but no edition was found yet; 174 are not clearly public domain and are left out; 135 are poems or Aesop fables, which the site has already.
- Recommended fit: a new library kind, Short stories, at /stories/, stored in the book format (one chapter, or one per numbered section) and typed in the practice page's book mode, a page at a time with the place kept. Parable mode cannot carry them: the median story is about 3,900 words, an hour and a half of typing at 40 wpm.
- The pilot works: five stories, `scripts/import-short-stories.mjs`, pages at /stories/<slug>/, typed in book mode. It is off unless the build runs with `GT_STORIES=1`.
- Cost: about 5 files a story (page, link-preview card, three data files). 503 stories add about 2,550 files to a build of about 10,300; the limit is 20,000.

Every claim below carries its source. The site's pages are drawn by a script, so its words were read from the script that draws them, `https://www.libraryofshortstories.com/dist/bundle.js`, and are cited by the page that shows them.

## 1. The Library of Short Stories

### What it is

- A reading site for "classic short stories filled with adventure, horror, tragedy and fantasy. Read For Free, Anywhere, Anytime." Its home page names its author as Evan Lewis (`web_author`) and its locale as en_AU, and serves its images from Amazon's Sydney region. Source: https://www.libraryofshortstories.com/ (page head).
- Funding: a Ko-fi link in the footer of every page ("Support me on Ko-fi"), and "Gold text links to affiliate sites" (https://www.libraryofshortstories.com/about). The footer reads "© 2020 - 2026" and "No A.I. used in this website" (every page).
- Catalog, from its sitemap (https://www.libraryofshortstories.com/sitemap.xml, served gzipped): 1,099 story pages (`/onlinereader/<code>`), 1,099 PDFs (`/storiespdf/<code>.pdf`), 76 author pages, 33 themed collections, 22 reviews, 4 "Classic Ads" collections, and pages for series, genres, five- and fifteen-minute stories, bedtime stories and a high-school list.
- Catalog data: the site's reader loads every record from https://www.libraryofshortstories.com/storylist (one JSON file, 266 KB) and one story's from `https://www.libraryofshortstories.com/storymetadata/<code>`. The 1,099 records hold 4,744,472 words by the site's count; the median story is 3,294 words, the shortest 45, the longest 19,988. Each has title, author, word count, genres, blurb, description and cover; 1,086 give a year of first publication, 885 the place, 536 the issue, and 619 link a scan of the first printing (mostly the Internet Archive; Gallica for Le Gaulois). 169 are translations (77 Russian, 30 Ancient Greek, 23 French, 21 German, 12 Danish, 6 Estonian) and 159 name a translator. 38 carry a content warning.
- Other kinds of text in it: 105 records are tagged poetry (Banjo Paterson, W. E. Henley, Poe and others) and 30 are Aesop's fables in V. S. Vernon Jones's 1912 translation (the storylist above). Each story also has a PDF and an EPUB (https://www.libraryofshortstories.com/about-the-stories).
- Each story's text comes as one JSON string from `/storiesstring/<code>.txt` or `/storiesgzip/<code>.txt` (the reader script, https://www.libraryofshortstories.com/dist/onlinereader_bundle.js). None was downloaded for this study.

### Where its texts come from

- It states where each story first appeared (the fields above), and its guide for contributors asks for a "Link to publicly available scan of first publishing if possible" (https://www.libraryofshortstories.com/contribute).
- It does not say which edition its own transcription follows. Contributors send "a .txt file" of the story (same page), and its Further Reading page points readers to Project Gutenberg, the Internet Archive, Standard Ebooks and Faded Page (https://www.libraryofshortstories.com/furtherreading).
- It edits some texts. "Not to be confused with me deliberately redacting H.G. Wells's and H.P. Lovecraft's very liberal use of racial slurs", and "Some non-exhaustive content warnings have been added to the worst of the lot. But aside from minimal censoring of slurs, the works have been left as is for the sake of accuracy." (https://www.libraryofshortstories.com/about-the-stories). Thirteen of the 38 content warnings say the slurs are "Lined out" (storylist).

### Terms, copyright and robots.txt

- There is no terms-of-use page. The site's pages are Home, The Website, The Stories, Contribute, Accessibility, Privacy and the lists (the routes in its script); the privacy page covers only dark mode and font settings kept in the browser (https://www.libraryofshortstories.com/privacy).
- On the stories (https://www.libraryofshortstories.com/about-the-stories):
  - "All short stories on the Library of Short Stories are, to the best of my knowledge, in the Australian public domain."
  - "If you live outside of Australia, please check your own laws with regards to copyright before reading or downloading any of the works."
  - "The website itself and the reviews are under copyright."
  - "Since the stories are uncopyrighted, you can read, download and distribute the short stories in any way you like (Provided that the work is in your own country's public domain). ... Anyone is allowed and encouraged to link to individual stories, reviews or directly to the website itself."
- Its test for a new story (https://www.libraryofshortstories.com/contribute): "No stories copyrighted in Australia will be accepted", with three questions, at least one to be answered yes: published before or during 1931; author died before or during 1954; explicit evidence of no copyright. "If a work is translated, then the same test must also be applied for the translation/translator in addition to the original work."
- robots.txt (https://www.libraryofshortstories.com/robots.txt) allows every crawler everywhere (`User-agent: *` / `Allow: /`) and names the sitemap. It keeps one named crawler, SiteCheckerBotCrawler, out of the reader and the PDFs.

### The stories' rights and the site's

- The site's test is Australia's, not the United States'. In the United States a work first published before 1931 is in the public domain; one published from 1931 to 1963 is protected if its copyright was renewed, and from 1964 to 1977 it is protected for 95 years (Cornell's chart, updated 1 January 2026: https://guides.library.cornell.edu/copyright/publicdomain). The author's death year does not decide it.
- So by its own catalog, 160 stories were first published in 1931 or later, and 13 give no year. They include Ray Bradbury (16), Philip K. Dick (13), Isaac Asimov (4), Roald Dahl (3, among them "Lamb to the Slaughter"), Kurt Vonnegut (2, among them "2BR02B"), Daphne du Maurier (2) and Irwin Shaw (1), and the later work of Clark Ashton Smith (37), Robert E. Howard (20), Stephen Vincent Benét (18) and H. P. Lovecraft (17) (storylist). A few may be public domain because no one renewed them, but that needs a renewal search per story, so they are left out.
- Stories printed after the author's death count from their printing. Kate Chopin's "The Storm" was written in 1898 but "did not appear in print in Chopin's lifetime, but it was published in The Complete Works of Kate Chopin in 1969" (https://en.wikipedia.org/wiki/The_Storm_(short_story)); the site dates it 1898 (https://www.libraryofshortstories.com/storymetadata/the-storm). Its "Emancipation" and "The Locket" are dated 1969 by the site itself. All are left out, and so is Chopin's "A Reflection", which the site dates 1899 with no printing named.
- Translations need their own check. The site's five Kafka stories name Ian Johnston, a modern translator (storylist), so they are left out. The six Estonian tales of Friedrich Kreutzwald (translated by F. Löwe and Leonora Blanche Lang) are in no Project Gutenberg edition in English (its catalog, https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv.gz) and wait on a scan.
- The site's own work is its selection, blurbs, descriptions, ratings, reviews, covers, layout and code; it claims "the website itself and the reviews". None of that is taken. Its transcriptions add little of its own beyond the lined-out slurs, but it names no edition for them, so a text taken from it could not be held to a book the way every parable is.

### Is taking texts from it allowed, and polite?

- Allowed, narrowly: it lets anyone redistribute a story that is public domain in their country, and robots.txt bars no one.
- Not the right source all the same: no edition is named, some texts are edited, and copying one person's hand-made transcriptions in bulk, or his selection, would take his work rather than the public domain's.
- So: the site is used as a reading list only. Titles, authors and years of first publication (facts) were read from its catalog once; no story text, blurb, description, rating or review was copied. Each story is taken from a public-domain edition named on its page. The owner may want to thank the site on the stories list (it asks to be linked to); that is a decision below.
- What this study fetched from it: robots.txt, the home page, the sitemap, three page shells, two scripts, the catalog and one story record, eleven requests with a plain User-Agent ("GuerillaType-research/1.0"), seconds apart.

## 2. The list

`notes/data/short-stories-candidates.tsv` has every one of the 1,099 records: status, care, author, title, year of first publication and word count (both from the site), the Project Gutenberg ebook and its title, the translator the ebook names, the reason, a scan of the edition for slurs, the site's content warning, and the link to the site's record.

### How it was made

1. The site's catalog (https://www.libraryofshortstories.com/storylist).
2. Out as other kinds: 105 poems and 30 Aesop fables (the site has 287 parables already).
3. Out as not clearly public domain in the United States (174): first published 1931 or later (160), no year given (13; some may be fine, none was checked), the Kafka translations, and Chopin's stories first printed in 1969.
4. Every other story was looked for in Project Gutenberg, whose ebooks are "confirmed as not protected by copyright in the U.S. unless a copyright notice is included" (https://www.gutenberg.org/policy/license.html). From its catalog (https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv.gz, one download), 169 collections and single stories by these authors were downloaded from the gutenberg.pglaf.org mirror, a few seconds apart, along with the library's own book texts in `src/content/books/`. A story counts as found when a line of the author's ebook is its title, or when the ebook is the story alone.
5. Each story found was scanned for slurs over about its own length after its heading, and the site's content warnings were added. The scan is rough: it reads "chink" in "a chink of light" and cannot see a slur the edition spells out of its word list. A person reads each flagged story before it goes in.

### Counts

| Status | Stories | What it means |
| --- | ---: | --- |
| candidate | 544 | first published before 1931, found in a named Project Gutenberg edition |
| of which no care | 503 | 50 authors, 147 ebooks, 2,376,886 words by the site's count |
| of which care | 32 | a slur or two in passing, or the site's warning; the owner's call |
| of which held back | 9 | built on contempt for a people, or many slurs |
| unverified | 246 | public domain by date, but in none of the 169 ebooks checked |
| not clear | 174 | left out (above) |
| other kind | 135 | poems and fables |

The 503 by author: Arthur Conan Doyle 64, H. G. Wells 37, Anton Chekhov 29, Edgar Allan Poe 25, G. K. Chesterton 23, Lord Dunsany 23, Guy de Maupassant 21, Saki 18, Ambrose Bierce 16, Henry Lawson 16, James Joyce 15, Aleksandr Kuprin 14, Algernon Blackwood 13, Hans Christian Andersen 12, Richard Connell 12, H. P. Lovecraft 11, Mark Twain 11, Agatha Christie 10, L. M. Montgomery 10, Brothers Grimm 9, and 31 more with 1 to 8 each.

Lengths of the 503 (the site's counts): 17 under 1,000 words, 144 from 1,000 to 2,500, 140 from 2,500 to 5,000, 174 from 5,000 to 10,000, and 28 over 10,000. The median is 3,874 words.

Things to know about the 503:

- At least 63 are already typeable as chapters of library books: Dubliners (15), The Adventures of Sherlock Holmes (12), The Innocence of Father Brown (12), The Memoirs of Sherlock Holmes (11), Just So Stories (9) and four more.
- 95 are translations. 65 come from ebooks that name the translator: Constance Garnett's Chekhov and Dostoevsky, the 1903 Maupassant of A. E. Henderson, Albert M. C. McMaster, Mme. Quesada and others, Rosa Savary Graham's Kuprin (A Slav Soul), Claud Field's Gogol, Aylmer Maude's Tolstoy. 30 come from ebooks that do not name one (Grimm, ebook 2591; Andersen, 1597, 27200, 32571, 32572; Dostoevsky, 40745; Tolstoy, 243; Chekhov, 1944). Project Gutenberg's clearance covers them in the United States, but the printed edition is named before any of them is imported.
- A title in a contents line counts as found. The import script throws when a story's heading is not followed by its text, so a wrong match stops at import.
- Word counts here are the site's. The pilot counts its own from the edition: 2,077 for The Gift of the Magi (site 2,057), 6,624 for The Lady with the Dog (site 6,758).

Famous stories not on the list:

- The Most Dangerous Game (Richard Connell, Collier's, 1924) is public domain in the United States but in no Project Gutenberg ebook; it would come from a scan of the magazine (the site's record links none: https://www.libraryofshortstories.com/storymetadata/the-most-dangerous-game). Most of the 246 unverified are like it: magazine stories by Flora Annie Steel (34), Lovecraft (25), Kuprin (20), Blackwood (11), Wells (10) and others, waiting on a named scan or another ebook.
- 2BR02B and Lamb to the Slaughter: after 1930, left out.

### Care

Held back, until the owner says otherwise:

| Author | Story | Year | Ebook | Scan of the edition | The site's warning |
| --- | --- | ---: | ---: | --- | --- |
| F. Scott Fitzgerald | The Ice Palace | 1920 | 4368 | three slurs | Use of Slurs |
| F. Scott Fitzgerald | The Offshore Pirate | 1920 | 4368 | five or six slurs | Use of Slurs |
| H. G. Wells | The Purple Pileus | 1896 | 42989 | none | Abuse Apologism |
| H. P. Lovecraft | The Lurking Fear | 1922 | 70486 | none | Eugenics |
| Jack London | The Unparalleled Invasion | 1910 | 1075 | none | Heavy Racism |
| Richard Connell | Mr. Braddy's Bottle | 1922 | 37430 | one slur nine times | none |
| Robert E. Howard | Red Shadows | 1928 | 70570 | none | Racism |
| Robert E. Howard | The Moon of Skulls | 1929 | 77605 | none | Racism |
| W. Somerset Maugham | Honolulu | 1921 | 26854 | three slurs | none |

Care, each the owner's call (a slur or two in passing, or the site's warning): The Adventure of the Cheap Flat (Christie); The Wendigo (Blackwood); The Adventure of the Three Gables (Doyle); The Curious Case of Benjamin Button and The Diamond as Big as the Ritz (Fitzgerald); The Wrong Shape (Chesterton); Aepyornis Island, In the Avu Observatory, The Argonauts of the Air, The Flying Man, The Plattner Story, The Remarkable Case of Davidson's Eyes, The Triumphs of a Taxidermist and Through a Window (Wells); Pickman's Model and The Picture in the House (Lovecraft); He'd Come Back (Lawson); A Day's Lodging, A Piece of Steak, That Spot, The Night-Born and To Build a Fire (London); According to Their Lights, The Coming-Out of Maggie and The Ransom of Red Chief (O. Henry); The Battle of Washington Square, The Last of the Flatfeet and The Unfamiliar (Connell); How the Leopard Got His Spots (Kipling); An Unwritten Novel (Woolf); Rip Van Winkle (Irving). The table lists the words found in each.

Désirée's Baby (Chopin), one of the pilot five, is marked care for another reason: race and slavery are its subject, and it uses the period's words for race ("negroes", "quadroon") but no slur. It is taught for what it says against racism; whether it stays is the owner's call.

The word filter (`src/assets/js/engine/wordfilter.js`) never touches a public-domain book, so a story goes in whole or not at all.

## 3. The fit

### How parables, poems and books work now

- Parables and poems: all of a kind in one JSON file (`src/data/parables.json`, `src/data/poetry.json`) that the practice page fetches whole (`/data/parables.json`, in `src/assets/js/pages/practice-boot.js`, the `state.mode === "parable"` branch). A parable is typed as one block, its moral as a second; a poem line by line; both keep a resume spot by character offset (`engine/resume-spot.js`). Item pages are `src/parable-detail.njk` and `src/poem-detail.njk`, lists `src/parables.njk` and `src/poetry.njk`; `scripts/gen-og-images.mjs` draws one card per item into `og/parable/` and `og/poem/`. Each item costs 2 files: its page and its card.
- Books: one JSON per book in `src/data/books/`, split at build time into an outline and parts of up to 64 KB (`scripts/lib/book-parts.mjs`), so the practice page fetches one chapter's part. The page (`src/library-detail.njk`) holds the first 40,000 characters so it reads without a script. The practice page types a page of six paragraphs at a time, marks each paragraph typed, goes on to the next page, and Continue typing returns to the place (book mode in `practice-boot.js`). A one-chapter book costs 5 files: page, card, the JSON, its outline and one part. The Yellow Wallpaper and Bartleby are short stories already kept this way.

### Recommendation: a Short stories kind, in the book format

- Stories are too long for parable mode. The median candidate is 3,874 words, about 97 minutes at 40 wpm; 202 are over 5,000 words. Typed as one block they would be one run of an hour or more, and all of them in one file would be about 14 MB for the practice page to fetch.
- They need what book mode already has: pages, a mark on each paragraph typed, the next page, and Continue typing.
- They should not go on the library's list of books: 503 stories would outnumber its 271 books, and its filters (genre, era, length) and its "1 chapter" line are made for books.
- So: a kind of its own, listed at /stories/ with pages at /stories/<slug>/, stored and typed as a book. One chapter for a story, or one per numbered section (The Lady with the Dog has four), each with `source` and `sourceRef` like a parable, and the story's length in words on its page.

### What it costs

- Files: 5 a story (page, card, JSON, outline, one part; a story over about 11,000 words takes a second part). The pilot added 20 files for five stories without cards. A build without cards is 6,675 files today (`OG_SKIP=1`, this branch); the last full build in the main checkout drew 3,639 cards; so a full build is about 10,300 files. All 503 stories add about 2,550, to about 12,850, under the 20,000 Cloudflare Pages allows. A list page and a few shared files add a handful.
- Size: the five pilot stories (15,850 words) take 513 KB in `_site`, about 32 bytes a word, and a card is about 75 KB (271 book cards take 20 MB). All 503: about 76 MB of pages and data and 38 MB of cards. In the repository a story takes about 13 bytes a word (`src/content/stories/` and `src/data/stories/`), about 31 MB for all 503; the books already take 349 MB there.
- Build time: 503 more pages and 503 more cards; cards are drawn only when their source changes.

## 4. The pilot

On this branch only. Nothing changes on the live site unless a build sets `GT_STORIES=1`.

- `scripts/import-short-stories.mjs`. `--fetch` reads each story's Project Gutenberg ebook (downloaded once into `.cache/short-stories/`, which git ignores, a few seconds apart, and only read) and writes the story as the ebook prints it, line for line, to `src/content/stories/<slug>.txt`. A plain run turns those into `src/data/stories/<slug>.json` in the book format. `--check` writes nothing and fails if a JSON differs from its text, holds a character a plain keyboard cannot type, or takes a slug a library book has.
- How a text is written down, by print conventions only, as the parables are (`scripts/lib/aesop-editions.mjs`): the transcriber's `_italics_` marks dropped; curly quotes straight; an em dash two hyphens, as the parables have it (the books have one); an ellipsis three periods; an accented letter the plain letter, as the books have it ("beret", "Valmonde"); the opening word a printer set in capitals in ordinary case ("IT was said" to "It was said"); lines joined within a paragraph; the edition's paragraphs kept, never split or merged; a Roman numeral on its own line opens a section, which becomes a chapter. The spelling and the punctuation are the edition's.
- Each JSON carries `kind: "story"`, title, author, year of first publication, `firstPublished`, `source` (shown on the page), `sourceRef` (the ebook and the edition's title for the story), `edition` (the printed book), `home` (`/stories/<slug>/`), word count, and the chapters.
- `src/_data/stories.js` gives the stories to the build only with `GT_STORIES=1`. `src/story-detail.njk` makes /stories/<slug>/. The book page's body moved into `src/_includes/partials/book-reader.njk`, shared by books and stories; a book's page comes out the same (compared on Bartleby). A story's header shows its length in words and its edition, and hides the chapter list when there is one chapter.
- `eleventy.config.js` no longer copies `src/data/stories/` as itself; with the flag it copies each story to `/data/books/<slug>.json` and writes its outline and parts there, so the book reader and book mode read it like a book. Item pages for stories get the item page styles.
- The outline carries `home`, and the practice page sends a reader back to it at the end of a story and from "Back to chapter list" (`bookHome` in `practice-boot.js`). Books carry no `home` and still go to /library/<slug>/.

### The five

| Story | Author | First published | Edition | Ebook | Words | Parts | Paragraphs | Longest paragraph |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| The Gift of the Magi | O. Henry | 1905 | The Four Million (New York: McClure, Phillips & Co., 1906) | 2776 | 2,077 | 1 | 44 | 803 characters |
| The Tell-Tale Heart | Edgar Allan Poe | 1843 | The Works of Edgar Allan Poe, The Raven Edition, Volume 2 (New York: P. F. Collier & Son, 1903) | 2148 | 2,146 | 1 | 18 | 1,601 |
| Désirée's Baby | Kate Chopin | 1893 | Bayou Folk (Boston and New York: Houghton, Mifflin and Company, 1894) | 46650 | 2,155 | 1 | 49 | 844 |
| The Necklace ("The Diamond Necklace" in the edition) | Guy de Maupassant | 1884 | The Complete Short Stories of Guy de Maupassant, translated by Albert M. C. McMaster, A. E. Henderson, Mme. Quesada and others (New York: P. F. Collier & Son, 1903) | 3090 | 2,848 | 1 | 122 | 1,018 |
| The Lady with the Dog | Anton Chekhov | 1899 | The Lady with the Dog and Other Stories (The Tales of Chekhov, Volume 3), translated by Constance Garnett, 1917 | 13415 | 6,624 | 4 | 125 | 1,496 |

Sources for the table: first printings from the site's records (https://www.libraryofshortstories.com/storymetadata/the-gift-of-the-magi, .../the-tell-tale-heart, .../desirees-baby, .../the-necklace, .../the-lady-with-the-dog; the Gift of the Magi record links a scan of the St. Louis Post-Dispatch of 10 December 1905). Editions: https://www.gutenberg.org/ebooks/2776, /2148 ("The Raven Edition"), /46650 (made from Internet Archive images), /3090 (translators in its header), /13415 ("The Tales of Chekhov, Volume 3", Constance Garnett). Printings: the Internet Archive has The Four Million, McClure, Phillips, 1906 (https://archive.org/details/fourmillion09henrgoog); Bayou Folk, Houghton, Mifflin, 1894 (https://archive.org/details/bayoufolk00chop); the Collier Works of Poe, 1903 (https://archive.org/details/bwb_C0-BSH-747_1); the Collier Complete Short Stories of Maupassant, 1903 (https://archive.org/details/completeshortsto1903maup); and The Lady with the Dog, 1917 (https://archive.org/details/ladywithdogando00chekgoog).

The pilot's Chopin story was going to be The Story of an Hour, but it is not in the site's catalog and no printing of it in a book in Chopin's lifetime was found; the only clean text found (https://en.wikisource.org/wiki/The_Story_of_an_Hour) has no scan behind it. Désirée's Baby, from Bayou Folk, took its place.

### Checks

- `node scripts/import-short-stories.mjs --check`: passes.
- `GT_STORIES=1 OG_SKIP=1 npm run build`, served with `python3 -m http.server 8784 -d _site`:
  - /stories/the-lady-with-the-dog/: title, "Anton Chekhov · 1899", "6,624 words · 0% typed", the edition line, chapters I to IV, "Page 1 of 4", the first paragraph in the reading face. /stories/the-gift-of-the-magi/: one chapter, list hidden.
  - Type this page went to `/practice/?book=the-gift-of-the-magi&ch=0&page=0`; the page showed the story and took typed keys ("3% complete" after 60 characters); its outline's `home` is /stories/the-gift-of-the-magi/.
  - `npm run book-reader`: 27 passed. `npm run book-chapters`: 22 passed. `npm run item-pages`: 107 passed, 10 failed, every failure a link-preview card that `OG_SKIP=1` does not draw.
- Without the flag the build has no /stories/ and no story data: 6,675 files.

### Not done in the pilot

- The /stories/ list page (search, author, length in minutes; a random story), its place in the Library menu, search (`src/assets/js/search.js` reads the books), and the sitemap's human page.
- Link-preview cards: `scripts/gen-og-images.mjs` and its worker know books by `bk:<slug>` from `src/data/books`; stories need their own source and an `og/story/` folder. Until then a story's page uses the default card.
- Words the practice page uses for books ("Return to the book's chapter index", the chapter list as "1. I"), the stats page's name for a story run, and the voice gate's coverage of the new pages.
- A gate, `scripts/check-short-stories.mjs`, holding every story to its excerpt and the excerpt to its ebook, as `npm run parables` does.
- A CHANGELOG entry when it launches.

## 5. The plan, and the owner's decisions

### Plan

1. The owner decides the questions below.
2. Name the printed edition for the 30 translations whose ebooks do not, and pick one edition per author where Project Gutenberg has two.
3. Import in batches by author, starting with the 503 that need no care: add each to `STORIES` in the import script with its ebook, edition and heading lines, run `--fetch`, read the excerpt's first and last lines, then build and check. A batch of 50 is a few hours, most of it reading the ends of excerpts.
4. Build the list page, the cards, search, the gate and the copy (above), then turn the flag into a normal build.
5. Later: the 246 unverified, from a named scan or another ebook, and the stories already in library books, if the owner wants them as stories too.

### How it relates to the Standard Ebooks work

Standard Ebooks "dedicates its own work to the public domain" (https://standardebooks.org/about), so its texts are as free to use as Project Gutenberg's, and it publishes short fiction collections for several of these authors. Another agent is studying it on `task/standard-ebooks`; that branch was not on origin when this was written, so nothing here depends on it. The import script reads a plain text between two heading lines; a Standard Ebooks source would need its own reader (its books are XHTML), and the page would name its edition the same way. Which source is the reference for a story is decision 4.

### The owner's decisions

1. Launch Short stories as a kind of its own at /stories/, stored as books and typed in book mode? Or put them in the library with the books, or not at all?
2. How many to start with: the 503 that need no care, a first batch (say the 100 best known), or fewer?
3. The 32 marked care and the 9 held back: which go in? Désirée's Baby is in the pilot and marked care.
4. Source per story: Project Gutenberg (the pilot), Standard Ebooks where it has the story, or a scan of the first printing?
5. Titles: the edition's ("The Diamond Necklace") or the one people know ("The Necklace", as the pilot has it, with the edition's in `sourceRef`)?
6. Dashes: two hyphens for an em dash, as the parables and the pilot have it, or one, as the books have it?
7. Credit to the Library of Short Stories: a line and a link on the stories list ("Many of these were chosen from the Library of Short Stories"), or none? Its titles, authors and years were used; none of its texts or writing.
8. Stories that are already chapters of library books (at least 63): add them as stories too, or leave them in their books?
