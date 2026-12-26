---
release: 494
date: 2026-12-12
order: 522
title: "Hard texts read true"
labels: [your-texts]
---
- Fixed: A page you type in two visits now counts as typed. Stop part way, come back, finish it, and its paragraphs are all marked, the same as typing it straight through. Library books do the same.
- Fixed: Code, and anything else you paste or add as a plain-text file, is kept as you wrote it. Words in angle brackets such as `<aside>`, and codes such as `&amp;`, are no longer taken out. A web page, EPUB, Word, or OpenDocument file still has its markup removed.
- Fixed: Editing a text no longer moves your place by a character or two. A change before your place moves it by exactly the change in length, a change after it leaves it alone, and a place in code or verse stays put.
- Fixed: Ligatures such as ﬁ and ﬂ are spelled as their letters, so every key you have can type them. The preview counts them.
- Better: Text pasted from a scan, or added as a plain-text file, loses its running heads, its page numbers on lines of their own, and a contents list set with dotted lines. The preview counts each, and the cleanup switch turns it off.
- Better: The list of changes names every mark the scan cleanup removes, footnote marks and daggers included.
- Better: A single text you export as plain text or Markdown comes back as it was: the same title, chapters, and words, with no title typed twice and no extra chapter. Verse and code come back as verse and code.
- Fixed: A poem whose lines start in lower case is now guessed as verse, with its stanzas and indentation kept. Text wrapped at one width stays prose.
- Fixed: A PDF whose own title is a web address, such as about:blank, is named for its file instead.
