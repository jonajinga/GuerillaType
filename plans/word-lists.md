# Word lists: many more, each one sound

Written December 21, 2026, from the code on main at `c7c54faf` (release 584). The owner asked, on December 21: "I think we can be extremely competitive when it comes to our word lists especially since we can use wikidictionary and wikipedia and all of our public domain texts and what not. I want a plan that identifies how we can greatly expand upon our word lists and create unique ones like themes, by branch of science, animals, technology, etc. etc. Make it all world class and best in class. Remember we offer the tyranny of choice here!"

This is a plan, not a build. Nothing in `src/` changed. The design board for section 5 is a private page: https://claude.ai/artifact/JttC1q7B8U8pznYjt6dMt8 (light and dark, 390 and 1440 px).

Other plans still hold where this one is silent: the source bar is `notes/wordlist-sources.md`, words belong to the [copy plan](copy.md), every page meets [the quiet redesign](quiet.md), typing in other languages follows the [languages plan](languages.md), and the lessons follow the [lessons plan](lessons.md).

## 1. The short version

- **Today** the site offers 108 word lists (114 registered, 6 held back): 18 English, 61 in 45 other languages, 20 of code and 9 drills and collections. They hold about 309,000 words in 3.7 MB, in 115 files. Every one has a recorded source that passes the bar of November 2, 2026.
- **The plan** adds about 330 lists in its first eight phases, to about 440, and to about 640 once the themed lists reach other languages. Most new lists are themed: the sciences by branch, living things by group, the sky, the earth, technology, places, history, the arts, sports, food, law, myth, and the words of the site's own authors.
- **The best source for themes is Wikidata**, which is CC0. A list made from it stays CC0, like the rest of the site's own work. Wiktionary and Wikipedia are CC BY-SA 4.0; they are used only where nothing public domain or CC0 will do, and a list made from them carries its license in its own file, as English 20k does today.
- **What only this project holds** gives it lists no one can copy: the 1,566 books of its library (158 million words, all public domain) ranked by its own count; the layouts it knows, so a "left hand only" list is right on Dvorak as on QWERTY; and a person's own history, for the letter pairs they miss.
- **Every list is built by a script from a dated, hashed snapshot**, passes the word filter, is read by a person before it ships, and is held by gates that fail the build when a list loses its license, its credit, its size or its order.
- **Choice without clutter.** One search finds any list by name, theme or word. Families fold. Favorites and recent lists sit at the top. "Surprise me" picks one. In the typing test the native select gives way to one searchable sheet.
- **The first release proves the pipeline** with twelve themed lists from Wikidata, all CC0 and all closed or well bounded sets: the chemical elements, the constellations, the bones of the body, and nine more (section 9).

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
- Nothing CC0 is made from it: no other list, no ordering, no lesson, no game word pool. The provenance check in section 8 holds this.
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

Source: Wikidata, with taxa that have an English label; common names from labels, scientific names from the taxon name. A common name that holds a slur, as some older plant and fish names do, is dropped (section 6).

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

The measurement shows why cleaning is not optional. Raw, the distinctive words held fragments ("d", "o", "th", "en"), dialect spellings ("dat", "warn"), stage directions ("enter") and one racial slur in Twain's list. Each is caught by the steps in section 6: the ENABLE check, the word filter, and a person reading the list.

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

### 4.15 Other languages (target 60 frequency lists, and themed lists in ten languages)

- **Frequency:** a 10k for each of the 17 languages with a 5k today, and a 5k for the 28 with only a 1k, where a source passes the bar. Wikidata lexemes may bring back some of the six held back (Swahili and Belarusian first), if their counts are large enough.
- **Themed lists in other languages:** the strongest twenty English themes (the elements, animals, birds, trees, countries, instruments, foods, and so on) for the first ten languages of the languages plan (Spanish, Portuguese, French, German, Italian, Polish, Dutch, Turkish, Russian, Indonesian), from Wikidata's labels in each. About 200 lists. A themed list in a language ships only after a reader of that language has gone through it.
- **New languages** follow the languages plan, not this one.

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
| Other languages, frequency | 61 | about 120 |
| Other languages, themed | 0 | about 200 |
| **All** | **108** | **about 440 without the themed lists in other languages; about 640 with them** |

## 5. Choosing among hundreds of lists

The owner calls it the tyranny of choice. Done well, a person who wants English 1k never sees the other 600, and a person who wants birds of prey finds them in two presses or one search. Every screen below meets the quiet standard: one line of controls, rows that fit one line at 390 px, no chips, no text cut off, 44 px targets, at most two levels.

