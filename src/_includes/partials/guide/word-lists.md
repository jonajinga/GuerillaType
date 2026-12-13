<h2 id="word-lists">Word lists</h2>

A word list is the set of words a time or words test draws from. You choose one in Options.

### How to choose one

Open **Options** in the test bar and choose a list in **Word list**. The first choice is English 1k, the 1,000 most common English words. The picker groups the lists. On a phone the same picker is in the sheet the mode button opens. The list also works for zen, adaptive practice and letter practice.

The same choice is in [Settings, Typing test](/settings/typing-test/#set-language), under **Word list**.

### The lists

The site has {{ wordlists.length | num }} word lists, in four groups.

{% set byGroup = wordlists | groupby("group") %}{% set groupRows = [] %}{% for g in wordlistGroups %}{% set groupRows = (groupRows.push([g, byGroup[g].length]), groupRows) %}{% endfor %}
{% guideChart "Word lists by group", groupRows, "lists", "Group" %}

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "wordlists", "phone", "The word lists page on a phone: the heading Word lists, a search box and Filters button, and four closed groups named English, Other languages, Code, and Drills and collections, each with its count of lists.", "The word lists page on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "wordlists", "computer", "The word lists page on a computer: the heading Word lists, a search box and Filters button, and four closed groups named English, Other languages, Code, and Drills and collections, each with its count of lists.", "The word lists page on a computer." %}
{% endguideTab %}
{% endguideTabs %}

The [word lists page](/wordlists/) shows every list with a short note on what it holds and where its words came from. Open a list to see all of its words and to start a test on it with **Practice this list**.

| Group | What it holds |
| --- | --- |
| **English** | Lists by how common the words are, from English 1k to English 50k, then advanced vocabulary, every word, uncommon words, long words, and lists of a field such as zoology or law. |
| **Other languages** | Lists in many languages, such as French 1k or Russian 5k. |
| **Code** | Words of a programming language, such as JavaScript or Python. |
| **Drills and collections** | Short lists for a purpose, such as the Punctuation drill, Pangrams or Capitals of the world, and **My missed words**. |

**My missed words** draws the words you have missed most in recent runs, and the more often you miss a word, the more often it comes up.

### British spelling

With **British spelling** on in [Settings, Typing test](/settings/typing-test/#pref-britishSpelling), an English list uses the British spelling of a word where it differs from the American one. It is part of the setup, so a test in British spelling keeps [personal bests](/guide/personal-bests/) of its own.

### Your own words

You can make a list of your own words or phrases. It appears in the picker under Your word lists. [Your texts](/guide/your-texts/) tells how.

In [Your texts](/texts/), **Word test**, under **Ways to type** on a text's page, turns any saved text into a word list: repeat, random, or shuffle; limit by words, seconds, or sections; keep only the words that match a pattern you type under **Only words that match**. The pattern stays on your device.

### Words the lists hold back

The word filter holds some words back from the word lists, lessons, drills and games, so a list can hold fewer words than a plain count of its source would give. It never touches books, quotes, poems or your own texts.
