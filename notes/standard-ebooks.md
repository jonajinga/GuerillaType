# Standard Ebooks: what it would take to use their books, 7 November 2026

The owner asked: "Look into grabbing all ebooks from this library: https://standardebooks.org/".

In short: we may use every Standard Ebooks book. Their own work is dedicated to the public domain under CC0, and the texts are believed to be in the U.S. public domain. The polite way to get them is from their public GitHub repositories, one book at a time, fetching only the text. Their website's feeds and bulk downloads are a perk for paying patrons, and their robots.txt asks AI agents not to fetch book texts or downloads from the website.

They have 1,541 books. 228 of ours are the same work there (168 of the 198 drafts and 60 of the 73 ready books), 15 more are inside one of their collections, and 28 are not there at all. That leaves 1,302 books that would be new to us. A pilot script turns one of their repositories into our book format. It was tried on Emma, Hamlet and Spoon River Anthology: every word of each came through in order, the chapter lists match the books, and the first page of each typed to the end in the browser. The pilot is behind a flag that the live build never sets.

Taking all of them is not a matter of running the script 1,541 times. The build would emit about 27,000 files against Cloudflare's 20,000, it already peaks at 1.4 GB of memory with a fifth of the text, and the books would add about 1 GB of JSON to a repository that is 300 MB today. Replacing the drafts is the easy, high-value part; the rest needs build changes first. The decisions are at the end.

Everything below was checked on 7 November 2026. Downloads went into their own empty folders and were only read, never run. Every request carried the User-Agent "GuerillaType-research/1.0" and nothing else about the owner.

## Costs of taking everything

The owner decided on 7 November 2026 to take all 1,541 books, to use the Standard Ebooks edition wherever we have the same book, to credit them, and to keep clearing saved progress silently when a book's structure changes. This is what that costs.

**Money: nothing, if the site stays under 20,000 files.** Cloudflare Pages' free plan allows 20,000 files a deployment (https://developers.cloudflare.com/pages/platform/limits/). Built as today, all the books would make about 27,200 files. Writing each book's text in larger parts (256 KB to 1 MB instead of 64 KB) brings the estimate to 14,900 to 17,500, under the limit, so no paid plan is needed. Larger parts mean a reader's first page of a chapter downloads more: up to a few hundred kilobytes, compressed in transit, instead of a few tens. If the count still came out too high, Cloudflare's limits page says paid plans "such as Pro, Business, and Enterprise" allow 100,000 files (same page). Pro is $20 a month billed yearly or $25 billed monthly (https://www.cloudflare.com/plans/). The Workers Paid plan, from $5 a month (https://developers.cloudflare.com/workers/platform/pricing/), is also a paid plan, but the limits page does not name it, so that would need confirming before paying for it. Standard Ebooks charges nothing for any of this; their texts come from GitHub, which is free for public repositories.

**The repository: from about 300 MB to about 600 MB.** I measured it: eight books' JSON, 9.4 MB raw, packs to 3.0 MB in git (31%). All 1,541 books are about 940 MB of JSON, so about 290 MB packed, added once. The 187 MB of Gutenberg JSON they replace stays in the history. Corrections Standard Ebooks makes later add only the changed bytes. GitHub asks for "ideally less than 1 GB" (https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github), so this fits. A fresh clone of the repository gets slower, about twice as long as today.

**Build time and memory.** Today a build without the link-preview cards takes about 1 minute 46 seconds and peaks at 1.4 GB of memory, holding 187 MB of book text. Holding 940 MB the same way could run out of memory, so the build will read each book's full text only to write its files and keep just the outline and first pages in memory for the pages. With that, I expect the build to take 5 to 10 minutes including about 1,300 new link-preview cards, inside Cloudflare's 20 minutes (same limits page). It will be measured, and the new gate checks it.

**The library page.** It lists every book on one page: 144 KB for 271 books, so about 800 KB for 1,550. It will show the books a page at a time, with search and the filters still working across all of them, and year and genre filled in from Standard Ebooks' own data for every book.

**The work.** About two to three weeks in all:
- replace our 243 books that Standard Ebooks has, check each, credit them, and fix plays and verse on the practice page: 5 to 8 days;
- the build changes and the library list: 3 to 5 days;
- import the other 1,302 books and check them: 3 to 5 days, most of it waiting on a polite download pace and reading the checks;
- the update script: 1 day.

## Phase 1, done: every book we had, from their edition

Done on branch task/standard-ebooks, 7 November 2026, after the owner's decision (take everything, always use their edition where they have our book, credit them, keep the silent clearing of marks). Phase 2, the other 1,302 books, is held until the coordinator says to start it; its plan is the next section.

**What came in.** 246 books are now the Standard Ebooks editions, 27.9 million words of source in 10,742 chapters and 677,893 paragraphs:

- 225 of our books that are the same work there, drafts and ready books alike (Emma, Hamlet, War and Peace, Ulysses, every play and every book of verse they have);
- 12 works we had alone that they publish inside a collection, taken out of it so the book stays the one we had: Bartleby and Billy Budd (Melville's Short Fiction), Common Sense (Paine's Essays), Civil Disobedience (Thoreau's Essays), the Apology and the Republic (Plato's Dialogues, Jowett's introductions left out as before), Heart of Darkness and Typhoon (Conrad), The Legend of Sleepy Hollow (The Sketch Book), The Call of Cthulhu (Lovecraft), Taras Bulba (Gogol), and The Man in the Iron Mask (Part III of The Vicomte de Bragelonne);
- 3 of our story collections replaced by their fuller ones: Poe's Short Fiction for Tales of Mystery and Imagination, Gogol's Short Fiction for The Overcoat and Other Stories, Wells's Short Fiction for The Country of the Blind;
- the Greek plays as they publish them, one to a book: Oedipus Rex (in place of our Oedipus Trilogy, at its address oedipus-rex), Antigone and Oedipus at Colonus, and Agamemnon, The Libation Bearers and The Eumenides. The Oresteia's file held Agamemnon alone, so /library/oresteia/ now leads to /library/agamemnon/; turn-of-screw, a second copy of turn-of-the-screw, leads there.

The library has 274 books. 28 Standard Ebooks does not have stay Project Gutenberg texts; their em dashes, which our ingest had made "-", are now "--" like the rest (`scripts/fix-book-dashes.mjs`, changed in place, paragraph counts untouched, so their marks stay). Of the 198 drafts, 20 remain, all books Standard Ebooks does not have; Metamorphosis among them for a second reason: Project Gutenberg marks David Wyllie's translation "Copyrighted" (https://www.gutenberg.org/ebooks/5200), so it is not a public-domain text, and Standard Ebooks has no public-domain translation of it.

**Every word checked.** `scripts/import-standard-ebooks.mjs` reads each repository's body matter twice: once into our book, and once on its own, every text node less headings and note markers. The two word lists are walked side by side. A book with more than 1 word in 2,000 missing or added is refused. All 246 passed: 0 words missing in all, and 10 added (a speaker's name set before each of several lines spoken together, which the source writes once, and a "x" for a times sign). Each book's source block holds the counts and a fingerprint of its words, which `npm run standard-ebooks` checks.

**What the import does with their markup**, beyond the pilot: a persona cell naming several speakers over as many rows gives each row its speaker (Shaw's people speaking together); a sung strophe keeps its label ("Strophe 1") on a line of its own; a table keeps its caption (the Bishop's household accounts in Les Miserables); a chapter titled "Stave I: Marley's Ghost" is titled "Marley's Ghost", as the library had it; superscript and subscript figures, vulgar fractions, guillemets, the figure dash and the horizontal bar are made typeable. Seven symbols stay as content and are pinned in the typeable census: Twain's upside-down type in the Camelot newspaper, Sterne's and Dickens's pointing hand, a square root, a Greek semicolon, and the mark that ends Ithaca. Standard Ebooks sets the Dancing Men's cipher as pictures, and pictures are not typed, so that story now reads "the following" with nothing after it. 

**The site.**
- Pages are cut by length (`pageStarts` in `engine/book-structure.js`): a page takes whole paragraphs until it costs 2,000, a paragraph costing its length but each line at least 60. A prose page is four or five paragraphs; Hamlet's first page went from 216 characters to 1,366. The outline carries each chapter's page starts, so the book page, the reader, the practice page and its first paint agree. A text of your own still has six paragraphs to a page.
- A stanza's lines sit close together on the practice page, with the gap between stanzas (`tt-paragraph--joined`), and show as lines on the book page and in the reader.
- Every book page names its source: "Translated by Constance Garnett. Text from the Standard Ebooks edition, which its makers dedicate to the public domain.", with the link, and "of Dialogues" for a work taken from a collection; a Gutenberg book says "Text from Project Gutenberg." /license/, the library's description, the human site map and THIRD-PARTY-NOTICES.md credit them, and /license/ links their home page.
- Saved marks in a book whose chapters or paragraph counts changed are cleared when its page opens, silently, by the existing rule.

**Updates.** `node scripts/sync-standard-ebooks.mjs check` asks each repository for its latest commit (one `git ls-remote` each, a second apart) and lists the books whose edition moved on, then reads the open new-releases feed for books we lack. `fetch --sources <dir> --changed` clones those again, text only, a pause between; `import --sources <dir> <slug ...>` brings them in, checked. Monthly is plenty.

**Measured.** An OG_SKIP build takes 1 minute 56 seconds here and writes 7,550 files; a full build, link-preview cards included, takes 7 minutes (420 seconds) and writes 11,191 files, 3,641 of them cards (`npm run standard-ebooks -- --build`), against Cloudflare's 20 minutes and 20,000 files. The book JSON is 177 MB, compact, where the Gutenberg JSON was 187 MB indented.

**Gates passed:** standard-ebooks (new), book-reader, book-chapters, book-drafts, resume-spot, read-mode, typeable-census, search, content-style, voice, offline, css-split, and on the full build og-images, og-meta, og-render and item-pages.

## Phase 2, step 1 done: a build that holds every book

Started on the owner's word of 7 November 2026 ("everything as soon as possible, all of Standard Ebooks"). Done and gated before any new book came in (commits a901574 and 27eeb50):

- **Outlines in the build.** `src/_data/books.js` keeps each book's outline (chapter titles, paragraph counts, page starts) and the first chapter's opening pages, read one file at a time; the full text is read only by `scripts/lib/book-parts.mjs`, which writes the parts.
- **No whole files, bigger parts.** The site no longer ships `/data/books/<slug>.json`; the book page, the practice page, the reader and the share card read the outline and the part that holds a chapter. Parts are 256 KB (were 64 KB). On the 274 books of phase 1 the full build fell from 11,191 files to 8,768, link-preview cards included.
- **The list a hundred to a page**, /library/, /library/page/2/ and on, with search and the filters reading every book from /data/library.json.
- **Year and genre by one rule** (`scripts/lib/book-facts.mjs`): the curated row in `bookMeta.js`, else the edition's colophon ("was written circa 441 BCE") and Standard Ebooks' `schema:genre`. New genres to filter by: science fiction, fantasy, short stories, poetry, nonfiction, lives and memoirs, travel.
- **A fix to phase 1:** the share card for a book page still cut six paragraphs to a page, so a card could show another page than the one typed. `lib/og/resolve.js` now cuts by length, and og-render holds its copy of the rule to the practice page's for every chapter of every book.
- **Measuring the build on a shared machine.** The full build took 420 seconds alone, and 2,481 seconds by the clock while other sessions built on the same four processors (load 30). The gate now prints the build's processor time and the load beside the clock, since Cloudflare's build runs alone.

## Phase 2, step 2 done: every Standard Ebooks book

**Fetched politely.** All 1,541 repositories were cloned from GitHub one at a time, two seconds apart, shallow, blobless and sparse (the text only): 1.9 GB, deleted once the import checked out. Nothing came from their website's book addresses or patron feeds. One repository was not at the name its address gives (Grimmelshausen's Simplicissimus, 404).

