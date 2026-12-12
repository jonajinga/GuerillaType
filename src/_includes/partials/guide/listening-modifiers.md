## Listening modifiers

Listening modifiers have your device say each word aloud as you reach it. **Hear each word** keeps the text on the screen, and **Listen only** shows no word until you have typed it.

### The listening modifiers

Each is a switch under **Listening** in [Modifiers](/guide/test-modifiers/). A run with one on sets no personal best.

| Modifier | What it does |
|---|---|
{% for g in modifiers.groups %}{% if g.kind == "listen" %}{% for m in g.items %}| {{ m.name }} | {{ m.hint }} |
{% endfor %}{% endif %}{% endfor %}

### Whose voice you hear

Only your device's own voices are used, so the words are not sent to a server or anywhere else. The site picks a voice for the language of the word list when your device has one, and any other voice of its own when it has not. A device with no voice of its own says nothing. A browser that cannot speak at all shows a line under the text that says no word will be said aloud.

### How the words are said

Each word is said once, when the cursor reaches it, and a new word cuts off the one before. In **Listen only** each letter shows only once you have typed it, so you type each word from what you heard.

### Which listening modifiers cannot be on together

- Hear each word and Listen only, since Listen only already says each word.
- Listen only with One word at a time, Next words hidden, Read ahead, Memory, Every other word hidden, Blurred words ahead, Letters in reverse, Shuffled letters, and Missing letters. Listening needs the words in order, one by one.

### Other ways to practice by ear

Dictation is a practice of its own, in which a voice reads a text for you to type. See [Dictation](/guide/dictation/).
