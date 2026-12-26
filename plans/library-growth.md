# The library: how far it can grow

Written December 23, 2026, beside [poems.md](poems.md). The owner asked whether the library of books could be greatly expanded as the poems could. This is the evaluation, with measured figures. Nothing here is built.

## The short answer

Yes in kind, but not in thousands, and not by a program alone. The library already holds nearly everything Standard Ebooks makes. What remains is Project Gutenberg, whose catalog is vast and whose texts need an editor. Of 22 good books put through the site's own importer, **none came out ready**. I advise a first batch of 24 books, each mended and read, and a better importer before any more.

## 1. What "greatly expand" could mean

| Source | What it has | What it offers us |
|---|---|---|
| Standard Ebooks | 1,541 of our 1,584 books are theirs | Their new releases, about 15 a month by the count in `notes/standard-ebooks.md`. The best books to add, and the easiest. |
| Project Gutenberg | 61,705 English texts in the public domain in the United States | 52,660 that we do not have by title and author |
| Wikisource | Books proofread against pictures of their pages | A few by hand. It refused some of my requests at ten seconds apart, and again at forty-five, so a bulk import is out. |

**How many are worth having.** That a book exists is a poor test, and that it is opened is hardly better: nearly every book in the Gutenberg catalog is fetched 200 times a month. I used three tests in turn:

1. Prose with an author, whole in one book, not a periodical, a reference work, verse or a play: 41,887.
2. Opened at least 1,000 times in the catalog's last 30 days: 5,125. The newest books stand too high in this count, because every new book is opened at first.
3. Chosen by reading the list: a book a person would look for by name, that we lack. From the 520 most opened I chose 64, about one in eight.

Four of the 64 proved to be here already, inside a larger collection. If the rate held for all 5,125 there would be about 600. It will fall further down the list, so **300 to 600 is my estimate of the books worth having**, and it is an estimate.

## 2. How good the texts are

I put 22 of the 64, drawn at random, through `scripts/ingest-books.mjs` in a scratch copy. Second readers, coding agents who had no part in the import, read three passages of each beside the source, 29,735 words in all, and every chapter list.

| | Of 22 |
|---|---|
| Ready to ship as it came out | 0 |
| Chapters right | 0 |
| Chapters mendable by hand | 6 |
| Chapters wrong: missing, run together, or taken from a contents page | 16 |
| With note numbers, footnotes, contents, captions or an editor's pages set as text | 18 |

They found 23 misprints, or about 8 in 10,000 words, most of them already in the source: "a black threatening mad had come" for "man". That figure is a floor, since a wrong word that makes sense is not seen without the printed page, and the pictures of those pages cannot be reached from here. The importer also breaks long paragraphs in the middle of a sentence, 132 faults of that kind in the passages, and drops accents, so "à priori" is typed "a priori".

By contrast every Standard Ebooks import is checked word for word, from pages whose chapters are marked. The 22 plain texts mark nothing. Gutenberg's web pages do mark headings, notes and pages, so **an importer that reads those pages** is the first thing to build.

**Rights need a person too.** The copy of Pascal's *Pensées* opens with an introduction of 1931 by T. S. Eliot, and the copy of *Relativity* carries a web archive's page. The catalog's word covers the file. It does not say what each part is or when it was written.

## 3. What a book costs

Measured by building the site twice on this machine, as it is and with 200 more books of ordinary size (copies of ours under new names):

| | As it is | With 200 more | Each book |
|---|---|---|---|
| Files in the whole build | 19,484 | 20,014 | 2.7, and one more with a cover picture |
| Files sent to the site's host | 12,169 | about 12,371 | 1 |
| Size of the build | 2,150 MB | 2,289 MB | 0.7 MB |
| Time to build | 274 s | 296 s | 0.1 s |
| JSON in the repository | 925 MB | 1,038 MB | 0.6 MB, about 0.2 MB packed |

The builds left out the link-preview cards, and this is not the host's machine. Time is not the limit. The host gives a build 20 minutes.

**The largest number the design can hold:**

- **The whole build** passes our limit of 20,000 files after about 130 more books with covers, or 180 without. The poems want 350 of the same files.
- **Files sent** leave room for about 790 books. With a margin of 500 for everything else the site will grow by, about 300.
- **The repository** would pass 1,200 MB of book text at about 2,050 books.

