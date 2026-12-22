## Speeches

The [speeches](/speeches/) are {{ speeches.length | num }} speeches from every age: orations of Greece and Rome, sermons, speeches in parliaments and from the dock, and the inaugural and State of the Union addresses of the presidents of the United States. A speech is typed as a book is, a page at a time, with your place kept paragraph by paragraph.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "speeches", "phone", "The speeches list on a phone: a search box, a Filters button, and one speech to start with, with Start typing and Read buttons, over the list of speeches.", "The speeches on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "speeches", "computer", "The speeches list on a computer: a search box, a Filters button, and one speech to start with, with Start typing and Read buttons, over the list of speeches.", "The speeches on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### Find a speech

The page opens on one speech to start with, with **Start typing** and **Read**. A search or a filter puts it away and shows the list alone. Search by title, speaker, year, occasion, or any word in the text. **Filters** keep one age, one country, one speaker, one kind, one length, or the speeches by how far you are in them. The list opens oldest first, and sorts newest first, by title or speaker, by length, or by what you typed last.

{% set eraNames = { "ancient": "The ancient world", "medieval": "500 to 1599", "early-modern": "1600 to 1799", "1800s": "The 1800s", "1900-1945": "1900 to 1945", "since-1946": "Since 1946" } %}{% set byEra = speeches | groupby("era") %}{% set eraRows = [] %}{% for k, name in eraNames %}{% if byEra[k] %}{% set eraRows = (eraRows.push([name, byEra[k].length]), eraRows) %}{% endif %}{% endfor %}
{% guideChart "Speeches in each age", eraRows, "speeches", "Age" %}

### What a speech's page shows

A speech's page is a book's page, with the word Speech over its title. Its details say who gave the speech and when, where, on what occasion, and what kind it was. A speech over 2,500 words is split into parts of about 2,000 words each, and the page moves between them. **Type** (or **Continue**, once you have begun) and **Read** work as they do for a book. See [Books](/guide/library/) for the page and the details.

### What you type from a speech

What you type is the speaker's words as the edition prints them, in its paragraphs. The edition's own headings, notes, and footnotes are left out, and so are its notes of what the audience did, such as "(Applause.)". Where the edition prints only part of a speech, the speech's page says so.

In your stats a speech run is its own kind, Speech. It counts toward your totals, your streak, and your measured speed, and sets no personal best.

<details class="article-more">
<summary>Sources and suggestions</summary>

Every speech was published before {{ publicDomain.lastYear }}, or was given by an official of the United States government in office, whose words in office the government does not copyright. Each speech's page says which, and names and links the edition its text is typed from, [Project Gutenberg](https://www.gutenberg.org/) or [Wikisource](https://en.wikisource.org/). Know a speech that belongs here? [Suggest a speech](/contact/?about=type&kind=speech).

</details>
