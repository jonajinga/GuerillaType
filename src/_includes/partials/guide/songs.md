## Songs

The [songs](/songs/) are {{ songs.length | num }} songs to read and type, every one published in {{ publicDomain.lastYear }} or earlier: ballads, folk songs, sea songs and shanties, popular songs, stage songs, patriotic songs, and national anthems. A song is typed verse by verse, and your place is kept to the character, as in a book.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "songs", "phone", "The songs list on a phone: a search box, a Filters button, a shuffle button, and one song to start with, with Start typing and Read buttons, over the list of songs.", "The songs on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "songs", "computer", "The songs list on a computer: a search box, a Filters button, a shuffle button, and one song to start with, with Start typing and Read buttons, over the list of songs.", "The songs on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### Find a song

The page opens on one song to start with, with **Start typing** and **Read**. A search or a filter puts it away and shows the list alone. Search by title, writer, first line, or the words of a song. **Filters** keep one kind, one time (from before 1700 to {{ publicDomain.lastYear }}), one country, one writer, one length, or the songs by your marks: typed, started and not finished, not typed yet, or read in the reader. The list sorts by title, writer, year, length, or what you typed last.

{% set byKind = songs | groupby("kind") %}{% set kindNames = { "ballad": "Ballads", "folk": "Folk songs", "sea": "Sea songs and shanties", "popular": "Popular songs", "stage": "Stage songs", "patriotic": "Patriotic songs", "anthem": "National anthems" } %}{% set songKindRows = [] %}{% for k, name in kindNames %}{% if byKind[k] %}{% set songKindRows = (songKindRows.push([name, byKind[k].length]), songKindRows) %}{% endif %}{% endfor %}
{% guideChart "Songs of each kind", songKindRows, "songs", "Kind" %}

### Type or read a song

A song has no page of its own. Its title types it on the practice page, and **Read** opens it in the reader. On a phone a row has no **Read** button; on a computer it shows when you point at the row. A song you typed or read to its end is marked on the list. A run of a song is its own kind, Song, in your stats. It counts toward your totals, your streak, and your measured speed, and sets no personal best. See [Reading](/guide/reading/) for the reader.

{% if site.accounts.enabled -%}
### A verse as a ranked run

A verse of a song can also be typed as a ranked run. Choose Songs under Another run on [Ranked runs](/ranked/). The server picks the verse from a fixed set, so everyone on the board types from the same texts. Each run counts toward your [rating](/guide/rating/), as the kind Songs. Every song stays on the list for you to type as before.
{%- endif %}

<details class="article-more">
<summary>Sources and suggestions</summary>

What you type is the song's words as a dated printing gives them. Verse numbers, the labels Chorus, Refrain, and Burden, and directions to the singer are left out, and a chorus is typed as often as the printing gives its words. Each song is typed from a dated printing on [Project Gutenberg](https://www.gutenberg.org/): the [license page](/license/#songs) names the collections.

</details>
