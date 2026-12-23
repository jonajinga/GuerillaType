# Languages: the site in other languages, and typing in them

Written December 11, 2026, from the code on main at `0ad8e37b` (release 407). The owner asked, on December 11: "write a world class/best in class plan to get this project into multiple languages so I can serve a broader audience." The plan itself changed nothing in `src/`. On the same day the owner asked whether a browser's own translator would not do, then said: "ship item 1 but hold back on executing everything else." Item 1 is release 411 (section 6.0), and the interface track is recast in stages (section 10). Everything else in this plan waits for the owner's word. Every count below was made from the repository or from a build of it that day; where a figure comes from outside, its source is named in section 12.

Other plans still hold where this one is silent: words belong to the [copy plan](copy.md), the standard of every page to [the quiet redesign](quiet.md), the course to the [lessons plan](lessons.md) and [adaptive training](adaptive-training.md), the boards to the [leaderboards plan](leaderboards.md).

## 1. The short version

There are two separate jobs, and the site has done most of one of them already.

1. **Typing in another language.** A person can type words in 44 languages besides English today, on 70 keyboard layouts, right to left as well as left to right, with a word filter in each language and a daily board in 40 of them. What they cannot do is type anything but single words: every quote, book, story, lesson, poem and proverb on the site is English.
2. **The interface in another language.** Nothing is done. Every sentence the site says is English, written inline in 315 templates and 821 scripts, with no string table, and about three quarters of the 308 gates hold English words from the site. A Spanish speaker who arrives today can type Spanish words but cannot read the page that offers them, and a search engine has no Spanish page to show.

**What comes first.** The two jobs run side by side from the first week, because they share no files, but they reach visitors in this order:

- **Typing content first, for the first four languages.** It is the cheaper job, the engine needs no change for it, and every piece is a release a visitor can use the day it ships: Spanish quotes, a French course, German books.
- **The interface second, and in stages** (the owner, December 11, 2026). A browser's own translator already lets a visitor read most of the site, so the whole interface is not translated on trust. First the site is made safe for that translator (release 411, done). Then a handful of landing pages are translated for one language, to learn whether pages in a language bring visitors. Only then does the owner decide on the whole interface, which needs foundations that a visitor never sees (section 6) and upkeep that never ends.
- **A language's interface never opens before its typing kit is ready** (section 5, "The kit"). A translated front door that leads to an English library would be a broken promise, and the site's rule is that every sentence must be true.
- **Fewer words first** (the owner, December 23, 2026): "the less text we have for the ui/UX the better because it makes getting the site into other language ls that much easier/simpler." A survey of every page counts each different sentence of the interface once, by area, and cuts them before any string table is made.

**The first languages** (section 9): Spanish, Portuguese as written in Brazil, French and German. Then Italian, Polish, Dutch, Turkish, Russian and Indonesian. Then Arabic, Hebrew and Persian, once the layout can run right to left. Then the languages that need new engine work: Hindi, Korean, Japanese and Chinese, in that order.

**The standard this plan holds itself to.** Best in class here means five things a visitor can check:

1. No page is ever half translated. A page is in one language from its title to its last error message, or it is not offered in that language.
2. A translation is never stale. A changed English sentence reaches every language in the same commit, and a gate fails the build if it does not.
3. The site reads as if it were written in the language, by one person, in the site's voice. A glossary per language holds one word for one thing.
4. Typing is judged by the rules of the language: its alphabet, its keyboard, its accents, its direction, and its own way of counting speed.
5. Nobody is tracked to choose their language. No redirect by country, no cookie, no reading of the address a visitor comes from.

## 2. The rules that bind this plan

From CLAUDE.md, restated where they bite:

- **Free; accounts optional.** Every language and everything in it is open to everyone, signed in or not.
- **Nothing tracked.** The language is chosen by the visitor and kept in their own browser (section 6.6).
- **True in both builds.** Every translated sentence must be true with accounts on and off, as the English is. The catalogs carry the same accounts marks as the templates.
- **A sentence a gate pins changes in the same commit as the gate.** Extraction keeps this by proof, not by care (section 6.2).
- **The word filter** covers word lists, lessons, drills and games in every language, and never touches literature or a person's own texts.
- **Never copy** code, data or wording from another project unless its license allows it and it is credited; never from GPL or AGPL sources. Word data, texts and translations all pass the source bar of `notes/wordlist-sources.md`. No translation is taken from another product's interface.
- **The repository is public and clean.** Catalogs, glossaries and notes are scanned by `public-clean` like any file. A translator or reviewer is never named in the repository or on the site.
- **The site's voice.** Plain words, short sentences, the owner speaking as "I". Each language gets its own style sheet that carries that voice across (section 7.3).
- **Text is never cut off.** Translated text is longer than English in most languages. It wraps; it is never clipped.
- **Calm.** A ceiling only goes down. Translated pages get their own ceilings (section 6.9), and the English ones do not move.

## 3. Where things stand, counted

### 3.1 Typing in other languages (built)

| What | Count | Where |
|---|---|---|
| Languages besides English that a visitor can choose | 44: 34 in Latin script, 5 Cyrillic, 1 Greek, 3 Arabic script, 1 Hebrew | `src/_data/languages.js`, `languagesShown.js` |
| Languages held back for want of a source that passes the bar | 4 (Norwegian Nynorsk, Azerbaijani, Swahili, Belarusian), and two 5,000-word lists (Tagalog, Latin) | `hidden` in `languages.js` |
| Languages with a 5,000-word list | 17: Spanish, Portuguese, French, German, Italian, Dutch, Polish, Finnish, Czech, Hungarian, Turkish, Lithuanian, Esperanto, Slovenian, Russian, Ukrainian, Macedonian | same |
| Word list files | 115, 3.7 MB | `src/data/words/` |
| Keyboard layouts | 70 in ten families (26 national, 7 Cyrillic, 3 Arabic script, 1 Greek, 1 Hebrew, the rest QWERTY variants and alternatives) | `engine/layout-registry.js` |
| Word filters | 48 languages, from 7 to 66 words each | `engine/wordfilter-langs.js` |
| Daily boards | 40 languages and English, on 14 tests: 599 boards in all | `engine/ranked-words/langs.js`, `engine/ranked.js` |
| Drill pages made from a language's own list | 18 (the 17 above and English) | `src/_data/drillsByLanguage.js` |
| Games that draw words from a language | every language with a shown 1,000-word list | `src/_data/gameLangs.js` |
| Letter training in the order of a language and a layout | every shown language and layout | `engine/letters.js`, `engine/layout-langs.js` |
| Typing fonts | 100, of which 58 draw Cyrillic, 40 Greek and 62 Vietnamese; Arabic and Hebrew fall to two Noto faces | `engine/typing-fonts.js` |

The four right-to-left languages are live for typing (release 29), but none has a daily board: `RANKED_LANGS` holds no Arabic, Hebrew, Persian or Urdu.

### 3.2 What is English only

| What | Count |
|---|---|
| Quotes | 8,026 |
| Books | 1,585 in the data, 1,566 shown |
| Short stories | 665 |
| Speeches | 452 |
| Proverbs | 1,660 |
| Idioms | 715 |
| Parables | 287 |
| Poems | 271 |
| Lessons in the course | 501, in `src/_data/lessons.js` (123 KB) with `lesson-passages.json` (29 KB) |
| Plays, songs, rhymes, recipes, myths, tongue twisters, riddles, the dictionary, the 1911 encyclopedia, the quizzes | all of them |
| Tests with a board that are English only | the quote boards, the weekly, the text of the year, and code |

### 3.3 The interface (nothing built)

