# Importing your texts: the rough edges

The owner asked for the import of your texts to be less janky (November 8, 2026). This note records what I found on main at 85a4527 before changing anything, then what was done about each finding. The fixtures that reproduce every case are in `scripts/fixtures/your-texts/` (plain text, written by `make-text-fixtures.mjs`) and `scripts/lib/your-texts-fixtures.mjs` (EPUB, DOCX, HTML, RTF, PDF and the 5 MB book, built when a gate runs). `scripts/check-your-texts-import.mjs` drives each of them through the page.

How it was tried: a fresh profile in Chromium, at 390x844 with touch and at 1280x800; each text pasted into the box (Playwright `fill`, which is what a paste puts in a textarea), each file through the file input, then Save; then the stored record read back from IndexedDB. Timing with the CPU slowed four times (CDP `Emulation.setCPUThrottlingRate 4`), measuring the longest gap between animation frames.

## What I found

### Files that came in as junk

1. **A .docx was saved as the bytes of a zip file.** Dropping a Word file (the picker hides it, a drop does not) read it as text: "PK [Content_Types].xml ...", 4,420 characters of zip directory and XML, 22 replacement characters, and a "482 marks looked like scanning noise" panel. Steps: drag `salt-road.docx` onto the drop zone, press Save.
2. **An .html file lost its tags to the scanner cleanup, not to the tag stripper.** The cleanup ran on the raw file first and deleted every `<` and `>` as "scanner marks", so the tag stripper found no tags: the saved text began "!doctype htmlhtmlheadmeta charset=..." and kept the script's source and `&ndash;` and `&rsquo;`.
3. **An .rtf file was saved as RTF source**: "{rtf1\ansiansicpg1252\deff0{fonttbl..." with a `par` at the end of every paragraph.
4. **A picture was saved as a text.** `photo.jpg` dropped on the zone became a text called "photo" holding four replacement characters.
5. **A text saved in Windows-1252** (what Notepad wrote for years) came back with a replacement character for every curly quote, dash and no-break space (11 in a 600-character file), all of them stored and untypeable.
6. **An empty file** said "Read 0.0 KB, 0 characters. Check the text below, then save it." over an empty box, with "No headings found" under it.
7. **EPUB numeric entities were not decoded**: `&#8220;Ana&#8221;` went into the text to be typed. The EPUB's own contents page (the navigation document) was typed as the first segment, though it was rightly left out of the chapter list.

### Paragraphs lost, merged or invented

8. **Pasting from Word or Google Docs merged every paragraph.** Both put one line break between paragraphs and no blank line, and a single line break is read as a wrapped line. The Word fixture (eight paragraphs, a list of three) became two paragraphs in the chapter view; the Docs fixture's two chapters became one "Full text" of two paragraphs, "Chapter One" running into the first sentence.
9. **Pasting from a PDF viewer kept every hard line break and every hyphen.** "sum-\nmer" became "sum-mer"; the line breaks stayed in the segments; the running head and page number ("THE ORCHARD 14") were typed in the middle of the text.
10. **PDF imports had no paragraphs at all.** pdf.js gives a line at a time, and only page breaks became paragraph breaks, so a chapter-view "paragraph" was a page, cut wherever the page ended, and a paragraph that crossed a page was split in two. The running head was glued to the first chapter's heading ("CHAPTER I. The Well THE SALT ROAD").
11. **The segment view threw away paragraph breaks.** Segments are cut at sentence ends and rejoined with a space, so every paragraph in a segment ran into the next unless it happened to end without a full stop.
12. **Markdown was typed as Markdown**: "# A Short Guide to Bread", "**water**", "[baker's notes](https://example.com/notes)", "![A loaf on a board](loaf.jpg)". The single `*` of "*flour*" was taken off as a "scanner mark", so the scanner panel appeared for a file nobody scanned.
13. **Word bullets were reported as scanner noise** on a paste from Word: "3 marks in this text look like scanning noise".
14. **Chapters spelled out in words** ("Chapter One") were not found, in the Docs paste or anywhere (a known gap in `chapter-detect.js`).
15. **Code lost its lines**: a pasted function became one line in the chapter view, tabs became a single space and four-space indents survived, so indentation was half kept.

