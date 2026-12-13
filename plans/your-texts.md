# Your texts

A plan to make Your texts the best place there is to type words of your own. Written December 12, 2026, on your words of December 11: "create a plan to make the Your texts feature world class and best in class. It may change anything it wants about the current system." Nothing here is built. The board with today's screens and the drawn screens of the design is a private page: https://claude.ai/artifact/9khkJgLaznWfFVSjyfn39a

The audit was made on main at 73281148, in both builds (accounts off, and `GT_ACCOUNTS=1`), at 390 and 1440 px, light and dark, in Chromium, by reading the code and by driving the page: a paste with three chapters, a save, the card, both pickers, the word test, and typing by segment and by chapter. The account service was not running, so what a signed-in person sees was read from the code and from `check-sync-e2e`, not from the screen.

## What best in class means here

A person who brings their own words wants five things, and the best tool does all five without being asked.

1. **Getting a text in takes one step**, whatever it is: a paste, a file, a page of a book, a block of code.
2. **Coming back takes one press.** The page opens on your texts, and the text you were in says Continue.
3. **The text stays yours.** It can be fixed, filed, found, backed up and moved to another device, and nothing reads it but you.
4. **The site knows how you are doing in each text**: your speed in it, what is left, the words it keeps tripping you on.
5. **It can be handed to someone else** by your own act, and by no other way.

From general knowledge, not from a check made this week: the tools people use today do the first well and stop there. A text is pasted, typed once, and gone, or it is kept in a flat list with no place, no stats and no way out. Import here is already ahead of that (eight file formats, chapters, a true preview, a 5 MB book that never freezes the page). Everything after the import is where this plan does its work.

## The audit

Each finding has a number, and the releases below name the findings they close.

### What is good and stays

- **The way in.** One box takes a paste, a file or a drop; the preview shows exactly what will be typed; every change made to the text is listed with its reason. `check-your-texts-import` holds it (sections A to L). The design below moves this box and changes nothing inside it.
- **Reading files in the browser.** Plain text, Markdown, Word, OpenDocument, RTF, a web page, EPUB and PDF, told apart by their first bytes, with messages that say what a refused file is and what to do.
- **Size.** 12 million characters a text and 60 million in all, kept in the browser's database.
- **Privacy.** A text never leaves the device unless its owner signs in, and the word filter never reads it.

### The page

1. **The page opens on the form, not on your texts.** At 390 px a returning person scrolls past Add a text and the whole of Your word lists, about 1,500 px, before the first saved text. The thing done most often (go on with a text) is the farthest away.
2. **Three jobs on one page.** Adding a text, making word lists and keeping saved texts share one scroll, with two forms open at all times.
3. **A card carries up to ten buttons.** Type, Start over, Choose segment, Resume, Start over, Choose chapter, Save as lesson, Rename, Delete and Word test. There are two buttons named Type, and after some typing two named Resume and two named Start over.
4. **The card changes width.** At 1440 px a card is half the page; opening a picker or the word test makes it the whole page, and everything under it moves.
5. **The chapter list is hard to read on a phone.** Each row is centered with its number far from the left edge, and "0% typed" wraps under the title.
6. **The size is given in KB**, and the number is a count of characters divided by 1,024. For a text in Greek, Russian or Chinese it is not the file's size, and for nobody is it a thing they need.
7. **The word test asks for "a regular expression."** It is the one piece of jargon left on the page.

### Two ways to read, two places

8. **A text has two separate places.** Reading by segment keeps one (the segment number); reading by chapter keeps another (page and character). Typing half a book by chapter leaves the segment row at the start, and the card shows both, so "where am I" has two answers.
9. **The two ways type different words.** By segment, the title and every chapter heading are typed as text; by chapter they are not. The same text is two lengths.
10. **The two ways look like two products.** By segment the practice page shows the title and "8% complete"; by chapter it shows a back link, the chapter name and "Page 1 of 1". Neither shows both the chapter and the whole.
11. **"Segment" is the machine's word.** A segment is about 500 characters cut at a sentence end. No reader thinks of a text that way, and the guide already says "short parts."

### Organizing

