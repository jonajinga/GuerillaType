## Word modifiers

Word modifiers change the words a test is made of: their letters, their case and marks, their order, or where they come from. They work in timed and word tests, and in zen and adaptive practice.

### The word modifiers

Each is a switch under **The words** in [Modifiers](/guide/test-modifiers/). A run with one on sets no personal best.

| Modifier | What it does |
|---|---|
{% for g in modifiers.groups %}{% if g.kind == "words" %}{% for m in g.items %}| {{ m.name }} | {{ m.hint }} |
{% endfor %}{% endif %}{% endfor %}

### Where word modifiers work

A quote, a dialogue passage, and a dictionary entry keep their own words, so a word modifier does nothing in them, and the row says so. Letters practice has no modifiers.

The word filter still reads every word a modifier makes from a word list, in that list's language. Backward, Made-up words, Letters shifted by 13, and Random letters make words the list never had, so each new word is checked, and a word the filter would remove is drawn again.

### Choose the letter, and the lists

Two modifiers take a choice, shown under the switch once it is on and in [Typing test](/settings/typing-test/), under Modifiers.

- **A letter held back** leaves out every word that uses the letter you pick in **[Letter held back](/settings/typing-test/#pref-modLetter)**, with or without an accent: holding back `e` takes `é` and `ë` with it. It starts at `e`.
- **Mixed languages** takes two to four word lists, in **[Mixed languages, list 1](/settings/typing-test/#pref-modList1)**, **[list 2](/settings/typing-test/#pref-modList2)**, **[list 3](/settings/typing-test/#pref-modList3)**, and **[list 4](/settings/typing-test/#pref-modList4)**. It starts with English 1k, Spanish 1k, French 1k, and German 1k. Each round gives one word from each list in a shuffled order, so every list is in the test, and no word comes up twice in a row. With fewer than two lists it does nothing.

### Words made from chance

Random letters, Random symbols, Random characters, Binary, Hexadecimal, IPv4 addresses, IPv6 addresses, and Arrow keys each make every word of the test, so no word can be typed from memory. Arrow keys are typed with the four arrow keys. The case and letter modifiers still apply to these words: Random capitals, All capitals, Alternating case, Backward, Letters shifted by 13, and Every letter twice. The Punctuation and Numbers switches add nothing to them.

Only one modifier that makes the words can be on. These cannot be on together: Random letters, Random symbols, Random characters, Binary, Hexadecimal, IPv4 addresses, IPv6 addresses, Arrow keys, Weak keys, Common words more often, Poems, and Wikipedia. None of them goes with Made-up words, Mixed languages, or A letter held back.

### Poems and Wikipedia

**Poems** types the words of the library's public-domain poems, in order, one poem after another. The order of the poems is shuffled. **Wikipedia** types the words of one of Wikipedia's vital articles in English. A line under the text names the poems the run has reached, or the article and its license. The next run goes on where the last one stopped, and only a change of modifier starts a new text. The words are typed as written, and the word filter never reads them. If the poems or the article cannot be loaded, the test uses the word list and says so.

Neither goes with Growing words or Shrinking words, since a poem or an article is read in order.

### Case and marks

- Capitals and Random capitals go together.
- All capitals, Alternating case, and No capitals or marks each decide the case of every letter, so only one can be on, and none with Capitals or Random capitals.
- No capitals or marks does not go with More punctuation.
- Morse code is dots and hyphens, with a slash between its letters, so it goes with no case modifier, with no Every letter twice, More punctuation, or Numbers mixed in, and with none of the modifiers made from chance.

### Order and choice of words

Growing words and Shrinking words put the words in order by length and add none of their own. They do not go together. **Weak keys** chooses the words as [adaptive practice](/guide/practice-modes/) does, and **Common words more often** draws the commonest words of the list far more often than the rest.
