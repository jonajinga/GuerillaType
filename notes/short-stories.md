# Short stories, 7 November 2026

The owner, 7 November 2026: "Look into grabbing short stories and what not from here: https://www.libraryofshortstories.com/".

## In short

- Launched on branch `task/short-stories` on 7 November 2026, after the owner's decisions (section 5): a Short stories section at /stories/ with 597 stories by 50 writers, each typed whole from a named public-domain edition, 440 from Standard Ebooks and 157 from Project Gutenberg. The first 535 came from the first pass; 62 more, which only Standard Ebooks has, were added on the owner's second decision the same day. All were first published before 1931.
- The Library of Short Stories (libraryofshortstories.com) was the reading list, nothing more. It says its stories are public domain in Australia and lets anyone pass on a story that is public domain where they live, but it names no edition for its texts and lines out slurs in some. Its titles, authors and years were read once from its catalog; none of its texts, descriptions, ratings or reviews was used. The stories list thanks it, with a link.
- A story is stored and typed as a book of one chapter (or one per numbered part): its page has the book page's reader, Continue typing, Type this page, the read mark and the reader link, and the practice page types it a page at a time with the place kept. Only the words differ ("Back to the story").
- No story carries a content note. The 41 notes written at launch were taken off the same day, on the owner's rule of 7 November 2026 that the site has no content notes anywhere (section 4, Content notes). 9 stories are left out because their translations could not be tied to a named edition (section 4).
- `npm run short-stories` (scripts/check-short-stories.mjs) holds every story to its saved source and the build to the list.

The research that led here is sections 1 to 3, as written before the decisions; section 2's counts are the first pass and section 4 says what changed when each story was imported.

## 1. The Library of Short Stories

### What it is

