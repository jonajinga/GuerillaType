# Modes and content: a plan to grow them

Written 9 November 2026, at the owner's request. Nothing here is built yet. Decided work moves into [TODO.md](../TODO.md) a phase at a time.

## Where they stand

The library holds 1,560 books, 597 short stories, poems, fables and parables, idioms, 452 speeches, 1,054 songs, 964 rhymes, 43 tongue twisters, 245 self-talk lines, 388 facts, 3,904 quotes, and Wikipedia in English. Practice has 500 lessons, 250 drills, 539 challenges in 145 ladders, 4 games with 13 modes, word lists in 38 languages, 20 code lists, and your texts. Paused branches (TODO 0a) add the letters mode, random typing from your own word list, 983 book passages as quotes, seven more languages and spoken words.

## The rules this plan keeps

- Every text is public domain (published in 1930 or earlier, or a US federal work), written for the site, or under a license that allows it, with credit. Wording is copied from a dated printing and checked word for word.
- Leave out anything that demeans a group, and keep no list of what was left out. No content notes.
- The word filter applies to word lists, lessons, drills and games, and to anything the site writes; never to public-domain texts or a person's own texts.
- **The file budget.** The site is near Cloudflare's limit of 20,000 files, and the gate holds it under 19,000. Every new collection uses the list model: one list page, items in JSON, opened in the reader at `/read/?<kind>=<id>`, one shared preview card per kind. No page per item.
- Accounts are optional and lock nothing; what a person brings stays on the device unless they sync it.
- No third-party scripts; no copying of code, data or wording from another project unless its license allows it and it is credited, and none from GPL or AGPL code.

## 1. New collections of public-domain text

Each one follows the songs and rhymes model: an import script with a pinned source, a list page with the shared list controls, the reader, place kept to the character, marks, highlights and notes, Stats under its own mode name, a gate, and credits on the license page.

- **Plays.** Shakespeare, Marlowe, Jonson; Ibsen, Chekhov, Strindberg and Molière in translations printed in 1930 or earlier; the Greek dramatists in old translations. Typed by scene. Character names and stage directions are kept, so a scene trains capitals, colons and brackets.
- **Letters and diaries.** Lincoln, Abigail and John Adams, Jefferson, Keats, Darwin, Pepys, Dorothy Wordsworth. One letter or one diary day per item.
- **Founding and legal documents.** The Declaration of Independence, the Constitution and its amendments, the Federalist Papers, Magna Carta in an old translation, and opinions of the US Supreme Court. Federal works are public domain at any date, so this collection can grow for years.
- **Myths, legends and fairy tales.** Grimm and Andersen in old translations, Andrew Lang's colored fairy books, Bulfinch's mythology, Norse and Celtic tales.
- **Science writing.** Darwin, Faraday's *The Chemical History of a Candle*, Huxley, Tyndall, and early writing by NASA, NOAA and other federal agencies.
- **Recipes.** Fannie Farmer (1918) and other cookbooks of 1930 or earlier: fractions, measures, times and temperatures.
- **First lines and last lines.** *(Built in release 27, 13 November 2026.)* The first and last sentences of every book already on the site, built from the texts at build time. Two new lists, almost no new data.

## 2. Practical skills

- **Numbers and data entry.** Numpad drills; prices, dates, times, phone numbers and invented addresses (generated, never real); short forms and spreadsheet rows typed field by field with Tab. Stats show speed in keys per hour as well, the measure data-entry tests use.
- **Real code.** Short complete programs in each of the 20 code languages, written for the site or taken from permissively licensed projects with credit, with indentation kept. Uses the code settings (unindent on Backspace).
- **Technical text.** Markdown, HTML, SQL, regular expressions and shell commands, each a list of realistic lines.
- **Vocabulary for work.** Medical, legal and office terms, from public-domain dictionaries or written for the site, as word lists and short passages.

## 3. Modes that train more than speed

- **Dictation.** *(Built in release 26, 13 November 2026, for quotes and word lists.)* The browser's own voice reads a sentence and the person types what they heard, with the text hidden until the end. Built on `task/speech-hands`. Works with every text kind and language the browser can speak; says plainly when it cannot.
- **Typing along with a recording.** LibriVox recordings of our public-domain books are public domain too. The person types while the narrator reads, at the narrator's pace, with the text shown or hidden. Each recording's chapters are matched to the book's chapters by hand or by timing data. Audio is streamed from the Internet Archive, which hosts LibriVox, so it adds no files here; the guide says the audio comes from there.
- **From memory.** A sentence shows for a few seconds, then hides; the person types it from memory. The time it shows shortens as they improve.
- **Proofreading.** A passage arrives with planted mistakes (spelling, doubled words, wrong punctuation), and the person types it corrected. Scored on fixes made and on new mistakes.
- **Definitions.** *(Built in release 90, 17 November 2026, as Dictionary mode, with three kinds of English word list from the same dictionary; plans/boards.md, "Release 90, Webster's words and Dictionary mode".)* Webster's 1913 dictionary is public domain. Type a word and its definition; words missed come back on a spaced schedule, kept on the device.
- **Flashcards.** Import an Anki deck or a list of question and answer pairs, then type the answers. Kept on the device like your texts, never filtered, never uploaded unless the person syncs.
- **Translation pairs.** Public-domain books printed with the original and an old translation side by side. Read one language, type the other.