So the present design holds **about 1,900 books with a margin**, if the first limit is lifted (question 6 in [poems.md](poems.md)). Several thousand would need each book's page to be answered by a function, as the new poems' pages are. I would not build that for books nobody has asked for.

## 4. Should the texts leave the repository?

The owner decided on December 21, 2026 that the reading data stays in it ([open-source.md](open-source.md), section 3). **I recommend keeping that decision.**

- *For staying:* mending a book is the easiest way in for someone who does not write code. The text is there to read, change and send back, and no build waits on another host.
- *For leaving:* a copy of the repository without its history is already about 815 MB packed. `docs/start.md` has a lighter clone for this.

**The one-time tidying of the history** should drop only what is no longer used, above all the old Gutenberg texts that the Standard Ebooks editions replaced. If the texts are ever to leave, that is the moment, since a second rewrite would break every copy a second time. So the owner should settle this question before the tidying, and not after.

## 5. Covers

All Standard Ebooks books have a cover picture. A book without one leaves its space empty in a list, and on a shelf shows its title on a plain ground. For new books I recommend **a cover drawn by the page itself**: the title and author in the site's reading type, between two rules, on one of six dark grounds (board 10). It is no file, needs no rights, and looks meant. A painting may take its place later, by the rules the covers have now.

## 6. What I recommend

1. **Keep taking every new Standard Ebooks release.** Their text comes from their repositories on GitHub. The sync tool also reads the new-releases feed on their website, and if nothing at all is to be fetched from there, it needs another way to learn of a new book.
2. **Build the importer for Gutenberg's web pages (LG1),** with a check of every word against the source, chapters from the page's own headings, and notes, captions and editors' pages left out.
3. **Ship a first batch of 24 (LG2),** about 13 MB, each with its chapters checked against its contents page, its rights recorded, and 5,000 words read by a second reader, with no more than 2 misprints left in 10,000 words.
4. **Count what is typed** as the batches go on. (This first said to wait two months after the 24; section 7 has the decision.)

**The first batch.** Chiefly prose, with few formulas, tables or diagrams:

| Book | Author |
|---|---|
| *The Confessions* | St. Augustine |
| *Narrative of the Captivity and Restoration of Mrs. Mary Rowlandson* | Mary Rowlandson |
| *Utilitarianism* | John Stuart Mill |
| *Extraordinary Popular Delusions and the Madness of Crowds* | Charles Mackay |
| *Emile* | Jean-Jacques Rousseau |
| *The Garden Party, and Other Stories* | Katherine Mansfield |
| *How to Live on 24 Hours a Day* | Arnold Bennett |
| *Public Opinion* | Walter Lippmann |
| *The Chemical History of a Candle* | Michael Faraday |
| *The Blue Fairy Book* | Andrew Lang |
| *The Merry Adventures of Robin Hood* | Howard Pyle |
| *Japanese Fairy Tales* | Yei Theodora Ozaki |
| *The Fairy Tales of Charles Perrault* | Charles Perrault |
| *The Children of Odin* | Padraic Colum |
| *Notes on Nursing* | Florence Nightingale |
| *Twice-Told Tales* | Nathaniel Hawthorne |
| *Kwaidan* | Lafcadio Hearn |
| *The History of Mary Prince* | Mary Prince |
| *The Velveteen Rabbit* | Margery Williams Bianco |
| *The Expedition of Humphry Clinker* | Tobias Smollett |
| *The Adventures of Roderick Random* | Tobias Smollett |
| *Democracy in America* | Alexis de Tocqueville |
| *The Aran Islands* | J. M. Synge |
| *The Open Boat, and Other Stories* | Stephen Crane |

Each translator's year is still to be shown before its book is taken, and each short story checked against the stories we have.

**I advise against** a bulk import of Gutenberg, books chosen by how often they are opened, books of formulas and diagrams (*Opticks*, *Relativity*, *Chess Fundamentals*), any import from Wikisource by the hundred, and a count of books as a goal.

## 7. Decided

The owner, December 23, 2026: "I want to maximize the music available and poems available and books available."

The owner did not answer the questions one by one. The coordinating session decided these in the owner's place that day, and any of them can be changed:

