## Your texts

The [your texts page](/texts/) opens on your texts. At the top, **Where you left off** shows the text you typed last, how far along it is and about how long it has left at your recent speed, with one button, **Continue**, to go on from your place. Under it, each text is one row, a link to that text's own page, with its title, its words and chapters, and one fact (the percent typed, **New** when nothing is typed yet, or a check when all of it is).

**A text's page** has everything for that text. At the top are its title and **More**, which holds Start over, Word test, Rename, Export and Remove. **Continue** sits beside a bar and one line, such as "Chapter 4/15 · 38%", that say where you are; it reads **Start** for a text you have not begun and **Type again** for one you have finished. Four numbers follow. **Speed** and **Accuracy** are the averages of your runs in this text, **Typed** is the time you have spent typing it, and **Left** is the time what is left would take at your speed in this text (at your recent speed, until you have typed some of it). Point at a number to see how it is worked out. A text of more than one chapter, with two of them typed, also shows **Speed by chapter**, a bar for each chapter you have typed. Under the numbers is the **Contents**: every chapter, each a link to its first page, with a check, its speed and its accuracy once you have typed all of it, a small bar while you are part of the way through, and its length in pages before you begin. A text of one chapter lists its pages instead. A long text shows 60 rows at a time, with **Show 60 more** under them. At the foot, **Save as lesson** is a switch. The numbers stay in this browser.{% if site.accounts.enabled %} Signed in, a text your account keeps on this device only says so under its title, and why when you point at it.{% endif %}

**Add**, beside **Export all**, opens [Add a text](/texts/add/), where you add a text to type. One box takes it in three ways:

- **Paste:** copy a text from anywhere and paste it into the box. A paste from Word or Google Docs keeps its paragraphs, and so does text copied out of a PDF viewer: its lines are joined back into paragraphs and words broken at the end of a line are joined up.
- **Choose a file**, or drop one on the box: plain text, Markdown, Word (`.docx`), OpenDocument (`.odt`), RTF, a saved web page, EPUB or PDF. A whole book is fine, and the page says how far it has got while it reads one.
- **Title:** taken from the file, or from the first line of a paste. Change it if you like.

Before you save, the page shows what you will type, exactly as the practice page will ask for it, by chapter or by part, and lists everything it changed on the way and why: special spaces and tabs made into ordinary spaces, invisible characters taken out, emoji taken out (no key types them), and, in a scan, the marks a text-recognition app left behind.

Under Chapters you can join a chapter to the one before it, rename one, read the whole text as one, or leave out what comes before the first chapter, such as a contents list.

