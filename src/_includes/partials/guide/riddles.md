<h2 id="riddles-mode">Riddles</h2>

Riddles mode shows you an old riddle, and you type its answer. The answer stays hidden while you type, and the results card shows the riddle in full with its answer.

{% guideTabs "Device" %}

{% guideTab "On a phone" %}

{% guideShot "riddle-run", "phone", "A riddle on a phone: the riddle in two lines of verse, a Show the word button, a line that says to type the answer, and one empty line for the answer.", "A riddle on a phone." %}

{% endguideTab %}

{% guideTab "On a computer" %}

{% guideShot "riddle-run", "computer", "A riddle on a computer: the riddle in two lines of verse, a Show the word button, a line that says to type the answer, and one empty line for the answer.", "A riddle on a computer." %}

{% endguideTab %}

{% endguideTabs %}

### How a riddle is answered

Press **Mode** in the typing test's bar and choose **Riddles**, or [open Riddles](/practice/?mode=riddle). The riddle is shown above the area. Each letter of the answer shows as a line until you type it, and a wrong letter shows as a red mark without the letter.

Capitals and punctuation do not count, so a riddle's run is assisted. Type the answer as the book gives it, without a first "a", "an" or "the": *A walnut* is typed `walnut`.

### When you are stuck on a riddle

**Show the word**, or <kbd>Ctrl</kbd> <kbd>Enter</kbd>, shows the word you are on, and the card counts it. A run with a word shown sets no best. At the end the card shows the riddle in full, with its answer as the book prints it. **Next riddle** brings another.

### Where the riddles come from

The {{ riddles.items.length | num }} riddles come from these books, all in the public domain:
{% for s in riddles.sources %}
- *{{ s.title }}*{% if s.by and s.by != "Anonymous" %}, by {{ s.by }}{% endif %}, {{ s.printed }}.{% endfor %}

Some are the riddles among the [rhymes](/rhymes/). The others are true riddles chosen from Dean Rivers's book, most of which is puns. Riddles whose answer is a pun that needs its spelling explained, or that mock a group of people, were left out.

### The list of riddles

The Library menu's **Riddles** opens the [list of riddles](/riddles/). Each riddle shows its book, and its answer stays hidden until you press **Show the answer**. Press a riddle to type its answer. A check marks one you typed to its end at 80% accuracy or better.

### What a riddle run counts for

A riddle run is practice: saved, counted toward your stats, XP and streak, and kept as its own mode in your history. Riddles keeps a best of its own: your fastest run typed to its end with no word shown. See [Personal bests](/guide/personal-bests/) for your test bests, which are kept apart.
