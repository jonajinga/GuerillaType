<h2 id="more-modes">Every mode</h2>

Every mode is a way to type in the typing test, from a plain timed test to pi, Morse code, and a spelling bee. The Practice menu's **Every mode** opens the list, and a press on a row opens that mode in the typing test at once. This article gives each mode a line and a link to its article.

{% guideTabs "Device" %}

{% guideTab "On a phone" %}

{% guideShot "modes-list", "phone", "The Every mode page on a phone: seven closed groups, Words and sayings, Numbers, Quizzes, Endless runs, Counting, Sprints, and Games of words, each with the number of modes it holds.", "The Every mode page on a phone." %}

{% endguideTab %}

{% guideTab "On a computer" %}

{% guideShot "modes-list", "computer", "The Every mode page on a computer: seven closed groups in two columns, each with the number of modes it holds.", "The Every mode page on a computer." %}

{% endguideTab %}

{% endguideTabs %}

### Where the list of modes is

The [Every mode page](/modes/) has seven groups: Words and sayings, Numbers, Quizzes, Endless runs, Counting, Sprints, and Games of words. Press a group to open it, then a row, and the mode opens in the typing test. The information button beside the title says in a line what each mode is.

On the typing test, the first button of the test bar, **Mode**, opens the same list, with the tests first. A mode's choices are beside the test, not on the list. Some rows say how many proverbs, riddles, sentences, recipes, articles, countries, elements or ladders the mode holds. The rows of Endless runs, Counting and Sprints show your best on this device, once you have one.

### How many texts each mode holds

{% guideChart "What each mode holds", [["Proverbs", puzzleModes.counts.proverb], ["Riddles", puzzleModes.counts.riddle], ["Fill in the blank", puzzleModes.counts.blank], ["Correspondence", puzzleModes.counts.correspondence], ["Myths", puzzleModes.counts.myth], ["Recipes", puzzleModes.counts.recipe], ["Encyclopedia", eb1911.total]], "texts", "Mode" %}

### The tests and guided practice

The tests are [Time](/guide/time-test/), [Words](/guide/words-test/), [Quote](/guide/quote-test/), [Dialogue](/guide/dialogue-test/), [Dictionary](/guide/dictionary-test/), and [Zen](/guide/zen/), which is practice.

Guided practice has its own articles: [Adaptive practice](/guide/adaptive-practice/), [Letter practice](/guide/letter-practice/), [Dictation](/guide/dictation/), the [911 dispatcher](/guide/dispatcher/), [Endurance](/guide/endurance/), and [Stamina training](/guide/stamina-training/).

### Every other mode, one line each

{% set where = { proverb: "proverbs", riddle: "riddles", blank: "fill-in-the-blank", morse: "morse-code", correspondence: "correspondence", myth: "myths", encyclopedia: "encyclopedia-mode", recipe: "recipes", numbers: "numbers-and-dates", math: "mental-math", numpad: "number-pad", capitals: "capitals", elements: "element-symbols", spelling: "spelling-bee", chain: "word-chain", ladder: "word-ladder", pi: "pi-and-the-other-constants", e: "pi-and-the-other-constants", phi: "pi-and-the-other-constants", sqrt2: "pi-and-the-other-constants" } %}
| Group | Mode | In a line |
|---|---|---|
{% for g in modeGroups %}{% for r in g.rows %}| {{ g.title }} | {{ r.name }} | {{ r.line }} See [{{ r.name }}](/guide/{{ where[r.id] or "endless-runs" }}/). |
{% endfor %}{% endfor %}
Correspondence, Myths and Recipes are long texts: [Correspondence](/guide/correspondence/), [Myths](/guide/myths/) and [Recipes](/guide/recipes/) tell how they run. [Encyclopedia mode](/guide/encyclopedia-mode/) types the opening paragraph of a 1911 article drawn at random.

### What a mode keeps

Proverbs, Riddles, Fill in the blank, Morse code, Correspondence, Myths and Recipes run under your own rules, and **Next** on the results card brings another of the same kind. Their runs are practice: saved, counted toward your stats, XP and streak, and kept as their own mode in your history. Each keeps a best of its own for each set of rules. The cards for Proverbs, Riddles and Recipes add only a note when you showed words.

An [endless run](/guide/endless-runs/) keeps only a best. [Quizzes](/guide/quizzes/) say what they keep in their own article.
