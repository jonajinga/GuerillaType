# Shelves

The owner, December 5, 2026: "we can do much better with the shelves page: I'm thinking more themes, more lengths, more periods as well as a nice scroll for each shelf and the books' pictures/titles. thoughts on how to make this world class? also perhaps user shelves?" and, on the proposal, "I approve of your shelves plan, write it thoroughly." They also asked how shelves can serve every part of the Library: books, quotes, recipes, the encyclopedia, plays, songs and the rest.

The model is the best of the reading and listening services: one idea, rows of things to pick up, made by hand where it matters and worked out from the data everywhere else. Every shelf says what it is in a few words, every count is computed, and nothing on a shelf is put there because someone paid for it.

## Where shelves stand

- `src/_data/shelves.js` defines ten shelves in three groups: seven themes (Mysteries, Horror, Adventure, Science fiction, Comedy and satire, Travel, The sea), two lengths (under 15 minutes, 15 to 30 minutes, short stories and speeches only, at 40 wpm), and one period (the ancient world, before 500).
- `/shelves/` lists them as rows of names and counts; `/shelves/<id>/` lists one shelf.
- `src/_data/libraryShelves.js` draws the same themes as rows of covers on the front of `/library/`, with Continue reading and Recommended for you, which the browser fills.
- The books carry tags the shelves do not use yet: Drama (116), Philosophy (90), Children's (85), Poetry (81), Fantasy (73), Autobiography, Memoir and Biography (74), Spirituality (39) and Nonfiction (137). Every book carries its year.

## The standard

1. **A shelf earns its place.** It shows only when it holds at least 12 items (8 for a kind with fewer texts), and a shelf's description says in one line what joins its items.
2. **Counts are computed.** No number is typed; each is the length of the shelf's list in that build.
3. **Whole cards, never cut off.** A row shows whole cards at every width; titles and authors wrap, never clip (the owner, November 29, 2026). The row scrolls by whole cards.
4. **Every row works by touch, mouse and keyboard.** Swipe on a phone, arrows on a computer, Tab into the row and the arrow keys along it, Home and End to its ends; a screen reader hears the shelf's name, its count and each item's title and author.
5. **Fast.** Covers load only as they near the screen, the first screen draws without waiting for any, and each page stays under its size budget and its calm ceiling.
6. **True in both builds.** Anything that needs an account (sharing a shelf, a shelf on a public profile) is shown only in the build with accounts.

## 1. More shelves

**Themes,** from the tags the books carry, each with stories, poems and plays where they share the tag:

- Fantasy; Drama; Philosophy; Poetry; For young readers (Children's); Lives and letters (Autobiography, Memoir and Biography); Faith and the spirit (Spirituality); Ideas and arguments (Nonfiction other than the above).
- Later, themes made by hand from the books' descriptions and the owner's review: war and soldiers, love and courtship, crime and detection beyond the classic mystery, ghosts and the uncanny, the frontier and the West, animals, school days, cities, the sea already exists. Each hand-made theme is a list of ids in one data file, reviewed before it ships.

**Lengths,** for every kind, timed at the person's own recent speed (or 40 wpm until there is one):

- A sitting: under 15 minutes.
- An evening: 15 to 60 minutes.
- A weekend: 1 to 5 hours.
- A long read: 5 hours and more.

**Periods,** by first publication:

- The ancient world (before 500); the medieval world (500 to 1500); the Renaissance and after (1500 to 1700); the 1700s; the Romantics (1780 to 1837); the Victorians (1837 to 1901); the turn of the century (1890 to 1914); the war years and the 1920s (1914 to 1930).
- Each period shelf has a one-line note on its time, written in the site's voice.

**Places,** where the data allows: English and American, Russian, French, German, ancient Greek and Roman, Chinese and Japanese, the rest of the world; from the author's notes, reviewed by hand.

**Shelves made from the site's own life:**

- **Most typed this month**, from the account service's totals of runs (with accounts only; never a person's name).
- **Finished by the most people**, the same way.
- **New in the library**, the texts added in the last 60 days, from each text's date of addition.
- **This season's book** and the year's text, as rows.
- **Short and loved**: the most typed of the sitting-length texts.

## 2. The Shelves page as a bookcase

- **Rows of covers.** Each shelf is a row of whole covers that scrolls sideways, its name and count above, a one-line description under the name, and See all at the end of the row and beside the name.
- **Groups as sections:** Themes, Lengths, Periods, Places, From the site, Your shelves. A section's chip row at the top jumps to it.
- **Cover cards:** the cover, the title (wrapping), the author, and one quiet line of length ("about 2 hours at your speed"). Started books show a thin progress bar under the cover; finished ones a small mark.
- **No cover, no gap:** a text without a picture gets a typeset cover in the site's own style (title and author on paper, a rule, the kind's mark), drawn as SVG, so every row is complete.
- **The shelf's own page:** a large header with the description, the count and the total reading time; filters (kind, length, started or not) and sorts (title, author, year, length, most typed); and a grid of covers that turns into a list on a phone, as the person chooses.

## 3. Your shelves

- **Made for you:** Continue reading, Finished, Read in the reader and Want to read, filled from progress and from an Add to shelf button.
- **Shelves you name and fill:** Add to shelf on every text's page and in every row's menu; a shelf takes any kind of text, not only books. Reorder by dragging, or with Move up and Move down for the keyboard and screen readers.
- **Kept and synced:** on the device without an account; with one, synced like the rest of the profile.
- **Shared, with accounts:** a shelf can be shared by link (a read-only page with its covers) and shown on a public profile. Like every feature it starts on and can be turned off, and the privacy page says how.
- **Typing a shelf:** a shelf can be typed in order, one text after the next, as a reading list is.

