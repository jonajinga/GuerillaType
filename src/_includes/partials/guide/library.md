## Library

The [library](/library/) holds {{ books.length }} public-domain books to type. Each book is split into chapters, and each chapter into pages of about the same length, whole paragraphs to a page.

A book's page opens on the page where you left off, with the title, the author and the cover above it.

- **Continue** opens the first paragraph you have not typed yet, and **Read** beside it opens the text in the reader.
- **Type this page**, under the page, types the page in front of you, and clicking a paragraph types just that one. You can skip ahead; any paragraph you finish is marked, in any order. Beside it, the chapter list and the arrows turn the page.
- The cover (or the information button, for a text without one) opens the details: the cover larger, the author and year, the translator and the edition, the chapters, how much you have typed, the times, **Share** and **Reset progress**.
- **Reset progress** clears your typed place in that book, and **Reset page** clears one page. Neither touches your place in the reader or the read mark; the eraser beside the read mark takes that off.

Books are long. A chapter or two at a sitting is plenty.

### Authors and sources

An author's name is a link wherever it shows, when they have two texts or more here: under the title of a book, a story, a speech or a poem, under a quote or a book on the practice page and in the reader, and in the lists of quotes, poems, stories, speeches, songs, rhymes and self-talk.

It opens their entry on the [authors](/authors/) page, with every book, short story, poem and speech of theirs and links to their quotes, songs, rhymes, fables and self-talk lines. The authors page lists them all, with a search; Browse by author on the library page opens it too.

Where a quote, a poem or a self-talk line names the work it is from, and that work is here, the work's title is a link to its page. A source that is not here stays plain. Following one in the middle of a run pauses the run first.

### How long a text takes

A book's details say how long it takes to read and to type, and so do the details of stories and speeches, the pages of poems and parables, the reader, the lists of books, stories and speeches, your texts and the Wikipedia articles you opened. A book's details also give the time for the page you are on and its chapter.

The reading time is at 240 words a minute, an ordinary pace for reading to yourself. The typing time is at your own recent speed: the middle speed of your last 20 runs, of any kind, so one fast or slow run does not swing it, and it goes up as you get faster. Until you have 3 runs it is at 40 wpm, and the page says so.

Once you have typed part of a text, the time is the time left from your place. Every time is rounded ("about 3 hours"), and the speed is shown in the unit you chose in Settings. On the lists of books, stories, speeches, poems, parables, songs and rhymes, **Shortest first** and **Longest first** sort by length, which is the same as sorting by time.

{% if held.similar %}
### Similar books and recommendations

Under a book's page, **Similar books** lists up to six others like it: by the same author, on the same subjects (from the Standard Ebooks edition's own subject tags), of the same genre, from the same years, or of a like length.

Each row says the reason that counted most. They are worked out when the site is built, from the books alone, so they are the same for everyone. Stories and speeches have the same list of stories and speeches.

At the top of the [library](/library/), **Recommended for you** starts with a few short, well-known books. Once you have typed part of a book or read one to its end in the reader, it lists books like those instead, the most recent counting most, and leaves out any you have started or read. Your browser works this out from your profile; nothing about what you read or type is sent anywhere.

{% endif %}

### Covers, larger

Click a fable's picture, or a cover in a list, to see it larger, with its title, the artist, and why it may be shown here. On a fable's page the picture is a button, so `Enter` opens it too. On a book's or a story's page, the cover beside the title opens the details, with the cover larger and the artist; the [license page](/license/) says why it may be shown here. Close either with the X, `Esc`, a click outside it, or a swipe down on a touch screen.

### Restart and skip in a long text

In a book, a poem, a parable, an idiom, or one of your texts, three actions help with a long text. Each has a key, and each is a button beside Restart (on a phone, in a row over the text):

- **Restart paragraph** (`Tab`) takes the cursor back to the start of the paragraph you are typing. What you typed before it stays. `Tab` then `Enter` restarts the whole text, and a second `Tab` moves on through the page. Settings → Restart paragraph can give Tab back to Quick restart.
- **Skip sentence** (`Shift + Enter`) moves on to the next sentence without typing the rest of this one.
- **Skip paragraph** (`Ctrl + Enter`, or `Cmd + Enter` on a Mac) moves on to the next paragraph.

In a poem each line is a paragraph, and a sentence ends at the end of its line at most. A skipped part shows struck through and counts toward nothing: not your speed, your accuracy, or your keys.

A paragraph with a skipped part is not marked typed, a poem or parable with one is not marked done, and the results card says how much you skipped. Backspace, or Restart paragraph, brings a skipped part back to type. Backspace set to Inside the word or to Off, in Settings, takes Restart paragraph away too.

### First lines and last lines

The [first lines](/first-lines/) page gives the first sentence of {{ bookLines[0].rows.length | num }} of the books, and the [last lines](/last-lines/) page the last sentence of {{ bookLines[1].rows.length | num }}. Each is taken from the book's first or last paragraph as the text stands here, so a few are an epigraph or a heading, and a last line may give the ending away.

Plays and books of verse are left out. Search the lines, titles and authors, filter by genre or length, or press **Random line**. A line leads to its book, and **Type** opens the paragraph the line belongs to, which counts toward the book.

### Today's picks

Under the test on the [home page](/), **Today** names a book, a passage, a fact and a speech. They change each day at midnight UTC and are the same for everyone. The same date brings the same four each year, until the library changes.
