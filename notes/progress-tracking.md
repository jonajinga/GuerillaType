# Keeping a person's place, to the character

The owner's request of 8 November 2026: "Users should be tracked down to
the character in books, parables, quotes, Wikipedia articles etc. I don't
see any tracking at all (keeping a user's place and recording progress)
for the Wikipedia mode."

This records what was true on main at c1827df (before), what changed on
`task/wiki-pages-tracking` (after), and what is left. It is kept out of
the build.

## How a place is kept

- **The typing spot** (engine/resume-spot.js): `profile.resume[key] =
  { at, offset, len }`, the character the cursor was on when a run of a
  long text stopped or the page was left. `len` is the whole text's
  length, so a spot saved against a text that has changed since is
  ignored. Keys: `b:<slug>:<ch>:p<page>` (a book page),
  `b:<slug>:<ch>:<paragraph id>` (a paragraph typed alone), `poem:<id>`,
  `parable:<id>`, and since this branch `quote:<id>`, `idiom:<id>` and
  `b:custom:<id>:s:<segment>`.
- **Typed marks**: `bookProgress[slug].typed["<ch>:p<n>"]` for a book,
  an article or one of your texts by chapter, saved against the text's
  structure (`sig`); `corpusProgress[kind][id]` for a piece typed to its
  end.
- **The reading place and read mark** (engine/reading.js):
  `profile.reading["<kind>:<id>"] = { at, ch, para, sig, done }`, a
  paragraph, not a character: the reader shows whole paragraphs.
- **Where typing stopped in a text read by chapter** (new,
  `bookPlace` in engine/resume-spot.js): the newer of the latest spot
  and the latest typed mark, fitted to the text by
  `placeInChapter` (reader/doc.js). Nothing new is stored: it is read
  from the two records above, which already go to the account.

All of it is in the profile, so it is per profile, in the backup file,
and with accounts on it follows the person between devices
(sync/merge.js; the later spot or mark wins, and a reset note clears it
everywhere). The text of a person's own texts and of Wikipedia articles
never leaves the device; only offsets and counts do.

## Findings

"Spot" is the character on the practice page; "place" is the reader's
paragraph. Same tab, new tab, reload and a browser restart all read the
same profile in `localStorage`, so they behave alike; "another device"
means with accounts on, after a sync.

| Text | Practice page: kept to the character? | Comes back on return? | Progress recorded | Progress shown | Before this branch | After |
|---|---|---|---|---|---|---|
| Library book | Yes, per page (or paragraph) | Yes: the page's address, and Continue typing on the book's page goes to the first untyped paragraph's page, whose spot then applies | Typed mark per paragraph; read mark; place in the reader | Book page: % typed, ticks per paragraph, read mark; library list: read mark | Reader's Type this book typed from the start of the paragraph in view, losing the character when it was the paragraph typing stopped in; the reader did not show where typing stopped | Reader marks the word where typing stopped, opens there when typing is newer than reading, and Type this book types from that character |
| Short story | As a book | As a book | As a book | Story page as a book's | As a book | As a book |
| Poem (by its id) | Yes | Yes | Typed mark when finished; read mark | Poem page and poetry list | Reader did not show the typing spot | Reader marks it and Type this poem types from it |
| Parable (by its id) | Yes | Yes | As a poem | As a poem | As a poem | As a poem |
| Quote | **No**: a quote left part way started again | No | Typed mark when finished; favorite and rating; read mark | Quote page, quotes list | No spot at all | Spot by its id (`quote:<id>`), drawn from the spot before the page's script loads; the reader marks it |
| Idiom | **No** | No | As a quote | Idiom page and list | No spot | Spot by its id (`idiom:<id>`) |
| Wikipedia article | Per page, but only reachable by the page's own address | **No**: Type on the Wikipedia page always went to the introduction's first page; the reader's way back opened the chapter at its top; nothing said where typing stopped | Typed marks per paragraph; read mark; reader place | **None** until a paragraph was finished ("2 paragraphs typed" on Recent articles), no %, no page, no marks in the reader | See "What the owner saw" below | Continue from the very character by every route; "page 3 of 12, 41% typed" on Recent articles, in the reader and on the practice page; typed ticks in the reader and on its list of pages |
| Your text, by segment | **No**: the segment, not the character | The segment last finished plus one (Resume) | Last segment, on the device | Your texts: "resuming at n of m" | No spot inside a segment | Spot per segment (`b:custom:<id>:s:<n>`), cleared with the text |
| Your text, by chapter | Yes, per page | Resume goes to the page of the last finished run (lastPage); a page left part way after that one is found only from its own address | As a book | Your texts: % per chapter | As described | Unchanged (see Left) |
| Lesson | Not kept | Not kept | Pass, best, history | Lessons list and Stats | A lesson is one run of about a minute and passes only typed whole; starting again is the rule | Unchanged, by design |

### What the owner saw (reproduced on a fresh profile, 8 November)

Built main at c1827df, served it, and drove Chromium with the recorded
Wikipedia answers (scripts/fixtures/wikipedia/). Touch typing, opened
from a search on /wikipedia/, read to section 2, Type this article, 60
characters typed, then left:

| Route back | What happened |
|---|---|
| Recent articles | The row said only "Opened November 8, 2026": no page, no %, no mark. **Type** went to `&ch=0&page=0`, the introduction, from its first word: the place was lost |
| Recent articles, the title | The reader opened at section 2, at its top; nothing marked where typing stopped |
| The reader's Type this article | Typed from the spot only because the top paragraph happened to be on the same page; from any later paragraph of the section the spot was ignored |
| Back to the article (practice page) | The reader at section 2, at its top, no mark |
| The browser's Back button | The reader, its reading place moved to the top of the section (the scroll up to the tools moved it) |
| A new tab, a reload, the same practice address | Typed from the spot: the spot itself was kept |
| A link to the article inside the site | The reader at section 2, at its top |

So the spot was saved, but no way back led to it except the practice
page's own address, and nothing anywhere said how far the person had
come. That is "no tracking at all", as the owner saw it.

## What changed

1. **Continue, to the character.** A Wikipedia article (or one of your
   texts by chapter) named without a page, `/practice/?book=wiki:en:736`,
   types from where typing stopped: the page left part way, at its
   character, or the paragraph after the last one typed; the start for
   an article not typed or typed to its end. The address then names the
   page, so a reload, a new tab and Back come to it again. Type on the
   Wikipedia page (search, featured, Recent articles) and the reader's
   Continue typing use it; Recent articles calls it Continue once some of
   the article is typed.
2. **Progress figures.** Recent articles: "Opened November 8, 2026 ·
   page 3 of 12, 41% typed". The reader: "Typing: page 3 of 12, 41%
   typed." The practice page's counter: "Page 3 of 12, part 2 of 4 · 41%
   typed". The article's record keeps each page's paragraph count
   (`paras`), so the figure shows on another device before the article
   is there.
3. **The reader** (every kind of text): marks the word where typing
   stopped; opens there when typing is newer than reading (and when the
   practice page's way back names the chapter it is in); Type this book
   types from that character when its paragraph is the one in view; a
   book's or article's typed paragraphs have a check, said "Typed." to a
   screen reader; a page typed to its end is ", typed" in the list.
4. **Quotes, idioms and segments of your texts** keep a spot.
5. **Pages.** Wikipedia's chapters are its pages in every place a person
   sees them; a long page's inner pages are its parts.
6. **Signs.** No paragraph of an article is left out for a sign: common
   ones are written out, others shown and passed over while typing.

## Stale marks

- A spot whose text changed is ignored (its `len`), and typed marks
  saved against another structure are not read (`sig`): the place
  quietly falls back to the start, or to what still fits.
- An article kept on the device from the older cleaning is cleaned
  again when opened online (clean.js, `CLEAN_VERSION`); its marks then
  belong to the old structure and are set aside.

## Left, with steps

- **Your texts by chapter: Resume** still goes to the page of the last
  finished run (`lastPage`), so a later page left part way is reached
  only from its own address or Choose chapter. The practice page already
  understands `?book=custom:<id>` with no page (continueBook); pointing
  Resume at it changes what check-custom-chapters pins (Resume follows
  the last chapter opened, typed or not), so it waits for the owner's
  word on which is right.
- **The reader's place when Type is pressed**: the tools are at the top,
  and scrolling up to them moves the reading place to the top of the
  chapter. The typing spot is not affected, but the reading place is.
  Making the tools stay in view (sticky) would fix it; a design choice.
- **Library book page, Continue typing** goes to the first untyped
  paragraph, not to where typing last stopped. When a person typed out
  of order these differ; the owner chose "first untyped" earlier.