**Imported and checked.** 1,552 books from Standard Ebooks are in the library: the 246 of phase 1 and 1,306 new ones, under slugs from their addresses (`the-red-house-mystery`; the author's surname added where two share a title, `short-fiction-chekhov`). The collections we took one work from are in whole as well (`short-fiction-melville`, `dialogues-plato`). Every book passed the word check: 155,046,830 words of source, 13 not in the books. Two are left out, each with its reason in `scripts/lib/standard-ebooks-map.mjs` (`excluded`): the Tractatus, written in logical notation a keyboard cannot type, and the Simplicissimus, not found. With the 28 Gutenberg books, the library has 1,580 books, 1,560 of them on the site (the 20 drafts stay held back).

**What the import learned on the way**, each found by the word check or by comparing each book with Standard Ebooks' own word count:
- the body of a book is found from the table of contents' landmarks, not each file's own mark: The Protestant Ethic's chapters are marked front matter because they sit inside parts, Shaw's Short Plays mark nothing, and Lavengro has an afterword marked back matter between its two books (the first rule lost The Romany Rye, half the book, on both sides of the check at once, which is why the word count against theirs was added);
- a dictionary entry or list item that holds a dialogue is read as blocks (The Devil's Dictionary);
- a speech with a stage direction before a song keeps both (June Moon, The Hairy Ape, The Playboy of the Western World);
- a speaker cell may be unmarked but hold marked names ("Ancient and Dame together", in the Noh plays);
- "persona" is matched as Standard Ebooks' exact term, not as part of "personal-name", which had made a table of clues in The Prisoner in the Opal read as a play;
- a picture's caption goes with the picture (The Beggar's Opera's tunes are printed scores);
- MathML is read inline (Babbage);
- more symbols typed as their plain forms (a ratio's colon, the multiplication cross, ⅟, an arrow, single guillemets, invisible maths operators, and The Avenger's long s set as an integral sign), and 26 content symbols pinned in the typeable census, each read in its book (an apothecary's ℞, Pepys's ✓, Spanish ¿, a Sanskrit verse's dandas, the signs of Topsy-Turvy).

Two phase-1 books changed with these rules: King Lear (a letter's signature now joins its letter, one paragraph fewer) and Joan of Arc (its source block only). King Lear's typed marks will be cleared once, by the existing rule.

Books whose text is well under Standard Ebooks' own count were read and are right: their editions carry long front or back matter we leave out, as the readiness rules allow (Shaw's prefaces, the commentary in The Art of War and the Tao Te Ching, the answers at the back of A Tangled Tale).

## Phase 2, measured: the whole library built

On branch task/standard-ebooks after merging task/wave6 (now main, with the short stories) and task/style-review (the owner's typography), with every book imported again under the style rule (commit eb57398):

- **Files:** 18,479 in the full build, against Cloudflare Pages' 20,000 on the free plan; 5,544 of them link-preview cards, 6,891 the books' and stories' outlines and parts, 1,576 the library's pages. That leaves about 1,500 files of room: Standard Ebooks releases about 15 books a month, a few files each, so years; raising `PART_BYTES` from 256 KB to 1 MB would win back about 1,500 more if it is ever needed. No paid plan is needed.
- **Build:** 586 seconds by the clock, 1,510 seconds of processor time, at a load of 9.6 on four processors; Cloudflare allows 20 minutes. The build's memory peaked at 1.9 GB.
- **Output:** 1.5 GB in `_site`.
- **Books:** 1,580 in the library, 1,560 on the site: 1,552 from Standard Ebooks (155,046,830 words of source, 8 not in the books) and 28 from Project Gutenberg, 20 of them still drafts.
- **Two slugs** the short stories already had were given to books: the-alchemist-jonson and the-red-room-strindberg; the gate refuses a clash now.

## Wave 8: the file count, covers and bare titles

Merged into task/wave8 with wave 7 (8 November 2026), which brought cover pictures for books, stories and parables (1,152 files) and the rest of that wave.

**The file count.** With every book and wave 7's covers, the full build came to 19,649 files: 300 from the 20,000 Cloudflare Pages allows on the free plan, too close. The ways to win files back, and what each costs a reader:

- Larger parts. `PART_BYTES` at 384 KB would save about 1,150 files, at 512 KB about 1,750, at 1 MB about 2,400 (computed from the books' chapters, as the build then stood). Every long book's chapter would then wait on up to 1.5, 2 or 4 times the bytes before its first page shows.
- Dropping the covers' JPEG fallback (384 files) or the backgrounds' (231): a browser without AVIF would lose the pictures.
- One part in the outline. 998 of the 2,157 books and stories have a single part, and every reader fetches the outline and then a part. Carrying that part in the outline (`text`, scripts/lib/book-parts.mjs) saves those 998 files and costs nothing: a short book or story now loads with one request instead of two, and a long book is as it was.

The third was taken (commit 2ed3ab0). The full build is now **18,651 files**, 5,544 of them link-preview cards: 1,349 under Cloudflare's 20,000, 849 under the gate. `npm run standard-ebooks` fails at 19,500, 500 under the limit, so it fails while there is still room to act, and counts the cards a build made with `OG_SKIP=1` would draw, so either build gives the true count. Standard Ebooks releases about 15 books a month; a new book costs about four files (its page, its outline, a part or two, its card), so about 60 a month, and the gate has about 14 months of room. When it fills, 384 KB parts are the next step: with single parts in the outline they would save about 1,480 files (512 KB about 2,380, 1 MB about 3,360), at the smallest cost to a long book's first page.

**Build time.** A full build from nothing, every card drawn and every page minified, as Cloudflare runs it: 550 seconds (9 minutes 10 seconds) by the clock, 1,616 seconds of processor time, at a load of 6.8 on four processors (`npm run standard-ebooks -- --build`). Cloudflare allows 20 minutes.

**Covers for the new books: none yet.** Wave 7's covers (scripts/fetch-covers.mjs, notes in its header) are keyed by the Standard Ebooks repository a book is typed from, so a book shares the cover of the edition it came from. The 246 books of phase 1 and the collections the short stories come from have one: 282 of the 1,560 books on the site. The other 1,278 have none, 1,270 of them Standard Ebooks editions.

- Their licence allows it. Each repository's own `LICENSE.md` says "The source text and artwork in this ebook are believed to be in the United States public domain" and that its makers "dedicate their contributions to the worldwide public domain via the terms in the CC0 1.0 Universal Public Domain Dedication"; its Uncopyright page says the same of "the writing and artwork in this ebook" (read again on 8 November 2026 in a-a-milne_the-red-house-mystery at commit 361197b, from raw.githubusercontent.com, two requests). fetch-covers.mjs checks both files for every repository before it uses a picture.
- The file count does not allow it as things are. The same method writes three files a cover (an AVIF and a JPEG for the page, a WebP thumbnail): 3,810 files for 1,270 books, which with today's 18,651 is 22,461, over the limit. With 512 KB parts it would be about 20,080, still over; only 1 MB parts would make room (about 19,100, 400 under the gate), at four times the bytes before a long book's chapter shows.
- The fetch is large: 1,270 sparse clones, each bringing a 1400 by 2100 cover.jpg, about an hour at the polite pace and a gigabyte or so on disk while the pictures are cut.

So the new books show no cover, as the 28 Project Gutenberg books always have: on the book page the details start where the picture would be, and in the list and in search results the thumbnail's space stays empty, so the titles still line up. What remains, for the owner to choose:

1. One file a cover instead of three: the page picture as AVIF only (browsers without AVIF see no picture), and the list's thumbnail drawn from the same file. 1,270 files: with 384 KB parts as well, about 18,440 in all.
2. Thumbnails as one sheet per list page instead of a file each.
3. Covers on a paid Cloudflare plan (100,000 files) or in R2, outside the deployment.

**Bare titles.** Standard Ebooks names many collections by their kind: 67 books are "Short Fiction", 31 "Poetry", 4 "Essays". The title stays as they give it, and where it stands without its author it is "Poetry, by John Keats" (lib/book-title.js): the practice page's way back, heading and tab, the reader's way back and tab, and the title over the excerpt on a shared run's card. The reader's heading has the author under it and the practice page's caption has the author beside it, so both keep the bare title. Which titles is computed: any title two authors in the library share (this catches The Duel and Suspense as well), and a short list of names of a kind of writing (Fables, Short Works, Essays ...). The build writes `alone` into those books' outlines only; `npm run standard-ebooks` holds every outline to the rule.

## Every cover, and every cover as a background (8 November 2026)

The owner chose option 2 above on 8 November 2026: "Go with combined thumbnail sheets for the cover problem and get the rest of the covers on the site live", and added: "Any book cover on the site should be available as a background as well." Done on branch task/all-covers.

**Fetched.** The covers of all 1,540 Standard Ebooks repositories the books and stories are typed from, the 1,270 new ones and the 270 already here again (for a larger cut), by `scripts/fetch-covers.mjs`: one shallow, blobless, sparse clone at a time from github.com (the picture, LICENSE.md, the Uncopyright and Colophon pages and content.opf), two seconds apart, with the User-Agent "GuerillaType-covers/1.0 (+https://guerillatype.com/contact/)" and nothing else; nothing from standardebooks.org. Each clone was deleted once read, and each original once cut, so the scratch folder stayed under 250 MB. Every repository's LICENSE.md and Uncopyright carried the wording the script requires (artwork believed to be in the US public domain, their contributions CC0); none failed. Eight covers were fetched a second time: six whose file came out over 100 KB at the lowest quality the first cut allowed (now cut lower, at most 95 KB), and two whose colophon ran on past the artist's name into another sentence, which the script now stops at. The Aesop pictures were cut again from Project Gutenberg's two HTML editions, one download each. The 8 Project Gutenberg books on the site, and the 157 stories typed from Gutenberg, have no cover: the script has no public-domain source for them. 169 parables have no picture, as before: neither illustrated edition drew their fable.

**One file a cover.** A cover is one AVIF, 1000 by 1500, quality 32 at effort 3 (stepped down if over 100 KB): 30 KB on average, 49 MB for all 1,654 pictures. It is the picture on the book's page (shown at 120 by 180) and the background (cut to fill the window, so a 1920-pixel screen shows its middle band at about twice its pixels, which the default dimming hides; a phone held upright at 2x shows it at its own size). WebP of the same picture was twice the size (113 KB against 58 KB at 1000 by 1500 for The Red House Mystery), and the site already relies on AVIF for the backgrounds, so AVIF; a browser without it (Safari before 16) shows no cover, as it shows no background but the JPEG of a museum picture. An Aesop picture keeps its scan's size (at most 1500 on its longer side, never made larger). The JPEGs and the separate thumbnails are gone.

**Thumbnail sheets.** The build packs the thumbnails into sheets of a hundred, ten to a row, from a small cell kept for each picture in `scripts/lib/cover-cells/` (96 by 144, WebP, not deployed): `lib/cover-sheets.js`, called from `src/_data/coverSheets.js`, so the sheets follow the lists as built. One sheet per library page (100 books), one for the stories' 41 covers, two for the parables' pictures, and for the background picker 16 larger ones of the covers and 2 of the parables' pictures: 37 in all. A cell is drawn at twice its shown size (64 by 96 for a list's 32 by 48; 96 by 144 for the picker's 48 by 72), so it is sharp at 2x. A sheet's name carries a hash of its contents. A sheet of a library page is about 106 KB (page 1, 108,874 bytes), against about 127 KB for a hundred separate thumbnails of wave 7's size, and one request instead of a hundred. The library's search fetches a page's sheet only as a found row from that page comes near the screen. `.cache/cover-sheets/` keeps made sheets, so a second build copies them; making them all from nothing takes 33 seconds on this machine at a load of about 30 (37 sheets).

**Covers as backgrounds.** Settings, Look, Background lists every cover after the museum's pictures, in three groups: Book covers, Story covers (the collections the short stories come from; each such collection is a book too, and shows once, here) and Fable pictures: 1,499, 41 and 114, 1,654 in all. A cover's card shows its book's title and author beside its thumbnail; the search reads the title, the author, the painting and painter, and the other books or stories that show the same cover; Light and Dark pictures use each cover's tone, measured from its cell. The list (`/data/cover-backgrounds.json`, 93 KB gzip, 297 KB raw) is fetched only when the picker is drawn; a chosen cover's file is found through `/data/cover-files.json` (key to version, 22 KB gzip), so a page with a cover behind it fetches that and the one AVIF. The preference is `cover:<key>`. The dimming, blur, brightness, saturation and opacity work as on any picture, and the text colors are worked out as for a museum picture, for anything from white to black, so the contrast holds at the default dimming on every theme (check-sounds-backgrounds, on a light and a dark theme over Winnie-the-Pooh's cover). The credit shows under the picker, where a museum picture's does, and links the edition.

Random picture after each run gained A cover and Any picture or cover; Any picture stays the museum's pictures, and Off stays the default. The museum's pictures were chosen and cropped to fill a screen; a cover was made to stand upright on a book, and on a wide screen it shows a band across its middle, larger than its file. That is a fine thing to choose, but not a surprise to hand someone who asked for "any picture", and a random cover also needs the list of covers fetched first.

**Files.** Larger book parts were needed after all: about 19,190 files with 256 KB parts, over the 18,800 aimed at. `PART_BYTES` is now 384 KB: 2,254 part files where 256 KB wrote 3,736, and 343 more books carry their one part in their outline. Measured over every chapter of every book with more than one part, the part a chapter's first page waits on is 375 KB raw and 137 KB gzip at the median (it was 247 KB and 91 KB), 383 KB and 148 KB at the 90th percentile, and at most 726 KB and 273 KB (one chapter alone, as before). The full build is now **17,711 files**, 5,544 of them link-preview cards (counted by `npm run standard-ebooks` on a build without the cards, as it counts them), 2,289 under Cloudflare's 20,000; `npm run standard-ebooks` fails at 19,000 (it failed at 19,500), 200 over the 18,800 aimed at, about three months of new releases at five files a book (a page, an outline, a part, a card and a cover).

## The sync of November 29, 2026 (release 219)

The first monthly sync, by `scripts/sync-standard-ebooks.mjs` as its header describes. Every text came from github.com/standardebooks: shallow, blobless, sparse clones, one at a time with the tool's pause, into an empty folder outside the repository, read and never run, each deleted once its book was written. From standardebooks.org only the open new-releases feed was read, by the tool's `check`.

- **Check.** `git ls-remote` per repository, a second apart: 1,551 of the 1,552 editions had moved on (only The Conscience of a Conservative had not). Most of the moves are Standard Ebooks' own November passes over the whole catalog: new CSS boilerplate (14 and 23 November), paragraph-level lists converted to `<ol class="inline">` (23 November), word counts and colophons. The feed's 15 books held 6 the library lacked; the other 9 were already here, so the feed reaches back past the November import and no release was missed between.
- **New books (6):** Sir Nigel (arthur-conan-doyle/sir-nigel), A Fighting Man of Mars and The Cave Girl (edgar-rice-burroughs), With Edged Tools (henry-seton-merriman), The Duke of York's Steps (henry-wade) and Confessions of Zeno (italo-svevo/confessions-of-zeno/beryl-de-zoete), under the title part of their addresses; none clashes with a book, a retired slug or a story. Each passed the word check with nothing missing or added. Covers by `scripts/fetch-covers.mjs --only` for the six repositories; each LICENSE.md and Uncopyright carried the required wording.
- **Changed editions (1,551):** all imported again with `import --fetch --clean`, one clone at a time; none was refused. 1,487 changed only in their source block (the commit, and for some the transcribers, translators, word count or address). 58 changed in their text: corrections Standard Ebooks made (a word put back in A Damsel in Distress, a dozen misprints in A Bride of a Summer's Day, and so on), and numbered lists. Six colophons gave a new year (Two Years Before the Mast 1916 to 1840, Olney Hymns 1840 to 1779, Martin Chuzzlewit 1843 to 1844, and three more). Four books changed shape and clear their typed marks once, by the existing rule: In Search of Lost Time (one paragraph more), Dialogues (one more), Short Plays by Shaw (three more) and The Religion of Nature Delineated (five more, its numbered propositions now long enough to be cut).
- **Five editions moved address**, each now crediting its translator by name: From the Earth to the Moon and Round the Moon (ward-lock-co to louis-mercier), The Fur Country (n-danvers to nancy-bell), The Survivors of the Chancellor (ellen-frewer to ellen-e-frewer) and File No. 113 (james-r-osgood-co to james-r-osgood-and-company). GitHub sends the old names on, so the import read them, and `npm run standard-ebooks` caught the difference between the map and the books' source blocks. The map now names the new addresses, the slugs stay, and the covers were fetched again under the new repository names (the same pictures, cut again) with the five old records and files removed. Someone who chose one of those five covers as a background sees none until they choose it again; coverFileOf already answers null for a key that is gone.
- **Lists.** Standard Ebooks used to write a list's numbers into its paragraphs ("1. By Road."). They now set them as an `<ol>` and let the style sheet draw the numbers, so the first pass lost them: 266 paragraphs lost their number, and 13 books changed shape for it. The importer now writes each item's number back (`listMark` in scripts/import-standard-ebooks.mjs): its place from the list's `start`, the item's `value` and `reversed`, in the type the book's `src/epub/css/local.css` gives (`list-style-type` on a selector of an `ol`, with its classes, `:nth-of-type()` and ids above it), else the `type` attribute, else decimal. The word check reads the same numbers on the source side, so it still compares like with like. The sync's sparse clone fetches `local.css` too (a few kilobytes). The 89 books, and The Rights of Man, were imported again with it, and every number the November import had is back, except where their style sheet now draws another: Gibbon's and Plato's introductions number some lists 1, 2, 3 where the old text had I, II, III, because their `local.css` gives no roman type for those lists. Plain `<ol>` lists that the November import already read without numbers (The Rights of Man's Declaration, articles I to XVII) are numbered now in the books imported again here; in any other book they gain their numbers the next time it is imported.
- **Files.** The build gains 35 files: 6 book pages, 6 outlines, 11 parts, 6 covers and 6 link-preview cards (14,749 to 14,778 without the cards). The thumbnail sheets are drawn again under new names (30 out, 30 in). `npm run standard-ebooks` counts the deployment at 19,155 files with the cards (19,120 before; 19,197 in the build with accounts), so it still fails its 19,000 budget, as it did before this sync, for the link-preview cards; release 218 is bringing the count down.

## Phase 2, the plan: the other 1,302 books

Held until the coordinator says to start. Everything here was measured or sourced in the sections above; the order matters, because the build has to change before the books arrive.

1. **Build changes first, measured on today's 274 books.**
   - `src/_data/books.js` keeps, for each book, its outline (title, author, chapter titles, paragraph counts, page starts) and the first chapter's opening pages, not the whole text. `library-detail.njk` needs only those (`bookShellJson`); the text is read once by `scripts/lib/book-parts.mjs` from the files. Today the build peaks at 1.4 GB holding 187 MB of book text; 940 MB held whole could run it out of memory.
   - Larger parts in `book-parts.mjs` (`PART_BYTES` 256 KB, or 1 MB), and no second whole copy of each book under `/data/books/<slug>.json` if the book page and the share renderer can read the parts instead (they read the whole file today). Estimated files for all 1,541 books: 27,200 as built today, 17,500 with 256 KB parts, 14,900 with 1 MB parts; the free plan allows 20,000.
   - The library list a page at a time (about 800 KB as one page otherwise), with its search and filters still reading `/data/library.json` for every book.
   - Year and genre for every book from their metadata: `schema:genre` (Fiction, Drama, Poetry, Shorts, Nonfiction ...) mapped onto the library's genres, and the year from each colophon ("was published in 1815"), with `src/_data/bookMeta.js` kept for the curated years it already has.
2. **Slugs for the new books**: the title part of their address (`the-red-house-mystery`), with the author's surname added where two books share a title, and checked against the existing 274 and the retired ones.
3. **The collections we already took one work from** (Melville's, Conrad's, Thoreau's and Paine's, Plato's Dialogues, The Sketch Book, Lovecraft's): import each whole as a book of its own too; the single works keep their pages.
4. **Fetch at a polite pace**: `fetch-se` style, one sparse clone at a time with two seconds between, about 1,302 clones and two hours, into a scratch folder outside the repository. Measured: Emma's clone is 1.8 MB, Hamlet's 0.8 MB.
5. **Import and check**: `sync-standard-ebooks.mjs import` with the map extended to the new slugs. Every book through the word check; a refused book is looked at, its markup handled, and imported again. Read the outline of a sample, and every book whose first chapter is tiny or whose chapter count is 1 or over 300.
6. **Census and filters**: run the typeable census and pin or map what new symbols arrive; run the content and word-filter gates (the word filter never touches books, by rule).
7. **Measure and gate**: a full build with cards, `npm run standard-ebooks -- --build`, under 20,000 files and 20 minutes; then book-reader, book-chapters, book-drafts, item-pages, resume-spot, read-mode, typeable-census, search, content-style, voice, offline, css-split, og-images, og-meta, og-render.
8. **Credit copy**: the library description says "most in the proofread editions of Standard Ebooks", which stays true; the count on the FAQ is computed. Nothing else to change.

**Costs, as measured** (also in "Costs of taking everything" above): no money if the file count stays under 20,000; the repository grows by about 290 MB packed (eight books' JSON packed to 31%); the full build from 7 minutes today (measured) to an expected 15 or so with 1,300 more pages and cards, inside 20 but close enough that the build changes in step 1 must come first; 3 to 5 days for the build changes and the list, 3 to 5 for the import and its checks.

## 1. Rights, terms and the polite way in

### Their work: CC0

- Every page of their site ends: "Content produced by or for Standard Ebooks L3C is dedicated to the public domain via the CC0 1.0 Universal Public Domain Dedication." (https://standardebooks.org/, footer; https://creativecommons.org/publicdomain/zero/1.0/)
- "Standard Ebooks dedicates the entirety of each of our ebook files, including markup, cover art, and everything in between, to the public domain." (https://standardebooks.org/about/standard-ebooks-and-the-public-domain)
- Each book's repository carries the same in `LICENSE.md` and in its Uncopyright page: the contributors "release their contributions under the terms in the CC0 1.0 Universal Public Domain Dedication ... including but not limited to metadata, the titlepage, imprint, colophon, this Uncopyright, and any changes or enhancements to, or markup on, the original text and artwork." (https://github.com/standardebooks/william-shakespeare_hamlet/blob/master/LICENSE.md, https://github.com/standardebooks/william-shakespeare_hamlet/blob/master/src/epub/text/uncopyright.xhtml)
- CC0 asks for no credit. We should credit them anyway (section 6).

### The texts: U.S. public domain, translations included

- "All of our ebooks are texts that are thought to be in the public domain in the United States." (https://standardebooks.org/about/standard-ebooks-and-the-public-domain)
- "Standard Ebooks only works on books that have entered the U.S. public domain due to copyright expiration. Generally this means a book must have been published before January 1, 1931" (https://standardebooks.org/contribute/collections-policy)
- Translations: "Translations to English are, of course, OK", but only the one "public domain translation that reviewers or scholars consider to be the 'best'", and not ones that are "severely abridged, Bowdlerized, wildly archaic or near-unreadable". Their example is Twenty Thousand Leagues Under the Seas, whose public-domain translations they all decline as "slapdash" (same page). So every one of their 292 translations is a public-domain translation, by their own rule.
- Outside the U.S.: "They may still be copyrighted in other countries, so users located outside of the United States must check their local laws." (each book's `LICENSE.md`, above). This is the same footing as our Gutenberg texts; /license/ already says the library texts are "out of copyright in the United States".

### Their website, feeds and bulk downloads

- Feeds: the New Releases RSS and Atom feeds are open to everyone; their other feeds are for members of their paid membership program, and for producers and organizations that support them. (https://standardebooks.org/feeds) I confirmed it: `/feeds/atom/new-releases` answers 200 with the latest 15 books; `/feeds/opds` and `/feeds/atom/all` answer 401.
- Bulk downloads: for members of the same program only. (https://standardebooks.org/bulk-downloads)
- The membership is for individuals only, and its benefits include feed access to "Parse and process the feeds to use our ebooks in your personal software projects." Organizations are pointed to a separate arrangement that includes feed and bulk access while it lasts. (standardebooks.org, the pages on membership)
- I found no terms-of-use page on their site (none is in the sitemap, https://standardebooks.org/sitemap). The CC0 dedication covers the content.

### Automated downloading

- Their robots.txt lists SEO crawlers and AI agents by name (SemrushBot, AhrefsBot, chatgpt-user, claude-user, claude-web, Perplexity-User and others) and disallows for them `/ebooks/*/downloads/*` and `/ebooks/*/text*`, the book files and the read-online text. Everyone else is kept only out of `/honeypot`, under the heading "Badly-behaved bots". (https://standardebooks.org/robots.txt)
- The wish is plain: do not have bots, and AI agents in particular, pull the books off their website. This research never requested a `/downloads/` or `/text` address. From their site it fetched the robots.txt, the sitemap, the home page, ten information pages and four feed addresses (to see which answer): about 20 requests in all.

### GitHub

- Every book has a public repository at https://github.com/standardebooks (for example https://github.com/standardebooks/jane-austen_emma), and the site says why: "our ebooks are stored in the hugely popular Git source control system, allowing anyone to easily submit a correction." (https://standardebooks.org/, "Full proofing with careful corrections")
- The repository name is the book's address on their site with `_` for `/`: https://standardebooks.org/ebooks/a-n-afanasyev/russian-folktales/leonard-a-magnus is `a-n-afanasyev_russian-folktales_leonard-a-magnus`.
- Their production tools are a different matter: https://github.com/standardebooks/tools is GPLv3 (https://github.com/standardebooks/tools/blob/master/LICENSE.md). By our rule we copy none of it. The pilot script was written fresh and uses no code of theirs.
- GitHub's Acceptable Use Policies forbid "excessive automated bulk activity" and "undue burden on our servers through automated means", and GitHub may throttle "significantly excessive" bandwidth (https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies, sections 4 and 9).

### The way to get the books

1. **The list of books** from their sitemap, which robots.txt names as the site's sitemap. Each book has one `/ebooks/.../text` entry there; the address is used only to build the repository name and is never fetched.
2. **Each book's text** from its GitHub repository, with a shallow, blobless, sparse clone that fetches only `content.opf`, `toc.xhtml` and `src/epub/text/`. For Hamlet that is 0.8 MB against 50 MB for a plain shallow clone, which brings down the cover art and its history. The output is byte for byte the same. The command is in the header of `scripts/import-standard-ebooks.mjs`.
3. **One book at a time, with a pause.** The catalog pass for this note fetched each book's `content.opf` from raw.githubusercontent.com at about one a second, 1,541 requests over 25 minutes, with no refusals. A full import would be 1,541 small clones spread over an hour or more. Emma's takes 1.8 MB on disk and Hamlet's 0.8 MB, so all of them would take about 2 to 4 GB, and less over the wire, since git compresses.
4. **Updates** by asking each repository for its latest commit (`git ls-remote`, one short request each) and fetching only those that changed since the commit we recorded. New books from the open new-releases feed.
5. **Not** the website's `/text` or `/downloads` addresses, and not the members' feeds or bulk downloads unless we join and they agree to this use.

One repository did not answer at the address its book page implies: `hans-jakob-christoffel-von-grimmelshausen_the-adventurous-simplicissimus_alfred-thomas-scrope-goodrick` (404). Its repository has some other name. Every other book's did.

## 2. The catalog

From the 1,541 `content.opf` files (title, authors, translators, `schema:genre`, `schema:wordCount`, sources). Their own site says "over 1,540 ebooks" (standardebooks.org).

**The mix**, one class per book (poetry first, then plays, then story collections, then nonfiction, the rest long fiction), from the genre tags each book carries:

| | All 1,541 | New to us (1,302) |
|---|---|---|
| Novels and other long fiction | 989 | 823 |
| Short story collections | 153 | 136 |
| Plays | 115 | 89 |
| Poetry | 81 | 72 |
| Nonfiction (philosophy, memoir, travel, essays, history) | 203 | 182 |
| Translations, within the above | 292 | 238 |

Their genre tags, counted as tagged (a book has one or more): Fiction 923, Shorts 154, Mystery 141, Adventure 138, Nonfiction 136, Drama 116, Science Fiction 101, Philosophy 88, Children's 85, Poetry 81, Comedy 75, Fantasy 71, Satire 44, Spirituality 39, Autobiography 36, Horror 34, Memoir 30, Travel 29, Biography 7.

They hold 154 million words. The median book is 74,000 words; the longest is In Search of Lost Time at 1.2 million.

**Against our 271** (matched by Gutenberg number from each book's `dc:source`, then by title and author, then read by hand; the full table is at the end):

| Ours | Same work at SE | Inside an SE collection | Not at SE |
|---|---|---|---|
| Draft (198) | 168 | 10 | 20 |
| Ready (73) | 60 | 5 | 8 |

- **Drafts SE could replace: 168.** They include every kind of draft fault in notes/books-readiness.md (branch task/books-ready-2): first lines taken as titles (Demons, Don Quixote, The Ambassadors), missing openings or parts (Emma, Anna Karenina, Frankenstein, Oliver Twist), chapters numbered off (Barnaby Rudge, Middlemarch, Vanity Fair), the wrong book under the title (The Golden Bowl, The Magnificent Ambersons; SE has the right ones), every play (Hamlet, Macbeth, Earnest, A Doll's House) and the verse (Paradise Lost, the Aeneid, Beowulf, Spoon River, Gitanjali). The list is in the table.
- **Ten more drafts are inside an SE collection** (Billy Budd and Bartleby in Melville's Short Fiction, Heart of Darkness and Typhoon in Conrad's, The Republic in Plato's Dialogues, The Man in the Iron Mask inside The Vicomte de Bragelonne, and others). We could import the collection, or cut the one work out of it.
- **Drafts SE does not have: 20.** Caesar and Cleopatra, The Descent of Man, Faust, Following the Equator, Hans Brinker, John Barleycorn, Life on the Mississippi, Metamorphosis, The Mysterious Stranger, Penrod, Plutarch's Lives, Poetics, The Red and the Black, Seventeen, Six Records of a Floating Life, The Star Rover, Tales from Shakespeare, Therese Raquin, Tom Sawyer Abroad, What Maisie Knew. These still need the ingest fixes.
- **Where SE's edition is not the one we have:** another translation for Eugenie Grandet, Heidi, the Metamorphoses, the Nicomachean Ethics, Penguin Island and the Odyssey (Bryant's verse in place of Butler's prose); the 1831 Frankenstein in place of the 1818 (https://standardebooks.org/contribute/collections-policy names their 1831 choice); the Oedipus plays and the Oresteia as three books each. SE also modernizes spelling and hyphenation in prose, "to-night" to "tonight" (https://standardebooks.org/contribute/producing-an-ebook-step-by-step#modernize-spelling-and-hyphenation).
- Our Metamorphosis is David Wyllie's translation. SE, which takes only public-domain translations, has none of Kafka's story. Its status should be checked before that draft comes back, whatever is decided here. (Checked: Project Gutenberg marks that translation copyrighted, so on 8 November 2026 its files were deleted from the repository before it went public, and the book left the drafts.)

## 3. Their format and ours

### Ours

A book is `src/data/books/<slug>.json`: `{ slug, title, author, year, chapters: [{ title, paragraphs: [{ id: "p0", text }] }], chapterCount, paragraphCount, charCount }`. `src/_data/books.js` reads them all; `src/_data/bookMeta.js` adds the publication year and genre. At build, `scripts/lib/book-parts.mjs` also writes `/data/books/<slug>/index.json` (the outline) and `/data/books/<slug>/<k>.json` (parts of whole chapters up to 64 KB). The book page (`src/library-detail.njk`) carries the outline and the first chapter's opening pages; the practice page types a page of six paragraphs. Saved marks are keyed `chapter:paragraphId` and kept only while the book's structure fingerprint (`engine/book-structure.js`: chapter titles and paragraph counts) is unchanged.

### Theirs

Each repository has `src/epub/content.opf` (metadata and reading order), `src/epub/toc.xhtml` (the table of contents) and `src/epub/text/*.xhtml`, one file per chapter, act or poem group (https://standardebooks.org/contribute/a-basic-standard-ebooks-source-folder). The `<body>` of each file says whether it is front, body or back matter. The markup is semantic: `<section epub:type="chapter">`, `z3998:poem` and `z3998:verse` with one `<span>` per line, plays as tables of persona and speech, `z3998:stage-direction`, letters with salutation and signature, and notes as `noteref` links to an endnotes file.

### The mapping (as the pilot does it)

| Theirs | Ours |
|---|---|
| Table of contents entries that point into body matter | One chapter each, titled from the entry and those above it: "Act III, Scene I", "Chapter 12" for a bare numeral, "Hod Putt" for a poem |
| Front and back matter (title page, imprint, dedication, endnotes, colophon, Uncopyright, dramatis personae) | Left out, as the readiness rules allow |
| `<p>` | A paragraph; one over 500 characters is cut at sentence ends as the ingest does, but never after "Mr." and the like, the cut the readiness review found in every book |
| A stanza (`<span>` lines and `<br/>`) | One paragraph, its lines joined by `\n`; a long stanza is cut at line ends into pieces of about equal size |
| A play's row: persona and speech | One paragraph, "HAMLET. To be, or not to be...", the library's convention for plays; a speech in verse keeps its lines |
| Stage direction | In brackets: "[Exit.]", "[Enter Horatio and Marcellus.]" |
| `noteref`, images, `<hr/>`, headings of chapters | Dropped; nothing in them is typed |
| `<i>`, `<em>`, `<b>`, `<abbr>`, small caps | Tags dropped, words kept as written |
| `dc:source`, contributors, the repository and commit | The book's new `source` block (section 6) |

### Typography for typing

*Superseded on 7 November 2026 by the owner's style answers (plans/copy.md, Typography; task/style-review): literature now keeps its real em and en dashes, curly quotes and accented letters, and the plain key types each (src/assets/js/engine/plain-keys.js). The importer's `typeable()` keeps them; `flatten()`, the form described in this table, is used only to compare a book's words with its source. Every book was imported again under that rule. The rest of the table (invisible joiners, wide spaces, ligatures, fractions, superscripts) still holds.*

Every character the pilot books still held after the mapping, and what becomes of it (`typeable()` in the script). It follows the site-wide rule in `engine/import-parsers.js`: em dash to `--`, en dash to `-`, straight quotes, `...`.

| Character (count in Emma) | Becomes | Why |
|---|---|---|
| Word joiner U+2060 (3,114), set beside every dash and ellipsis | nothing | No key sends it; `normalizeTypeable` would also strip it |
| Em dash (3,092) | `--` | The site-wide rule. Our Gutenberg ingest made it `-` ("of;-but"), which reads as a hyphen; 470 of Pride and Prejudice's are `--` and Emma's are `-`, so the library is not consistent today |
| Curly quotes (5,420) | `"` and `'` | |
| No-break space after "Mr." (1,858) | space | |
| Hair space between nested quotes and before an ellipsis (27) | nothing | `normalizeTypeable` would make it a space, and "' "" is not what anyone types |
| Ellipsis (11) | `...` | |
| Two- and three-em dashes for a name left out ("Miss F⸺", "the ⸻ regiment") | `----`, `------` | |
| Accented letters (é, ê, à) | folded to plain letters | As `ingest-books.mjs` does today, so the library reads alike. SE's text has them (é, ê, à in Emma), and the typing page allows letters with accents, so keeping them is a real choice |
| Ligatures, fractions, × between figures | ff, fi, 1/2, x | As the ingest does |
| £ | kept | Already on the typeable census's pinned list |

Small caps and italics are styling in their markup, so nothing in the words changes when the tags go.

### Plays and verse, represented at last

Both now keep their shape. A verse paragraph holds its lines with `\n`. On the book page the lines show as lines (`white-space: pre-line`, and `<br>` in the first page the server writes, because the HTML minifier folds newlines). On the practice page each line is drawn as its own block and crossed with one typed space, as poems already are (`paragraphBlocks()` in `engine/book-structure.js`). A space and a `\n` are one character each, so the offsets that mark a paragraph typed do not move. No live book has a `\n` in a paragraph today (checked across all 271), so this changes nothing for them.

What is still rough, and is follow-up work:

- On the practice page every line of a stanza is spaced like a paragraph; a stanza break looks the same as a line break. The renderer needs a way to set lines of one paragraph close together.
- A page is six paragraphs. In a play that can be six one-line speeches (Hamlet's first page is 216 characters, Emma's 2,014). Paging plays and verse by length would even it out.
- Line indentation (`class="i1"`) is dropped.

## 4. Size, files and build time

Measured on this branch with `OG_SKIP=1 npm run build`:

- The build emits **6,675 files** without link-preview cards: 271 book pages, 3,234 files under `/data/books/` (each book's whole file, its outline and 2,692 parts) and 3,170 others. With the roughly 3,600 cards it is about **10,300**.
- Per book that is about 14 files: a page, the whole JSON, the outline, about 10 parts of 64 KB and a card.
- The build takes 1 minute 46 seconds here (78 seconds on a second run), of which writing the book parts is 2.5 seconds. Its memory peaks at **1.4 GB** (sampled from `/proc` during the build).
- Their text in our JSON: 6.0 to 6.5 bytes a word (Emma 952 KB for 159,862 words, Hamlet 6.5, Spoon River 6.1). For all 1,541 books, **about 940 MB of JSON**, and twice that in `_site` with the parts. The largest book would be about 7.4 MB, well under Cloudflare's 25 MiB a file.

Cloudflare Pages allows **20,000 files** on the Free plan and 100,000 on paid plans; one file may be at most 25 MiB; a build stops after 20 minutes (https://developers.cloudflare.com/pages/platform/limits/).

| Library | Files (estimate) |
|---|---|
| Today, 271 books, with cards | about 10,300 |
| SE editions for the 228 same works, the rest as now | about the same (10,500) |
| All 1,541 SE books plus 8 of ours, as built today | **about 27,200**, over the limit |
| The same with 256 KB parts | about 17,500 |
| The same with 1 MB parts | about 14,900 |

Other limits that bind before the file count:

- **Memory.** `src/_data/books.js` loads every book whole. At 195 MB of book JSON the build peaks at 1.4 GB; at about 1.1 GB it would need several times that, and could run out. Books should be loaded as outline plus first chapter for the pages.
- **The repository.** It is 300 MB today (`.git`), with 187 MB of book JSON and 162 MB of Gutenberg text in the working tree. GitHub recommends "ideally less than 1 GB, and less than 5 GB is strongly recommended" (https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github). Committing 940 MB of books, and new copies of each one SE corrects, would pass that.
- **The library page** holds every book in one page: 144 KB for 271 rows, so about 800 KB for 1,550.
- **Build time.** About 1,300 more book pages at the measured 27 ms each in the HTML minifier, plus parts and cards at 60 to 250 ms a card on a worker pool (`scripts/gen-og-images.mjs`), should add a few minutes, well inside 20 minutes. It should be measured once the memory fix is in.

## 5. The pilot

`scripts/import-standard-ebooks.mjs <clone> --slug <slug>` writes `pilot/standard-ebooks/<slug>.json`. Tried on:

| Book | Emma (novel, a draft) | Hamlet (play, a draft) | Spoon River Anthology (poetry, a draft) |
|---|---|---|---|
| SE edition | https://standardebooks.org/ebooks/jane-austen/emma | https://standardebooks.org/ebooks/william-shakespeare/hamlet | https://standardebooks.org/ebooks/edgar-lee-masters/spoon-river-anthology |
| Chapters | 55 (I to LV) | 20 (Act I, Scene I to Act V, Scene II) | 246 (The Hill, 243 epitaphs, The Spooniad, Epilogue) |
| Paragraphs | 3,074 | 1,352 | 679 |
| Words, source body matter / ours | 161,185 / 161,180 | 32,547 / 32,547 | 38,269 / 38,268 |
| What differs | only accents folded ("tete a tete") | nothing | accents folded, and one persona name added in the Epilogue |
| Today's draft | starts in Volume III, 19 entries | one entry for five acts | six entries, lines run together |

Word counts compare every word of the source's body matter, in spine order, with ours (headings and note numbers left out of both): nothing is missing and nothing is out of order. The chapter lists are the books' own (Emma's three volumes are numbered straight through, I to LV, as in SE's edition).

In the browser (`GT_SE_PILOT=1 OG_SKIP=1 npm run build`, served on port 8783, Chromium through Playwright):

- Each book page lists exactly the importer's chapters, shows the credit line, and draws verse and speeches with their lines.
- "Continue typing" opens page 1; the text on the practice page is the first six paragraphs exactly. The whole page was typed to its end for each book: 100% accuracy, results shown, six paragraphs marked typed, and the book page shows them ticked afterwards.
- Marks saved against another structure of Emma (as a reader of today's Emma would have) were cleared when the new Emma's page opened, by the existing rule. They were cleared silently.
- The only errors on the pages were the analytics host refusing the sandbox (429 from gateway.umami.is), as on every page here.
- Gates: `book-reader` (also with `GT_SE_PILOT=1`, which it now understands), `resume-spot`, `book-chapters` and `typeable-census` pass; `voice` passes.

Screenshots are in the session's scratchpad, `shots-standard-ebooks/`: each book's page before and after typing, the practice page part way and at the results, and Hamlet's Act III, Scene I.

### Behind a flag (until phase 1)

This was the pilot's state on 7 November 2026, before the owner's decision. Phase 1 removed the flag and the pilot folder: the books are in `src/data/books/` now.


Nothing new goes live if this branch is merged:

- The pilot books live in `pilot/standard-ebooks/`, outside `src/`, so the build does not copy them.
- Only a build with `GT_SE_PILOT=1` reads them: `src/_data/books.js` puts each in place of the library book of the same slug, and the book-parts step in `eleventy.config.js` writes its files. Cloudflare Pages never sets the variable. A build without it was checked: Emma's data file is the Gutenberg one, unchanged, and its page has no credit line.
- The credit line in `library-detail.njk` shows only for a book with a Standard Ebooks `source` block, which no live book has.
- The verse support (`paragraphBlocks`, `pre-line`, `<br>`) acts only on paragraphs with a `\n`, which no live book has.

### What the importer does not yet handle

It was written against three books. Before a wider import it should be run over all 228 matched books with the word comparison above, and fixed where it falls short. Patterns I expect to need care: illustrations with captions (dropped now), tables that are not plays (row text joined), headings inside a chapter that are not in the table of contents (kept as a paragraph), epigraphs and letters (kept as paragraphs), footnotes set inside the text rather than as endnotes, and books whose table of contents goes deeper than their chapters.

## 6. The plan, and what the owner decides

### A plan in steps

1. **Replace the drafts SE has** (168, plus the 10 inside collections if wanted). Harden the importer on all of them, check each with the word comparison and by reading its outline, as the readiness review did. This clears most of the drafts without the ingest fixes. About 3 to 5 days.
2. **Credit them.** A `source` block in each book, a line on its page, and changes to /license/ and the library page. About half a day with the copy gates.
3. **Tell readers when a book is replaced**, if the owner wants (decision 4). About half a day to a day.
4. **Polish plays and verse on the practice page**: close-set stanza lines and pages by length. About 1 to 2 days.
5. **Then, if wanted, the rest.** Load books as outlines in the build, change how parts are written or move the book data off the deployment, page the library list, and fill year and genre from SE's metadata. About 4 to 7 days, plus the owner's hosting choice.
6. **Updates.** A script that asks each repository for its latest commit and re-imports the changed ones, and a look at the new-releases feed. About a day.

In all, about 1 to 2 weeks for steps 1 to 4 and 6, and 1 to 2 weeks more for step 5.

### Decisions for the owner

1. **Which books.** (a) Only the drafts SE has, 168 (or 178 with collections). (b) Also the 60 ready books SE has, so the library is one edition throughout. (c) A chosen set of the 1,302 new ones, for example by genre or by a list such as their "Guardian's 100 best novels" collections. (d) All of them, which needs step 5 and a hosting decision.
2. **Keep or retire our Gutenberg imports where SE has the book.** Replacing a ready book clears its readers' marks (decision 4). Where SE's edition differs (another translation for six books, the 1831 Frankenstein, spelling modernized), keeping ours is also a choice.
3. **How to credit them.** The pilot's line under the book's details reads: "Text from the Standard Ebooks edition, which its makers dedicate to the public domain.", with a link to the book's page at SE. /license/ would name Standard Ebooks beside Project Gutenberg. Two sentences on the site would change with it: the library's description says its books are "from Project Gutenberg", and /license/ says every book is "credited on its own page", where today a book page names its author but not its source.
4. **Saved progress on a replaced book.** Today's rule clears a book's marks, silently, the first time its page opens after its chapters change. Personal bests, stats and achievements are not touched. Options: keep the rule as it is; add a one-time note on the book page ("This book now uses a new edition, so its typed marks were cleared."); or map old marks to the new text by matching paragraph text, which saves most marks for books that only gained chapters and costs a day or two.
5. **Typing choices** for their typography: keep accented letters (SE has them right; we fold them today), em dash as `--` (the site rule) and whether to make the library's older `-` dashes match, and speaker names in capitals ("HAMLET.") as the library's plays have them now, or as written ("Hamlet.").
6. **Where the text lives** if the library grows past the drafts: committed JSON (simple, grows the repository by up to 1 GB), or generated into storage outside the repository, such as R2 (https://developers.cloudflare.com/pages/platform/limits/ suggests R2 for larger files), and whether to take Cloudflare's paid plan for 100,000 files.
7. **How often to pull updates.** They correct books after release. Monthly is plenty; weekly costs about 1,541 short requests to GitHub each time.
8. **Whether to tell them.** Telling them is polite and costs nothing: say we read their GitHub sources a book at a time, credit them on every book, and never touch their website's texts or members' feeds. They are a volunteer project that readers keep going (https://standardebooks.org/about), and their feeds and bulk downloads are for members. If we import all of them, I would ask them first.

## How this was found

- The catalog: their sitemap gave 1,542 books; 1,541 `content.opf` files were fetched from raw.githubusercontent.com, one a second. Matching against our books used the Gutenberg number in our source file (from notes/books-readiness.md) and each SE book's `dc:source`, then title and author, then reading every match whose title differed.
- The pilot books were cloned from GitHub into empty folders under the scratchpad and read by the script; nothing in them was run.
- Build figures are from this branch, with and without `GT_SE_PILOT=1`.

## Every library book at Standard Ebooks

"Same work" includes the six with another translation and the split plays noted. "Inside a collection" means SE publishes the work only within a larger book. Turn-of-screw and turn-of-the-screw are one book filed twice (notes/books-readiness.md).

| Slug | Ours | At Standard Ebooks | Edition | Note |
|---|---|---|---|---|
| aeneid | draft | same work | [virgil/the-aeneid/john-dryden](https://standardebooks.org/ebooks/virgil/the-aeneid/john-dryden) |  |
| aesops-fables | draft | same work | [aesop/fables/v-s-vernon-jones](https://standardebooks.org/ebooks/aesop/fables/v-s-vernon-jones) |  |
| age-of-innocence | draft | same work | [edith-wharton/the-age-of-innocence](https://standardebooks.org/ebooks/edith-wharton/the-age-of-innocence) |  |
| ambassadors | draft | same work | [henry-james/the-ambassadors](https://standardebooks.org/ebooks/henry-james/the-ambassadors) |  |
| anna-karenina | draft | same work | [leo-tolstoy/anna-karenina/constance-garnett](https://standardebooks.org/ebooks/leo-tolstoy/anna-karenina/constance-garnett) |  |
| anne-of-avonlea | draft | same work | [l-m-montgomery/anne-of-avonlea](https://standardebooks.org/ebooks/l-m-montgomery/anne-of-avonlea) |  |
| arms-and-the-man | draft | same work | [george-bernard-shaw/arms-and-the-man](https://standardebooks.org/ebooks/george-bernard-shaw/arms-and-the-man) |  |
| around-the-world-eighty-days | draft | same work | [jules-verne/around-the-world-in-eighty-days/george-makepeace-towle](https://standardebooks.org/ebooks/jules-verne/around-the-world-in-eighty-days/george-makepeace-towle) |  |
| art-of-war | draft | same work | [sun-tzu/the-art-of-war/lionel-giles](https://standardebooks.org/ebooks/sun-tzu/the-art-of-war/lionel-giles) |  |
| at-earths-core | draft | same work | [edgar-rice-burroughs/at-the-earths-core](https://standardebooks.org/ebooks/edgar-rice-burroughs/at-the-earths-core) |  |
| barnaby-rudge | draft | same work | [charles-dickens/barnaby-rudge](https://standardebooks.org/ebooks/charles-dickens/barnaby-rudge) |  |
| beowulf | draft | same work | [anonymous/beowulf/john-lesslie-hall](https://standardebooks.org/ebooks/anonymous/beowulf/john-lesslie-hall) |  |
| beyond-good-and-evil | draft | same work | [friedrich-nietzsche/beyond-good-and-evil/helen-zimmern](https://standardebooks.org/ebooks/friedrich-nietzsche/beyond-good-and-evil/helen-zimmern) |  |
| bleak-house | draft | same work | [charles-dickens/bleak-house](https://standardebooks.org/ebooks/charles-dickens/bleak-house) |  |
| brothers-karamazov | draft | same work | [fyodor-dostoevsky/the-brothers-karamazov/constance-garnett](https://standardebooks.org/ebooks/fyodor-dostoevsky/the-brothers-karamazov/constance-garnett) |  |
| candide | draft | same work | [voltaire/candide/the-modern-library](https://standardebooks.org/ebooks/voltaire/candide/the-modern-library) |  |
| canterbury-tales | draft | same work | [geoffrey-chaucer/the-canterbury-tales](https://standardebooks.org/ebooks/geoffrey-chaucer/the-canterbury-tales) |  |
| communist-manifesto | draft | same work | [karl-marx_friedrich-engels/the-communist-manifesto/samuel-moore](https://standardebooks.org/ebooks/karl-marx_friedrich-engels/the-communist-manifesto/samuel-moore) |  |
| connecticut-yankee | draft | same work | [mark-twain/a-connecticut-yankee-in-king-arthurs-court](https://standardebooks.org/ebooks/mark-twain/a-connecticut-yankee-in-king-arthurs-court) |  |
| count-of-monte-cristo | draft | same work | [alexandre-dumas/the-count-of-monte-cristo/chapman-and-hall](https://standardebooks.org/ebooks/alexandre-dumas/the-count-of-monte-cristo/chapman-and-hall) |  |
| country-pointed-firs | draft | same work | [sarah-orne-jewett/the-country-of-the-pointed-firs](https://standardebooks.org/ebooks/sarah-orne-jewett/the-country-of-the-pointed-firs) |  |
| crime-and-punishment | draft | same work | [fyodor-dostoevsky/crime-and-punishment/constance-garnett](https://standardebooks.org/ebooks/fyodor-dostoevsky/crime-and-punishment/constance-garnett) |  |
| dead-souls | draft | same work | [nikolai-gogol/dead-souls/c-j-hogarth](https://standardebooks.org/ebooks/nikolai-gogol/dead-souls/c-j-hogarth) |  |
| demons | draft | same work | [fyodor-dostoevsky/demons/constance-garnett](https://standardebooks.org/ebooks/fyodor-dostoevsky/demons/constance-garnett) |  |
| doctor-faustus-marlowe | draft | same work | [christopher-marlowe/the-tragical-history-of-doctor-faustus](https://standardebooks.org/ebooks/christopher-marlowe/the-tragical-history-of-doctor-faustus) |  |
| doctor-moreau | draft | same work | [h-g-wells/the-island-of-doctor-moreau](https://standardebooks.org/ebooks/h-g-wells/the-island-of-doctor-moreau) |  |
| dolls-house | draft | same work | [henrik-ibsen/a-dolls-house/r-farquharson-sharp](https://standardebooks.org/ebooks/henrik-ibsen/a-dolls-house/r-farquharson-sharp) |  |
| don-quixote | draft | same work | [miguel-de-cervantes-saavedra/don-quixote/john-ormsby](https://standardebooks.org/ebooks/miguel-de-cervantes-saavedra/don-quixote/john-ormsby) |  |
| dracula | draft | same work | [bram-stoker/dracula](https://standardebooks.org/ebooks/bram-stoker/dracula) |  |
| dubliners | draft | same work | [james-joyce/dubliners](https://standardebooks.org/ebooks/james-joyce/dubliners) |  |
| earnest | draft | same work | [oscar-wilde/the-importance-of-being-earnest](https://standardebooks.org/ebooks/oscar-wilde/the-importance-of-being-earnest) |  |
| earth-to-moon | draft | same work | [jules-verne/from-the-earth-to-the-moon/ward-lock-co](https://standardebooks.org/ebooks/jules-verne/from-the-earth-to-the-moon/ward-lock-co) |  |
| emma | draft | same work | [jane-austen/emma](https://standardebooks.org/ebooks/jane-austen/emma) |  |
| erewhon | draft | same work | [samuel-butler/erewhon](https://standardebooks.org/ebooks/samuel-butler/erewhon) |  |
| ethan-frome | draft | same work | [edith-wharton/ethan-frome](https://standardebooks.org/ebooks/edith-wharton/ethan-frome) |  |
| eugenie-grandet | draft | same work | [honore-de-balzac/eugenie-grandet/clara-bell](https://standardebooks.org/ebooks/honore-de-balzac/eugenie-grandet/clara-bell) | SE uses another translation (Clara Bell; ours Wormeley). |
| evelina | draft | same work | [fanny-burney/evelina](https://standardebooks.org/ebooks/fanny-burney/evelina) |  |
| fathers-and-sons | draft | same work | [ivan-turgenev/fathers-and-children/constance-garnett](https://standardebooks.org/ebooks/ivan-turgenev/fathers-and-children/constance-garnett) |  |
| federalist-papers | draft | same work | [alexander-hamilton_john-jay_james-madison/the-federalist-papers](https://standardebooks.org/ebooks/alexander-hamilton_john-jay_james-madison/the-federalist-papers) |  |
| financier-dreiser | draft | same work | [theodore-dreiser/the-financier](https://standardebooks.org/ebooks/theodore-dreiser/the-financier) |  |
| five-weeks-balloon | draft | same work | [jules-verne/five-weeks-in-a-balloon/william-lackland](https://standardebooks.org/ebooks/jules-verne/five-weeks-in-a-balloon/william-lackland) |  |
| food-of-the-gods | draft | same work | [h-g-wells/the-food-of-the-gods](https://standardebooks.org/ebooks/h-g-wells/the-food-of-the-gods) |  |
| frankenstein | draft | same work | [mary-shelley/frankenstein](https://standardebooks.org/ebooks/mary-shelley/frankenstein) | SE uses the 1831 revised text. |
| frederick-douglass | draft | same work | [frederick-douglass/narrative-of-the-life-of-frederick-douglass](https://standardebooks.org/ebooks/frederick-douglass/narrative-of-the-life-of-frederick-douglass) |  |
| gitanjali | draft | same work | [rabindranath-tagore/gitanjali](https://standardebooks.org/ebooks/rabindranath-tagore/gitanjali) |  |
| golden-bowl | draft | same work | [henry-james/the-golden-bowl](https://standardebooks.org/ebooks/henry-james/the-golden-bowl) | Our file holds another book; SE has the right one. |
| great-expectations | draft | same work | [charles-dickens/great-expectations](https://standardebooks.org/ebooks/charles-dickens/great-expectations) |  |
| gullivers-travels | draft | same work | [jonathan-swift/gullivers-travels](https://standardebooks.org/ebooks/jonathan-swift/gullivers-travels) |  |
| hamlet | draft | same work | [william-shakespeare/hamlet](https://standardebooks.org/ebooks/william-shakespeare/hamlet) |  |
| heartbreak-house | draft | same work | [george-bernard-shaw/heartbreak-house](https://standardebooks.org/ebooks/george-bernard-shaw/heartbreak-house) |  |
| hedda-gabler | draft | same work | [henrik-ibsen/hedda-gabler/edmund-gosse_william-archer](https://standardebooks.org/ebooks/henrik-ibsen/hedda-gabler/edmund-gosse_william-archer) |  |
| herodotus-histories | draft | same work | [herodotus/histories/g-c-macaulay](https://standardebooks.org/ebooks/herodotus/histories/g-c-macaulay) |  |
| house-of-mirth | draft | same work | [edith-wharton/the-house-of-mirth](https://standardebooks.org/ebooks/edith-wharton/the-house-of-mirth) |  |
| huckleberry-finn | draft | same work | [mark-twain/the-adventures-of-huckleberry-finn](https://standardebooks.org/ebooks/mark-twain/the-adventures-of-huckleberry-finn) |  |
| hunchback-notre-dame | draft | same work | [victor-hugo/notre-dame-de-paris/isabel-f-hapgood](https://standardebooks.org/ebooks/victor-hugo/notre-dame-de-paris/isabel-f-hapgood) |  |
| innocence-father-brown | draft | same work | [g-k-chesterton/the-innocence-of-father-brown](https://standardebooks.org/ebooks/g-k-chesterton/the-innocence-of-father-brown) |  |
| innocents-abroad | draft | same work | [mark-twain/the-innocents-abroad](https://standardebooks.org/ebooks/mark-twain/the-innocents-abroad) |  |
| ivanhoe | draft | same work | [walter-scott/ivanhoe](https://standardebooks.org/ebooks/walter-scott/ivanhoe) |  |
| jekyll-and-hyde | draft | same work | [robert-louis-stevenson/the-strange-case-of-dr-jekyll-and-mr-hyde](https://standardebooks.org/ebooks/robert-louis-stevenson/the-strange-case-of-dr-jekyll-and-mr-hyde) |  |
| joan-of-arc-twain | draft | same work | [mark-twain/personal-recollections-of-joan-of-arc](https://standardebooks.org/ebooks/mark-twain/personal-recollections-of-joan-of-arc) |  |
| journey-center-earth | draft | same work | [jules-verne/journey-to-the-center-of-the-earth/f-a-malleson](https://standardebooks.org/ebooks/jules-verne/journey-to-the-center-of-the-earth/f-a-malleson) |  |
| julius-caesar | draft | same work | [william-shakespeare/julius-caesar](https://standardebooks.org/ebooks/william-shakespeare/julius-caesar) |  |
| just-so-stories | draft | same work | [rudyard-kipling/just-so-stories](https://standardebooks.org/ebooks/rudyard-kipling/just-so-stories) |  |
| kidnapped | draft | same work | [robert-louis-stevenson/kidnapped](https://standardebooks.org/ebooks/robert-louis-stevenson/kidnapped) |  |
| king-lear | draft | same work | [william-shakespeare/king-lear](https://standardebooks.org/ebooks/william-shakespeare/king-lear) |  |
| land-of-oz | draft | same work | [l-frank-baum/the-marvelous-land-of-oz](https://standardebooks.org/ebooks/l-frank-baum/the-marvelous-land-of-oz) |  |
| last-of-the-mohicans | draft | same work | [james-fenimore-cooper/the-last-of-the-mohicans](https://standardebooks.org/ebooks/james-fenimore-cooper/the-last-of-the-mohicans) |  |
| les-miserables | draft | same work | [victor-hugo/les-miserables/isabel-f-hapgood](https://standardebooks.org/ebooks/victor-hugo/les-miserables/isabel-f-hapgood) |  |
| little-dorrit | draft | same work | [charles-dickens/little-dorrit](https://standardebooks.org/ebooks/charles-dickens/little-dorrit) |  |
| little-lord-fauntleroy | draft | same work | [frances-hodgson-burnett/little-lord-fauntleroy](https://standardebooks.org/ebooks/frances-hodgson-burnett/little-lord-fauntleroy) |  |
| little-princess | draft | same work | [frances-hodgson-burnett/a-little-princess](https://standardebooks.org/ebooks/frances-hodgson-burnett/a-little-princess) |  |
| little-women | draft | same work | [louisa-may-alcott/little-women](https://standardebooks.org/ebooks/louisa-may-alcott/little-women) |  |
| lord-jim | draft | same work | [joseph-conrad/lord-jim](https://standardebooks.org/ebooks/joseph-conrad/lord-jim) |  |
| macbeth | draft | same work | [william-shakespeare/macbeth](https://standardebooks.org/ebooks/william-shakespeare/macbeth) |  |
| madame-bovary | draft | same work | [gustave-flaubert/madame-bovary/eleanor-marx-aveling](https://standardebooks.org/ebooks/gustave-flaubert/madame-bovary/eleanor-marx-aveling) |  |
| magnificent-ambersons | draft | same work | [booth-tarkington/the-magnificent-ambersons](https://standardebooks.org/ebooks/booth-tarkington/the-magnificent-ambersons) | Our file holds another book; SE has the right one. |
| man-and-superman | draft | same work | [george-bernard-shaw/man-and-superman](https://standardebooks.org/ebooks/george-bernard-shaw/man-and-superman) |  |
| martin-chuzzlewit | draft | same work | [charles-dickens/martin-chuzzlewit](https://standardebooks.org/ebooks/charles-dickens/martin-chuzzlewit) |  |
| meditations | draft | same work | [marcus-aurelius/meditations/george-long](https://standardebooks.org/ebooks/marcus-aurelius/meditations/george-long) |  |
| memoirs-sherlock-holmes | draft | same work | [arthur-conan-doyle/the-memoirs-of-sherlock-holmes](https://standardebooks.org/ebooks/arthur-conan-doyle/the-memoirs-of-sherlock-holmes) |  |
| merchant-of-venice | draft | same work | [william-shakespeare/the-merchant-of-venice](https://standardebooks.org/ebooks/william-shakespeare/the-merchant-of-venice) |  |
| metamorphoses | draft | same work | [ovid/metamorphoses/various-translators](https://standardebooks.org/ebooks/ovid/metamorphoses/various-translators) | SE uses the 1717 Garth verse translation by many hands; ours is Riley's prose. |
| middlemarch | draft | same work | [george-eliot/middlemarch](https://standardebooks.org/ebooks/george-eliot/middlemarch) |  |
| midsummer-nights-dream | draft | same work | [william-shakespeare/a-midsummer-nights-dream](https://standardebooks.org/ebooks/william-shakespeare/a-midsummer-nights-dream) |  |
| mill-on-the-floss | draft | same work | [george-eliot/the-mill-on-the-floss](https://standardebooks.org/ebooks/george-eliot/the-mill-on-the-floss) |  |
| moby-dick | draft | same work | [herman-melville/moby-dick](https://standardebooks.org/ebooks/herman-melville/moby-dick) |  |
| moll-flanders | draft | same work | [daniel-defoe/moll-flanders](https://standardebooks.org/ebooks/daniel-defoe/moll-flanders) |  |
| mountains-of-madness | draft | same work | [h-p-lovecraft/at-the-mountains-of-madness](https://standardebooks.org/ebooks/h-p-lovecraft/at-the-mountains-of-madness) |  |
| mrs-warrens-profession | draft | same work | [george-bernard-shaw/mrs-warrens-profession](https://standardebooks.org/ebooks/george-bernard-shaw/mrs-warrens-profession) |  |
| my-antonia | draft | same work | [willa-cather/my-antonia](https://standardebooks.org/ebooks/willa-cather/my-antonia) |  |
| mysterious-affair-styles | draft | same work | [agatha-christie/the-mysterious-affair-at-styles](https://standardebooks.org/ebooks/agatha-christie/the-mysterious-affair-at-styles) |  |
| mysterious-island | draft | same work | [jules-verne/the-mysterious-island/stephen-w-white](https://standardebooks.org/ebooks/jules-verne/the-mysterious-island/stephen-w-white) |  |
| nicholas-nickleby | draft | same work | [charles-dickens/nicholas-nickleby](https://standardebooks.org/ebooks/charles-dickens/nicholas-nickleby) |  |
| nicomachean-ethics | draft | same work | [aristotle/nicomachean-ethics/f-h-peters](https://standardebooks.org/ebooks/aristotle/nicomachean-ethics/f-h-peters) | SE uses another translation (Peters; ours Chase). |
| notes-from-underground | draft | same work | [fyodor-dostoevsky/notes-from-underground/constance-garnett](https://standardebooks.org/ebooks/fyodor-dostoevsky/notes-from-underground/constance-garnett) |  |
| o-pioneers | draft | same work | [willa-cather/o-pioneers](https://standardebooks.org/ebooks/willa-cather/o-pioneers) |  |
| oedipus-rex | draft | same work | [sophocles/antigone/francis-storr](https://standardebooks.org/ebooks/sophocles/antigone/francis-storr) ; [sophocles/oedipus-at-colonus/francis-storr](https://standardebooks.org/ebooks/sophocles/oedipus-at-colonus/francis-storr) ; [sophocles/oedipus-rex/francis-storr](https://standardebooks.org/ebooks/sophocles/oedipus-rex/francis-storr) | SE has the three plays as three books. |
| of-human-bondage | draft | same work | [w-somerset-maugham/of-human-bondage](https://standardebooks.org/ebooks/w-somerset-maugham/of-human-bondage) |  |
| oliver-goldsmith-vicar | draft | same work | [oliver-goldsmith/the-vicar-of-wakefield](https://standardebooks.org/ebooks/oliver-goldsmith/the-vicar-of-wakefield) |  |
| oliver-twist | draft | same work | [charles-dickens/oliver-twist](https://standardebooks.org/ebooks/charles-dickens/oliver-twist) |  |
| on-liberty-mill | draft | same work | [john-stuart-mill/on-liberty](https://standardebooks.org/ebooks/john-stuart-mill/on-liberty) |  |
| oresteia | draft | same work | [aeschylus/agamemnon/gilbert-murray](https://standardebooks.org/ebooks/aeschylus/agamemnon/gilbert-murray) | SE has the three plays as three books (Murray). |
| origin-of-species | draft | same work | [charles-darwin/the-origin-of-species](https://standardebooks.org/ebooks/charles-darwin/the-origin-of-species) |  |
| othello | draft | same work | [william-shakespeare/othello](https://standardebooks.org/ebooks/william-shakespeare/othello) |  |
| paradise-lost | draft | same work | [john-milton/paradise-lost](https://standardebooks.org/ebooks/john-milton/paradise-lost) |  |
| penguin-island | draft | same work | [anatole-france/penguin-island/a-w-evans](https://standardebooks.org/ebooks/anatole-france/penguin-island/a-w-evans) | SE uses another translation (Evans; ours Frothingham). |
| peter-pan | draft | same work | [j-m-barrie/peter-and-wendy](https://standardebooks.org/ebooks/j-m-barrie/peter-and-wendy) | SE title: Peter and Wendy (the same novel). |
| phantom-of-opera | draft | same work | [gaston-leroux/the-phantom-of-the-opera/alexander-teixeira-de-mattos](https://standardebooks.org/ebooks/gaston-leroux/the-phantom-of-the-opera/alexander-teixeira-de-mattos) |  |
| pickwick-papers | draft | same work | [charles-dickens/the-pickwick-papers](https://standardebooks.org/ebooks/charles-dickens/the-pickwick-papers) |  |
| pinocchio | draft | same work | [carlo-collodi/the-adventures-of-pinocchio](https://standardebooks.org/ebooks/carlo-collodi/the-adventures-of-pinocchio) |  |
| portrait-of-a-lady | draft | same work | [henry-james/the-portrait-of-a-lady](https://standardebooks.org/ebooks/henry-james/the-portrait-of-a-lady) |  |
| prince-and-pauper | draft | same work | [mark-twain/the-prince-and-the-pauper](https://standardebooks.org/ebooks/mark-twain/the-prince-and-the-pauper) |  |
| puddnhead-wilson | draft | same work | [mark-twain/puddnhead-wilson](https://standardebooks.org/ebooks/mark-twain/puddnhead-wilson) |  |
| pygmalion | draft | same work | [george-bernard-shaw/pygmalion](https://standardebooks.org/ebooks/george-bernard-shaw/pygmalion) |  |
| railway-children | draft | same work | [e-nesbit/the-railway-children](https://standardebooks.org/ebooks/e-nesbit/the-railway-children) |  |
| return-of-sherlock-holmes | draft | same work | [arthur-conan-doyle/the-return-of-sherlock-holmes](https://standardebooks.org/ebooks/arthur-conan-doyle/the-return-of-sherlock-holmes) |  |
| riddle-of-sands | draft | same work | [erskine-childers/the-riddle-of-the-sands](https://standardebooks.org/ebooks/erskine-childers/the-riddle-of-the-sands) |  |
| romeo-and-juliet | draft | same work | [william-shakespeare/romeo-and-juliet](https://standardebooks.org/ebooks/william-shakespeare/romeo-and-juliet) |  |
| roughing-it | draft | same work | [mark-twain/roughing-it](https://standardebooks.org/ebooks/mark-twain/roughing-it) |  |
| seagull-chekhov | draft | same work | [anton-chekhov/the-seagull/constance-garnett](https://standardebooks.org/ebooks/anton-chekhov/the-seagull/constance-garnett) |  |
| secret-adversary | draft | same work | [agatha-christie/the-secret-adversary](https://standardebooks.org/ebooks/agatha-christie/the-secret-adversary) |  |
| self-reliance | draft | same work | [ralph-waldo-emerson/essays](https://standardebooks.org/ebooks/ralph-waldo-emerson/essays) |  |
| sherlock-his-last-bow | draft | same work | [arthur-conan-doyle/his-last-bow](https://standardebooks.org/ebooks/arthur-conan-doyle/his-last-bow) |  |
| souls-of-black-folk | draft | same work | [w-e-b-du-bois/the-souls-of-black-folk](https://standardebooks.org/ebooks/w-e-b-du-bois/the-souls-of-black-folk) |  |
| spoon-river-anthology | draft | same work | [edgar-lee-masters/spoon-river-anthology](https://standardebooks.org/ebooks/edgar-lee-masters/spoon-river-anthology) |  |
| tartuffe | draft | same work | [moliere/tartuffe/curtis-hidden-page](https://standardebooks.org/ebooks/moliere/tartuffe/curtis-hidden-page) |  |
| tarzan-of-the-apes | draft | same work | [edgar-rice-burroughs/tarzan-of-the-apes](https://standardebooks.org/ebooks/edgar-rice-burroughs/tarzan-of-the-apes) |  |
| tess-dubervilles | draft | same work | [thomas-hardy/tess-of-the-durbervilles](https://standardebooks.org/ebooks/thomas-hardy/tess-of-the-durbervilles) |  |
| the-awakening | draft | same work | [kate-chopin/the-awakening](https://standardebooks.org/ebooks/kate-chopin/the-awakening) | SE has the novel only, not the stories. |
| the-coral-island | draft | same work | [r-m-ballantyne/the-coral-island](https://standardebooks.org/ebooks/r-m-ballantyne/the-coral-island) |  |
| the-good-soldier | draft | same work | [ford-madox-ford/the-good-soldier](https://standardebooks.org/ebooks/ford-madox-ford/the-good-soldier) |  |
| the-idiot | draft | same work | [fyodor-dostoevsky/the-idiot/eva-m-martin](https://standardebooks.org/ebooks/fyodor-dostoevsky/the-idiot/eva-m-martin) |  |
| the-iliad | draft | same work | [homer/the-iliad/william-cullen-bryant](https://standardebooks.org/ebooks/homer/the-iliad/william-cullen-bryant) |  |
| the-iron-heel | draft | same work | [jack-london/the-iron-heel](https://standardebooks.org/ebooks/jack-london/the-iron-heel) |  |
| the-jungle | draft | same work | [upton-sinclair/the-jungle](https://standardebooks.org/ebooks/upton-sinclair/the-jungle) |  |
| the-jungle-book | draft | same work | [rudyard-kipling/the-jungle-book](https://standardebooks.org/ebooks/rudyard-kipling/the-jungle-book) |  |
| the-lost-world | draft | same work | [arthur-conan-doyle/the-lost-world](https://standardebooks.org/ebooks/arthur-conan-doyle/the-lost-world) |  |
| the-moonstone | draft | same work | [wilkie-collins/the-moonstone](https://standardebooks.org/ebooks/wilkie-collins/the-moonstone) |  |
| the-odyssey | draft | same work | [homer/the-odyssey/william-cullen-bryant](https://standardebooks.org/ebooks/homer/the-odyssey/william-cullen-bryant) | SE uses Bryant's verse translation; ours is Butler's prose. |
| the-prince | draft | same work | [niccolo-machiavelli/the-prince/w-k-marriott](https://standardebooks.org/ebooks/niccolo-machiavelli/the-prince/w-k-marriott) |  |
| the-prophet | draft | same work | [kahlil-gibran/the-prophet](https://standardebooks.org/ebooks/kahlil-gibran/the-prophet) |  |
| the-tempest | draft | same work | [william-shakespeare/the-tempest](https://standardebooks.org/ebooks/william-shakespeare/the-tempest) |  |
| three-men-in-boat | draft | same work | [jerome-k-jerome/three-men-in-a-boat](https://standardebooks.org/ebooks/jerome-k-jerome/three-men-in-a-boat) |  |
| thus-spoke-zarathustra | draft | same work | [friedrich-nietzsche/thus-spake-zarathustra/thomas-common](https://standardebooks.org/ebooks/friedrich-nietzsche/thus-spake-zarathustra/thomas-common) |  |
| tom-jones | draft | same work | [henry-fielding/the-history-of-tom-jones-a-foundling](https://standardebooks.org/ebooks/henry-fielding/the-history-of-tom-jones-a-foundling) |  |
| tono-bungay | draft | same work | [h-g-wells/tono-bungay](https://standardebooks.org/ebooks/h-g-wells/tono-bungay) |  |
| treasure-island | draft | same work | [robert-louis-stevenson/treasure-island](https://standardebooks.org/ebooks/robert-louis-stevenson/treasure-island) |  |
| tristram-shandy | draft | same work | [laurence-sterne/the-life-and-opinions-of-tristram-shandy-gentleman](https://standardebooks.org/ebooks/laurence-sterne/the-life-and-opinions-of-tristram-shandy-gentleman) |  |
| turn-of-screw | draft | same work | [henry-james/the-turn-of-the-screw](https://standardebooks.org/ebooks/henry-james/the-turn-of-the-screw) | Duplicate of turn-of-the-screw. |
| turn-of-the-screw | draft | same work | [henry-james/the-turn-of-the-screw](https://standardebooks.org/ebooks/henry-james/the-turn-of-the-screw) |  |
| twelfth-night | draft | same work | [william-shakespeare/twelfth-night](https://standardebooks.org/ebooks/william-shakespeare/twelfth-night) |  |
| twenty-years-after | draft | same work | [alexandre-dumas/twenty-years-after/estes-and-lauriat](https://standardebooks.org/ebooks/alexandre-dumas/twenty-years-after/estes-and-lauriat) |  |
| typee | draft | same work | [herman-melville/typee](https://standardebooks.org/ebooks/herman-melville/typee) |  |
| ulysses | draft | same work | [james-joyce/ulysses](https://standardebooks.org/ebooks/james-joyce/ulysses) |  |
| uncle-vanya | draft | same work | [anton-chekhov/uncle-vanya/constance-garnett](https://standardebooks.org/ebooks/anton-chekhov/uncle-vanya/constance-garnett) |  |
| vanity-fair | draft | same work | [william-makepeace-thackeray/vanity-fair](https://standardebooks.org/ebooks/william-makepeace-thackeray/vanity-fair) |  |
| vicomte-bragelonne | draft | same work | [alexandre-dumas/the-vicomte-de-bragelonne/george-routledge-and-co](https://standardebooks.org/ebooks/alexandre-dumas/the-vicomte-de-bragelonne/george-routledge-and-co) |  |
| walden | draft | same work | [henry-david-thoreau/walden](https://standardebooks.org/ebooks/henry-david-thoreau/walden) | SE has Walden; Civil Disobedience is in SE Thoreau Essays. |
| war-and-peace | draft | same work | [leo-tolstoy/war-and-peace/louise-maude_aylmer-maude](https://standardebooks.org/ebooks/leo-tolstoy/war-and-peace/louise-maude_aylmer-maude) |  |
| war-of-the-worlds | draft | same work | [h-g-wells/the-war-of-the-worlds](https://standardebooks.org/ebooks/h-g-wells/the-war-of-the-worlds) |  |
| warlord-mars | draft | same work | [edgar-rice-burroughs/the-warlord-of-mars](https://standardebooks.org/ebooks/edgar-rice-burroughs/the-warlord-of-mars) |  |
| washington-square | draft | same work | [henry-james/washington-square](https://standardebooks.org/ebooks/henry-james/washington-square) |  |
| way-of-all-flesh | draft | same work | [samuel-butler/the-way-of-all-flesh](https://standardebooks.org/ebooks/samuel-butler/the-way-of-all-flesh) |  |
| where-angels-fear | draft | same work | [e-m-forster/where-angels-fear-to-tread](https://standardebooks.org/ebooks/e-m-forster/where-angels-fear-to-tread) |  |
| white-fang | draft | same work | [jack-london/white-fang](https://standardebooks.org/ebooks/jack-london/white-fang) |  |
| wind-in-the-willows | draft | same work | [kenneth-grahame/the-wind-in-the-willows](https://standardebooks.org/ebooks/kenneth-grahame/the-wind-in-the-willows) |  |
| wings-of-dove | draft | same work | [henry-james/the-wings-of-the-dove](https://standardebooks.org/ebooks/henry-james/the-wings-of-the-dove) |  |
| woman-in-white | draft | same work | [wilkie-collins/the-woman-in-white](https://standardebooks.org/ebooks/wilkie-collins/the-woman-in-white) |  |
| billy-budd | draft | inside a collection | [herman-melville/short-fiction](https://standardebooks.org/ebooks/herman-melville/short-fiction) | Our file holds another book; SE has Billy Budd inside Short Fiction. |
| common-sense | draft | inside a collection | [thomas-paine/essays](https://standardebooks.org/ebooks/thomas-paine/essays) |  |
| country-of-blind-wells | draft | inside a collection | [h-g-wells/short-fiction](https://standardebooks.org/ebooks/h-g-wells/short-fiction) |  |
| heart-of-darkness | draft | inside a collection | [joseph-conrad/short-fiction](https://standardebooks.org/ebooks/joseph-conrad/short-fiction) |  |
| man-iron-mask | draft | inside a collection | [alexandre-dumas/the-vicomte-de-bragelonne/george-routledge-and-co](https://standardebooks.org/ebooks/alexandre-dumas/the-vicomte-de-bragelonne/george-routledge-and-co) | SE publishes it inside The Vicomte de Bragelonne. |
| short-stories-poe | draft | inside a collection | [edgar-allan-poe/short-fiction](https://standardebooks.org/ebooks/edgar-allan-poe/short-fiction) | SE Short Fiction holds all of Poe's tales. |
| taras-bulba | draft | inside a collection | [nikolai-gogol/short-fiction/various-translators](https://standardebooks.org/ebooks/nikolai-gogol/short-fiction/various-translators) |  |
| the-overcoat | draft | inside a collection | [nikolai-gogol/short-fiction/various-translators](https://standardebooks.org/ebooks/nikolai-gogol/short-fiction/various-translators) | SE Gogol Short Fiction has "The Mantle", another translation; not Garnett's collection. |
| the-republic | draft | inside a collection | [plato/dialogues/benjamin-jowett](https://standardebooks.org/ebooks/plato/dialogues/benjamin-jowett) |  |
| typhoon | draft | inside a collection | [joseph-conrad/short-fiction](https://standardebooks.org/ebooks/joseph-conrad/short-fiction) |  |
| caesar-cleopatra | draft | not at SE | none |  |
| descent-of-man | draft | not at SE | none |  |
| faust | draft | not at SE | none |  |
| following-the-equator | draft | not at SE | none |  |
| hans-brinker | draft | not at SE | none |  |
| john-barleycorn | draft | not at SE | none |  |
| life-on-mississippi | draft | not at SE | none |  |
| metamorphosis | draft | not at SE | none | SE has no Kafka translation of it. |
| mysterious-stranger | draft | not at SE | none |  |
| penrod | draft | not at SE | none | Our file holds Descartes; SE has no Penrod. |
| plutarchs-lives | draft | not at SE | none |  |
| poetics | draft | not at SE | none |  |
| red-and-black | draft | not at SE | none |  |
| seventeen | draft | not at SE | none |  |
| six-records | draft | not at SE | none |  |
| star-rover | draft | not at SE | none |  |
| tales-from-shakespeare | draft | not at SE | none |  |
| therese-raquin | draft | not at SE | none |  |
| tom-sawyer-abroad | draft | not at SE | none |  |
| what-maisie-knew | draft | not at SE | none |  |
| 39-steps | ready | same work | [john-buchan/the-thirty-nine-steps](https://standardebooks.org/ebooks/john-buchan/the-thirty-nine-steps) |  |
| a-christmas-carol | ready | same work | [charles-dickens/a-christmas-carol](https://standardebooks.org/ebooks/charles-dickens/a-christmas-carol) |  |
| a-tale-of-two-cities | ready | same work | [charles-dickens/a-tale-of-two-cities](https://standardebooks.org/ebooks/charles-dickens/a-tale-of-two-cities) |  |
| alice-in-wonderland | ready | same work | [lewis-carroll/alices-adventures-in-wonderland/john-tenniel](https://standardebooks.org/ebooks/lewis-carroll/alices-adventures-in-wonderland/john-tenniel) |  |
| anne-of-green-gables | ready | same work | [l-m-montgomery/anne-of-green-gables](https://standardebooks.org/ebooks/l-m-montgomery/anne-of-green-gables) |  |
| beasts-of-tarzan | ready | same work | [edgar-rice-burroughs/the-beasts-of-tarzan](https://standardebooks.org/ebooks/edgar-rice-burroughs/the-beasts-of-tarzan) |  |
| black-beauty | ready | same work | [anna-sewell/black-beauty](https://standardebooks.org/ebooks/anna-sewell/black-beauty) |  |
| black-tulip | ready | same work | [alexandre-dumas/the-black-tulip/p-f-collier-and-son](https://standardebooks.org/ebooks/alexandre-dumas/the-black-tulip/p-f-collier-and-son) |  |
| call-of-the-wild | ready | same work | [jack-london/the-call-of-the-wild](https://standardebooks.org/ebooks/jack-london/the-call-of-the-wild) |  |
| captains-courageous | ready | same work | [rudyard-kipling/captains-courageous](https://standardebooks.org/ebooks/rudyard-kipling/captains-courageous) |  |
| david-copperfield | ready | same work | [charles-dickens/david-copperfield](https://standardebooks.org/ebooks/charles-dickens/david-copperfield) |  |
| dombey-and-son | ready | same work | [charles-dickens/dombey-and-son](https://standardebooks.org/ebooks/charles-dickens/dombey-and-son) |  |
| dorian-gray | ready | same work | [oscar-wilde/the-picture-of-dorian-gray](https://standardebooks.org/ebooks/oscar-wilde/the-picture-of-dorian-gray) |  |
| first-men-moon | ready | same work | [h-g-wells/the-first-men-in-the-moon](https://standardebooks.org/ebooks/h-g-wells/the-first-men-in-the-moon) |  |
| gods-of-mars | ready | same work | [edgar-rice-burroughs/the-gods-of-mars](https://standardebooks.org/ebooks/edgar-rice-burroughs/the-gods-of-mars) |  |
| hard-times | ready | same work | [charles-dickens/hard-times](https://standardebooks.org/ebooks/charles-dickens/hard-times) |  |
| heidi | ready | same work | [johanna-spyri/heidi/elisabeth-p-stork](https://standardebooks.org/ebooks/johanna-spyri/heidi/elisabeth-p-stork) | SE uses another translation (Stork; ours Edwards). |
| hound-of-the-baskervilles | ready | same work | [arthur-conan-doyle/the-hound-of-the-baskervilles](https://standardebooks.org/ebooks/arthur-conan-doyle/the-hound-of-the-baskervilles) |  |
| howards-end | ready | same work | [e-m-forster/howards-end](https://standardebooks.org/ebooks/e-m-forster/howards-end) |  |
| invisible-man | ready | same work | [h-g-wells/the-invisible-man](https://standardebooks.org/ebooks/h-g-wells/the-invisible-man) |  |
| jane-eyre | ready | same work | [charlotte-bronte/jane-eyre](https://standardebooks.org/ebooks/charlotte-bronte/jane-eyre) |  |
| kim | ready | same work | [rudyard-kipling/kim](https://standardebooks.org/ebooks/rudyard-kipling/kim) |  |
| land-time-forgot | ready | same work | [edgar-rice-burroughs/the-land-that-time-forgot](https://standardebooks.org/ebooks/edgar-rice-burroughs/the-land-that-time-forgot) |  |
| man-who-was-thursday | ready | same work | [g-k-chesterton/the-man-who-was-thursday](https://standardebooks.org/ebooks/g-k-chesterton/the-man-who-was-thursday) |  |
| mansfield-park | ready | same work | [jane-austen/mansfield-park](https://standardebooks.org/ebooks/jane-austen/mansfield-park) |  |
| martin-eden | ready | same work | [jack-london/martin-eden](https://standardebooks.org/ebooks/jack-london/martin-eden) |  |
| moon-and-sixpence | ready | same work | [w-somerset-maugham/the-moon-and-sixpence](https://standardebooks.org/ebooks/w-somerset-maugham/the-moon-and-sixpence) |  |
| northanger-abbey | ready | same work | [jane-austen/northanger-abbey](https://standardebooks.org/ebooks/jane-austen/northanger-abbey) |  |
| old-curiosity-shop | ready | same work | [charles-dickens/the-old-curiosity-shop](https://standardebooks.org/ebooks/charles-dickens/the-old-curiosity-shop) |  |
| our-mutual-friend | ready | same work | [charles-dickens/our-mutual-friend](https://standardebooks.org/ebooks/charles-dickens/our-mutual-friend) |  |
| persuasion | ready | same work | [jane-austen/persuasion](https://standardebooks.org/ebooks/jane-austen/persuasion) |  |
| pollyanna | ready | same work | [eleanor-h-porter/pollyanna](https://standardebooks.org/ebooks/eleanor-h-porter/pollyanna) |  |
| portrait-artist | ready | same work | [james-joyce/a-portrait-of-the-artist-as-a-young-man](https://standardebooks.org/ebooks/james-joyce/a-portrait-of-the-artist-as-a-young-man) |  |
| pride-and-prejudice | ready | same work | [jane-austen/pride-and-prejudice](https://standardebooks.org/ebooks/jane-austen/pride-and-prejudice) |  |
| princess-and-goblin | ready | same work | [george-macdonald/the-princess-and-the-goblin](https://standardebooks.org/ebooks/george-macdonald/the-princess-and-the-goblin) |  |
| princess-of-mars | ready | same work | [edgar-rice-burroughs/a-princess-of-mars](https://standardebooks.org/ebooks/edgar-rice-burroughs/a-princess-of-mars) |  |
| prisoner-of-zenda | ready | same work | [anthony-hope/the-prisoner-of-zenda](https://standardebooks.org/ebooks/anthony-hope/the-prisoner-of-zenda) |  |
| red-badge-of-courage | ready | same work | [stephen-crane/the-red-badge-of-courage](https://standardebooks.org/ebooks/stephen-crane/the-red-badge-of-courage) |  |
| return-of-tarzan | ready | same work | [edgar-rice-burroughs/the-return-of-tarzan](https://standardebooks.org/ebooks/edgar-rice-burroughs/the-return-of-tarzan) |  |
| robinson-crusoe | ready | same work | [daniel-defoe/the-life-and-adventures-of-robinson-crusoe](https://standardebooks.org/ebooks/daniel-defoe/the-life-and-adventures-of-robinson-crusoe) |  |
| scarlet-pimpernel | ready | same work | [baroness-orczy/the-scarlet-pimpernel](https://standardebooks.org/ebooks/baroness-orczy/the-scarlet-pimpernel) |  |
| sea-wolf | ready | same work | [jack-london/the-sea-wolf](https://standardebooks.org/ebooks/jack-london/the-sea-wolf) |  |
| secret-agent | ready | same work | [joseph-conrad/the-secret-agent](https://standardebooks.org/ebooks/joseph-conrad/the-secret-agent) |  |
| sense-and-sensibility | ready | same work | [jane-austen/sense-and-sensibility](https://standardebooks.org/ebooks/jane-austen/sense-and-sensibility) |  |
| sherlock-holmes | ready | same work | [arthur-conan-doyle/the-adventures-of-sherlock-holmes](https://standardebooks.org/ebooks/arthur-conan-doyle/the-adventures-of-sherlock-holmes) |  |
| sign-of-four | ready | same work | [arthur-conan-doyle/the-sign-of-the-four](https://standardebooks.org/ebooks/arthur-conan-doyle/the-sign-of-the-four) |  |
| silas-marner | ready | same work | [george-eliot/silas-marner](https://standardebooks.org/ebooks/george-eliot/silas-marner) |  |
| sister-carrie | ready | same work | [theodore-dreiser/sister-carrie](https://standardebooks.org/ebooks/theodore-dreiser/sister-carrie) |  |
| study-in-scarlet | ready | same work | [arthur-conan-doyle/a-study-in-scarlet](https://standardebooks.org/ebooks/arthur-conan-doyle/a-study-in-scarlet) |  |
| the-scarlet-letter | ready | same work | [nathaniel-hawthorne/the-scarlet-letter](https://standardebooks.org/ebooks/nathaniel-hawthorne/the-scarlet-letter) |  |
| the-secret-garden | ready | same work | [frances-hodgson-burnett/the-secret-garden](https://standardebooks.org/ebooks/frances-hodgson-burnett/the-secret-garden) |  |
| the-time-machine | ready | same work | [h-g-wells/the-time-machine](https://standardebooks.org/ebooks/h-g-wells/the-time-machine) |  |
| three-musketeers | ready | same work | [alexandre-dumas/the-three-musketeers/william-robson](https://standardebooks.org/ebooks/alexandre-dumas/the-three-musketeers/william-robson) |  |
| through-the-looking-glass | ready | same work | [lewis-carroll/through-the-looking-glass/john-tenniel](https://standardebooks.org/ebooks/lewis-carroll/through-the-looking-glass/john-tenniel) |  |
| tom-sawyer | ready | same work | [mark-twain/the-adventures-of-tom-sawyer](https://standardebooks.org/ebooks/mark-twain/the-adventures-of-tom-sawyer) |  |
| up-from-slavery | ready | same work | [booker-t-washington/up-from-slavery](https://standardebooks.org/ebooks/booker-t-washington/up-from-slavery) |  |
| valley-of-fear | ready | same work | [arthur-conan-doyle/the-valley-of-fear](https://standardebooks.org/ebooks/arthur-conan-doyle/the-valley-of-fear) |  |
| werther | ready | same work | [j-w-von-goethe/the-sorrows-of-young-werther/r-d-boylan](https://standardebooks.org/ebooks/j-w-von-goethe/the-sorrows-of-young-werther/r-d-boylan) |  |
| wizard-of-oz | ready | same work | [l-frank-baum/the-wonderful-wizard-of-oz](https://standardebooks.org/ebooks/l-frank-baum/the-wonderful-wizard-of-oz) |  |
| wuthering-heights | ready | same work | [emily-bronte/wuthering-heights](https://standardebooks.org/ebooks/emily-bronte/wuthering-heights) |  |
| apology | ready | inside a collection | [plato/dialogues/benjamin-jowett](https://standardebooks.org/ebooks/plato/dialogues/benjamin-jowett) |  |
| bartleby | ready | inside a collection | [herman-melville/short-fiction](https://standardebooks.org/ebooks/herman-melville/short-fiction) |  |
| civil-disobedience | ready | inside a collection | [henry-david-thoreau/essays](https://standardebooks.org/ebooks/henry-david-thoreau/essays) |  |
| legend-sleepy-hollow | ready | inside a collection | [washington-irving/the-sketchbook-of-geoffrey-crayon-gent](https://standardebooks.org/ebooks/washington-irving/the-sketchbook-of-geoffrey-crayon-gent) |  |
| the-call-of-cthulhu | ready | inside a collection | [h-p-lovecraft/short-fiction](https://standardebooks.org/ebooks/h-p-lovecraft/short-fiction) |  |
| 20000-leagues | ready | not at SE | none | SE declines every public-domain translation as poor (collections policy). |
| a-modest-proposal | ready | not at SE | none | SE takes no single short pieces (collections policy) and has no Swift collection yet. |
| adam-bede | ready | not at SE | none |  |
| daisy-miller | ready | not at SE | none |  |
| maggie-girl-streets | ready | not at SE | none |  |
| roderick-hudson | ready | not at SE | none |  |
| the-yellow-wallpaper | ready | not at SE | none |  |
| when-sleeper-wakes | ready | not at SE | none |  |