| What | Count |
|---|---|
| Templates (`.njk`, `.md`) outside the changelog and content | 315: 192 pages, 5 layouts, 118 partials |
| Scripts | 821 files, 184,256 lines |
| A string table, a `t()` helper or a message catalog | none |
| The nearest things to one | `util/settings-copy.js` (227 controls in 62 groups, about 13,000 words), `pageMeta.json` (232 addresses, 5,564 words), `navigation.js` (334 links, about 4,750 words) |
| The guide | 51 files, about 56,300 words |
| The privacy page | 18,516 words |
| What's new | 428 entries, 54,323 words |
| Sentences built by joining | 268 places choose a word by `n === 1`; 62 calls to five local `plural` helpers |
| Dates and numbers | 268 calls pass the locale `"en-US"` by hand; 15 pass none; the build's date filters print English month names |
| `Intl.PluralRules`, `RelativeTimeFormat`, `ListFormat` | not used anywhere |
| The page's language | `<html lang="en">` from `site.language`; no `dir` |
| Stylesheets | 111 files, 16,826 lines; 624 uses of a physical side (`left`, `right`, `margin-left` and the like) against 106 logical ones; 3 rules for `[dir="rtl"]` |
| Interface fonts | Inter and EB Garamond, served from the site in Latin, extended Latin, Cyrillic, Greek and Vietnamese subsets (75 files, 1.3 MB) |
| Gates | 308; by a rough count 233 hold at least one English sentence or phrase from the site, and 111 assert one outright; 215 calm ceiling files |
| The account service | 479 errors raised, with 202 codes and 347 different English messages; the client maps about 125 codes to its own sentences and falls back to the server's English in 44 places |
| Other text the account service writes | the sign-in email and its confirmation page, about 33 push notification lines, about 12 welcome lines, and the preview text of shared links (about 40 strings) |
| Ask the guide | the prompt names no language; the search behind it reads English only (an English stop list, English word endings, and a split on anything outside `a-z0-9`) |

### 3.4 The build

A build without accounts, with the preview cards skipped, was run for this plan on December 11, 2026: it took 7 minutes 9 seconds on four cores, wrote 4,951 files from templates and copied 4,846 more, and made 4,318 pages in a site of 2.0 GB (1.2 GB of it the data of the books and other texts; the scripts are 9.9 MB and the stylesheets 4.2 MB). Of the 4,318 pages, 4,168 are the pages of single books, stories, speeches, idioms, parables, poems, word lists and the quote lists. The pages that are interface and nothing else number about 150.

## 4. Typing: scripts, input and what counts as a right letter

This section is the engine as it is, then what each family of scripts needs. The engine is `src/assets/js/engine/` (41,067 lines in its top level); the parts that matter are `input-capture.js`, `typing-engine.js`, `metrics.js`, `plain-keys.js`, `case-fold.js`, `layout-emulation.js` and `text-direction.js`.

### 4.1 How the engine compares today

- **The unit is one Unicode code point.** The text to type is split with `Array.from` (`typing-engine.js`, lines 587 and 674; `metrics.js`, line 111), and each keystroke is compared with one unit.
- **Everything is NFC.** The list builder normalizes every word (`scripts/build-lang-lists.mjs`), the language table states its alphabets in NFC, and a person's own text is normalized when it is saved (`engine/custom-text.js`). So "é" is one unit, typed with one key or with a dead key and a letter.
- **One comparison for every caller** (`_same`, `typing-engine.js` line 1111): an exact match; then the plain key for a typographic character (a hyphen types any dash, a straight quote types a curly one); then, in library texts and lessons only, a plain letter for its accented form; then, with lazy mode on, both sides without their accents (NFD with the marks U+0300 to U+036F dropped); then, with capitals ignored, a case fold.
- **Case folds by the language's own rules** where they differ: Turkish and Azerbaijani (dotted and dotless i) and Lithuanian (`engine/case-fold.js`).
- **Dead keys work two ways.** The system's own dead keys arrive as the finished letter. With layout emulation on, the site composes them itself (`layout-emulation.js`), so a person on a US keyboard can type Spanish on the Spanish layout.
- **Input methods are not supported.** The capture notices a composition and sets a flag on the run (`imeUsed`), but `onImeEnd` does nothing (`typing-engine.js`, line 391), and the `input` handler empties the hidden field after every event, which ends a composition before it can finish. Chinese, Japanese and Korean cannot be typed as their writers type them. One known limit is recorded in `layout-emulation.js`: Chrome on Linux delivers the system's dead keys as a composition.
- **The account service replays a ranked run with the same code** (`engine/verify.js`, `metrics.js`), so any change to what a keystroke means must land in both at once, behind a version of the run log.
- **Speed** is characters divided by five, per minute (`STD_WORD = 5` in `metrics.js`). Five display units exist (`util/speed-unit.js`): wpm, cpm, wps, cps and wph. Every record is kept in wpm.

### 4.2 What each family needs

| Family | Languages | State | What is missing |
|---|---|---|---|
| Latin with accents | Spanish, Portuguese, French, German, Italian, Polish, Turkish and 27 more | Works | Nothing in the engine. Two checks to add: typographic marks of each language in literature (below), and Vietnamese input (below). |
| Cyrillic, Greek | Russian, Ukrainian, Bulgarian, Serbian, Macedonian, Greek | Works | Nothing in the engine. |
| Right to left, no joining | Hebrew | Works for typing | A daily board; the interface (section 6.5). |
| Right to left, joining | Arabic, Persian, Urdu | Works for typing | A daily board; the zero-width non-joiner, which Persian needs and the lists now leave out; vowel marks, if texts with them are ever offered (they are combining marks: see the next row). |
| A letter and its marks as one shape | Hindi, Marathi, Bengali, Tamil, Thai and the other Indic and Southeast Asian scripts | Not started (TODO.md records it) | A unit larger than a code point (4.3). |
| Composed syllables | Korean | Not started | Composition by the site itself (4.4). |
| Input methods | Japanese, Chinese | Not started | A composition path, and a different idea of a keystroke (4.5). |

**Typographic marks in literature.** The rule "one plain key for one character" (`plain-keys.js`) was written for English texts. Each language's literature brings its own marks, and each needs a line in that table before its books ship: the French guillemets and the narrow space inside them, the German low and high quotation marks, the Spanish inverted question and exclamation marks (which have keys on the Spanish layouts and must not be simplified there), and the dash that opens a line of dialogue in Spanish, French and Russian. The rule to keep: a mark that has its own key on the language's standard layout is typed with that key; a mark that has none is typed with the nearest plain key. The same table is read by the replay and by the keyboard's next-key mark, so the three stay in step.

**Plain letters in another language's literature.** Today a plain letter types its accented form in library texts, because no English lesson is about typing an accent. In a Spanish book read by a Spanish typist the accent is part of the spelling. So the rule becomes: plain letters are accepted in a library text only when the text's language differs from the typing language the person has chosen. Lazy mode stays the person's own switch for everything else.

**Vietnamese.** The list exists, but Vietnamese is typed almost always through an input method (Telex or VNI) that turns key sequences into toned vowels, and the site has no Vietnamese layout among its 70. Before Vietnamese is offered in the interface, the site should compose Telex itself in `layout-emulation.js`, as it composes dead keys, from a table written for this site.

### 4.3 A unit larger than a code point (Indic scripts, Thai, texts with vowel marks)

In Devanagari one shape on the screen is often a consonant, a joining mark and a vowel sign: three or four code points, typed with three or four keys. Showing each code point as its own cell breaks the shape apart, which is why TODO.md says Hindi needs "a typing surface that keeps a letter and its marks together".

The design:

1. **Cells and keys are separate.** The text is split into cells with `Intl.Segmenter` (grapheme clusters), and each cell holds the list of code points that type it. The renderer draws cells; the engine still advances one code point for each keystroke. The cursor sits on the cell and the cell fills as its keys are typed (a partly typed cell is drawn in its own state, not as an error).
2. **A cell is right when its code points are right**, compared after NFC, so marks typed in either accepted order are equal where Unicode says they are.
3. **The log does not change shape.** It still records one key and one time per keystroke, so the replay, the account service's check, and the per-key statistics keep working. The log gets a version number so an old replay is read by the old rule.
4. **Speed** counts code points typed, divided by five, as now. For these scripts that is close to keystrokes, which is the fair measure of effort.
5. **Backspace** removes one code point, as the system's own editing does in these scripts.