1. Every book worth having is wanted, 300 to 600 and more if the test in this plan allows, and not a batch of 24 followed by two months of waiting.
2. The importer for Gutenberg's web pages comes first. The 24 are the first batch, to prove it, and batches of about 50 follow as each passes.
3. The texts stay in the repository. Its size is measured as the books come.
4. Covers are drawn by the page.
5. Every new Standard Ebooks release is taken too. The site learns of them from the repositories on GitHub, never from their website.
6. Before the library nears 1,900 books, a design comes first for pages answered by a function, with what they cost.

The boards are the private page named in [poems.md](poems.md), "The boards".

## A design for more than 1,900 books

Measured on December 23, 2026, on a build with 1,744 books and the shared poems, accounts off.

| | Now | One more book |
|---|---|---|
| Files sent to the site's host | 12,155 of our 13,000 | 1, its page of about 150 KB |
| Files on the data host | 7,937 | 2 or 3 |
| The build | 279 seconds | about 0.05 seconds |
| The repository | 935 MB packed | about 0.2 MB packed |

**The room is larger than I said.** The limit that binds is the 13,000 files sent, now that the whole may pass 20,000. It holds about 840 more books, or some 2,580 in all, if nothing else grows. So nothing need be built at 1,900. I would build the design below at about 2,300, to keep 280 files free for other work.

On December 24, 2026, 924 large pictures (backgrounds, space, and myths) went to the data host as the covers had, which frees as many files. The build then sent about 11,600, with 1,794 books in it.

**What a book costs, measured on December 24, 2026**, on a build with accounts on and 1,958 books: 21,304 files, of which 11,878 were sent to the site's host. A book adds 1 file sent, its page, and 2.2 on average to the data host: its `index.json`, and a file for each megabyte or so of its text. That is about 3.2 files a book, or 160 for a batch of 50. A Standard Ebooks book adds its cover in two sizes.

So two limits come into sight, and they are not alike:

- *The whole build,* 24,000 files (`MAX_WHOLE`), is our own guard. The host counts only what is sent to it, and the data host has no such limit. At 160 files a batch the build passes 23,000 after about ten more batches, near 2,500 books. **Proposed:** raise the guard to 30,000 when the build reaches 22,500, in one line of `check-markdown`, since a file on the data host costs the deploy nothing but the seconds to send it once.
- *The files sent,* 13,000, is the limit that binds. It leaves room for about 1,100 books if nothing else grows. **Proposed:** build the design below at about 2,300 books, as planned, which frees some 1,900 files.

**The design.** It is the one the poems use (`functions/poem/`).

1. One page is built, `/library/book/`, from the template the books have now, with its parts empty.
2. A function answers `/library/<slug>/`. It fetches that page and the book's `index.json` from the data host, writes the title, the description, the picture, the chapters and the first page of text into it, and keeps the answer in the cache for a day.
3. Books keep their addresses. The 400 most opened keep a built page, so most visits never reach the function. The rest lose theirs, which frees about 1,340 files.
4. The site map, the search, the shelves and Similar books read `library.json`, as now, and do not change.
5. A book that is not there is the site's own 404. If the data host does not answer, the page goes out empty and the reader asks for the book itself, as it does today when a person turns to another chapter.

**What it costs.**

- *Requests.* The free plan answers 100,000 function calls a day for the whole account. A call is one view of a book without a built page that the cache does not hold. A crawler that reads all 2,000 of them uses 2,000.
- *Time.* A poem's page takes under 1 ms of the 10 ms a call may use. A book's `index.json` is larger, 20 to 60 KB, so I expect 2 to 3 ms. It must be measured before it is relied on. The first view in a region waits for one fetch from the data host, about a tenth of a second.
- *Work.* About one release: the function, the template with empty parts, the gates that read a book's built page (`books`, `book-page`, `book-reader`, `seo`, `share-page`, `item-pages`), and a check that the address of every book still answers.
- *Risk.* A page that is wrong for one book is wrong for all of them. The poems will have run this way for some weeks by then.

**The repository is the other limit.** Every book's text stays in it, by decision. At 0.2 MB a book, 500 more books add about 100 MB to a copy that is 935 MB today. GitHub asks that a repository stay under 5 GB, so this is slow to matter, but every new copy of the site takes longer to fetch.

