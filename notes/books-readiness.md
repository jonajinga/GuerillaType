# The library's books: which are ready, 2 November 2026

The owner asked: "Evaluate the books in our library and determine which ones are ready and which ones are not. Do not put live (place in draft status) any book that isn't ready."

Of the 271 books, **73 are ready** and stay on the site, and **198 are drafts**, held back until their text is fixed. A draft is listed in `src/_data/bookDrafts.js` with a line saying why; that one list takes it off the site entirely (no page, no library row, no search or sitemap entry, no `/data/` files, no link-preview card; its old address gets the not-found page), and `npm run book-drafts` checks it. The files of every book stay in `src/data/books/` and `src/content/books/`.

## How each book was checked

1. **By script**, `notes/scripts/audit-books.mjs`, which reads every book against its own source, the Project Gutenberg file in `src/content/books/`:
   - its words, in order, matched against the source's: the share of the source in the book, and the stretches of the source skipped at the front, in the middle and at the end;
   - where each of the source's chapter heads ("CHAPTER XII", "LETTER 4", "STAVE 3") lands in the book: at the start of an entry, inside one (merged), or nowhere, and whether a "Chapter N" title holds the source's chapter N;
   - Gutenberg, producer and transcriber text; image file names; page numbers; `[Illustration]`, `[Footnote]` and `[12]` markers; HTML; stray `_` italics marks; mojibake; characters outside what the typing page can type (the rule in `check-typeable-census`);
   - chapters that open in lower case (their first line went into the title), empty, tiny and giant entries, duplicate and sentence-length titles, front matter as entries;
   - paragraph shape: one paragraph per line, a whole chapter as one paragraph, verse with its line breaks lost;
   - the source's own Title and Author lines (or its banner and opening) beside the book's title and author.
2. **By reading** every book's outline (each entry's title, size, first and last lines) and the first and last paragraphs, and, where the script raised something, the passage itself.
3. **On the site** (`npm run book-drafts` with a served build): every ready book opens at its last page on its last paragraph; the first, a middle and the last page of three books open on the practice page with their text, and the last paragraph of each types to the end.

## What "ready" means

A book is ready when all of these hold.

