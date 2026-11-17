# Word-list sources: how a popular typing test does it, a bar for this site, and an audit of every list

Written 2026-11-02 on branch `task/wordlist-sources` (from main 3b913d0). Nothing in `src/` was changed. The owner asked: "Evaluate how [a popular typing test] sources its word lists. I only want proven and high quality word lists." That test, open source under the GPL and the most configurable of the typing tests studied, is called the configurable test below.

The audit script is `scripts/audit-word-lists.mjs`. Section 3 says how each number below was produced and how to produce it again.

**Update, 2026-11-07.** The owner chose "replace, otherwise hide" and, on 2026-11-02, allowed CC BY-SA word data with credit. Section 8 records what was done: every English list rebuilt, eleven weak lists moved to wordfreq or FrequencyWords, six held back, and the fixes applied. Sections 1 to 7 are the audit as written on 2026-11-02, apart from the license rule in section 2.

## Summary

- **The configurable test has no sourcing rule.** A word list is a JSON file anyone can send in a pull request. Its schema has no field for a source. Its automatic check looks only at the format, the file name and repeated words. Of its 446 language files, 40 carry a comment that names a source or an owner; the other 406 say nothing. Its English lists name none. Its English 1k is a widely copied web list of unknown origin. Its English 10k appears to come from the same Google web counts as ours, whose license forbids redistribution. Quality is kept up by removing bad words one by one after users complain.
- **The bar proposed here** has four parts: a documented corpus-based source, a license that allows use on this site, a documented and repeatable cleaning step, and a corpus big enough that the list is stable. Hand-made lists are judged on accuracy and on a record of how they were made.
- **Grades for 94 lists** (the 95th file, `missed.json`, is a fallback for the runtime "My missed words" list and is not graded): **51 proven, 21 acceptable with a fix, 22 not proven.**
- **Every English frequency list fails.** `en-1k` has no recorded source and is a splice of two old lists. `en-5k` to `en-50k` come from Peter Norvig's counts of the Google Web Trillion Word Corpus. That corpus's license forbids redistribution, and 12 to 42 percent of each list is names, acronyms, web junk or German words. The best replacement is the site's own Tatoeba build run on English (tested: it supports 1k, 5k and 10k). For 20k and 50k it is Google Books Ngram (CC BY 3.0).
- **The Tatoeba language lists hold up well.** Every one was rebuilt from today's export with the build in this repository and matched its source. They are clean: no English leaks in and very few misspellings get through. The weak point is size. Thirteen languages have so few Tatoeba sentences that the tail of their 1k list is left to chance: built from two halves of the corpus, the list changes by a fifth to a third. Four 5k lists have the same problem.

## 1. How the configurable test sources its word lists

The facts below come from the repository at commit `5478cd701df9` (2026-10-28), studied in a read-only clone outside this repository. Nothing from it was copied here. The configurable test is GPL-3.0 (LICENSE).

### Who adds lists and how they are accepted

- Anyone can add a list by pull request. The guide says to create `frontend/static/languages/<name>.json` with the fields `name`, `rightToLeft`, `joiningScript`, `orderedByFrequency`, `bcp47`, `preferredFont` and `words`. A list needs at least 200 words (docs/LANGUAGES.md). It asks for no source.
- The written rules are four lines. Do not include expletive words, write valid JSON, add the language to the list and group files, and "make sure the number of words in the file corresponds to the file name" (docs/CONTRIBUTING.md, Language Guidelines).
- The pull request template's checklist for a language covers registering the name and adding the file. It has nothing on where the words came from (.github/pull_request_template.md).
- The schema is strict and has no source field: `name`, `rightToLeft`, `noLazyMode`, `joiningScript`, `orderedByFrequency`, `words`, `additionalAccents`, `bcp47`, `preferredFont`, `originalPunctuation` (packages/schemas/src/languages.ts). The asset check allows one extra free-text field, `_comment`, and that is where the few lists that cite a source put it.

### What the automatic check tests

`validateLanguages` in frontend/scripts/check-assets.ts checks four things: the file matches the schema, `name` matches the file name, repeats stay under a threshold of 0.0001 percent, and every file is registered in exactly one group. It does not check the size against the name, frequency order, the alphabet, names, profanity or a source. The written rule on size is not enforced: 80 of the 224 files named `_Nk` are more than 1 percent off their stated size (`english_25k` holds 24,141 words, `pinyin_10k` holds 1,293).

### What sources they cite

Counts are from a survey of the 446 files that read only metadata, never the words.

