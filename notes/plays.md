# Plays

The first of the collections of release 41 (TODO.md, section 00; plans/content-modes.md, section 1), built on 14 November 2026. A Plays list at `/plays/`, a page for each play at `/plays/<slug>/`, and a Collections page at `/collections/` that holds Plays now and the later collections as they come (`src/_data/textCollections.js`).

## What a play is here

A scene of a longer play, or a short play whole: 24 to begin with, comedies and tragedies from Shakespeare, Marlowe, Jonson, Webster, Molière, Sheridan, Wilde, Chekhov, Synge and Shaw, a Noh play and a play of Roswitha of Gandersheim. The library already has 115 whole plays as books (genre "play"), so this collection is the shorter pieces: a famous scene, or a one-act play, that types in one sitting or a few.

Every play was published in 1930 or earlier, and every translation too (Curtis Hidden Page's Tartuffe, 1908; Constance Garnett's Cherry Orchard, 1923; Arthur Waley's Atsumori, 1921; Christopher St. John's Roswitha, 1923). Nothing in the first set demeans a group; a passing word of its age is kept, as literature is kept. No word filter and no content notes (CLAUDE.md).

## Where things are

- `scripts/lib/plays.json`: every play. Its slug, the play, the scene ("Act III, Scene I"; none for a whole play), the author, the kind (comedy, tragedy or Noh), the library book of the whole play, and its source: the Standard Ebooks repository, the file, the sections that are the text (`parts`), the commit it was read at, the edition's title and first release (`released`, from its `dc:date`), and the year its colophon gives for the work.
- `src/content/plays/<slug>.xhtml`: the picked sections exactly as the repository's file has them, with the file's own `<html>` and `<body>` tags.
- `src/data/plays/<slug>.json`: the play in the book format, with its word check.
- `src/_data/plays.js`, `src/_data/playKinds.js`, `src/plays.njk`, `src/play-detail.njk` (the book page's partial), `src/collections.njk`.
- `scripts/import-plays.mjs`: `--fetch` clones each repository (text only, five seconds apart, from GitHub, never the Standard Ebooks website; notes/standard-ebooks.md) into `.cache/standard-ebooks/` and saves the sections; with no flag it writes the JSON; `--check` writes nothing and fails on a difference.
- `scripts/check-plays.mjs` (`npm run plays`): the gate.

## How a play is typed

Through the library's own importer (`scripts/import-standard-ebooks.mjs`), so a play here is typed exactly as the library's plays are: one paragraph to a speech, the speaker's name in capitals first ("HAMLET. To be, or not to be"), a verse speech in its lines, stage directions in square brackets, and the scene's setting line as the edition prints it. The cast list (dramatis personae), the editor's introduction and the endnotes are not typed. That follows plans/content-modes.md ("Character names and stage directions are kept, so a scene trains capitals, colons and brackets"), and needs no new typing code: a play is a one-chapter book (a play in several sections, such as Dulcitius or Atsumori, has a chapter for each), typed a page at a time with the place kept, as a story or a speech is.

## Checked word for word

The importer's own check reads the picked sections a second time, every text node less headings and note marks, and walks those words against what is typed. Every one of the 24 has 0 words missing and 0 added; the counts and a fingerprint of the words are in each JSON (`check`), and the gate checks them again. With the repositories in `.cache/standard-ebooks/`, the gate also holds each saved source to its repository's file, section for section.

## The pages

A play's page is the book page (`partials/book-reader.njk`): the title and author, the cover of its Standard Ebooks edition, Continue and Read, then the page of text. The details sheet gives the author and year, the kind and length, the whole play in the library when it is there, the translator and year, and the edition with the date it was first released. Plays share the site's link-preview card, as speeches do, so a play adds two files: its page and its outline at `/data/books/<slug>/`. On the practice page a play's runs are a book's ("Back to the play").

## Not done yet

- The Collections row on Library's section page: Library is at its cap of 15 links and the panels at 40 (47 with accounts on); the row waits for the owner's word on both (scripts/check-menu-coverage.mjs).
- Plays in the site search, the highlights page's groups and the authors page.