## 4. Courses and paths

- **The beginner course**, phases 2 to 4 of [the lessons plan](lessons.md): a placement test, stars, rising targets, and lessons that follow the layout.
- **More courses:** one-handed (left and right), the numeric keypad, Dvorak, Colemak and the other layouts the registry knows.
- **A children's path.** Larger text, short common words, rhymes and fairy tales, a gentler pace, no leaderboards, and no runs shared by default.
- **Reading programs.** "Type a classic in a month": a book split into daily portions (for example 15 minutes a day through *Treasure Island*), tracked by the daily goal on `task/library-extras`.

## 5. More games

- **A daily puzzle.** One short typing puzzle a day, the same for everyone, with a result card to share that shows no handle.
- **Rhythm typing.** Words arrive on the beat of the site's ten music tracks.
- **Word chain.** Each word must begin with the last letter of the word before, from the language's list.
- **Endless and survival modes** for the four games, and a final round at the top of each challenge ladder.

## 6. Daily and themed content

- **New on the home page each day** *(built in release 27, 13 November 2026)*: a book, a passage, a fact and a speech, picked by date so everyone sees the same ones.
- **Themed shelves:** sea stories, mysteries, adventure, ghost stories, travel, nature writing; built from the subjects in the book data, checked by hand.
- **Reading levels:** each book graded by sentence length and word rarity, with shelves for easy reads and for challenging ones.

## 7. Content a person brings

- **Import from a web address.** Paste a link and the article's text is pulled in. Browsers block reading most sites directly, so this needs a small function on the site's own server that fetches the page, keeps only the article's text, returns it, and stores nothing. Rate limited; it refuses private network addresses.
- **Highlights and reading lists:** Kindle highlights and lists of saved articles, imported into your texts, kept on the device.
- **Wikipedia in more languages,** about a day each by the Wikipedia plan.

## Phases

1. Finish the paused branches (TODO 0a).
2. Dictation, the daily picks, first and last lines, themed shelves. Built from code and text already here.
3. Plays, letters, founding documents, myths and fairy tales, recipes, science writing; in stages, like the rhymes.
4. Numbers and data entry, real code, technical text, definitions.
5. Typing along with LibriVox, flashcards, translation pairs, from memory, proofreading.
6. More courses, the children's path and reading programs, with the lessons plan.
7. New games; import from a web address; Wikipedia in more languages.

## Gates

- One gate per collection, as for rhymes and songs: every item has a source, a dated printing and its place in it; ids are stable; no item has a page of its own; the list page stays light.
- `check-standard-ebooks` holds the file count under 19,000 after every phase.
- A gate for each new mode: dictation never shows the text before the end; from memory hides it on time; proofreading scores fixes and new mistakes correctly; flashcards and imported articles never leave the device; the web-address function stores nothing and refuses private addresses.
- `check-voice`, `check-menu-coverage` (new kinds must fit the menu caps, or live inside an existing menu item) and `check-word-filter` on everything the site writes.

## Decisions open

1. Religious and sacred texts (the King James Bible, the Quran in an old translation, the Analects): include, include some, or leave out. Songs left out hymns, carols and spirituals by the owner's choice.
2. LibriVox audio: stream from the Internet Archive (no files here, but the visitor's browser contacts it), or host a few chapters on the site.
3. Import from a web address: build it, given the server cost and that it fetches pages on a person's behalf.
4. Where the new kinds sit in the menu, since the Library menu is at its cap.
5. The children's path: an age range to write for, and whether it needs its own entry point.

## Quiet standard (added 14 November 2026)

Every page this plan adds meets the standard in [quiet.md](quiet.md), section 3: 44 px targets, no text under 12 px, labels only with the help in the guide behind an information button, at most two levels, one primary action, and the calm gate passed with no ceiling raised unless the owner says so. New modes open on their controls, with no explanatory intro; how a mode works is in the guide. New collections (release 41) and themed shelves (release 34) each add one row to Library's section page (a Collections row, a Shelves row), which opens the list, so the page stays short; decision 4 is answered this way unless the owner chooses otherwise. Each list uses the shared list bar.