The design board, light and dark at 390 and 1440 px: https://claude.ai/artifact/JttC1q7B8U8pznYjt6dMt8

### On `/wordlists/`

- **One line of controls,** as today: a search field, a Filter pop-up (language, family, size, source, license) and a Sort pop-up.
- **Your lists first:** favorites, then the five used most recently, in one short group. Empty for a new visitor, so it does not show.
- **Then the families** (section 4), each a row with its name and count, folded as the groups are today. A family opens its own page, `/wordlists/<family>/`: the second and last level.
- **"Surprise me"** in the title's menu: it picks a shown list at random, within the filter if one is set, and opens its page.
- **Search** reads one index of every list (name, family, tags, summary, and its first fifty words), so "eagle" finds Birds of prey and "Pickwick" finds Names from Dickens. Results are one flat list of rows.

### A list's own page

Its name, its size, where its words come from (and the license if it is not CC0), a sample of the first twelve words, the whole list below, and three buttons: Practice, Add to favorites (Lucide star, with the words beside it) and Share (the page's own address, which opens the test on that list). A row on a family page never shows a sample: twelve words would wrap a row to two lines, and a cut sample breaks the rule that text is never cut off. On a computer at 1440 px, the family page shows the sample of the focused row in a pane to the right, as Settings shows a group.

### In the typing test

The native select gives way to one sheet, opened from Options, then Word list. At the top, a search field. Below it, Your lists. Then every family as a headed section, with a Jump pop-up to go straight to one. One level: choosing a list closes the sheet and starts a test. On a phone it is the bottom sheet the site already uses; on a computer it drops down from Options, as the panel does today.

### Lessons, games and races

- **Lessons** keep their own words by default. A lesson's options may add "Words from" any list; the lesson keeps only the words that use the keys learned so far (birds on the home row: *kea*, *lark* when the right keys are in).
- **Games** take any list of at least 200 single words between 3 and 12 letters, from the same sheet.
- **Races** may run on any list. **Ranked boards** stay on their frozen lists, so the boards stay fair. A list of the week, chosen from the catalog, gives an open race and a board of its own each week. This is a question for the owner (section 10).

### Measured before it ships

`npm run calm` keeps a ceiling for `/wordlists/`, each family page and the practice page; the new pages get ceilings at their first build, and the practice page's ceiling may not rise. `check-no-cut` holds the longest list names (*Planets, dwarf planets and named moons*) at 360 px. Each run of text in a control is measured at 390 and 1280 px.

## 6. Quality: how a list is built and reviewed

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
5. The gates in section 8 pass.
6. For a list in another language, a reader of that language signs off; their name is never written in the repository.

## 7. Data and files

- **One file a list,** as today: `src/data/words/<id>.json`. A test fetches only the list it uses; the service worker keeps the lists a person has used, so they work offline; a changed list changes its address with the import versioner, as other data does.
- **The catalog** becomes data instead of code: `src/data/wordlists/catalog.json`, one entry a list (id, name, family, tags, language, script, direction, source, license, snapshot date and hash, order, `properNouns`, minimum, maximum, summary). `lib/wordlist-registry.js` reads it, and the special cases written in code today move into it.
- **The search index** is one file, `/data/wordlists-index.json`: each list's id, name, family, tags, count, the first fifty words and its source. About 640 lists at about 600 bytes is about 360 KB, about 60 KB compressed, fetched only when the search is used.
- **Sizes.** The new themed lists average about 800 entries, about 10 KB each. About 450 new files add about 6 to 10 MB; with today's 3.7 MB the folder stays under 15 MB. No list file but English, every word passes 1 MB.
- **Files on Cloudflare Pages.** The free plan allows 20,000 files and `check-markdown`, F, fails a build of more than 18,500; the site will be near 10,500 once the reading data moves to the bucket at data.guerillatype.com. Each new list adds three files (its JSON, its page and the page's Markdown copy), and each family page two: about 1,900 files for 600 lists, which leaves the site near 12,400. If the count ever presses, lists are bundled by family (one JSON a family) before anything else moves.
- **Pages, not the bucket.** The word lists should stay with the site rather than move to data.guerillatype.com: they are small, every test reads one before its first word, the service worker caches them on the site's own address, and a second address adds a request, CORS and an offline case for no saving. The bucket is right for the books, the encyclopedia and the dictionary.
- **Build time.** Lists are built by the scripts above and committed, as today, never in the Eleventy build. The build reads JSON only: the registry reads about 600 small files (well under a second), and the 600 list pages add about 20 to 40 seconds to a build that takes about 7 minutes. A list page over 5,000 words shows its first 5,000 and offers the whole list as a download, so no page grows past a few hundred KB.

## 8. Gates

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
| `check-wordlists-ui` (new, browser) | Search finds a list by a word inside it; a filter and a sort keep every row on one line at 390 px; Surprise me opens a shown list; a share address opens the test on that list; the picker sheet chooses a list in one level; favorites and recent survive a reload |
| `calm`, `no-cut`, `voice`, `public-clean`, `anchors` (as today) | New pages and controls stay under their ceilings; no name is cut; the words keep the voice; no other product, person or business is named |

## 9. Phases

Sizes: small is one session, medium two or three, large a week of sessions.

1. **The pipeline and twelve lists (medium).** The scripts, the snapshot folder, the catalog file, `check-wordlist-build`, `-provenance` and `-facts`. Twelve lists from Wikidata, each CC0 and each easy to check: the chemical elements (118), element symbols (118), the constellations (88), the planets, dwarf planets and named moons, the bones of the body, dinosaurs, birds of prey, dog breeds, trees, musical instruments, programming languages, the gods of Greece and Rome. They join the existing groups on `/wordlists/` for now.
2. **Choosing (large).** The families, the family pages, the search index, favorites, recent lists, Surprise me, share, and the test's picker sheet. Before the count passes 150, because the native select fails first.
3. **The sciences and living things (large).** About 100 lists, with scientific names. The nine Webster field lists fold into their families.
4. **Letters and keys (medium).** The lists built in the browser for each layout, and the letter pairs a person misses, read from Stats.
5. **Authors and eras (medium).** About 30 lists from the library; the King James Bible imported first, if the owner agrees.
6. **Bands, spelling and usage (medium).** English 100 to 25k, the bands without their head, the book-counted English lists, spelling by grade, homophones, accents, roots.
7. **Technology and code (medium).** The 40 new code lists and the computing words.
8. **Places, history, the arts, sports, food, law and myth (large).** About 120 lists.
9. **Other languages (large, in steps).** The 10k and 5k frequency lists, then the themed lists in ten languages, each after a reader of the language.
10. **Wiktionary, where nothing else serves (small, ongoing).** Only for lists no CC0 or public-domain source can make.

Each phase ships as releases of its own, with a What's new entry and a CHANGELOG line, and runs only the gates its files touch.

## 10. Questions for the owner

1. **Should Wiktionary and Wikipedia be a last resort?** I recommend yes. Wikidata, the library and the public-domain dictionaries can make nearly every list in section 4, and what they make stays CC0 like the rest of the project, with no credit to keep. A ShareAlike list must carry its license everywhere it goes and can feed nothing else.
2. **Should themed lists be ordered by the library's own count and Wikidata's sitelinks, not wordfreq?** I recommend yes, for the same reason: ordering by wordfreq would make every themed list CC BY-SA.
3. **Should scientific names have lists of their own?** I recommend yes. They are a hard and distinctive drill (capitals, two words, rare letter runs), and students of biology ask for them.
4. **Should the word lists stay on the site's own address when the reading data moves to data.guerillatype.com?** I recommend yes. They are small, every test needs one first, and the service worker already keeps them offline there.
5. **Should the typing test's native select become one searchable sheet?** I recommend yes, in phase 2, before the count passes 150. A select of hundreds of options is slow to scan on a computer and very long on a phone.
6. **May themed lists be raced, and should there be a list of the week?** I recommend open races on any list, a weekly list with its own board, and ranked boards left on their frozen lists, so a rank always means the same test.
7. **Should each author have a list of their invented names?** I recommend yes, as a separate list, so the author's words stay free of names and the names, which people love to type, have a home.
8. **Should the King James Bible join the library?** I recommend yes. It is public domain in the United States, it is among the most quoted books in English, and its word list and the books of the Bible are two of the strongest lists in the catalog. In the United Kingdom the Crown still claims rights in it, which `LICENSES.md` already warns of for texts in general.
9. **Should this container be allowed to reach `query.wikidata.org` and `dumps.wikimedia.org`?** I recommend yes, for phase 1, or the snapshots can be fetched on the owner's own machine and committed. Neither is reachable here today, which is why the Wikidata sizes in this plan are estimates.
10. **Should a list be allowed under 100 entries when its set is closed?** I recommend 40 as the floor for a closed set, so the 88 constellations and the 66 books of the Bible can stand alone, and smaller sets join a larger list.