12. **There is no order but newest first**, and no search across texts, no folders, and no way to mark a text finished.
13. **A saved text cannot be edited.** A typo in the text is typed forever, or the text is deleted and added again, which loses its place.
14. **Delete asks the person to type the word "delete"**, and then there is no way back.
15. **There is no export and no backup.** The profile backup leaves texts out, and the plan for accounts (TODO.md, 41c) promises an Export that was never built. A cleared browser takes every text with it.
16. **No duplicate.**

### Stats

17. **A text has no stats of its own** unless it is saved as a lesson. Stats has one group for all your texts together. The card knows the place and the time left, and nothing about speed or accuracy.
18. **Save as lesson is the only door to tracking**, and it puts the text on another page (the bottom of Lessons). Tracking should not need a second home.

### Accounts

19. **A synced text loses its place.** The segment place is set to the start on another device.
20. **The caps are far under the local ones**: 100,000 characters a text and 1,000,000 an account, against 12 million and 60 million here. A novel is "On this device only" on the day it is added.
21. **Synced texts are kept as plain compressed text.** The guide says "nobody else can open it," which is true of other visitors and says nothing of how it is kept.
22. **The notes disagree with the code.** TODO.md and plans/boards.md say highlights on your texts sync; `check-sync-e2e` holds that they never leave the device. notes/reading-features-plan.md says texts never leave the device at all.

### Sharing

23. **A text cannot be given to anyone.** The only thing that travels is a run, whose link carries the words after the # up to 8 KB. A teacher with a passage, or a friend with a poem, has no way to hand it over.

### Storage and safety

24. **Writes can fail without a word.** Rename, the place, the chapter count, the word test's setup, Save as lesson and Delete ignore whether the write worked; only Save checks.
25. **A text's name inside the site is six random characters, with no check for a clash.** A clash would overwrite a text.
26. **A failed delete leaves the text's body behind**, counted against no limit and shown nowhere.
27. **No file is refused for its size before it is read whole**, a PDF included.
28. **The browser may clear the database** when the device runs low, because the site never asks it to keep it.
29. **Old texts move to the database only when this page is opened.**

### Reach

30. **Right-to-left text is drawn left to right** on the practice page (left for you in notes/your-texts-import.md).
31. **A scanned PDF cannot be read**, and the page sends the person to another app.
32. **A page on the web cannot be added** except by copying it.
33. **Dictation leaves your texts out** (TODO.md, 26).
34. **The address is /custom/** and the code says "custom" for four different things. The address is the only part a visitor sees.

## The design

The names below are the ones the site would use. Counts are written 4/15. Every label sits on one line at 390 px and up; a title wraps and is never cut.

### One idea

A text is a thing you own, with one place in it. Everything follows from that: one button to go on, one page for the text, one place that goes with you to every device.

### The pages

- **/texts/** (today's /custom/, which redirects): your texts. A segmented control at the top, **Texts** and **Word lists**, so the two never share a scroll. Under it one line of controls: Search, the folder, the order, and **Add**.
- **/texts/add/**: the box that takes a text, with its preview. All of today's import, moved here whole.
- **/texts/text/#id**: one page for each text. The id rides after the #, so no text's name reaches the server's logs.
- **The practice page**, with one header for every text.

### Your texts

- **Where you left off.** The text typed most recently sits on top with its title, a progress bar, "Chapter 4/15 · about 2 hours left" and one button: **Continue**. One press from the page's opening to typing.
- **The list.** Each row is one text: its title, its folder under it, and at the right one fact, the percent typed, "New", or a check when it is finished. The whole row opens the text's page. No buttons in a row.
- **Search** looks in titles first, then inside the texts, and says where it found the words.
- **The order** is a pop-up: Recent, Title, Added, Progress, Length.
- **The folder** is a pop-up: All folders, each folder by name, and New folder. One level deep. A text is in one folder or none.
- **Finished texts** stay in the list with a check; the order "Progress" puts them last.
- **Empty**: "No texts yet. Paste one or add a file, and it will be listed here," with Add, and the sample as an offer that is not stored until it is kept, as today.
- **The line of controls on a phone**: Search, the order and Add. The folder moves into the order's pop-up, so the line stays one line.

### Add a text