### Characters that cannot be typed

16. **Emoji were saved and asked for**: 👋, 👍🏽 (two characters: the hand and the skin tone), the family 👨‍👩‍👧 split into three people once its joiners were stripped, a flag as two regional letters, and a keycap. No key types any of them.
17. Replacement characters from a bad decode (finding 5) and control characters from binary files (findings 1 and 4) were kept.

### Slowness and a frozen page

18. **A 5 MB book froze the page for about five seconds** on a four-times-slowed CPU: 3.2 s to read (the longest frame gap 2.3 s), then 3.4 s to save (the longest gap 2.6 s). Nothing said what was happening during either; a .txt shows no progress at all.
19. **A long paste froze the page 3.5 s** (300,000 characters, normal CPU): the scanner check runs on the whole box 400 ms after the paste, in one task.
20. Only PDF and EPUB said anything while reading, and that in a toast that vanishes after 2.4 seconds.

### Messages

21. Errors were toasts that vanish in 2.4 s, too fast to read the longer ones ("This PDF holds pictures of pages, not text...").
22. "Saved "Untitled": 1 segments." (wrong plural), and "Untitled" for every paste: the title box was never filled for a paste.
23. After a file import the toast said "Check the text below, then save it", while at 390 px the box was above and the toast covered the notice and the Save button.
24. A file's title came from the filename even when the file named itself ("book chapters" for a file that opens "THE SALT ROAD").
25. A plain-text book's contents list was typed as the first segment.
26. The scanner panel's words ("scanning noise", "OCR") appeared for pastes from Word, Markdown and HTML, which were never scanned.

### Layout and the path to typing

27. **Controls moved.** The notices appeared above Save after a file was read, pushing Save down; the scanner panel came and went under the box while typing.
28. **The preview was a 4-line textarea** in a monospace font, holding the raw text with its hard line breaks, not what would be typed. There was no way to see the chapters before saving, nor to undo a wrong split.
29. **On a phone**, the drop zone (a gesture phones barely have) took the first screen, and Save was under the bottom bar.
30. **After Save, nothing pointed to the text.** The form emptied, a toast said "Saved", and the new card was off screen under "Saved texts". On a phone the way to start typing was to scroll and find it.
31. **Storage limits deleted texts first and asked never.** Past the 60 million character total, the oldest texts were deleted to make room and a toast said so afterwards.
32. The drop zone was a `div` with a click handler; the keyboard reached only the button inside it, and nothing announced a dropped file being read.
33. Right-to-left text (Arabic, Hebrew) shows in the right order in the preview box but the practice page draws it left to right. Not changed here; see "Left for the owner".

## What changed

Each number is a finding above. The gate that holds it is `scripts/check-your-texts-import.mjs` (sections A to L) unless another is named.

**One way in, one preview, one Save.** `/custom/` now has one box: paste into it, choose a file, or drop a file anywhere on it (27 to 30, 32). Under it, a status line that keeps its height says what is happening and stays put when something fails (20, 21, 23). Then "What you will type": the words, chapters and segments counted, a switch between the chapter view and the segment view, and the text exactly as the practice page will ask for it, in a box of fixed height so nothing below it moves while the text is edited (27, 28; gate F compares it with the practice page character for character, gate H checks that Save does not move). Then the chapter adjustments, the list of what changed and why, the scanner panel as before, the title, and Save. After Save, a panel with Type by chapter, Type by segment and Add another text takes focus (30).

