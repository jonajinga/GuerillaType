## Library

The [library](/library/) holds {{ books.length | num }} public-domain books to type. Each book is split into chapters, and each chapter into pages of about the same length, whole paragraphs to a page.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "library", "phone", "The library on a phone: a search box, a Filters button, and the first shelf of book covers.", "The library on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "library", "computer", "The library on a computer: a search box, a Filters button, and a shelf of book covers.", "The library on a computer." %}
{% endguideTab %}
{% endguideTabs %}

The library opens on shelves of covers. Each shelf scrolls sideways: swipe it, use `Tab` to move from cover to cover, or on a computer with a mouse press the arrows beside **See all**, which opens the whole shelf. **Continue reading** comes first while you have a book started and not finished, with how much of each you have typed. The themed shelves follow, and under them the rest of the library as large links, grouped as the Library menu groups them. Every book is listed below those, with the search and **Filters** at the top of the page; while a search or a filter is on, the page shows the list alone.

- **Continue** goes on from the very character where you stopped typing, or from the first paragraph you have not typed yet; **Read** opens the reader in Zen, the text alone. Where you stopped part way into a paragraph, the page shows the part you typed in a quieter ink, with a short line at the spot.
- A book's page opens on the book: the cover, the title, the author and the year, its description from its Standard Ebooks edition where it has one (a long one shows its first paragraph, and **More** shows the rest), a thin line of how much you have typed with the page where you stopped, and **Continue** and **Read**. On a phone it is one column, with the description last.
- Under it, the chapters are a list. The one you are reading says Reading, and choosing one opens it on the page below; **Show all** lists every chapter of a long book.
- **Type this page** types the page in front of you, and clicking a paragraph types just that one. You can skip ahead; any paragraph you finish is marked, in any order.
- The cover opens the details: the source, the times, **Share** and **Reset progress**. A text with no cover has a plain card with its title in its place.
- **Reset progress** clears your typed place in that book, and **Reset page** clears one page. Neither touches your place in the reader or the read mark; the eraser beside the read mark takes that off.
- **Your typing**, at the foot of a book's page once you have typed in it, gives your average speed with your best, your accuracy, the time you typed it with your runs, and how much of it is typed, then your speed in each chapter you typed. A story, a speech, a play, a poem, a fable and an idiom have it on their pages too. **Reset progress** leaves it as it is: it is what you typed. [By work](#by-work-in-stats), in Stats, lists every work you typed.

<details class="article-more">
<summary>Suggest a book</summary>

Know a public-domain book that belongs here? [Suggest a book](/contact/?about=type&kind=book).

</details>

### Authors and sources

An author's name is a link wherever it shows, when they have two texts or more here.

It opens their page on the [authors](/authors/) page: their dates and where they were from, a short note on them, their books as covers with how much you have typed, then their short stories, poems, speeches, quotes, songs, rhymes, fables and self-talk lines, each under a heading of its own. The authors page lists them all, with a search; the library's Filters link it too. An author with only one text here has no page; the note on them is at the foot of their book's page.

Where a quote, a poem or a self-talk line names the work it is from, and that work is here, the work's title is a link to its page. A source that is not here stays plain. Following one in the middle of a run pauses the run first.

### How long a text takes

A book's details say how long it takes to read and to type, in a small table with a row for the book, its chapter and its page. The lists of books, stories, speeches, poems and parables give each row's typing time, and so do your texts and the Wikipedia articles you opened.

The reading time is at 240 words a minute, an ordinary pace for reading to yourself. The typing time is at your own recent speed: the middle speed of your last 20 runs, of any kind, so one fast or slow run does not swing it, and it goes up as you get faster. Until you have 3 runs it is at 40 wpm. Each list says the same in its information window.

Once you have typed part of a text, the time is the time left from your place. Every time is rounded ("about 3 hours"), and the speed is shown in the unit you chose in Settings.

{% if held.similar %}
### Similar books and recommendations

Under a book's page, **Similar books** lists up to six others like it: by the same author, on the same subjects (from the Standard Ebooks edition's own subject tags), of the same genre, from the same years, or of a like length.

Each row says the reason that counted most. They are worked out when the site is built, from the books alone, so they are the same for everyone. Stories and speeches have the same list of stories and speeches.

On the [library](/library/)'s shelves, **Recommended for you** starts with a few short, well-known books. Once you have typed part of a book or read one to its end in the reader, it lists books like those instead, the most recent counting most, and leaves out any you have started or read. Your browser works this out from your profile; nothing about what you read or type is sent anywhere.

{% endif %}

### Covers, larger

Click a cover in a list, or a fable's picture, to see it larger, with one line of credit under it: the work, the artist and the year. The i beside it says where the picture comes from and why it may be shown here. On a fable's page `Enter` opens it too. Close it with the X, `Esc`, a click outside, or a swipe down on a touch screen.

### Restart and skip in a long text

In a book, a poem, a parable, an idiom, or one of your texts, three actions help with a long text. Each has a key, and each is a button beside Restart (on a phone, in a row under the text, with **Options**):