For Latin, Cyrillic and Greek text in NFC a cell is one code point, so nothing changes for the 44 languages the site has, and the typing speed gate (`typing-perf`) holds the English path to its present numbers. `Intl.Segmenter` is already used once in the site's scripts and is in every current browser.

### 4.4 Korean

A Korean syllable block is built from two or three letters (jamo), each with its own key on the standard two-set layout, and the system's input method joins them. The joining is arithmetic that Unicode defines, so the site can do it itself, as it composes dead keys today: a Korean layout in the registry, and composition in `layout-emulation.js`. That keeps every keystroke visible to the engine, the replay and the boards, and needs no input method at all. A cell is a syllable block; its keys are its letters; it fills as they are typed. Speed in Korea is counted in keystrokes per minute, so Korean gets that as its default unit (4.7).

### 4.5 Japanese and Chinese

These cannot be composed by the site, because the choice of characters is made in the system's input method.

- **A composition path.** While a composition is open the hidden field is left alone, the text being composed is shown under the cursor, and when it is committed the committed text is compared with the target, character by character. The log records each commit with its time and its text, as one entry.
- **What is measured.** Speed in characters per minute, counted from committed characters; accuracy from committed characters; no per-key statistics, since the keys are not seen.
- **What can be ranked.** The account service cannot replay keys it never saw. So a run typed through an input method goes to boards of its own, checked for plausible timing only, and never mixes with keyed runs. This is a decision for the owner (question 11).
- **Without an input method.** Two kinds of practice need none, and can come first: Japanese kana typed in romaji, composed by the site from a table written for it (as Korean); and Chinese pinyin typed as Latin letters with tone marks or numbers. Both are honest keyboard practice and both can be ranked.

These two are the largest pieces of engine work in the plan and come last (section 10).

### 4.6 Keyboards for each language

The registry already holds the national layouts of the first ten languages: Spanish and Latin American Spanish, Portuguese and ABNT2 for Brazil, three AZERTY and two French Canadian, three QWERTZ, Italian, Polish, both Turkish layouts, Russian, and US International for Dutch. What is missing, to be added with their languages: Korean two-set, Japanese (JIS, for romaji and for kana), Devanagari InScript, Thai Kedmanee, and Vietnamese Telex as an emulated method.

Three small changes make the layouts serve a language:

1. **A suggested layout for each language.** Choosing Spanish as the typing language offers "Spanish" and "Spanish (Latin America)" at the top of the layout picker, and says once which one the keyboard drawing now shows. It never changes the layout by itself: the site cannot see the keyboard a person owns, and the existing hint ("your layout setting looks wrong", from `observeKey`) already catches a mismatch from the keys typed.
2. **`LAYOUT_LANG` for the national layouts.** `engine/layout-langs.js` maps AZERTY, QWERTZ, Spanish and the other Latin national layouts to English, because the script that writes it picks the language whose list the layout types most of. A table by hand (AZERTY to French, QWERTZ to German) corrects this, so letter training on AZERTY begins in French when the list's script gives no better answer.
3. **Keys with three and four characters.** The live keyboard and the key map draw base and Shift. AZERTY, QWERTZ and the Spanish layouts put @, the euro sign, brackets and braces on AltGr. Each national layout gets its AltGr layer in the registry, and the drawings show it while AltGr is held, as they show Shift.

### 4.7 Speed where a word is not five characters

For every alphabet the site has, speed stays what it is: characters divided by five. It is the common measure in those languages' typing communities too, and since each board belongs to one language, no board mixes them.

What changes is the unit a person sees first, and its name:

| Language | Default unit | Reason |
|---|---|---|
| The Latin, Cyrillic and Greek languages | wpm, under the name the language uses for it | The convention everywhere. |
| German | wpm, with characters per minute offered first among the others | German typing tests and schools count keystrokes per minute. |
| Korean | keystrokes per minute (a sixth unit: letters typed, not syllable blocks) | The Korean convention. |
| Japanese, Chinese | characters per minute | A word has no fixed length; the convention in both. |
| Hindi, Thai and the like | wpm from code points typed | Close to keystrokes; comparable with the rest. |

Every record is still kept in one form (characters and time, as since release 241), so a change of unit changes nothing recorded. The preview cards and run videos, which are made once and seen by anyone, print the unit of the run's language.

## 5. Content for each language

### 5.1 The kit: what a language must have before its interface opens

A language's interface opens only when the language has all of this. It is the bar that keeps "Spanish" from meaning "Spanish menus over an English library".

| Part | The bar |
|---|---|
| Words | Lists of 1,000, 5,000 and 10,000 words from a source that passes `notes/wordlist-sources.md`, and a filter a native reader has gone through |
| Quotes | 500 or more, each with its author, work and year, in the original language |
| Books | 40 or more, whole, in the original language, with the same care for chapters as the English ones |
| Short texts | 100 or more poems, and 200 or more proverbs or idioms |
| A course | The whole path from the home row to prose, on the language's own layouts (5.5) |
| Drills and games | Made from the lists (already automatic) |
| Keyboard | Its national layouts with their AltGr layers, and a suggested layout |
| Boards | Its daily boards (already there for most) and a quote board |
| Typing rules | Its typographic marks in `plain-keys.js`; its case rule if it has one |

Stories, speeches, plays, songs, a dictionary and an encyclopedia are not in the kit. They can follow, language by language, when a good source exists.

### 5.2 Sources

The bar does not change: a documented source, a license that allows use here, a repeatable cleaning step recorded in the repository, and enough of it to be stable. For texts the project's rule is United States law, as in the quote audit: published in 1930 or earlier (1931 from January 1, 2027), and a translation counts by its own year and translator. The second point makes other languages simpler than they look: **each language's shelf holds works written in that language**, so no translator's rights arise. A French typist gets Hugo in French, not Dickens in French.

| Kind | Source | License | Notes |
|---|---|---|---|
| Word lists | The Tatoeba export, wordfreq, FrequencyWords, as now | CC BY 2.0 FR; CC BY-SA 4.0 with credit | wordfreq carries 10,000 words and more for all of the first ten languages. |
| Books | Project Gutenberg's shelves in each language; Wikisource in each language, taken only where a text names its printed edition and that edition's year | Public domain texts; Wikisource's own additions are CC BY-SA and are left out | The ingester (`scripts/`, the cleaning and chapter gates) reads Gutenberg files today; its boilerplate patterns need each language's wording. |
| Quotes | Each language's Wikiquote, read for leads only, then every quote checked against the printed work in the library, as `find-quotes.mjs` and the Wikiquote scripts do for English | The quote itself must be public domain | Quotes are found in the language's own books first, which is how most of the 8,026 were found. |
| Poems, proverbs | Printed collections from before 1931 on the same two shelves | Public domain | A proverb collection's editor's notes are left out. |
| National libraries' free shelves | Candidates only | Each one's terms are read and recorded before a single file is taken | Several countries have a free public shelf of their classics; some forbid reuse of their digital editions. None is used on a guess. |

The first step for each language is a census, recorded in `notes/` as the English one was: how many works on each shelf pass the year rule, by author. Section 9 gives the rough sizes found for this plan.

### 5.3 The word filter in each language

The filter is whole words, in lower case after NFC, with no stemming (`engine/wordfilter.js`). That design travels to any language written with spaces. Three things do not travel on their own:

- **Who vouches for it.** The 48 lists were written for this site, and the notes say plainly that a native reader's eye would help most. For each language whose interface opens, a native reader reviews the filter and the whole 1,000-word list, and the review is recorded in `notes/word-filter-removed.md` beside the English removals. This is the same person who reviews the translation (section 7.2).
- **Languages with many word forms.** Polish, Russian, Turkish and Finnish inflect a word into dozens of forms. The filter stays a list of forms (no stemming, so no everyday word is caught by accident), and the gate `check-word-filter` adds a report: every word in a shipped list that begins with a filtered word's stem, for a reader to judge once.
- **Languages without spaces** (Japanese, Chinese, Thai): the filter needs word boundaries from `Intl.Segmenter`. That arrives with those languages, not before.

The filter still never touches literature or a person's own texts, in any language.

### 5.4 Drills, games, challenges