**Reading files.** `engine/import-formats.js` is new: what a file is, from its first bytes (1, 4); text decoding with a byte-order mark, strict UTF-8, then Windows-1252 (5); HTML (2, 7), Markdown (12), Word .docx (1), OpenDocument .odt, and RTF (3), each to paragraphs and, where the format marks them, chapters. EPUB and PDF stay in `import-parsers.js`, which now dispatches every format (`parseBytes`), leaves an EPUB's cover and contents out of the text as well as the chapter list (7), and reads a PDF's lines with their position, so a paragraph starts where a line is indented or has space above it, and a page break no longer splits one (10). Every message for a file that is not a text says what it is and what to do (4, 6). No new library: Word, OpenDocument and EPUB are zips that the vendored fflate already opens.

**Paragraphs.** `engine/reflow.js` is new: for every text, it decides whether each single line break is a wrap (a PDF viewer, a text wrapped at 70 columns, a scanned column), a paragraph (Word, Google Docs) or a line that is meant (code, a list, verse), joins broken words (keeping the hyphen of a compound the text writes elsewhere with one), and takes out page numbers between lines (8, 9, 15). A paste from Word, Docs or a web page is read from the clipboard's HTML when it has paragraphs (8; gate J). `chunk()` keeps paragraph breaks in segments (11).

**Characters no key types.** `dropUntypeable()` in `custom-text.js` takes out emoji (a skin tone, a joined family and a flag as one each, a keycap keeping its digit), U+FFFD, C1 controls and private-use characters (16, 17); the ellipsis glyph becomes three dots except beside Chinese or Japanese. `sanitizeReport()` counts every change with the replacement that makes it, so the preview's list is what was done.

**No frozen page.** The work runs in a module Web Worker (`workers/import-worker.js`, `engine/import-session.js`), which also keeps the book: the page receives counts, titles and the parts it shows, and the worker writes the segments and chapters to IndexedDB when Save is pressed. A 5 MB book on a four-times-slowed CPU now leaves the page's longest frame gap under 100 ms while it is read, and under 100 ms while it is saved (was 2,300 ms and 2,600 ms; gate G). The box shows the first 50,000 characters of a long text, down from 200,000. A long paste is scanned in the worker (19). Where a module worker cannot start, the same functions run on the page.

**Chapters.** Spelled-out chapter numbers ("Chapter One") are found (14; `chapter-detect.js`). The preview lists the chapters: untick one to join it to the one before (its heading stays as a line), rename one, read the whole text as one, or leave out what comes before the first chapter, such as a contents list (25).

**Titles.** From the file's own metadata (EPUB, Word, OpenDocument, RTF, a PDF's title when it is not a placeholder), a web page's or Markdown file's first heading, a plain-text file's first line when it reads as a title, or a paste's first line or first words (22, 24). Every fallback still goes through `cleanFilenameTitle()`.

**Storage.** Past the 60 million character total, Save asks before deleting the oldest texts and names them; Cancel deletes nothing (31; gate K). "1 segments" is "1 segment" (22).

**Kept working.** Saved texts are stored in the same shape (no migration needed: the index record and the IndexedDB record are unchanged); `storage-migrations` and `profile-null` pass. Nothing new leaves the device: the worker is the site's own script, files are read in the browser, and the privacy page's sentences on your texts stay true.

**Gates changed with this work.** `check-ocr-cleanup` (the box and the stored text are the passage with its wraps joined; the box preview is 50,000 characters), `check-custom-storage-branches` (a full disk refuses the worker's write too), `check-custom-card` (the filename fallbacks now go through one `titleOf()`).

## Left for the owner

- Right-to-left text (33): the preview draws Arabic and Hebrew right to left, but the practice page draws every text left to right. Typing order is right; the look is not.
- Texts saved before this keep any emoji they had; they are taken out only on the way in.
- A running head copied out of a PDF viewer cannot be told from a heading in a single paste; the preview shows it, and it can be deleted in the box.
- Legacy `.doc`, Kindle and iWork files are turned away with advice rather than read.
