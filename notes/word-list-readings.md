# Readings of the word lists

Every batch of themed lists is read before it ships by someone who did not build it: 200 entries drawn at random in each language, each entry judged for spelling, capitals, theme, language, fitness for a classroom, and sense (the owner's bar is the automatic checks and Report a word; this reading is on top of them). The causes are mended, not only the entries. The aim is 2 errors in 100 or fewer in English and Spanish.

The readers here were language models working from knowledge, with a few points looked up. They are careful estimates, not a specialist's review. The counts for Arabic, Turkish, and Indonesian are lower limits, by the reader's own word.

## Medicine and the body, December 22, 2026

Errors in 200:

| Language | First reading | Second | Read whole | After that | What was wrong |
|---|---|---|---|---|---|
| English | 6 | 6 | 573 mended | 0 | Diseases filed as symptoms, single labels. |
| Spanish | 11 | 8 | 408 mended | 2 | Misspellings in the source, cells filed as anatomy. |
| German | 14 | 4 | 319 mended | 2 | Capitals on adjectives. |
| French | 4 | not read again | 571 mended | 1 | Medicines without their accents. |
| Russian | 1 and 3 | not read again | 283 mended | 0 | Single labels. |
| Italian | 1 | not read again | 268 mended | 1 | Foreign labels, medicines without their Italian ending. |
| Polish | 2 | not read again | 201 mended | 0 | The same, and second forms. |
| Arabic | 7 | 8 | 330 mended | 2 | Medicines spelled out with letters lost, a missing hamza. |
| Portuguese | 6 | 13 | 399 mended | 1 | A syndrome without its "de", accents, old hyphens. |
| Dutch | 6 | 16 | 594 mended | 2 | English endings on medicines, English enzyme names, single words. |
| Turkish | 11 | 17 | 252 mended | 1 | English and Latin spelling kept, names in small letters. |
| Indonesian | 19 | 14 | 287 mended | 1 | The same, and Spanish endings on medicines. |

A second reading does not measure the first mending alone: the reader's standard grew stricter between the two (a Portuguese syndrome without its "de" was doubtful the first time and an error the second).

"Mended" counts entries respelled and entries left out. One or two errors in 200, or none, does not mean the list has none: the true rate could still be 2 to 4 in 100.

Italian, Polish, and Russian were read whole later the same day, so every language now has been. What the readers there found unfit for a classroom was looked up at its source and is held out in all of them.

A search by word had said that no entry named self-harm but two. The whole reading found a third, a syndrome known by a character's name. A search finds only what it is told to look for.

## Living things, December 22, 2026

Errors in 200, reading after reading:

| Language | Readings | How it was mended | What was wrong |
|---|---|---|---|
| English | 5, 7, 6, 6, 5, 0, 4 | Every word used once, and every uncommon one used more often, was read in its place: 1,363 entries. Then two-word places and lost hyphens were searched for. | Place names in small letters, misspellings in the source databases, foreign words. |
| Spanish | 7, 7, 5, 6, 1, 1 | Read whole: 541 entries. | Stray capitals, missing accents, whole binomials among the dinosaurs. |
| Indonesian | 50, 7, 0 | Read whole: 573 entries. | People and places in small letters, English names. |
| Turkish | 20, 9, 1 | Read whole: 340 entries. | The same. |
| Arabic | 12, 10, 7, 4 | A search for Latin names spelled in Arabic letters, and for endings: 307 entries. | Those two. |
| Dutch | 14, 6, 3, 5, 6, 3, 5, 0 | By cause, then read whole: 591 entries. | Capitals, and compounds in two words. |
| French | 3, 4, 5, 4, 5, 0 | Read whole: 412 entries. | Capitals, prepared foods among the vegetables. |
| German | 5, 2 | By cause: compounds take their hyphen. | Compounds in two words. |
| Italian | 6, 7, 0 | Read whole: 291 entries, and 273 dinosaurs cut to their genus. | Page titles left as they came: Latin, French, capitals. |
| Russian, Portuguese, Polish | 4, 3, 0 | By cause. | Single labels. |

The Dutch reader found names built on slurs for a people ("kaffer-", "hottentot-", "neger-"). Their roots were then looked for in every language, and entries with one are left out everywhere (HURTFUL in build-themes.mjs, held by `npm run wordlist-themes`). The scientific names are fixed by a code and stay.

"Herbs and spices" holds named blends, since its page calls them seasonings; salts are out, and so is a language whose list then fell under 100 entries.

## The earth, physical science, and mathematics, December 22, 2026

Errors in 200. The first two readings left out the names of stars, asteroids, and craters; the third took them in.

| Language | First | Second | Third | How it was mended |
|---|---|---|---|---|
| English | not sampled | 1 | 1 | Read whole first. |
| Spanish | not sampled | 3 | 0 | Read whole first. |
| Turkish | not sampled | 2 | 2 | Read whole first. |
| Indonesian | not sampled | 5 | 4 | Read whole first. |
| German | 8 | 5 | 1 | By cause. |
| French | 7 | 7 | 2 | By cause. |
| Italian | 8 | 7 | 4 | By cause. |
| Portuguese | 5 | 4 | 2 | By cause. |
| Dutch | 13 | 8 | 6 | By cause: minerals in "-iet", adjectives of place. |
| Russian | 5 | 5 | 2 | By cause. |
| Polish | 14 | 2 | 1 | By cause: ages are small. |
| Arabic | 10 | 8 | 5 | By cause. |

What the third reading found was mended after it, with its causes searched for in every list, and that mending was not measured. A few entries of the third sample had been in an earlier one: 20 in Arabic, 9 or fewer elsewhere.

## What a reading is for

A sample measures a list; it does not mend one. Where a sample finds more than 5 errors in 200, a reader goes through the whole list, writes what is wrong and how it should be, and the file goes in `scripts/wordlists/mend/<language>.json`. Then someone else reads 200 fresh entries. `npm run wordlist-themes` fails if a form a reader struck comes back, as it might when a snapshot is read again.

## Breeds of dog, cat, and horse, December 22, 2026

A fresh reading of the horse breeds after release 690 found 33 errors in 183 in Polish, 9 in 133 in Spanish, 8 in 140 in Italian, and 5 in 200 in French, most of them capitals. The dog and cat breeds, live since earlier releases, had the same fault. Two proofreaders read the lists whole in seven languages, and the reader who had found the fault then read 200 of each: Spanish 2, French 0, Italian 3, Portuguese 1, Polish 2, Russian 0, Dutch 2. Those are mended, with the same lost accents wherever else they stood.

A sample drawn from all the lists of a language holds only a few entries of a small list, so a fault in a small list can pass unseen. A small list needs a sample of its own.

## Insects, spiders, and creatures with shells, December 22, 2026

Every list was read whole first; then another reader read a fresh sample of each language, with at least twelve entries from every list in it.

| Language | Read whole | Mended or left out | Errors in the sample |
|---|---|---|---|
| English | 10,508 | 1,513 | 1 in 200 |
| Dutch | 5,169 | 199 | 0 in 200 |
| German | 3,039 | 44 | 0 in 200 |
| Polish | 1,274 | 14 | 1 in 200 |
| Russian | 1,219 | all but 844 | 0 in 200 |
| French | 1,069 | 112 | 0 in 200 |
| Spanish | 282 | all but 143 | 0 in 143 |

In English the fault was one of capitals: ITIS writes many rivers, counties, and surnames small. The Russian reader struck every name they could not vouch for, and two languages lost a theme for the same reason: the bugs in Spanish and the mollusks in Russian. The Arabic was not read. A look at a sample showed mostly Latin names spelled in Arabic letters, so it was left out.

## Places, December 23, 2026

Some 210,000 names, too many to read whole. Errors a reader was certain of, in about 208 of each language:

| Language | First | Second | Third |
|---|---|---|---|
| English | 1 | 6 | 5 |
| Spanish | 18 | 8 | 8 |
| French | 20 | 9 | 5 |
| German | 4 | 1 | 5 |
| Italian | 8 | 4 | 6 |
| Portuguese | 9 | 7 | 9 |
| Dutch | 12 | 4 | 4 |
| Polish | 5 | 2 | 3 |
| Russian | 6 | 7 | 3 |
| Turkish | 6 | 5 | 5 |
| Indonesian | 3 | 3 | 8 |
| Arabic | 11 | 5 | 8 |

The first reading's causes went into `scripts/wordlists/place-names.mjs`: the capital of the word for the kind of place, an entry in the wrong theme, a kind word left in English. After the second the rate stopped falling, at about 3 in 100: what is left is single slips of the source, which rules do not catch. So the 300 best known names of every English and Spanish list, which are the ones offered first, were read whole: 7,476 names, 112 changed in English and 80 in Spanish. What was unfit or in the wrong theme was then held out in every language.

A fourth sample, of English and Spanish alone, found 6 errors in 208 in each. That is above the 2 in 100 those two are aimed at. Only a whole reading of the rest would bring it lower.

The rest was then read whole in both, but for cities, rivers, and national parks, which had shown few errors: 33,248 names, 964 of them mended or left out. A fresh sample found 0 errors in 208 in English and 3 in 208 in Spanish, and those three are mended. What stood in the wrong theme is out in every language.

## The arts and food, December 23, 2026

Every list was read whole, the English first. What was of the wrong theme or unfit there was held out in every language before the rest were read.

| | Read | Mended | Left out |
|---|---|---|---|
| The arts, English | 12,416 | 2,113 | 1,036 |
| The arts, eleven other languages | 41,681 | 1,412 | 671 |
| Food, English | 5,722 | 1,900 | 402 |
| Food, eleven other languages | 16,079 | 841 | 181 |

Errors that a separate reader was certain of, in about 200 entries of each language. The arts were sampled before and after the reading, food after it.

| Language | The arts, before | The arts, after | Food |
|---|---|---|---|
| English | 4 | 2 | 2 |
| Spanish | 16 | 2 | 5 |
| French | 13 | 4 | 0 |
| German | 13 | 1 | 1 |
| Italian | 9 | 6 | 2 |
| Portuguese | 16 | 6 | 2 |
| Dutch | 17 | 1 | 1 |
| Polish | 10 | 0 | 1 |
| Russian | 11 | 1 | 0 |
| Turkish | 34 | 1 | 0 |
| Indonesian | 15 | 3 | 26 |
| Arabic | 11 | 4 | 1 |

The errors found last were mended after they were counted. The 26 in Indonesian were one fault, the capitals of cheeses, and a rule now holds them; a fresh 200 then had 3.

## History, law, and work, December 23, 2026

| | Read whole | Mended | Left out |
|---|---|---|---|
| English | 11,749 | 676 | 1,161 |
| Eleven other languages | 38,314 | 2,520 | 698 |

In the eleven other languages the ages, wars, treaties, words of the law, occupations, tools, and forms of government were read whole. The names of states, dynasties, peoples, cultures, and battles were read whole in Spanish and Portuguese, and by sample elsewhere.

Errors a separate reader was certain of, in about 204 entries of each language:

| Language | First | After the reading | Last |
|---|---|---|---|
| English | 1 | 3 | |
| Spanish | 29 | 11 | 7 |
| French | 19 | 2 | |
| German | 4 | 2 | |
| Italian | 22 | 4 | |
| Portuguese | 33 | 12 | 6 |
| Dutch | 14 | 5 | |
| Polish | 26 | 2 | |
| Russian | 25 | 3 | |
| Turkish | 13 | 3 | |
| Indonesian | 10 | 1 | |
| Arabic | 11 | 3 | |

Spanish and Portuguese came out over 5 in 100 after the first reading, so the rest of their names were read and they were measured again. The errors found last were mended after they were counted.

## Sports and games, December 23, 2026

Every list was read whole, the English first, and what did not belong there was held out in every language. Errors a separate reader was certain of, in about 200 entries of each language (110 in Polish), counted before a last mend:

| English | Spanish | French | German | Italian | Portuguese | Dutch | Polish | Russian |
|---|---|---|---|---|---|---|---|---|
| 6 | 0 | 2 | 1 | 1 | 0 | 5 | 0 | 0 |

They were mended after they were counted. About 160 entries came in after the sample was drawn, when a fault in the query was mended that had kept out chess, whist, and checkmate; they were read by one reader. Arabic, Indonesian, and Turkish have too few names in every theme.

## Myth and legend, and faith, December 23, 2026

12,839 entries in twelve languages were read whole by four readers, who asked of each entry whether a believer would find it careless. They left out or mended about 740. Two labels were a vandal's work. Errors two other readers were certain of, in about 200 entries of each language:

| English | Spanish | French | German | Italian | Portuguese | Dutch | Polish | Russian | Turkish | Indonesian | Arabic |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | 2 | 4 | 2 | 0 |

They were mended after they were counted. The first query had missed Shiva and Krishna, whose name Wikidata keeps under a label for all languages and not under an English one. The query now asks for both; the names it added were read by one reader, and some of them stood in the measured samples.

## Names the older lists had passed over, December 23, 2026

4,208 names were added to lists already here. All were read by the one who added them, and then whole by two other readers, who read 4,236 and flagged 73 (1.7 in 100); those are mended or left out.
