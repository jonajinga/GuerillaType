<h2 id="todays-picks">Today's picks</h2>

The [Today](/today/) page picks {{ todaySet.size | num }} texts for the day: {{ todaySet.sentence }}. They are the same for everyone, shortest first. The picks change at your own midnight, and the daily text changes at midnight UTC.

### What the page lists

Today is the first row of Browse in the [Library menu](/menu/library/). Each row names its kind, the pick, a short reason, and at its end how long the pick takes to type.

| Row | What it opens |
| --- | --- |
{% for s in todaySet.slots %}| **{{ s.label }}** | {% if s.id == "daily" %}The daily text, to type.{% else %}{% for k in s.kinds %}{{ todaySet.kinds[k].one }}{% if not loop.last %}, {% endif %}{% endfor %}, ready to type.{% endif %} |
{% endfor %}
Each slot turns through its kinds from day to day, so the set changes across a week. A pick is never longer than its slot allows: 60 words for something short, 400 for a quote, verse, prose, or a speech, and 50 for the daily text. A book or a story gives one whole paragraph. A speech is given whole where it fits, and otherwise as one paragraph.

### How a pick is chosen

A date comes first. A speech given on the date is the day's speech. A text by an author born or died on the date takes a slot: a book or a story the prose, a poem the verse, and a speech the speech when none was given that day. Any other slot is dealt, and the picks do not repeat by the calendar, so nothing comes twice until every text of its kind has had a day.

Each pick has a reason in one short line, made from the data, such as "Given on this day in 1826" or "Born on this day in 1775".

Some days are an author's day. Where the date brings a pick by an author, and that author has a quote, verse, prose, a speech, or a line of self-talk in the Library for other slots too, those are theirs as well. When that makes {{ todaySet.themeMin }} of the picks or more, a line under the date says whose day it is, and its tooltip names the picks. Today's quote in Practice is the same quote that day.

### Your day

- **Start the next pick** opens the first pick you have not typed yet.
- A count shows how many of the day's picks you have typed.
- **Share today** makes a picture of the day's marks, once you have typed a pick.
- Under the date, above the picks, the last seven days show as rings, each filled by the share of that day's picks you typed. Press a ring to open that day. There is no streak, and a missed day costs nothing.

The marks are kept in your profile on this device. A run marks its pick when you type it to the end.

### The daily text

The daily text is 50 common words, the same 50 for everyone today. It is practice: it sets no personal best, since the same words come back all day. {% if site.accounts.enabled %}On the daily text, runs already sent to today's daily board near your speed race with you as faint cursors, with no names (Settings, under While you type, turns them off). {% endif %}

### What the time at a row's end means

The time at a row's end is the time to type that pick. It uses your recent speed once you have runs, and {{ timeDefaultWpm }} wpm until then. [How long a text takes](/guide/how-long-a-text-takes/) says how.

{% if site.accounts.enabled %}### With everyone

A group under the list has **Today's duel**, which says To type, Won, Lost, or Tied once you are signed in, and **Daily board**, which shows your place on it. A last row, **Hardest word today**, names the word people missed most in the language of your word list. It has nothing to press, and it stays out of sight until the account service has answered.
{% endif %}
