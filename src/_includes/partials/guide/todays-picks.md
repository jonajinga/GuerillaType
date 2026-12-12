<h2 id="todays-picks">Today's picks</h2>

The [Today](/today/) page picks a book passage, a quote passage, a fact, a speech, and a daily text of words for the day. They are the same for everyone and change at midnight UTC.

### What the page lists

Today is the first row of Browse in the [Library menu](/menu/library/). Each row names the day's pick, and a short time at its end says how long it takes to type.

| Row | What it opens |
| --- | --- |
| **Book** | One whole paragraph of a book, ready to type. |
| **The whole book** | The book's own page. |
| **Passage** | A passage of a quote, ready to type. |
| **Fact** | A fact, in the reader. |
| **Speech** | A short speech whole, or one paragraph of a longer one, ready to type. |
| **On this day** | A speech given on today's date in some year. |
| **The whole speech** | The speech's own page. |
| **Daily text** | 50 common words to type. |

None of the book, passage, fact, and speech picks takes more than 10 minutes to type at {{ timeDefaultWpm }} wpm. A book's pick is one whole paragraph of at least 80 words. A passage or fact that is too long is left out. A day's picks change only when the library does, and the same day brings the same picks every year.

### What On this day shows

The row looks for a speech given on today's date, in any year. With none, it takes the nearest within three days and says "This week in" and the year. If no speech is that near, it names an author of the library born or died on the date, or within three days of it, and opens a text of theirs. With nothing near at all, the row says that no speech in the library was given this week.

### The daily text

The daily text is 50 common words, the same 50 for everyone today. It is practice: it sets no personal best, since the same words come back all day.{% if site.accounts.enabled %} Up to four faint cursors of runs already sent to today's daily board, near your speed, race with you, with no names. **Ghosts on the daily text**, in [Settings, While you type](/settings/while-you-type/#pref-crowdGhosts), turns them off.{% endif %}

### What the time at a row's end means

The time at a row's end is the time to type that pick. It uses your recent speed once you have runs, and {{ timeDefaultWpm }} wpm until then. [How long a text takes](/guide/how-long-a-text-takes/) says how.

{% if site.accounts.enabled %}A last row, **Hardest word today**, names the word people missed most in the language of your word list. It has nothing to press, and it stays out of sight until the account service has answered.
{% endif %}
