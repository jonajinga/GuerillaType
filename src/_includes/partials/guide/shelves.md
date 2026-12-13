<h2 id="shelves">Shelves</h2>

The [shelves](/shelves/) gather texts from across the library by theme, by length, and by period. Each shelf is a short list, ready to type.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "shelves", "phone", "The shelves page on a phone: the heading Shelves and a list of themes, each with the number of texts on its shelf.", "The shelves on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "shelves", "computer", "The shelves page on a computer: the heading Shelves and a list of themes, from Mysteries to The sea, each with the number of texts on its shelf.", "The shelves on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### The shelves there are

There are {{ shelves.all.length | num }} shelves, in {{ shelves.groups.length | num }} groups. Each row shows how many texts its shelf holds.

| Group | Shelves |
| --- | --- |
{% for g in shelves.groups %}| {{ g.label }} | {% for s in g.shelves %}[{{ s.name }}]({{ s.permalink }}){% if not loop.last %}, {% endif %}{% endfor %} |
{% endfor %}

### What a shelf holds

- **A theme** holds the books whose Standard Ebooks edition carries that subject, and the short stories from a collection that carries it and no other. A collection that mixes themes puts none of its stories on a theme shelf. **The sea** holds the sea songs and the poems about the sea.
- **A length** holds the short stories and speeches that take that long to type at {{ timeDefaultWpm }} wpm.
- **The ancient world** holds the books, speeches, and poems from before the year 500.

The shelves and their order are chosen by hand. The counts come from the texts themselves.

### What a shelf's page offers

A shelf opens as a list with a search, **Filters**, and **Random text**. A shelf that holds more than one kind of text has a Kind filter, and the sorts run from title and author to year and length. A row shows the author, the year, the kind where the shelf holds more than one, and how long the text takes to type. The title opens the text ready to type.{% if site.accounts.enabled %} Signed in, **Suggest to a friend** sends a shelf to a friend.{% endif %}