- A reading site for "classic short stories filled with adventure, horror, tragedy and fantasy. Read For Free, Anywhere, Anytime." Its home page names its author as Evan Lewis (`web_author`) and its locale as en_AU, and serves its images from Amazon's Sydney region. Source: https://www.libraryofshortstories.com/ (page head).
- Links: the footer of every page asks readers to pay the maker something, and some gold text links are paid links to other sites (https://www.libraryofshortstories.com/about). The footer reads "© 2020 - 2026" and "No A.I. used in this website" (every page).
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


## 4. The launch

### Where each story comes from

`scripts/lib/short-stories.json` lists every story: its slug, title, author, year and place of first publication (from the reading list's record, which it links), the reading list's word count, its content note, and its source.

- **Standard Ebooks (440 stories, 44 repositories).** Their own work on each edition is dedicated to the public domain under CC0 (https://standardebooks.org/about). Each repository was cloned shallow, blobless and sparse (its `content.opf`, `toc.xhtml` and `src/epub/text/` only) from https://github.com/standardebooks, one at a time with a pause of several seconds, never from their website's book files. A story is one file of a collection there, found by its entry in the collection's table of contents; 12 were found under another title ("The Reigate Puzzle" for "The Reigate Squires", "Hänsel and Grethel", "Letter Found on a Drowned Man", "The Little Soldier" for "Two Little Soldiers", and others), each compared with the Gutenberg text to be sure it is the same story ("The Frog Prince" is the same tale as Margaret Hunt's "The Frog-King, or Iron Henry", in her translation). The manifest records the repository, the file and the commit it was read at.
- **Project Gutenberg (157 stories, 63 ebooks)**, where Standard Ebooks does not have the story. The manifest records the ebook, the line of its text where the story's heading is and the line where the next story's heading is; the import refuses to run if either line has changed. A few ebooks needed a hand: a start that was a book's title page (The Man That Corrupted Hadleyburg, Was It Heaven? Or Hell?), a story's own front matter to skip (The Willows, The Wendigo, To Be Read at Dusk and four more), and a printer's colophon or "THE END" to stop at.
- **The 28 translations whose ebooks named no translator** (the first pass said 30): 12 now come from Standard Ebooks translations it names (9 Grimm tales in Margaret Hunt's, 2 Chekhov stories in Constance Garnett's, 1 Tolstoy); 7 Andersen tales come from *Hans Andersen's Fairy Tales*, First and Second Series, edited by J. H. Stickney (Boston: Ginn and Company, 1914; Project Gutenberg ebooks 32571 and 32572), whose title page names the edition though not the translator; and 9 are left out:

| Left out | Author | Why |
| --- | --- | --- |
| Bobok, The Dream of a Ridiculous Man, The Heavenly Christmas Tree, An Honest Thief | Fyodor Dostoevsky | only in Project Gutenberg ebook 40745 (Books, Inc., "The World's Popular Classics"), which names no translator and no date; Constance Garnett's translations (1919) are not in Project Gutenberg or Standard Ebooks |
| The Nightingale, The Phoenix Bird, The Puppet-show Man, The Shirt-Collar, The Wicked Prince | Hans Christian Andersen | only in Project Gutenberg ebook 27200, which names neither its translator nor the book it was made from |

### How a text is written down

Every story goes through the Standard Ebooks importer's `typeable()` (scripts/import-standard-ebooks.mjs, merged from `task/standard-ebooks`): an em dash is "--", an en dash "-", quotes are straight, an ellipsis is "...", and an accent comes off its letter. A Standard Ebooks story goes through its `importBook()` whole, one file at a time; a Gutenberg story through the same rules in `pgChapters()`, which also drops the transcriber's `_italics_` marks, puts the opening word a printer set in capitals into ordinary case, and starts a new part at a line that is only a numeral ("IV", "CHAPTER IV", "Sec. 4", "4") or, in two stories, at the edition's headings in capitals. A paragraph over 500 characters is cut at a sentence end, as the library's books are. Verse in a story keeps its lines.

The title on the page is the one people know; where the edition's differs, the page says so ("where it is titled 'The Telltale Heart'"). Standard Ebooks modernizes some spelling ("seafront", "everyone"), so its texts differ in small ways from the old printings.

### Content notes

**Taken off, 7 November 2026.** The owner's rule, the same day: no content notes anywhere on the site. The 41 notes below were removed from `scripts/lib/short-stories.json`, from every story's file and from the story page (`partials/book-reader.njk` and its style), and `npm run short-stories` now fails if a story or its page carries one. The stories themselves stay, typed as their authors wrote them. What follows is the record of the notes as they were.

41 stories carried a note, written plainly and without spoilers, shown at the top of the page as "Content note: ...". The notes were written from each story's own text: every story was searched for slurs and period words for race, and each hit read in its sentence.

- 32 of the 41 stories the first pass marked care or held back have a note. The other 9 have none because their imported text has nothing that needs one: Mr. Braddy's Bottle (the first pass read "wop" as a slur; it is the sound of hands slapping a man's back, "Wop, wop, wop"), and The Argonauts of the Air ("political greaser", a flunky), The Battle of Washington Square, A Day's Lodging, In the Avu Observatory, The Plattner Story and The Remarkable Case of Davidson's Eyes (the first scan ran past the story's end into the next), Pickman's Model and The Curious Case of Benjamin Button (the Standard Ebooks text has no slur).
- 4 stories the first pass missed have one: The God of the Gongs (Chesterton), The Adventure of the Western Star (Christie), The Adventure of Wisteria Lodge (Doyle) and The Call of Cthulhu (Lovecraft). The owner kept all four, with their notes.
- 5 of the 62 added later have one: The Rats in the Walls (Lovecraft; the narrator's cat has a racial slur for a name), Measles, Sasha and The Jewess (Kuprin; antisemitic slurs and prejudice) and The Land Ironclads (Wells). The owner asked for The Rats in the Walls to be kept, with a note as careful as the others.

### What the site has now

- `/stories/`: the list, with a search and filters by author and by length (under 2,500 words, to 5,000, to 10,000, over), each row with its author, year, words and how far you are, and the thanks to the Library of Short Stories. In the Library menu, the phone's Library sheet, the site search ("Story") and the sitemap.
- `/stories/<slug>/`: the book page's reader (`src/_includes/partials/book-reader.njk`, shared with `/library/<slug>/`), with the story's words, where it first appeared, its edition linked (and no content note: see Content notes above), the reader link and read mark, and its link-preview card (`/og/story/<slug>.png`, drawn as a book's).
- The practice page and the reader: a story's outline (`/data/books/<slug>/index.json`) carries `home` and `kind: "story"`, so the practice page and the reader send the reader back to the story's page and the practice page says "story" where it said "book".
- The contact page takes a suggestion of a short story. The guide, the license page and THIRD-PARTY-NOTICES.md credit the sources.

### Files and size

Measured on the full build of this branch (`npm run build`, with the link-preview cards), after merging `task/wave5` (which holds 198 library books back as drafts, so the build is smaller than section 3 assumed):

- **11,236 files**, of which 4,057 are cards, against Cloudflare Pages' 20,000 a deployment (measured after the 62 were added). The stories are about 3,000 of them: 598 pages (the list and one per story), 597 cards, 1,803 data files (each story's whole file, its outline and one part, two for the longest) and the search list.
- **Size**: 47 MB of story pages, 43 MB of story cards and 37 MB of story data, of a 482 MB `_site`. In the repository, `src/content/stories/` (the saved sources) is 18 MB and `src/data/stories/` 21 MB.
- **Build time**: the full build took 12 minutes here with every card drawn afresh; a build where only stories change draws only their cards.

The same build passed `npm run short-stories` and the gates named in section 5.

## 5. Decisions taken, and what is left

The owner, 7 November 2026: a Short stories section at /stories/ as recommended; all 503 that need no care at once, and all 41 that need judgment, each with a short, plain content note where it applies (the notes were then taken off the same day, on the owner's rule that the site has none; section 4); Standard Ebooks first where it has the story, otherwise the named Project Gutenberg edition. The coordinator's defaults: the title people know, with the edition's in the source note; an em dash as "--"; a thank-you line naming the Library of Short Stories, with a link and no text from it; stories that are also chapters of a library book included as stories too.

Left for later, each the owner's call:

1. **Done: the 62 more stories Standard Ebooks has** were added on the owner's second decision (7 November): The Necklace, Cinderella, Little Snow-White, The Horla, The Outsider, The Music of Erich Zann, Winter Dreams, The Rats in the Walls, 20 of Kuprin's and the rest, from the same repositories, which were already cloned.
2. **The other 184 unverified stories** wait on a named scan or ebook (Flora Annie Steel, most of Lovecraft's magazine stories, Kuprin, Hodgson).
3. **The 9 translations left out** could come back from a named printing, such as Garnett's *An Honest Thief and Other Stories* (1919), from its scans.
4. **Updates from Standard Ebooks**: the manifest keeps the commit each story was read at; a run of `git ls-remote` per repository would show which have changed.

### Gates

On this branch's full build with the 597 stories, served on port 8784: `short-stories` 33 passed; `book-reader` 27; `book-chapters` 22; `item-pages` 117; `resume-spot` 21; `search` 67; `menu-coverage` 31; `bottom-bar` 102; `content-style` 143; `voice` 18; `typeable-census` 28; `word-filter` 22; `offline` 11; `css-split` 54; `og-images` 29; `og-meta` 65; `og-render` 122. None failed.