Drills by language and the games' words are made from the lists and need no writing. Two things need a look per language: the pangrams (`src/data/pangrams.json` holds 10, English; each language has its own well-known ones, and a new one can be written for the site), and the named challenges that state an English rule ("the quick brown fox"), which get a counterpart or are left out of that language.

### 5.5 The course: rewritten, not translated

The 501 lessons are English in three ways: their key sets follow QWERTY, their words come from English lists, and their passages are English literature. Translating their titles would produce a Spanish label on an English lesson.

The course for a language is built from parts the site already has:

1. **Key order** from the registry and the language's letter frequencies. `engine/letters.js` already works out, for any language and layout, which letters to open first (the home row, weighted by how common each letter is), and that order is the course's spine. A German typist on QWERTZ meets ö and ü when their frequency says so, with their own lessons.
2. **Words** from the language's lists, limited to the keys taught so far, with made-up words where real ones are too few (the generator of the lessons plan, with its syllable rules set per language).
3. **Accents and dead keys get their own stage.** English has no such stage. French needs one for é, è, à, ç and the circumflex dead key; Spanish for the acute, ñ and the inverted marks; German for the umlauts and ß.
4. **Passages** from the language's own shelf, chosen by the same rules as the English ones.
5. **Stage names, tips and the hand guide's words** are interface strings, translated with the rest.

Lesson ids are permanent (they key saved bests, achievements and share links), so a language's lessons get ids in their own range, and the course's achievements count stages, which exist in every language. Until a language's scripted course is ready, letter training already gives it an adaptive course from the first key, and the kit can open with that if the owner chooses (question 6).

## 6. The interface

### 6.0 A browser's translator, and what it cannot do

Most browsers offer to translate a page. That is a fair way to read the site in another language, it costs the project nothing, and it covers every language at once. The owner asked on December 11, 2026 what a translation of the site's own would add. Three things, and the rest is polish:

1. **It brings people to the site.** A search engine shows a Spanish speaker Spanish pages. With no Spanish page the site does not appear for a search made in Spanish, and the visitor never arrives to press Translate. This is the main gain, and it needs only the pages a search lands on, not the whole interface.
2. **It knows what must not be translated.** A browser cannot tell the text to type from the text around it. Until release 411 only two places on the site were marked `translate="no"` (the key lists on lesson and drill rows), so a translator was free to change the words of a test while the engine still expected the English letters.
3. **It supplies what translation cannot:** books, quotes and a course in the language. That is track T, and it does not depend on the interface at all.

The polish: one word for one thing, the site's voice, messages drawn after the page loads (which browsers translate unevenly), the sign-in email, notifications and link previews (which a browser never sees), and a right-to-left layout.

**Release 417: safe for a browser's translator (shipped December 11, 2026).**

- The text to type says `translate="no"`: the typing page's text box from its first paint, and every box `engine/renderer.js` draws in (a replay and a share card too); the lines of an endless run, a puzzle's prompt, a quiz's answer.
- So do the keyboard under the text, the hand guide, the typing keyboard on a touch screen, every drawn keyboard, a game's field and what is typed in it, a word list's words, and a codename.
- The build marks every `<kbd>`, `<code>`, `<pre>` and `<samp>` on every page (the "no-translate" transform in `eleventy.config.js`).
- The typing text already carries its language (`lang` on the text box, set by `practice-boot.js`), so a translator knows a Spanish test is Spanish.
- The library's pages are left open to translation on purpose: a reader may want a book's page translated. The text is protected where it is typed.
- Left for later: a `<kbd>` written by a script after the page loads (13 scripts), and a check in a real browser with its translator on, which no gate here can run.
- Gate: `npm run translate-safe`.

With this done, a browser's translator is the site's interface in every language until the owner chooses otherwise, and the stages of section 10 decide how far past it to go.

### 6.1 The shape

