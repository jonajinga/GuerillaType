# Songs

The owner's decisions of 8 November 2026: a Songs mode with 1,000 to 1,500 songs whose lyrics were published in 1930 or earlier, chosen for quality; no page per song; folk songs, ballads and shanties, popular songs published before 1931, and patriotic songs and national anthems; no hymns, carols or spirituals; no song whose purpose or wording demeans a group; no word filter and no content notes.

## Where things are

- `scripts/lib/songs.json`: every song. Its id, title, writer (or "Traditional"), `music` and `work` where they apply (Arthur Sullivan, the opera), the year, the kind and country, the reason it may be published (`rights`), and its source: the Project Gutenberg ebook, the book and the printing it transcribes, and the song's first and last lines with their line numbers, counted from the line after the ebook's START banner.
- `src/content/songs/<id>.txt`: the song's lines exactly as the ebook has them (`node scripts/import-songs.mjs --fetch` writes them from the ebooks it keeps in `.cache/songs/`).
- `src/data/songs/<n>.json`: the songs' words, in 16 files by a hash of the id (`songShard`, the same function in `scripts/import-songs.mjs`, `src/assets/js/songs/data.js` and `lib/og/resolve.js`). Each song is in the book format, one chapter, or parts for a song over 3,000 words. `node scripts/import-songs.mjs` writes them.
- `src/_data/songs.js`, `src/songs.njk`, `src/songs-data.njk`: the list at /songs/ and the search's /data/songs.json (titles, writers, years and first lines; no words).
- `scripts/check-songs.mjs` (`npm run songs`): the gate.

## The year

`year` is when the song was first published, as far as the printing shows it, and `yearIs` says what kind of year it is:

- no `yearIs`: the song's own first publication (a Gilbert and Sullivan song's opera; an Elizabethan song-book's year; a named writer's song from Oldroyd's book).
- `collection`: a traditional song, dated by the collection it is typed from (Child's volume, Lomax, Baring-Gould, Paterson, Bell, Terry, Firth). Child's volumes came out in parts; a ballad carries the year its volume was completed.
- `written`: Robert Burns's songs, written by 1796, the year he died. Their own first printings vary from song to song and are not recorded here.

## The printings

Every source is a Project Gutenberg transcription of a printing whose date the transcription itself shows: Child's English and Scottish Popular Ballads (Houghton, Mifflin, 1882 to 1898, as reprinted unaltered by Dover in 1965, which is the printing the ebooks transcribe), Songs of a Savoyard (Macmillan's Bab Ballads, 1920), Lomax's Cowboy Songs (1916 edition), Baring-Gould's Songs of the West (1905 edition), Songs and Lyrics of Robert Burns (1911), Paterson's Old Bush Songs (1906 impression), Oldroyd's Good Old Songs (1902), Terry's Shanty Book (1921), Bullen's Lyrics from the Song-Books of the Elizabethan Age (1887), Bell's Ancient Poems, Ballads and Songs of the Peasantry (1857) and Firth's Naval Songs and Ballads (1908). An ebook whose printing could not be dated from the transcription was not used.

A Gilbert and Sullivan song's opera was found by its words in the plays' ebook (808), and its year is the opera's first performance, when its libretto was published (The Pirates of Penzance: 1880, its London libretto). A song from Songs of a Savoyard whose words are in no opera of that ebook was not used, since its year could not be shown.

## The words

What is typed is the song's words as the printing gives them, verse by verse; a verse's lines are joined by line breaks and typed with one space between them, as a poem's are. What the printing adds is left out, and only that:

- verse numbers ("1", "2.", "IV."), whole or at a line's start;
- the labels "Chorus", "Refrain" and "Burden", alone or before the chorus's words;
- directions to the singer ("(Repeat.)", "(_twice_)", "(Bis.)", "[Chorus]"), and a line naming the tune;
- "&c." and "etc." at a line's end, the printing's shorthand for the rest of a refrain it gave in full before;
- footnotes, the marks that point to them ("[12]"), page numbers ("{217}"), pictures, music notes ("[1/8]"), the gaps an editor marks with dots or stars, and Project Gutenberg's marks for italic and bold;
- an editor's brackets around a word he supplied ("ha[s]"): the word is typed, the brackets are not; the editor's "[line missing]", set where the printing has no line: the verse is typed without it (the English sailors' resolution, verse 6).

A note the book sets after a song, a compiler's gloss or an editor's variant readings (Child's after "Durham Field", Paterson's after five bush songs), is not the song. The song's excerpt in `scripts/lib/songs.json` ends at the song's last line, so a note is never typed as a verse, and `wordCheck` holds the song to those lines. Mended December 21, 2026: durham-field.0.66 to 0.87, river-bend.0.4, jimmy-sago-jackaroo.0.5, flash-jack-from-gundagai.0.6 and 0.7, another-fall-of-rain.0.8 were such notes.

A chorus is typed where the printing gives its words: once if it is given once, and as often as it is given. A line too long for the printed page, its end set on the next line and indented, is one line. A first word printed in capitals ("I SHIPPED, d'ye see") is typed in ordinary case. Dashes and quotation marks are set as literature is set and typed with the plain keys. A song with a letter no plain key types (æ, œ, þ, ȝ) was not used.

`wordCheck` holds every song to its lines: every word of the source is typed, in order, or is in what the rule left out.

## The list

/songs/ is one page: a row per song, its title opening the reader (`/read/?song=<id>`) and Type opening the practice page (`/practice/?book=song:<id>`). The search reads titles, writers, years and first lines at once, and every song's words once the songs' files have come, which they do the first time the search box is used. A song adds no file of its own: the list, /data/songs.json, the 16 files and one link-preview card, /og/songs.png, are all the songs add.

## Where a song's source is shown

Not where it is read or typed (the owner's rule of 7 November 2026, notes/credit-placement.md): after a run, the results card's Details names the printing, links the ebook and gives the reason; the license page names every collection with its ebook and how many songs come from it; THIRD-PARTY-NOTICES.md records them.

## Kinds

ballad (the Child ballads), folk (traditional songs: Lomax, Baring-Gould, Paterson, Bell), sea (Terry's shanties and Firth's naval songs), popular (Burns and the Elizabethan song-books), stage (Gilbert and Sullivan), patriotic and anthem (Oldroyd's book). Only two anthems are in it so far (The Star-Spangled Banner and America): a dated printing of other anthems, or of translations published before 1931, is the next thing to look for.
