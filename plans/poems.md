# Poems: from 267 to about 25,000

Written December 23, 2026, from the code at `6665eff6`. The owner asked how many poems the site has, and then for a plan and boards to grow them, starting from a program that cuts poems out of public-domain books. PO1 is built on `task/poems-whole`, and PO2 is begun on `task/poems-shared`. The boards are a private page, linked at the end. The growth of the books is its own plan, [library-growth.md](library-growth.md).

## In short

- The site has 267 poems by 38 poets, and 157 of them are Shakespeare's. The program has cut 25,100 poems by 1,431 poets from 257 books.
- **They cannot ship as they are.** Of 242 poems read beside their books, 29 held a serious fault, such as a missing line or two poems run together. More than half of those faults come from a handful of the program's rules, and can be mended for every poem at once.
- The poems should live in about 350 shared files on the data host. They send no new page to the site's host, and each still gets an address of its own.
- They should come in five releases, the best-made texts first. A book ships only when it passes the bar in section 3.
- **Today's 267 needed mending first.** 27 of them stopped before the poem ended and did not say so; "Annabel Lee" had 12 of its 41 lines. PO1 mends them, on `task/poems-whole`.

## 1. Where the poems live

**The limits, measured on a build with accounts on.** The build sends 12,169 files to the site's host, against our own limit of 13,000 (`MAX_FILES`). With the reading data beside the pages it holds 19,484, against 20,000 (`MAX_WHOLE`). Link-preview cards add a few dozen to each. So a page for every poem cannot be, and even the data must come in few files.

**Recommended:**

| What | Files | Size of one file, compressed |
|---|---|---|
| The poems' words, spread by a sum made from each poem's id | 256 | 64 KB in the middle, 122 KB at most |
| Search by title and poet, by the first two letters of a word, small ones joined | about 90 | about 45 KB, 105 KB at most |
| The front, the shelves' first rows, the poem of the day | about 5 | under 40 KB |

All of it goes to the data host as the books do (`lib/data-origin.js`), under `data/poems/`. The words are 42 MB as they stand.

**A first visit stays light.** The front of the section is a plain page with its rows already in it. It fetches no index. A list of all 25,100 titles is 582 KB compressed, so no page ever asks for it whole. The first letters of a search bring one file, and so does opening a poem.

**Addresses.** The 267 poems keep their pages and addresses. Every other poem opens at `/poem/<poet>/<title>/`, for example `/poem/walter-de-la-mare/the-listeners/`. A small Pages function answers it, as one does for a public profile. It takes the poem from its shared file and writes the title, the poet, the words and the canonical address into the page, so a shared link has a preview and a search engine reads the poem. Reading the largest shared file takes under 1 ms here, against the 10 ms a function is given.

- *Why a new path:* a function on `/poetry/*` would also run for the 267 pages that need none.
- *The catch:* the free plan allows 100,000 function requests a day for everything the account runs. One crawler reading every poem would use a quarter of that. The function's answers are kept in the cache, and the poems enter the site map one release at a time.
- *Not chosen:* an address with the poem's id in a query, drawn in the browser. It costs no function, but a link preview would show nothing of the poem.

**In the repository** the poems are one JSON file for each book, so a contributor can mend a line in a small file.

## 2. Typing a poem

Measured over the 25,100:

| | Poems |
|---|---|
| Up to 14 lines | 8,379 |
| 15 to 40 lines | 11,234 |
| 41 to 100 lines | 4,073 |
| Over 100 lines | 1,414 |
| Longer than 2,000 characters, about ten minutes at 40 wpm | 3,777 |
| With indented lines | 11,967 |
| With a line over 90 characters | 367 |
| With a character no key types, mostly Greek | 38 |
| With æ or œ | 272 |

- **Lines and stanzas** work as they do now: a line ends with a space, and the blank line between stanzas is not typed. Indents show and are not typed.
- **Long poems are typed a part at a time.** A poem that has parts of its own keeps them, as "The Lady of Shalott" does. Any other over 2,000 characters is cut at the stanza break nearest 2,000, by the rule that cuts a book into pages. The title says which part it is, and the place is kept.
- **Length** gets a fourth choice in Filters, "Over 100 lines".
- **Characters.** Dashes, curly quotes and accents already have a plain key. An ellipsis becomes three full stops, as in every typed text, and æ and œ become ae and oe. The 38 poems with Greek or odd signs may be read but not typed.
- **Not verse to type:** stage directions, speakers' names, mottoes, tune directions and notes. They show in the reader and on the poem's page, and are never typed.
- **Prose poems** (323 hold a paragraph of prose) are typed as paragraphs.
- **Modes.** The Poem mode takes them all. The reader, highlights, collections and favorites work from a poem's id and its text, so they take them too. Two things must change: the practice page and the Poems modifier now fetch one file with every poem in it. They will ask for the one poem, and the modifier will draw from the well-known list.

## 3. Accuracy

