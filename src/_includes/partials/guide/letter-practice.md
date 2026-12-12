<h2 id="letters-mode">Letter practice</h2>

Letter practice teaches the keyboard a letter at a time. You start with six letters and type words made of those letters alone, and when the newest letter is fast enough and every unlocked letter accurate enough, the next letter unlocks.

### Where to find letter practice

[Letter practice](/practice/?mode=letters) is in Learn's Training group, beside [Adaptive practice](/guide/adaptive-practice/). The lessons page offers it as **Training**, with a drawing of your keyboard that shows each letter's confidence; **Start training** begins a lesson. See [Lessons](/guide/lessons/).

### What a letter lesson is like

The letter you are least sure of, the *focus letter*, is in every word, so it gets the most practice. A lesson lasts about 45 seconds at first: as many words as your unlocked letters take that long at your own speed. [Lesson length](/settings/typing-test/#pref-lettersSeconds) changes it to about 30 seconds, about a minute, about a minute and a half, or about two minutes.

Under the text, each unlocked letter has a bar for its confidence. The focus letter is underlined, and the locked letters are faint.

### How the next letter unlocks

{% guideFlow "How the next letter unlocks" %}
start: You finish a lesson [strong]
judge: Each letter is judged | on its recent presses
speed: Newest letter at | the target speed?
acc: Every letter at | the target accuracy?
next: The next letter | unlocks [strong]
start -> judge
judge -> speed
speed -> acc
acc -> next
- A letter is judged only after 25 presses, and the last 60 presses of each letter count, the newest most.
- Its confidence is its speed as a share of your target speed, held back when its accuracy is under your target accuracy. A full bar means the letter is ready.
- A letter that has been ready stays ready unless its bar falls under 90%.
- The speed is asked of the newest letter only, since it is the one you are learning. The accuracy is asked of every unlocked letter.
- When every unlocked letter counts as ready, the next letter unlocks, one at a time.
{% endguideFlow %}

### The target for each letter

At first the target is 25 wpm for the newest letter and 95% accuracy for every letter. Change them under [Target speed for each letter](/settings/typing-test/#pref-lettersWpm), in your own speed unit, and [Target accuracy for each letter](/settings/typing-test/#pref-lettersAcc), which offers 90%, 95%, 97%, 98% and 100%.

### What the letter practice card says

The card says which letters gained confidence this time, how many still stand between you and the next letter, and, after five lessons, about how many lessons it is away. **Next lesson** starts the next one.

Letter practice sets no personal best. It counts toward your stats, XP and streak like any other run, and shows in [Stats](/stats/) as Letters.

### The order the letters unlock in

The letters unlock in the order your language uses them most, read from its word list, from the home row of your keyboard layout outward. The first six are the common letters that make the most real words together, so the order differs between QWERTY, Dvorak and Colemak.

### Where the words of letter practice come from

Most words are made up: each letter follows the two before it the way it does in the language's own words, so they sound like the language. Once enough real words use only your unlocked letters, real words join them. Every word goes through the same word filter as the word lists.

### Language and layout in letter practice

Progress is kept for each language and each layout in each profile{% if site.accounts.enabled %}, and syncs with your account if you have one{% endif %}. The word list in the mode bar picks the language, unless your layout cannot type it: then it is the layout's own, so an Arabic layout trains in Arabic, right to left. A list that is not a language, such as code, uses English.

### Starting over or skipping ahead

Under the targets, in [Settings](/settings/typing-test/#letters-unlock-all), **Unlock every letter** unlocks them all at once, and **Reset letter progress** starts again from six. A reset asks first, and keeps your runs, stats and XP.

### What comes after the letters

Once every letter is unlocked, training goes on through four stages: **Capitals**, **Punctuation**, **Numbers** and **Symbols**, in that order. Each unlocks its keys one at a time by the same rule. A capital in focus starts every word and a number takes the place of every word; a mark in focus ends, opens or wraps every other word, and a symbol joins every other word to the next. The keys are your layout's own: the capitals it has keys for, its punctuation, its digits, and its other signs, the nearest to the home row first. Every stage is on at first; switch any of them off in Settings, under **After the letters**: [Capitals](/settings/typing-test/#pref-lettersCapitals), [Punctuation](/settings/typing-test/#pref-lettersPunctuation), [Numbers](/settings/typing-test/#pref-lettersNumbers) and [Symbols](/settings/typing-test/#pref-lettersSymbols).
