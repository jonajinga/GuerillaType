# Rhymes and tongue twisters

The owner's decisions of 8 November 2026: two modes built as Songs is (notes/songs.md), with no page and no link-preview card per item.

- Rhymes (/rhymes/): nursery rhymes, limericks and nonsense verse, counting-out and skipping rhymes, and riddles in verse. A riddle's answer is never in the text typed: the reader shows it when asked (Show the answer), and the practice page's results show it once the riddle is typed to its end.
- Tongue twisters (/tongue-twisters/): public domain only, printed in 1930 or earlier; none written for the site. The Tongue twisters drill (src/_data/drills.js, speciality-twisters) stays as it is, beside the mode, and each links to the other.
- Every text comes from a dated printing of 1930 or earlier. No word filter (public-domain texts), no content notes, and no list of what was left out. Anything whose purpose or wording demeans a group is left out.

## Where things are

- `scripts/lib/rhymes.json` and `scripts/lib/twisters.json`: `sources` (each a Project Gutenberg ebook: the book, its maker, the printing and its date, the year used for a traditional item, and why it may be published) and the items: id, title, writer ("Traditional", "Anonymous" or the writer), year, `yearIs: "collection"` when the year is the printing's rather than the item's own first publication, a rhyme's `kind`, the source key, and the item's first and last lines with their line numbers, counted from the line after the ebook's START banner (as for the songs). A riddle has `answer: { text, line }`, the line the printing gives it on. `also` records where a variant left out as a duplicate is printed.
- `src/content/rhymes/<id>.txt`, `src/content/twisters/<id>.txt`: the lines exactly as the ebook has them (`node scripts/import-rhymes.mjs --fetch`, ebooks kept in `.cache/rhymes/`).
- `src/data/rhymes/<n>.json` (4 files) and `src/data/twisters/<n>.json` (1 file): the words, by a hash of the id (`shardOf` in `scripts/import-rhymes.mjs`, `src/assets/js/rhymes/data.js` and `lib/og/resolve.js`, held equal by the gates). `node scripts/import-rhymes.mjs` writes them.
- `lib/rhyme-list.js`, `src/_data/rhymes.js`, `src/_data/twisters.js`, `src/_data/rhymeSources.js`: what the lists, the search's `/data/rhymes.json` and `/data/twisters.json`, the guide, the site map and the license page read. The sounds a tongue twister drills are worked out from its words there (`soundsOf`).
- `src/rhymes.njk`, `src/tongue-twisters.njk`, `src/assets/js/rhymes/list.js`: the two lists, on the shared list controls.
- Slugs `rhyme:<id>` and `twister:<id>` (engine/book-structure.js `rhymeKindOf`): read at `/read/?rhyme=<id>` and `/read/?twister=<id>`, typed at `/practice/?book=rhyme:<id>`; runs are their own modes, "rhyme" and "twister"; share links name them `rh:<id>:<ch>:<page>` and `tw:...`, with no words.
- Gates: `scripts/check-rhymes.mjs` (`npm run rhymes`) and `scripts/check-tongue-twisters.mjs` (`npm run tongue-twisters`), both in `scripts/lib/check-rhyme-set.mjs`.

## The words

The songs' rule (import-songs.mjs `songText`): the words verse by verse, with verse numbers, pictures, note marks (and Halliwell's `[*]`) and the printer's marks for italic left out, and nothing else. An editor's note in brackets before or after a rhyme is outside its lines; a riddle's answer, which Halliwell prints in brackets above the riddle, is recorded as the answer and never typed.

## The printings so far

- The Real Mother Goose (1916; ebook 10607): nursery rhymes, the best-known printed versions, kept over Halliwell's where both have a rhyme.
- Edward Lear, Nonsense Books (Little, Brown, 1894; ebook 13650): the limericks of A Book of Nonsense (1846) and More Nonsense (1872), and the songs of Nonsense Songs (1871) and Laughable Lyrics (1877). The year shown is the book's own first publication.
- Halliwell, The Nursery Rhymes of England (Warne, 1886, the fifth edition; ebook 32415): its riddles whose answers the printing gives. A riddle that is a variant of a better-known rhyme was left out.
- Peter Piper's Practical Principles of Plain and Perfect Pronunciation (Philadelphia, 1836; ebook 25027): its alphabet of twisters. Its own Peter Piper is a variant of The Real Mother Goose's, which is kept.
- The Canadian Elocutionist (Toronto, its preface dated 1885; ebook 8093): two articulation sentences.

## Next to add

Halliwell's other classes (with the Real Mother Goose's versions kept where both have a rhyme), counting-out rhymes (Newell, Games and Songs of American Children, 1884, ebook 45762; Ford, Children's Rhymes, 1904, ebook 24271; Bolton, The Counting-Out Rhymes of Children, 1888, on the Internet Archive), skipping rhymes (Douglas, London Street Games, 1916, ebook 74350), riddles (The Book of Riddles, 1846, ebook 36571), other limericks printed in 1930 or earlier, and tongue twisters from folklore collections and elocution books (an Internet Archive scan needs its text checked against the page images, word for word, before it is used).