## 4. Shelves across the Library

Every part of the Library gets the same front: a title, search, a few rows, then the full list. The rows are computed from data each part already has.

| Part | Rows |
|---|---|
| Books | Continue reading, Recommended, themes, periods, lengths |
| Short stories | By author, by collection, mysteries and ghost stories, a sitting, an evening |
| Plays | Tragedies, comedies, histories, by playwright, one act |
| Poetry | By poet, sonnets, long poems, by season, by the sea, war |
| Songs | Sea songs, folk songs, hymns, ballads, by country |
| Speeches | By speaker, by century, famous lines, under 5 minutes |
| Quotes | By author, by topic (courage, love, work, time), by century, the quote of the day |
| Idioms, proverbs and fables | By theme, by country of origin, animals, the moral |
| Myths | Greek and Roman, Norse, Arthurian, with their pictures; heroes, gods, monsters |
| Recipes | By cookbook, by course (breads, soups, puddings), by season, quick to type |
| Encyclopedia | A to Z, by subject (people, places, science, history), the article of the day |
| Dictionary | Words of the day, old and curious words, by letter |
| Correspondence | By writer, by recipient, by decade |
| Dialogue and first and last lines | By book, by kind of opening |

- The rows of a part use only the fields it carries; where a part lacks a field (a recipe's season, a poem's topic), the field is added to its data and reviewed by hand before the row ships.
- The Shelves page gains a row for each part's best shelf, so it becomes the place to browse across the whole Library.

## 5. Further ideas, for best in class

- **A shelf of the day** on the Library front, chosen in turn from all shelves, with a one-line note.
- **Shelf descriptions as small essays:** two or three sentences on what joins the shelf, written by hand for the hand-made shelves.
- **"Because you typed …" rows,** from the similar-books data the site already keeps (`similar` on each book), worked out in the browser, never on the server.
- **A reading path:** a shelf in an order meant to be typed through (Sherlock Holmes in order of publication, the Greek tragedies by date), shown with a numbered row.
- **Time to finish a shelf** at the person's speed, and how much of it they have typed.
- **Achievements:** a ribbon family for shelves (a shelf finished, five shelves finished), within the achievements wave.
- **A printable reading list** of any shelf, as plain text with titles and authors.

## 6. Shelves that follow the filters (approved December 5, 2026)

The owner: "id also like us to smartly show shelves based on the filters users select in those pages." Today the front of a Library part steps aside while a search, a filter or a sort is on. Instead, the shelves stay and answer the filters.

- **Rows narrow with the filters.** Each shelf shows only the items that also match the filters chosen: with Victorians and An evening chosen, the Mysteries row becomes Victorian mysteries for an evening. A row is named for what it now holds.
- **Rows that fall below their minimum go away,** and the rest are ordered by how many items they keep, so the fullest rows come first.
- **Rows that add something.** Where a filter is on, a row shows what sits beside it: with Mysteries chosen, rows for the same theme by period and by length; with an author chosen, that author's other kinds and the authors read beside them (from `similar`).
- **Widen, with a count.** Under a narrow result, chips name each filter that could be dropped and how many more items dropping it brings ("Any length: 42 more"). Nothing ever ends at zero with no way on.
- **Search finds shelves.** A search term that names a shelf ("ghost", "sea", "Victorian") shows that shelf first, above the matching texts.
- **Filters show their counts.** Each choice shows how many items it would leave; a choice that would leave none is dimmed and says why when focused.
- **Save as a shelf.** The filters chosen can be kept as one of Your shelves, a shelf that grows as the Library grows (part 3).
- **See all keeps the filters,** in the address, so a filtered shelf can be bookmarked and shared.
- **Worked out in the browser,** from the list data each page already loads; nothing is sent.
- **Steady.** At most three rows above the results on a computer and one on a phone, so the list is never pushed far down; rows change only when a filter is chosen, never while a search is typed (they wait until typing pauses); nothing moves under the pointer, and reduced motion is respected. A screen reader hears one short summary of the change ("4 shelves, 212 texts").

The owner accepted the recommendations ("I accept your recommendations, write it into the plan"):

- **Rows above the results:** at most three on a computer and one on a phone.
- **Save as a shelf needs no account.** A saved shelf is kept on the device without an account and synced with one, like the rest of Your shelves, so accounts lock nothing.

This lands with phase 4, one part at a time, books first. A check fails if a filtered row shows fewer than its minimum, if a widen chip's count is wrong, or if the rows above the results pass their limit at 390 or 1280 px.

## Phases

1. **The page as a bookcase:** rows of whole covers for the existing ten shelves on /shelves/, the typeset covers, the keyboard and screen reader behavior, and the check for whole cards.
2. **More shelves:** the eight new themes, four lengths for every kind, eight periods.
3. **Your shelves:** made for you, then named shelves, then sync, then sharing.
4. **Shelves across the Library,** one part per release, books first, then stories, plays, poetry, quotes, recipes, myths, the encyclopedia and the rest.
5. **Places, the site's own shelves and the further ideas.**

Each phase is its own release or releases, in both builds, with its checks passing, its page under the size budget and the calm ceiling, and its What's new entry. A check fails if any shelf shows fewer than its minimum, if any count is typed, or if any card's text is cut off at 320, 390, 768, 1280 or 1440 px.

## Decided by the owner (December 5, 2026: "I accept your recommendations")

1. **Places:** yes, after phase 4, from the author notes reviewed by hand.
2. **Shelves from the site's life** (most typed, finished by the most): yes, with accounts only, counted from totals, shown only once 30 or more people have typed in a shelf.
3. **Shared shelves on public profiles:** yes, starting on and able to be turned off, as the rule for every feature says.