- 40 files carry a `_comment`, and each names a source or an owner of some kind. The other 406 say nothing about where their words came from.
- 52 files are marked `orderedByFrequency: true`, 39 `false`, and 355 leave it out.
- **Frequency sources cited in the file:** the Leipzig Corpora Collection for German 1k, 10k and 250k (and Wiktionary for the 10k); Jerzy Kazojć's frequency dictionary for Polish 5k to 40k; the RAE's CREA lists for Spanish 1k and 10k; Mark Davies's Portuguese corpora for Portuguese 200 and 1k; a teachers' high-frequency list for Maori 1k.
- **Sources of unknown method:** a GitHub gist for the five Chinese Simplified lists, and 1000mostcommonwords.com for Swahili 1k, Swiss German 1k and 2k, and Yoruba 1k.
- **Sources that are not frequency sources:** spelling dictionaries (LibreOffice pt_BR for Portuguese 5k, 320k and 550k; DELA for French 600k), a lexicon (Norsk ordbank, CC BY 4.0, for Norwegian 100k to 600k), and Wikipedia pages (commonly misspelled words, contractions).
- **A license problem in plain sight:** `danish_1k.json` and `danish_10k.json` say "This list is licensed by Dansk Sprog- og Litteraturselskab and can only be used with their permission" (danish_1k.json). Such a list cannot be put under the GPL.
- **Sources stated only in a commit message:** English 25k cites "Wiktionary: Frequency lists, Project Gutenberg, as of 2006-04-16" (commit 70b4e74). Slovak 10k cites Hermit Dave's OpenSubtitles lists (commit 4692e6b). Hungarian 1k cites a Wiktionary web-corpus list (PR #7087). Irish 1k cites Kevin Scannell's corpus (PR #7535). That last one is the clearest statement of a source, a method and the reasons for both that this audit found.

### The English lists

None of `english`, `english_1k`, `english_5k`, `english_10k`, `english_25k` or `english_450k` names a source in its file.

- `english_1k` is the "deekayen" gist [1-1000.txt](https://gist.github.com/deekayen/4148741): 995 of its 1,000 words, in the same order. The gist states no source and no license. The configurable test added "program" and "public" in 2023 and "universe" in 2024 (PR #5757).
- `english_10k` follows the order of Norvig's counts from the Google Web Trillion Word Corpus: 8,853 of its 9,944 words are in Norvig's top 12,000. It was rewritten in 2023 (8,026 of its lines changed) with no source given (commit 90f14cd). Two later fixes removed "telecharger" (#3763) and "tion" (#4058). Both are artifacts of that web corpus: they rank 9,959 and 4,565 in Norvig's file.
- `english_5k` was in alphabetical order until March 2026. Then it was replaced with the first 5,000 words of `english_10k` (PR #7609).
- `english_450k` was added with the message "added english_450k" and nothing more (commit a516844).

### How quality is kept

Quality is kept by complaint and removal. 558 commits have touched `frontend/static/languages` since early 2022, and 46 of their subjects are about removing words: "removed word", "removed bad words", "remove non word", "remove misspellings in english_450k". Two examples:

- Issue #2761, "Swear word in English 10k". The maintainer answered: "Its not important to keep it exactly at 10k. You can just remove it."
- Issue #2565, "Remove/fix words in english 25k". It lists non-words ("fgrid", "tinc"), British spellings, names and places.

Bulk clean-ups followed in 2026 (#7670, #7671, #6767). Others who reuse the lists have asked the same question. When another typing tool took the configurable test's English lists, its maintainer asked where they came from and whether reuse was allowed. The thread does not record an answer (that tool's pull request 27).

### What this means for us

The configurable test is not a model to copy, and its data could not be used anyway (GPL-3.0). Two of its patterns already appear in our own English lists: an English 1k of unknown origin built on the same web list, and larger English lists from the same restricted Google counts. Our language lists already work the way the configurable test's do not. They come from one source with a recorded license, a build script that anyone can rerun, and a gate (`scripts/check-word-lists.mjs`) that refuses a list without a source.

## 2. The bar: "proven and high quality"

### For frequency lists

A frequency list is **proven** when all four of these hold.

1. **Source.** It comes from a documented corpus with a stated method: who wrote the text, how much of it there is, and how words were counted. A list of words with no corpus behind it does not count, even when it is popular.
2. **License.** The corpus or count file is released under terms this site can meet beside its CC0 code: public domain, CC0, CC BY, CC BY-SA, or a permissive code-style license. The license must be readable first-hand. NonCommercial, NoDerivatives and GPL-family terms are refused (`scripts/build-lang-lists.mjs`, `scripts/check-word-lists.mjs`). ShareAlike was refused too until the owner allowed it for word data, with credit, on 2026-11-02. A list built from a CC BY-SA source is itself CC BY-SA: it carries its license and credit in its own JSON file, on its page, in `THIRD-PARTY-NOTICES.md` and on `/license/`, and it is never merged into another list or into code.
3. **Cleaning.** A script in this repository turns the source into the list, and it can be rerun. It lowercases where the language does, drops names, digits, broken characters, words outside the language's alphabet and words in another language, and applies the site's word filter. The script and the source are credited in `THIRD-PARTY-NOTICES.md` and on the list's page.
4. **Stability.** The corpus is big enough that the list does not depend on chance. This audit proposes two tests. First, the last word of the list must occur in at least 20 distinct contexts, which keeps its sampling error under about 22 percent. Second, when the corpus is split into two halves and the list is built from each, the halves must agree on at least 85 percent of the words. A list that meets the source, license and cleaning tests but scores 10 to 19 contexts or 80 to 84 percent agreement is **acceptable with a fix**. Below 10 contexts or 80 percent agreement it is **not proven**.

"Clean" means no more than one clear error per thousand words, and none in the first thousand. A clear error is a misspelling, an obsolete spelling, a word in another language, or a fragment.

### For hand-made lists

Code tokens, drills and collections have no corpus. They are **proven** when every entry checked against a reliable reference is right, when the list does what its summary says, and when the repository records how it was made. Facts are not a license problem: keywords, country names and capitals are facts. A list copied whole from someone else's selection can be, so the record of how it was made matters.

### The candidate sources and their actual terms

| Source | What it is | License, read first-hand where possible | Verdict for this site |
|---|---|---|---|
| Tatoeba sentence exports | Short sentences written and translated by volunteers, in hundreds of languages; we count words ourselves | "These files are released under CC BY 2.0 FR." Exports regenerate every Saturday ([downloads page](https://tatoeba.org/en/downloads), read 2026-11-02) | **Allowed.** Already used. Weak only where a language has few sentences |
| Google Books Ngram, 2020 release | Word counts per year from millions of scanned books: English (all, US, UK, fiction), French, German, Hebrew, Italian, Russian, Spanish, Chinese | "This compilation is licensed under a Creative Commons Attribution 3.0 Unported License" ([dataset page](https://storage.googleapis.com/books/ngrams/books/datasetsv3.html)); "Ngram Viewer graphs and data may be freely used for any purpose" ([info page](https://books.google.com/ngrams/info)) | **Allowed** with attribution. OCR noise and older books need filtering: restrict by year, use the case of each word to vote out names, check against a permissive dictionary |
| Leipzig Corpora Collection | News, web and Wikipedia corpora in many languages, in sizes up to millions of sentences, with word-frequency files (Goldhahn, Eckart and Quasthoff, LREC 2012) | The terms page, as a search engine indexed it, says the text corpora offered for download are CC BY. The site sits behind a bot check, so it could not be read first-hand ([terms page](https://wortschatz.uni-leipzig.de/en/usage)). Some redistributors label parts CC BY-NC-SA | **Not yet.** It is the best candidate for the small languages once a person reads and records the terms |
| Hermit Dave, FrequencyWords | Counts from OpenSubtitles 2016 and 2018 | "MIT License for code. CC-by-sa-4.0 for content." ([README](https://github.com/hermitdave/FrequencyWords)) | **Allowed since 2026-11-02**, credited (ShareAlike). The subtitle text itself has no clear license; OPUS asks for credit to OpenSubtitles |
| wordfreq | Blend of Wikipedia, subtitles, news, books, web, Twitter and Reddit, up to about 2021 | Code Apache 2.0; data "may be redistributed under a Creative Commons Attribution-ShareAlike 4.0 license". Its author says the data "is unlikely to be updated again" ([README](https://github.com/rspeer/wordfreq)) | **Allowed since 2026-11-02**, credited (ShareAlike). Its SUBTLEX part asks that its authors be credited and that SUBTLEX stay clearly free |
| SUBTLEX family (SUBTLEX-US: Brysbaert and New, 2009) | Counts from 51 million words of film subtitles | The authors' page states no license ([Ghent page](https://www.ugent.be/pp/experimentele-psychologie/en/research/documents/subtlexus)). OpenLexicon lists it as CC BY-SA ([README](http://openlexicon.fr/datasets-info/SUBTLEX-US/README-SUBTLEXus.html)). Another copy is reported as CC BY-NC-ND 3.0 (not seen first-hand) | **Refused until the authors state terms.** One license reported for it is NonCommercial and NoDerivatives |
| Wiktionary frequency lists | Lists compiled by editors from Project Gutenberg, subtitles, web corpora | Wiktionary text is CC BY-SA 4.0 ([copyright page](https://en.wiktionary.org/wiki/Wiktionary:Copyrights)) | **Allowed since 2026-11-02** by license, but each list's method is only as good as the editor who made it |
| Norvig, `count_1w.txt` | The 333,333 commonest words of the Google Web Trillion Word Corpus (2006 web pages), with counts | Norvig's page licenses only his code (MIT) and says the data are "derived from the Google Web Trillion Word Corpus ... distributed by the Linguistic Data Consortium" ([norvig.com/ngrams](https://www.norvig.com/ngrams/)). The LDC agreement: "The Data may only be used for linguistic education and research" and "User shall not publish, retransmit, display, redistribute, reproduce or commercially exploit the Data in any form" ([LDC2006T13 agreement](https://catalog.ldc.upenn.edu/license/web-1t-5-gram-version-1.pdf)). The best-known derived list adds: "I do not recommend using this data for commercial purposes without licensing it from the Linguistic Data Consortium" ([google-10000-english LICENSE](https://github.com/first20hours/google-10000-english/blob/master/LICENSE.md)) | **Refused.** It is the source of our `en-5k` to `en-50k` |
| ENABLE word list | 172,819 English words for word games | "formally released into the Public Domain" ([README, via Debian](https://sources.debian.org/src/scowl/6-2/r/enable/README)) | **Allowed.** A reference for the Scrabble trainer. It is not a frequency source |
| SCOWL and the Hunspell en_US dictionary built from it | Dictionary of English words by size and spelling variety | "(MIT AND BSD)" ([dictionary-en](https://github.com/wooorm/dictionaries/tree/main/dictionaries/en)) | **Allowed** as a cleaning filter for English (is it a word, is it a name, is it American) |

Facts for hand-made lists can be checked against the UN's list of member states ([un.org](https://www.un.org/en/about-us/member-states)), the official keyword lists of each programming language, and ENABLE. The CIA World Factbook, the usual reference for capitals, stopped publishing in February 2026 ([notice](https://www.cia.gov/the-world-factbook/field/capital/)). The capitals were therefore checked against Wikipedia's [List of national capitals](https://en.wikipedia.org/wiki/List_of_national_capitals), used only as a reference.

## 3. How the audit was done

- **Structural checks** (`node scripts/audit-word-lists.mjs`, offline): size against the stated size, repeats, digits, characters outside the alphabet, NFC, case, stray one-letter tokens, very long tokens, words the word filter blocks, and a short audit-only list of pornographic search terms and drug spam the filter does not list. Hand-made collections get what a machine can check: every pangram has all 26 letters, the key drills keep to their keys, and capitals match countries one to one.
- **Reference checks** (`--refs DIR`): each word is looked up in the Hunspell dictionary for its language (35 dictionaries, read by the `hunspell` command) and sorted as an ordinary word, a name, an acronym or unknown. Each word in a non-English list is also checked against wordfreq's English and native frequencies to catch English that leaked in. The Scrabble list is checked against ENABLE. These references stay outside the repository; most of the dictionaries are GPL or LGPL.
- **Source checks.** `--norvig FILE` reruns the English build on Norvig's file. `--rebuilt DIR` compares each language list with a fresh build. For that, `scripts/build-lang-lists.mjs` was run unchanged in a scratch copy of the repository against the Tatoeba exports of 2026-11-02, for all 41 languages.
- **Stability.** The same build was run twice more, once on the odd-numbered and once on the even-numbered sentences of each corpus, and the two top-1,000 lists were compared.
- **English replacement test.** The same build, with an English entry added in the scratch copy only, was run on Tatoeba's English export.
- **By hand:** `en-1k` against NLTK's copy of the Brown Corpus, wordfreq and the deekayen gist; the countries against the UN list; a sample of capitals against Wikipedia; the misspellings against Wikipedia's "Commonly misspelled English words"; the Latin phrases against the Latin dictionary; every code list read through, with Python's checked against `keyword.kwlist`; and each of our lists compared with the configurable test's list of the same kind where one exists, to make sure nothing was copied.

To rerun: `node scripts/audit-word-lists.mjs --refs DIR --norvig count_1w.txt --rebuilt DIR/words --json audit.json`. The script's header says how to fill DIR.

## 4. Every list, graded

P = proven, A = acceptable with a fix, N = not proven.

### English

| List | Words | Stated source | Findings | Grade | Fix or replacement |
|---|---|---|---|---|---|
| en-1k | 824 | None. Its summary says "The 1,000 most common English words"; `THIRD-PARTY-NOTICES.md` says "public n-gram counts"; no build script makes it | **A splice of two old lists.** The first 400 or so words follow the Brown Corpus ranking of 1961 American text (the median Brown rank of each block of 100 tracks its position up to word 400, then jumps). From about word 400 on, the words and their order are those of the deekayen gist, the web list (no source, no license) that the configurable test's `english_1k` is built from (299 of the last 424 words in the same relative order). Nothing shows it was copied from the configurable test rather than from the gist, and nothing records where it came from. Holds 824 words, not 1,000. Leaves out "really", "help", "feel", "sure", "today", "someone", "yes", "try" and "run", all in wordfreq's top 300. Has 41 words outside wordfreq's top 5,000, such as "quotient", "populate", "chick", "suffix", "equate", "clothe", "fig" and "wont" (won't with its apostrophe lost). Writes "i" and "american" in lower case. Only 753 of its words are in `en-5k` | **N** | Rebuild with the site's Tatoeba build run on English (CC BY 2.0 FR). Tested: 2.04 million sentences; the 1,000th word is seen in 486 contexts; 7 of the 1,000 need capitals or a decision (the days and languages). Ranked boards keep their frozen copy (`engine/ranked-words.js`) until `RANKED_LIST_VERSION` is bumped on purpose |
| en-5k | 5,000 | Norvig's `count_1w.txt`, called "public domain" in `scripts/build-word-lists.mjs` | **Source real; license not.** The build reproduces the list word for word from Norvig's file. That file comes from data whose LDC agreement forbids redistribution and commercial use. Nothing supports "public domain." Against the en_US dictionary, 619 of the 5,000 are not ordinary lowercase words: 416 names ("london", "microsoft", "linux"), 102 acronyms ("dvd", "html", "usb"), 101 unknown ("ebay", "tion"). It has German ("der", "und", "zum", "verzeichnis") and 22 audit suspects the filter misses ("phentermine", "viagra", "hentai", "upskirt"). Lacks "a" and "I". It shares 4,192 words, in runs of up to 51 in the same order, with the configurable test's `english_5k`, because both follow Norvig's order; our build script shows ours came from Norvig's file directly | **N** | Tatoeba English (tested: the 5,000th word is seen in 80 contexts; 43 of the 5,000 are flagged, mostly British spellings to fold to American) or Google Books Ngram 2020 English (CC BY 3.0) |
| en-10k | 10,000 | As en-5k | As en-5k: 1,781 of 10,000 not ordinary words (1,072 names, 205 acronyms, 504 unknown), 66 audit suspects, "telecharger" | **N** | Tatoeba English (tested: the 10,000th word is seen in 28 contexts) |
| en-20k | 20,000 | As en-5k | 5,080 of 20,000 not ordinary words; tokens such as "usergroupsusergroups". Its summary ("Ranked by how often each word appears in a trillion words of web text") is accurate about the source | **N** | Google Books Ngram 2020 English, years 1980 to 2019, names voted out by case, SCOWL as a word filter, then the word filter. Tatoeba English is too small here (word 20,000 seen in 8 contexts) |
| en-50k | 49,906 | As en-5k | 20,818 of 49,906 not ordinary words (42 percent); "pricewaterhousecoopers", "ezcontentobjecttreenode"; 94 words short of 50,000, which a rebuild would refill | **N** | As en-20k |
| en-advanced | 873 | None ("Curated SAT/GRE-level vocabulary") | **Accurate.** All 873 are in ENABLE, and 870 are in the en_US dictionary (the other three, "deflagrate", "perorate" and "puissant", are real words). Median wordfreq Zipf is 2.6, so they are rare as claimed. No record of how it was compiled | **A** | Record how it was made. If it was written for this site, say so. Otherwise rebuild by rule: the band of a CC BY frequency list between ranks 20,000 and 60,000, kept only where ENABLE has the word |

### Code lists (20)

All twenty were read through. The tokens are real: the keywords, standard-library names and operators of each language. Python's list holds all 35 of `keyword.kwlist`. `THIRD-PARTY-NOTICES.md` records them as original token lists. Compared with the configurable test's lists, they share tokens, as any two lists of a language's keywords must, but never more than five in a row in the same order. Nothing points to copying.

| Lists | Grade | Notes |
|---|---|---|
| code-js, code-rust, code-sql, code-bash, code-css, code-go, code-c, code-java, code-csharp, code-kotlin, code-swift, code-php, code-ruby, code-lua, code-dart, code-yaml, code-json | **P** | none |
| code-py, code-ts, code-html | **P** | Repeat a token ("raise", "import"; "extends", "keyof"; "title"), already pinned by the gate. Harmless, but could be dropped |

### Drills and collections

| List | Words | Findings | Grade | Fix |
|---|---|---|---|---|
| punctuation | 56 | Contractions, hyphenated words and marked tokens, all correct. "co-operate" is the British form; American is "cooperate" | **P** | Optional: "cooperate" |
| numbers | 77 | Digits, years, powers of two. "99" and "1024" appear twice (pinned) | **P** | none |
| pangrams | 29 | Every sentence has all 26 letters. Two name real people and a trademark ("Joaquin Phoenix ...", "Watch Jeopardy!, Alex Trebek's ...") | **P** | Optional: drop those two |
| acronyms (not registered; the "Uppercase sprint" challenge) | 100 | 78 acronyms and 22 proper nouns, as the challenge says ("All-caps acronyms and proper nouns") | **P** | none |
| misspellings | 142 | All spelled correctly (en_US dictionary). 108 of the 142 appear in Wikipedia's [Commonly misspelled English words](https://en.wikipedia.org/wiki/Commonly_misspelled_English_words), including quirks such as "bellwether", "daiquiri" and "kernel". It was very likely compiled from that article (CC BY-SA 4.0), with American spellings | **A** | Record the source. Single common words are hardly a protected selection, but whether that is enough under the no-ShareAlike rule is the owner's call |
| latin-phrases | 94 | "fait accompli" is French, not Latin. The rest pass the Latin dictionary | **A** | Remove "fait accompli" |
| countries | 194 | Summary says "All 195 sovereign nations." Two UN members are missing: Côte d'Ivoire and the Democratic Republic of the Congo. It has the two UN observer states (Vatican City, Palestine) and Taiwan, which is not a UN member | **A** | Add the two. Then either drop Taiwan (195 = 193 members + 2 observers) or keep it and write the count from the data |
| capitals | 194 | Pairs one to one with the countries, so Yamoussoukro and Kinshasa are missing too. Sample against Wikipedia is right: Sucre, Porto-Novo, Gitega, Dodoma, Ngerulmud and Jerusalem (disputed, as noted there). Sri Lanka gives Colombo, the executive capital, where the official one is Sri Jayawardenepura Kotte. Accents are dropped (Bogota, Yaounde) | **A** | Add the two; decide on Sri Lanka |
| scrabble | 1,800 | Summary says "2- to 7-letter words ... common bingos," but the longest word has 6 letters, so it has no bingos. 32 words repeat. 6 words are in none of ENABLE, TWL06 or SOWPODS ("quo", "aja", "caf", "ums", "zen", "zou"; "zen" was added to newer North American editions). It mixes 11 Collins-only words ("da", "oik", "uni") with North American ones. It has ordinary words of little Scrabble use ("which", "while", "young"). Its rights line says the words are "drawn from public-domain English," which nothing records | **A** | Rebuild from ENABLE (public domain) by a stated rule, such as all 2- and 3-letter words, the Q-without-U words and common 7-letter words, and make the summary match |
| missed | 45 | Fallback words for the runtime list, which is built from a person's own errors | not graded | none |

Outside the lists, in `src/_data/drills.js`: the "Right hand" drill promises "All words use only right-hand keys," but "joint" and "nimbly" use left-hand keys. Several finger drills also hold words with keys outside their set ("edged", "decade", "brag", "junky"). Their descriptions make no promise, but the header of the file does.

### Other languages (59 lists from Tatoeba)

**Source matches.** Every list was rebuilt from the export of 2026-11-02 with the build in this repository. The 21 languages added on 2026-11-01 came out identical (1,000 of 1,000 words, the same top 100 in the same order). The first twenty, counted from the export of 2026-10-03, share 994 to 1,000 of their 1,000 words with today's build. So the source is real, and the lists are what the build makes of it.

**Clean.** English barely leaks in: the check found 14 candidates across all 59 lists, and most were false alarms (Occitan "on", Nynorsk "so"). Names are rare. The few words the dictionaries reject are mostly dictionary gaps, but a handful are real errors, listed under each language below.

**License.** CC BY 2.0 FR, credited as `THIRD-PARTY-NOTICES.md` describes. Compliant.

The table gives each list's corpus size, the contexts of its last word, and how far the two half-corpora agree on its top 1,000. Sizes are from the 2026-11-02 export.

| Language | Sentences | 1k: last word's contexts | Split-half agreement, top 1,000 | 5k: last word's contexts | Findings | 1k grade | 5k grade |
|---|---|---|---|---|---|---|---|
| Spanish (es) | 443,052 | 152 | 95% | 29 | Voseo forms ("tenés", "podés") are real Spanish | **P** | **P** |
| Portuguese (pt) | 445,567 | 168 | 95% | 31 | European and Brazilian spellings mixed; "idéia" is the pre-2009 spelling; "sra" is an abbreviation (5k) | **P** | **P** (stop "idéia", "sra") |
| French (fr) | 729,625 | 201 | 95% | 39 | "connait" and "plait" use the 1990 spelling, which is allowed | **P** | **P** |
| German (de) | 785,673 | 311 | 97% | 50 | Pre-1996 spellings: "daß" and "muß" in the 1k; "mußt", "mußte", "müßt", "bißchen", "läßt", "wußte", "ißt", "wieviel", "zuviel", "jedesmal" and "letztemal" in the 5k | **A** | **A** |
| Italian (it) | 990,954 | 192 | 96% | 35 | "hot" and "dog" (from "hot dog") in the 5k | **P** | **P** (stop "hot", "dog") |
| Dutch (nl) | 201,482 | 71 | 93% | 10 | "eén" (for "één") and "hadt" in the 5k | **P** | **A** |
| Polish (pl) | 137,204 | 55 | 91% | 11 | "sie" (for "się") in the 5k | **P** | **A** |
| Swedish (sv) | 56,863 | 20 | 87% | no 5k | | **P** | |
| Danish (da) | 66,548 | 24 | 89% | no 5k | | **P** | |
| Norwegian Bokmål (no) | 18,894 | 9 | 81% | no 5k | | **N** | |
| Finnish (fi) | 154,989 | 59 | 92% | 12 | | **P** | **A** |
| Czech (cs) | 90,107 | 38 | 90% | 6 | Colloquial "ja" and "vem" in the 5k | **P** | **N** |
| Hungarian (hu) | 443,334 | 151 | 95% | 29 | The dictionary rejects common pronouns ("nekem", "te"); a dictionary gap, not an error | **P** | **P** |
| Romanian (ro) | 41,820 | 20 | 85% | no 5k | "in" (for "în") in the 1k | **A** | |
| Turkish (tr) | 750,083 | 241 | 96% | 51 | "vatandaşılar" (a typo) and "rock" in the 5k | **P** | **P** (stop both) |
| Indonesian (id) | 28,405 | 14 | 83% | no 5k | | **A** | |
| Tagalog (tl) | 79,134 | 25 | 89% | 5 | "bartender" and "rover" in the 5k | **P** | **N** |
| Vietnamese (vi) | 33,269 | 23 | 93% | no 5k | "cuả" (a typo for "của") | **A** | |
| Lithuanian (lt) | 159,212 | 51 | 93% | 11 | "dėmėsio" (a typo) and "perdaug" in the 5k | **P** | **A** |
| Latvian (lv) | 20,136 | 9 | 78% | no 5k | | **N** | |
| Estonian (et) | 6,532 | 3 | 69% | no 5k | Corpus of 30,766 tokens | **N** | |
| Slovak (sk) | 33,304 | 13 | 82% | no 5k | | **A** | |
| Croatian (hr) | 6,574 | 4 | 67% | no 5k | | **N** | |
| Catalan (ca) | 10,965 | 7 | 76% | no 5k | Spanish "lo", "los", "esta", "este" | **N** | |
| Galician (gl) | 8,213 | 7 | 73% | no 5k | | **N** | |
| Basque (eu) | 6,433 | 4 | 70% | no 5k | | **N** | |
| Occitan (oc) | 25,323 | 11 | 81% | no 5k | Mixes Gascon ("hèr", "aqueth", "dab") and Languedocien; 88 words the Languedocien dictionary rejects | **A** | |
| Icelandic (is) | 13,390 | 7 | 79% | no 5k | | **N** | |
| Norwegian Nynorsk (nn) | 12,492 | 5 | 76% | no 5k | Bokmål "en" in a Nynorsk list | **N** | |
| Azerbaijani (az) | 13,544 | 6 | 72% | no 5k | | **N** | |
| Malay (ms) | 7,791 | 5 | 76% | no 5k | | **N** | |
| Swahili (sw) | 4,583 | 5 | 69% | no 5k | | **N** | |
| Esperanto (eo) | 824,273 | 254 | 96% | 54 | | **P** | **P** |
| Latin (la) | 56,798 | 30 | 87% | 5 | Tatoeba's Latin has modern coinages ("autocinetum", "computatorium", "telephonum") | **P** | **N** |
| Russian (ru) | 1,233,736 | 307 | 97% | 64 | | **P** | **P** |
| Ukrainian (uk) | 188,919 | 56 | 92% | 10 | Misspellings in the 5k: "допомогати", "втікти", "ввечорі", "природньо"; the Russianism "брюки" | **P** | **A** |
| Bulgarian (bg) | 25,719 | 11 | 81% | no 5k | | **A** | |
| Serbian (sr) | 52,104 | 12 | 81% | no 5k | | **A** | |
| Macedonian (mk) | 78,259 | 22 | 85% | 5 | | **P** | **N** |
| Belarusian (be) | 14,427 | 8 | 73% | no 5k | | **N** | |
| Greek (el) | 42,985 | 17 | 85% | no 5k | | **A** | |

Fixes for the acceptable ones:

- **German.** Fold or stop the pre-1996 spellings listed above in the German policy of `build-lang-lists.mjs`, then rebuild `de`.
- **Romanian and Vietnamese.** Stop "in" (ro) and "cuả" (vi), then rebuild.
- **Indonesian, Slovak, Bulgarian, Serbian, Greek and Occitan.** Rebuild from a larger corpus once Leipzig's terms are recorded. Until then, either keep the list with its weakness stated or cut it to the length the corpus supports (each one's top 200 agrees at 90 to 94 percent across halves). Occitan also needs a decision: one dialect, or say that it mixes them.
- **The 5k lists of Dutch, Polish, Finnish, Lithuanian and Ukrainian.** Their last words are seen only 10 to 12 times. Cut each to the length where the last word still has 20 contexts, or wait for a larger corpus. Stop the errors listed above when rebuilding.

## 5. Replacements for the lists that are not proven

| List | Replacement | License | Notes |
|---|---|---|---|
| en-1k, en-5k, en-10k | Tatoeba English through `build-lang-lists.mjs` | CC BY 2.0 FR | Tested in scratch: last-word contexts 486 (1k), 80 (5k), 28 (10k). It needs an English policy: keep "i" and decide how to show "I"; fold British spellings to American (SCOWL's variant lists, MIT/BSD, can do it); the English leak stoplist must not apply to English itself |
| en-20k, en-50k | Google Books Ngram 2020, English or American English 1-grams | CC BY 3.0 | Books from 1980 to 2019 only; drop part-of-speech tags; vote names out by case; keep words SCOWL or ENABLE knows; then the word filter. Credit: "Google Books Ngram Viewer" with a link |
| Norwegian Bokmål, Latvian, Estonian, Croatian, Catalan, Galician, Basque, Icelandic, Nynorsk, Azerbaijani, Malay, Swahili, Belarusian (1k) | Leipzig Corpora Collection news or web corpus for each, counted by the same build | CC BY according to the terms page, which could not be read first-hand | Needs a person to read and record the terms first, as `build-lang-lists.mjs` already says. If they are not CC BY, there is no proven source for these languages, and the honest options are to drop the list or cut it to its stable head (the top 200 agrees at 78 to 94 percent) |
| cs-5k, tl-5k, la-5k, mk-5k | Cut to the length the corpus supports (a 2k or 3k), or Leipzig as above | CC BY 2.0 FR (Tatoeba) | The Tatoeba build already refuses a 5k below 5 contexts; raising that floor to 20 would drop these four on the next rebuild |

## 6. What changes if the owner adopts the bar

- **English changes most.** All five frequency lists would be rebuilt. `en-1k`, `en-5k` and `en-10k` would come from Tatoeba with the build the other languages already use, and `en-20k` and `en-50k` from Google Books Ngram. `scripts/build-word-lists.mjs` and its claim of "public domain" would go. The vague line in `THIRD-PARTY-NOTICES.md` ("derived from public n-gram counts") would give way to real credits for Tatoeba and Google Books. The lists would lose web junk, names and German words, and gain "a", "I", "really" and "help". Three things need care:
  - Ranked boards replay against the frozen copy in `engine/ranked-words.js` and are not affected unless `RANKED_LIST_VERSION` is bumped on purpose.
  - Personal bests set on the old `en-1k` would compare runs on a different text.
  - The list summaries ("1,000 most common", "a trillion words of web text") would need rewording in the same commit as any gate that pins them.
- **Thirteen language 1k lists and four 5k lists** would either wait for a recorded Leipzig license or be cut or dropped. That is the price of "only proven." Today they work, are licensed and are clean, but a fifth to a third of each 1k list is there by chance.
- **Small fixes** would land in `build-lang-lists.mjs` stoplists (German old spellings; ro "in"; vi "cuả"; and the 5k typos) and in five hand-made lists (countries, capitals, Latin phrases, Scrabble, and a provenance note for misspellings and advanced vocabulary).
- **The gates would grow.** `check-word-lists.mjs` could require the English lists to carry a source and license, as it already does for the other languages. The 5k floor could rise to 20 contexts. `audit-word-lists.mjs` could be run before any list change.

## 7. What is uncertain

- **Leipzig's license** comes from a search engine's copy of the terms page, not a first-hand reading. CLARIN lists some Leipzig corpora as CC BY-NC 4.0, so the terms may differ by corpus.
- **SUBTLEX-US** has no license on its authors' page. The two licenses reported elsewhere (CC BY-SA, CC BY-NC-ND) disagree.
- **Norvig's counts.** Whether a ranked list of single words, with no counts, could itself be protected is a legal question this audit does not answer. The finding is narrower: the source's terms forbid redistribution, and nothing grants the "public domain" status our build claims. Under the bar, that alone fails it.
- **The origin of `en-1k`'s two halves** is inferred from comparisons (Brown Corpus ranks, word order shared with the deekayen gist), not from any record. Who assembled it, and from which copy, is unknown. It was already in the repository's first commit (2026-05-09).
- **Stability thresholds.** The 20-context and 85-percent thresholds are proposals. Split-half agreement is measured on half a corpus, so it understates how stable the full list is.
- **Dictionary checks are rough.** The Hungarian and Norwegian dictionaries reject common words, and German counts as a special case. So "unknown" counts were read by eye before any word was called an error. Errors were only claimed for words a speaker would recognize as wrong without a dictionary: obsolete spellings, missing diacritics, plain typos.
- **No check against the site's own copy.** The audit reads `src/`, not the built pages, so it does not check that list pages print these credits. `check-word-lists.mjs` does that for the Tatoeba lists.

## 8. What was done (2026-11-02 to 2026-11-07)

The owner decided two things: a list that misses the bar is rebuilt from a proven source where one exists, and otherwise taken off the site with its file, history and bests kept ("replace, otherwise hide"); and CC BY-SA word data is allowed, with credit (2026-11-02). NonCommercial, NoDerivatives and the GPL family stay refused, and code is unaffected.

### How the sources were chosen

Three sources were measured for each list that needed one: Tatoeba counted by our own build, wordfreq 3.1.1, and Hermit Dave's FrequencyWords (OpenSubtitles 2018). Leipzig was left out because its terms still could not be read first-hand; its download server works, but neither the archives nor its API carry a license, and the terms page sits behind a bot check.

**English.** After the same cleaning (lowercase a to z, the word filter, then the en_US Hunspell dictionary from SCOWL, which drops names, capitalized words, British spellings and junk), the share of each source's raw top words the dictionary rejected was:

| Source | top 1,000 | top 5,000 | top 10,000 | top 20,000 | top 50,000 | Strength of the last word |
|---|---|---|---|---|---|---|
| Tatoeba (2.04 million sentences) | 0.7% | 0.9% | 1.0% | 1.8% | too small | 482, 79, 28 contexts at 1k, 5k, 10k; 8 at 20k |
| wordfreq | 3.6% | 8.1% | 11.4% | 17.3% | 31.2% | Zipf 3.07 at 20k, 1.87 at 50k |
| FrequencyWords | 2.9% | 10.3% | 15.4% | 20.8% | under 50,000 words | 50,103 occurrences at 1k |

The three agree on about 71 to 75 percent of their top 1,000 words. What each has that the others lack shows its bias: Tatoeba's study sentences ("languages", "sentences", "studying"), wordfreq's encyclopedia and news ("county", "league", "election"), and FrequencyWords' subtitle stage directions ("uh", "sighs", "chuckles"). So English 1k, 5k and 10k come from Tatoeba, the cleanest and most everyday of the three, under CC BY, which keeps ShareAlike off the default list that the first paint, the lessons and the challenges draw on. Tatoeba is too small past 10k, so English 20k and 50k come from wordfreq. wordfreq's English list is "large" (seven kinds of text), so it is allowed down to Zipf 1.5; its other languages stop at Zipf 3, one word in a million.

**The seventeen weak lists.** wordfreq was preferred where it covers the language: it blends at least three kinds of text and drops each word's highest and lowest source, so one film's character names or one site's jargon cannot carry a word. FrequencyWords was used where wordfreq has no data or merges the language with another. Neither has case, so this language's Tatoeba counts vote names out, as in a Tatoeba list. English that leaks in is dropped when it is common in English and much rarer in the language. Then each list was read with the language's Hunspell dictionary as a lookup (never copied), and the names, places, abbreviations and stray Spanish or Serbian it showed went into the stoplists in `build-lang-lists.mjs`, as the German names already were.

| List | Now from | Strength of the last word | Found and stopped by hand | Grade |
|---|---|---|---|---|
| no-1k | wordfreq "nb" | Zipf 4.88 | 4 places, 3 abbreviations | P |
| lv-1k | wordfreq "lv" | Zipf 4.98 | 12 places and their forms, 5 abbreviations | P |
| ca-1k | wordfreq "ca" | Zipf 4.93 | 7 names, Spanish "lo", "los", the clitic "ne" | P |
| is-1k | wordfreq "is" | Zipf 4.90 | 20 names and places, 5 English names | P |
| ms-1k | wordfreq "ms" | Zipf 5.02 | English words, the states, names, 2 abbreviations (no dictionary: read by eye) | P |
| cs-5k | wordfreq "cs" | Zipf 4.28 | 155 names voted out by Tatoeba | P |
| mk-5k | wordfreq "mk" | Zipf 4.24 | 5 places, 4 others | P |
| et-1k | FrequencyWords "et" | 6,074 occurrences | "okei", a misspelling, a name | P |
| hr-1k | FrequencyWords "hr" | 18,496 occurrences | Serbian forms (šta, ovde, gde, vreme, uvek) and missing diacritics from subtitles labeled Croatian | P |
| eu-1k | FrequencyWords "eu" | 438 occurrences | 3 | P |
| gl-1k | FrequencyWords "gl" | 157 occurrences | Spanish "el", "sí", "qué", 6 names | P, thin: the smallest corpus here |
| nn-1k, az-1k, sw-1k, be-1k | none: wordfreq and FrequencyWords lack these languages | | | hidden |
| la-5k | none: neither has Latin | | | hidden |
| tl-5k | wordfreq "fil" measured and refused: Filipino web text mixes in English ("school", "love", "order", "song") that no rule could separate | | | hidden |

Their 1k lists from Tatoeba (Czech, Macedonian, Tagalog, Latin) are unchanged; a 1k may now come from another source than its 5k, and the gate only asks for the 1k to be the head of the 5k when both share one.

The floors in the build: a Tatoeba 5k needs its last word in 5 contexts as before; a wordfreq list needs Zipf 3 (English 1.5); a FrequencyWords list needs 100 occurrences, higher than Tatoeba's because subtitles repeat across releases of one film. Half-corpus agreement cannot be measured for a published list, which is a reason wordfreq, built from several corpora, was preferred.

### What changed

- **License rule.** `check-word-lists.mjs` accepts CC BY-SA and refuses NC, ND, GPL, LGPL and AGPL by name.
- **ShareAlike is kept to its lists.** Every list built from a CC BY-SA source (English 20k and 50k, the eleven above, the misspellings) carries its license, deed, source and authors in its own JSON file (`lib/word-sources.js`, `listFile`; the engine reads either shape), and its page, the practice page's credit line, `/wordlists/`, `/license/`, `/humans.txt` and `THIRD-PARTY-NOTICES.md` credit it, with wordfreq's SUBTLEX, Google Books Ngram and OpenSubtitles credits. No other list or code is built from one: English 1k, the only list the first paint, lessons and ranked boards read, is CC BY.
- **English.** `scripts/build-word-lists.mjs` and its "public domain" claim are gone; `build-lang-lists.mjs` builds English (the ENGLISH entry). The summaries read their counts from the files. Lessons draw real words from English 1k, so `check-lesson-caps.mjs` was recaptured for lessons 3 to 9, 15 and 16 to 18.
- **Held back.** `hidden` in `languages.js` (or the registry) keeps a list's file in `src/data/words/` but takes it off the pickers, `/wordlists/`, the list pages, search, the sitemaps, every count and the published data. A saved setting or address that names one gets English 1k and a one-time note that history and personal bests are kept; Settings shows English 1k; the stats page still names a best set on one.
- **Fixes to the acceptable lists** (commit 3604019): the stoplists for German, Romanian, Vietnamese, Polish, Ukrainian, Dutch, Lithuanian, Portuguese, Turkish and Italian, with those languages rebuilt from the export of 2026-10-31; countries and capitals (UN members and observers, the count read from the data); Latin phrases; the Scrabble trainer; the Right hand drill; what is known of en-advanced, recorded.
- **The word filter** gained fourteen sexual words the new English 20k and 50k turned up (erotic, bondage, busty and others).
- **Ranked boards are unchanged.** They replay against the frozen copy in `engine/ranked-words.js`; `check-verify.mjs` passes and notes that en-1k has moved on, as intended.

### The grades now

Of the 94 graded lists: **76 proven, 12 acceptable with a fix, 6 not proven and hidden.**

- Proven since this work: the five English lists, the eleven rebuilt weak lists, de-1k, de-5k, ro-1k, vi-1k, and countries, capitals, Latin phrases, Scrabble and the misspellings (now credited to Wikipedia under CC BY-SA 4.0, which settles the question left in section 4).
- Still acceptable with a fix: en-advanced (no record of what it was picked from; what is known is now written down), and the eleven Tatoeba lists that pass every test but stability (1k: Indonesian, Slovak, Occitan, Bulgarian, Serbian, Greek; 5k: Dutch, Polish, Finnish, Lithuanian, Ukrainian). wordfreq covers all of them but Occitan and Cyrillic Serbian, so they could move to it the same way if the owner wants.
- Hidden: nn-1k, az-1k, sw-1k, be-1k, la-5k, tl-5k.

### Still uncertain

- Leipzig's terms, unread first-hand, would decide the four hidden 1k lists (it has corpora for all four) and Occitan.
- wordfreq's author writes that converting its data to a bare CSV "does not follow the CC-By-SA license" because the format has no room for the credit. Our files carry the license and credit beside the words for that reason; the owner may want a lawyer's view on whether that, with the page credits, is enough.
- The stoplists for the rebuilt lists come from one reading each, with a dictionary as a hint. A native speaker's eye, as the FAQ already asks for, would still help, most of all for Malay, which had no dictionary.

**7 November 2026.** The owner asked for Taiwan back in the countries list, with Taipei in capitals: 196 entries, and the description now names what the list holds (every member and observer state of the United Nations, and Taiwan) with the count read from the data.

## 9. The languages of 2026-11-09

The owner asked for more languages (plans/parity.md, section 3). Seven passed the bar of section 2; the rest of the order (Chinese, Japanese, Korean, the Indic scripts and Thai) needs input-method work and is left for a later branch.

| List | From | Strength of the last word | Read with | Grade |
|---|---|---|---|---|
| sl-1k, sl-5k | wordfreq "sl" | Zipf 4.89, 4.25 | the Slovenian Hunspell dictionary (dictionary-sl 3.0.0) as a lookup: 197 names, places, demonyms, abbreviations and foreign words stopped | P |
| sq-1k | FrequencyWords "sq" | 857 occurrences | read by eye (no dictionary): subtitle spellings without ë or ç (nje, eshte, cfare) and names stopped | P |
| bs-1k | FrequencyWords "bs" | 7,004 occurrences | the Croatian Hunspell dictionary (dictionary-hr 2.0.0; dictionary-bs on npm is an HTML page): ekavian forms (gde, vreme) and words without diacritics (sta, zasto) stopped | P |
| ar-1k | wordfreq "ar" | Zipf 5.02 | read by eye: names, places, hamza-less spellings (انا, الى), dialect (اللي, مش) stopped | P |
| he-1k | wordfreq "he" | Zipf 5.02 | read by eye: names, places, abbreviations stopped | P |
| fa-1k | wordfreq "fa" | Zipf 5.1 | read by eye: names, places, pieces written apart with a zero-width non-joiner (ها, می) stopped | P |
| ur-1k | wordfreq "ur" | Zipf 5.04 | read by eye: politicians, places, letters of abbreviations (پی, ٹی), pieces (گردی) stopped | P |

Arabic and Hebrew script have no capitals, so the Tatoeba vote cannot find names there and no Tatoeba list is written for them (the build skips it); their lists come from wordfreq and were read by hand, and a native speaker's eye would help most here. Persian and Urdu words written with the zero-width non-joiner are left out, since the character is invisible on screen. Afrikaans, Breton, Kazakh and Armenian have fewer than 15,000 words in FrequencyWords and too few Tatoeba sentences; FrequencyWords' Georgian is Cyrillic subtitles decoded as Georgian; Malagasy has neither. They stay out until a source passes the bar.

## 10. Webster's dictionary of 1913 (2026-11-17, release 90)

Eleven English lists come from the headwords of Webster's Revised Unabridged Dictionary (1913), Project Gutenberg ebook 29765, public domain (not GCIDE, which is GPL): Uncommon words, Long words and nine field lists. Against the bar of section 2: the source is a documented, dated edition, saved byte for byte with its hash; the licence is the public domain; the cleaning is `scripts/import-webster.mjs`, which reruns to the same files; and the selection is by rule, not by chance (a headword, modern when the library's Standard Ebooks editions print it in lower case in three or more of them and VarCon does not call it British, then the word filter and the import's held terms). Grade: proven, as a hand-checked reference list, not a frequency list. Every decision, count and the reading for offensive entries are in plans/boards.md, "Release 90, Webster's words and Dictionary mode".

The same import checked English 1k to 50k and advanced against the dictionary's headwords and the forms it gives (`notes/data/webster-report.json`, `listCheck`). The words it does not hold are nearly all the language's own since 1913 ("online", "pizza", "girlfriend"), so no list changed for that. The obvious junk it showed, Roman numerals, abbreviations, one fragment and four commands, 17 tokens in English 20k and 82 in 50k, was taken out of both files and added to the English stoplist in `scripts/build-lang-lists.mjs`. Slurs and sexual words the word filter's rule covers but its list lacked were found in English 20k and 50k too; the owner said yes to adding them all (17 November 2026), and the filter's additions and what left each list are in `notes/word-filter-removed.md`.

**English, every word** (`en-every`, asked for by the owner on 17 November 2026) is the one large list: 68,018 words, mostly rare, in alphabetical order, not ranked. It is the union of the Webster headwords of at most 14 letters that pass the modern check above (30,184), every word of English 1k to 50k and advanced of at most 14 letters (28,732 of which are not such a headword), and the plurals and -s, -ed, -ing, -er and -est forms of all of them that pass the same check themselves (9,102), through the word filter. The owner asked for "about 100,000"; the rules give what they give, since only about 78,000 words of a to z are printed in lower case in three or more of the library's Standard Ebooks editions at all. Against the bar of section 2: every source is one already graded proven here, the rules are written and rerun to the same file, and every word is real (a headword, a word of a graded list, or a form books print). Its licence is CC BY-SA 4.0, because 24,713 of its words come only from English 20k and 50k (wordfreq); the file carries the licence and the three credits, as section 8's rule for ShareAlike lists asks. It is the one list built from a ShareAlike list, by the owner's ask; no other list or code is.
