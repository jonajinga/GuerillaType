<h2 id="word-lists">Word lists</h2>

A word list is the set of words a time or words test draws from. You choose one in Options.

### How to choose one

Open **Options** in the test bar and choose a list in **Word list**. The first choice is English 1k, the 1,000 most common English words. The picker groups the lists. Its first choice, **Find a list**, shows every list in one language, themes included: choose the language at the top, then a list, or type the name of a list, a theme such as birds, or a word a list holds. Accents and capitals need not be typed. Your lists come first: your favorites, then the five you typed last. On a phone the same picker is in the sheet the mode button opens. The list also works for zen, adaptive practice and letter practice.

The same choice is in [Settings, Typing test](/settings/typing-test/#set-language), under **Word list**.

### Several lists at once

In **Find a list**, the checkbox before a list's name adds that list to a mix, and you can check up to ten, of any kind and any language. A bar at the foot of the sheet says how many you have chosen. Press the count to see them and take one out, then press **Type these lists**. A press on a list's name still chooses that one list alone.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "list-mix", "phone", "Find a list on a phone: the language menu and the search field, list names with a checkbox before each, Muscles and Bones checked, and a bar at the foot that reads 2 lists chosen, with Clear, Save as a mix, and Type these 2 lists.", "Two lists checked in Find a list, on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "list-mix", "computer", "Find a list on a computer: the language menu and the search field, list names with a checkbox before each, Muscles and Bones checked, and a bar at the foot that reads 2 lists chosen, with Clear, Save as a mix, and Type these 2 lists.", "Two lists checked in Find a list, on a computer." %}
{% endguideTab %}
{% endguideTabs %}

Each list gives the same share of the words, however long it is, so five thousand diseases do not crowd out two hundred bones. A word in two of the lists comes up no more often than any other, and no word comes twice in a row. If one of the lists cannot be loaded, the test says so and uses the rest.

**Save as a mix** keeps the lists under a name, at the top of **Find a list**. **Change** beside a saved mix lets you rename it, check other lists, delete it, or copy a link to it. The link holds the lists and not the name. A mix with a word list of your own cannot be shared.

A mix is a setup of its own. The same lists keep the same [personal bests](/guide/personal-bests/), in whatever order you choose them, apart from those of each list. Ranked runs keep their own fixed words. When the lists are typed in two alphabets, such as Latin and Arabic letters, the bar says so, since you will change keyboards as you type.

### Words in another language, or in code

You can type words in French, German, Spanish, and many other languages, and words from a programming language, such as Python or JavaScript. Both are word lists, in the groups Other languages and Code and drills.

### The lists

The site has {{ wordlistPages.length | num }} word lists, in four groups. A theme counts once, though it comes in several languages.

{% set groupRows = [] %}{% for g in modeLists.wordlists.groups %}{% set groupRows = (groupRows.push([g.label, g.rows.length]), groupRows) %}{% endfor %}
{% guideChart "Word lists by group", groupRows, "lists", "Group" %}

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "wordlists", "phone", "The word lists page on a phone: the heading Word lists, a search box and Filters button, and four closed groups named English, Other languages, Themes, and Code and drills, each with its count of lists.", "The word lists page on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "wordlists", "computer", "The word lists page on a computer: the heading Word lists, a search box and Filters button, and four closed groups named English, Other languages, Themes, and Code and drills, each with its count of lists.", "The word lists page on a computer." %}
{% endguideTab %}
{% endguideTabs %}

The [word lists page](/wordlists/) shows every list with a short note on what it holds and where its words came from. Open a list to see all of its words and to start a test on it with **Practice this list**.

| Group | What it holds |
| --- | --- |
| **English** | Lists by how common the words are, from English 1k to English 50k, then advanced vocabulary, every word, uncommon words, long words, and lists of a field such as zoology or law. |
| **Other languages** | Lists in many languages, such as French 1k or Russian 5k. |
| **Themes** | The names of one theme, by family: {% for f in themeFamilies %}{{ f[1] }}{% if loop.revindex == 2 %} and {% elif not loop.last %}, {% endif %}{% endfor %}. |
| **Code and drills** | Words of a programming language, such as JavaScript or Python, and short lists for a purpose, such as the Punctuation drill, Pangrams or Capitals of the world, and **My missed words**. |

**My missed words** draws the words you have missed most in recent runs, and the more often you miss a word, the more often it comes up.

### What each list holds

{#- The count, the names and the number with a 5k come from src/_data/languagesShown.js: lists held back are not counted. -#}
{%- set fiveK = [] -%}{%- for l in languagesShown -%}{%- if l.lists.length > 1 -%}{%- set fiveK = (fiveK.push(l.code), fiveK) -%}{%- endif -%}{%- endfor %}
- **English 1k:** the most common English words, counted from everyday sentences. It is the first choice. Best for warm-ups and pure speed.
- **English 5k and 10k:** more of the same everyday words, for variety and longer runs.
- **English 20k, 50k and advanced vocabulary:** rarer words still. The 20k and 50k are ranked across books, news, subtitles, Wikipedia, and the web. The advanced list is hand-picked hard words such as *perspicacious* and *zephyr*.
- **Uncommon words, Long words and the field lists:** words from *Webster's Revised Unabridged Dictionary* (1913). Uncommon words are its words that are not in English 50k, such as *caitiff* and *stithy*; Long words have 10 letters or more; and each field list, from Zoology words to Architecture words, holds the words the dictionary marks with that field. Only words that books still print are kept, so the dictionary's old spellings stay out.
- **English, every word:** the largest English list, mostly rare words: the words of the lists above and of the dictionary, up to 14 letters, with their plurals and other forms that books print. Its words are in alphabetical order, not by how common they are, and a test draws from all of them alike.
- **Themes:** each holds the names of one theme, as Wikidata gives them: diseases, medicines and the parts of the body, the chemical elements and their symbols, the constellations, dog breeds, birds of prey, musical instruments, sports and more. Most come in English, Spanish, French, German, Italian, Portuguese, Dutch, Polish, Russian, Turkish, Indonesian and Arabic, which the test runs right to left. The best known names come first, and a closed set such as the 118 elements is there whole.
- **Other languages:** {{ languagesShown.length }} of them: {% for l in languagesShown %}{{ l.name }}{% if loop.revindex == 2 %} and {% elif not loop.last %}, {% endif %}{% endfor %}. Each list holds that language's 1,000 most common words, and {{ fiveK.length }} also come as 5,000. Most were counted from sentences written by the contributors of Tatoeba (CC BY 2.0 FR). Where Tatoeba has too few sentences, a list is ranked by wordfreq or FrequencyWords (CC BY-SA 4.0), as its page says, and a few lists are held back until a good enough source is found. Arabic, Hebrew, Persian and Urdu are written right to left, and the test runs that way for them: the words start at the right, and the cursor moves left.
- **Code: JavaScript:** real JS tokens. `function`, `const`, `=>`, `return`, `=== null`. Includes braces, semicolons, indentation.
- **Code: Python:** `def`, `if __name__`, `lambda`, `import`. Pythonic syntax with colons, decorators, indentation.
- **Code: HTML:** tags, attributes, common patterns. `<div class="...">`, `<a href="...">`.
- **Code: seventeen more:** TypeScript, CSS, SQL, Bash, Rust, Go, C, Java, C#, Kotlin, Swift, PHP, Ruby, Lua, Dart, YAML, and JSON.
- **Punctuation:** focused drill on `. , ; : ? ! ' " ( ) [ ] { } -`. Use this if your error rate spikes on quotes and parentheses.
- **Numbers:** focused drill on the digit row. Phone numbers, mixed integers, decimals.
- **Collections:** pangrams, commonly misspelled words, Latin phrases, countries, capitals, and a Scrabble trainer.

A list in another script, such as Arabic or Russian, needs a keyboard set to that language. Its page says so, and so does the line under the test while your layout is another. Set your device's keyboard, or choose the layout and turn on [Emulate this layout](/settings/keyboard/#pref-layoutEmulate).

Quote, your-text, lesson, drill, and challenge modes ignore the word list: they use their own source.

### Themes in other languages

A theme has one page. The language menu, under its name, puts the words of another language in place of the English ones, and **Practice this list** types them. Your choice is kept for the next theme and for **Find a list**. On the word lists page, choose a language under **Filters** and each theme opens in it. A theme is offered in a language when at least 100 of its names are known there, or most of a closed set. **Report a word**, under a theme's words, tells me of one that is wrong or missing.

A theme's page shows its first 240 names, and **More** under them brings the rest. A theme with more than a thousand names, such as Diseases and disorders, opens on the 300 best known. The menu under its name chooses **All words**. In **Find a list** the two are listed apart.

### Your favorite lists

Open a list, press its information button, and press **Favorite**. Your favorites, then the five lists you typed last, lead the [word lists page](/wordlists/) and **Find a list**. **Open a list at random**, under **Filters**, picks one of the lists shown.

### British spelling

With **British spelling** on in [Settings, Typing test](/settings/typing-test/#pref-britishSpelling), an English list uses the British spelling of a word where it differs from the American one. It is part of the setup, so a test in British spelling keeps [personal bests](/guide/personal-bests/) of its own. It works in timed, word, zen, and adaptive tests: `colour`, `organise`, `centre`, `travelled`. A word whose spelling depends on its meaning, such as `practice` or `check`, stays as it is. Lessons, drills, challenges and texts keep their own spelling. The spellings come from VarCon, by Kevin Atkinson and Benjamin Titze.

### Your own words

You can make a list of your own words or phrases. It appears in the picker under Your word lists. [Your texts](/guide/your-texts/) tells how.

In [Your texts](/texts/), **Word test**, under **Ways to type** on a text's page, turns any saved text into a word list: repeat, random, or shuffle; limit by words, seconds, or sections; keep only the words that match a pattern you type under **Only words that match**. The pattern stays on your device.

### Words the lists hold back

The word filter holds some words back from the word lists, lessons, drills and games, so a list can hold fewer words than a plain count of its source would give. Every word list leaves out swearing, slurs and words you would not want on a classroom screen, in every language, and so do the lessons, drills, games, letter practice, and facts. It never touches books, short stories, speeches, songs, rhymes, tongue twisters, self-talk lines, quotes, poems, idioms, parables or your own texts: they are typed as their authors wrote them. The [word lists page](/wordlists/) shows every list and every word in it. Its lists are folded by group, with the group of the list you type on open, and each list's information button says what it is.
