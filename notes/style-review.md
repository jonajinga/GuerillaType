# The site against the Standard Ebooks Manual of Style, 7 November 2026

The owner asked: "Standard Ebooks has an outstanding writers/editors guide. I wonder if we can evaluate our website based on that same style guide. Apply that style guide to all of our modes and even to our own style guide. Come back with recommendations in a plan and ask me questions so I can drive development."

This note is a review and a plan. The owner answered its questions on November 7, 2026; what was done, and what is left, is in "Status" at the end.

## Summary

- **The manual.** The Standard Ebooks Manual of Style, version 1.9.1 (https://standardebooks.org/manual/1.9.1), read in full from its one-page form. Its authors dedicate it to the public domain under CC0 1.0, so we may adopt, adapt or quote any rule without asking or crediting (a credit is polite and costs a line). Where it is silent it defers to the latest Chicago Manual of Style. Most of it is ebook markup (XHTML, epub semantics, file layout, metadata); the parts that bear on us are section 8 (typography), section 7 (poetry, plays, letters, epigraphs, endnotes) and parts of 4 and 5 (semantics, blockquotes, citations).
- **Our guide and the manual mostly agree** where both speak: American spelling, no trailing period on headings, no all-capital headings, tabular numerals in tables, plain abbreviations, and one consistent form for each thing. Our guide is about voice (Strunk and White); the manual is about typography. They barely overlap.
- **Our guide is silent on most of what the manual covers**: quotation marks, punctuation beside a closing quote, ellipses, ranges, titles of works (italics or quotation marks), the serial comma, dates, numbers of four digits or more, "and" against "+" and "&", lists, and how verse, plays, letters and epigraphs are shown. The site shows what silence produces: mixed forms (below).
- **Two real conflicts.** (1) The manual sets em dashes and curly quotes; our guide bans em and en dashes in all copy, and the site sets straight quotes everywhere. (2) The manual spells out numbers up to one hundred; our guide writes numerals for anything counted. For both I recommend keeping our rule for the site's own words, and letting the manual govern how literature is *shown*.
- **The biggest finding is structural.** Every text on the site is stored once, already flattened for typing (straight quotes, "--" or "-" for an em dash, accents folded in most corpora, italics dropped), and that one string is both shown and typed. The manual governs display; typing has its own needs. Today the site cannot show a text the manual's way without a second form, or a display layer over the typed one. Some of that is cheap (curly quotes and accents map one character to one key); some is not (an em dash is one glyph but two keystrokes).
- **The typed texts are not consistent with each other**, which is worth fixing whatever is decided about display: the same Melville sentence is typed "ago--never" in lesson 59 and "ago -- never" in the quote; the ready books type an em dash as "--" 10,758 times and as a single glued hyphen 2,094 times; ellipses come in three forms; verse is run together into prose in some lessons and quotes; 51 chapters open with a word in printer's capitals that the short stories already put into ordinary case.
- **Small defects found on the way**: 99 of 122 poems show "Public domain" where their source should be ("Matthew Arnold · 1867 · Public domain"; on the practice page, "from *Public domain*" in italics); every parable's byline carries "public domain" inside its source; idiom bylines show raw tag slugs ("English idiom · death · old-english"); a dozen messages shown *as the text to type* escape the voice gate, one of them using the banned "custom text".
- **The voice gate passes** (18 of 18; `npm run voice -- --report` lists nothing left). Everything below is beyond what it checks today.
- **The plan** has five phases: write the missing rules into `plans/copy.md` (half a day, after the owner's answers); small, safe fixes with their gates (1 to 2 days); make the typed texts consistent (2 to 4 days, part of it best done with the Standard Ebooks import already decided); let display follow the manual while typing stays plain (about 1 to 2 weeks, in steps); and the site copy's own typography (1 to 2 days).

## How this was done

- **The manual**: one request for the index (which redirects to the current version, 1.9.1) and one for the single-page edition (815 KB), with a plain User-Agent and nothing about the owner. Nothing else was fetched from their site. Their pages carry a hidden link labelled "Following this link will ban your IP for 24 hours" (their bot honeypot, `/honeypot` in robots.txt); it was not followed, and anyone scripting against their site should know it is there. No book file or `/text` address was requested.
- **Our guide**: `plans/copy.md`, CLAUDE.md's "How the site is written", and `scripts/check-voice.mjs`.
- **The modes**: the templates and scripts that show and type each kind of text; the data in `src/data/`; the cleaning and import scripts in `scripts/`; and, for short stories and the Standard Ebooks importer, `origin/task/short-stories` (which merges `task/standard-ebooks`). A census script counted the typographic forms in every corpus and in the 73 ready books (`src/_data/bookDrafts.js` holds back the other 198).
- **The copy**: `OG_SKIP=1` build of `origin/main` (cdd1a65), then a script read the `<main>` text, headings, buttons and labels (aria-label, title, placeholder, data-tip) of 30 pages, about 61,000 words: home, about, FAQ, guide, license, privacy, terms, a page about money (since withdrawn), contact, inbox, offline, lessons, drills, challenges, games, library, quotes, poetry, parables, idioms, settings, stats, your texts, practice, read, search, word lists, why contribute, reviews and a wall of names (since withdrawn). The counts are from patterns, so they are close, not exact; each pattern's examples were read.
- The scripts used are in the session scratchpad, not the repository.

## Part A. Our style guide against the manual

### Where they agree

| Topic | Ours | Manual |
|---|---|---|
| Spelling | American (copy.md:248; check-voice.mjs:58) | en-US for titles (9.4.1); American punctuation (8.7.2) |
| Headings | Sentence case; capitals only for names and abbreviations (copy.md:97) | Section titles not all caps or small caps, no trailing period (8.1.2, 8.1.3). The manual title-cases *titles of works and chapters*, which are names, not site headings, so this is not a conflict |
| All capitals | Not addressed for copy; the site has none in headings | "Text in all caps is almost never correct typography" (8.3.3) |
| One form for one thing | The glossary (copy.md:111 to 138) | The whole manual is one form for each construction |
| Exclamation marks | None in copy (copy.md:99) | Not addressed for editorial text; authors' own are kept |
| Tabular numerals | Used in every stats table (e.g. `css/partials/components/chart.css:47`) | 8.19.1 |
| Ligatures | Folded to letters by the cleaners ("æ" to "ae", `scripts/clean-quotes.mjs:21` to `23`) | Expanded in English (8.6) |
| Typed texts left as written | British spellings, "THE woman" and so on are never checked (check-voice.mjs:34) | Authorial forms kept; archaic printer's forms modernized |

### Where ours is silent and the manual has a sound rule

Each is a rule worth writing into `plans/copy.md`. Where the site already varies, the count is from the copy audit (Part C).

1. **Quotation marks** (8.7.5.1): curly quotes and apostrophes, never straight. The site sets straight ones in all copy: 93 straight double quotes and 625 straight apostrophes against 0 curly double quotes and 1 curly apostrophe in the 30 pages. The one exception in progress: the short stories page writes `&ldquo;...&rdquo;` around an edition's title (`origin/task/short-stories:src/_includes/partials/book-reader.njk:23`). See conflict 2.
2. **Punctuation beside a closing quote** (8.7.2): periods and commas go inside ("American style"). The site does the opposite, 5 times out of 5 where it arises: `such as "Time · 30 s".` (guide), `excluded from "bests".` (terms), `overrides "Space skips words",` (settings). There is a good reason for our way when the quoted thing is a literal label or something to type; the better fix is not to quote labels at all (Question 13).
3. **Ellipses** (8.7.6.1): the one glyph "…". The site's copy uses it in three placeholders ("Search this guide…", "Paste any text here…", "Loading your data…"); the 7 copies of "..." are all inside code samples, which is right.
4. **Ranges** (8.7.7.5): an en dash. Our dash ban rules that out, so the plain-words answer is "to", which the site mostly uses ("from 5 to 3600"). Hyphens still stand for ranges in four places: "5-15%" (stats), "Digits 0-9 then A-Z" (challenges), "Words 26-50" and "Counting 1-50" (lesson titles).
5. **Numbers of four or more digits** (8.8.4): commas every three places. The mode bar's labels say "from 5 to 3600" and "from 1 to 1000" (`src/_includes/partials/practice/typing-shell.njk:146`, `:156`). Years keep no comma (8.8.10.1).
6. **Titles of works** (8.2.11): italics for things that stand alone (books, plays, periodicals, long poems, films); quotation marks for things that are part of something larger (short stories, short poems, essays, chapters, speeches, songs). Our guide says nothing. The site sets every source title in italics on the practice page (`src/assets/js/pages/practice-boot.js:3101`, `from <em>${source}</em>`) and in roman on the detail pages (`src/poem-detail.njk:35`, `src/quote-detail.njk:40`), so the same source looks different on two pages, and short works ("Self-Reliance", "First Inaugural Address", "Song of Myself") would be italic where the manual quotes them. The FAQ names the longest book ("Dombey and Son") in roman.
7. **The serial comma** (Chicago 6.19, which the manual follows): "a, b, and c". The site does both: 169 lists without it against 55 with it. One sentence of the license does each in consecutive bullets: "settings, runs, stats and progress" (`src/license.md:25`) and "Every book, poem, quote, idiom, and parable" (`src/license.md:26`).
8. **Dates.** The manual's examples are American ("Dec 12, 1933", 8.10.4). The site does both: "November 1, 2026" in the inbox; "6 October 2026" in the license (`src/license.md:19`, `:21`), the terms (`src/terms.md:44`) and the FAQ ("before 1 November 2026", `src/faq.md:90`).
9. **"and", not "&" or "+"** (8.7.3 keeps "&" for firm names): "Race & combat" and "Puzzle & memory" (`src/games.njk:40`, `:48`), "Capitalization & shift" and "Numbers & symbols" (stage names, `src/assets/js/engine/course.js:30`, `:33`), 73 of the 500 lesson titles ("Punctuation: comma + period"), 3 drill names ("Hyphens + dashes"), 1 challenge ("Numbers + alphabet"), and "Browser + OS" on the privacy page (`src/privacy.md:59`). Key combinations ("Control + Command + F") and formulas are the right use of "+" and stay.
10. **Abbreviations** (8.9, 8.10): "e.g." and "i.e." in roman, "vs." with a period (Chicago), "etc." The site has "vs" three times and "vs." once, and "e.g." twice where Strunk and White would write "for example". "Copyright (c)" (`src/license.md:15`) is "©" in the manual's terms (8.8.9.1, typographically correct symbols).
11. **Headings end without a period** (8.1.3). One does: "You're offline." (`src/offline.njk:12`).
12. **Lists.** The manual's rule (5.6.1) is markup. Chicago's (6.130) is the useful one: one list, one form; full sentences take periods, fragments do not. The about page's feature list mixes a bold noun phrase running into its sentence ("**Lessons** that introduce the keyboard...", `src/about.md:30`) with a bold heading that is its own sentence ("**Languages and keyboard layouts.** Word lists in...", `src/about.md:36`).
13. **Verse quoted in a line** (8.14.4): lines separated by " / ", each line keeping its capital. The site runs verse into prose and lowers the capitals (Part B).
14. **Citations** (8.17): a quote's source in a `<cite>`; within a blockquote, the cite is its last child. The site's bylines are plain `<p>` elements.
15. **Archaic and printer's forms** (8.3.1, 8.7.4, 8.3.3): archaic capitals, spaced contractions and all-capital openings are normalized; spelling and hyphenation are modernized ("to-day" to "today", their producing guide). This bears on the books (Part B, Question 11).

### Where they conflict

**Conflict 1. Em and en dashes in the site's own words.** Ours: none, anywhere (copy.md:98, decided 16 October; the gate fails on any). The manual: em dashes for parenthesis and interruption (8.7.7.8), en dashes for ranges (8.7.7.5), never spaced, joined with a word joiner.

- *For ours*: the owner decided it; the site is about typing, and a dash cannot be typed on most keyboards, so copy that uses none never teaches a form the typed texts avoid; Strunk and White's plainness favors two sentences or a comma over a dash; it is enforced and finished (0 left).
- *For the manual's*: it is better typography for prose meant to be read, especially in the reading face; ranges read more cleanly as "5–15".
- *Recommendation*: keep ours for site copy. It costs nothing and is already true everywhere. The manual should govern how the *literature* is shown (Question 4), which is a different question.

**Conflict 2. Straight against curly quotes.** Ours: no rule; the site uses straight ones. The manual: always curly (8.7.5.1).

- *For straight*: they are what the reader types; copy that names a key or a string to type must show the straight form; no tooling is needed.
- *For curly*: every serious style guide asks for them; the site's headings and long pages are set in EB Garamond, whose straight quotes look like typewriter marks; the short stories branch has started using curly ones, so the site will drift unless a rule is set.
- *Recommendation*: curly in prose and labels, made at build time so nobody types them by hand; straight inside `<kbd>` and `<code>` and anywhere the reader is told what to type (Question 12).

**Conflict 3. Numbers.** Ours: numerals for anything counted or measured; one to nine may be spelled out in prose (copy.md:101). The manual: spell out zero to one hundred, round numbers and fractions, and any number that starts a sentence (8.8.3).

- *For ours*: an interface is scanned, not read; "60 seconds" and "5 lessons" are faster to take in; numbers next to wpm and percentages are always numerals in the manual too (measurements).
- *For the manual's*: long pages (the guide, the about page) read better with "twenty-eight stages" (the guide already writes that, `src/guide.md:186`).
- *Recommendation*: keep ours, and add the manual's three cheap rules: commas at four digits, never a numeral at the start of a sentence, and one form within a sentence (8.8.3.1).

**Conflict 4 (small). Title case in names.** Ours: no Title Case anywhere (copy.md:97). The manual title-cases titles of works and sections. On the site, 15 of 17 game names are in Title Case ("Catch the Word", "Word Shooter", `src/_data/games.js`), and the voice gate does not check case at all (the Title Case check listed in copy.md:174 was never built). Theme names ("Rose Pine Moon") are their authors' names and stay. *Recommendation*: treat a game's name as a name and say so in copy.md, or rename them in sentence case (Question 14).

**A stale reference.** copy.md:67 cites `posts/why-no-emdash.md` as the source of the typed-text dash rule; the blog was removed on 31 October (commit be1a9a7). The reasoning should move into copy.md.

## Part B. How each mode shows and types its text

### The pipeline today: one string, shown and typed

Every text is flattened for typing once, when its data is made, and the flat form is both shown and typed:

| Path | Em dash | En dash | Curly quotes | Ellipsis | Accents | Italics |
|---|---|---|---|---|---|---|
| Books, Gutenberg ingest (`scripts/ingest-books.mjs:267` to `278`) | `-` (one hyphen) at line 270; Gutenberg's own `--` passes through | `-` | straight | `...` | folded (line 274) | `_x_` marks stripped (line 278) |
| Quotes, poems, idioms (`scripts/clean-quotes.mjs:27`, `clean-poetry.mjs:42`, `clean-idioms.mjs:36`) | `--` | `-` | straight | `...` | folded in the text, kept in author names | n/a |
| Your texts (`src/assets/js/engine/import-parsers.js:34` to `45`, `custom-text.js:82`) | `--` | `-` | straight | `...` | **kept** (NFC) | dropped |
| Short stories and the Standard Ebooks importer (`origin/task/short-stories:scripts/import-standard-ebooks.mjs:110`, `typeable()`) | `--` | `-` | straight | `...` | folded | tags dropped; printer's opening capitals put in ordinary case |
| Word lists (`src/data/words/`) | n/a | n/a | n/a | n/a | **kept** (they are the languages) | n/a |

The typing page then compares keystroke to character. "Lazy mode" (`src/assets/js/engine/typing-engine.js:652` to `663`) folds accents on both sides *for the comparison only*, so a text can show "café" and accept "cafe". The typeable census (`scripts/check-typeable-census.mjs`, its rule at the top) bans every non-ASCII punctuation mark or symbol from the typing page and allows any letter in any script.

So: accents are already a display choice, not a typing one, wherever a text keeps them; the cleaners fold them anyway. Quotes and dashes are a typing choice baked into the stored text.

### What is shown, mode by mode

**Books** (`src/library-detail.njk`, the reader; the practice page). Title in the page heading, author and year in a byline with a middle dot (`library-detail.njk:26` to `28`). Chapter titles as written in the source, mostly title case ("Marley's Ghost") or "Chapter 3" (1,146 worded and 803 labelled titles in the ready books). The text is the typed form. In the 73 ready books (162,354 paragraphs, 35.1 million characters):

| What | Count | Manual |
|---|---|---|
| Em dash as `--` | 10,758 | 8.7.7.8: "—", unspaced |
| Em dash as a single hyphen glued to punctuation (`head:-the`, `prison,-the`) | 2,094 | Reads as a hyphen; this is the ingest's `-`, and it is wrong by any rule |
| Ellipsis as `...` / `. . .` | 387 / 531 | 8.7.6.1: "…" |
| Opening word in printer's capitals ("MARLEY was dead", "IT was broad daylight") | 51 | 8.3.3: ordinary case. The stories import already does this |
| Runs of capitals in the text ("EAT ME", "OMER, DRAPER, TAILOR") | 333 | 8.3.3: ordinary case in small caps (`<b>`); for typing, capitals are fine practice |
| "to-day", "to-morrow" and the like | 1,628 | SE modernizes ("today") |
| Scene breaks typed as `* * * * *` or `*****` | 77 | `<hr/>`, nothing typed |
| Footnote markers `[1]` typed in the text | 25 | Endnotes as pop-ups; nothing typed (7.10) |
| Editorial brackets typed ("[The record is indistinct for three words.]") | 17 | Kept as the author's; fine |
| `&c.` | 65 | 8.9.3: "etc." |
| Accented letters left | 6 (Kim's "būt"; the rest were folded) | Kept, with `xml:lang` (5.3) |
| Italics | none survive (`_x_` marks stripped; 0 left in ready books) | `<i>`/`<em>` (8.2) |

Plays and verse are mostly in the drafts today. In the Standard Ebooks pilot, a play's speech is typed "HAMLET. To be, or not to be..." and a stage direction "[Exit.]"; the manual sets personas in small caps, never italic, and stage directions in italics in parentheses (7.6.3, 7.6.6). A verse paragraph keeps its lines with `\n`, which the manual's stanza form (7.5) matches. Letters and epigraphs are kept as plain paragraphs (pilot note, "What the importer does not yet handle").

**Short stories** (`origin/task/short-stories`). Typed and shown like books, from Standard Ebooks where they have the story. The page names the edition and, where the edition titles it differently, quotes the title in curly quotes: "where it is titled “The Telltale Heart”", which follows 8.2.11.3 for a short story. The collection is named in roman ("Text from Short Fiction"), where the manual would italicize a book. The first-publication field ("The Pioneer, Vol. 1, Iss. 1, 1843") names a periodical, which the manual italicizes. Em dashes are `--` ("True!--nervous--very, very dreadfully nervous").

**Poems** (`src/poem-detail.njk`). The best of the modes for shape: one `<p>` per line, blank lines kept as stanza breaks (`poem-detail.njk:42`, `:43`), typed with the lines kept. Against the manual:

- **The byline is wrong for 99 of 122 poems.** Their `source` is the string "Public domain" (`src/data/poetry.json`, e.g. line 20), so the page reads "Matthew Arnold · 1867 · Public domain" and the practice page reads "from *Public domain*". The source should name the collection or periodical, or be left out; the rights belong on /license/.
- Titles of collections are roman on the page and italic on the practice page (Part A, 6).
- Excerpts are marked in the title in three ways: "(excerpt)", "(opening)", "(closing)". The manual marks removed lines inside a poem with a vertical ellipsis line (7.5.7); a label in the title is fine for us, but one word would be clearer.
- First-line titles keep the poet's capitals ("A narrow Fellow in the Grass"), which is right for Dickinson.
- Each line is its own `<p>`, and the stanza gap is an empty paragraph holding a no-break space; the manual's form is a `<p>` per stanza with a line per `<span>` (7.5.1 to 7.5.3), which a screen reader reads as one stanza, not as a string of one-line paragraphs.
- `--` stands for the em dash 126 times, 52 of them spaced (" -- "), the rest closed.

**Quotes** (`src/quote-detail.njk`). The quote is the page's `<h1>`, with no quotation marks, and the author follows in a byline (`quote-detail.njk:40`). The manual would set it as a `<blockquote>` with a `<cite>` (5.8, 8.17.3); it prefixes a citation with an em dash (8.17.2) except in epigraphs, where the source is set in small caps without a dash (7.4.5.1). Our dashless byline is the epigraph form, which suits the dash rule. Of 441 quotes, 30 name a source, all shown in roman on the page and italic on the practice page, whatever kind of work it is (a book, a play, an essay, a speech). Ten use `--`, all spaced (" -- "). Quoted verse is run into prose: "Two roads diverged in a wood, and I -- I took the one less traveled by" (`q-frost-road`), "I'm Nobody! Who are you? Are you -- Nobody -- too?" (`q-emily-dickinson-bird`); 8.14.4 would write "Two roads diverged in a wood, and I— / I took the one less traveled by". Accents are folded in the text and kept in the 13 author names that have them (`clean-quotes.mjs:24` to `26` says why).

**Parables** (`src/parable-detail.njk`). Title, then the source as the byline, then the text in one `<p>` (`parable-detail.njk:33`, `:36`), then the moral. Every source carries its rights in parentheses: "Three Hundred Aesop's Fables (translated by George Fyler Townsend, 1867; public domain)". The manual's form is the book title in italics and the translator named plainly: *Aesop's Fables*, translated by V. S. Vernon Jones (1912). The rights note belongs on /license/, as for poems. 1,172 straight double quotes for dialog.

**Idioms** (`src/idiom-detail.njk`). The idiom is the `<h1>`, its meaning follows, and the byline lists tags as their slugs: "English idiom · death · old-english" (`idiom-detail.njk:37`). The slugs should be words ("Old English") or left out; an idiom quoted in running copy is a phrase used as a phrase, which the manual quotes (8.2.10.3).

**Lessons** (`src/_data/lessons.js`). The literal texts are typed as written, and they are the least consistent corpus:

- The same sentence in two forms: lesson 59 types "Some years ago--never mind how long precisely--having" (closed), and the quote `q-call-me` types "Some years ago -- never mind how long precisely -- having" (spaced). Lesson 71 (Poe) and 77 (AP style) use spaced " -- ".
- Verse is run together in some and kept in others. Lesson 71, "The Raven": "weak and weary, over many a quaint and curious volume" (Poe's line begins "Over"); lesson 72, "The Road Not Taken": "and sorry I could not travel both and be one traveler" ("And"); lesson 66, Whitman. Lesson 160, Kipling's "If", keeps its lines with `\n`. The manual's rule for verse on one line keeps each line's capital (8.14.4).
- Lesson 479 is titled "Em-dash vs en-dash" and types neither: "Pages 100-150 are missing -- check with the librarian." The title should say what it teaches (typing dashes as hyphens), and the manual and Chicago write "em dash" without a hyphen.
- Lesson 75 types "×", "π", "²", "√", "≈" and "φ", symbols the typeable census bans elsewhere. That may be intended (a symbols lesson), but it should be written down.
- Lesson titles name works plainly ("Austen: Pride and Prejudice", "Wilde: Dorian Gray"), sometimes shortened ("Carroll: Alice's Adventures") or not the work at all ("Doyle: Sherlock Holmes" types "A Scandal in Bohemia"). As labels they need no italics; the shortened ones should be the real title.
- Several speech and essay lessons are after 1930 (Sagan, Havel, Churchill, Mandela). That is a rights question, already listed in `plans/lessons.md:45` and `:165`, not a style one.

**Drills, word lists and games.** Generated words and fragments, no titles or attributions inside the text. Word lists keep every accent, which is right (a French list must type French). Punctuation Storm's fragments use `--` and `...` (`src/assets/js/engine/punct-fragments.js`), in line with the books. Game names are Title Case (Part A, conflict 4). Nothing in the manual bears on the typed words here; the copy around them is in Part C.

**Your texts.** Kept closest to the source: accents and line breaks survive (`custom-text.js:82` to `117`), smart punctuation is flattened, scanner noise is cleaned. That is the model the library could follow: keep what can be typed, map only what cannot.

### Where display could follow the manual while typing stays plain

Ordered from cheap to costly.

1. **Correct the data that is simply wrong** (bylines, tags, glued hyphens, printer's capitals). No display change; Phase 1 and 2.
2. **Pages that are only read.** The book reader, the poem, quote and parable pages and the story pages are shown, not typed (typing happens on the practice page). Their text can be set at build time with curly quotes and apostrophes, "…" and, if the owner wishes, "—" for `--`, by a filter that knows the typed form. The practice page keeps the typed form. The cost is that a reader sees "—" on the page and "--" when they press Type; the guide would say so in a sentence.
3. **One character for one key on the practice page.** A curly quote or apostrophe is one character standing for one key, as an accented letter is. The renderer can draw "’" where the text holds "'", and draw "é" where the text holds "é" while the engine accepts "e" (lazy mode's comparison, `typing-engine.js:658` to `663`). This needs the text to keep its accents (Question 6) and a smart-quote pass that decides open or close from context, which is reliable for double quotes and needs care for apostrophes before a word ("'tis", "'em").
4. **One glyph for two keys.** An em dash typed as `--` or an ellipsis typed as `...` cannot be drawn as one glyph without the cursor stepping through hidden characters. Either keep showing what is typed (simplest, and honest), or teach the engine that "—" is satisfied by "-" or "--" (a change to the comparison and to every speed count, since a character is no longer a keystroke).
5. **Markup from Standard Ebooks.** Their books carry italics, small caps, personas, stage directions, letters, epigraphs and verse indentation as markup. The importer drops the tags (`origin/task/short-stories:scripts/import-standard-ebooks.mjs`, mapping table in `notes/standard-ebooks.md` on that branch). Keeping them as ranges beside the plain text (start, end, kind) would let the reader and the practice page set italics, small-caps personas and italic stage directions exactly as the manual does, while the typed text is unchanged. This is the step that makes the library look like Standard Ebooks; it is worth doing once their books replace ours, not before.

## Part C. The site's copy: a sample audit

30 pages, about 61,000 words of shown copy (the guide 10,541 and settings 11,046 are the largest). The voice gate passes everywhere; these are the things it does not check.

| Pattern | Count | Examples | Rule |
|---|---|---|---|
| Straight double quotes in copy | 93 (0 curly) | guide, FAQ, terms | Manual 8.7.5.1; ours silent |
| Straight apostrophes in copy | 625 (1 curly) | everywhere | Same |
| Period or comma outside a closing quote | 5 (0 inside) | `such as "Time · 30 s".` | Manual 8.7.2 |
| Lists without a serial comma / with one | 169 / 55 | `src/license.md:25` / `:26` | Ours silent; Chicago |
| Middle dot as a separator | 201 lines | bylines, "Goal: 40 wpm · 95% accuracy" | Fine; not in the manual |
| "+" for "and" (pages / catalogs) | 21 lines / 77 names | "Browser + OS", "Punctuation: comma + period" | Plain words |
| "&" for "and" | 4 headings | `src/games.njk:40`, `:48` | Manual 8.7.3 |
| Numeral 0 to 100 before a word | 97 | "29 typing fonts" | Allowed by ours, not by the manual |
| Four-digit numbers without a comma | 2 | "5 to 3600", "1 to 1000" | Manual 8.8.4 |
| Hyphen for a range | 4 | "5-15%", "Words 26-50" | Use "to" |
| Dates, day month year / month day year | 4 / 3 | license, terms, FAQ / inbox | One form |
| "vs" / "vs." | 3 / 1 | lesson titles / stats | One form |
| Arrow "→" for a path | 35 in page sources | "Settings → Export JSON" | Not in the manual; Chicago writes "Settings > Export" or words. Fine as is, worth a rule |
| Heading ending in a period | 1 | "You're offline." | Manual 8.1.3 |
| Title Case in headings / buttons | 0 / 6 (all theme names) | | Agrees |
| Exclamation marks in copy | 0 | (14 hits are all typed samples or lists of keys) | Agrees |
| Ellipsis glyph / three periods | 3 / 7 (all 7 in code) | placeholders | Agrees with the manual |
| Hard-coded counts beside computed ones | 2 | "31 keyboard layouts", "29 typing fonts" (`src/about.md:36`, `:37`), true today, beside a computed count | CLAUDE.md: computed or left out |
| A breezy aside | 1 | "If you're genuinely that fast (legend)" (`src/faq.md:84`) | copy.md rule 10 |
| Messages shown as the text to type, unchecked by the gate | 12 | `practice-boot.js:1291` "Add a custom text on the /custom/ page first." (banned term, a path for a place); `:1376` "Lesson not found." (no next step); `:1440`, `:1459`, `:1480` | Rules 18 and 20; gate area F reads toasts, dialogs and `throw`, not `return` |

The inbox's three announcements were read in full: they keep the voice, date themselves "November 1, 2026", and need nothing but the date rule.

## Part D. The plan

Each step changes its gate in the same commit as the sentences it pins, and is checked in both builds (`GT_ACCOUNTS=1` and off). Estimates are working days.

### Phase 0. Decide, then write the rules down (half a day, after the answers)

1. The owner answers the questions below.
2. Add a "Typography" section to `plans/copy.md` with the rules chosen: quotation marks, punctuation beside quotes, ellipses, ranges, numbers, dates, titles of works, "and", lists, abbreviations, headings, and a short "texts you type" section (one dash form, one ellipsis form, verse keeps its lines, what is dropped from typing). Name the manual (version 1.9.1, CC0) and Chicago as the fallback where copy.md is silent. Move the dash rationale from the removed post into it. Update CLAUDE.md's summary in the same commit.

### Phase 1. Small, safe fixes (1 to 2 days)

| Step | Files | Gate that pins it |
|---|---|---|
| Poems: take "Public domain" out of `source` (99 poems); name the collection or periodical where known, else nothing | `src/data/poetry.json`, `scripts/clean-poetry.mjs` | `check-poetry`: no byline or caption says "Public domain" |
| Parables: split `source` into title, translator and year; drop the rights note from the byline | `src/data/parables.json`, `scripts/import-aesop-parables.mjs`, `parable-detail.njk` | `check-parables` |
| Idioms: show tags as words, or not at all | `idiom-detail.njk` | `check-idioms` |
| One treatment of source titles on the detail pages and the practice caption (Question 9) | `poem-detail.njk`, `quote-detail.njk`, `practice-boot.js:3101`, `typing-shell.njk` early script | `check-voice` area H, plus a check in `check-quotes` |
| "and" for "&" and "+" in copy and catalog names (77 names, 2 headings, 2 stage names, 1 privacy line) | `lessons.js`, `drills.js`, `challenges.js`, `games.njk`, `engine/course.js:30`, `:33`, `privacy.md:59` | `check-voice`: new rule, " + " or " & " between words, with an exact allow list for key combinations and formulas |
| One date form (Question 10) | `license.md`, `terms.md`, `faq.md` | `check-voice`: new rule |
| Commas in four-digit numbers; "to" for ranges | `typing-shell.njk:146`, `:156`, stats, challenges, lesson titles | `check-voice`: new rules |
| "You're offline" without the period; "vs." one way | `offline.njk`, lessons, stats | `check-voice`: heading rule |
| Messages returned as the text to type: rewrite the 12 and bring them under the gate | `practice-boot.js:1283` to `1480` | `check-voice` area F reads `return "..."` in `buildText` |
| Lesson 479's title; the shortened lesson titles of works | `lessons.js` | `check-voice` area I (exact titles in `check-course` if pinned there) |
| Build the Title Case check copy.md promised (copy.md:174), with the game names as the owner decides | `check-voice.mjs` | itself |

### Phase 2. One form for each thing in typed texts (2 to 4 days)

| Step | Scope | Gate |
|---|---|---|
| One em dash form (Question 3): fix the 2,094 glued hyphens in the ready books against their Gutenberg sources, and the spaced `--` in quotes, poems and lessons | ready books, `quotes.json`, `poetry.json`, `lessons.js`; `ingest-books.mjs:270` so it cannot recur | new node-only gate `check-typed-text`: no glued "x;-y", no " -- " if closed is chosen |
| One ellipsis form, `...` (531 spaced) | ready books | same |
| Printer's capitals at a chapter's opening into ordinary case (51), as the stories already do | ready books, `ingest-books.mjs` | same, plus `book-chapters` |
| Verse keeps its lines in lessons and quotes (Question 7) | lessons 66, 71, 72 and the like; verse quotes | `check-quotes`, `check-course` |
| Drop scene breaks (77), footnote markers (25) from typing; show a scene break as a gap | ready books; reader and practice page | `check-typed-text`, `book-reader` |
| Accents (Question 6): stop folding in the cleaners and ingest; turn lazy matching on for library texts | cleaners, ingest, the SE importer, `typing-engine.js` | `typeable-census` (letters are already allowed) and a new check that "é" is accepted for "e" where lazy is on |

Saved marks: steps that only change characters inside a paragraph keep every mark (the structure fingerprint counts paragraphs). Dropping a scene-break paragraph changes the count and clears that chapter's marks by the existing rule; do it with the Standard Ebooks replacement, which clears them anyway, unless the owner wants it sooner. 60 of the 73 ready books are due to be replaced by Standard Ebooks editions (`notes/standard-ebooks.md` on `task/short-stories`), so the book steps can be limited to the 13 that stay and to the importer.

### Phase 3. Display follows the manual, typing stays plain (about 1 to 2 weeks, in steps)

1. **Titles of works** (1 to 2 days). Give each source a kind (book, periodical, play, long poem; or story, short poem, essay, speech, chapter) in the data, and one Nunjucks macro and one script function that set it in `<cite>` with italics or curly quotes. Covers the quote, poem, parable and story bylines, the practice caption, the FAQ's computed book title, and the story page's "Text from ..." line. Gate: `check-quotes`, `check-poetry`, `check-parables`, `check-short-stories`.
2. **Semantics** (1 day). Quote pages as `<figure><blockquote>` with the source in `<figcaption>`/`<cite>`; poems as one `<p>` per stanza with a line per `<span>` (manual 7.5); the parable text in its paragraphs. Screen reader hand test in `notes/screen-reader-hand-tests.md`; `check-screen-reader`.
3. **Read-only pages set typographically** (2 to 3 days, if Question 4 says so). A build filter for the book reader, story, poem, quote and parable pages: curly quotes and apostrophes, "…", and "—" for `--`. The practice page is untouched. Gate: `book-reader` and `check-item-pages` compare the shown text with the typed text after the same mapping, so the two cannot drift.
4. **The practice page draws one-to-one forms** (2 to 3 days, if Question 5 says so): curly quotes and apostrophes, accented letters, accepted from the plain key. `check-typing-perf` for the hot path; `typeable-census` unchanged, because what is typed is unchanged.
5. **Markup from Standard Ebooks** (4 to 6 days, after their books are in): keep italics, small caps, personas, stage directions, letters and epigraphs as ranges beside the text; set them in the reader and the practice page as the manual does (epigraphs italic with the source in small caps; personas in small caps; stage directions italic). Gate: `book-reader`, a new fixture from the pilot's Hamlet.

### Phase 4. The site's own typography (1 to 2 days)

1. Curly quotes and apostrophes in prose and labels by a build step (a markdown-it rule or Eleventy transform that turns only quotes, never dashes, and skips `code`, `kbd`, `pre`, attributes that hold code, and the typed texts), if Question 12 says so. Gate: `check-voice` fails on a straight quote in prose of a finished area.
2. Quoted interface names become bold or `<kbd>`, which ends the punctuation-beside-quotes question (Question 13).
3. Serial comma, lists, abbreviations and the arrow, as decided. The serial comma and list form are hard to gate reliably; check them by reading, area by area, as copy phase 3 did, with `npm run voice -- --report` listing candidates.

## Questions for the owner

1. **Which guide governs what?**
   (a) Ours only; the manual is background reading.
   (b) Ours for the site's own words; the manual for how literature is shown; Chicago where both are silent.
   (c) The manual everywhere, our dash ban included.
   *Recommendation: (b).* It keeps every decision you have made and fills the gaps with rules you do not have to invent.

2. **How far should display and typing separate?**
   (a) Not at all: what you see is what you type, tidied (Phases 1 and 2 only).
   (b) Read-only pages set typographically; the practice page shows what you type.
   (c) Also one-to-one forms on the practice page (curly quotes, accents).
   (d) Also em dashes and italics on the practice page, with the engine accepting the plain keys.
   *Recommendation: (a) now, then (b) and (c).* (d) changes what a keystroke means for speed and is not worth it yet.

3. **How is an em dash typed?**
   (a) `--` closed up, as most of the books and the stories have it.
   (b) ` -- ` with spaces, as the quotes and some lessons have it.
   (c) A single `-`, as the Gutenberg ingest made it.
   *Recommendation: (a)*, and fix the 2,094 single hyphens and the spaced forms to match.

4. **On pages that are only read (book reader, story, poem, quote and parable pages), show the em dash as "—"?**
   (a) No, show `--` everywhere, as typed.
   (b) Yes, with a sentence in the guide that an em dash is typed as two hyphens.
   *Recommendation: (b) if you choose 2(b) or beyond; otherwise (a).*

5. **Curly quotes and apostrophes on the practice page, typed with the plain key?**
   (a) No. (b) Yes.
   *Recommendation: (b), after Phase 2.* The key is the same; only the drawing changes.

6. **Accented letters in the library, quotes, poems and stories.**
   (a) Fold them, as now ("tete a tete").
   (b) Keep them as written, and accept the plain letter in library texts (lazy matching on by default there, off for word lists in other languages).
   (c) Keep them and require the accented key.
   *Recommendation: (b).* It is what Standard Ebooks gives us, what your texts already do, and it costs typists nothing.

7. **Verse in lessons and quotes.**
   (a) Keep its lines, as the poems do.
   (b) One line with " / " between lines, capitals kept (the manual's form for verse quoted in prose).
   (c) As now, run together.
   *Recommendation: (a).* Typing " / " is not what the poet wrote either.

8. **Titles of works.**
   (a) The manual's rule: italics for books, plays, periodicals and long poems; quotation marks for stories, short poems, essays, speeches and chapters. In bylines, captions and prose; not in page headings or menu labels.
   (b) Plain everywhere.
   (c) Italics for every source, as the practice caption does now.
   *Recommendation: (a).*

9. **The source line on poems and parables.**
   (a) Name the collection or periodical and the translator; rights only on /license/.
   (b) Leave out the source unless it is a named book.
   *Recommendation: (a).* "Public domain" is not a source.

10. **Dates on the site.**
    (a) "November 7, 2026". (b) "7 November 2026".
    *Recommendation: (a)*, American, as the inbox already writes them. Notes and the changelog can stay as they are.

11. **Printer's forms in the books.**
    (a) Put opening capitals into ordinary case, as the stories do; keep the spelling.
    (b) Also modernize "to-day" and the like, as Standard Ebooks does.
    (c) Leave everything as printed.
    *Recommendation: (a)* for the books that stay Gutenberg; (b) arrives on its own with the Standard Ebooks editions.

12. **Curly quotes in the site's own copy.**
    (a) Straight, as now.
    (b) Curly in prose and labels, made at build time; straight inside `<kbd>` and code and wherever you are told what to type.
    *Recommendation: (b).*

13. **Interface names in copy ("press "Time · 30 s"").**
    (a) Bold or `<kbd>`, no quotation marks, which also settles where a period goes.
    (b) Quotation marks with the manual's American punctuation.
    (c) Quotation marks with punctuation outside, as now.
    *Recommendation: (a)*; the guide already bolds button names in most places.

14. **Game names in Title Case ("Catch the Word").**
    (a) They are names; keep them and write the exception into copy.md.
    (b) Sentence case, by rule 13 ("Catch the word").
    *Recommendation: (a).*

15. **The serial comma.**
    (a) Always (Chicago, the manual).
    (b) Never (AP).
    *Recommendation: (a).* The site is closer to (b) today, so this is the larger edit; it removes ambiguity in lists like "settings, runs, stats and progress".

16. **"and" against "+" and "&" in labels and lesson names.**
    (a) "and" everywhere in copy; "+" only for key combinations and formulas.
    (b) Allow "+" in short labels such as lesson titles.
    *Recommendation: (a).*

17. **Numbers in copy.**
    (a) Keep rule 17 (numerals for anything counted), adding commas at four digits, "to" for ranges, and no numeral at the start of a sentence.
    (b) The manual's rule: spell out to one hundred in prose.
    *Recommendation: (a).*

18. **Gates.**
    (a) New copy rules in `check-voice`; a new node-only `check-typed-text` for the typed corpora (dash form, ellipsis form, no glued hyphens, no printer's capitals, no scene-break paragraphs).
    (b) Only by review.
    *Recommendation: (a).* Each rule lands with its fixes, in the same commit.

19. **Thank Standard Ebooks for the manual?** Their CC0 asks for nothing.
    (a) A line in `plans/copy.md` only.
    (b) Also a line on /license/ beside the credit for their books.
    *Recommendation: (a)*; the books' credit on /license/ already names them.

## Status, November 7, 2026 (after the owner's answers)

The owner answered all nineteen questions, with one change: stored texts keep their real dashes, and a hyphen types an em or en dash (one key for one character). The rules are in `plans/copy.md`, Typography, and CLAUDE.md's summary. Branch `task/style-review`, which also merges `task/wave6`.

Done:

- **Phase 1.** Poem and parable source lines, idiom tags, the twelve messages shown as the text to type, "and" for "+" and "&", "vs.", ranges, commas from four digits, American dates, "©", headings without a period, lesson 479's title. Gates: `check-voice` (new rules and a headings section), `check-poetry`, `check-parables`, `check-item-pages` section M.
- **Phase 2.** `engine/plain-keys.js`: a hyphen types any dash, ' and " type curly quotes, and a plain letter types an accented one in a book, story, quote, poem, parable or idiom. "--" for a dash is accepted: the second hyphen is set aside, unlogged. Literature keeps its characters: the Project Gutenberg books from their files (`scripts/typeset-texts.mjs`), the Standard Ebooks editions and the short stories from their importers, the short collections and the literary lessons by rule. Verse keeps its lines in lessons and quotes. Gate: `check-typed-text`.
- **Phase 3.** Pages that are only read show "…" and chapter titles with real dashes and curly quotes (`util/typeset.js` readingForm); titles of works in italics or quotation marks in bylines and captions.
- **Phase 4.** Curly quotes in the site's own words at build time (the `curly-copy` transform in `eleventy.config.js`); `check-voice` section L reads the build. The serial comma across the pages; interface names in bold.
- **Lessons.** Nine texts still under copyright were replaced with public-domain ones in the same places: 154, 269, 294, 450, 451, 455, 456, 495 and 500. `check-typed-text` section G keeps them out.

Left, and why:

- **Semantic markup** (quotes as `<blockquote>` with `<cite>`, a poem's stanzas as one `<p>` with a line per `<span>`): not started. It changes what screen readers announce and what several gates read, and needs the screen reader hand tests.
- **Italics, small caps and stage directions from the Standard Ebooks markup** (phase 3, step 5): not started. The importer still drops the tags.
- **Curly quotes in messages written by scripts** (toasts, the results card, the stats page): the build transform reads pages, not scripts, so these still have straight apostrophes.
- **Chapter titles of the Project Gutenberg books** keep their old forms in the data, because they are the book's fingerprint; they are set for display.
- **Quotes still under copyright**: `notes/quote-copyright-audit.md` lists 204 to remove and 40 to check; all are still live and wait for the owner. The lessons were scanned in full: besides the nine replaced, the post-1930 texts left are US government works (FDR, JFK, Eisenhower, Reagan) and UN and Geneva texts (the Universal Declaration, the UN Charter, Common Article 3), which their makers let anyone reproduce.