- **One catalog of messages per area and per language**, as JSON in the repository: `src/i18n/<language>/<area>.json`. English is `src/i18n/en/`. An area is a page or a shared part (the typing page, the results card, Settings and each of its ten groups, the header and menus, the guide by section, errors, the account service's lines). About 60 areas.
- **A message has a stable id, its English, a note for the translator, and marks**: where it shows, whether it is accounts only, a length budget where the design has one (a tab, a button in a row of three).
- **One format for every message:** named placeholders, and the standard plural and choice forms (`{count, plural, one {# word} other {# words}}`), read by a small formatter written for this site on top of `Intl.PluralRules`. No joined sentences, ever: a sentence is one message, so each language can order its words.
- **Templates** read messages with one filter; **scripts** with one function, `t()`. The build makes each page once per language it is offered in. Scripts stay one copy for all languages and load the catalog of the areas the page uses.
- **English stays where it is:** at the root, with no `/en/`. Every existing address, redirect (1,009 rules), share link and saved setting keeps working.

### 6.2 Extraction without breaking the gates

This is the riskiest step in the plan, because most of the gates assert English sentences and the site goes live minutes after a push. The method makes the risk mechanical.

1. **The identity gate.** A new gate, `i18n-identity`, builds the site before and after an extraction commit and compares the English output file by file. An extraction commit may change no byte of any English page, in either build. The only files allowed to differ are the scripts that now call `t()` and the new catalogs, and for those the gate compares what the page shows: it opens each touched page and compares its text and its accessibility tree with the build before.
2. **Area by area.** One area per commit, smallest first (the 404 page, the footer), the typing page last. Each commit runs the identity gate and only the gates that read that area.
3. **Gates that read source as text.** `voice`, `settings-copy`, `page-meta` and the gates that read templates through `scripts/lib/page-source.mjs` are taught to read the English catalog as part of the page's source, in the commit that moves the first string they pin. A gate that asserts a sentence on the built page needs no change, since the built English page has not changed.
4. **Gates stay English.** The 308 gates go on testing the English site. Other languages are held by four new gates (6.10) and by the calm ceilings, not by 308 copies of each gate.
5. **A pseudo language, for the build only.** The build can make a tree in a made-up language: every message with accented letters and about 40 percent longer, and a second one that runs right to left. It is never deployed. A page in it shows at a glance every string that was missed (still plain English), every sentence built by joining, and every label that overflows, before any translator's time is spent. Calm measures it at 390 px for text that does not fit.

**The order of the foundations**, all before any string moves:

- **Numbers, dates, lists and plurals through one module** (`util/fmt.js`), which reads the page's language: 268 hard-coded `"en-US"` calls, 81 date calls, the build's English month filters, and 268 `n === 1` choices are replaced. With English as the language, the output is identical, and the identity gate proves it.
- **Headings get written ids.** The guide's ids come from the heading's text (`auto-toc.js`), so a translated heading would move its anchor. Each heading gets a written id, the same in every language; `anchors` already holds the 197 guide ids and 940 Settings ids.
- **Logical sides in the stylesheets** (6.5).

### 6.3 Plurals, numbers, dates

- **Plurals** by `Intl.PluralRules`: English has two forms, Polish and Russian four, Arabic six. The gate (6.10) checks that every plural message carries exactly the forms its language needs.
- **Numbers** by `Intl.NumberFormat` in the page's language: the decimal comma in most of Europe ("39,47"), grouping by space or point. The speed figure's one rounding rule (`speed-figure.js`) keeps its place; only the marks change. `check-speed-units` is extended to allow the formats.
- **Dates** by `Intl.DateTimeFormat`: "11 de diciembre de 2026", "11. Dezember 2026". The copy plan's rule for English ("November 7, 2026") is the English case of the rule "the long date of the language".
- **Relative times and lists** ("3 minutes ago", "a, b and c") by `Intl.RelativeTimeFormat` and `Intl.ListFormat`.
- **Sorting** by `Intl.Collator` in the page's language, for the 44 places that sort names.
- **Unit names.** "wpm" has a name in each language (Spanish "ppm", French "mots/min"). The glossary fixes one per language (question 8).

### 6.4 Addresses

- A language lives under a prefix: `/es/`, `/pt-br/`, `/fr/`, `/de/`. The codes are the ones `<html lang>` takes.
- **Path words stay English** (`/es/settings/keyboard/`), as recommended in question 3. Translated paths would multiply the redirects, the anchors, the service worker's list and the menus' keys by the number of languages, for a small gain with search engines, which weigh a page's words far above its path.
- **Only translated pages exist under a prefix.** `/es/` holds the interface pages and the Spanish content. It holds no copy of the 1,566 English book pages or the 8,026 quotes. The Spanish library lists Spanish books first and offers "Books in English" as a link to the English library, marked as English. So a language adds a few hundred pages, not three thousand (section 9.3).
- **Short links** (`/s/`, `/r/`, `/u/`, `/d/`, `/f/`, `/p/`) keep one address for everyone. The page they open is drawn in the viewer's chosen language by the script. The preview text shown when a link is shared is made by the Pages functions in English at first, then in the language recorded with the link when it was made (section 8.4).
- **The service worker** precaches the 27 fixed addresses of the visitor's chosen language only, and the offline page in that language.

### 6.5 Right to left

The typing surface already runs right to left. The page around it does not: no `dir` on the page, and 624 physical sides in the stylesheets.

1. **Logical sides everywhere, before any right-to-left language.** `margin-left` becomes `margin-inline-start`, `left` becomes `inset-inline-start`, `text-align: left` becomes `start`, across the 111 stylesheets. In a left-to-right page these mean the same thing, so the change is proved by pictures: every page in the calm list is drawn before and after at both widths and compared pixel for pixel. A new line in `voice`'s sibling for styles (or a small gate of its own) then refuses a physical side in new code, with a short list of true exceptions.
2. **What mirrors and what does not.** Mirrors: the layout, the order of tabs and rows, chevrons and back arrows, progress bars. Does not mirror: the keyboard drawing and key map (a keyboard is a physical object), charts with a time axis, numbers, code, the typing text when its language runs left to right, and media controls.
3. **Mixed direction.** A left-to-right name in a right-to-left sentence (a handle, a book title, "GuerillaType") is wrapped in `<bdi>`. The typing surface takes its direction from the text being typed, never from the page: Arabic interface with an English test is a left-to-right surface in a right-to-left page.
4. **The right-to-left pseudo language** (6.2) finds what is left.

### 6.6 Choosing a language, with no tracking

- **The visitor chooses.** A language control sits in the footer of every page and in Settings. It lists each language by its own name ("Español", "Français"), with no flags (a flag is a country, not a language, and the site uses no color emoji).
- **The choice is kept in the browser** (`tt:lang` in local storage, and in the profile's settings so that it follows a signed-in person to another device). No cookie is set and nothing is sent anywhere.
- **No redirect, ever.** The server never reads the `Accept-Language` header, the visitor's country or their address to choose a page. An address shows the same page to everyone, which is also what search engines ask for.
- **One quiet offer.** If the browser's own language list (`navigator.languages`, read on the device) names a language the site offers, and the page is in another, and the visitor has not chosen, the page shows one line in that language: "Leer esta página en español", with a way to dismiss it for good. The check runs in the page; nothing leaves the device. The privacy page says so. Following the rule that every feature starts on and can be turned off, dismissing it is its off switch, and Settings holds the same switch.
- **Links keep the language.** Once chosen, the site's own links lead to the chosen language's pages where they exist.
- **Typing language and interface language are separate settings.** A person may read the site in German and type English, and many will. On the first visit to a language's pages with nothing stored, the typing language starts as that language's 1,000-word list instead of English, and the layout picker shows that language's layouts first. Anything the person has already chosen is never changed.

### 6.7 Search engines

- Every translated page names its counterparts with `rel="alternate" hreflang`, itself included, and the English page as `x-default`. The English page names them back. The gate checks that the pairs are mutual, since one-sided pairs are ignored.
- `canonical` points to the page itself in its own language.
- The sitemap becomes an index with one sitemap per language, each entry carrying its alternates.
- `<html lang>`, `og:locale` and the page's title and description come from the language's catalog. `page-meta`'s limits (a title of 60 characters with the site's name, one sentence of 155) hold in every language.
- The link preview cards (43 today) are drawn per language for the kinds that carry words. The card fonts (7 faces) cover Latin, and the cards for other scripts need a face each.
- Site search (`search-core.js`) folds accents already and has no English stemming, so it works on Latin, Cyrillic and Greek titles as it is. Its index is built per language from that language's menus and content.

### 6.8 Fonts and their weight

| Script | Interface font | Added weight |
|---|---|---|
| Latin, extended Latin, Vietnamese, Cyrillic, Greek | Inter and EB Garamond, already served in these subsets | None. A browser fetches only the subsets a page uses. |
| Arabic script | A Noto Arabic face (SIL Open Font License), served from the site in one variable file | About 100 to 200 KB, fetched only on Arabic, Persian and Urdu pages; to be measured when chosen |
| Hebrew | A Noto Hebrew face | Under 50 KB |
| Devanagari | A Noto Devanagari face | About 100 to 200 KB |
| Korean, Japanese, Chinese | The system's own fonts, named in the stack with the right `lang` | None. A full face for these scripts is several megabytes a weight, which the site should not send. |

The serif headings (EB Garamond) have no Arabic, Hebrew or Asian counterpart on the site; those languages take one family for headings and text. The rule that Arabic text is 12 px or more (TODO.md, release 29) becomes 14 px for interface text in Arabic script, since its letters are smaller at the same size; calm's `tiny` measure takes the limit from the page's script.

Typing fonts are the person's choice and already say which scripts they draw; a list in a script the chosen font lacks falls back as it does today.

### 6.9 Calm in each language

The 215 ceiling files hold, for each page, each build and two widths, ten measures. Six of them do not depend on language and four do.

- **Must equal the English page's ceiling:** `sideways`, `small`, `tiny`, `first` (controls in the first screen), `tabs`, and depth. A translation adds no control.
- **Have their own ceiling per language:** `words`, `wrapped`, `screens` (or `pace` on the guide), written from the first measured run of that language and only lowered after, in `scripts/lib/calm/ceilings/<language>/`.
- **A guard on the per-language ceilings:** a language's `words` may not exceed the English ceiling by more than a set share (question 10 proposes 30 percent), so a wordy translation fails instead of being accepted as that language's nature.
- **Calm's two English patterns** (`counts`, which finds "3 of 12 lessons", and `twice`, which reads a list of English units) read marks the formatter leaves on the element instead of the words.
- **When it runs.** For a change to one language's catalog, calm measures that language's touched pages only. A change to a template measures the page in English and in the longest language (German or the pseudo language). The full sweep of every language is for the release run.
- **One line at 360 px where it can.** A label that fits one line in English and wraps in German is allowed (text wraps, never cuts), but `wrapped` counts it, the ceiling holds it, and the translator sees the length budget in the message's note. Often the fix is a shorter true word, which is the copy plan's own advice.

### 6.10 The new gates

| Gate | What it holds |
|---|---|
| `i18n` | For every language offered: no message missing; none stale (6.2 and 7.4); placeholders and tags the same as the English; plural forms exactly those the language needs; no message identical to the English unless listed as meant to be (names, "wpm"); length budgets; the glossary (7.3); both builds. Node only, a few seconds. |
| `i18n-identity` | An extraction commit changes no English page (6.2). |
| `i18n-pages` | A page offered in a language loads only areas that are complete in it; every link on it leads to a page in that language or is marked as English; `hreflang` pairs are mutual; `lang` and `dir` are right; the page shows no text in another script than its own outside content and names. Browser. |
| `voice`, per language | The language's style sheet as rules (7.3). |

## 7. Translation

### 7.1 What is translated, in what order

Measured from the files in 3.3, the interface is roughly 110,000 to 130,000 words without What's new; the first output of extraction is the exact count per area. It is not all equal:

| Tier | What | Words, about | Rule |
|---|---|---|---|
| A | The typing page, results, home, menus, Settings, lessons, errors, the tour, account pages | 35,000 to 45,000 | Reviewed in full by a native reader before the language opens. |
| B | The guide | 56,000 | Machine drafted, reviewed section by section; a section is offered when reviewed, and links to an unreviewed section go to the English guide, marked. |
| C | Privacy and terms | 19,000 | Reviewed in full. The page says the English text is the one that governs, and gives its date. |
| D | What's new | 54,000 so far | Translated from the day a language opens; older entries stay in English at the English address (question 9). |

A language can open with tier A and C and the guide's most-read sections, because a page is offered only when it is whole, and what is not yet offered links to English, marked as English.

### 7.2 Who translates

The recommendation (question 4):

1. **A first draft by a language model, given everything a translator needs:** the message, its note, where it shows, the length budget, the glossary, the language's style sheet, and the reviewed neighbors in the same area. Drafting in bulk without that context is what makes translated software read like translated software.
2. **A native reader reviews.** One person per language, a fluent writer who types, reads tier A and C in the built site, not in a table: on the page, at both widths, with real numbers in the plurals. They also review the word filter and the 1,000-word list (5.3). Their changes go into the catalog with `reviewed: true` and into the glossary and style sheet, so the next draft is better.
3. **Readers can report a wording.** The contact form gets a "translation" kind, and the page it is sent from and its language go with it. No email address, as ever.
4. **Changes from the public.** The repository is public, and CONTRIBUTING.md can say how to propose a better wording for a message: one file, one line. The `i18n` and `voice` gates run on it, and the reviewer of that language decides.

No outside translation service holds the strings. The repository is the one copy, so there is nothing to sync, no third party sees unreleased text, and no business is named.

### 7.3 A glossary and a style sheet for each language

The copy plan's glossary is the English column. Each language adds its own, in `src/i18n/<language>/glossary.json`, and the `voice` gate for that language reads it:

| English (one word for one thing) | Each language fixes |
|---|---|
| test, run (never session) | one word for each, and the words never to use |
| cursor (never caret) | one word |
| your texts | one phrase |
| personal best | one phrase |
| stats | one word |
| delete (only when gone for good) | one word, and the softer word for "remove" |
| wpm, speed | the unit's name and short form |
| layout, word list, lesson, stage, drill, board, rank, streak | one word each |
| Never translated | GuerillaType, GuerillaCoin, generated handles, a keyboard's name, a font's name |

The style sheet (`plans/copy-<language>.md`) carries the voice across. It answers, with the reviewer:

- **How the site addresses the reader.** Recommended: the familiar form where the language's software for the general public uses it (Spanish "tú", German "du", Portuguese "você"), the formal form where it does not (French "vous"). The reviewer confirms each.
- **How the owner speaks.** "I", as in English, with the grammar the language needs.
- **Labels and buttons.** Infinitive or imperative: each language has a convention ("Guardar" in Spanish, "Enregistrer" in French, "Speichern" in German), and the sheet fixes one.
- **Gender.** Sentences are written so they do not assume the reader's; the plural or a neutral turn of phrase where the language allows it.
- **Typography.** The language's own quotation marks, spaces before punctuation in French, capital nouns in German, sentence case in titles everywhere. The rule against em and en dashes in the site's own words holds in every language. Straight quotes stay in `<kbd>`, code and anything the reader types.
- **Plain words.** The same rules: short sentences, active voice, no hype, no jargon, an error says what happened and what to do next.

### 7.4 How a new English sentence reaches every language

The danger in every translated project is the same: the English moves on, and the other languages show yesterday's sentence, or a page with one English line in the middle. This plan closes both by rule and by gate.

1. **Each translation records the English it was made from** (a short hash). If the English message changes, every translation of it is stale, and `i18n` fails.
2. **The commit that changes English updates every language.** The session that writes the new sentence drafts it in each language in the same commit, from the glossary and style sheet, marked `reviewed: false`. This is the same discipline as "a sentence a gate pins changes in the same commit as the gate", and it costs minutes, not days. Main never holds a missing or stale message.
3. **A typo fix is not a new sentence.** A change marked as "no change in meaning" keeps the translations current without redrafting. The gate lists every such mark in its report, so it cannot be used quietly.
4. **Review catches up, with a limit.** `i18n` reports the unreviewed messages for each language, oldest first. Tier A and C may not hold an unreviewed message older than a set number of days (question 5 proposes 30); past that the gate fails until the reviewer has read them or the owner extends the date.
5. **Privacy and terms are stricter.** A change to either is offered in a language only once reviewed. Until then the translated page stays on its last reviewed text with one dated line at the top: the English page has changed, with a link to it.
6. **What's new** follows rule 2: each release's entry is written in every open language in the same commit. `check-changelog`'s rule that a line starts "New:", "Better:" or "Fixed:" becomes the language's three words from its glossary.
7. **A language can be closed.** If a language cannot be kept to this standard, its switch is turned off: its pages redirect to English and its catalog stays in the repository. A language that is offered is whole; that is worth more than a longer list.

## 8. Accounts and the account service

### 8.1 Errors and notices

The service returns a code and an English sentence, and the client has its own sentence for about 125 of the 202 codes; for the rest, and in 44 fallbacks, the visitor reads the server's English.

- **The client owns every sentence.** Each of the 202 codes gets a message in the catalog (the `errors` area), with the numbers it needs sent as fields beside the code ("try again in {minutes} minutes" is the client's sentence with the server's number). The server keeps sending its English `message` for old copies of the site still open in a tab.
- **A gate ties them:** `i18n` reads the service's source for every code it can raise and fails if the catalog lacks one. Two client modules (`net/rival-api.js`, `net/progress-api.js`) tell that a route is not there yet by matching the server's sentence "No such endpoint."; they should match a code of its own.
- **Inbox notices** are already a kind and its data, drawn by the client, so they translate with the catalog.
- **Numbers and dates inside server sentences** (13 `toLocaleString("en-US")` calls) go to the client with the sentence.

### 8.2 What the service itself must write

Three things are composed on the server, because no page is open when they are read:

- **The sign-in email and its confirmation page.** The sign-in request carries the language of the page it was sent from. The email is written in it, from the same catalog files, which the service already can import as it imports about 70 of the site's modules.
- **Push notifications** (about 33 lines in `social/push-rules.js`). A device's push record stores a time zone and no language. It gains one field, the interface language at the time the person turned notifications on, updated when they change language. The privacy page says so.
- **The welcome lines** (about 12) are sent in the language of the account's setting.

The account stores one new setting, the interface language, synced like every other. Nothing else about a person's language is kept, and nothing is inferred.

### 8.3 Boards

- **Boards follow the typing language, never the interface language.** A German reader typing English is on the English board. This is how it works today, and it stays.
- **Add:** daily boards for Arabic, Hebrew, Persian and Urdu once a right-to-left run has been replayed by the service in a test; a quote board for each language with quotes; the weekly and the text of the year per language when it has texts.
- **Board names, filters and the hub** are interface strings; language names in the filters show in the reader's language through `Intl.DisplayNames`, which eight files already use with `"en"` written in.
- **Replays.** The service runs the site's own `verify.js`. The larger unit (4.3) and Korean composition (4.4) change the shared code and the log's version together; runs typed through an input method are a separate question (11).
- **Words everyone misses** is already kept per language (`word_misses`), for 40 lists and English.
- **Handles** stay as they are, generated from English words. They are names, the same for every reader, and a second word list per language would let a handle hint at where a person is from.

### 8.4 Shared links

The preview text of a shared run, profile, duel or invitation is written by the Pages functions from `lib/og/` (about 40 strings and four label tables). A short link's record gains the language of the person who made it, and the preview is written in that language: a Spanish typist sharing with friends gets a Spanish preview. The page itself is drawn in each viewer's own language.

### 8.5 Ask the guide

- **The answer's language.** The prompt names none; it asks for American spelling. It should say: answer in the language of the question, in the site's voice for that language, with the glossary's words for that language given in the prompt.
- **The search behind it** reads English only: an English stop list, English endings, and a split that discards every letter outside `a-z`, so a Russian question finds nothing. Two steps:
  1. An index per language, built from the translated guide, privacy page and Settings text (`scripts/guide-index.mjs` already builds the English one from five pages), with words split by `Intl.Segmenter` and a short stop list per language written for this site.
  2. Until a language's guide is translated, the question is matched against the English index by the passages' ids for that area and the model answers from English passages in the reader's language, saying that the guide page it cites is in English.
- **The misuse checks** (`help/limits.ts`) steer by English patterns. The limits that do not depend on words (length, rate, one topic) hold for every language at once; each language's patterns are written with its reviewer.
- **Speech.** The microphone already takes the page's language. Reading aloud has `"en-US"` written in (`help/panel.js`, line 87) and should take the page's language too.
- **The privacy page** names the model provider and the browsers' speech services in every language, as in English.

### 8.6 Talking to the owner

The contact form and live chat are the only ways to reach the owner, and the owner reads English. Both say so in one plain line in each language: write in your own language if you wish; the answer will come in English. A person is never told they must write English.

## 9. Which languages first

### 9.1 The evidence

Three kinds, and the best of them is the owner's own.

**The owner's own numbers** (not in this repository, by rule). Three figures already exist and should settle the order before the first translation is commissioned: visits by browser language and by country in the site's analytics; runs by word list language; and ranked runs by board language in the account service. If Polish typists are already a tenth of the visitors, Polish moves up. This plan's order is the one to use if those numbers show nothing surprising.

**How large each language is on the web.** By W3Techs' count of the language of websites (March 2026), English is 49.5 percent, Spanish 6.0 and German 6.0; in its count of sites using current markup, Japanese is 4.9, French 4.4, Portuguese 4.0 and Russian 3.7. Among people online, Internet World Stats' last full table (March 2020) put English at about a quarter of all users, with Chinese, Spanish, Arabic, Portuguese, Indonesian and Malay, French, Japanese, Russian and German next.

**How much free text exists, and how hard the script is.**

| Language | Free books (Project Gutenberg, a 2024 index) | Wikisource (text units) | A 5k list today | Script work | Layouts on the site |
|---|---|---|---|---|---|
| French | about 3,600 | about 700,000 | yes | none | 5 |
| German | about 2,100 | about 650,000 | yes | none | 3 |
| Spanish | about 800 | to be counted | yes | none | 2 |
| Portuguese | about 630 | to be counted | yes | none | 2 |
| Italian | several hundred | to be counted | yes | none | 1 |
| Dutch | about 970 | to be counted | yes | none | 1 (US International) |
| Polish | few | about 1,300,000 | yes | none | 1 |
| Russian | few | about 620,000 | yes | none | 1 |
| Turkish | few | to be counted | yes | none | 2 |
| Indonesian | few | to be counted | 1k only | none | QWERTY |
| Arabic, Hebrew, Persian | few | to be counted | 1k only | the page's direction, a font | 1 each |
| Hindi | few | to be counted | none | the larger unit, a font, a layout | none |
| Korean | few | to be counted | none | composition, a layout | none |
| Japanese | few on Gutenberg; a large free shelf of its own to be checked | to be counted | none | an input path | none |
| Chinese | about 430 | about 3,000,000 | none | an input path | none |

### 9.2 The order, and why

**Wave 1: Spanish, Portuguese (Brazil), French, German.**
- They are the four largest audiences that need no engine work, no new font and no new layout.
- All four have 5,000-word lists from large corpora, so their lists are the site's most stable after English.
- French and German have the deepest free shelves of any language but English; Spanish and Portuguese have enough for the kit.
- German is the stress test for layout: its words are the longest, so a page that holds in German holds anywhere in Latin script.
- Spanish is the pilot. It is the largest of the four, the least different from English in plural rules and length, and has two layouts ready.
- Portuguese is written for Brazil first, as the far larger audience; the word list is shared, and a Portugal variant of the interface can follow as a small difference file.

**Wave 2: Italian, Polish, Dutch, Turkish, Russian, Indonesian.**
- All have lists today and all but Indonesian have 5,000 words. No engine work.
- Polish and Russian prove the four-form plurals and Cyrillic in the interface.
- Turkish proves the case rules in the interface (`toLocaleUpperCase` in a title).
- Indonesian is a very large audience with little free literature; its kit may need the bar for books lowered, which is the owner's call when it comes.

**Wave 3: Arabic, Hebrew, Persian.** A large audience (Arabic above all) that waits only on the page's direction and a font. Typing already works.

**Wave 4: Hindi, then Korean, then Japanese, then Chinese.** Each needs new engine work, in rising order of size (4.3, 4.4, 4.5). Japanese and Chinese are very large audiences with strong typing cultures, and they are last only because they cost the most and risk the most.

After that, any of the other 30 languages the site already types can open when it has a reviewer and a kit. The cost of each is then mostly upkeep.

### 9.3 What each language costs

**Build time.** Today's build writes 4,318 pages in a little over 7 minutes, about 87 ms a page, and a release check builds twice (accounts off and on). A language adds its interface pages (about 150 to 250) and its own content pages (about 350 to 500 for a kit: 40 books, the quote lists, the short texts and the lessons), so 500 to 750 pages, or about one minute per language per build. Four languages add about 4 minutes to each build; ten add about 10. The build should therefore take a switch to build English alone, or English and one language, for everyday work, as `OG_SKIP` skips the cards today.

**Page weight.** For a visitor, close to nothing in Latin, Cyrillic and Greek: the page's HTML is the same size give or take the length of the words, the scripts are the same files, the fonts are already split by script, and the catalog for a page's areas replaces sentences that were inside the scripts. The typing page's catalog should stay under 10 KB compressed, and `typing-perf` holds the first keystroke to today's numbers in every language. Arabic, Hebrew and Devanagari add one font file each (6.8).

**The repository.** A catalog of about 120,000 words is about 1 MB per language. A kit of 40 books is 20 to 30 MB of text per language at the size of the English ones (the English library is 925 MB for 1,585 books).

**Upkeep.** This is the real cost, and it never ends:
- Every changed or new English sentence is drafted in every open language in the same commit (minutes of a session's work each) and reviewed later by a person (the standing commitment).
- Every release writes its What's new entry in every open language.
- Calm ceilings exist per language for the pages offered.
- A design that fits in English must be checked in the longest language before it ships.

Four languages roughly doubles the words a release touches; ten languages is a different project from four. The plan therefore opens wave 1, lives with it for some weeks, and measures the upkeep before wave 2.

## 10. Phases and releases

Two tracks run side by side. Track T (typing) ships visible releases from the start. Track I (interface) ships nothing a visitor sees until its fourth phase. Each line is one release unless it says otherwise; each release names only the gates that read what it changes.

### Track T: typing content

| Phase | What ships | What a visitor gets |
|---|---|---|
| T1 | Typographic marks per language in `plain-keys.js`; the plain-letter rule by text language; `LAYOUT_LANG` by hand for national layouts; suggested layouts; AltGr layers on the national layouts | The keyboard shows @ and the euro sign where their keyboard has them; choosing French offers AZERTY |
| T2 | 10,000-word lists for the four wave 1 languages; the filter and 1k lists reviewed by a native reader | Larger, cleaner lists |
| T3 | A census of free texts for the four languages (notes only), then the ingester taught each language's boilerplate | Nothing yet |
| T4 | Books: 40 or more each in Spanish, Portuguese, French and German, one language a release | A library shelf in their language |
| T5 | Quotes found in those books and checked, 500 or more each; a quote board per language | Quotes and a board |
| T6 | Poems and proverbs for each | Short texts |
| T7 | The course for each language, on its layouts, with the accents stage | Lessons from the home row up, in their language |
| T8 | Daily boards for the four right-to-left languages | Boards in Arabic, Hebrew, Persian and Urdu |
| T9 | The same kit for wave 2 | |
| T10 | The larger unit (4.3), then Hindi's list, layout, font and kit | Hindi |
| T11 | Korean composition and its kit | Korean |
| T12 | The input path; Japanese kana by romaji first, then Japanese and Chinese through an input method | Japanese, Chinese |

### Track I: the interface, in stages

The owner's choice of December 11, 2026: go one stage at a time, and execute nothing past stage 1 without a new word.

| Stage | What ships | What a visitor gets | State |
|---|---|---|---|
| 1 | The site made safe for a browser's translator (6.0) | Their browser's translation no longer changes what they type | **Shipped, release 411** |
| 2 | Track T for the first four languages (above) | Books, quotes and a course in their language | Held |
| 3 | Landing pages for one language, Spanish: the home page, the lessons page, the Spanish word list and library pages, each written and reviewed by hand, at `/es/`, with `hreflang` and a sitemap. About ten pages and a few thousand words; no catalog, no extraction. The rest of the site is read through the browser's translator, and the pages say so in one line. | A Spanish speaker can find the site by searching in Spanish | Held |
| 4 | A pause to measure, from the owner's own numbers: did the Spanish pages bring visitors, and did they stay? | A note for the owner | Held |
| 5 | The same landing pages for Portuguese, French and German, if stage 4 says so | Three more ways in | Held |
| 6 | The owner decides on the whole interface. If yes, the phases below. | | Held |

Stage 3 is small on purpose. It tests the one gain a browser's translator cannot give, at a hundredth of the cost of the whole interface, and it commits the site to nothing: ten pages can be kept current by hand, or taken down.

**The whole interface, if stage 6 says yes:**

| Phase | What ships | What a visitor gets |
|---|---|---|
| I0 | The owner's answers to section 11; the English glossary frozen as the source column | Nothing |
| I1 | `util/fmt.js`: numbers, dates, lists and plurals through `Intl`, English output proved identical | Nothing |
| I2 | Written heading ids; logical sides in every stylesheet, proved by pictures; the gate that refuses a physical side | Nothing |
| I3 | The catalog, `t()`, the formatter, the `i18n` and `i18n-identity` gates, the pseudo languages; then extraction, one area a commit, about 60 commits | Nothing |
| I4 | The account service: a catalog message for every code, the language on sign-in mail and push records, shared-link previews | Nothing in English |
| I5 | The language tree in the build (prefixes, sitemaps, the service worker), the language control, the quiet offer, per-language calm and `i18n-pages` | Nothing until a language is switched on |
| I6 | **Spanish opens in full**: tier A and C reviewed, the guide's first sections, What's new from that day, Ask the guide in Spanish | The site in Spanish |
| I7 | Portuguese (Brazil), French and German open, one a release, each when its kit and review are done | Three more languages |
| I8 | A pause to measure: upkeep per release, calm in four languages, what readers reported | A note for the owner, and the decision on wave 2 |
| I9 | Wave 2, one language a release | Six more |
| I10 | The page's direction for right-to-left languages, the Arabic and Hebrew fonts; Arabic, Hebrew and Persian open | Three more |
| I11 | Hindi, Korean, Japanese and Chinese interfaces, each after its typing phase | Four more |

**What is held:** everything but stage 1, by the owner's word of December 11, 2026. When the owner says go, T1 to T3 are the first to start: they depend on no decision in section 11 and are needed whatever is decided about the interface.

**What must not be hurried, if it is ever started:** I3. It touches every file a visitor's page is made from. Its safety is the identity gate, and it should run for a few areas a day, not all in one push.

## 11. Open questions for the owner

Each has a recommendation and its reason. Questions 3 to 5, 8 to 10, 12 and 14 arise only if the whole interface is translated (stage 6); the rest arise sooner.

0. **After release 411, what next?** Recommended: track T for Spanish, then the Spanish landing pages (stages 2 and 3), then measure. Reason: both are useful whatever is decided later, and the landing pages test whether pages in a language bring visitors before the large cost is taken on. The owner has held all of it for now.

1. **Which four languages open first?** Recommended: Spanish, Portuguese (Brazil), French, German, with Spanish as the pilot. Reason: the largest audiences that need no engine, font or layout work, with enough free text for the kit (9.2). Please check this against the site's own numbers first (9.1); they outrank everything here.

2. **Does a language's interface wait for its typing kit?** Recommended: yes, the kit of 5.1 in full. Reason: a translated page that leads to an English library says something untrue, and first impressions in a new language are not made twice. The alternative, opening on words alone, reaches visitors some weeks sooner.

3. **English or translated words in addresses?** Recommended: English (`/es/settings/`). Reason: translated paths multiply 1,009 redirects, 1,137 held anchors, the menus and the service worker by every language, and search engines weigh the page's words far above its path. It can be added later behind redirects; it cannot easily be taken back.

4. **Who translates?** Recommended: a model's draft with full context, then one native reader per language who reviews tier A and C on the built pages and keeps the glossary (7.2). Reason: a draft alone reads like one, and the site's whole character is its voice; a person alone cannot keep pace with a site that ships several releases a day. The owner needs to find and engage one reader for each of the four languages; this is the one part of the plan that no session can do.

5. **How long may a drafted sentence stay unreviewed on a live page?** Recommended: 30 days for tier A, and never for privacy and terms. Reason: it lets English keep its pace while giving the reader a real deadline. A stricter rule (nothing unreviewed, ever) would tie every English change to four people's calendars.

6. **May a language open with letter training as its only course, before its scripted course is written?** Recommended: no for wave 1 (write the four courses, T7), yes from wave 2 on. Reason: the first four set the standard, and their courses are the template the rest reuse.

7. **Is the typing language set from the page's language on a first visit?** Recommended: yes, when nothing is stored: a first visit to `/es/` starts on the Spanish 1,000 words. Reason: it is what the visitor came for, and one press changes it. Nothing a person has chosen is ever changed.

8. **Does "wpm" take each language's own name?** Recommended: yes ("ppm" in Spanish, the German reader offered characters per minute beside it), fixed in each glossary with the reviewer. Reason: the rule is to write the person's unit, and a Spanish typist's unit is not called wpm. The value recorded does not change.

9. **Is the old What's new translated?** Recommended: no; entries from the day a language opens, in that language, and the 428 older ones stay at the English address. Reason: 54,000 words about releases a new reader never saw, and each one would need review.

10. **How much longer may a translated page be?** Recommended: `words` up to 30 percent over the English ceiling, each language's own ceilings below that, lowered as usual; no added controls at all. Reason: it admits what languages need and refuses a loose translation. German on the pseudo language's run will show whether 30 is right before any ceiling is written.

11. **Are runs typed through an input method ranked?** Recommended: on boards of their own, marked, and only after the path has been used for some weeks without boards. Reason: the service cannot replay keys it never sees, and the boards' worth is that every run on them was checked.

12. **May the site read the browser's language list to make its one quiet offer?** Recommended: yes, on the device only, with nothing sent, said plainly on the privacy page, and dismissed for good with one press. Reason: without it a Spanish reader on the English home page may never learn there is a Spanish one. The stricter choice is the footer control alone.

13. **Portuguese for Brazil, for Portugal, or both?** Recommended: Brazil first, Portugal as a small file of differences later, sharing one word list. Reason: the audience in Brazil is many times larger, and the two differ enough in everyday words that one text would read wrong to both.

14. **Does a language close if it cannot be kept current?** Recommended: yes, by a switch, with its pages redirecting to English (7.4, rule 7). Reason: the standard is that an offered language is whole. Saying so now makes the later decision easy.

## 12. Sources for the figures from outside

- W3Techs, "Usage statistics of content languages for websites", the overall ranking of March 15, 2026, and its breakdown for sites using current markup: w3techs.com/technologies/overview/content_language.
- Internet World Stats, "Internet world users by language", March 2020, as tabled in a 2022 paper: pmc.ncbi.nlm.nih.gov/articles/PMC9107624.
- Project Gutenberg's counts by language, from a dataset made from its index of October 2024 (huggingface.co/datasets/laion/Project-Gutenberg); the live counts are on gutenberg.org's language pages and are to be read in the census (T3).
- Wikisource's text counts by language, from Wikimedia's own table: meta.wikimedia.org/wiki/Wikisource/Table.
- The W3C's note on how much longer translated text runs, "Text size in translation": w3.org/International/articles/article-text-size.

These were read on December 11, 2026. The counts of free books are rough and of mixed date; the census in T3 replaces them with counts made by this project's own rules.