Today's box, preview, chapters, changes and title, with four differences.

- **Save and type** is the main button; **Save** is beside it. Today's panel of three choices after a save goes.
- **Kind**: Prose, Verse, Code or List, chosen for you from the text and shown in a pop-up. Verse keeps its lines. Code keeps its lines and its indentation, and the practice page types the indentation for you. A list is typed a line at a time.
- **Folder**, a pop-up.
- **The counts** are words and chapters. Segments are not named.

A file too large to hold a text that fits (finding 27) is refused before it is read, with its size and the limit.

### A text's page

- **The title**, and a More button.
- **Continue**, beside a progress bar and "Chapter 4/15 · 38%".
- **Four numbers**: Speed, Accuracy, Typed (time), Left (time at your speed in this text). Each has a tooltip that says how it is worked out.
- **Speed by chapter**: one bar for each chapter typed, so a person sees themselves get faster through a book.
- **Contents**: every chapter, with a check and its speed and accuracy when done, a bar when part done, its length in pages when not begun. Pressing one starts there. A text with no chapters shows its pages.
- **Ways to type**, three rows:
  - **A passage**: one minute from a place not yet typed, as a timed test. It does not move your place.
  - **Hard words**: the words missed most in this text, as a short drill, with their count.
  - **Word test**: today's, with "Only words that match" in place of the regular expression, and a line of help.
- **More**: Edit, Duplicate, Move to a folder, Send, Export, Remove.
- **Signed in** (accounts on), one quiet line under the title when it applies: "On this device only", with the reason in a tooltip.

### Typing a text

- **One header**: the title as the way back, and "Chapter 4/15" as a pop-up that opens the contents. A thin bar for the whole text. Under the text, "Page 2/5" and the live speed and accuracy.
- **One place**: the character where typing stopped. Continue always opens there. Opening another chapter to look does not move it; typing there does.
- **How much at a time** is a setting of the text: a page (the default), a chapter, or a short part. It changes what one run is and nothing else, so changing it never loses the place.
- **Headings are shown and not typed**, in every way of reading (finding 9).
- At the end of a run, **Next** goes on; with auto-advance on, it goes on by itself, as today.

### Edit, remove, export

- **Edit** opens the text in the add page's box with its chapters. On save, the place is carried to the same words where they still exist, and to the nearest paragraph where they do not. Stats stay.
- **Remove** takes a text off the list at once, with **Undo** in a message that stays until the next action. Removed texts are kept 30 days under **Removed texts**, where each can be put back or deleted for good. No typed word. "Delete" is said only where the text is gone for good, as the glossary asks.
- **Export** saves one text as plain text or Markdown with its chapters as headings. **Export all** saves every text, with its folder, place and stats, in one file that Add reads back whole. The profile backup says plainly whether it holds texts, and offers to.

### Send a text

The owner decided (December 12, 2026) that a text is sent as a file only: the person saves it and passes it on themselves, so the site never stores a text for others and never serves one by link, and hosts nobody's copyrighted text. There is no "Copy a link" for a text.

- **Send as a file**, in More on a text's page, for any text. A question first says what the file holds (title, words, chapters; not the place, the numbers, the notes or the folder), that the person passes it on, that the site keeps no copy for anyone else and has no link to a text, and that only a text they may share should be sent.
- **Opening a sent file** on Add a text shows the title, the length and the first lines, with **Save to your texts** and **Type once**. Nothing is stored until one is pressed. Type once holds the words in the tab's session storage, for a text up to 20,000 characters, and keeps no replay and no word of it.
- No text is ever kept by the site for others to fetch, so there is nothing to moderate.

### Accounts

- **The place, the stats, the folder and edits go with the text** to every device signed in.
- **Removed texts sync**, so a removal on one device can be undone on another for the 30 days.
- **Larger caps** (a decision, below), so that a whole book syncs.
- **The privacy page and the guide say exactly how a synced text is kept.** A passphrase lock is offered later (a decision, below).
- With accounts off, every sentence above is absent, and the pages read true without it.

### Storage