## A book's page from a function: who gets what (December 26, 2026)

Asked for by the coordinating session before anything is built. Measured on a build with accounts on and 2,058 books: 21,923 files, of which 12,299 are sent to the site's host. That is 701 short of our 13,000. The last 354 files sent were 51 books and 303 of other work, so at this pace the limit comes in two or three batches, and not at 2,300 books.

**Two things in the design above are wrong.**

- *A cached page still costs a call.* The host's own pages say that a function runs before its cache, so every view counts, and what the cache saves is the work and not the call.
- *Four hundred built pages cannot be spared.* Once `/library/*` goes to a function, a built page under it does too, unless `src/_routes.json` leaves it out by name. That file takes 100 rules in all, and we use 19. About 80 books could be spared.

**Who gets what.**

- *A crawler* gets the whole page, as now: title, description, address, structured data, chapters, and text, with no script to run. A book that is not there is a true 404. Reading all 2,058 books is 2,058 calls, so ten crawlers in a day are some 20,000.
- *A reader offline* sees no change. The service worker keeps each page a person has opened, whoever made it, until the next deploy, and the book's text beside it. One fault to avoid: a page sent out empty because the data host did not answer must not be the copy that is kept.
- *A slow phone* downloads the same page: 160 KB, or 44 KB as sent. The first view in a region also waits for the data host, about a tenth of a second by estimate. Later views there wait only for the function.

**The day's calls.** The free plan allows 100,000 a day, for the site's functions and the account service together, and starts again at midnight UTC. How many are used now I have not looked up. Past the limit the host serves the built files alone, so every book without one would be a 404 until midnight. A rule in `_redirects` might send the empty page in its place, but that must be tried on a preview first.

**The work of one call.** Ten milliseconds are allowed. On this machine the page's sum takes 0.2 ms, and reading the largest outline (about 400 KB) 0.4 ms. Writing the parts into a page of 160 KB can only be measured on the host.

**The cache.** The finished page is kept for a day, by its address and the build's sum, so a new build never sends an old page. It is kept in each data center apart. A browser asks again after five minutes, where today it asks every time.

**What I recommend.** Do not build it yet. The host takes 20,000 files, and 13,000 is our own number. Raising it to 16,000 gives room for 3,701 more files, costs no calls, and leaves 4,000 free under the host's limit. A built page cannot run out of calls at noon. The function is then worth building near 15,000 files sent, and only with the day's use looked up first. The 13,000 was set on purpose ([poems.md](poems.md), the sixth of the decisions), so raising it is a decision to be made and not a repair.

**Decided (December 26, 2026), by the coordinating session in the owner's place:** as recommended. `MAX_FILES` is 16,000, from 13,000, and the function is built when a build sends 15,000, after the day's calls have been looked up.

## The language a book was translated from (December 26, 2026)

`/library/translated/` lists 427 books. The words that name each one's language stand beside it in `src/_data/bookLanguages.json`, with where they were found. These 39 translations are left off (35 when the page opened, and four of the eleventh batch), so that nobody seeks them twice. Each stays in the library as before, and joins the list when a source is found: a scan of its title page, or a library's record of this very translation. What is known of the author does not count.

**For 33, nothing says it.** Two readers searched the whole text of each, and its catalog record holds no line that names a language with the word Translations.

