# Quotes

The owner's decisions of 8 November 2026: thousands more quotes, quality first (stop when good ones run out); 10 to 60 words each (a little over for a famous line), self-contained, meaningful out of context, no near duplicates; nothing from a person or work under copyright, nothing published after 1930 except the words of US federal officials in office; no line whose purpose is to demean a group (and no list of what was left out); no content notes; no word filter, but no crude lines. All quotes on one list, as the songs are: no page and no link-preview card per quote.

## Where things are

- `src/data/quotes.json`: every quote, in the list's order (by the author's surname): `{ id, text, author, source?, sourceKind?, year? }`. `source` is the work's title (as a poem's is), `sourceKind: "part"` sets it in quotation marks (a poem, an essay, a speech), and `year` is the work's year of publication, left out for a work from before the common era and for a translation.
- `src/data/quote-sources.json`: for each id, `from` (`library`: a text on this site; `dictionary`: found in a quotation dictionary and checked against an early printing of its work on Project Gutenberg; `checked`: one of the 199 quotes on the site before 8 November 2026, kept with the source the copyright audit found for it), `where` (the place in the work), `link` (the paragraph on this site, `/read/?book=<slug>&ch=<n>&p=<n>`), `print` (`{ title, url }`, the Gutenberg printing, for a dictionary quote), `y` (the year to sort and filter by), `pd` (why it may be here) and `found` (`{ in: "bartlett", page }`).
- `src/_data/quotes.js` joins the two for /quotes/, the sitemap and the license page. `src/assets/js/engine/quotes.js` loads them in the browser; the results card's Source row reads the second file.
- `scripts/lib/quote-pages.json`: the 199 ids that had a page at /quotes/<id>/ until 8 November 2026. `scripts/apply-quote-moves.mjs` writes their rules in `src/_redirects`, each to `/read/?quote=<id>` (301). The 242 quotes taken off for copyright keep their own block (`scripts/apply-quote-removals.mjs`, notes/quote-copyright-audit.md).
- `npm run quotes` (`scripts/check-quotes.mjs`) is the gate.

## How a quote was chosen

1. Bartlett's Familiar Quotations, ninth edition (Little, Brown, 1905; Project Gutenberg ebook 27889) was read entry by entry: author, lines, citation, and the page from its footnote marks (a range where the page cannot be told exactly). The tenth edition (1919) has no clean transcription; the ninth is the same work, earlier.
2. Each entry was looked for in the site's own texts by the same author (books, stories and speeches published in 1930 or earlier, and speeches by US officials in office), by matching runs of words, tolerant of old spelling. A match gives the wording: the site's text, from the start of its sentence where that is near, to the end of its sentence, with a speaker's name and a stage direction left out. Bartlett's wording is never used where the two differ.
3. An entry by an author the site does not hold, or from a work it does not hold, was looked for the same way in Project Gutenberg transcriptions of that author's own works (257 ebooks, fetched a few seconds apart): collected and single works, never an anthology of several poets, a translation of another writer, or a book about the author. A match confirms the attribution and gives the wording, cleaned of the transcription's line numbers and footnote marks and set as the site sets literature (`util/typeset.js`). Its `print` names the ebook. Its year is the work's first publication where that is well known; otherwise the year is left out, `y` is the year its author died, and `pd` says so.
4. Every match of 10 to 66 words that starts with a capital, ends a sentence or a clause and balances its quotation marks was read by hand for sense out of context; about half were left out (fragments, lines that need their scene, jokes on a group, hymns). Translations (Pope's Homer, Dryden's Virgil), Percy's ballads (he collected them) and Watts's hymns were left out whole.
5. Wikiquote was read only as a finding aid, to know which lines of an author are known; its wording is never copied.

## The year

A quote from a text on this site carries that text's year as the site has it (`src/_data/bookMeta.js` and the library's own data). The 199 older quotes carry the year the audit gives for their source.
