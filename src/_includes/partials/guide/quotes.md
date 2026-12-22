## Quotes

The [quotes](/quotes/) page lists all {{ quotes.length | num }} quotes the site has, every one in the public domain, with a search, **Filters**, and **Random quote**. A quote is a line or a short passage from a book, poem, play, or speech.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "quotes", "phone", "The quotes list on a phone: a search box, a Filters button, a shuffle button, and the first quotes, each with its author, work, and year.", "The quotes on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "quotes", "computer", "The quotes list on a computer: a search box, a Filters button, a shuffle button, and the first quotes, each with its author, work, and year.", "The quotes on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### Find a quote

Search reads the words, authors, works, and years. **Filters** keep one time of publication, one author, where the quote was found (Texts on this site, Early printings, or Earlier picks, checked by hand), one length (Short, Medium, Long, or Very long, which are passages), or your marks: Favorites, Typed, Not typed yet, or Read in the reader. The list sorts by author, by year either way, by length, or by what you typed last.

A passage shows its opening in the list. The reader has it whole.

### Type or read a quote

No quote has a page of its own. The quote's text types it on the practice page, with exactly that quote. On a computer **Read**, which shows when you point at the row, opens it in the reader. On a phone the title is the one thing to press. **Save to my texts**, in the reader's More, adds it to [your texts](/guide/your-texts/). **Type my favorites** types the quotes you favorited, one after another. **Your collections** opens your own lists of quotes, poems, idioms, and parables.

An entry you have typed is marked as done, and one you have read to the end in the reader is marked read. **Clear all marks** takes off every typed mark and every read mark.

### Where a quote's best is kept

A quote test keeps two personal bests: one for its length and one for that quote. See the [Quote test](/guide/quote-test/).

{% if site.accounts.enabled %}
Many of the quotes, {{ quoteFacets.boards | num }} of them, have a [leaderboard](/guide/how-ranking-works/) of their own. Signed in, a run of one posts itself to its board when it ends, if the server would take it and Post my runs to the boards is on, and its results card says where it went or why it was not posted.
{% endif %}

<details class="article-more">
<summary>Sources and suggestions</summary>

Every quote here was published in {{ publicDomain.lastYear }} or earlier, or is the work of a United States official in office. Most are typed from the books, poems, plays, speeches, and songs on this site; the rest from early printings of their own works, found with the guides named on the [license page](/license/#quotes). Know a quote that belongs here? [Suggest a quote](/contact/?about=type&kind=quote).

</details>