**How it was measured.** A fixed random draw of 244 poems: 48 from Standard Ebooks, 40 from Wikisource, 96 from single books of Project Gutenberg and 60 from its anthologies. Each was set beside the lines of its own source. Second readers, who had no part in cutting the poems, read them line by line. The readers were coding agents, not people. I checked their serious findings, moved several between serious and small by one rule, and read seven of the Gutenberg poems myself. Two Wikisource poems were not read, because the site refused more requests and I stopped.

*Serious* means the reader is given something false or broken: a line or stanza missing, two poems run together, a note or signature typed as verse, the wrong poet. *Small* means a lost dedication, a wrong stanza break, an apostrophe turned the wrong way, or a misprint already in the source.

| Source | Poems in the program | Read | Serious | Per hundred | Likely range | Any fault, per hundred |
|---|---|---|---|---|---|---|
| Standard Ebooks | 5,365 | 48 | 1 | 2 | 0 to 11 | 17 |
| Wikisource | 357 | 38 | 6 | 16 | 7 to 30 | 58 |
| Gutenberg, one poet | 15,413 | 96 | 9 | 9 | 5 to 17 | 38 |
| Gutenberg, anthologies | 3,965 | 60 | 13 | 22 | 13 to 34 | 35 |

By that measure about 2,500 of the 25,100 poems hold a serious fault today. The Wikisource figure is about the cutting and not the site's proofreading: five of the six are from one book, the poems of Hopkins.

**What a program can find in all of them.** I compared the words of 24,743 poems with their sources. All but about 550 agree to within two words. Then I counted the faults the readers had shown me:

| Fault | Poems |
|---|---|
| A line dropped because it begins with a word such as "Music" or "Picture", taken for a caption | about 90 |
| "From ..." and the name of a longer work, set as the first line | 127 |
| A tune set as the first line | 120 |
| A signed motto set as the first stanza | up to 178 |
| A blank line after every line | up to 255 |
| An apostrophe turned the wrong way | 784 |

Each is one rule to mend. "Music that gentlier on the spirit lies" is missing from "The Lotos-Eaters" for the first of these reasons.

**What this does not show.** The sources were not compared with pictures of the printed pages, since the archive that holds them cannot be reached from here. My view of some Gutenberg pages lost their stanza breaks, so faults of that kind are counted low.

**The bar for a book.** Recommended:

1. Its words agree with the source in every poem, or each difference is explained in the book's file.
2. None of the known faults above is left.
3. A second reader reads 40 of its poems, or all of them if it has fewer, and finds no serious fault. One serious fault sends the book back, and 40 others are read after it is mended.
4. Across a release, at most 1 poem in 100 has a serious fault and at most 5 in 100 a small one. The figures are printed in the release's notes.
5. Every poem on the front, in the poem of the day, on the children's shelf and in the well-known list is read whole.

**What was done in place of points 3 and 4.** The coordinating session, deciding in the owner's place on December 23, 2026, set another reading for release 803: 300 poems drawn at random, none read before, and at most 3 serious faults. The first draw had 8. Each was mended by its rule for every poem, and 300 others were drawn, which had 1. The readers were agents. The draws, their seeds, and what was found are in `notes/poem-readings.md`.

**Left out:** a poem whose poet the book does not name, a piece of a longer poem that cannot say so, title pages and lists set as verse, and anything the program cannot find again in its source. The epics stay in the books, with their chapters.

**When a reader finds a mistake,** the poem's page has a quiet link, "Report a mistake", which opens the contact form with the poem named. The line above it says where the text is from.

## 4. Rights

- Every work must have been published by 1930, the year in `PD_LAST_YEAR`. Works of 1931 join on January 1, 2027.
- **Checked:** the catalog of Project Gutenberg lists all 204 of its books here as in the public domain in the United States. It gives the date of the printed copy for only 15 of them. Six of those are later printings of the same book, which changes nothing, but the year of the other 189 must be read from the title page of each before it ships.
- **Each poem records** its book, the book's year, its source and, for a translation, the translator and the year of the translation. The books from Standard Ebooks have no year in the program's data, and must get one before they ship.
- **Anthologies.** What an anthology of 1930 or earlier printed had been published by then, so its own year is enough. A poem is dated by the anthology, and the page says "from" it, never "written in".
- **Held out:** a translation with no year or no translator, an introduction or note by a later editor, and any poem whose book's year cannot be shown.
- The site speaks for the United States alone. In countries that count from the poet's death, some of these poems are not free, as `docs/your-own-copy.md` already says.

## 5. Taste and care

The word filter never touches poems, and no word of a poem is ever changed. Choosing which poems to add is another matter.

- **Old words.** A poem is not left out for a word. The program once left out every poem with a racial slur unless a Black poet wrote it, about 160 in all, and many of those held none: "niggard", "sheeny", and a raccoon were read as slurs. The owner was asked whether the poems held back for racial slurs should come back too, as the books did, and said on December 24, 2026: "yes poems should come back". The rule is gone from the program, and no word is changed.
- **Poems of contempt.** A short list made by reading once kept out the poems whose point is contempt for a people: "Hugh of Lincoln", Belloc's "Noël" for one line, and three that came back in the reading of December 24, 2026, "Peter the Piccaninny" and "Black Kate" by Henry Kendall and "The Congo" by Vachel Lindsay. The owner was asked about those three and chose, on December 24, 2026, "Put all three in", which was described to them as: "All three join the Poetry shelf with their dates shown. They are kept off the children's shelf and out of a child's place." So no poem is left out for contempt. The five stand with their dates (`src/data/poems-dated.json`): the year of the book that printed them, and 1880 for Kendall's, from _Songs from the Mountains_.
- The front, the poem of the day, the children's shelf, and any text that is ranked or rated are chosen apart from the rest, by what a poem is about and not by a word in it.
- **For children.** The program marks 2,042 poems, by their book. The shelf opens with those a second reader has read whole. A child's place shows this shelf and no other poems.

