# The dictionary, A to Z

The owner's idea of November 29, 2026: the Dictionary link in the Library menu opens the whole dictionary, A to Z, to read; a person picks an entry to type, keeps favorites, sees the entries typed and the basic stats; one page that loads entries a part at a time, with an A to Z index at the side. The recommendations below were given the same day; the owner's standing answer is to take them (November 28, 2026).

## What there is

Since release 236 (below), the whole dictionary. Before it:

- 30,780 entries of Webster's Revised Unabridged Dictionary (1913), 3.8 MB, in 64 files under /data/dictionary/ split by a hash of the id (engine/dictionary.js), which suits a random test and not reading in order.
- By first letter: S 3,806, C 3,076, P 2,497, B 1,949 down to Y 88 and Z 24. No entry starts with X.
- Typed entries are already kept in the profile (corpusProgress.dictionary; two achievements count them). Quotes already have favorites (engine/quotes.js), the pattern to follow.

## The release (D1)

1. **/library/dictionary/**, one page. The Library menu's Dictionary link opens it; Dictionary mode stays on the mode bar for a random entry.
2. **Alphabetical files written at build time**: pages of 50 entries in order (the owner left the number to me on November 29, 2026: an entry averages 84 characters, about eight to a phone's screen, so 50 is six phone screens and 2 to 3 KB compressed), no page holding two letters, so a letter's first page is where the index goes (Z one page, S 77; about 640 files), and for each letter a small list of its headwords for search. The hash shards stay for the test.
3. **Rows**: the headword, its part of speech and the definition; a star for a favorite; a check once typed; Type, which starts a test on that entry.
4. **Loading**: the next 50 load as the person nears the end, and a "Show the next 50" button does the same for the keyboard and a screen reader, so the footer can always be reached.
5. **The A to Z index**: a column fixed at the left on a computer, each letter with its count; on a phone a thin column of letters at the right edge. X shows dimmed, with no link. A letter goes to its first entry.
6. **The address follows the place** (`#lucid`), so Back returns to it and a link to a word works.
7. **At the top**: entries typed of the whole, favorites and best speed; All, Favorites, Typed and Not yet.
8. **Search** that goes to a word, reading only the searched letter's headword list.
9. **Only the entries Dictionary mode already uses** are listed, so nothing shows that the test leaves out.
10. **Quiet**: plain rows (plans/quiet.md); the page's first calm ceilings are written at its merge.
11. Favorites follow the profile through sync, as the quotes' do, and work in both builds.

## Release 236: the whole dictionary (done)

The owner, November 30, 2026: "I want every definition from the webster dictionary we are using to be on the site unless it is on the word filter list or a cross reference. All other terms should be on our website, i want to reflect the dictionary as full as possible in a common sense way and this seems to be the right way." And the same day: "you can leave out the greek letters and special print marks too".

- **What is kept**: every headword and every sense of the source, names, phrases, old senses (with their label, "[Obs.]"), and entries with no part of speech the test names (the source's own, "imp.", or none): 148,314 senses under 105,402 entries (91,208 headwords), from 113,298 entries read (scripts/import-webster.mjs, buildFull; the counts and reasons are in notes/data/webster-report.json, `dictionary` and `leftOut`).
- **What is left out**: the word filter (129 headwords, 615 senses), cross-references (6,198), senses with Greek or another character no key types (1,514), print marks of the transcription (558), text the transcription broke (830), and the three entries of the skip list whose text it broke (devil, gulf, intercourse). HOLD_TERMS and the rest of the skip list held back nothing more, by the owner's word of November 30, 2026: "None of those words concern me, add them all except the ones where the definition is broken in the file." HOLD_TERMS and LIST_STEMS still keep words out of the word lists.
- **Typing**: a sense a test, "bear (v.) 2: To support and remove or carry; to convey." A test at random leaves out a line with a word over 14 letters (4,997 lines), which a 320 px phone cannot hold at the widest text settings; Type on the page still opens it. Today's word is drawn only from the 30,780 entries of before (t), which passed the modern check.
- **Ids**: the 30,780 ids of before stay on the senses they named (notes/data/webster-legacy.json); a new sense is its entry's id and "-s" with its place in the source's entry ("abode-2-s1"); a headword that is not one word of letters is its letters and digits joined by hyphens ("air-engine").
- **Files**: 256 hash shards for the test (62 to 77 KB each, 17.7 MB in all), and the A to Z page's pages of whole entries up to 32 KB (505 files) with one small file per letter of each page's first key (26), about 787 files where there were about 704.
- **The page**: an entry is its headword and part of speech over its senses, numbered when there are more than one, each sense a row with its own check, star and Type. Show more and Show earlier entries load a page at a time.
- **The word lists stay as they were**: the library's editions have grown since 17 November 2026, so the modern check would now give other lists; the import writes them only with --lists.
- **Open for the owner**: whether a line with a word over 14 letters may be drawn at random.

## Origins: Brewer's Dictionary of Phrase and Fable (1898)

The owner said yes on November 29, 2026. Built after the dictionary page (D1), on its importer and its A to Z page.

1. **The source**: the 1898 edition of E. Cobham Brewer's *Dictionary of Phrase and Fable*, in the public domain. Later books sold under his name are new editions under copyright and are not used. First step: a clean digital copy of that edition, its date and public-domain status confirmed and recorded in notes/.
2. **Origins mode**, as Dictionary mode: one entry a test, the word or phrase and Brewer's account of it as one passage; short, medium and long; an origin of the day. Only entries that read well alone; Brewer's words untouched, his dashes and quotation marks kept (CLAUDE.md, literature).
3. **A library page**, the dictionary's A to Z page for Origins: browse, favorites, typed entries, Type.
4. **Credit on every entry**: "from Brewer's *Dictionary of Phrase and Fable* (1898)".
5. **As Brewer told it.** Many of his origins were later shown wrong; the mode and its page present each entry as Brewer's account of 1898, not as settled fact, and the i box says that some of its stories have since been disproved, so every sentence on the site stays true.
6. **Entries whose purpose is to demean a group are left out** at import, the rule of the quotes (notes/quotes.md); the words of those kept are never changed.

## Origins: waiting for a source (owner, November 30, 2026)

The owner chose to wait for a clean transcription of the 1898 Brewer's *Dictionary of Phrase and Fable* to appear on Project Gutenberg, rather than clean the Internet Archive's machine-read text. On November 30, 2026, Gutenberg's catalog (GUTINDEX.ALL, updated November 13, 2026) held only Brewer's *Character Sketches of Romance, Fiction, and the Drama*, not the dictionary. Check the catalog again from time to time; build nothing until a clean text is there.

Checked again on December 1, 2026, at the owner's request: Gutenberg's catalog (updated November 13, 2026) still lacks the dictionary, and Wikisource's transcription of the 1898 edition (Index: Brewer's Dictionary of Phrase and Fable.djvu) had 15 of 1,453 pages proofread. The owner chose to keep waiting rather than clean the machine-read text.