- **Version 2 of the database.** A text is kept as its paragraphs with chapter marks, not as cut segments, so a part's length can change and an edit can keep the place. The list of texts moves into the database beside the bodies. Old texts are moved on the first visit to any page that reads them, and the old copies are kept until a later release confirms the move.
- **One place** for each text: paragraph and character. From the two old places, the one typed most recently wins, and the other is kept in the record in case that was wrong.
- **Runs carry the text's id**, so stats for a text are a filter over runs the site already keeps, not a second store.
- **Every write is checked**, and a failure says what happened and what to do (finding 24). Ids are longer and checked for a clash (25). A sweep on opening the page deletes bodies no text owns (26). After the first save the site asks the browser to keep its storage (28).
- **In the code**, "custom" stays where it is; a rename would touch 150 files and change nothing a person sees. The address and every word on the page change.

### What each kind of person gets

- **The student with this week's reading**: paste, Save and type; tomorrow, Continue.
- **The person typing a whole book**: chapters, one place on every device, speed by chapter, time left.
- **The programmer**: a file dropped in, typed with its lines and indentation.
- **The teacher**: a passage sent to a class as a link, with nothing kept by the site.
- **The careful person**: Export all, and Removed texts.

## Releases, in order

Each is small enough to ship alone. The order puts safety first, then the backup, and only then the change to storage, so no text is ever at risk from this plan. Each takes the next free release number when it ships, and each adds its What's new entry and CHANGELOG entry in the same commit. `voice`, `changelog`, `public-clean` and `no-cut` run for every one and are not repeated in the lists.

| | Release | Closes | Gates |
|---|---|---|---|
| 1 | **Safe keeping.** Checked writes with plain messages, longer ids checked for a clash, the sweep of ownerless bodies, a size check before a file is read, the request that the browser keep its storage. Words and chapters in place of KB. | 6, 24 to 28 | `custom-storage-branches`, `custom-card`, `your-texts-import`, `storage-migrations` |
| 2 | **Export.** Export for one text, Export all, and Add reading the file back. The profile backup offers texts. | 15 | new `texts-export`; `your-texts-import`, `profile-null` |
| 3 | **The page opens on your texts.** /texts/ with the redirect, Texts and Word lists as two views, Add on its own page, rows in place of cards with a More menu holding today's actions, Where you left off. No change to storage. | 1 to 5, 34 | `custom-card` rewritten, `custom-sample`, `calm`, `anchors`, `screen-reader`, `keyboard-paths`, `menu-coverage`, `theme-grid`, `your-texts-import` |
| 4 | **One place.** Database version 2, one place for each text, Continue, one header on the practice page, headings never typed, "part" for "segment". This one takes the whole release run, because it moves stored data and `upgrade` must prove a browser with old texts keeps working. | 8 to 11, 29 | the release run; above all `storage-migrations`, `custom-segments`, `custom-chapters`, `custom-header`, `resume-spot`, `lesson-resume`, `custom-lesson-progress`, `custom-large-import`, `typing-perf`, `upgrade` |
| 5 | **A page for each text.** Progress, the four numbers, Speed by chapter, Contents. Runs carry the text's id. Save as lesson becomes a switch on this page. | 17, 18 | new `text-page`; `stats`, `calm`, `screen-reader`, `custom-lesson-progress` |
| 6 | **Remove and put back.** Remove with Undo, Removed texts for 30 days, Delete for good. | 14 | new `texts-remove`; `custom-storage-branches`, `calm` |
| 7 | **Find and file.** Search, the order, folders. | 12 | new `texts-organize`; `calm`, `keyboard-paths`, `screen-reader` |
| 8 | **Edit and duplicate.** The place carried across an edit. | 13, 16 | new `text-edit`; `resume-spot`, `your-texts-import` |
| 9 | **Ways to type.** A passage, Hard words, the word test in plain words, how much at a time. | 7 | `test-config`, `own-text-words`, `auto-advance`, `typing-perf` |
| 10 | **Verse, code and lists.** The kind of a text, lines kept, indentation typed for you. | (new) | new `text-kinds`; `import-whitespace`, `caret-custom`, `typing-perf` |
| 11 | **Accounts keep the whole text.** The place, stats, folders, edits and removals sync; the caps as decided; the notes and the guide made to agree. Accounts build only; the page with accounts off does not change. | 19 to 22 | `sync-e2e`, `sync-merge`, the service's own tests, `account-card`, both builds |
| 12 | **Send a text.** The link, the file, and the page that opens one. | 23 | new `text-send`; `shared-test`, `short-links`, `analytics-privacy`, `collections-share` |
| 13 | **Right-to-left texts.** Drawn and typed right to left on the practice page. | 30 | new `text-rtl`; `caret-custom`, `typing-perf`, `theme-grid` |
| 14 | **Reach.** Dictation for your texts; adding from the installed app's share menu; scanned PDFs if decided. Three small releases under one heading, in any order. | 31 to 33 | `dictation`, `offline`, `your-texts-import`, `import-extraction` |