- _Camille_, Alexandre Dumas fils (`camille`, Project Gutenberg 1608)
- _Carmen_, Prosper Mérimée (`carmen`, Project Gutenberg 2465)
- _Casanova’s Homecoming_, Arthur Schnitzler (`casanovas-homecoming`, Project Gutenberg 9310)
- _Colomba_, Prosper Mérimée (`colomba`, Project Gutenberg 2708)
- _Creative Evolution_, Henri Bergson (`creative-evolution`, Project Gutenberg 26163)
- _Democracy in America, Volume 1_, Alexis de Tocqueville (`democracy-in-america-1`, Project Gutenberg 815)
- _Democracy in America, Volume 2_, Alexis de Tocqueville (`democracy-in-america-2`, Project Gutenberg 816)
- _Germania_, Tacitus (`germania`, Project Gutenberg 2995)
- _Fundamental Principles of the Metaphysic of Morals_, Immanuel Kant (`groundwork-of-the-metaphysics-of-morals`, Project Gutenberg 5682)
- _Immensee_, Theodor Storm (`immensee`, Project Gutenberg 6650)
- _In Praise of Folly_, Desiderius Erasmus (`in-praise-of-folly`, Project Gutenberg 30201)
- _Indiana_, George Sand (`indiana`, Project Gutenberg 63445)
- _Laughter_, Henri Bergson (`laughter`, Project Gutenberg 4352)
- _Letters of Anton Chekhov_, Anton Chekhov (`letters-of-anton-chekhov`, Project Gutenberg 6408)
- _Manon Lescaut_, Abbé Prévost (`manon-lescaut`, Project Gutenberg 468)
- _Norse Tales and Sketches_, Alexander Kielland (`norse-tales-and-sketches`, Project Gutenberg 14593)
- _Thaïs_, Anatole France (`thais`, Project Gutenberg 2078)
- _The Athenian Constitution_, Aristotle (`the-athenian-constitution`, Project Gutenberg 26095)
- _The Birth of Tragedy_, Friedrich Nietzsche (`the-birth-of-tragedy`, Project Gutenberg 51356)
- _The Chinese Fairy Book_, Richard Wilhelm (`the-chinese-fairy-book`, Project Gutenberg 29939)
- _The Cossacks_, Leo Tolstoy (`the-cossacks`, Project Gutenberg 4761)
- _The Crime of Sylvestre Bonnard_, Anatole France (`the-crime-of-sylvestre-bonnard`, Project Gutenberg 2123)
- _The Indolence of the Filipino_, José Rizal (`the-indolence-of-the-filipino`, Project Gutenberg 6885)
- _The Jewish State_, Theodor Herzl (`the-jewish-state`, Project Gutenberg 25282)
- _The Life of the Bee_, Maurice Maeterlinck (`the-life-of-the-bee`, Project Gutenberg 4511)
- _The Life of the Spider_, Jean-Henri Fabre (`the-life-of-the-spider`, Project Gutenberg 1887)
- _The Princess of Clèves_, Madame de La Fayette (`the-princess-of-cleves`, Project Gutenberg 467)
- _The Yoga Sutras of Patanjali_, Patanjali (`the-yoga-sutras-of-patanjali`, Project Gutenberg 2526)
- _Undine_, Friedrich de la Motte Fouqué (`undine`, Project Gutenberg 2825)
- _Astronomy for Amateurs_, Camille Flammarion (`astronomy-for-amateurs`, Project Gutenberg 25267)
- _The Mason-Bees_, Jean-Henri Fabre (`the-mason-bees`, Project Gutenberg 2884)
- _The Life of the Fly_, Jean-Henri Fabre (`the-life-of-the-fly`, Project Gutenberg 3422)
- _Social Life in the Insect World_, Jean-Henri Fabre (`social-life-in-the-insect-world`, Project Gutenberg 18350)

**For six, the source leaves it open, or there is no translation.**

- _A Brief Account of the Destruction of the Indies_, Bartolomé de las Casas (`a-brief-account-of-the-destruction-of-the-indies`, Project Gutenberg 20321). The title page names Spanish as first, then Latin, Dutch, and French versions, and does not say which one the English was made from.
- _Heimskringla_, Snorri Sturluson (`heimskringla`, Project Gutenberg 598). Its file says the work was written in Old Norse, and nothing in it says the translator worked from that.
- _Letters of Abelard and Heloise_, Peter Abelard and Heloise (`letters-of-abelard-and-heloise`, Project Gutenberg 35977). The preface says the letters were written in Latin and are best known through a French paraphrase, and does not say which the English follows.
- _Revelations of Divine Love_, Julian of Norwich (`revelations-of-divine-love`, Project Gutenberg 52958). Not a translation: old English with its spelling made modern.
- _The Confessions_, Saint Augustine (`the-confessions`, Project Gutenberg 3296). One line of the text speaks of "we Latins", which is a hint and not a statement.
- _The Travels of Sir John Mandeville_, John Mandeville (`the-travels-of-sir-john-mandeville`, Project Gutenberg 782). An old English text with its spelling made modern. Its catalog record says "Translated from Anglo-Norman", of the old text and not of this one.
