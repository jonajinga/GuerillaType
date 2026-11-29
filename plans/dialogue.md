# Dialogue, all of it

The owner, November 29, 2026: a dialogue page to read through and choose passages, far more dialogue from the books, and a "Dialogue only" choice for books and short stories; then "Yes to the dialogue plan too, capture everything."

## What the books hold

Measured on a sample of 120 books and 120 stories with the site's own finder (scripts/lib/dialogue.mjs) and no cap: about 220 typeable exchanges a book (median 201, up to 1,160), about 350,000 across the 1,579 books, and about 10 a story, about 6,000 across the 665; some 40% of all paragraphs are speech. Release 82 keeps 9,383, at most six a work (PER_WORK).

## The decisions

1. **Capture everything.** Every exchange the finder can find, in every book and story, with the quality tests of now (no paragraph mostly in capitals, none too short to type, none that begins mid-sentence or carries on a speech begun in the narration).
2. **Point, don't copy.** The build writes for each work where each exchange lies (chapter, first paragraph, paragraph count), about 2 to 3 KB a book, 4 to 5 MB in all; the text is read from the chapter files the reader already serves.
3. **Find every kind of speech**: double curly quotes, single quotes (British editions), the dash before a speech, and speeches of several paragraphs. Each new rule is measured against a hand-checked set before it ships, so narration is never taken for speech.
4. **Whole exchanges.** A long exchange is kept whole and offered in parts at natural breaks instead of cut at 900 characters.
5. **A fair random pick**: a work first, then an exchange, so a talkative novel never crowds out a story; short, medium and long stay.
6. **Each work's page shows its count of exchanges** with a link to them.
7. **No speaker names**: a wrong name would be worse than none.

## The releases, after the library pages

- **DL1. The full finder and the stored locations**, with a hand-checked sample; Dialogue mode draws from them.
- **DL2. The dialogue page, /dialogue/**: works grouped and searchable by title and author, each opening its exchanges in order with the chapter, the first lines, the length and Type; loaded a work at a time. The Library menu's Dialogue link opens it; the mode stays on the mode bar.
- **DL3. "Dialogue only" for books and short stories**: types the spoken paragraphs in order, chapter by chapter, counting in the book's progress as usual; unavailable for a work where too little is found.
