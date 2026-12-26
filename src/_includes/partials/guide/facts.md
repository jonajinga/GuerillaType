## Facts

[Facts](/facts/) holds {{ facts.list.length | num }} short facts in {{ facts.topics | length }} topics, from space and animals to chemistry and language, each one or two plain sentences that I wrote and checked against a source.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "facts", "phone", "The facts list on a phone: a search box, a Filters button, a shuffle button, and the first facts, each with its topic and its length in words.", "The facts on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "facts", "computer", "The facts list on a computer: a search box, a Filters button, a shuffle button, and the first facts, each with its topic and its length in words.", "The facts on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### Find a fact

Search the facts by their words. **Filters** keep one topic, one length, or the facts you have typed or not, or read in the reader. The list is in order of topic, and sorts by length or by what you typed last. **Random fact** picks one for you.

{% set topicNames = { "space": "Space", "body": "The human body", "animals": "Animals", "plants": "Plants", "fossils": "Fossils", "earth": "The earth and weather", "oceans": "Oceans", "physics": "Physics", "chemistry": "Chemistry", "numbers": "Numbers and mathematics", "language": "Language and words", "inventions": "Inventions", "flight": "Flight", "geography": "Geography", "history": "History", "arts": "The arts" } %}{% set topicRows = [] %}{% for k, name in topicNames %}{% if facts.topics[k] %}{% set topicRows = (topicRows.push([name, facts.topics[k]]), topicRows) %}{% endif %}{% endfor %}
{% guideChart "Facts in each topic", topicRows, "facts", "Topic" %}

{% if facts.long.length -%}
### Short and long facts

Above the list, **Short** and **Long** switch between the two kinds. The {{ facts.list.length | num }} short facts are one or two sentences. The {{ facts.long.length | num }} long facts are two to four, listed by topic, each with the source it was checked against named under it. Open a topic to load its facts. Each topic also has a page of its own, which works without scripts, such as [Animals](/facts/animals/). Insects and other small animals have their own place, beside Animals. A long fact types on the practice page and reads in the reader as a short one does, and its results card names the source.

{% if site.accounts.enabled -%}
A long fact can also be typed as a ranked run. Choose Long facts under Another run on [Ranked runs](/ranked/). The server picks the fact from a fixed set, so everyone on a board types from the same texts. Each run counts toward your [rating](/guide/rating/), as the kind Long facts.

{% endif -%}
{%- endif %}
### Type or read a fact

A fact has no page of its own. Its text types it on the practice page, where **Next** goes on to the next fact of the same topic, and **Read** opens it in the reader, with a link to its source and the day it was checked. On a phone a row has no **Read** button; on a computer it shows when you point at the row. A run of a fact is its own kind, Fact, in your stats. It counts toward your totals, your streak, and your measured speed, and sets no personal best.

<details class="article-more">
<summary>How the facts are kept true</summary>

The facts are written to stay true: no records that someone may break, no counts that change from year to year unless the fact gives the year. I wrote every fact in my own words and checked each against a source, most often NASA, the National Park Service, NOAA, or a scientific paper. The [list of sources](/data/fact-sources.json) gives every one with the day it was checked. If you find a mistake, [tell me](/contact/).

</details>
