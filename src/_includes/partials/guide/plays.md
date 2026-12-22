## Plays

The [plays](/plays/) are {% set scenes = plays | selectattr("scene") | length %}{{ scenes | num }} scenes from longer plays and {{ (plays.length - scenes) | num }} short plays whole: comedies, tragedies, and Noh plays. A play is typed as a book is, a page at a time, with the speaker's name before each speech and the stage directions in square brackets, as the edition prints them.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "plays", "phone", "The plays list on a phone: a search box, a Filters button, and a shelf of scene pictures with See all, over the list of plays.", "The plays on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "plays", "computer", "The plays list on a computer: a search box, a Filters button, and a shelf of scene pictures with See all, over the list of plays.", "The plays on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### Find a play

The page opens on a shelf of scenes, and **See all** opens it as a list. Search the plays by title or author. **Filters** keep one author, one kind (Comedy, Tragedy, or Noh play), scenes or whole plays, one length, or the plays by how far you are in them. The list can be sorted oldest or newest first, by title or author, shortest or longest first, or by what you typed last.

### What a play's page shows

A play's page is a book's page. Its title has the word Scene or Play over it, and its Details give the author, the year, and the kind. A scene says which play it comes from and links the whole play when the [library](/guide/library/) has it. **Type** (or **Continue**, once you have begun) and **Read** work as they do for a book, and so do the pages, your place, and **Your typing** at the foot. A play translated from another language names its translator.

<details class="article-more">
<summary>Sources and suggestions</summary>

Every play was published in {{ publicDomain.lastYear }} or earlier, and so was every translation. Each is typed from the [Standard Ebooks](https://standardebooks.org/) edition named on its page, with the date it was first released. Know a play or a scene that belongs here? [Suggest a play](/contact/?about=type&kind=play).

</details>