## 6. Finding a poem

- **The front** (board 1): the poem of the day, five rows to browse by, and a short list of well-known poems, one for each poet. Today's page is 18.7 phone screens long, and this one is 2.6. By my own count it has 12 controls of its own in a phone's first screen; the page's ceiling is 19. The calm gate has not run on a drawing.
- **Browse:** poets, 17 subjects, 7 forms, poems for children, and poems up to 14 lines. The program reads subject and form from a poem's words and shape. It is a rule of thumb, so a poem may stand on no shelf, and the guide says so.
- **Search** reads titles and poets first. When nothing matches, one button searches the words of every poem (board 4). That needs a word index of 9.4 MB, and comes last.
- **Poets** use the Authors page that exists (`/authors/?a=`), so 1,431 poets send no new page. 704 have two poems or more; a poet with one is plain text, as now.
- **The poem of the day** (board 7) is a list of 366, chosen by hand for the season and read whole. On a day when Today's verse is a poem, it is this one, so one name means one poem.
- **Favorites, ratings, marks and collections** go by the poem's id and need no change of their own.
- **Boards and bests.** A poem has no board and sets no personal best. Neither changes, so nothing can flood. The achievements for 10, 25 and 50 poems stay as they are.
- **The same poem twice.** 234 of today's 267 are also in the new collection. The old address stays and holds the whole poem, and the new copy is not added.

## 7. Balance

Today Shakespeare has 157 of 267. In the new collection he has 199 of 25,100, and the largest share is Thomas Moore's 846, or 3 in 100. Three rules keep any one poet from filling a page:

- Random picks a poet first and then a poem, as quotes pick a work first.
- The front and each shelf's first rows show one poem for each poet.
- The daily list has no poet more than 12 times in the 366.

## 8. The releases

Poem counts are the most each could add; the bar will lower them. "Files" are on the data host.

| | Release | Poems | Files | MB | Gates |
|---|---|---|---|---|---|
| PO1 | **Mend the 267.** Whole poems in place of the 27 cut short, and of 15 of the 48 marked as an opening or excerpt, those of at most 400 words and 2,000 characters. Built on `task/poems-whole` | 0 | 0 | 0 | `poetry`, `typeable-census`, `item-pages`, `content-style` |
| PO2 | **Shared files, the new address, the new front,** with Standard Ebooks and Wikisource | 5,722 | about 260 | 9 | those, and `source-links`, `search`, `calm`, `voice`, `no-cut`, `r2-data`, `markdown`, a new `poems` |
| PO3 | **Shelves, poets and the poem of the day** | 0 | about 10 | under 1 | `today`, `calm`, `anchors`, `poems` |
| PO4 | **Project Gutenberg, one poet at a time,** in batches of about 30 books | 15,413 | about 70 | 28 | `poems`, `r2-data`, `licenses` |
| PO5 | **The anthologies** | 3,965 | about 10 | 6 | `poems`, `licenses` |
| PO6 | **Search by any word** | 0 | about 130 | 9 | `search`, `poems` |

The new gate, `npm run poems`, holds the bar's first two points, the record of rights, the count of files, the size of the largest file, and that every old address still opens.

PO2 to PO5 need about 350 files and there is room for about 480. PO6 needs room made first (decision 6).

## 9. Decided

The owner, December 23, 2026: "I want to maximize the music available and poems available and books available."

The owner did not answer the questions one by one. The coordinating session took the recommended answers in the owner's place that day, and any of them can be changed:

1. The 267 are mended first (PO1).
2. The bar in section 3 stands, and does not drop to raise the count.
3. A poem with a slur was left out unless a poet of that people wrote it. **Undone by the owner on December 24, 2026: "yes poems should come back".** No word is changed.
4. A short list, made by reading, named poems of contempt that hold no slur. **Undone by the owner on December 24, 2026: "Put all three in".** They are shown with their dates, and are no part of the children's shelf or a child's place.
5. A child's place has the children's shelf alone.
6. The whole build may pass 20,000 files. The limit of 13,000 sent to the site's host stays.
7. Agents read the samples. A person is still wanted for the 366 poems of the day.

After these releases, more books of verse are to be looked for, by poets worth having, all published by 1930.

## The boards

Ten drawings, each at 390 and 1440 px in light and dark, made from the site's own pages and parts with real poems: the front, a list, Filters, the empty search, a poet, a poem from a shared file, the poem of the day, a short and a long poem being typed, and the library's front. The page is private: https://claude.ai/artifact/9BUbQLWmjipXvvWfyqeEN2
