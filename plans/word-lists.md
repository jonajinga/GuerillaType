# Word lists: many more, each one sound

Written December 21, 2026, from the code on main at `c7c54faf` (release 584). The owner asked, on December 21: "I think we can be extremely competitive when it comes to our word lists especially since we can use wikidictionary and wikipedia and all of our public domain texts and what not. I want a plan that identifies how we can greatly expand upon our word lists and create unique ones like themes, by branch of science, animals, technology, etc. etc. Make it all world class and best in class. Remember we offer the tyranny of choice here!"

This is a plan. The owner took it on December 21, 2026 (the decisions below); phase 1 is built on `task/word-lists-p1`. The design board for sections 5.7 and 6 is a private page: https://claude.ai/artifact/JttC1q7B8U8pznYjt6dMt8 (light and dark, 390 and 1440 px).

Other plans still hold where this one is silent: the source bar is `notes/wordlist-sources.md`, words belong to the [copy plan](copy.md), every page meets [the quiet redesign](quiet.md), typing in other languages follows the [languages plan](languages.md), and the lessons follow the [lessons plan](lessons.md).

## The owner's decisions (December 21, 2026)

The plan is taken with every recommendation of section 11, questions 1 to 16, with one change, to question 12. Where the sections below say otherwise, these decisions win.

1. **Question 12, changed.** A themed list in another language ships once the automatic checks pass: script and accents, duplicates, the word filter and the minimum length. Each list carries a Report a word link. A native reader's review comes later, from contributors, and improves the list; it is not a condition for shipping. So section 5.6's fourth check and the sign-off record in `check-wordlist-langs` become a review a contributor may add, not a gate.
2. **Where the lists live.** On the site (Pages), not the data host. If the file count grows tight, they move to the data host the way the books did.
3. **Network.** This project's cloud environment now reaches `query.wikidata.org` and `www.wikidata.org`; `dumps.wikimedia.org` was already allowed (question 9).

**As built (release 614, December 22, 2026).** Phase 2 is whole, with four changes from the text below, each to keep the pages under their quiet ceilings. The families are headings in one fold, Themes, on `/wordlists/`, not pages of their own, so a theme is one level away. The language is chosen under Filters there, and in a menu on a theme's page and in Find a list. Favorite sits behind a list's information button. Share has no button: a theme's address names its language. The family names stay English.

## 1. The short version

- **Today** the site offers 108 word lists (114 registered, 6 held back): 18 English, 61 in 44 other languages, 20 of code and 9 drills and collections. They hold about 309,000 words in 3.7 MB, in 115 files. Every one has a recorded source that passes the bar of November 2, 2026.
- **The plan** grows English to about 440 lists and every other language to the same families: about 1,740 lists in 64 languages, ranked in four tiers by whether the site can type the language today and how many people speak it (section 5). With English, about 2,180 lists, twenty times today's. Most new lists are themed: the sciences by branch, living things by group, the sky, the earth, technology, places, history, the arts, sports, food, law, myth, and the words of each language's authors.
- **One query, every language.** A themed list is a Wikidata query, and every item carries its CC0 labels in every language that has one, so Birds of prey in English is also Birds of prey in French and Turkish. Where a label is missing or poor, the item is left out, and a themed list in another language ships only after a reader of the language signs it off.
- **The best source for themes is Wikidata**, which is CC0. A list made from it stays CC0, like the rest of the site's own work. Wiktionary and Wikipedia are CC BY-SA 4.0; they are used only where nothing public domain or CC0 will do, and a list made from them carries its license in its own file, as English 20k does today.
- **What only this project holds** gives it lists no one can copy: the 1,566 books of its library (158 million words, all public domain) ranked by its own count; the layouts it knows, so a "left hand only" list is right on Dvorak as on QWERTY; and a person's own history, for the letter pairs they miss.
- **Every list is built by a script from a dated, hashed snapshot**, passes the word filter, is read by a person before it ships, and is held by gates that fail the build when a list loses its license, its credit, its size or its order.
- **Choice without clutter.** A language choice that stays put shows only that language's lists. One search finds any list by name, theme or word, in any script and without accents. Families fold. Favorites and recent lists sit at the top. "Surprise me" picks one. In the typing test the native select gives way to one searchable sheet. The interface stays in English.
- **The first release proves the pipeline** in three languages with twelve themed lists from Wikidata, all CC0 and all closed or well bounded sets: the chemical elements, the constellations, the bones of the body, and nine more, in English, Spanish and German (section 10).

The network in this container refuses `query.wikidata.org` and `en.wiktionary.org`, so the sizes given for Wikidata and Wiktionary lists below are estimates from what those projects held when last measured, marked "about". The sizes for the library's authors were measured here, from `src/data/books/`, on December 21, 2026.

## 2. What exists today

Counted from `lib/wordlist-registry.js` and `src/data/words/` on December 21, 2026.

| Group | Lists shown | Held back | Words | Sources |
|---|---|---|---|---|
| English | 18 | 0 | 174,368 | Tatoeba (1k to 10k), wordfreq (20k, 50k), Webster's 1913 (uncommon, long, nine field lists), all three (every word), hand-picked (advanced) |
| Other languages | 61, in 45 languages | 6 (Norwegian Nynorsk, Azerbaijani, Swahili, Belarusian, Latin 5k, Tagalog 5k) | 128,979 shown | Tatoeba in most, wordfreq or FrequencyWords where Tatoeba is thin |
| Code | 20 | 0 | 2,803 | Written for the site from each language's own keyword list |
| Drills and collections | 9 | 0 | 2,627 | Written for the site, the UN's list of states, Wikipedia (misspellings), the word-game lists for Scrabble trainer |

