# Brewer's on Wikisource: what is there (December 10, 2026)

Kept out of the build. Checked for Origins (plans/dictionary.md, "Origins") through the MediaWiki API, with the answers cached under `.cache/brewer/` by `scripts/lib/brewer-fetch.mjs`.

## The finding

English Wikisource does not hold a proofread transcription of any letter of Brewer's *Dictionary of Phrase and Fable*. An earlier session counted twelve letters and about 5,300 entries; those are the headword lists on the letter pages, not the entries.

- **The scan**: Index:Brewer's Dictionary of Phrase and Fable.djvu, the Altemus edition, year 1898, 1,453 scanned pages, the dictionary on scan pages 12 to about 1451.
- **Scan pages with text**: 27 in all. Of the dictionary's own pages, ten are proofread (quality 3): 12, 13 and 14 (A to Abhigit), 375 to 378 (Doff to Dog-watch), 695 and 696 (Jobation to John-a-Nokes), and 1150 (Sibylline Verses to Sidney-Sussex College). Pages 15 to 18 hold text that is not proofread (quality 1). No other page of the dictionary exists. The ten proofread pages hold about 98 entries.
- **The letter pages** (`Brewer's Dictionary of Phrase and Fable/A` and the rest): for A, D, J, O, Q, S, U, V, W, X, Y and Z, each is a table of contents linking to one page per entry: A 1,145, D 984, J 349, O 352, Q 149, S 1,503, U 125, V 175, W 440, X 9, Y 55, Z 47, which is 5,333. Only 90 of those entry pages exist, each a transclusion of one of the ten proofread pages above. The rest are links to pages never made (no deletion is logged).
- A search of every namespace for Brewer's own sentences (his Zounds and Abracadabra entries) finds no other copy on Wikisource.

## What it means

By the rule of the brief (only letters fully proofread), no letter qualifies, so Origins was not built. The ways on are the owner's to choose.
