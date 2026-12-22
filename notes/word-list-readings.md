# Readings of the word lists

Every batch of themed lists is read before it ships by someone who did not build it: 200 entries drawn at random in each language, each entry judged for spelling, capitals, theme, language, fitness for a classroom, and sense (the owner's bar is the automatic checks and Report a word; this reading is on top of them). The causes are mended, not only the entries. The aim is 2 errors in 100 or fewer in English and Spanish.

The readers here were language models working from knowledge, with a few points looked up. They are careful estimates, not a specialist's review. The counts for Arabic, Turkish, and Indonesian are lower limits, by the reader's own word.

## Medicine and the body, December 22, 2026

Errors in 200:

| Language | First reading | Second | Read whole | After that | What was wrong |
|---|---|---|---|---|---|
| English | 6 | 6 | 573 mended | 0 | Diseases filed as symptoms, single labels. |
| Spanish | 11 | 8 | 408 mended | 2 | Misspellings in the source, cells filed as anatomy. |
| German | 14 | 4 | no | | Capitals on adjectives. |
| French | 4 | not read again | no | | Medicines without their accents. |
| Russian | 1 and 3 | not read again | no | | Single labels. |
| Italian | 1 | not read again | no | | |
| Polish | 2 | not read again | no | | |
| Arabic | 7 | 8 | no | | Medicines spelled out with letters lost, a missing hamza. |
| Portuguese | 6 | 13 | 399 mended | 1 | A syndrome without its "de", accents, old hyphens. |
| Dutch | 6 | 16 | 594 mended | 2 | English endings on medicines, English enzyme names, single words. |
| Turkish | 11 | 17 | 252 mended | 1 | English and Latin spelling kept, names in small letters. |
| Indonesian | 19 | 14 | 287 mended | 1 | The same, and Spanish endings on medicines. |

A second reading does not measure the first mending alone: the reader's standard grew stricter between the two (a Portuguese syndrome without its "de" was doubtful the first time and an error the second).

"Mended" counts entries respelled and entries left out. One or two errors in 200, or none, does not mean the list has none: the true rate could still be 2 to 4 in 100.

A search by word had said that no entry named self-harm but two. The whole reading found a third, a syndrome known by a character's name. A search finds only what it is told to look for.

## What a reading is for

A sample measures a list; it does not mend one. Where a sample finds more than 5 errors in 200, a reader goes through the whole list, writes what is wrong and how it should be, and the file goes in `scripts/wordlists/mend/<language>.json`. Then someone else reads 200 fresh entries. A mend that no longer meets its entry fails `npm run wordlist-themes`, so the file cannot go stale when a snapshot is read again.