By license: 51 lists are CC BY 2.0 FR (Tatoeba), 23 are CC BY-SA 4.0 (wordfreq, FrequencyWords, Wikipedia, and English, every word), 11 are public domain (Webster's 1913), and 29 are the project's own (CC0). One file, `acronyms.json`, is in the folder but registered nowhere.

The nine field lists (zoology 676 words, botany 524, sailing 228, medicine 203, anatomy 163, chemistry 161, music 153, law 129, architecture 118) are the site's first themed lists. They prove the idea and show its limit: Webster's marks a field on only a few hundred headwords each, many of them 1913 words ("Zoöl." gives "aard-vark" and "zoöphyte" as often as "otter"), and the dictionary's next fields fall under the 100-word floor (`FIELD_MIN`) quickly: military 86, mineralogy 67, geometry 49.

How a list is chosen today:

- **The typing test:** Options, then the word list, a native select with one group per kind (`partials/practice/shell/test-bar.njk`). It already holds 108 options; at 400 it stops working.
- **`/wordlists/`:** four folded groups, one row per list (name, size, best, Practice), with a search, three filters (language, kind, size) and six sorts (`engine/mode-lists.js`, `wordlistList`). Each list has its own page with its words, summary and credit.
- **Lessons** draw real words from the person's language's 1k list. **Games** draw from any language with a shown 1k list (`src/_data/gameLangs.js`). **Ranked boards** replay against frozen copies (`engine/ranked-words/`), so a rebuilt list never changes a ranked result.

The word filter (`engine/wordfilter.js`) runs on every list, lesson, drill and game, and never on literature or a person's own texts. It already blocks some anatomical words (penis, vagina, anus, testicle, nipple and others); an anatomy list built under this plan will simply lack them, and its summary will not claim to be complete.

## 3. Sources and licenses

### The rule

Every list keeps the bar of `notes/wordlist-sources.md`: a documented source, a license the site can meet, a script that rebuilds it, and enough data that it does not depend on chance. NonCommercial, NoDerivatives, GPL, LGPL and AGPL terms are refused, as `check-word-lists.mjs` and `check-licenses.mjs` already do. CLAUDE.md forbids two things outright, and this plan never uses them: **any list taken from another typing product**, whatever its license, and **any GPL or AGPL source**.

A list's license is the strictest of its inputs. That includes the data used only to order it: a themed list ranked by wordfreq would be CC BY-SA, because the order is derived from wordfreq's counts. So themed lists are ranked by the site's own library and by Wikidata (below), and stay CC0.

### The sources, and what each suits

| Source | License | Best for | Credit needed, and where it shows |
|---|---|---|---|
| **Wikidata** (items and their labels in every language; the query service and the weekly dumps) | CC0 1.0 for all structured data. Labels, descriptions and aliases included | Every closed or countable set: chemical elements, minerals, constellations, named stars, moons, taxa (scientific names and the common names in labels), dinosaur genera, breeds, instruments, programming languages, countries, rivers, mountains, battles, rulers, gods, sports, dishes, cheeses. The same items in other languages, from their labels | None required. Given anyway, as a courtesy and for trust: "From Wikidata, CC0", with the query date, on the list's page and in Sources and credits |
| **Wikidata lexemes** (lexicographical data: words, their forms and senses) | CC0 1.0 | Inflections in other languages, parts of speech, and word lists for languages Tatoeba serves thinly | As Wikidata |
| **The site's library**: 1,566 public-domain books, plus poems, speeches, songs, plays, quotes, idioms and parables | The texts are public domain in the United States. A frequency count drawn from them is the project's own work, CC0 | The order of every themed list (how often the library prints each word); the words of an author or an era; English bands checked against books | None for the lists. Each book's own credit stays where it is |
| **Webster's Revised Unabridged Dictionary (1913)**, Project Gutenberg ebook 29765 | Public domain | Field lists, rare and long words, a check that a word is real, parts of speech | Already credited on each list's page. GCIDE, the dictionary's modern edition, is GPL and is never used |
| **ENABLE** | Public domain (its README says it was "formally released into the Public Domain") | The check that a word is a real English word, spelling-bee lists, word-game lists | None required; named on the list's page |
| **The Moby word lists** (words, parts of speech, hyphenation, pronunciation, thesaurus) | Public domain since 1996, by their author's own statement. Confirm first-hand before use | Parts of speech, syllables for spelling lists, homophones from the pronunciations | Named on the list's page |
| **Roget's Thesaurus (1911)**, Project Gutenberg ebook 10681 | Public domain | Its 1,000 numbered categories are a ready map of themes in plain English: a second opinion on what belongs in "weather" or "music" | Named on the list's page |
| **The 1911 encyclopedia** already in the library (`src/data/eb1911`) | Public domain | Titles by subject for history, places and biography, where Wikidata needs a check | Already credited |
| **Brewer's Dictionary of Phrase and Fable (1898)** | Public domain | Myth, legend and folklore | Named on the list's page |
| **VarCon and SCOWL** (already in the repository for British spelling) | Permissive (MIT and BSD style) | American and British spelling pairs; the dictionary check | Already credited in THIRD-PARTY-NOTICES.md |
| **CMU Pronouncing Dictionary** | BSD-style. Confirm first-hand before use | Homophones, rhymes, syllable counts | Named on the list's page and in THIRD-PARTY-NOTICES.md |
| **Open English WordNet** | CC BY 4.0. Confirm first-hand before use | Topic labels for common words (a second check that "otter" is an animal) | Named on the list's page; the list becomes CC BY |
| **Each language's own specification** (keywords, built-ins, standard library) | Facts, not a license question; each list written fresh | Code lists | The list's page names the specification |
| **Wiktionary** (dumps from dumps.wikimedia.org, read by the project's own script) | CC BY-SA 4.0, and GFDL | Last resort: topical categories in other languages that Wikidata lacks, homophone sets, regional words. Wiktionary's own frequency lists vary with the editor who made them | Name, link and license on the list's page, in Sources and credits, on `/license/`, in `/humans.txt` and THIRD-PARTY-NOTICES.md; the license in the list's own file. Kept apart from CC0 work (section 3, "Keeping ShareAlike apart") |
| **Wikipedia** | CC BY-SA 4.0, and GFDL | Last resort: an article's own list (as for the misspellings) where it is the only careful record | As Wiktionary |
| **Tatoeba, wordfreq, FrequencyWords** | CC BY 2.0 FR, CC BY-SA 4.0, CC BY-SA 4.0 | Frequency lists in other languages, as today | As today |

### What never to use

- Any word list taken from another typing product, whatever it says about its license.
- GPL and AGPL sources: GCIDE among them, and many word-list repositories on code hosts. Check the license file of every repository before reading its data, not after.
- NonCommercial or NoDerivatives data, and data whose license cannot be read first-hand (several academic frequency lists).
- The tournament word-game dictionaries and a contest's official spelling study lists: both are copyrighted selections.
- The Google Web Trillion Word Corpus and anything counted from it (its license forbids redistribution; it was removed on November 2, 2026).
- Wikipedia's or Wiktionary's prose. A list may take a set of names from them; it never takes a sentence.

### Keeping ShareAlike apart

- A list built from Wiktionary or Wikipedia is CC BY-SA 4.0. Its file is `{ licence, ..., words }` (`lib/word-sources.js`, `listFile`), as today.
- Nothing CC0 is made from it: no other list, no ordering, no lesson, no game word pool. The provenance check in section 9 holds this.
- Its raw snapshot sits in `scripts/wordlists/snapshots/by-sa/`, with the license's text beside it, so `check-licenses` can see it.
- Its page, Sources and credits on `/wordlists/`, the practice results card's Source row, `/license/`, `/humans.txt` and THIRD-PARTY-NOTICES.md credit it, as for English 20k today.

### How a themed list is ordered

A test draws from the head of a list more often in some modes, and a list's page shows it in order, so the order matters. Three orders, each CC0:

1. **By the library's count.** How often the 158 million words of the library print the entry (for a phrase, its rarest word). "Oak" before "hornbeam".
2. **By Wikidata's sitelinks.** How many Wikipedias have an article on the item: a measure of fame, CC0, and right for names ("Jupiter" before "Haumea"; "Tyrannosaurus" before "Bambiraptor").
3. **By a fixed order the set has itself.** The elements by atomic number, the books of the Bible in their order, the presidents by date. A list's page may offer this order; a test still draws at random.

## 4. The catalog

Families, the lists in each, and a realistic target. "Closed" means the set is complete or the list is not shipped (all 118 elements, all 88 constellations). "Draws on what only this project holds" marks lists built from the library, the layouts or a person's own history. The counts of words are estimates unless marked "measured".

### 4.1 Common English, by band (target 14 new)

| List | Size | Source |
|---|---|---|
| English 100, 200, 500 | 100, 200, 500 | the head of English 1k (Tatoeba) |
| English 2k, 3k | 2,000, 3,000 | Tatoeba, as 1k to 10k |
| English 25k | 25,000 | wordfreq (CC BY-SA), as 20k |
| Bands without the head: words 1,001 to 5,000; 5,001 to 10,000; 10,001 to 25,000 | 4,000 to 15,000 | slices of the lists above, so a person who knows the commonest words practices the next ones |
| English from books: 1k, 5k, 10k | as named | **the library's own count**, CC0, filtered by ENABLE and SCOWL. Draws on what only this project holds |
| Short words (2 to 4 letters), middle words (5 to 8), long words (9 and up, joins today's Long words) | 2,000 to 8,000 | the library count and ENABLE |
| Rare but real | about 20,000 | ENABLE words the library prints 1 to 5 times |

### 4.2 Letters and keys (target 24 named, plus one for every letter pair)

These are not files. Each is built in the browser from a base list (English 10k by default, or the person's language) and the **person's own layout**, so one rule serves all 70 layouts. Draws on what only this project holds.

- Home row only, top row only, bottom row only, home and top, no bottom row.
- Left hand only, right hand only, alternating hands, one finger's keys, the weak fingers (ring and little).
- Same-finger pairs, double letters, rolls inward, rolls outward.
- The letter pairs and the three-letter runs a person misses most, from their own history (as "My missed words" works today), and a list for any one pair chosen from Stats ("words with *ck*").
- Words without one letter (for a broken or remapped key), words with every vowel, words with no vowel but *y*.

A generated list needs at least 100 words from its base to be offered; with fewer, the picker says so and offers a larger base.

### 4.3 The sciences, by branch (target 60)

| Branch | Lists | Size | Source |
|---|---|---|---|
| Chemistry | the elements (closed, 118); element symbols (118, a case drill); common compounds; lab apparatus; organic groups; acids and bases | 100 to 1,000 | Wikidata; elements cross-checked with the site's quiz data (`src/data/quiz/elements.json`) |
| Physics | SI units and prefixes (closed); particles; forces, laws and quantities; optics and waves | 60 to 400 | Wikidata |
| Astronomy | the constellations (closed, 88); named stars (about 450, the names the astronomers' union approves); planets, dwarf planets and named moons (about 250); Messier objects (closed, 110); space missions | 88 to 500 | Wikidata |
| Earth sciences | minerals (about 6,000 recognized; the 1,000 best known); rocks; clouds; landforms; volcanoes; weather words; geologic time (closed) | 50 to 1,000 | Wikidata, Webster's field lists |
| Biology | cell biology; genetics; ecology; evolution; microbiology; the body's systems | 100 to 600 | Wikidata, Webster's, Roget's as a check |
| Anatomy | bones (about 206, closed); muscles (about 600); organs; the brain | 100 to 600 | Wikidata. The word filter removes some anatomical words (section 2) |
| Medicine | diseases; medicines by generic name; specialties; instruments; medical roots | 200 to 2,000 | Wikidata |
| Mathematics | terms; shapes and solids; famous theorems; the Greek letters (closed, 24); number names | 24 to 800 | Wikidata, Webster's |

### 4.4 Living things, by group (target 50, with scientific names as their own lists)

| Group | Lists | Size |
|---|---|---|
| Animals | mammals; birds, and birds by kind (birds of prey, seabirds, songbirds, waterfowl); reptiles; amphibians; fish; sharks and rays; insects; butterflies and moths; spiders; mollusks; dinosaurs and other prehistoric animals | 100 to 1,500 each |
| Breeds | dogs (about 350); cats (about 70, so joined with horse breeds and others under "Breeds"); horses; cattle, sheep and goats; chickens | 70 to 400 |
| Plants | trees; flowers; herbs and spices; vegetables and fruits as plants; ferns and mosses; cacti and succulents; grasses | 100 to 1,000 |
| Fungi | mushrooms and other fungi | about 300 |
| **Scientific names** | the same groups by Latin binomial: *Panthera leo*, *Quercus robur*. A drill in capitals, unusual letter runs and two-word entries | 300 to 1,000 each |

Source: Wikidata, with taxa that have an English label; common names from labels, scientific names from the taxon name. A common name that holds a slur, as some older plant and fish names do, is dropped (section 7).

### 4.5 Technology and code (target 45)

- **Code lists by language** (40 new, 60 in all): Haskell, Elixir, Erlang, Scala, Clojure, Common Lisp, Scheme, OCaml, F#, R, Julia, MATLAB, Fortran, COBOL, Pascal, Perl, Zig, Nim, Crystal, Objective-C, Groovy, PowerShell, Visual Basic, Prolog, x86 assembly, ARM assembly, Verilog, VHDL, GLSL, WGSL, GraphQL, Terraform, Dockerfile, Nix, LaTeX, Markdown, regular expressions, Vim commands, Git commands, Unix commands. Each written fresh from its own specification, as today's twenty were.
- **Computing words** (5): the parts of a computer; networking; file formats and extensions (a dot and lowercase drill); keyboard words (switch, keycap, stabilizer); programming languages by name (about 500, from Wikidata, ordered by sitelinks).

### 4.6 Places (target 30)

Countries and capitals (today); the states and their capitals for the United States, Canada, Australia, India, Mexico, Brazil and Germany (each closed); the largest cities of the world (500); rivers; mountains and ranges; lakes; seas and oceans; islands; deserts; national parks; demonyms ("Burkinabé", "Monegasque"); the world's languages by name. Source: Wikidata, ordered by sitelinks.

### 4.7 History (target 20)

Empires and dynasties; ancient peoples and cities; battles; treaties; inventions; historical periods (closed); rulers as lists of names: the presidents of the United States (closed), the monarchs of England and Britain (closed), the Roman emperors, the pharaohs. Source: Wikidata, cross-checked with the 1911 encyclopedia.

### 4.8 The arts (target 20)

Musical instruments (about 600); musical terms (the Italian marks: *allegro*, *sforzando*); composers; painters; art movements; architectural styles; dances; poetic forms and meters; literary terms; theater words; typefaces of the public domain era and printing words. Source: Wikidata, Webster's music and architecture fields, the library for order.

### 4.9 Sports and games (target 15)

Sports (about 800); Olympic events; terms of baseball, football, soccer, cricket, tennis, golf, sailing (joins today's Sailing words), chess and card games; martial arts. Source: Wikidata, Webster's.

### 4.10 Food (target 15)

Fruits; vegetables; cheeses (about 1,500, the 500 best known); breads; pasta shapes; spices; dishes of the world; cooking words (a culinary dictionary of the public domain era for the old terms). Source: Wikidata, and the site's own recipes (`src/data/recipes`) for order.

### 4.11 Law, government and work (target 10)

Law words (joins today's list); Latin of the law; the courts; government and civics; the office (word processing, filing, meetings); trades and occupations (about 1,000); tools. Source: Wikidata, Webster's, the library.

### 4.12 Myth and faith (target 12)

Greek, Roman, Norse, Egyptian, Celtic, and Mesopotamian gods and heroes; creatures of legend; Arthurian names; the books of the Bible (closed, 66); saints. Lists of names, so capitals stay. Source: Wikidata, Brewer's 1898, the library.

### 4.13 Authors and eras (target 30, all drawn on what only this project holds)

Built from the library alone, so every one is CC0 and no one else holds the same books in the same editions. Measured on December 21, 2026 from `src/data/books/`:

| Author | Books | Words in the library | Words used 3 times or more |
|---|---|---|---|
| William Shakespeare | 39 | 970,971 | 12,008 |
| Charles Dickens | 16 | 3,930,376 | 23,315 |
| Jules Verne | 21 | 1,738,613 | 17,127 |
| Mark Twain | 12 | 1,388,784 | 18,060 |
| Arthur Conan Doyle | 14 | 1,212,662 | 14,547 |
| Jane Austen | 6 | 727,466 | 7,544 |
| Herman Melville | 5 | 537,612 | 12,709 |
| Edgar Allan Poe | 3 | 397,747 | 9,713 |

Three lists for each author with enough text (about 20 authors pass a floor of 500,000 words):

1. **The author's words:** the words they use at least five times as often as the library does, kept to real words. Shakespeare's head is *thou, thy, thee, hath, doth, mine*; Melville's is *whale, ship, captain, sea, boat, deck*.
2. **The author's vocabulary:** their 2,000 commonest real words, for a test in their voice.
3. **The author's names:** the names they invented (*Pickwick, Pecksniff, Boffin; Ahab, Stubb*), a list of proper nouns by design.

Era lists: words of the 1600s, 1700s, 1800s and early 1900s, from the dated books, each holding words that rise in its century. The King James Bible: not in the library today; importing it (public domain in the United States) gives a list of its words and the books of the Bible.

The measurement shows why cleaning is not optional. Raw, the distinctive words held fragments ("d", "o", "th", "en"), dialect spellings ("dat", "warn"), stage directions ("enter") and one racial slur in Twain's list. Each is caught by the steps in section 7: the ENABLE check, the word filter, and a person reading the list.

### 4.14 Spelling and usage (target 30)

- **Spelling lists by grade**, from grade 1 to adult: built for the site from the library's count, word length, syllables (Moby or CMU) and ENABLE. Never a contest's official list.
- **Commonly misspelled** (today's list, grown with the misspellings the site's own visitors make most, counted on the device, never collected).
- **Homophones** (*their, there, they're*) and **homographs**, from CMU or Moby pronunciations.
- **American and British spellings**, from VarCon, already in the repository.
- **Words with accents** that English borrows (*café, naïve, façade, résumé*), and the same in each language.
- **Capitals:** proper nouns, acronyms (`acronyms.json` finally registered), titles.
- **Punctuation:** today's drill, plus contractions, possessives, hyphenated compounds, quotations, and dialogue.
- **Roots:** Latin and Greek roots, prefixes and suffixes, with words that carry each.
- **Word play:** palindromes, words that read as other words backward, onomatopoeia, collective nouns for animals (from the public-domain books that collected them).

### 4.15 Other languages

Every family above is built for other languages too, with its own rules and targets: section 5.

### 4.16 The totals

| Family | Today | Target |
|---|---|---|
| Common English, by band | 5 | 19 |
| Letters and keys (built in the browser) | 0 | 24, and one for any letter pair |
| Rare, long and every word | 4 | 7 |
| The sciences | 6 of the field lists | 60 |
| Living things | 2 of the field lists | 50 |
| Technology and code | 20 | 65 |
| Places | 2 | 30 |
| History | 0 | 20 |
| The arts | 2 | 20 |
| Sports and games | 1 | 15 |
| Food | 0 | 15 |
| Law, government and work | 1 | 10 |
| Myth and faith | 0 | 12 |
| Authors and eras | 0 | 30 |
| Spelling and usage | 6 | 30 |
| **English and code** | **47** | **about 440** |
| Other languages, tier 1 (10 languages) | 19 | about 600 |
| Other languages, tier 2 (34 languages) | 42 | about 900 |
| Other languages, tier 3 (20 languages) | 0 (4 held back) | about 240 |
| Other languages, tier 4 (12 languages, held until the engine types them) | 0 | about 240, held |
| **All shown** | **108** | **about 2,180** |

## 5. Other languages

The owner, December 21, 2026: "i want the plan to cover foreign languages as well so we can expand those a ton as well." This section gives other languages the same families English gets, the same care, and a target for each. The site's interface stays in English; translating the site itself is a separate matter (`plans/languages.md`). This section is about word lists only.

### 5.1 Where other languages stand

Counted from `src/_data/languages.js` and `lib/wordlist-registry.js` on December 21, 2026:

- **48 languages besides English** in the table; **44 shown**, 4 held back (Norwegian Nynorsk, Azerbaijani, Swahili, Belarusian) for want of a source that passes the bar.
- **61 lists shown**, 1.5 MB: 44 of 1,000 words and 17 of 5,000. Two 5,000-word lists are held back (Latin, Tagalog).
- **Sources of the 61:** Tatoeba 42, wordfreq 13, FrequencyWords 6. Every one is a frequency list; there is no themed list in any language but English.
- **Scripts:** 34 Latin, 5 Cyrillic, 1 Greek, 3 Arabic, 1 Hebrew among the 44.
- **What can type them:** 70 keyboard layouts (26 national, 7 Cyrillic, 3 Arabic script, 1 Greek, 1 Hebrew, and the rest), 100 typing fonts (58 draw Cyrillic, 40 Greek, 62 Vietnamese; Arabic and Hebrew fall to two Noto faces), and a word filter in 48 languages, from 7 to 66 words each (`plans/languages.md`, section 3.1).
- **What cannot be typed yet:** scripts whose letters join with their marks into one shape (Hindi, Bengali, Tamil, Thai and the rest), Korean, and anything typed through an input method (Chinese, Japanese). The engine compares one code point at a time and does not finish a composition (`plans/languages.md`, sections 4.3 to 4.5).

### 5.2 Which languages, in four tiers

Ranked first by whether the site can type the language today, then by how many people speak it. Speaker counts are totals of first and second language, rounded, from widely cited references, marked "about"; they decide order only and are never printed on the site.

| Tier | Languages | Can the site type it? | Target lists a language |
|---|---|---|---|
| **1. The ten** (the first ten of `plans/languages.md`, section 9) | Spanish (about 560 million), French (310), Portuguese (265), Russian (255), Indonesian (250, with Malay as its own list), German (135), Turkish (90), Italian (68), Polish (40), Dutch (25) | Yes, with layouts for each | about 60 |
| **2. The rest shown today** | Arabic (370), Urdu (230), Vietnamese (86), Persian (80), Ukrainian (35), Romanian, Greek, Czech, Hungarian, Swedish, Serbian, Bulgarian, Hebrew, Catalan, Danish, Finnish, Slovak, Norwegian Bokmål, Croatian, Bosnian, Lithuanian, Slovenian, Latvian, Estonian, Galician, Basque, Albanian, Macedonian, Icelandic, Malay, Tagalog, Esperanto, Latin, Occitan | Yes | about 25 (about 35 for Arabic, Urdu, Vietnamese, Persian and Ukrainian) |
| **3. Next, with no engine work** | The four held back (Swahili, Azerbaijani, Belarusian, Nynorsk), and Afrikaans, Irish, Welsh, Maltese, Somali, Uzbek, Kazakh, Hausa, Yoruba, Zulu, Kurdish (Kurmanji), Haitian Creole, Javanese, Cebuano, Georgian and Armenian (the last two need a font and a layout, nothing more) | Yes once a source passes the bar; a layout or font for some | about 12 |
| **4. After the engine work** | Hindi (about 600), Chinese (about 1,100), Bengali (270), Japanese (125), Marathi, Telugu, Tamil, Korean, Thai, Gujarati, Punjabi, Amharic | No, until the languages plan's sections 4.3 to 4.5 are built | built and held: about 20 each, shown on the day the language can be typed |

What a person can choose by the end of the phases:

| Tier | Languages | Lists a language | Lists |
|---|---|---|---|
| 1 | 10 | about 60 | about 600 |
| 2 | 34 | about 25 to 35 | about 900 |
| 3 | 20 | about 12 | about 240 |
| 4 | 12 | about 20, held until the engine is ready | about 240 held |
| **All other languages** | **64 shown, 12 held** | | **about 1,740 shown** |

With English's about 440, the site would offer about 2,180 lists, twenty times today's 108. That is why choosing (section 6) and the file budget (section 8) matter as much as the lists.

### 5.3 The same families in every language

| Family | Tier 1 | Tier 2 | Tier 3 |
|---|---|---|---|
| **Frequency bands** | 100, 200, 500, 1k, 2k, 5k, 10k, 20k; the bands without their head (1,001 to 5,000 and so on) | 100, 200, 1k, 5k, 10k where the source holds 10,000 words that pass the bar | 100, 200, 1k |
| **From books** (counted from the language's own public-domain texts, section 5.5) | 1k, 5k; rare words | where the shelf is deep enough | none |
| **Themed lists** from Wikidata | about 40: the strongest English themes | about 20 | about 8 |
| **Spelling and accents** | the language's own accented letters; words that differ only by an accent (Spanish *si* and *sí*, French *ou* and *où*); its own hard spellings; its capitals rule (German nouns) | accents and capitals | accents |
| **Authors and eras** | the authors with 500,000 words or more on its shelf | a few | none |
| **Letters and keys** | built in the browser from its 10k list and its own layouts, as for English (section 4.2): home row on AZERTY, left hand on QWERTZ, the letters of the Turkish F layout | same | same |

A band is a view of a frequency file, not a file of its own: English 100 is the first 100 words of English 1k, and the bands without a head are slices. So the bands cost no files and cannot drift from their list.

### 5.4 One query, every language: how far Wikidata's labels carry

A themed list is one Wikidata query that returns items, and every item carries its labels in every language that has one. So the query that makes Birds of prey in English makes it in French, Turkish and Basque at no extra cost. The labels are CC0.

How far that carries, estimated from Wikidata's shape (the container cannot reach Wikidata to measure; phase 1 measures it for the twelve themes in three languages):

- **Closed sets and famous things** (the elements, the constellations, the planets, countries, capitals, the Greek gods, instruments, sports): labels in 100 or more languages for nearly every item. Every tier gets these.
- **Common living things and foods** (dog breeds, trees, fruit, cheeses): good in about 20 large European languages and in Arabic, Persian, Russian and Turkish; thinner below that.
- **Long tails** (birds of prey, minerals, dinosaurs, bones, medicines): tier 1 languages hold most; tier 3 languages often hold under a third.

Where a label is missing or poor, and what the build does:

1. **Missing.** The item is left out of that language's list. A list ships in a language only when at least 100 entries remain, or at least 70 percent of a closed set.
2. **A scientific name standing in for a common name.** Many taxa carry the Latin name as their label in every language. A label equal to the taxon name is dropped from the common-name list.
3. **English copied in.** A label identical to the English label, in a language that would not borrow it, is flagged for the reader, not dropped by rule (German really does say *Jaguar*).
4. **Wrong case.** Labels follow Wikidata's own rule: lower case except where the language capitalizes. German labels capitalize nouns (*Adler*); the list keeps them (question 11).
5. **Several words for one item.** The label is used, not the aliases; an alias becomes the entry only where the reader says the label is not the common word.
6. **A language's lexemes.** Wikidata's lexicographical data (also CC0) supplies dictionary forms and inflections, and is the modern-spelling check of section 5.5.

### 5.5 Sources and licenses, language by language

**Frequency lists today.** 51 lists are CC BY 2.0 FR: 3 English and 48 in other languages (42 shown, the 6 held back included). CC BY asks only for credit, which the site already gives on each list's page, on `/wordlists/`, on the results card, on `/license/`, in `/humans.txt` and in THIRD-PARTY-NOTICES.md. 19 more are CC BY-SA (wordfreq 13, FrequencyWords 6).

**Can they become CC0?** Three routes, each measured in phase 4 before anything is replaced:

1. **Tatoeba's CC0 part.** Tatoeba's download page says "A part of our sentences are also available under CC0 1.0." A list counted from that part alone would be CC0, if the part is large enough in a language to pass the bar's stability tests. Expect it to pass in a few of the largest languages at most.
2. **The language's own public-domain books**, counted by the project (CC0, the project's own work). Deep shelves exist in French (about 3,600 books on Project Gutenberg), German (about 2,100), Dutch (about 970), Spanish (about 800), Portuguese (about 630), Finnish, Italian, Swedish, Hungarian, Latin and Esperanto, and in Wikisource (French about 700,000 text units, German 650,000, Polish 1.3 million, Russian 620,000; `plans/languages.md`, section 9.1). The library holds none of them today: its 1,566 books are in English. Such a count gives a list "from books", rich in the words of 1850 to 1930 and poor in *ordinateur*; it stands beside the everyday list, not in its place.
3. **Old spelling.** Books of that age carry spellings since reformed: German *daß* (now *dass*), Portuguese before the reforms of 1911, 1943 and 1990, Russian before 1918 (*ѣ*, *і*), Dutch *mensch*. A word from a book is kept only when Wikidata's lexemes or a dictionary under MIT, BSD or MPL terms knows it in its modern form. A dictionary under GPL or LGPL is never used, not even as a filter.

**My recommendation:** keep the Tatoeba lists, whose only cost is a credit the site already gives; replace one only where a CC0 count passes the same bar; add the lists from books beside them. The 19 ShareAlike lists stay until a CC0 or CC BY source passes the bar for the same language.

| Language group | Everyday frequency | From books (CC0) | Themes (CC0) | Spelling and accents |
|---|---|---|---|---|
| French, German, Spanish, Portuguese, Italian, Dutch | Tatoeba (CC BY), as today; test the CC0 part | Gutenberg and Wikisource, deep | Wikidata, strong | the project's own, from its lists |
| Polish, Russian, Ukrainian | Tatoeba (CC BY) | Wikisource, deep; old Russian spelling dropped | Wikidata, strong | the project's own |
| Turkish, Indonesian, Malay, Vietnamese | Tatoeba or wordfreq | thin | Wikidata, good for closed sets | the project's own |
| Arabic, Persian, Urdu, Hebrew | wordfreq (CC BY-SA) today | Wikisource, to be counted | Wikidata, good for closed sets | the project's own |
| Finnish, Hungarian, Estonian, Basque | Tatoeba, wordfreq or FrequencyWords | Finnish and Hungarian on Gutenberg | Wikidata | the project's own; lemmas from lexemes (section 5.6) |
| Tier 3 | none passes today; Wikidata lexemes and Tatoeba's CC0 part to be measured | thin | Wikidata, closed sets | the project's own |

### 5.6 Quality in other languages

Every step of section 7 applies, with these rules for each script and language, written into the build as named steps and checked by `check-word-lists`.

**Normalization.**
- NFC everywhere, as today.
- **Apostrophes:** French and Italian elision (*l'arbre*, *dell'acqua*) is split at the apostrophe in frequency counts, and kept whole where it is part of the word (*aujourd'hui*). Ukrainian's apostrophe is one character in every list (U+02BC, the one its keyboard sends, typed as the straight key by the plain-key rule). Catalan's *l·l* keeps its middle dot (U+00B7).
- **Hyphens:** kept inside a word (*porte-monnaie*, *Baden-Württemberg*), never as a line break.
- **Letters that look alike:** Romanian *ș* and *ț* with the comma below, never the cedilla forms; Turkish and Azerbaijani dotted and dotless *i* folded by their own case rules (`engine/case-fold.js`); Azerbaijani *ə*.
- **Two scripts for one language:** Serbian is written in Cyrillic and in Latin. One source, and a Latin list made from the Cyrillic by the standard one-to-one table (question 14).
- **Capitals:** lower case except where the language capitalizes (German nouns in themed lists).

**Right to left.**
- Arabic: no vowel marks (*harakat*), no *tatweel*; the forms of *alef* and *hamza* kept as written, since they are spelling.
- Persian: the zero-width non-joiner kept, since it is spelling (*می‌روم*); its key is on the Persian layout. Today's lists leave it out (`plans/languages.md`, section 4.2); the rebuilt ones keep it.
- Hebrew: no *niqqud*.
- No direction marks or other control characters in any list.

**Scripts with no spaces** (Chinese, Japanese, Thai). A frequency list needs the text cut into words first, by a segmenter under a permissive license, and the result is a list of words a person types through an input method. These lists wait for tier 4. Built early, they stay held.

**Languages that build words from many parts** (Finnish, Hungarian, Turkish, Estonian, Basque). One word has dozens of forms, so a list of the commonest forms covers less of real text than in English, and its 1,000 words hold several forms of the same few. Each of these languages gets two kinds of list: forms, as they appear in text (today's lists), and dictionary forms (lemmas), from Wikidata's lexemes (question 15).

**The word filter in other languages.** Each list passes the filter for its language (`engine/wordfilter-langs.js`) and the English one, since labels and loans carry English words. The language filters are short (7 to 66 words), so each tier 1 language's filter is read and grown by a reader of that language before its themed lists ship. A Wikidata label that names a people, a faith or a place in a slur's form is caught by the hold list (section 7) as in English.

**A language nobody on the project reads.** Four checks, in order:

1. **The machine.** The alphabet of `languages.js`, one script, NFC, the modern-spelling check against lexemes, the label rules of section 5.4, and a check that the words of the list are the words the same items carry in the neighboring language (a Catalan list should not be Spanish).
2. **A first read by a language model,** which marks doubtful entries with a reason. It never signs a list off.
3. **A reader of the language,** who reads the whole list (or the first 500 and a random 500) and signs off. Readers are never named in the repository or on the site (`plans/languages.md`, section 2).
4. **Until a reader signs off, a themed list is held**, as a list that misses the bar is held today: built, tested, and not shown (question 12). A frequency list follows the existing bar of `notes/wordlist-sources.md`.

### 5.7 Finding lists in your language

Drawn on the board at 390 and 1440 px, light and dark.

- **A language choice that stays put.** `/wordlists/` gets a Language pop-up beside its title, showing the language's own name (*Français*), so the line of controls below stays a search, Filter and Sort that fit 390 px. It starts on the language of the person's test, and stays where they leave it, in their profile with their other settings. The picker sheet in the test shows the same choice.
- **Only that language's lists.** With *Français* chosen, Your lists, Surprise me and the families show French lists only. English stays one choice away. A family with no French list does not show.
- **The families in the language's own words** where the site has them: each family is a Wikidata item too (*bird of prey*, *chemical element*), and its CC0 label names the family in the language (*Rapaces*, *Éléments chimiques*), with the English name on the family's page. Where the label is missing or the reader has not passed it, the English name stands. Every other word on the screen stays English.
- **One page for a theme in every language.** Birds of prey has one page, with the language as a choice on it; its words come from that language's file. This keeps the page count down (section 8) and lets a learner see *aigle* beside *eagle*.
- **Search across scripts.** The search matches a list's English name, its name in the language, and its words, and forgives what a person may not type: accents (*eleve* finds *élève*), case, Arabic vowel marks and *alef* forms, and Cyrillic and Greek typed in Latin letters by a standard table (*orel* finds *орёл*).
- **Right to left.** A list in Arabic, Hebrew, Persian or Urdu sets its direction on its words, as the lists do today (`dir="rtl"`); the controls around them stay left to right with the English interface.

## 6. Choosing among hundreds of lists

The owner calls it the tyranny of choice. Done well, a person who wants English 1k never sees the other 600, and a person who wants birds of prey finds them in two presses or one search. Every screen below meets the quiet standard: one line of controls, rows that fit one line at 390 px, no chips, no text cut off, 44 px targets, at most two levels.

The design board, light and dark at 390 and 1440 px: https://claude.ai/artifact/JttC1q7B8U8pznYjt6dMt8

### On `/wordlists/`

- **One line of controls,** as today: a search field, a Filter pop-up (family, size, source, license) and a Sort pop-up. The language choice sits beside the page's title as a pop-up of its own, stays put, and shows only that language's lists (section 5.7).
- **Your lists first:** favorites, then the five used most recently, in one short group. Empty for a new visitor, so it does not show.
- **Then the families** (section 4), each a row with its name and count, folded as the groups are today. A family opens its own page, `/wordlists/<family>/`: the second and last level.
- **"Surprise me"** in the title's menu: it picks a shown list at random, within the filter if one is set, and opens its page.
- **Search** reads one index of every list (name, family, tags, summary, and its first fifty words), so "eagle" finds Birds of prey and "Pickwick" finds Names from Dickens. Results are one flat list of rows.

### A list's own page

Its name, its size, where its words come from (and the license if it is not CC0), a sample of the first twelve words, the whole list below, and three buttons: Practice, Add to favorites (Lucide star, with the words beside it) and Share (the page's own address, which opens the test on that list). A row on a family page never shows a sample: twelve words would wrap a row to two lines, and a cut sample breaks the rule that text is never cut off. On a computer at 1440 px, the family page shows the sample of the focused row in a pane to the right, as Settings shows a group.

### In the typing test

The native select gives way to one sheet, opened from Options, then Word list. At the top, the language choice and a search field. Below them, Your lists in that language. Then every family as a headed section, with a Jump pop-up to go straight to one. One level: choosing a list closes the sheet and starts a test. On a phone it is the bottom sheet the site already uses; on a computer it drops down from Options, as the panel does today.

### Lessons, games and races

- **Lessons** keep their own words by default. A lesson's options may add "Words from" any list; the lesson keeps only the words that use the keys learned so far (birds on the home row: *kea*, *lark* when the right keys are in).
- **Games** take any list of at least 200 single words between 3 and 12 letters, from the same sheet.
- **Races** may run on any list. **Ranked boards** stay on their frozen lists, so the boards stay fair. A list of the week, chosen from the catalog, gives an open race and a board of its own each week. This is a question for the owner (section 11).

### Measured before it ships

`npm run calm` keeps a ceiling for `/wordlists/`, each family page and the practice page; the new pages get ceilings at their first build, and the practice page's ceiling may not rise. `check-no-cut` holds the longest list names (*Planets, dwarf planets and named moons*) at 360 px. Each run of text in a control is measured at 390 and 1280 px.

## 7. Quality: how a list is built and reviewed

Other languages add their own rules for scripts, accents and readers: section 5.6.

### The pipeline

One script per source, written fresh, in `scripts/wordlists/`:

1. **Fetch** (`fetch-wikidata.mjs`, `fetch-wiktionary.mjs`, and readers for the library and the dictionaries). Each list's query is a file of its own (`scripts/wordlists/queries/<id>.rq`), so what was asked is on record. Requests go a few seconds apart, with a User-Agent naming the site and its contact page, and no email address.
2. **Snapshot.** The raw answer is saved as `scripts/wordlists/snapshots/<id>.json` with the date, the query, and a SHA-256 of the bytes. Wikidata's answers change daily and cannot be asked for "as of a date", so the snapshot is the source of record. A list is rebuilt from its snapshot, never from the live service, unless someone means to refresh it.
3. **Build** (`build-wordlists.mjs`), the same steps for every list, each one a named function:
   1. Normalize to NFC; collapse spaces; straight apostrophes where the language uses them.
   2. Case: lowercase unless the list is about names (`properNouns: true`), when each entry keeps its own capitals.
   3. Drop entries with digits, brackets, slashes or characters outside the language's alphabet (`languages.js`), unless the list is a code or symbol list.
   4. Length: 2 to 24 letters a word; at most 4 words an entry; at most 40 characters an entry.
   5. Dictionary check for common-word lists: ENABLE and SCOWL for English, the language's Hunspell dictionary where its license allows. Themed and name lists skip it.
   6. **The word filter on every word of every entry** (`engine/wordfilter.js`), and the hold list (below).
   7. Deduplicate after case-folding and NFC, keeping the first in order.
   8. Order (section 3, "How a themed list is ordered").
   9. Size: trim to the list's maximum; fail if under its minimum.
   10. Write the list file, with its license inside when it is not CC0, and a line for the catalog.
4. **Report.** The build writes `notes/data/wordlist-report.json`: for each list, its input count, what each step removed and why, and its hash. A review reads the report, not the code.

### The hold list

The word filter catches words. It does not catch a common name that contains a slur, an ethnic group's name in a list where it reads as a joke, or a pest called by a people's name. `scripts/lib/wordlist-hold.json` holds entries a person has struck, with the reason, by list. Wikidata labels for taxa, breeds, peoples and places get a wider look: every label is checked against the filter word by word, and every label that the dictionary does not know is read.

### Sizes

- **Minimum:** 100 entries, so a 25-word test repeats rarely. A closed set may be smaller if it has at least 40 (the 88 constellations, the 66 books of the Bible); a set under 40 joins a larger list (the 8 planets join the moons).
- **Maximum:** 5,000 for a themed list, so its head stays on the theme; 50,000 for a frequency list; English, every word stays the one exception.
- **Multi-word entries** are allowed in name and theme lists (*bald eagle*, *Saint Lucia*), as in Countries and Latin phrases today.

### Review before a list ships

1. The build's report is read: what was dropped, and why.
2. A person reads the whole list when it holds 2,000 entries or fewer, and the first 500 and a random 500 of a larger one. Every strike goes to the hold list with a reason.
3. Three checks of fact on a closed set: the count matches the set (118 elements), a known member is present, and a known non-member is absent.
4. The summary is written in the site's voice and its numbers are read from the file.
5. The gates in section 9 pass.
6. For a list in another language, a reader of that language signs off; their name is never written in the repository.

## 8. Data and files

- **One file a list,** as today: `src/data/words/<id>.json`. A test fetches only the list it uses; the service worker keeps the lists a person has used, so they work offline; a changed list changes its address with the import versioner, as other data does.
- **The catalog** becomes data instead of code: `src/data/wordlists/catalog.json`, one entry a list (id, name, family, tags, language, script, direction, source, license, snapshot date and hash, order, `properNouns`, minimum, maximum, summary). `lib/wordlist-registry.js` reads it, and the special cases written in code today move into it.
- **The search index** is one file for each language, `/data/wordlists-index/<lang>.json`: each list's id, its names, family, tags, count, the first fifty words and its source. English's 440 lists at about 600 bytes is about 260 KB, about 45 KB compressed; a tier 1 language's about 40 KB compressed. One index for all 2,180 lists would be about 1.3 MB, too much to fetch for one search. A search fetches the chosen language's index, and English's when it finds nothing there.
- **Files, counted.** Bands are views of a frequency file and cost no file. Themed lists in other languages share their theme's page (section 5.7), so they add a JSON file each and no page.

| | JSON files | Pages (each with its Markdown copy) | Files |
|---|---|---|---|
| English | about 400 | about 440 list pages and 15 family pages | about 1,310 |
| Tier 1 | about 540 (about 54 a language) | about 100 (frequency, books, spelling and authors) and 10 language pages | about 760 |
| Tier 2 | about 850 (about 25 a language) | about 170 and 34 language pages | about 1,260 |
| Tier 3 | about 200 | about 40 and 20 language pages | about 320 |
| Tier 4 | held: built and kept in the repository, not published | none | 0 |
| **All** | **about 1,990** | **about 830 pages** | **about 3,650, against about 330 today** |

- **The file limit.** The free plan allows 20,000 files and `check-markdown`, F, fails a build of more than 18,500. The site will be near 10,500 once the reading data moves to the bucket at data.guerillatype.com, so the lists bring it to about 13,800. A page for every themed list in every language would add about 2,600 more and leave the site near 16,400, too close to the ceiling; that is why a theme has one page. If the count ever presses, the lists of a language and a family are bundled into one JSON before anything else moves.
- **Bytes.** Measured today: a 1k list is about 12 KB, a 5k list 50 to 80 KB (German 51 KB, Russian 81 KB, since Cyrillic takes two bytes a letter), so a 10k is about 150 KB and a 20k about 300 to 450 KB. A themed list is about 8 KB. English comes to about 13 MB; tier 1 about 9 MB (about 0.6 MB of frequency lists and 0.3 MB of themes a language); tier 2 about 12 MB; tier 3 about 2 MB. All the lists together: about 40 MB, against 3.7 MB today. No list file but English, every word passes 1 MB.
- **Pages, not the bucket.** The word lists stay with the site rather than move to data.guerillatype.com: a test reads one before its first word, the service worker keeps it offline on the site's own address, and a second address adds a request, CORS and an offline case. At about 40 MB and about 3,650 files, they fit. If the file count ever forces a move, the held and rarely used lists go to the bucket first; English and the frequency lists stay.
- **Build time.** Lists are built by the scripts above and committed, as today, never in the Eleventy build. The build reads JSON only: the registry reads about 2,000 small files (about a second), and the about 830 list and language pages add about 30 to 60 seconds to a build that takes about 7 minutes. A list page over 5,000 words shows its first 5,000 and offers the whole list as a download, so no page grows past a few hundred KB.

## 9. Gates

New or extended checks, each node-only unless it says so.

| Gate | What it holds |
|---|---|
| `check-word-lists` (extended) | Every catalog entry has its file, a source, a license on the allowed list, a snapshot whose hash matches, a count within its minimum and maximum, no duplicates after case-folding, nothing in NFD, one script, and no capital letters unless `properNouns` is set. Every ShareAlike list carries its license in its file |
| `check-wordlist-build` (new) | Rebuilds every list from its snapshot and compares the bytes. A list that cannot be rebuilt fails |
| `check-wordlist-provenance` (new) | Each list names its inputs, the ordering included. A list marked CC0 with a CC BY or CC BY-SA input fails. No CC BY-SA list feeds a lesson, a game pool or another list |
| `check-licenses` (extended, from `task/os2`) | Section C covers the new snapshots folder: a ShareAlike snapshot sits in `by-sa/` beside its license text |
| `check-word-filter` (as today) | No list holds a filtered word; now also checks every word inside a multi-word entry, and the hold list |
| `check-wordlist-catalog` (new) | Every shown list has a family, tags from a fixed vocabulary, a summary that `voice` passes, a page, a row in the search index, a place in the sitemaps, and its credit wherever its license asks (the list's page, Sources and credits, `/license/`, `/humans.txt`, THIRD-PARTY-NOTICES.md) |
| `check-wordlist-facts` (new) | Each closed set has its count and one known member and non-member pinned (118 elements with "oxygen", without "kryptonite") |
| `check-wordlists-ui` (new, browser) | Search finds a list by a word inside it; a filter and a sort keep every row on one line at 390 px; Surprise me opens a shown list; a share address opens the test on that list; the picker sheet chooses a list in one level; favorites and recent survive a reload; the language choice stays put across pages and reloads; search finds *élève* from "eleve" and *орёл* from "orel"; an Arabic list's words run right to left inside left-to-right controls |
| `check-wordlist-langs` (new) | The rules of section 5.6 for each language: NFC; no cedilla *ș* or *ț* in Romanian; one apostrophe in Ukrainian; no vowel marks in Arabic or Hebrew lists; the non-joiner where Persian spells with it; no direction marks; one script a list; a Serbian Latin list equal to its Cyrillic list through the table; no label equal to a taxon's Latin name in a common-name list; and a reader's sign-off on record for every shown themed list in another language (`scripts/wordlists/reviews.json`: the list, the date and the hash read, never the reader's name) |
| `calm`, `no-cut`, `voice`, `public-clean`, `anchors` (as today) | New pages and controls stay under their ceilings; no name is cut; the words keep the voice; no other product, person or business is named |

## 10. Phases

Sizes: small is one session, medium two or three, large a week of sessions. Other languages run through every phase, not at the end.

1. **The pipeline, twelve themes, three languages (medium).** The scripts, the snapshot folder, the catalog file, `check-wordlist-build`, `-provenance`, `-facts` and `-langs`, and the reviews record. Twelve CC0 themes from Wikidata, each easy to check: the chemical elements (118), element symbols (118), the constellations (88), the planets, dwarf planets and named moons, the bones of the body, dinosaurs, birds of prey, dog breeds, trees, musical instruments, programming languages, the gods of Greece and Rome. Built in **English, Spanish and German**: Spanish proves accents and the reader's sign-off, German proves capital nouns and long words. A report, not lists, measures the same twelve themes' label coverage in all 44 languages, so section 5.4's estimates become numbers.
2. **Choosing, and two more languages (large).** The language choice, the families, the family pages, one page a theme with its languages, the search index for each language, favorites, recent lists, Surprise me, share, and the test's picker sheet. Before the count passes 150, because the native select fails first. The twelve themes in **French and Arabic**, which proves a right-to-left list in the picker and on its page.
3. **The sciences and living things (large).** About 100 lists in English, with scientific names, and the same themes in the ten tier 1 languages as their readers sign off. The nine Webster field lists fold into their families.
4. **Frequency in other languages (large).** The bands as views for every language; a 10k and a 20k for tier 1, a 10k for tier 2 where a source passes; the lists rebuilt to section 5.6's rules (the Persian non-joiner kept); dictionary forms for Finnish, Hungarian, Turkish and Estonian; and the measurements of section 5.5: Tatoeba's CC0 part, and counts from French and German public-domain books, which the build reads from a dated download and does not add to the library.
5. **Letters and keys (medium).** The lists built in the browser for every language and layout, and the letter pairs a person misses, read from Stats.
6. **Authors and eras (medium).** About 30 English lists from the library; the King James Bible imported first, if the owner agrees; then authors of French and German from the counts of phase 4.
7. **Bands, spelling and usage (medium).** English 100 to 25k, the bands without their head, the book-counted English lists, spelling by grade, homophones, roots; accent and capital drills for tier 1.
8. **Technology and code (medium).** The 40 new code lists and the computing words.
9. **Places, history, the arts, sports, food, law and myth (large).** About 120 English lists, the same themes in tier 1, and the closed sets in tier 2.
10. **Tier 2 themes and tier 3 languages (large, in steps).** About 20 themes for each tier 2 language; the four held-back languages and sixteen new ones, each when a source passes the bar and a reader signs off.
11. **Tier 4 (held).** Lists built for Hindi, Chinese, Japanese, Korean, Thai and the rest, held until the languages plan's engine work types them.
12. **Wiktionary, where nothing else serves (small, ongoing).** Only for lists no CC0 or public-domain source can make.

Each phase ships as releases of its own, with a What's new entry and a CHANGELOG line, and runs only the gates its files touch.

## 11. Questions for the owner

1. **Should Wiktionary and Wikipedia be a last resort?** I recommend yes. Wikidata, the library and the public-domain dictionaries can make nearly every list in sections 4 and 5, and what they make stays CC0 like the rest of the project, with no credit to keep. A ShareAlike list must carry its license everywhere it goes and can feed nothing else.
2. **Should themed lists be ordered by the library's own count and Wikidata's sitelinks, not wordfreq?** I recommend yes, for the same reason: ordering by wordfreq would make every themed list CC BY-SA.
3. **Should scientific names have lists of their own?** I recommend yes. They are a hard and distinctive drill (capitals, two words, rare letter runs), and students of biology ask for them.
4. **Should the word lists stay on the site's own address when the reading data moves to data.guerillatype.com?** I recommend yes. All about 2,180 lists come to about 40 MB and about 3,650 files, which leaves the site near 13,800 of its 18,500 ceiling; every test needs one list first, and the service worker already keeps them offline there.
5. **Should the typing test's native select become one searchable sheet?** I recommend yes, in phase 2, before the count passes 150. A select of hundreds of options is slow to scan on a computer and very long on a phone.
6. **May themed lists be raced, and should there be a list of the week?** I recommend open races on any list, a weekly list with its own board, and ranked boards left on their frozen lists, so a rank always means the same test.
7. **Should each author have a list of their invented names?** I recommend yes, as a separate list, so the author's words stay free of names and the names, which people love to type, have a home.
8. **Should the King James Bible join the library?** I recommend yes. It is public domain in the United States, it is among the most quoted books in English, and its word list and the books of the Bible are two of the strongest lists in the catalog. In the United Kingdom the Crown still claims rights in it, which `LICENSES.md` already warns of for texts in general.
9. **Should this container be allowed to reach `query.wikidata.org` and `dumps.wikimedia.org`?** I recommend yes, for phase 1, or the snapshots can be fetched on the owner's own machine and committed. Neither is reachable here today, which is why the Wikidata sizes in this plan are estimates.
10. **Should a list be allowed under 100 entries when its set is closed?** I recommend 40 as the floor for a closed set, so the 88 constellations and the 66 books of the Bible can stand alone, and smaller sets join a larger list.
11. **Should German themed lists keep the capital letters of nouns** (*Adler*, *Eiche*)? I recommend yes. It is how German is spelled, and the site's lists of names already keep their capitals. The German frequency lists stay lowercase, as today, so a person who wants no capitals still has them.
12. **Should a themed list in another language wait for a reader's sign-off before it shows?** (The owner chose otherwise on December 21: it ships when the automatic checks pass, with a Report a word link; see the decisions above.) I recommended yes. A machine and a language model can find most faults, but a wrong word in a language nobody on the project reads would sit there unseen. Built lists wait, held, as lists that miss the bar wait today.
13. **Should the 48 Tatoeba lists in other languages stay?** I recommend yes. CC BY asks only for credit, which the site already gives. Replace one only where a CC0 count passes the same bar, and add the lists counted from books beside them rather than in their place, since old books lack everyday modern words.
14. **Should Serbian have a list in Latin letters too?** I recommend yes, made from the Cyrillic list by the standard one-to-one table, so the two never disagree. Many Serbian typists use the Latin layout.
15. **Should Finnish, Hungarian, Turkish and Estonian get lists of dictionary forms beside their lists of forms as written?** I recommend yes. Their frequency lists hold many forms of a few words; a list of dictionary forms, from Wikidata's lexemes, gives a learner the words themselves.
16. **Should a theme have one page for all its languages,** with the language as a choice on it? I recommend yes. A page for each theme in each language would add about 2,600 files and bring the site near its file ceiling, and one page lets a learner see *aigle* beside *eagle*.