Releases 1 and 2 need no decision and could start at once. Release 3 is the first a visitor would call a redesign.

## Decisions for you

Each has my recommendation and its reason. The first three shape everything after them.

1. **Should the page open on your texts, with adding behind one button?** Recommended: yes. Adding happens once for a text; going on with it happens every day.
2. **Should a text have one place, in place of one for segments and one for chapters?** Recommended: yes. It is the largest single cause of confusion on the card, and syncing a place is only possible when there is one.
3. **Should the address become /texts/?** Recommended: yes, with /custom/ redirecting for good. The words on the page have said "Your texts" since November 1.
4. **"Part" for "segment"?** Recommended: yes, a glossary change. The guide already says "short parts."
5. **Remove, kept 30 days, in place of typing "delete"?** Recommended: yes. An Undo protects better than a hurdle, and it frees the word "delete" for what is gone for good.
6. **Folders or tags?** Recommended: folders, one level. Tags need chips, which you ruled out on November 28, and one folder for a text is enough for a list of this size.
7. **How much should an account keep?** Today 100,000 characters a text and 1,000,000 an account. Recommended: 2 million a text and 20 million an account, which holds any single book in the library and most people's whole shelf. A text past it stays on its device and says so, as today. What this needs from the account service is yours to weigh.
8. **How should a synced text be kept?** Three choices: as today, with the privacy page saying exactly how; locked with a passphrase the person chooses, so the service holds what it cannot read; or locked for everyone. Recommended: say it exactly now (release 11), and offer the passphrase lock later as a choice. Sign-in has no password to make a key from, so a lock for everyone would mean a second secret for every person, and a lost passphrase is a lost shelf.
9. **May a person send a text to someone else?** This touches the rule in plans/README.md, "no free text from one person that another can see." Recommended: yes, by link and by file only. The site keeps nothing and shows nothing; the person hands the words over themselves, as they could by any message. It is the same road a shared run of your own text already takes. A text kept by the site for others to fetch would need moderation, and I recommend against it.
10. **A teacher's own text in a class.** The class pages exist, and a passage set for a class is what teachers will ask for first. Recommended: not in this plan. Release 12's link does the job with nothing kept by the site; a set text inside a class would be free text the site holds for others, which is decision 9's line.
11. **Adding a page from the web by its address.** The site would have to fetch the page itself, which means the address passes through the site. Recommended: no. Copying the page, or sharing it to the installed app (release 14), keeps the rule that nothing about a text reaches the site.
12. **Scanned PDFs.** Reading them needs a text-recognition library of several megabytes, loaded only when a scan is added, served from the site, under a licence that is not GPL or AGPL. Recommended: yes, last, and only after the library's licence and size are checked in a note.
    The note is `notes/scanned-pdfs.md` (December 13, 2026): the licences and sizes of the libraries looked at, and what it would cost a person. Nothing is added to the site by it.
13. **Save as lesson.** Recommended: keep it as a switch on the text's page that lists the text under Lessons, but no longer the door to tracking, since every text will have its stats.

## What this plan leaves alone

- Everything inside the import: formats, cleanup, chapters, the preview. It is the strongest part, and its gate stays as written apart from the address.
- The word filter never reads a person's texts.
- Your word lists, apart from getting a view of their own.
- No count of texts, readers or sends is shown anywhere unless it is computed from the data.
- Lucide icons only. The design needs a folder and a pencil, which are in the set and not yet in `src/assets/img/icons/`.