- **Restart paragraph** (`Tab`) takes the cursor back to the start of the paragraph you are typing. What you typed before it stays. `Tab` then `Enter` restarts the whole text, and a second `Tab` moves on through the page. Settings → Restart paragraph can give Tab back to Quick restart.
- **Skip sentence** (`Shift + Enter`) moves on to the next sentence without typing the rest of this one.
- **Skip paragraph** (`Ctrl + Enter`, or `Cmd + Enter` on a Mac) moves on to the next paragraph.

In a poem each line is a paragraph, and a sentence ends at the end of its line at most. A skipped part shows struck through and counts toward nothing: not your speed, your accuracy, or your keys.

A paragraph with a skipped part is not marked typed, a poem or parable with one is not marked done, and the results card says how much you skipped. Backspace, or Restart paragraph, brings a skipped part back to type. Backspace set to Inside the word or to Off, in Settings, takes Restart paragraph away too.

### First lines and last lines

The [first lines](/first-lines/) page gives the first sentence of {{ bookLines[0].rows.length | num }} of the books, and the [last lines](/last-lines/) page the last sentence of {{ bookLines[1].rows.length | num }}. Each is taken from the book's first or last paragraph as the text stands here, so a few are an epigraph or a heading, and a last line may give the ending away.

Plays and books of verse are left out, and so is a preface, an introduction, an appendix or a page of notes. Search the lines, titles and authors, filter by genre or length, or press Random. A line opens the paragraph it belongs to, ready to type, and the run counts toward the book.

### Today's picks

The [Today](/today/) page, at the top of the Library, gives the day's set of {{ todaySet.size }} picks, shortest first: {{ todaySet.sentence }}. All but the daily text come from the Library, and each of those slots turns through its kinds from day to day, {{ todaySet.libraryKinds }} kinds in all: {% for s in todaySet.slots %}{% if s.kinds.length > 1 %}{{ s.say }} is {% for k in s.kinds %}{% if loop.last %}or {% endif %}{{ todaySet.kinds[k].one }}{% if not loop.last %}, {% endif %}{% endfor %}; {% endif %}{% endfor %}the quote is the same one Practice types as Today's quote. A long speech gives one paragraph of it, and nothing is over ten minutes at 40 wpm.

A pick that belongs to the date comes first: a speech given on this day, or a text by an author born or died on it. Otherwise each kind is dealt in a fixed order, counted from one first day, so nothing comes twice until its kind has been all used. Each row gives its pick a reason in a few words, such as the year of the work. Some days are an author's day. Where the date brings a pick by an author, and that author has a quote, verse, prose, a speech, or a line of self-talk in the Library for other slots too, those are theirs as well. When that makes {{ todaySet.themeMin }} of the picks or more, a line under the date says whose day it is, and its tooltip names the picks. A pick you type to its end is marked: its row shows the speed of your run and a check, and the count beside the date, such as 2/{{ todaySet.size }}, says how many of the day's picks you have typed. **Start the next pick** opens the first one not yet typed, and the results card of a pick offers **Next pick**; after a paragraph of a book, a story, or a speech, the card's More menu opens the whole text. The Library's menu shows the same count. The marks are kept with your profile in this browser, for 35 days{% if site.accounts.enabled %}, and where your profile is in your account they follow it to your other devices{% endif %}. A day missed costs nothing.

Under the date, above the picks, a ring for each of the last seven days fills as you type that day's picks, and a ring opens its day: every day has an address of its own, and a past day can still be typed. There is no streak to keep. Once you have typed a pick, **Share today** makes a picture of the day, with the date, which picks you typed, and your speeds, and a link to that day's picks. The picture is made in your browser and has no name and none of the words. On a wide screen, the opening lines of the next pick stand beside the list.

{% if site.accounts.enabled %}Under the day's picks, **With everyone** has three rows. **Today's duel** says where yours stands: To type, Won, Lost, Tied, or Nobody yet, when nobody has a run to race. Opening the page never starts a duel; the row opens Duels. **Daily board** shows your place among everyone on today's board, such as 41st/212, or Not entered. **Hardest word today** is the word typists missed most. The duel and the board show a value only when you are signed in.

{% endif %}The picks are the same for everyone on a date and change at your own midnight, and the page gives the date under its title. The daily text, 50 common words, changes at midnight UTC. {% if site.accounts.enabled %}On the daily text, runs already sent to today's daily board near your speed race with you as faint cursors, with no names (Settings, under While you type, turns them off). {% endif %}A daily text sets no personal best, since the same words come back all day.

<details class="article-more" id="shelves">
<summary>Shelves</summary>

The [shelves](/shelves/) gather texts by theme, by length, and by period.

A theme's shelf holds the books whose Standard Ebooks edition carries that subject, and the short stories from a collection that carries it and no other. **The sea** holds the sea songs and the poems about the sea. A shelf of a length holds the short stories and speeches that take that long to type at 40 wpm, and **The ancient world** the books, speeches, and poems from before the year 500.

</details>