The texts you save stay in this browser.{% if site.accounts.enabled %} Signed in, they go to your account too, up to 100,000 characters a text and 1,000,000 in all, so every device you sign in on has them. A text past that stays in this browser, and the list marks it On this device only.{% endif %} One text can hold up to 12 million characters, and all your texts together up to 60 million. {# The longest book in the library and how many there are, from the data (src/_data/books.js leaves out the books held back), so the sentence stays true as books come and go. #}{% set longest = books | sort(true, false, "charCount") | first %}That is about {{ (12000000 / longest.charCount) | round }} times the length of *{{ longest.title }}*, the longest of the {{ books.length }} books in the library, so whole books are fine: nothing is trimmed.

The limit is measured on the text, not the file: a 6 MB PDF full of fonts and pictures often holds only a few hundred thousand characters of prose. A file too large to hold a text that fits is refused before it is read, with its size and the limit: a text file over 48 MB, or any other file over 100 MB. The texts are kept in the browser's database (IndexedDB), with only a small record of each (its title, its parts and where you stopped) in localStorage.

If a browser refuses the site a database, as some locked-down private windows do, a text can hold about 512,000 characters at most; a longer one is cut at the end of a sentence, and the page says by how much. If a new text would not fit, the page asks before it deletes your oldest texts to make room. Removed texts take room too, until you delete them for good.

After you save a text, the page asks your browser to keep the site's storage when your device runs low on space. Some browsers ask you first. If the browser cannot save a change to a text, such as a new title or your place in it, the page says so and says what to do.

Each text has one place: where you last stopped typing it. **Continue** always opens there, whether you stopped in the middle of a page or at the end of a chapter, and opening a chapter or a part without typing in it does not move your place. A text is typed a page at a time, and a part is the smallest piece it is kept in:

- **Pages:** the text split at its own headings, each chapter shown six paragraphs to a page, with your place kept paragraph by paragraph, as in a [library](/library/) book. Continue goes on from the very character where you last stopped, in whichever chapter that was, even one you left part way. An EPUB, a Word or OpenDocument file, a web page and a Markdown file bring their own chapters. In a plain text, lines such as `CHAPTER I`, `Part 2` or `Chapter One` start a chapter. A text with no headings is read as one long chapter. When you add a text, the page says how many chapters it found.
- **Parts:** a part is one paragraph, typed as one run. Headings and the title are shown, and never typed.

On the practice page a text of your own has one header, whichever way you type it. Its title is the way back to the text's page. A text of more than one chapter shows "Chapter 4/15", which opens the list of its chapters; any chapter opens at its first page. A thin bar shows how much of the whole text you have typed. Under the text, the page says "Page 2/5" or, in parts, "Part 12/481", the part's number in the whole text.

**Start over**, in More on a text's page, asks first, then clears your place and what you have typed of that text. The text and its numbers stay.

**Export**, in More on a text's page, saves that text as a file: plain text, or Markdown with its chapters as headings. **Export all**, beside Add, saves every text in one backup file, each with your place in it. To bring them back, in this browser or another, add that file on [Add a text](/texts/add/), in the same box that takes a text: a text already there is left as it is, and nothing is deleted to make room. The files are made on your device and go only where you put them. The profile backup in [Settings](/settings/) holds your profiles, not your texts; when you export it, it offers to save your texts as a second file.

**Remove**, in More on a text's page, takes the text off your list at once and goes back to Your texts. It asks nothing. A message there says which text was removed and has **Undo**, and it stays until your next click or key press. Undo puts the text back where it was, with your place in it, its numbers and its Save as lesson switch. A removed text is kept 30 days in this browser. While there is one, **Removed texts** is a link under your list. There, each text shows when it was removed and until when it is kept, with two buttons. **Put back** returns it to your list as it was. **Delete** asks once, then deletes it for good: its words, your place in it and its numbers are gone and cannot be put back. After 30 days a removed text is deleted for good. It takes room until then, so deleting it for good frees room for a new text.{% if site.accounts.enabled %} Signed in, removing a text takes it out of your account, and putting it back adds it again.{% endif %}

**Save as lesson**, the switch at the foot of a text's page, pins the text to the bottom of the [lessons page](/lessons/), so you can work through it over many days.

A PDF added as a file loses its running heads and page numbers. Text copied out of a PDF loses the page numbers between its lines, but a running head stays, so take it out of the box before you save. A scanned PDF with no text in it cannot be read: run it through a text-recognition (OCR) app first and add the result.

{% if site.accounts.enabled %}The text stays on your device, and signed in in your own account, where nobody else can open it, unless you share a run of it. There is no telemetry.{% else %}The text stays on your device unless you share a run of it. There is no upload, no sync, no telemetry.{% endif %} The one way the words travel is a share link you build yourself: the words ride in the part of the link after the #, which browsers never send to this site. The link carries them wherever you send it, and anyone with the link can read them, so share a text only if you would publish it.

### Your word lists

Choose **Word lists** at the top of [Your texts](/texts/#word-lists), and **Your word lists** makes a list of your own words or phrases to type in a time test or a word test, like any of the site's word lists.

Type or paste the words, or add a plain text file, and choose:

- **What stays together:** nothing (each word on its own), each line, or the words between `|` signs, as in `good morning | thank you | see you soon`. A phrase kept together counts as one in a word test.
- **Order in a test:** shuffled (each once, then shuffled again), random (any of them at any time), or in order (as written, from the start).

Each list's card has **Type for 30 seconds** and **Type 25 words**; after that, the list is under **Word list** on the practice page, in **Your word lists**, with every length, punctuation and numbers, the rules and the modifiers.

Each list keeps its own personal bests, setup by setup, and its runs count toward your stats. **Edit** changes a list and **Delete** deletes it. A list holds up to 10,000 words or phrases, and this browser keeps up to 50 lists.

Your word lists stay in this browser{% if site.accounts.enabled %}, and signed in they go to your account too, so every device you sign in on has them{% endif %}. A run you share on one keeps the long link, with its words after the #, as a run of one of your texts does. The word filter never reads them: your words are your own.