1. **The whole work, and only that work.** Every chapter is there, in order, from the first line to the last, and it is the book the title names. Title pages, contents, an author's or editor's preface or introduction may be absent; a prologue, frame or letters that are part of the story may not.
2. **Nothing but the work in the text.** No Gutenberg licence or credits, no producer's, transcriber's or editor's notes, no publisher's or printer's matter, no image file names or page numbers, no `[Illustration]` or `[Footnote]` tags or HTML, and no more than a few footnote markers, which must be the author's own notes set after their paragraph.
3. **The chapter list matches the book.** One entry per chapter (or act, book, story, letter), in order, each holding its own text. In the main text at most two entries may be off (merged, split, or titled wrong); a title page, dedication or foreword left as the first entry is noted but not counted.
4. **Paragraphs as the author set them.** Prose not broken into lines or run into whole chapters; verse keeps its lines. (Every book's paragraphs over 500 characters are cut at sentence ends by the ingest, by design; the cut sometimes falls after "Mr." or "M.", in every book alike, and is noted below, not held against a book.)
5. **Title and author right**, and nothing false on its page or its library row.

A ready book may still have small things to tidy, listed in its row: a title page or byline as the first paragraphs, a chapter's real title as its first line under a numbered title, one or two entries off, "THE END".

## What was found, across the library

Most drafts share a few faults of the ingest (`scripts/ingest-books.mjs`) and the polish pass after it (`scripts/polish-books.mjs`). Fixing these in the scripts and ingesting again would clear most of the drafts at once.

- **The first line of a chapter taken as its title** (38 books, from 3 to 112 chapters each). The line after a heading such as "I." or "CHAPTER I." was taken for the chapter's title even when it was the chapter's first line: the chapter opens mid-sentence and its real title is lost.
- **An opening lost.** The ingest keeps only the text after the first chapter head it recognizes. Where a contents page near that head swept it away, or the opening has no head the ingest knows, the opening is gone: Frankenstein's letters, chapter 1 of Oliver Twist, Peter Pan, White Fang, The War of the Worlds, The Wind in the Willows, Jekyll and Hyde, Around the World in Eighty Days and others.
- **Front matter in chapter 1's place**, so every "Chapter N" holds chapter N - 1 (Barnaby Rudge, Lord Jim, Middlemarch, Nicholas Nickleby, Vanity Fair, Pinocchio and others): the polish pass numbers untitled chapters by position.
- **Prologues and frames dropped as front matter** (At the Earth's Core, The Secret Adversary, The Riddle of the Sands): the polish pass drops any entry titled Preface, Prolog or Introduction, including those that are part of the story.
- **Whole parts missing** from the source cut: Emma starts in Volume III, Anna Karenina loses Parts One and Two, The House of Mirth starts in Book Two, The Mill on the Floss loses its middle, War and Peace its first 41,000 words.
- **The wrong book under the title** (10): the file for Billy Budd holds a novel by Paul Leicester Ford, The Golden Bowl holds The Aspern Papers, Penrod holds Descartes, and so on. Two more are partial: The Oresteia is Agamemnon only, and Herodotus is volume 1 of 2.
- **Plays and verse.** Every play is one entry or a few wrongly titled ones, and verse (Paradise Lost, the Aeneid, the Iliad, Beowulf, Faust, Spoon River, Gitanjali) runs its lines together, which the site treats as a fault in its own poems.
- **Editorial apparatus**: translators' and editors' footnotes by the hundred (Plutarch, Ovid, Emerson, the Iliad, the Nicomachean Ethics), image file names in Don Quixote and Roughing It, Gutenberg's old "Executive Director's Notes" in Macbeth, The Tempest and Romeo and Juliet.
- **One duplicate**: turn-of-screw and turn-of-the-screw are the same file.

Across every book, the site has no link to a book's source; the Gutenberg number of each is in the table below, from its source file (four files carry none). Of the 73 ready books, 49 have no curated publication year or genre in `src/_data/bookMeta.js`, so the library shows no year for them and files them under Fiction, which is true of every one of those 49. The description on every book page is the same sentence, and every ready book has its own link-preview card.

## Fixed by script

`scripts/clean-book-markup.mjs` fixes three faults a script can find without judging the text, in the ready books only (a draft is left exactly as it is, so the progress saved in it still fits it when it comes back):

- **Stray `_` italics marks**, where a pair spanned a line break and the ingest left both: 187 paragraphs in 33 books. Text only; a run like "Mr. B____" is kept.
- **Illustration tags and their captions**: 385 paragraphs in 9 books (249 of them in Pride and Prejudice, many of its captions with "Copyright 1894 by George Allen").
- **Matter after the end**: "A Note on the Text" from a modern edition at the end of Northanger Abbey, and printers' lines at the end of The Sea-Wolf and The Scarlet Letter.

The last two remove paragraphs, so the typed marks saved in those 11 books are cleared the next time their pages open, by the rule in `library-detail.njk` (marks are kept only for the structure they were made on).

Also: Apology and Up from Slavery, which the library filed under Fiction for want of a row in `bookMeta.js`, have one now (philosophy, 399 BC; autobiography, 1901).

## Saved progress on a draft

A person's marks in a draft stay in their profile untouched. Nothing shows them while the book is held back: the library lists only the books on the site, the stats page has no links to books, and achievements already earned stay earned. A shared run of a draft still replays, from the text in its link. Opening `/practice/?book=<draft>` (an old link) says there is no book at that address and leads back to the library. When a draft returns with the same chapters and paragraph counts, its marks show again; if it was split again, they are cleared, as for any book re-split.

## To bring a draft back

Fix the book (most need the ingest fixes above, then a fresh ingest of that book, `polish-books`, `fix-book-metadata` and the meta patches; see the header of `scripts/check-book-chapters.mjs`), run `node notes/scripts/audit-books.mjs <slug>` and read its outline, then delete its line from `src/_data/bookDrafts.js`. It comes back everywhere at the next build.

## Every book

| Slug | Title, author | Gutenberg | Entries | Verdict | What is wrong (draft) or left to tidy (ready) | Fix needed |
|---|---|---|---|---|---|---|
| 20000-leagues | Twenty Thousand Leagues Under the Sea, Jules Verne | #164 | 48 | ready | One chapter (Mobilis in Mobili) is split in two. Fixed: 12 illustration captions removed. |  |
| 39-steps | The Thirty-Nine Steps, John Buchan | #558 | 10 | ready | No curated year or genre (bookMeta.js). |  |
| a-christmas-carol | A Christmas Carol in Prose, Charles Dickens | #46 | 5 | ready | Nothing found. |  |
| a-modest-proposal | A Modest Proposal, Jonathan Swift | #1080 | 1 | ready | The title page is the first three paragraphs; the one section is titled "Full Text". |  |
| a-tale-of-two-cities | A Tale of Two Cities, Charles Dickens | #98 | 45 | ready | "Book the Second" and "Book the Third" headings are left as the last paragraph of chapters 6 and 30. |  |
| adam-bede | Adam Bede, George Eliot | #507 | 55 | ready | The Epilogue is inside the last chapter. No curated year or genre (bookMeta.js). |  |
| aeneid | The Aeneid, Virgil | #228 | 12 | draft | Verse with its line breaks lost: the lines run together as prose. Dryden's couplets read as run-on prose. | Re-ingest keeping each line of verse. |
| aesops-fables | Aesop's Fables, Aesop | #11339 | 265 | draft | 19 fables with one- or two-word headings (The Lamp, The Old Lion, The Two Bags and others) run on inside the fable before them, heading and all, and some morals land on the wrong fable or read as story. | Re-split with parseVernonJones in scripts/lib/aesop-editions.mjs (written for the parables, branch task/parables-complete, cb58f33), which reads every fable of this edition whole, then check the morals. |
| age-of-innocence | The Age of Innocence, Edith Wharton | #541 | 34 | draft | The first line of 20 of its 34 chapters went into the chapter title, so those chapters open mid-sentence and their real titles are lost. | Re-ingest, keeping each chapter's first line in its text and taking the title from the heading. |
| alice-in-wonderland | Alice's Adventures in Wonderland, Lewis Carroll | #11 | 12 | ready | Nothing found. |  |
| ambassadors | The Ambassadors, Henry James | #432 | 35 | draft | The first line of 26 of 35 chapters went into the chapter title, so they open mid-sentence; a preparer's note ("This Etext...") is in the text. | Re-ingest, keeping first lines in the text; drop the preparer's note. |
| anna-karenina | Anna Karenina, Leo Tolstoy | #1399 | 35 | draft | Parts One and Two, about 100,000 words, are missing from the start, and its 239 chapters are merged into 35 entries. | Re-ingest from Part One, Chapter 1, one entry per chapter. |
| anne-of-avonlea | Anne of Avonlea, L. M. Montgomery | #47 | 30 | draft | The dedication, its poem and the contents list are the first entry, titled "Hattie Gordon Smith", and chapter 1 (An Irate Neighbor) is inside it. | Drop the contents list; give chapter 1 its own entry and title. |
| anne-of-green-gables | Anne of Green Gables, L. M. Montgomery | #45 | 38 | ready | Nothing found. |  |
| apology | Apology, Plato | #1656 | 1 | ready | One section, as Plato wrote it. Jowett's introduction is left out. |  |
| arms-and-the-man | Arms and the Man, George Bernard Shaw | #3618 | 3 | draft | Three entries for a play in three acts, titled "Chapter 1", "Arms and the Man" and "Male Voice Outside"; 216 underscores mark stage directions. | Split by act with the act titles; remove the markers. |
| around-the-world-eighty-days | Around the World in Eighty Days, Jules Verne | #103 | 36 | draft | Chapter 1 is missing: the book starts in chapter 2. | Re-ingest so the book starts at chapter 1. |
| art-of-war | The Art of War, Sun Tzu | #132 | 15 | draft | Giles's commentary and 84 footnote markers are mixed into Sun Tzu's text, with a note about the e-text. | Separate Sun Tzu's text from the commentary and notes. |
| at-earths-core | At the Earth's Core, Edgar Rice Burroughs | #123 | 15 | draft | The Prolog, the frame that opens the story, is missing. | Re-ingest so the book starts at the Prolog. |
| barnaby-rudge | Barnaby Rudge, Charles Dickens | #917 | 82 | draft | 81 chapter titles are numbered one off from their text (the preface took chapter 1's place, so "Chapter 2" holds chapter 1). | Re-split so each "Chapter N" holds chapter N. |
| bartleby | Bartleby, the Scrivener: a Story of Wall-Street, Herman Melville | #11231 | 1 | ready | The title page is the first three paragraphs; the one section is titled "Full Text". |  |
| beasts-of-tarzan | The Beasts of Tarzan, Edgar Rice Burroughs | #85 | 21 | ready | No curated year or genre (bookMeta.js). |  |
| beowulf | Beowulf, Anonymous | #16328 | 50 | draft | 335 footnote markers, the translator's notes, a glossary and the title page are in the text, and the verse lines run together. | Drop the notes and glossary; keep verse lines. |
| beyond-good-and-evil | Beyond Good and Evil, Friedrich Nietzsche | #4363 | 26 | draft | A transcriber's note on the e-text, three byline paragraphs and the translator's footnotes are in the text; chapter 9 is merged into chapter 8. | Drop the notes and bylines; re-split chapter 9. |
| billy-budd | Billy Budd, Sailor, Herman Melville | #14211 | 1 | draft | The file holds "Wanted, a Matchmaker" by Paul Leicester Ford (Gutenberg #14211), not Billy Budd. | Replace the source with Billy Budd and ingest it again. |
| black-beauty | Black Beauty, Anna Sewell | #271 | 49 | ready | Nothing found. |  |
| black-tulip | The Black Tulip, Alexandre Dumas | #965 | 33 | ready | One chapter title (29) is cut short; its tail is the chapter's first paragraph. No curated year or genre (bookMeta.js). |  |
| bleak-house | Bleak House, Charles Dickens | #1023 | 68 | draft | A stray entry ("George") splits chapter 63, so the last four chapters are numbered one too high. | Merge the stray entry back and renumber. |
| brothers-karamazov | The Brothers Karamazov, Fyodor Dostoyevsky | #28054 | 98 | draft | The translator's footnotes (18 markers) and a closing "Footnotes" entry are in the text; three chapter titles are off. | Drop the footnote markers and the Footnotes entry; fix the titles. |
| caesar-cleopatra | Caesar and Cleopatra, George Bernard Shaw | #3329 | 4 | draft | Four entries for a play with a prologue and five acts, one of them 90% of the play; 302 underscores mark stage directions. | Split by act; remove the markers. |
| call-of-the-wild | The Call of the Wild, Jack London | #215 | 7 | ready | Nothing found. |  |
| candide | Candide, Voltaire | #19942 | 31 | draft | 67 footnote markers with the translator's notes, and an editor's note with page numbers ("[p. 170]"). | Drop the notes and markers. |
| canterbury-tales | The Canterbury Tales, Geoffrey Chaucer | #2383 | 39 | draft | The editor's notes ("This e-text was scanned...", 23 notes about transcribers), a list of the tales as the first paragraph, and verse lines run together. | Drop the editor's notes; keep verse lines. |
| captains-courageous | "Captains Courageous": a Story of the Grand Banks, Rudyard Kipling | #2186 | 10 | ready | Chapters are numbered only, as in the original. No curated year or genre (bookMeta.js). |  |
| civil-disobedience | On the Duty of Civil Disobedience, Henry David Thoreau | #71 | 1 | ready | The title lines are the first three paragraphs; the one section is titled "Full Text". |  |
| common-sense | Common Sense, Thomas Paine | #147 | 7 | draft | The title page is split into three entries ("Subjects", "MDCCLXXVI", "Author"), and the essay's sections are merged. | Drop the title page entries; one entry per section. |
| communist-manifesto | The Communist Manifesto, Karl Marx | #61 | 4 | draft | The first line of section IV is its title, so the section opens mid-sentence and its real title is missing. | Restore section IV's title and first line. |
| connecticut-yankee | A Connecticut Yankee in King Arthur's Court, Mark Twain | #86 | 51 | draft | The preface is missing; a newspaper column inside chapter 26 is split into three entries, so later chapters are titled one off. | Re-split at the real chapter heads only. |
| count-of-monte-cristo | The Count of Monte Cristo, Alexandre Dumas | #1184 | 118 | draft | 30 footnote markers with the translator's notes, and the title page as the first paragraphs. | Drop the notes and markers and the title page. |
| country-of-blind-wells | The Country of the Blind, and Other Stories, H. G. Wells | #11870 | 26 | draft | The title page and Wells's introduction are entries titled "The Country of the Blind" and "Chapter 2", and several of the 33 stories are merged. | One entry per story with its title. |
| country-pointed-firs | The Country of the Pointed Firs, Sarah Orne Jewett | #367 | 1 | draft | One section for a book of 21 chapters. | Split by chapter. |
| crime-and-punishment | Crime and Punishment, Fyodor Dostoyevsky | #2554 | 15 | draft | Its chapters are merged into 15 entries, about one per part, and the first line of two parts went into the title. | One entry per chapter. |
| daisy-miller | Daisy Miller, Henry James | #208 | 2 | ready | No curated year or genre (bookMeta.js). |  |
| david-copperfield | David Copperfield, Charles Dickens | #766 | 64 | ready | No curated year or genre (bookMeta.js). |  |
| dead-souls | Dead Souls, Nikolai Gogol | #1081 | 15 | draft | 48 footnote markers with the translator's notes, and the translator's note on the missing part of Part II as the opening. | Drop the notes; start at chapter 1. |
| demons | Demons, Fyodor Dostoevsky | #8117 | 99 | draft | The first line of 81 of its 99 chapters went into the chapter title, so those chapters open mid-sentence and their real titles are lost. | Re-ingest, keeping each chapter's first line in its text and taking the title from the heading. |
| descent-of-man | The Descent of Man, Charles Darwin | #2300 | 81 | draft | Ten chapter titles are numbered off from their text, and three chapters are merged. | Re-split at the real chapter heads. |
| doctor-faustus-marlowe | The Tragical History of Doctor Faustus, Christopher Marlowe | #779 | 8 | draft | The editor's notes (182 footnotes, 130 markers) and notes on the e-text fill the text; the play is split at cast lists. | Drop the apparatus; split by scene. |
| doctor-moreau | The Island of Doctor Moreau, H. G. Wells | #159 | 18 | draft | Chapter 1 is inside the introduction, titled "Charles Edward Prendick"; the book's 22 chapters are in 18 entries. | One entry per chapter. |
| dolls-house | A Doll's House, Henrik Ibsen | #2542 | 1 | draft | One section for the whole play, which has three acts; speakers and stage directions are set as paragraphs. | Split by act, and keep verse lines. |
| dombey-and-son | Dombey and Son, Charles Dickens | #821 | 62 | ready | Chapter titles are the first line of each chapter, not its title; Dickens's preface is at the end. Fixed: 38 illustration tags removed. No curated year or genre (bookMeta.js). |  |
| don-quixote | Don Quixote, Miguel de Cervantes Saavedra | #996 | 137 | draft | Image file names ("p007.jpg (150K)") throughout, 362 of them; the first line of 112 of 137 chapters went into the title; the translator's preface is the first entry. | Re-ingest from a clean text; drop the image names. |
| dorian-gray | The Picture of Dorian Gray, Oscar Wilde | #174 | 20 | ready | Wilde's preface is left out. |  |
| dracula | Dracula, Bram Stoker | #345 | 34 | draft | A publisher's list ("Complete free list of G. & D. Popular Copyrighted Fiction") and a closing "Note" entry; six chapter titles are off and two chapters are merged. | Drop the publisher's matter; re-split. |
| dubliners | Dubliners, James Joyce | #2814 | 11 | draft | Its 15 stories are in 11 entries: The Sisters, An Encounter, The Dead and others are merged into their neighbors. | One entry per story. |
| earnest | The Importance of Being Earnest: a Trivial Comedy for Serious People, Oscar Wilde | #844 | 3 | draft | Three entries for a play in three acts, titled "The Persons in the Play", "The Scenes of the Play" and "Scene"; one holds 77% of the play. | Split by act. |
| earth-to-moon | From the Earth to the Moon, Jules Verne | none | 52 | draft | Eight footnotes by the translator, and a transcriber's note as the last paragraph ("δ indicates a non-ascii character"). | Drop the transcriber's note and the translator's notes. |
| emma | Emma, Jane Austen | #158 | 19 | draft | Volumes I and II are missing: the book starts in Volume III, about 104,000 words in. | Re-ingest from Volume I, Chapter 1. |
| erewhon | Erewhon, Samuel Butler | #1906 | 32 | draft | The title page is the first entry; Butler's two prefaces are titled "Chapter 2" and "Chapter 3"; one chapter is merged and one titled off. | Re-split with the prefaces named; drop the title page. |
| ethan-frome | Ethan Frome, Edith Wharton | #4517 | 10 | draft | The prologue is missing and the first line of 8 of 10 chapters went into the title. | Re-ingest from the prologue; keep first lines. |
| eugenie-grandet | Eugénie Grandet, Honoré de Balzac | #1715 | 15 | draft | The first line of 12 of its 15 chapters went into the chapter title, so those chapters open mid-sentence and their real titles are lost. | Re-ingest, keeping each chapter's first line in its text and taking the title from the heading. |
| evelina | Evelina, Frances Burney | #6053 | 9 | draft | Its 84 letters are merged into 9 entries, one per volume and dedication. | One entry per letter, or per volume with the letters marked. |
| fathers-and-sons | Fathers and Sons, Ivan Turgenev | #30723 | 34 | draft | A copyright line ("Copyright, 1917 By P. F. Collier & Son") and an introduction by Howells; 28 chapter titles are one off. | Drop the copyright line and introduction; renumber. |
| faust | Faust, Johann Wolfgang von Goethe | #14591 | 82 | draft | The dedication and prologues are missing; 46 [Illustration] tags; 40 tiny entries split at speakers' names; the verse lines run together. | Re-ingest by scene, keep verse lines, drop the tags. |
| federalist-papers | The Federalist Papers, Alexander Hamilton | #1404 | 16 | draft | Its 85 papers are in 16 entries, and three entries open mid-sentence. | One entry per paper. |
| financier-dreiser | The Financier, Theodore Dreiser | #1840 | 61 | draft | Two letterheads in chapter 33 became entries, so 26 later chapter titles are numbered one or two too high. | Merge the letterheads back and renumber. |
| first-men-moon | The First Men in the Moon, H. G. Wells | #1013 | 26 | ready | Four of Wells's own footnotes. No curated year or genre (bookMeta.js). |  |
| five-weeks-balloon | Five Weeks in a Balloon, Jules Verne | #3526 | 62 | draft | The chapter summaries from chapter 21 on became 21 tiny entries of their own; the translator's footnotes (8) are in the text. | Re-split; join each summary to its chapter. |
| following-the-equator | Following the Equator, Mark Twain | #2895 | 81 | draft | The dedication is the first entry; 78 chapter titles are off and 54 chapters merged. | Re-split at the real chapter heads. |
| food-of-the-gods | The Food of the Gods, H. G. Wells | #11696 | 12 | draft | Two advertisements inside the story (Tupper's Tonic Wine, Tanker's Yellow Pills) became entries; titles mix "Chapter the Second" from different books. | Re-split by book and chapter. |
| frankenstein | Frankenstein, Mary Wollstonecraft Shelley | #84 | 24 | draft | Walton's four letters, which open the novel, are missing: the book starts at chapter 1. | Re-ingest from Letter 1. |
| frederick-douglass | Narrative of the Life of Frederick Douglass, an American Slave, Frederick Douglass | #23 | 15 | draft | The title page, the preface and Phillips's letter are entries; 11 chapter titles are one off. | Re-split; title the front matter. |
| gitanjali | Gitanjali, Rabindranath Tagore | #7164 | 3 | draft | Yeats's introduction is two entries whose first lines went into their titles, and the 103 poems are one entry with their lines run together. | One entry per poem, keeping lines. |
| gods-of-mars | The Gods of Mars, Edgar Rice Burroughs | #64 | 22 | ready | Fixed: one illustration caption removed. No curated year or genre (bookMeta.js). |  |
| golden-bowl | The Golden Bowl, Henry James | #211 | 9 | draft | The file holds "The Aspern Papers" by Henry James (Gutenberg #211), not The Golden Bowl. | Replace the source with The Golden Bowl and ingest it again. |
| great-expectations | Great Expectations, Charles Dickens | #1400 | 60 | draft | 14 [Illustration] paragraphs, and a stray split near chapter 54 numbers the last five chapters one too high. | Merge the stray entry back; drop the tags. |
| gullivers-travels | Gulliver's Travels Into Several Remote Nations of the World, Jonathan Swift | #829 | 16 | draft | Its chapters are merged into 16 entries (24 chapters inside others, 12 titles off), with 10 footnote markers. | One entry per chapter. |
| hamlet | Hamlet, William Shakespeare | #1524 | 1 | draft | One section for the whole play, which has five acts; speakers and stage directions are set as paragraphs. | Split by act, and keep verse lines. |
| hans-brinker | Hans Brinker, or The Silver Skates, Mary Mapes Dodge | #764 | 1 | draft | One section, titled "Or the Silver Skates", for a book of 48 chapters. | Split by chapter. |
| hard-times | Hard Times, Charles Dickens | none | 36 | ready | One chapter is inside the one before it. No curated year or genre (bookMeta.js). |  |
| heart-of-darkness | Heart of Darkness, Joseph Conrad | #219 | 2 | draft | Part I is missing: the book starts in part II. | Re-ingest from part I. |
| heartbreak-house | Heartbreak House, George Bernard Shaw | #3543 | 1 | draft | One section for Shaw's preface and the three-act play. | Split the preface and each act. |
| hedda-gabler | Hedda Gabler, Henrik Ibsen | #4093 | 1 | draft | One section, titled "Play in Four Acts", for a play in four acts; speakers' names are paragraphs of their own. | Split by act; join each speaker's name to the speech. |
| heidi | Heidi, Johanna Spyri | #1448 | 23 | ready | Chapter 1's title begins "Heidi Chapter I.". No curated year or genre (bookMeta.js). |  |
| herodotus-histories | The Histories, Herodotus | #2707 | 10 | draft | Volume 1 of 2 only (books I to IV of nine), with the preparer's note as the first entry. | Add volume 2 and drop the preparer's note. |
| hound-of-the-baskervilles | The Hound of the Baskervilles, Arthur Conan Doyle | #2852 | 15 | ready | Chapter 9 is titled "Chapter 9", not The Light upon the Moor. No curated year or genre (bookMeta.js). |  |
| house-of-mirth | The House of Mirth, Edith Wharton | #284 | 15 | draft | Book One is missing: the book starts in Book Two, about 68,000 words in. | Re-ingest from Book One, chapter 1. |
| howards-end | Howards End, E. M. Forster | #2946 | 44 | ready | No curated year or genre (bookMeta.js). |  |
| huckleberry-finn | Adventures of Huckleberry Finn, Mark Twain | #76 | 47 | draft | Chapter titles are numbered one off ("Chapter 2" holds chapter 1), and a poem, a handbill and an inscription became entries. | Re-split at the real chapter heads. |
| hunchback-notre-dame | Notre-Dame De Paris, Victor Hugo | #2610 | 61 | draft | 64 footnote markers with the translator's notes. | Drop the notes and markers. |
| innocence-father-brown | The Innocence of Father Brown, G. K. Chesterton | #204 | 1 | draft | One section for 12 stories. | One entry per story. |
| innocents-abroad | The Innocents Abroad, Mark Twain | #3176 | 77 | draft | The chapter summaries are titles, 68 chapter titles are off, and 31 chapters are merged. | Re-split at the real chapter heads. |
| invisible-man | The Invisible Man, H. G. Wells | #5230 | 28 | ready | No curated year or genre (bookMeta.js). |  |
| ivanhoe | Ivanhoe, Walter Scott | #82 | 69 | draft | 40 chapter titles are numbered off, Scott's notes and a "Footnotes" entry are in the text, and 11 [Illustration] paragraphs. | Re-split; drop the notes and tags. |
| jane-eyre | Jane Eyre: an Autobiography, Charlotte Bronte | #1260 | 38 | ready | Nothing found. |  |
| jekyll-and-hyde | The Strange Case of Dr. Jekyll and Mr. Hyde, Robert Louis Stevenson | #43 | 8 | draft | The first chapter, Story of the Door, is missing. | Re-ingest from Story of the Door. |
| joan-of-arc-twain | Personal Recollections of Joan of Arc, Mark Twain | #2874 | 39 | draft | Volume 1 of 2 only, and the books' chapters are merged into 39 entries. | Add volume 2 and split by chapter. |
| john-barleycorn | John Barleycorn, Jack London | #54103 | 18 | draft | The file holds "His Little World" by Samuel Merwin (Gutenberg #54103), not John Barleycorn. | Replace the source with John Barleycorn and ingest it again. |
| journey-center-earth | A Journey to the Centre of the Earth, Jules Verne | #18857 | 44 | draft | 24 HTML tags (<i>), 9 footnote markers and 4 [Illustration] tags are in the text, and three chapter titles are off. | Drop the tags and notes; re-split. |
| julius-caesar | Julius Caesar, William Shakespeare | #1522 | 1 | draft | One section for the whole play, which has five acts; speakers and stage directions are set as paragraphs. | Split by act, and keep verse lines. |
| just-so-stories | Just So Stories, Rudyard Kipling | #2781 | 12 | draft | The contents list is in the text, and the first story, How the Whale Got His Throat, is inside an entry titled "Just So Stories". | Drop the contents list; give the first story its entry. |
| kidnapped | Kidnapped, Robert Louis Stevenson | #421 | 31 | draft | The title page and the contents list are the first two entries (one titled "XXIII Cluny's Cage XXIV..."), and 71 footnote markers. | Drop the front matter and markers. |
| kim | Kim, Rudyard Kipling | none | 15 | ready | No curated year or genre (bookMeta.js). |  |
| king-lear | King Lear, William Shakespeare | #1532 | 1 | draft | One section for the whole play, which has five acts; speakers and stage directions are set as paragraphs. | Split by act, and keep verse lines. |
| land-of-oz | The Marvelous Land of Oz, L. Frank Baum | #54 | 2 | draft | Two entries ("Frank Baum" and "List of Chapters") for a book of 24 chapters, and 128 [Illustration] paragraphs. | Split by chapter; drop the tags. |
| land-time-forgot | The Land That Time Forgot, Edgar Rice Burroughs | #551 | 10 | ready | Two of Burroughs's own footnotes. No curated year or genre (bookMeta.js). |  |
| last-of-the-mohicans | The Last of the Mohicans, James Fenimore Cooper | #940 | 33 | draft | 52 footnote markers and 21 [Illustration] tags. | Drop the markers and tags. |
| legend-sleepy-hollow | The Legend of Sleepy Hollow, Washington Irving | #41 | 3 | ready | The epigraph and the tale carry pieces of the title page as titles. No curated year or genre (bookMeta.js). |  |
| les-miserables | Les Misérables, Victor Hugo | #135 | 371 | draft | 30 [Illustration] paragraphs and 125 underscores, with chapters lost or merged (10) and a chapter opening mid-sentence. | Re-split; drop the tags. |
| life-on-mississippi | Life on the Mississippi, Mark Twain (Samuel Clemens) | #245 | 101 | draft | The chapter summaries became titles, the first line of 8 chapters went into the title, and 60 titles are off. | Re-split at the real chapter heads. |
| little-dorrit | Little Dorrit, Charles Dickens | none | 71 | draft | The preface and the contents list are the first entry, and two chapters open with the tail of their title. | Drop the contents list; fix the two titles. |
| little-lord-fauntleroy | Little Lord Fauntleroy, Frances Hodgson Burnett | #479 | 15 | draft | The first line of 13 of its 15 chapters went into the chapter title, so those chapters open mid-sentence and their real titles are lost. | Re-ingest, keeping each chapter's first line in its text and taking the title from the heading. |
| little-princess | A Little Princess, Frances Hodgson Burnett | #146 | 2 | draft | Two entries for a book of 19 chapters; the contents list is in the text. | Split by chapter; drop the contents list. |
| little-women | Little Women, Louisa May Alcott | #514 | 53 | draft | "Part 1" is an entry of its own, an "Advertisements" entry is in the text, and Part 2's chapters are merged. | Re-split; drop the advertisements. |
| lord-jim | Lord Jim, Joseph Conrad | #5658 | 46 | draft | 45 chapter titles are numbered one off from their text (the author's note took chapter 1's place, so "Chapter 2" holds chapter 1). | Re-split so each "Chapter N" holds chapter N. |
| macbeth | Macbeth, William Shakespeare | #2264 | 1 | draft | The old Gutenberg edition, opening with "Executive Director's Notes" about the file; one section for five acts; the First Folio spelling. | Replace with the modern-spelling text; split by act. |
| madame-bovary | Madame Bovary, Gustave Flaubert | #2413 | 3 | draft | Its 35 chapters are merged into three parts, and 46 footnote markers are in the text. | One entry per chapter; drop the markers. |
| maggie-girl-streets | Maggie: A Girl of the Streets, Stephen Crane | #447 | 19 | ready | No curated year or genre (bookMeta.js). |  |
| magnificent-ambersons | The Magnificent Ambersons, Booth Tarkington | #44 | 62 | draft | The file holds "The Song of the Lark" by Willa Cather (Gutenberg #44), not The Magnificent Ambersons. | Replace the source with The Magnificent Ambersons and ingest it again. |
| man-and-superman | Man and Superman: a Comedy and a Philosophy, Bernard Shaw | #3328 | 1 | draft | One section, titled "Epistle Dedicatory to Arthur Bingham Walkley", for the dedication, four acts and the Revolutionist's Handbook. | Split by part and act. |
| man-iron-mask | The Man in the Iron Mask, Alexandre Dumas | #2759 | 60 | draft | 14 footnote markers, with the notes set as [Footnote] paragraphs. | Drop the markers and notes. |
| man-who-was-thursday | The Man Who Was Thursday, G. K. Chesterton | #1695 | 16 | ready | The dedication poem to Bentley is the first entry, titled with the book's title. No curated year or genre (bookMeta.js). |  |
| mansfield-park | Mansfield Park, Jane Austen | #141 | 48 | ready | No curated year or genre (bookMeta.js). |  |
| martin-chuzzlewit | Martin Chuzzlewit, Charles Dickens | #968 | 52 | draft | Chapter titles are cut and run together ("The Last Chapter", "Chapter Thirteen Showing What Became of"). | Re-split with the real chapter titles. |
| martin-eden | Martin Eden, Jack London | #1056 | 46 | ready | No curated year or genre (bookMeta.js). |  |
| meditations | Meditations, Marcus Aurelius | #2680 | 17 | draft | The translator's introduction is the opening, and 86 footnote markers with notes on the Greek, including an entry titled "Notes". | Start at Book I; drop the notes. |
| memoirs-sherlock-holmes | The Memoirs of Sherlock Holmes, Arthur Conan Doyle | #834 | 2 | draft | Two entries for a book of eleven stories. | One entry per story. |
| merchant-of-venice | The Merchant of Venice, William Shakespeare | #1515 | 4 | draft | One section for the whole play, which has five acts; speakers and stage directions are set as paragraphs. | Split by act, and keep verse lines. |
| metamorphoses | Metamorphoses, Ovid | #21765 | 14 | draft | 412 footnote markers with the translator's notes (673 paragraphs), and transcriber's notes. | Drop the notes. |
| metamorphosis | Metamorphosis, Franz Kafka | #5200 | 3 | draft | The first line of 3 of its 3 chapters went into the chapter title, so those chapters open mid-sentence and their real titles are lost. | Re-ingest, keeping each chapter's first line in its text and taking the title from the heading. |
| middlemarch | Middlemarch, George Eliot | #145 | 87 | draft | 86 chapter titles are numbered one off from their text (the Prelude is titled "Finale" and took chapter 1's place). | Re-split so each "Chapter N" holds chapter N. |
| midsummer-nights-dream | A Midsummer Night's Dream, William Shakespeare | #1514 | 1 | draft | One section for the whole play, which has five acts; speakers and stage directions are set as paragraphs. | Split by act, and keep verse lines. |
| mill-on-the-floss | The Mill on the Floss, George Eliot | #6688 | 17 | draft | About 110,000 words, half the novel, are missing from the middle, and the chapters left are merged. | Re-ingest the whole text, one entry per chapter. |
| moby-dick | Moby Dick, Herman Melville | #2701 | 148 | draft | Etymology and Extracts are missing, and the Cetology chapter's headings split it into 13 entries that open mid-sentence. | Re-ingest from Etymology; keep Cetology whole. |
| moll-flanders | Moll Flanders, Daniel Defoe | #370 | 1 | draft | One section titled "The Author's Preface" holds the preface and the whole novel. | Separate the preface and title the novel. |
| moon-and-sixpence | The Moon and Sixpence, W. Somerset Maugham | #222 | 58 | ready | Ten footnotes, all Maugham's, part of the story. No curated year or genre (bookMeta.js). |  |
| mountains-of-madness | At the Mountains of Madness, H. P. Lovecraft | #70652 | 11 | draft | The opening is missing and the first line of 10 of 11 chapters went into the title; six [Illustration] tags. | Re-ingest from the start; keep first lines. |
| mrs-warrens-profession | Mrs. Warren's Profession, George Bernard Shaw | #1097 | 2 | draft | Two entries for the author's apology and a play in four acts. | Split by act. |
| my-antonia | My Ántonia, Willa Cather | #242 | 45 | draft | The first line of 38 of its 45 chapters went into the chapter title, so those chapters open mid-sentence and their real titles are lost. | Re-ingest, keeping each chapter's first line in its text and taking the title from the heading. |
| mysterious-affair-styles | The Mysterious Affair at Styles, Agatha Christie | #863 | 12 | draft | Chapter 1 is missing: the book starts in chapter 2; four [Illustration] tags. | Re-ingest from chapter 1. |
| mysterious-island | The Mysterious Island, Jules Verne | #1268 | 25 | draft | Its 62 chapters are merged into 25 entries. | One entry per chapter. |
| mysterious-stranger | The Mysterious Stranger and Other Stories, Mark Twain | #3186 | 13 | draft | The other stories of the collection are merged into the last entry, "Hunting the Deceitful Turkey", and a fable's moral is an entry of its own. | One entry per story. |
| nicholas-nickleby | Nicholas Nickleby, Charles Dickens | #967 | 68 | draft | 65 chapter titles are numbered one off from their text (the preface took chapter 1's place). | Re-split so each "Chapter N" holds chapter N. |
| nicomachean-ethics | The Nicomachean Ethics of Aristotle, Aristotle | #8438 | 39 | draft | 433 footnote markers, the editor's introduction as the opening, and 91 chapters merged. | Start at Book I; drop the notes; re-split. |
| northanger-abbey | Northanger Abbey, Jane Austen | #121 | 31 | ready | Fixed: a modern edition's "A Note on the Text" removed from the end. No curated year or genre (bookMeta.js). |  |
| notes-from-underground | Notes From the Underground, Fyodor Dostoyevsky | #600 | 21 | draft | The first line of 12 of its 21 chapters went into the chapter title, so those chapters open mid-sentence and their real titles are lost. | Re-ingest, keeping each chapter's first line in its text and taking the title from the heading. |
| o-pioneers | O Pioneers!, Willa Cather | #24 | 30 | draft | The first line of 23 of its 30 chapters went into the chapter title, so those chapters open mid-sentence and their real titles are lost. | Re-ingest, keeping each chapter's first line in its text and taking the title from the heading. |
| oedipus-rex | The Oedipus Trilogy, Sophocles | #31 | 6 | draft | Three plays in six entries, one of them "Footnotes"; the verse lines run together. | One entry per play or scene; drop the footnotes; keep lines. |
| of-human-bondage | Of Human Bondage, W. Somerset Maugham | #351 | 123 | draft | The first line of 96 of its 123 chapters went into the chapter title, so those chapters open mid-sentence and their real titles are lost. | Re-ingest, keeping each chapter's first line in its text and taking the title from the heading. |
| old-curiosity-shop | The Old Curiosity Shop, Charles Dickens | #700 | 73 | ready | No curated year or genre (bookMeta.js). |  |
| oliver-goldsmith-vicar | The Vicar of Wakefield, Oliver Goldsmith | #2667 | 33 | draft | 34 chapter titles are numbered one off from their text (the first entry is not chapter 1, so "Chapter 2" holds chapter 1). | Re-split so each "Chapter N" holds chapter N. |
| oliver-twist | Oliver Twist, Charles Dickens | #730 | 52 | draft | Chapter 1 is missing: the book starts in chapter 2. | Re-ingest from chapter 1. |
| on-liberty-mill | On Liberty, John Stuart Mill | #34901 | 8 | draft | An editor's introduction is the first three entries, whose first lines went into their titles, with 27 footnote markers. | Start at chapter 1; drop the introduction's notes. |
| oresteia | The Oresteia, Aeschylus | #14417 | 5 | draft | Gilbert Murray's Agamemnon only, the first of the three plays, with his notes and cast lists as entries. | Add The Libation Bearers and The Eumenides, or retitle as Agamemnon. |
| origin-of-species | On the Origin of Species by Means of Natural Selection, Charles Darwin | #1228 | 31 | draft | The title page, a publisher's line ("John Murray, Albemarle Street") and the detailed contents are entries; chapters are split at sub-headings. | Drop the front matter; one entry per chapter. |
| othello | Othello, William Shakespeare | #1531 | 1 | draft | One section for the whole play, which has five acts; speakers and stage directions are set as paragraphs. | Split by act, and keep verse lines. |
| our-mutual-friend | Our Mutual Friend, Charles Dickens | #883 | 70 | ready | Book headings lead their first chapters; two stray splits. No curated year or genre (bookMeta.js). |  |
| paradise-lost | Paradise Lost, John Milton | #20 | 10 | draft | Verse with its line breaks lost: the lines run together as prose. | Re-ingest keeping each line of verse. |
| penguin-island | Penguin Island, Anatole France | #1958 | 9 | draft | The file holds "Hermann and Dorothea" by Goethe (Gutenberg #1958), not Penguin Island. | Replace the source with Penguin Island and ingest it again. |
| penrod | Penrod, Booth Tarkington | #59 | 6 | draft | The file holds "A Discourse on Method" by Descartes (Gutenberg #59), not Penrod. | Replace the source with Penrod and ingest it again. |
| persuasion | Persuasion, Jane Austen | #105 | 24 | ready | No curated year or genre (bookMeta.js). |  |
| peter-pan | Peter Pan, J. M. Barrie | #16 | 16 | draft | Chapter 1, Peter Breaks Through, is missing. | Re-ingest from chapter 1. |
| phantom-of-opera | The Phantom of the Opera, Gaston Leroux | #175 | 29 | draft | 26 footnote markers with the translator's notes, three [Illustration] tags. | Drop the notes and tags. |
| pickwick-papers | The Pickwick Papers, Charles Dickens | #580 | 66 | draft | The detailed contents are the first paragraphs; 22 chapters are merged and two titles are cut. | Drop the contents; re-split. |
| pinocchio | The Adventures of Pinocchio, Carlo Collodi | #500 | 38 | draft | 36 chapter titles are numbered one off from their text (the title page took chapter 1's place). | Re-split so each "Chapter N" holds chapter N. |
| plutarchs-lives | Plutarch's Lives, Plutarch | #14114 | 15 | draft | 376 footnote markers with the translator's notes (442 paragraphs). | Drop the notes. |
| poetics | The Poetics of Aristotle, Aristotle | #1974 | 27 | draft | A transcriber's note, and the first line of 22 of 27 chapters went into the title. | Re-ingest; drop the note. |
| pollyanna | Pollyanna, Eleanor H. Porter | #1450 | 33 | ready | The byline and dedication are the first entry. No curated year or genre (bookMeta.js). |  |
| portrait-artist | A Portrait of the Artist as a Young Man, James Joyce | #4217 | 5 | ready | No curated year or genre (bookMeta.js). |  |
| portrait-of-a-lady | The Portrait of a Lady, Henry James | #2833 | 28 | draft | 27 chapter titles are numbered one off from their text (James's preface took chapter 1's place). | Re-split so each "Chapter N" holds chapter N. |
| pride-and-prejudice | Pride and Prejudice, Jane Austen | #1342 | 61 | ready | Fixed: 249 paragraphs of illustration tags and their captions (155 tags, many with "Copyright 1894 by George Allen") removed. |  |
| prince-and-pauper | The Prince and the Pauper, Mark Twain (Samuel Clemens) | #1837 | 52 | draft | 29 footnote markers like {1}, an entry of "Footnotes and Twain's Notes", and 14 tiny entries split at headings. | Drop the markers; keep Twain's notes apart; re-split. |
| princess-and-goblin | The Princess and the Goblin, George MacDonald | #708 | 32 | ready | Chapter titles are the first line of each chapter. No curated year or genre (bookMeta.js). |  |
| princess-of-mars | A Princess of Mars, Edgar Rice Burroughs | #62 | 29 | ready | The foreword is titled "Chapter 1"; chapter 28 is inside chapter 27. Fixed: four illustration captions removed. No curated year or genre (bookMeta.js). |  |
| prisoner-of-zenda | The Prisoner of Zenda, Anthony Hope | #95 | 22 | ready | Chapter titles are the first line of each chapter. No curated year or genre (bookMeta.js). |  |
| puddnhead-wilson | Pudd'nhead Wilson, Mark Twain | #102 | 22 | draft | 18 chapter titles are off, and 13 entries do not open where the source's chapters open; the transcriber's notes follow the text in the source. | Re-split at the real chapter heads. |
| pygmalion | Pygmalion, George Bernard Shaw | #3825 | 1 | draft | One section, titled "Chapter 1", for the preface, five acts and the sequel. | Split by act. |
| railway-children | The Railway Children, E. Nesbit | #1874 | 20 | draft | Its 14 chapters are in 20 entries: notes and signs in the story ("She Is Nearly Well Thank You") became entries. | Re-split at the real chapter heads. |
| red-and-black | The Red and the Black, Stendhal | #44747 | 79 | draft | 13 footnote markers with the translator's notes; six chapter titles off and three chapters lost. | Drop the notes; re-split. |
| red-badge-of-courage | The Red Badge of Courage, Stephen Crane | #73 | 24 | ready | No curated year or genre (bookMeta.js). |  |
| return-of-sherlock-holmes | The Return of Sherlock Holmes, Arthur Conan Doyle | #108 | 21 | draft | The Dancing Men's messages ("Am-Here-Abe-Slaney", "Never", "Elsie-Prepare") became entries, so 13 stories are in 21 entries. | One entry per story. |
| return-of-tarzan | The Return of Tarzan, Edgar Rice Burroughs | #81 | 27 | ready | A letter's signature ("Jean C. Tarzan") is an entry, and chapter 2 is titled "Chapter 3". No curated year or genre (bookMeta.js). |  |
| riddle-of-sands | The Riddle of the Sands, Erskine Childers | #2360 | 29 | draft | The preface by "the editor", part of the story's frame, is missing, and a note on the maps is the first entry. | Re-ingest from the preface. |
| robinson-crusoe | The Life and Adventures of Robinson Crusoe, Daniel Defoe | #521 | 20 | ready | Nothing found. |  |
| roderick-hudson | Roderick Hudson, Henry James | #176 | 13 | ready | No curated year or genre (bookMeta.js). |  |
| romeo-and-juliet | Romeo and Juliet, William Shakespeare | #1112 | 1 | draft | The old First Folio file with "Executive Director's Notes"; the opening is missing and the play is one section titled "I Boy Readie". | Replace with the modern-spelling text; split by act. |
| roughing-it | Roughing It, Mark Twain | #3177 | 135 | draft | Image file names ("020.jpg (69K)") throughout, about 300 of them, and 77 chapter titles off. | Re-ingest from a clean text. |
| scarlet-pimpernel | The Scarlet Pimpernel, Baroness Orczy | #60 | 31 | ready | No curated year or genre (bookMeta.js). |  |
| sea-wolf | The Sea-Wolf, Jack London | #1074 | 39 | ready | Fixed: the printer's line removed from the end. No curated year or genre (bookMeta.js). |  |
| seagull-chekhov | The Seagull, Anton Chekhov | #1754 | 1 | draft | One section, titled with the cast list, for a play in four acts. | Split by act. |
| secret-adversary | The Secret Adversary, Agatha Christie | #1155 | 28 | draft | The prologue, on the Lusitania, is missing; chapter 15 is merged into chapter 14. | Re-ingest from the prologue. |
| secret-agent | The Secret Agent, Joseph Conrad | #974 | 13 | ready | Conrad's author's note is left out. No curated year or genre (bookMeta.js). |  |
| self-reliance | Essays by Ralph Waldo Emerson, Ralph Waldo Emerson | #16643 | 13 | draft | An editor's life of Emerson, critical opinions and 426 footnote markers with notes; the essays are merged. | Keep Emerson's essays, one per entry, without the notes. |
| sense-and-sensibility | Sense and Sensibility, Jane Austen | #161 | 50 | ready | No curated year or genre (bookMeta.js). |  |
| seventeen | Seventeen, Booth Tarkington | #3690 | 4 | draft | The file holds "Floor Games" by H. G. Wells (Gutenberg #3690), not Seventeen. | Replace the source with Seventeen and ingest it again. |
| sherlock-his-last-bow | His Last Bow, Arthur Conan Doyle | #2350 | 5 | draft | Five entries for eight stories, titled with part headings ("Part I", "Part II"). | One entry per story. |
| sherlock-holmes | The Adventures of Sherlock Holmes, Arthur Conan Doyle | #1661 | 12 | ready | Each story's part numbers ("I.", "II.") are paragraphs of their own. |  |
| short-stories-poe | Tales of Mystery and Imagination, Edgar Allan Poe | #2147 | 7 | draft | The file is volume 1 of the Raven Edition of Poe's works, not Tales of Mystery and Imagination, and opens with Lowell's and Willis's essays on Poe. | Retitle as The Works of Edgar Allan Poe, Volume 1, without the essays, or replace. |
| sign-of-four | The Sign of the Four, Arthur Conan Doyle | #2097 | 12 | ready | No curated year or genre (bookMeta.js). |  |
| silas-marner | Silas Marner, George Eliot | #550 | 22 | ready | No curated year or genre (bookMeta.js). |  |
| sister-carrie | Sister Carrie, Theodore Dreiser | #233 | 48 | ready | A notice in the story is an entry, and one chapter title is repeated. No curated year or genre (bookMeta.js). |  |
| six-records | Six Records of a Floating Life, Shen Fu | #3325 | 9 | draft | The file holds "Locrine" by Swinburne (Gutenberg #3325), not Six Records of a Floating Life. | Replace the source with Six Records of a Floating Life and ingest it again. |
| souls-of-black-folk | The Souls of Black Folk, W. E. B. Du Bois | #408 | 4 | draft | The Forethought and the first chapters are missing, the rest is in four entries, and 15 [Illustration] tags. | Re-ingest from the Forethought, one entry per chapter. |
| spoon-river-anthology | Spoon River Anthology, Edgar Lee Masters | #1280 | 6 | draft | The poems are in six entries, one holding 92% of the book, with their lines run together. | One entry per poem, keeping lines. |
| star-rover | The Star Rover, Jack London | #1162 | 23 | draft | A stray split in chapter 19 numbers the last three chapters one too high, and its first line went into the title. | Merge the stray entry back and renumber. |
| study-in-scarlet | A Study in Scarlet, Arthur Conan Doyle | #244 | 15 | ready | "Part I" is a short entry of its own. No curated year or genre (bookMeta.js). |  |
| tales-from-shakespeare | Tales from Shakespeare, Charles and Mary Lamb | #573 | 17 | draft | Its 20 tales are in 17 entries: the preface holds The Tempest, a "Song" is an entry, and four tales are merged. | One entry per tale. |
| taras-bulba | Taras Bulba, Nikolai Gogol | #1197 | 23 | draft | The book's title page is the opening; 12 chapter titles are off and four chapters lost their entries. | Re-split at the real chapter heads. |
| tartuffe | Tartuffe, Molière | #2027 | 16 | draft | The cast lists are entries and the translator's footnotes (5) are in the text; the verse lines run together. | Split by act; keep lines; drop the notes. |
| tarzan-of-the-apes | Tarzan of the Apes, Edgar Rice Burroughs | #78 | 30 | draft | A letter's address ("To Hazel Strong, Baltimore, MD") and a signature ("Wm. Cecil Clayton") became entries, so three chapters are titled wrong. | Merge the stray entries back; restore the titles. |
| tess-dubervilles | Tess of the d'Urbervilles, Thomas Hardy | #110 | 63 | draft | The first line of 52 of its 63 chapters went into the chapter title, so those chapters open mid-sentence and their real titles are lost. | Re-ingest, keeping each chapter's first line in its text and taking the title from the heading. |
| the-awakening | The Awakening, and Selected Short Stories, Kate Chopin | #160 | 46 | draft | The first line of 36 of its 46 chapters went into the chapter title, so those chapters open mid-sentence and their real titles are lost. | Re-ingest, keeping each chapter's first line in its text and taking the title from the heading. |
| the-call-of-cthulhu | The Call of Cthulhu, H. P. Lovecraft | #68283 | 4 | ready | A newspaper headline in part III is an entry of its own. No curated year or genre (bookMeta.js). |  |
| the-coral-island | The Coral Island, R. M. Ballantyne | #646 | 36 | draft | Image file names ("{Slowly recovering: p24.jpg}"), the publisher's line as the opening, and 35 chapter titles one off. | Re-ingest from a clean text. |
| the-good-soldier | The Good Soldier, Ford Madox Ford | #2775 | 19 | draft | The first line of 12 of its 19 chapters went into the chapter title, so those chapters open mid-sentence and their real titles are lost. | Re-ingest, keeping each chapter's first line in its text and taking the title from the heading. |
| the-idiot | The Idiot, Fyodor Dostoyevsky | #2638 | 49 | draft | The first line of 29 of 49 chapters went into the title, and the opening is missing. | Re-ingest from Part I, chapter 1; keep first lines. |
| the-iliad | The Iliad, Homer | #6130 | 26 | draft | Pope's preface, 538 footnote markers and 71 [Illustration] tags; the verse lines run together. | Drop the notes and tags; keep lines. |
| the-iron-heel | The Iron Heel, Jack London | #1164 | 26 | draft | 243 footnote markers, with the notes set as paragraphs. The notes are part of London's novel, so how to present them is a choice. | Decide how the notes are typed (in place, or skipped) and re-ingest. |
| the-jungle | The Jungle, Upton Sinclair | #140 | 34 | draft | A government notice in chapter 9 became entries and the first line of three chapters went into the title, so 22 chapter titles are off. | Re-split at the real chapter heads. |
| the-jungle-book | The Jungle Book, Rudyard Kipling | #236 | 5 | draft | Its seven stories and their songs are in five entries. | One entry per story. |
| the-lost-world | The Lost World, Arthur Conan Doyle | #139 | 18 | draft | 16 chapter titles are numbered one off from their text (a copyright line, "Sir Arthur Conan Doyle Copyright, 1912", is the first entry). | Re-split so each "Chapter N" holds chapter N. |
| the-moonstone | The Moonstone, Wilkie Collins | #155 | 35 | draft | 22 chapters are merged and the first line of four went into the title. | Re-split at the real chapter heads. |
| the-odyssey | The Odyssey, Homer | #1727 | 20 | draft | 186 footnote markers with Butler's notes, and his preface as the opening. | Drop the notes; start at Book I. |
| the-overcoat | The Overcoat and Other Stories, Nikolai Gogol | #36034 | 28 | draft | The file holds "White Nights and Other Stories" by Dostoyevsky, with Notes from Underground (Gutenberg #36034), not The Overcoat and Other Stories. | Replace the source with The Overcoat and Other Stories and ingest it again. |
| the-prince | The Prince, Niccolo Machiavelli | #1232 | 30 | draft | 90 footnote markers with the translator's notes, and the translator's life of Machiavelli as the opening. | Drop the notes; start at the dedication or chapter 1. |
| the-prophet | The Prophet, Kahlil Gibran | #58585 | 2 | draft | A list of Gibran's other books is the first entry and the 28 sermons are one entry; 11 [Illustration] tags. | One entry per sermon; drop the list and tags. |
| the-republic | The Republic, Plato | #1497 | 23 | draft | Jowett's introduction is the opening and the first line of 11 of 23 entries went into the title. | Start at Book I; keep first lines. |
| the-scarlet-letter | The Scarlet Letter, Nathaniel Hawthorne | #25344 | 25 | ready | One of Hawthorne's own footnotes. Fixed: 70 illustration tags and the printer's line removed. No curated year or genre (bookMeta.js). |  |
| the-secret-garden | The Secret Garden, Frances Hodgson Burnett | #17396 | 27 | ready | Some chapter titles are the chapter's first line; the book ends with a line of asterisks. Fixed: three illustration tags removed. |  |
| the-tempest | The Tempest, William Shakespeare | #2235 | 1 | draft | The old First Folio file with "Executive Director's Notes"; one section for five acts. | Replace with the modern-spelling text; split by act. |
| the-time-machine | The Time Machine, H. G. Wells | #35 | 16 | ready | One of Wells's own footnotes. |  |
| the-yellow-wallpaper | The Yellow Wallpaper, Charlotte Perkins Gilman | #1952 | 1 | ready | The title lines are the first two paragraphs; the one section is titled "Full Text". |  |
| therese-raquin | Thérèse Raquin, Émile Zola | #6626 | 33 | draft | 32 chapter titles are numbered one off from their text (the translator's preface took chapter 1's place). | Re-split so each "Chapter N" holds chapter N. |
| three-men-in-boat | Three Men in a Boat, Jerome K. Jerome | #308 | 20 | draft | 19 chapter titles are numbered one off from their text (a publisher's list of the author's books took chapter 1's place). | Re-split so each "Chapter N" holds chapter N. |
| three-musketeers | The Three Musketeers, Alexandre Dumas | #1257 | 69 | ready | Nothing found. |  |
| through-the-looking-glass | Through the Looking-Glass, Lewis Carroll | #12 | 13 | ready | The title page and the chess problem are the first two entries; Waking is inside Which Dreamed It?. Fixed: one illustration tag removed. No curated year or genre (bookMeta.js). |  |
| thus-spoke-zarathustra | Thus Spoke Zarathustra, Friedrich Nietzsche | #1998 | 144 | draft | The translator's introduction opens the book mid-sentence, and 48 entries repeat the title "Thus Spake Zarathustra". | Start at Zarathustra's Prologue; title each discourse. |
| tom-jones | The History of Tom Jones, a Foundling, Henry Fielding | #6593 | 33 | draft | 48 footnote markers, and the 18 books' chapters merged into 33 entries. | Drop the markers; one entry per chapter. |
| tom-sawyer | The Adventures of Tom Sawyer, Mark Twain | #74 | 36 | ready | Three of Twain's own footnotes. |  |
| tom-sawyer-abroad | Tom Sawyer Abroad, Mark Twain | #91 | 12 | draft | Chapter 1 is missing: the book starts in chapter 2; 24 [Illustration] tags. | Re-ingest from chapter 1. |
| tono-bungay | Tono-Bungay, H. G. Wells | #718 | 94 | draft | The first line of 75 of its 94 chapters went into the chapter title, so those chapters open mid-sentence and their real titles are lost. | Re-ingest, keeping each chapter's first line in its text and taking the title from the heading. |
| treasure-island | Treasure Island, Robert Louis Stevenson | #120 | 33 | draft | Chapter 17 is merged into chapter 16, so chapters 18 and 19 are titled one too low. | Re-split chapter 17; renumber. |
| tristram-shandy | The Life and Opinions of Tristram Shandy, Gentleman, Laurence Sterne | #1079 | 116 | draft | 86 footnote markers and 170 underscores; nine tiny entries split at headings. | Drop the markers; re-split. |
| turn-of-screw | The Turn of the Screw, Henry James | #209 | 24 | draft | A second copy of The Turn of the Screw (same Gutenberg file, #209) with the same faults as turn-of-the-screw. | Keep one copy; this slug can redirect to the other. |
| turn-of-the-screw | The Turn of the Screw, Henry James | #209 | 24 | draft | The prologue is missing and the first line of 21 of 24 chapters went into the title. | Re-ingest from the prologue; keep first lines. |
| twelfth-night | Twelfth Night, William Shakespeare | #1526 | 1 | draft | One section titled "Sir Andrew Aguecheek" for a play in five acts; 24 underscores. | Split by act. |
| twenty-years-after | Twenty Years After, Alexandre Dumas | #1259 | 88 | draft | Two chapters are merged, so 24 chapter titles are numbered off. | Re-split; renumber. |
| typee | Typee, Herman Melville | #1900 | 19 | draft | Its 34 chapters are merged into 19 entries, titled "Chapter Thirteen Attempt to Procure...". | One entry per chapter. |
| typhoon | Typhoon, Joseph Conrad | #1142 | 7 | draft | The first line of 5 of its 7 chapters went into the chapter title, so those chapters open mid-sentence and their real titles are lost. | Re-ingest, keeping each chapter's first line in its text and taking the title from the heading. |
| ulysses | Ulysses, James Joyce | #4300 | 43 | draft | The first three episodes are missing, Molly Bloom's soliloquy is one paragraph of 21,000 characters, and 214 underscores. | Re-ingest from the first episode; break the soliloquy for typing. |
| uncle-vanya | Uncle Vanya, Anton Chekhov | #1756 | 1 | draft | One section, titled with the cast list, for a play in four acts. | Split by act. |
| up-from-slavery | Up from Slavery, Booker T. Washington | #2376 | 18 | ready | The dedication, preface and Page's introduction are the first entry, titled with the dedication; Last Words is inside Europe. |  |
| valley-of-fear | The Valley of Fear, Arthur Conan Doyle | #3289 | 14 | ready | Chapter 7 is inside chapter 6. Fixed: seven illustration tags removed. No curated year or genre (bookMeta.js). |  |
| vanity-fair | Vanity Fair, William Makepeace Thackeray | #599 | 71 | draft | 67 chapter titles are numbered one off from their text (the author's prologue took chapter 1's place). | Re-split so each "Chapter N" holds chapter N. |
| vicomte-bragelonne | The Vicomte de Bragelonne, Alexandre Dumas | #2609 | 75 | draft | The first line of seven chapters went into the title, and two chapters lost their entries. | Re-split; keep first lines. |
| walden | Walden, and on the Duty of Civil Disobedience, Henry David Thoreau | #205 | 2 | draft | Two entries: Walden's 18 chapters in one, and Civil Disobedience, a separate work, in the other. | One entry per chapter; drop Civil Disobedience (it is its own book here). |
| war-and-peace | War and Peace, Leo Tolstoy | #2600 | 44 | draft | About 41,000 words are missing from the start, and its 365 chapters are merged into 44 entries. | Re-ingest from Book One, chapter 1, one entry per chapter. |
| war-of-the-worlds | The War of the Worlds, H. G. Wells | #36 | 16 | draft | Chapter 1, The Eve of the War, is missing. | Re-ingest from chapter 1. |
| warlord-mars | The Warlord of Mars, Edgar Rice Burroughs | #68 | 11 | draft | Its 16 chapters are in 11 entries. | One entry per chapter. |
| washington-square | Washington Square, Henry James | #2870 | 35 | draft | The first line of 29 of its 35 chapters went into the chapter title, so those chapters open mid-sentence and their real titles are lost. | Re-ingest, keeping each chapter's first line in its text and taking the title from the heading. |
| way-of-all-flesh | The Way of All Flesh, Samuel Butler | #2084 | 89 | draft | 83 chapter titles are numbered one off from their text (an early stray split put the numbers out of step). | Re-split so each "Chapter N" holds chapter N. |
| werther | The Sorrows of Young Werther, Johann Wolfgang von Goethe | #2527 | 5 | ready | The byline is a short first entry; one letter's heading is an entry. No curated year or genre (bookMeta.js). |  |
| what-maisie-knew | What Maisie Knew, Henry James | #7118 | 32 | draft | The title page is the opening, and the first line of 28 of 32 chapters went into the title. | Re-ingest; keep first lines. |
| when-sleeper-wakes | When the Sleeper Wakes, H. G. Wells | #775 | 24 | ready | No curated year or genre (bookMeta.js). |  |
| where-angels-fear | Where Angels Fear to Tread, E. M. Forster | #2575 | 10 | draft | The file holds Coleridge's "Confessions of an Inquiring Spirit" (Gutenberg #2575), not Where Angels Fear to Tread. | Replace the source with Where Angels Fear to Tread and ingest it again. |
| white-fang | White Fang, Jack London | #910 | 24 | draft | Part I, chapter 1, The Trail of the Meat, is missing. | Re-ingest from Part I, chapter 1. |
| wind-in-the-willows | The Wind in the Willows, Kenneth Grahame | #289 | 14 | draft | Chapter 1, The River Bank, is missing. | Re-ingest from chapter 1. |
| wings-of-dove | The Wings of the Dove, Henry James | #30059 | 21 | draft | The first line of 18 of its 21 chapters went into the chapter title, so those chapters open mid-sentence and their real titles are lost. | Re-ingest, keeping each chapter's first line in its text and taking the title from the heading. |
| wizard-of-oz | The Wonderful Wizard of Oz, L. Frank Baum | #55 | 25 | ready | The introduction is titled "Home Again". |  |
| woman-in-white | The Woman in White, Wilkie Collins | #583 | 17 | draft | The first epoch is missing: about 48,000 words, Walter Hartright's narrative, before the solicitor's. | Re-ingest from the Preamble. |
| wuthering-heights | Wuthering Heights, Emily Bronte | #768 | 34 | ready | Nothing found. |  |
